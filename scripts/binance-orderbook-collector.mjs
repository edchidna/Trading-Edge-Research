/**
 * Binance Spot order-book snapshot collector.
 * Uses public REST market data only; no API key or trading permission required.
 * Compatible with Node.js 18+.
 *
 * Run from the repository root:
 *   node scripts/binance-orderbook-collector.mjs
 *
 * Optional environment variables:
 *   BINANCE_BASE_URL=https://data-api.binance.vision
 *   SNAPSHOT_INTERVAL_MS=5000
 *   ORDERBOOK_LIMIT=100
 */
import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT"];
const BASE_URL = process.env.BINANCE_BASE_URL || "https://data-api.binance.vision";
const INTERVAL_MS = Math.max(1000, Number(process.env.SNAPSHOT_INTERVAL_MS || 5000));
const COLLECTION_DURATION_MS = Math.max(0, Number(process.env.COLLECTION_DURATION_MS || 0));
const LIMIT = Math.min(1000, Math.max(5, Number(process.env.ORDERBOOK_LIMIT || 100)));
const OUTPUT_DIR = join(process.cwd(), "market-data", "orderbook-live");

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
await mkdir(OUTPUT_DIR, { recursive: true });
const outputPath = join(OUTPUT_DIR, `binance-spot-depth-${stamp}.ndjson`);
const output = createWriteStream(outputPath, { flags: "wx" });

let stopping = false;
let snapshotCount = 0;
let errorCount = 0;

process.on("SIGINT", () => {
  stopping = true;
  console.log("\nStopping after the current collection cycle...");
});

async function fetchBook(symbol) {
  const url = new URL("/api/v3/depth", BASE_URL);
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("limit", String(LIMIT));

  const started = Date.now();
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const receivedAt = new Date().toISOString();
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${symbol}: HTTP ${response.status} ${body.slice(0, 180)}`);
  }

  const book = await response.json();
  if (!Number.isSafeInteger(book.lastUpdateId) || !Array.isArray(book.bids) || !Array.isArray(book.asks)
    || book.bids.length === 0 || book.asks.length === 0) {
    throw new Error(`${symbol}: unexpected order-book response`);
  }

  const bestBid = Number(book.bids[0][0]);
  const bestAsk = Number(book.asks[0][0]);
  if (!(Number.isFinite(bestBid) && Number.isFinite(bestAsk) && bestBid > 0 && bestAsk > bestBid)) {
    throw new Error(`${symbol}: invalid/crossed best bid and ask`);
  }
  for (let i = 0; i < book.bids.length; i++) {
    const price = Number(book.bids[i][0]);
    const quantity = Number(book.bids[i][1]);
    if (!(price > 0 && quantity > 0 && Number.isFinite(price) && Number.isFinite(quantity))) {
      throw new Error(`${symbol}: invalid bid level at index ${i}`);
    }
    if (i > 0 && Number(book.bids[i - 1][0]) < price) {
      throw new Error(`${symbol}: bid levels are not sorted descending`);
    }
  }
  for (let i = 0; i < book.asks.length; i++) {
    const price = Number(book.asks[i][0]);
    const quantity = Number(book.asks[i][1]);
    if (!(price > 0 && quantity > 0 && Number.isFinite(price) && Number.isFinite(quantity))) {
      throw new Error(`${symbol}: invalid ask level at index ${i}`);
    }
    if (i > 0 && Number(book.asks[i - 1][0]) > price) {
      throw new Error(`${symbol}: ask levels are not sorted ascending`);
    }
  }

  return {
    receivedAt,
    symbol,
    lastUpdateId: book.lastUpdateId,
    requestLatencyMs: Date.now() - started,
    limit: LIMIT,
    bids: book.bids,
    asks: book.asks
  };
}

console.log("Binance Spot public order-book collector");
console.log(`Symbols: ${SYMBOLS.join(", ")}`);
console.log(`Snapshot interval: ${INTERVAL_MS} ms; depth levels per side: ${LIMIT}`);
console.log("No API key is used. Press Ctrl+C to stop.");
if (COLLECTION_DURATION_MS > 0) console.log(`Collection duration: ${COLLECTION_DURATION_MS} ms`);
const durationTimer = COLLECTION_DURATION_MS > 0 ? setTimeout(() => {
  stopping = true;
  console.log("\\nConfigured collection duration reached; stopping after current request.");
}, COLLECTION_DURATION_MS) : null;
console.log(`Output: ${outputPath}`);

while (!stopping) {
  const cycleStarted = Date.now();

  for (const symbol of SYMBOLS) {
    if (stopping) break;
    try {
      const snapshot = await fetchBook(symbol);
      if (!output.write(JSON.stringify(snapshot) + "\n")) {
        await new Promise(resolve => output.once("drain", resolve));
      }
      snapshotCount += 1;
    } catch (error) {
      errorCount += 1;
      console.error(new Date().toISOString(), error.message);
    }
  }

  const remaining = INTERVAL_MS - (Date.now() - cycleStarted);
  if (!stopping && remaining > 0) await sleep(remaining);
}

if (durationTimer) clearTimeout(durationTimer);
await new Promise((resolve, reject) => {
  output.on("error", reject);
  output.end(resolve);
});

console.log(`Finished. Saved ${snapshotCount} snapshots; errors: ${errorCount}.`);
console.log(`File: ${outputPath}`);
if (errorCount > 0) process.exitCode = 1;
