// Continuous Binance Spot L2 reconstruction from midnight across a short historical window.
// Tardis supplies initial full snapshots at the start of the replay; later minutes must be
// applied continuously rather than treated as standalone books.
// Public first-of-month samples only. No API keys, trading, secrets, or laptop execution.
const timeoutMs = 20000;
const symbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const sampleDates = ["2026-11-01", "2026-12-01"];
const replayMinutes = 15;
const checkpointOffsets = [0, 4, 14]; // after 00:00-00:01, 00:04-00:05, 00:14-00:15 UTC
const notionals = [50, 100, 250, 500, 1000, 5000, 10000, 25000];

function applySide(book, changes) {
  if (!Array.isArray(changes)) throw new Error("Depth update side is not an array");
  for (const level of changes) {
    if (!Array.isArray(level) || level.length < 2) throw new Error("Malformed price level");
    const priceText = String(level[0]);
    const price = Number(priceText);
    const quantity = Number(level[1]);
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

async function fetchMinute(date, offset) {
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
      headers: { "user-agent": "Trading-Edge-Research-orderbook-reconstruction-check/3.0" }
    });
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new Error(`Tardis HTTP ${response.status} for ${date} offset ${offset}: ${(await response.text()).slice(0, 300)}`);
  }
  return await response.text();
}

function createBook() {
  return {
    bids: null, asks: null, buffered: [], snapshotCount: 0,
    depthMessages: 0, applied: 0, stale: 0, lastUpdateId: null,
    snapshotLastUpdateId: null, firstUpdateValidated: false,
    firstTimestamp: null, lastTimestamp: null
  };
}

function applyUpdate(book, update, symbol, date, offset) {
  const U = Number(update.U);
  const u = Number(update.u);
  if (!Number.isSafeInteger(U) || !Number.isSafeInteger(u) || U <= 0 || u < U) {
    throw new Error(`${date} ${symbol} offset ${offset}: malformed update sequence U=${update.U}, u=${update.u}`);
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

function summarizeBook(book, symbol, date, offset) {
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
    execution[amount] = buy && sell ? {
      buyImpactBps: Number(buy.impactBps.toFixed(4)),
      sellImpactBps: Number(sell.impactBps.toFixed(4)),
      buyTotalCostVsMidBps: Number(buy.totalCostBps.toFixed(4)),
      sellTotalCostVsMidBps: Number(sell.totalCostBps.toFixed(4))
    } : null;
  }
  return {
    date, offset, symbol, snapshotLastUpdateId: book.snapshotLastUpdateId,
    finalUpdateId: book.lastUpdateId, depthMessages: book.depthMessages,
    appliedUpdates: book.applied, staleUpdates: book.stale,
    bidLevels: book.bids.size, askLevels: book.asks.size,
    bestBid, bestAsk, spreadBps, firstTimestamp: book.firstTimestamp,
    lastTimestamp: book.lastTimestamp, execution
  };
}

async function replayWindow(date) {
  const books = new Map(symbols.map(symbol => [symbol, createBook()]));
  const checkpoints = [];
  let totalLines = 0;
  let totalMessages = 0;
  let disconnectMarkers = 0;

  for (let offset = 0; offset < replayMinutes; offset++) {
    const body = await fetchMinute(date, offset);
    const lines = body.split("\n");
    if (lines.length && lines[lines.length - 1] === "") lines.pop(); // trailing NDJSON newline
    totalLines += lines.length;
    const hour = String(Math.floor(offset / 60)).padStart(2, "0");
    const minute = String(offset % 60).padStart(2, "0");
    if (offset === 0 || offset === 4 || offset === 14) {
      console.log(`  received ${lines.length} lines for ${date} ${hour}:${minute} UTC`);
    }

    for (const line of lines) {
      if (!line.trim()) {
        disconnectMarkers++;
        throw new Error(`${date} offset ${offset}: Tardis marked a feed disconnect; refusing to carry book state across it`);
      }
      const separator = line.indexOf(" ");
      if (separator < 1) throw new Error(`${date} offset ${offset}: malformed timestamped message line`);
      let message;
      try {
        message = JSON.parse(line.slice(separator + 1));
      } catch {
        throw new Error(`${date} offset ${offset}: non-JSON message line`);
      }
      totalMessages++;
      if (!message || typeof message !== "object" || !message.data) continue;
      const stream = String(message.stream ?? "");
      const streamSymbol = stream.split("@")[0].toUpperCase();
      const symbol = symbols.find(s => s === streamSymbol);
      if (!symbol) continue;
      const book = books.get(symbol);
      const data = message.data;

      if (data.lastUpdateId !== undefined || stream.includes("@depthSnapshot")) {
        book.snapshotCount++;
        if (book.snapshotCount > 1) {
          throw new Error(`${date} ${symbol}: unexpected additional snapshot; reconnect handling needs a fresh validation`);
        }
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
        for (const update of book.buffered) applyUpdate(book, update, symbol, date, offset);
        book.buffered.length = 0;
      } else if (stream.includes("@depth")) {
        book.depthMessages++;
        const localTimestamp = line.slice(0, separator);
        if (book.firstTimestamp === null) book.firstTimestamp = localTimestamp;
        book.lastTimestamp = localTimestamp;
        if (book.lastUpdateId === null) book.buffered.push(data);
        else applyUpdate(book, data, symbol, date, offset);
      }
    }

    if (checkpointOffsets.includes(offset)) {
      const summaries = symbols.map(symbol => summarizeBook(books.get(symbol), symbol, date, offset));
      checkpoints.push({ date, offset, summaries });
    }
  }

  return { date, totalLines, totalMessages, disconnectMarkers, checkpoints };
}

const results = [];
for (const date of sampleDates) {
  console.log(`\nReplaying ${date} continuously from 00:00 UTC for ${replayMinutes} minutes...`);
  results.push(await replayWindow(date));
}

console.log("\n=== CONTINUOUS RECONSTRUCTION RESULTS ===");
for (const result of results) {
  console.log(`\n${result.date}: ${result.totalLines} lines / ${result.totalMessages} valid messages / disconnect markers ${result.disconnectMarkers}`);
  for (const checkpoint of result.checkpoints) {
    const time = `00:${String(checkpoint.offset).padStart(2, "0")}`;
    console.log(`\nCheckpoint after ${time} minute:`);
    for (const book of checkpoint.summaries) {
      console.log(`${book.symbol}: PASS | updates applied ${book.appliedUpdates}, stale ${book.staleUpdates} | levels ${book.bidLevels} bids / ${book.askLevels} asks | bid ${book.bestBid}, ask ${book.bestAsk}, spread ${book.spreadBps.toFixed(4)} bps`);
      for (const [amount, cost] of Object.entries(book.execution)) {
        if (!cost) {
          console.log(`  ${amount} USDT: insufficient visible depth for full fill`);
        } else {
          console.log(`  ${amount} USDT: buy impact ${cost.buyImpactBps} bps, sell impact ${cost.sellImpactBps} bps; total vs mid buy ${cost.buyTotalCostVsMidBps}, sell ${cost.sellTotalCostVsMidBps} bps`);
        }
      }
    }
  }
}
console.log(`\nRESULT: PASS — continuous L2 reconstruction for ${symbols.length} markets across ${sampleDates.length} dates, with ${checkpointOffsets.length} checkpoints per date (${symbols.length * sampleDates.length * checkpointOffsets.length} reconstructed book checkpoints).`);
