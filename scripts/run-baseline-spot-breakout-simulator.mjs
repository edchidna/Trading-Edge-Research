// Baseline spot-long breakout simulator for the AI Trading Edge research project.
// Runs only on historical OHLCV CSV data. No exchange access, keys, or order execution.
// UP breakout = long continuation hypothesis. DOWN breakout is evaluated as a separate contrarian long hypothesis.
// DOWN breakout = separate long reversal hypothesis (not a short trade).
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd();
const DATA_DIR = join(ROOT, "market-data");
const OUT_DIR = join(ROOT, "research-results", "baseline");
const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const LOOKBACKS = [20, 40, 55, 80];
const HORIZONS = [24, 48]; // 4 and 8 days on 4H candles
const SPLITS = [
  { name: "train", start: "2017-01-01T00:00:00Z", end: "2023-03-27T16:00:00Z" },
  { name: "validation", start: "2023-03-27T20:00:00Z", end: "2025-02-06T19:59:59Z" },
  { name: "previously_exposed_recent", start: "2025-02-06T20:00:00Z", end: "2100-01-01T00:00:00Z" }
];
const FEE_SCENARIOS = [
  { name: "regular_spot", perSide: 0.001 },
  { name: "bnb_discount", perSide: 0.00075 }
];
const SLIPPAGE_BPS_PER_SIDE = [0, 1, 5, 10];
const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split(",");
    if (c.length < 9) continue;
    const clean = v => v.replace(/^"|"$/g, "");
    const t = Date.parse(clean(c[0]));
    const open = Number(clean(c[1]));
    const high = Number(clean(c[2]));
    const low = Number(clean(c[3]));
    const close = Number(clean(c[4]));
    const volume = Number(clean(c[5]));
    if ([t, open, high, low, close, volume].every(Number.isFinite) && open > 0 && high > 0 && low > 0 && close > 0) {
      rows.push({ t, open, high, low, close, volume });
    }
  }
  rows.sort((a, b) => a.t - b.t);
  return rows;
}

function isContiguous(rows, from, to) {
  for (let j = from + 1; j <= to; j++) {
    if (rows[j].t - rows[j - 1].t !== FOUR_HOURS_MS) return false;
  }
  return true;
}

function splitBounds(rows, split) {
  const start = Date.parse(split.start);
  const end = Date.parse(split.end);
  let first = rows.findIndex(r => r.t >= start);
  if (first < 0) return null;
  let last = first;
  while (last + 1 < rows.length && rows[last + 1].t <= end) last++;
  if (rows[first].t > end || last <= first) return null;
  return { first, last, startTime: rows[first].t, endTime: rows[last].t };
}

function detectSignals(rows, lookback) {
  const events = [];
  let upArmed = true;
  let downArmed = true;
  for (let i = lookback; i < rows.length; i++) {
    if (rows[i].t - rows[i - 1].t !== FOUR_HOURS_MS) {
      upArmed = true;
      downArmed = true;
      continue;
    }
    if (!isContiguous(rows, i - lookback, i)) {
      upArmed = true;
      downArmed = true;
      continue;
    }
    let upper = -Infinity;
    let lower = Infinity;
    for (let j = i - lookback; j < i; j++) {
      if (rows[j].high > upper) upper = rows[j].high;
      if (rows[j].low < lower) lower = rows[j].low;
    }
    const c = rows[i].close;
    if (c <= upper) upArmed = true;
    else if (upArmed) {
      events.push({ signalIndex: i, direction: "UP", boundary: upper });
      upArmed = false;
    }
    if (c >= lower) downArmed = true;
    else if (downArmed) {
      events.push({ signalIndex: i, direction: "DOWN", boundary: lower });
      downArmed = false;
    }
  }
  return events;
}

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const k = (sorted.length - 1) * p;
  const lo = Math.floor(k), hi = Math.ceil(k);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (k - lo);
}

