// Multi-market, multi-date Binance Spot order-book reconstruction validation.
// Uses only Tardis' publicly accessible first-of-month sample data.
// No API keys, account access, trading, secrets, or local-machine execution.
const timeoutMs = 30000;
const symbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const sampleDates = ["2026-11-01", "2026-12-01"];
const sampleOffsets = [0, 720, 1439];
const notionals = [50, 100, 250, 500, 1000];

function applySide(book, changes) {
  if (!Array.isArray(changes)) throw new Error("Depth update side is not an array");
  for (const level of changes) {
    if (!Array.isArray(level) || level.length < 2) throw new Error("Malformed price level");
    const priceText = String(level[0]);
    const quantity = Number(level[1]);
    const price = Number(priceText);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(quantity) || quantity < 0) {
      throw new Error("Invalid price or quantity in depth update");
    }
    if (quantity === 0) book.delete(priceText);
    else book.set(priceText, quantity);
  }
}

function estimateExecution(book, side, quoteNotional, mid) {
  const source = side === "buy" ? book.asks : book.bids;
  const levels = [...source.entries()]
    .map(([priceText, quantity]) => [Number(priceText), quantity])
    .sort((a, b) => side === "buy" ? a[0] - b[0] : b[0] - a[0]);
  let remainingBase = quoteNotional / mid;
  let filledBase = 0;
  let quoteValue = 0;
  for (const [price, quantity] of levels) {
    const take = Math.min(remainingBase, quantity);
    filledBase += take;
    quoteValue += take * price;
    remainingBase -= take;
    if (remainingBase <= 1e-12) break;
  }
  if (remainingBase > 1e-8 || filledBase <= 0) return null;
  const vwap = quoteValue / filledBase;
  const bestPrice = levels[0][0];
  const impactBps = side === "buy"
    ? (vwap / bestPrice - 1) * 10000
    : (bestPrice / vwap - 1) * 10000;
  const totalCostBps = side === "buy"
    ? (vwap / mid - 1) * 10000
    : (1 - vwap / mid) * 10000;
  return { vwap, impactBps, totalCostBps };
}

