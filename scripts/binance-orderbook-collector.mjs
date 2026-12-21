/**
 * Binance Spot order-book snapshot collector.
 * Uses public REST market data only; no API key or trading permission required.
 * Compatible with Node.js 18+.
 *
 * Run from the repository root:
 *   node scripts/binance-orderbook-collector.mjs
 *
 * Optional environment variables:
 *   BINANCE_BASE_URL=https://api.binance.com
 *   SNAPSHOT_INTERVAL_MS=5000
 *   ORDERBOOK_LIMIT=100
 */
import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT"];
const BASE_URL = process.env.BINANCE_BASE_URL || "https://api.binance.com";
const INTERVAL_MS = Math.max(1000, Number(process.env.SNAPSHOT_INTERVAL_MS || 5000));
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
  if (!Array.isArray(book.bids) || !Array.isArray(book.asks)) {
    throw new Error(`${symbol}: unexpected order-book response`);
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

await new Promise((resolve, reject) => {
  output.on("error", reject);
  output.end(resolve);
});

console.log(`Finished. Saved ${snapshotCount} snapshots; errors: ${errorCount}.`);
console.log(`File: ${outputPath}`);
