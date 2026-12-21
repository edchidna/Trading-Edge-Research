// Validate and summarize snapshots produced by binance-orderbook-collector.mjs.
// This runs only on a GitHub-hosted runner; no local machine or account credentials.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const directory = join(process.cwd(), "market-data", "orderbook-live");
const expectedSymbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const minimumSnapshotsPerSymbol = 6;
const notionals = [50, 100, 250, 500, 1000, 5000, 10000, 25000];

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
}
function median(values) { return percentile(values, 0.5); }

function validateSnapshot(snapshot, file, lineNumber) {
  const where = `${file}:${lineNumber}`;
  if (!expectedSymbols.includes(snapshot.symbol)) throw new Error(`${where}: unexpected symbol ${snapshot.symbol}`);
  if (!Number.isSafeInteger(snapshot.lastUpdateId) || snapshot.lastUpdateId < 0) {
    throw new Error(`${where}: invalid lastUpdateId`);
  }
  if (!Array.isArray(snapshot.bids) || !Array.isArray(snapshot.asks)
    || snapshot.bids.length === 0 || snapshot.asks.length === 0) {
    throw new Error(`${where}: missing order book sides`);
  }
  const bestBid = Number(snapshot.bids[0][0]);
  const bestAsk = Number(snapshot.asks[0][0]);
  if (!(bestBid > 0 && bestAsk > bestBid)) throw new Error(`${where}: crossed/invalid BBO`);
  for (let i = 0; i < snapshot.bids.length; i++) {
    const price = Number(snapshot.bids[i][0]);
    const quantity = Number(snapshot.bids[i][1]);
    if (!(price > 0 && quantity > 0 && Number.isFinite(price) && Number.isFinite(quantity))) {
      throw new Error(`${where}: invalid bid level ${i}`);
    }
    if (i > 0 && Number(snapshot.bids[i - 1][0]) < price) {
      throw new Error(`${where}: bids not sorted descending`);
    }
  }
  for (let i = 0; i < snapshot.asks.length; i++) {
    const price = Number(snapshot.asks[i][0]);
    const quantity = Number(snapshot.asks[i][1]);
    if (!(price > 0 && quantity > 0 && Number.isFinite(price) && Number.isFinite(quantity))) {
      throw new Error(`${where}: invalid ask level ${i}`);
    }
    if (i > 0 && Number(snapshot.asks[i - 1][0]) > price) {
      throw new Error(`${where}: asks not sorted ascending`);
    }
  }
  if (typeof snapshot.receivedAt !== "string" || !Number.isFinite(Date.parse(snapshot.receivedAt))) {
    throw new Error(`${where}: invalid receivedAt timestamp`);
  }
  const snapshotLatency = snapshot.initialSnapshotLatencyMs ?? snapshot.requestLatencyMs;
  if (!Number.isFinite(snapshotLatency) || snapshotLatency < 0) {
    throw new Error(`${where}: invalid initial REST snapshot latency`);
  }
  if (snapshot.updatesSincePreviousSnapshot !== undefined
    && (!Number.isSafeInteger(snapshot.updatesSincePreviousSnapshot) || snapshot.updatesSincePreviousSnapshot < 0)) {
    throw new Error(`${where}: invalid updatesSincePreviousSnapshot`);
  }
  if (snapshot.snapshotAgeMs !== undefined
    && (!Number.isFinite(snapshot.snapshotAgeMs) || snapshot.snapshotAgeMs < 0)) {
    throw new Error(`${where}: invalid snapshotAgeMs`);
  }
}

function executionCost(snapshot, side, quoteNotional) {
  const bids = snapshot.bids;
  const asks = snapshot.asks;
  const bestBid = Number(bids[0][0]);
  const bestAsk = Number(asks[0][0]);
  const mid = (bestBid + bestAsk) / 2;
  const levels = (side === "buy" ? asks : bids).map(([p, q]) => [Number(p), Number(q)]);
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
  const totalCostVsMidBps = side === "buy"
    ? (vwap / mid - 1) * 10000
    : (1 - vwap / mid) * 10000;
  return { impactBps, totalCostVsMidBps };
}

const entries = await readdir(directory);
const files = entries.filter(name => name.endsWith(".ndjson")).sort();
if (files.length === 0) throw new Error("No collector NDJSON files found");

const snapshotsBySymbol = new Map(expectedSymbols.map(symbol => [symbol, []]));
let totalSnapshots = 0;
for (const file of files) {
  const text = await readFile(join(directory, file), "utf8");
  const lines = text.split("\n").filter(line => line.trim());
  for (let i = 0; i < lines.length; i++) {
    let snapshot;
    try { snapshot = JSON.parse(lines[i]); }
    catch { throw new Error(`${file}:${i + 1}: invalid JSON`); }
    validateSnapshot(snapshot, file, i + 1);
    snapshotsBySymbol.get(snapshot.symbol).push(snapshot);
    totalSnapshots++;
  }
}

const summary = {
  source: "Binance Spot public WebSocket depth@100ms with REST initial snapshots",
  executionCostMethod: "Sweep hypothetical market orders through visible reconstructed L2 levels; report spread-plus-impact relative to midpoint.",
  files,
  totalSnapshots,
  minimumSnapshotsPerSymbol,
  symbols: {}
};