function metricsFromTrades(trades, rows, bounds, feePerSide, slipPerSide) {
  const returns = [];
  for (const trade of trades) {
    const grossFactor = trade.exitPrice / trade.entryPrice;
    const netFactor = grossFactor * (1 - feePerSide) ** 2 * (1 - slipPerSide) / (1 + slipPerSide);
    returns.push(netFactor - 1);
  }

  // Mark the portfolio to market at every 4H close, including while a trade is open.
  // This avoids the earlier exit-only drawdown calculation, which understated risk.
  let cash = 1;
  let positionQty = 0;
  let activeTrade = null;
  let peak = 1;
  let maxDrawdown = 0;
  let tradeCursor = 0;
  for (let i = bounds.first; i <= bounds.last; i++) {
    while (tradeCursor < trades.length && trades[tradeCursor].entryIndex === i) {
      const trade = trades[tradeCursor];
      if (positionQty !== 0) throw new Error("Portfolio overlap detected in single-position simulator");
      const effectiveBuyPrice = trade.entryPrice * (1 + slipPerSide);
      positionQty = cash * (1 - feePerSide) / effectiveBuyPrice;
      cash = 0;
      activeTrade = trade;
      tradeCursor++;
    }

    let markedEquity = cash;
    if (positionQty > 0) {
      // Conservative liquidation-value mark includes estimated exit fee and slippage.
      markedEquity = positionQty * rows[i].close * (1 - slipPerSide) * (1 - feePerSide);
    }
    if (markedEquity > peak) peak = markedEquity;
    const drawdown = markedEquity / peak - 1;
    if (drawdown < maxDrawdown) maxDrawdown = drawdown;

    if (activeTrade && activeTrade.exitIndex === i) {
      cash = positionQty * activeTrade.exitPrice * (1 - slipPerSide) * (1 - feePerSide);
      positionQty = 0;
      activeTrade = null;
      if (cash > peak) peak = cash;
      const drawdownAfterExit = cash / peak - 1;
      if (drawdownAfterExit < maxDrawdown) maxDrawdown = drawdownAfterExit;
    }
  }
  const equity = cash + (positionQty > 0
    ? positionQty * rows[bounds.last].close * (1 - slipPerSide) * (1 - feePerSide)
    : 0);

  const first = rows[bounds.first];
  const last = rows[bounds.last];
  const buyHoldFactor = (last.close / first.open) * (1 - feePerSide) ** 2 * (1 - slipPerSide) / (1 + slipPerSide);
  const years = Math.max((last.t - first.t) / (365.25 * 24 * 60 * 60 * 1000), 1 / 365.25);
  const median = percentile(returns, 0.5);
  const mean = returns.length ? returns.reduce((a, b) => a + b, 0) / returns.length : null;
  const winRate = returns.length ? returns.filter(x => x > 0).length / returns.length : null;
  return {
    trades: trades.length,
    winRate,
    medianTradeNetReturn: median,
    meanTradeNetReturn: mean,
    compoundedReturn: equity - 1,
    maxDrawdown,
    buyHoldReturn: buyHoldFactor - 1,
    excessVsBuyHold: equity - buyHoldFactor,
    cagr: equity > 0 ? equity ** (1 / years) - 1 : null
  };
}

function simulate(rows, events, bounds, horizon, direction, feePerSide, slipPerSide) {
  const trades = [];
  let busyUntilSignalIndex = -1;
  for (const event of events) {
    const i = event.signalIndex;
    if (i < bounds.first || i > bounds.last) continue;
    if (event.direction !== direction) continue;
    if (i < busyUntilSignalIndex) continue;
    const entryIndex = i + 1;
    const exitIndex = entryIndex + horizon - 1;
    if (exitIndex > bounds.last) continue;
    if (!isContiguous(rows, i - 1, exitIndex)) continue;
    const entryPrice = rows[entryIndex].open;
    const exitPrice = rows[exitIndex].close;
    if (!(entryPrice > 0 && exitPrice > 0)) continue;
    trades.push({
      signalIndex: i,
      entryIndex,
      exitIndex,
      signalTime: new Date(rows[i].t).toISOString(),
      entryTime: new Date(rows[entryIndex].t).toISOString(),
      exitTime: new Date(rows[exitIndex].t).toISOString(),
      entryPrice, exitPrice,
      grossReturn: exitPrice / entryPrice - 1,
      boundary: event.boundary
    });
    busyUntilSignalIndex = exitIndex;
  }
  return { trades, metrics: metricsFromTrades(trades, rows, bounds, feePerSide, slipPerSide) };
}

function medianOf(values) {
  return percentile(values.filter(Number.isFinite), 0.5);
}

await mkdir(OUT_DIR, { recursive: true });
const configResults = [];
const missing = [];
for (const symbol of SYMBOLS) {
  let csv;
  try {
    csv = await readFile(join(DATA_DIR, `${symbol}_4H_Binance.csv`), "utf8");
  } catch {
    missing.push(symbol);
    continue;
  }
  const rows = parseCsv(csv);
  if (rows.length < 500) throw new Error(`${symbol}: too few valid candles (${rows.length})`);
  for (const lookback of LOOKBACKS) {
    const events = detectSignals(rows, lookback);
    for (const split of SPLITS) {
      const bounds = splitBounds(rows, split);
      if (!bounds) continue;
      for (const horizon of HORIZONS) {
        for (const direction of ["UP", "DOWN"]) {
          for (const fee of FEE_SCENARIOS) {
            for (const slipBps of SLIPPAGE_BPS_PER_SIDE) {
              const result = simulate(rows, events, bounds, horizon, direction, fee.perSide, slipBps / 10000);
              configResults.push({
                symbol, lookback, horizonBars: horizon, holdingDays: horizon / 6,
                split: split.name, direction,
                entryInterpretation: direction === "UP" ? "long_breakout_continuation" : "long_after_down_breakout_reversal_hypothesis",
                feeScenario: fee.name, feePerSide: fee.perSide,
                slippageBpsPerSide: slipBps,
                ...result.metrics
              });
            }
          }
        }
      }
    }
  }
}