async function fetchSample(date, offset) {
  const filters = [
    { channel: "depth", symbols: symbols.map(s => s.toLowerCase()) },
    { channel: "depthSnapshot", symbols: symbols.map(s => s.toLowerCase()) }
  ];
  const params = new URLSearchParams({
    from: date,
    offset: String(offset),
    filters: JSON.stringify(filters)
  });
  const url = `https://api.tardis.dev/v1/data-feeds/binance?${params.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { "user-agent": "Trading-Edge-Research-orderbook-reconstruction-check/2.0" }
    });
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new Error(`Tardis HTTP ${response.status} for ${date}: ${(await response.text()).slice(0, 300)}`);
  }
  const body = await response.text();
  const lines = body.split("\n").filter(line => line.trim());
  const books = new Map(symbols.map(symbol => [symbol, {
    bids: null, asks: null, buffered: [], snapshotCount: 0,
    depthMessages: 0, applied: 0, stale: 0, lastUpdateId: null,
    snapshotLastUpdateId: null, firstUpdateValidated: false,
    firstTimestamp: null, lastTimestamp: null
  }]));

  function applyUpdate(book, update, symbol) {
    const U = Number(update.U);
    const u = Number(update.u);
    if (!Number.isSafeInteger(U) || !Number.isSafeInteger(u) || U <= 0 || u < U) {
      throw new Error(`${date} ${symbol}: malformed update sequence U=${update.U}, u=${update.u}`);
    }
    if (u <= book.lastUpdateId) {
      book.stale++;
      return;
    }
    if (!book.firstUpdateValidated) {
      if (!(U <= book.lastUpdateId + 1 && u >= book.lastUpdateId + 1)) {
        throw new Error(`${date} ${symbol}: first update does not bridge snapshot; U=${U}, u=${u}, snapshot=${book.lastUpdateId}`);
      }
      book.firstUpdateValidated = true;
    } else if (U > book.lastUpdateId + 1) {
      throw new Error(`${date} ${symbol}: sequence gap; expected coverage of ${book.lastUpdateId + 1}, received U=${U}, u=${u}`);
    }
    applySide(book.bids, update.b);
    applySide(book.asks, update.a);
    book.lastUpdateId = u;
    book.applied++;
  }

  let validJson = 0;
  for (const line of lines) {
    const separator = line.indexOf(" ");
    if (separator < 1) continue;
    let message;
    try {
      message = JSON.parse(line.slice(separator + 1));
      validJson++;
    } catch {
      throw new Error(`${date}: Tardis returned a non-JSON message line`);
    }
    if (!message || typeof message !== "object" || !message.data) continue;
    const stream = String(message.stream ?? "");
    const streamSymbol = stream.split("@")[0].toUpperCase();
    const symbol = symbols.find(s => s === streamSymbol);
    if (!symbol) continue;
    const book = books.get(symbol);
    const data = message.data;

    if (data.lastUpdateId !== undefined || stream.includes("@depthSnapshot")) {
      book.snapshotCount++;
      if (book.snapshotCount > 1) continue; // Tardis mapper ignores later snapshots for this replay.
      if (!Array.isArray(data.bids) || !Array.isArray(data.asks)) {
        throw new Error(`${date} ${symbol}: snapshot missing bids or asks`);
      }
      book.bids = new Map();
      book.asks = new Map();
      applySide(book.bids, data.bids);
      applySide(book.asks, data.asks);
      book.lastUpdateId = Number(data.lastUpdateId);
      book.snapshotLastUpdateId = book.lastUpdateId;
      if (!Number.isSafeInteger(book.lastUpdateId) || book.lastUpdateId < 0) {
        throw new Error(`${date} ${symbol}: invalid snapshot lastUpdateId`);
      }
      for (const update of book.buffered) applyUpdate(book, update, symbol);
      book.buffered.length = 0;
    } else if (stream.includes("@depth")) {
      book.depthMessages++;
      if (book.firstTimestamp === null) book.firstTimestamp = line.slice(0, separator);
      book.lastTimestamp = line.slice(0, separator);
      if (book.lastUpdateId === null) book.buffered.push(data);
      else applyUpdate(book, data, symbol);
    }
  }

  if (validJson === 0) throw new Error(`${date}: no parseable JSON messages returned`);
  const summaries = [];
  for (const symbol of symbols) {
    const book = books.get(symbol);
    if (book.snapshotCount !== 1) throw new Error(`${date} ${symbol}: expected one initial snapshot, received ${book.snapshotCount}`);
    if (book.depthMessages < 1 || book.applied < 1 || !book.firstUpdateValidated) {
      throw new Error(`${date} ${symbol}: no validated incremental updates applied`);
    }
    if (!book.bids?.size || !book.asks?.size) throw new Error(`${date} ${symbol}: empty reconstructed book side`);

    const bestBid = Math.max(...[...book.bids.keys()].map(Number));
    const bestAsk = Math.min(...[...book.asks.keys()].map(Number));
    if (!(bestBid > 0 && bestAsk > bestBid)) {
      throw new Error(`${date} ${symbol}: invalid/crossed book bid=${bestBid}, ask=${bestAsk}`);
    }
    const mid = (bestBid + bestAsk) / 2;
    const spreadBps = ((bestAsk - bestBid) / mid) * 10000;
    const execution = {};
    for (const amount of notionals) {
      const buy = estimateExecution(book, "buy", amount, mid);
      const sell = estimateExecution(book, "sell", amount, mid);
      if (!buy || !sell) throw new Error(`${date} ${symbol}: insufficient reconstructed depth for ${amount} USDT`);
      execution[amount] = {
        buyImpactBps: Number(buy.impactBps.toFixed(4)),
        sellImpactBps: Number(sell.impactBps.toFixed(4)),
        buyTotalCostVsMidBps: Number(buy.totalCostBps.toFixed(4)),
        sellTotalCostVsMidBps: Number(sell.totalCostBps.toFixed(4))
      };
    }
    summaries.push({
      date, offset, symbol, snapshotLastUpdateId: book.snapshotLastUpdateId,
      finalUpdateId: book.lastUpdateId, depthMessages: book.depthMessages,
      appliedUpdates: book.applied, staleUpdates: book.stale,
      bidLevels: book.bids.size, askLevels: book.asks.size,
      bestBid, bestAsk, spreadBps, firstTimestamp: book.firstTimestamp,
      lastTimestamp: book.lastTimestamp, execution
    });
  }
  return { date, lineCount: lines.length, validJson, summaries };
}

const allResults = [];
for (const date of sampleDates) {
  for (const offset of sampleOffsets) {
    const hour = String(Math.floor(offset / 60)).padStart(2, "0");
    const minute = String(offset % 60).padStart(2, "0");
    console.log(`\nFetching ${date} ${hour}:${minute} UTC for ${symbols.join(", ")}...`);
    allResults.push(await fetchSample(date, offset));
  }
}

console.log("\n=== RECONSTRUCTION SUMMARY ===");
for (const result of allResults) {
  console.log(`\n${result.date} offset ${result.summaries[0].offset} min: ${result.lineCount} lines, ${result.validJson} valid JSON messages`);
  for (const book of result.summaries) {
    console.log(`${book.symbol}: PASS | updates ${book.depthMessages}, applied ${book.appliedUpdates}, stale ${book.staleUpdates} | levels ${book.bidLevels} bids / ${book.askLevels} asks | bid ${book.bestBid}, ask ${book.bestAsk}, spread ${book.spreadBps.toFixed(4)} bps`);
    for (const [amount, cost] of Object.entries(book.execution)) {
      console.log(`  ${amount} USDT: buy impact ${cost.buyImpactBps} bps, sell impact ${cost.sellImpactBps} bps; total vs mid buy ${cost.buyTotalCostVsMidBps}, sell ${cost.sellTotalCostVsMidBps} bps`);
    }
  }
}

console.log(`\nRESULT: PASS — ${symbols.length} spot markets reconstructed across ${sampleDates.length} dates and ${sampleOffsets.length} intraday offsets (${symbols.length * sampleDates.length * sampleOffsets.length} independent books).`);
