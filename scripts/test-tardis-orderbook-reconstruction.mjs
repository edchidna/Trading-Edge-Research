// Short, read-only reconstruction check for Binance Spot BTCUSDT using Tardis public sample data.
// No API keys, trading, secrets, laptop execution, or persistent collection.
const timeoutMs = 20000;
const sampleDate = "2026-12-01";
const params = new URLSearchParams({
  from: sampleDate,
  filters: JSON.stringify([
    { channel: "depth", symbols: ["btcusdt"] },
    { channel: "depthSnapshot", symbols: ["btcusdt"] }
  ])
});
const url = `https://api.tardis.dev/v1/data-feeds/binance?${params.toString()}`;

const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), timeoutMs);
let response;
try {
  response = await fetch(url, {
    signal: controller.signal,
    headers: { "user-agent": "Trading-Edge-Research-orderbook-reconstruction-check/1.0" }
  });
} finally {
  clearTimeout(timer);
}
if (!response.ok) {
  throw new Error(`Tardis HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

const body = await response.text();
const lines = body.split("\n").filter(line => line.trim());
const buffered = [];
let bids = null;
let asks = null;
let lastUpdateId = null;
let snapshotLastUpdateId = null;
let snapshots = 0;
let depthMessages = 0;
let appliedUpdates = 0;
let ignoredUpdates = 0;
let firstUpdateValidated = false;
let firstTimestamp = null;
let lastTimestamp = null;

function applySide(book, changes) {
  if (!Array.isArray(changes)) throw new Error("Depth update side is not an array");
  for (const level of changes) {
    if (!Array.isArray(level) || level.length < 2) throw new Error("Malformed price level");
    const price = Number(level[0]);
    const quantity = Number(level[1]);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(quantity) || quantity < 0) {
      throw new Error("Invalid price or quantity in depth update");
    }
    if (quantity === 0) book.delete(price);
    else book.set(price, quantity);
  }
}

function applyUpdate(update) {
  const U = Number(update.U);
  const u = Number(update.u);
  if (!Number.isSafeInteger(U) || !Number.isSafeInteger(u) || U <= 0 || u < U) {
    throw new Error("Malformed Binance update sequence numbers");
  }
  if (u <= lastUpdateId) {
    ignoredUpdates++;
    return;
  }
  if (!firstUpdateValidated) {
    if (!(U <= lastUpdateId + 1 && u >= lastUpdateId + 1)) {
      throw new Error(`Initial update does not bridge snapshot: U=${U}, u=${u}, snapshot lastUpdateId=${lastUpdateId}`);
    }
    firstUpdateValidated = true;
  } else if (U > lastUpdateId + 1) {
    throw new Error(`Sequence gap: expected update covering ${lastUpdateId + 1}, received U=${U}, u=${u}`);
  }
  applySide(bids, update.b);
  applySide(asks, update.a);
  lastUpdateId = u;
  appliedUpdates++;
}

for (const line of lines) {
  const separator = line.indexOf(" ");
  if (separator < 1) continue;
  const localTimestamp = line.slice(0, separator);
  let message;
  try {
    message = JSON.parse(line.slice(separator + 1));
  } catch {
    throw new Error("Tardis returned a non-JSON message line");
  }
  if (!message || typeof message !== "object" || !message.data) continue;
  const stream = String(message.stream ?? "");
  const data = message.data;
  if (stream.includes("@depthSnapshot") || data.lastUpdateId !== undefined) {
    snapshots++;
    if (snapshots > 1) throw new Error("Unexpected second snapshot in this one-minute test window");
    if (!Array.isArray(data.bids) || !Array.isArray(data.asks)) throw new Error("Snapshot is missing bids or asks");
    bids = new Map();
    asks = new Map();
    applySide(bids, data.bids);
    applySide(asks, data.asks);
    lastUpdateId = Number(data.lastUpdateId);
    snapshotLastUpdateId = lastUpdateId;
    if (!Number.isSafeInteger(lastUpdateId) || lastUpdateId < 0) throw new Error("Invalid snapshot lastUpdateId");
    for (const update of buffered) applyUpdate(update);
    buffered.length = 0;
  } else if (stream.includes("@depth")) {
    depthMessages++;
    if (firstTimestamp === null) firstTimestamp = localTimestamp;
    lastTimestamp = localTimestamp;
    if (lastUpdateId === null) buffered.push(data);
    else applyUpdate(data);
  }
}

if (snapshots !== 1) throw new Error(`Expected exactly one initial snapshot, received ${snapshots}`);
if (depthMessages < 1) throw new Error("No incremental depth updates received");
if (appliedUpdates < 1 || !firstUpdateValidated) throw new Error("No valid incremental updates were applied to the snapshot");
if (bids.size === 0 || asks.size === 0) throw new Error("Reconstructed book has an empty side");

const bestBid = Math.max(...bids.keys());
const bestAsk = Math.min(...asks.keys());
if (!(bestBid > 0 && bestAsk > bestBid)) {
  throw new Error(`Invalid/crossed reconstructed BBO: bid=${bestBid}, ask=${bestAsk}`);
}
const mid = (bestBid + bestAsk) / 2;
const spreadBps = ((bestAsk - bestBid) / mid) * 10000;

function estimateExecution(side, quoteNotional) {
  const levels = [...(side === "buy" ? asks : bids).entries()]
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
  const bestPrice = side === "buy" ? levels[0][0] : levels[0][0];
  const impactBps = (side === "buy" ? (vwap / bestPrice - 1) : (bestPrice / vwap - 1)) * 10000;
  const totalCostBps = (side === "buy" ? (vwap / mid - 1) : (1 - vwap / mid)) * 10000;
  return { vwap, impactBps, totalCostBps };
}

const notionals = [50, 100, 250, 500, 1000];
const execution = {};
for (const amount of notionals) {
  const buy = estimateExecution("buy", amount);
  const sell = estimateExecution("sell", amount);
  if (!buy || !sell) throw new Error(`Insufficient reconstructed depth for ${amount} USDT notional`);
  execution[amount] = {
    buyImpactBps: Number(buy.impactBps.toFixed(4)),
    sellImpactBps: Number(sell.impactBps.toFixed(4)),
    buyTotalCostVsMidBps: Number(buy.totalCostBps.toFixed(4)),
    sellTotalCostVsMidBps: Number(sell.totalCostBps.toFixed(4))
  };
}

console.log("PASS: Tardis one-minute Binance Spot BTCUSDT sample reconstructed.");
console.log(`Messages: ${lines.length} lines; depth updates: ${depthMessages}; applied: ${appliedUpdates}; ignored as stale/covered: ${ignoredUpdates}`);
console.log(`Snapshot lastUpdateId: ${snapshotLastUpdateId}; final update ID: ${lastUpdateId}`);
console.log(`Book levels: ${bids.size} bids / ${asks.size} asks`);
console.log(`Best bid: ${bestBid}; best ask: ${bestAsk}; spread: ${spreadBps.toFixed(4)} bps`);
console.log(`Depth update sample local timestamps: ${firstTimestamp} -> ${lastTimestamp}`);
console.log("Estimated market-order execution costs from reconstructed book (bps):");
console.log("  Impact is measured beyond the best bid/ask; total cost is measured from the midpoint and includes the spread.");
for (const [amount, result] of Object.entries(execution)) {
  console.log(`  ${amount} USDT: buy impact ${result.buyImpactBps}, sell impact ${result.sellImpactBps}; buy total ${result.buyTotalCostVsMidBps}, sell total ${result.sellTotalCostVsMidBps}`);
}
console.log("RESULT: Snapshot, update sequencing, book integrity, and size-based execution estimates passed.");