const groups = new Map();
for (const row of configResults) {
  const key = [row.symbol, row.horizonBars, row.split, row.direction, row.feeScenario, row.slippageBpsPerSide].join("|");
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(row);
}
const aggregateResults = [];
for (const [key, rows] of groups) {
  const [symbol, horizonBars, split, direction, feeScenario, slippageBpsPerSide] = key.split("|");
  aggregateResults.push({
    symbol, horizonBars: Number(horizonBars), holdingDays: Number(horizonBars) / 6,
    split, direction, feeScenario, slippageBpsPerSide: Number(slippageBpsPerSide),
    lookbackConfigurations: rows.length,
    medianTradesPerConfiguration: medianOf(rows.map(x => x.trades)),
    medianWinRate: medianOf(rows.map(x => x.winRate)),
    medianTradeNetReturn: medianOf(rows.map(x => x.medianTradeNetReturn)),
    medianMeanTradeNetReturn: medianOf(rows.map(x => x.meanTradeNetReturn)),
    medianCompoundedReturn: medianOf(rows.map(x => x.compoundedReturn)),
    medianMaxDrawdown: medianOf(rows.map(x => x.maxDrawdown)),
    medianBuyHoldReturn: medianOf(rows.map(x => x.buyHoldReturn)),
    medianExcessVsBuyHold: medianOf(rows.map(x => x.excessVsBuyHold)),
    medianCagr: medianOf(rows.map(x => x.cagr))
  });
}

const report = {
  generatedAt: new Date().toISOString(),
  method: {
    data: "Binance Spot 4H OHLCV CSV files already in the repository",
    markets: SYMBOLS,
    lookbacks: LOOKBACKS,
    entry: "First completed 4H close beyond the previous Donchian boundary; enter next candle open",
    up: "UP breakout is tested as a long continuation entry",
    down: "DOWN breakout is tested separately as a long reversal entry hypothesis; it is not treated as a short or futures trade",
    exits: "Fixed close after 24 or 48 entry candles (4 or 8 days); no stop-loss or take-profit",
    overlap: "One position at a time per market/lookback/direction/horizon/scenario; ignore signals while position is open",
    costs: "Fee per side 0.10% regular or 0.075% BNB-discount scenario; slippage 0/1/5/10 basis points per side",
    splits: "Fixed BTC-aligned calendar splits: train through 2023-03-27 15:59:59 UTC; validation 2023-03-27 20:00 through 2025-02-06 19:59:59 UTC; previously exposed recent period thereafter",
    gaps: "Skip entries whose lookback or holding window contains a missing 4H candle; no indicator state carried over gaps",
    capital: "Fully invested sequential compounding within each independent configuration; no concurrent positions",
    benchmark: "Buy-and-hold from first candle open to last candle close of each split, with same fee and slippage assumptions",
    cautions: [
      "The recent split was previously inspected in earlier research and is not an untouched holdout.",
      "The 12 earlier Donchian/ATR combinations were not required here; four Donchian lookbacks are reported separately and summarized by median to reduce the influence of any single lookback.",
      "DOWN-as-long is a contrarian reversal hypothesis. It must not be confused with a bearish short entry or a spot sell/exit rule.",
      "Fixed-horizon results are a baseline event-driven simulation, not a complete deployed trading system.",
      "Slippage values are sensitivity assumptions, not claimed Binance averages; current order-book collection is analyzed separately."
    ]
  },
  missingSymbols: missing,
  configResults,
  aggregateResults
};
await writeFile(join(OUT_DIR, "baseline-strategy-results.json"), JSON.stringify(report, null, 2));
const columns = Object.keys(aggregateResults[0] || {});
const csvOut = [columns.join(","), ...aggregateResults.map(row => columns.map(k => {
  const v = row[k];
  return v === null || v === undefined ? "" : String(v);
}).join(","))].join("\n");
await writeFile(join(OUT_DIR, "baseline-strategy-summary.csv"), csvOut + "\n");
console.log(JSON.stringify({
  status: "completed",
  candles: Object.fromEntries(SYMBOLS.filter(s => !missing.includes(s)).map(s => [s, "loaded"])),
  configRows: configResults.length,
  aggregateRows: aggregateResults.length,
  missingSymbols: missing,
  outputs: ["research-results/baseline/baseline-strategy-results.json", "research-results/baseline/baseline-strategy-summary.csv"]
}, null, 2));