for (const symbol of expectedSymbols) {
  const snapshots = snapshotsBySymbol.get(symbol).sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
  if (snapshots.length < minimumSnapshotsPerSymbol) {
    throw new Error(`${symbol}: only ${snapshots.length} valid snapshots; minimum required is ${minimumSnapshotsPerSymbol}`);
  }
  for (let i = 1; i < snapshots.length; i++) {
    if (snapshots[i].receivedAt < snapshots[i - 1].receivedAt) {
      throw new Error(`${symbol}: snapshot timestamps are not chronological`);
    }
    if (snapshots[i].lastUpdateId < snapshots[i - 1].lastUpdateId) {
      throw new Error(`${symbol}: lastUpdateId moved backwards between snapshots`);
    }
    if (snapshots[i].updatesAppliedTotal !== undefined
      && snapshots[i - 1].updatesAppliedTotal !== undefined
      && snapshots[i].updatesAppliedTotal < snapshots[i - 1].updatesAppliedTotal) {
      throw new Error(`${symbol}: cumulative applied update count moved backwards`);
    }
  }

  const spreads = [];
  const latencies = [];
  const updatesPerSample = [];
  const snapshotAges = [];
  const sizeStats = {};
  for (const snapshot of snapshots) {
    const bid = Number(snapshot.bids[0][0]);
    const ask = Number(snapshot.asks[0][0]);
    const mid = (bid + ask) / 2;
    spreads.push(((ask - bid) / mid) * 10000);
    latencies.push(snapshot.initialSnapshotLatencyMs ?? snapshot.requestLatencyMs);
    if (Number.isFinite(snapshot.updatesSincePreviousSnapshot)) updatesPerSample.push(snapshot.updatesSincePreviousSnapshot);
    if (Number.isFinite(snapshot.snapshotAgeMs)) snapshotAges.push(snapshot.snapshotAgeMs);
  }

  for (const amount of notionals) {
    const buys = [];
    const sells = [];
    const buyTotal = [];
    const sellTotal = [];
    let fullFills = 0;
    for (const snapshot of snapshots) {
      const buy = executionCost(snapshot, "buy", amount);
      const sell = executionCost(snapshot, "sell", amount);
      if (buy && sell) {
        fullFills++;
        buys.push(buy.impactBps);
        sells.push(sell.impactBps);
        buyTotal.push(buy.totalCostVsMidBps);
        sellTotal.push(sell.totalCostVsMidBps);
      }
    }
    sizeStats[amount] = {
      fullFillRatePct: Number((fullFills / snapshots.length * 100).toFixed(2)),
      buyImpactMedianBps: median(buys) === null ? null : Number(median(buys).toFixed(4)),
      buyImpactP95Bps: percentile(buys, 0.95) === null ? null : Number(percentile(buys, 0.95).toFixed(4)),
      sellImpactMedianBps: median(sells) === null ? null : Number(median(sells).toFixed(4)),
      sellImpactP95Bps: percentile(sells, 0.95) === null ? null : Number(percentile(sells, 0.95).toFixed(4)),
      roundTripCostMedianBps: median(buyTotal.map((v, i) => v + sellTotal[i])) === null
        ? null : Number(median(buyTotal.map((v, i) => v + sellTotal[i])).toFixed(4)),
      roundTripCostP95Bps: percentile(buyTotal.map((v, i) => v + sellTotal[i]), 0.95) === null
        ? null : Number(percentile(buyTotal.map((v, i) => v + sellTotal[i]), 0.95).toFixed(4))
    };
  }

  summary.symbols[symbol] = {
    snapshotCount: snapshots.length,
    firstReceivedAt: snapshots[0].receivedAt,
    lastReceivedAt: snapshots[snapshots.length - 1].receivedAt,
    medianSpreadBps: Number(median(spreads).toFixed(4)),
    p95SpreadBps: Number(percentile(spreads, 0.95).toFixed(4)),
    medianInitialSnapshotLatencyMs: Number(median(latencies).toFixed(2)),
    p95InitialSnapshotLatencyMs: Number(percentile(latencies, 0.95).toFixed(2)),
    medianUpdatesPerSample: updatesPerSample.length ? median(updatesPerSample) : null,
    p95UpdatesPerSample: updatesPerSample.length ? percentile(updatesPerSample, 0.95) : null,
    medianSnapshotAgeMs: snapshotAges.length ? Number(median(snapshotAges).toFixed(2)) : null,
    p95SnapshotAgeMs: snapshotAges.length ? Number(percentile(snapshotAges, 0.95).toFixed(2)) : null,
    executionByNotional: sizeStats
  };
}

const summaryPath = join(directory, "summary.json");
await writeFile(summaryPath, JSON.stringify(summary, null, 2) + "\n");
console.log("PASS: collected Binance Spot snapshots passed structural, ordering, and book-integrity checks.");
console.log(`Files: ${files.length}; total valid snapshots: ${totalSnapshots}`);
for (const [symbol, stats] of Object.entries(summary.symbols)) {
  console.log(`${symbol}: ${stats.snapshotCount} snapshots | spread median/p95 ${stats.medianSpreadBps}/${stats.p95SpreadBps} bps | initial REST snapshot latency median/p95 ${stats.medianInitialSnapshotLatencyMs}/${stats.p95InitialSnapshotLatencyMs} ms | updates/sample median/p95 ${stats.medianUpdatesPerSample}/${stats.p95UpdatesPerSample}`);
  for (const [amount, cost] of Object.entries(stats.executionByNotional)) {
    console.log(`  ${amount} USDT: full fills ${cost.fullFillRatePct}% | round-trip cost median/p95 ${cost.roundTripCostMedianBps}/${cost.roundTripCostP95Bps} bps`);
  }
}
console.log(`Summary written to ${summaryPath}`);
