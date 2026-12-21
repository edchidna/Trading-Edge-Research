// Reconstruct and sample Binance Spot L2 books from public WebSocket depth updates.
// One REST snapshot per symbol seeds each book; all subsequent updates are sequence-checked.
// Public market data only. No API keys, account access, trading, or local-machine execution.
import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { join } from "node:path";

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const REST_BASE_URL = process.env.BINANCE_BASE_URL || "https://data-api.binance.vision";
const WS_BASE_URL = process.env.BINANCE_WS_URL || "wss://data-stream.binance.vision";
const SNAPSHOT_LIMIT = Math.min(5000, Math.max(100, Number(process.env.ORDERBOOK_SNAPSHOT_LIMIT || 1000)));
const STORED_LEVELS = Math.min(SNAPSHOT_LIMIT, Math.max(20, Number(process.env.STORED_BOOK_LEVELS || 100)));
const SAMPLE_INTERVAL_MS = Math.max(1000, Number(process.env.SNAPSHOT_INTERVAL_MS || 5000));
const COLLECTION_DURATION_MS = Math.max(0, Number(process.env.COLLECTION_DURATION_MS || 0));
const OUTPUT_DIR = join(process.cwd(), "market-data", "orderbook-live");

if (typeof WebSocket !== "function") {
  throw new Error(`Node runtime does not expose WebSocket (Node ${process.version})`);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
await mkdir(OUTPUT_DIR, { recursive: true });
const outputPath = join(OUTPUT_DIR, `binance-depth-stream-${stamp}.ndjson`);
const output = createWriteStream(outputPath, { flags: "wx" });

const books = new Map(SYMBOLS.map(symbol => [symbol, {
  bids: new Map(), asks: new Map(), buffered: [], snapshotCount: 0,
  lastUpdateId: null, firstUpdateValidated: false, syncReady: false,
  initialSnapshotLatencyMs: null, lastReceivedAt: null, lastEventTime: null,
  updatesApplied: 0, staleUpdates: 0, updatesSinceSample: 0, samplesWritten: 0
}]));

let stopping = false;
let fatalError = null;
let sampleTimer = null;
let durationTimer = null;
let stopResolve;
const stopPromise = new Promise(resolve => { stopResolve = resolve; });

function requestStop(reason) {
  if (stopping) return;
  stopping = true;
  console.log(`\nStopping collector: ${reason}`);
  if (sampleTimer) clearInterval(sampleTimer);
  if (durationTimer) clearTimeout(durationTimer);
  if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
    try { ws.close(1000, "collection complete"); } catch {}
  }
  stopResolve();
}

function fail(error) {
  if (!fatalError) fatalError = error instanceof Error ? error : new Error(String(error));
  console.error("FATAL:", fatalError.message);
  requestStop("fatal data or connection error");
}

function applySide(bookSide, changes, symbol) {
  if (!Array.isArray(changes)) throw new Error(`${symbol}: depth side is not an array`);
  for (const level of changes) {
    if (!Array.isArray(level) || level.length < 2) throw new Error(`${symbol}: malformed price level`);
    const priceText = String(level[0]);
    const price = Number(priceText);
    const quantity = Number(level[1]);
    if (!(Number.isFinite(price) && price > 0 && Number.isFinite(quantity) && quantity >= 0)) {
      throw new Error(`${symbol}: invalid price or quantity in depth update`);
    }
    if (quantity === 0) bookSide.delete(priceText);
    else bookSide.set(priceText, quantity);
  }
}

function applyUpdate(state, data, symbol, receivedAt) {
  const U = Number(data.U);
  const u = Number(data.u);
  if (!Number.isSafeInteger(U) || !Number.isSafeInteger(u) || U <= 0 || u < U) {
    throw new Error(`${symbol}: malformed depth update IDs U=${data.U}, u=${data.u}`);
  }
  if (u <= state.lastUpdateId) {
    state.staleUpdates++;
    return;
  }
  if (!state.firstUpdateValidated) {
    if (!(U <= state.lastUpdateId + 1 && u >= state.lastUpdateId + 1)) {
      throw new Error(`${symbol}: first update does not bridge REST snapshot; U=${U}, u=${u}, snapshot=${state.lastUpdateId}`);
    }
    state.firstUpdateValidated = true;
  } else if (U > state.lastUpdateId + 1) {
    throw new Error(`${symbol}: sequence gap; expected update covering ${state.lastUpdateId + 1}, received U=${U}, u=${u}`);
  }
  applySide(state.bids, data.b, symbol);
  applySide(state.asks, data.a, symbol);
  state.lastUpdateId = u;
  state.lastReceivedAt = receivedAt;
  state.lastEventTime = Number(data.E) || null;
  state.updatesApplied++;
  state.updatesSinceSample++;
}

async function fetchInitialSnapshot(symbol) {
  const url = new URL("/api/v3/depth", REST_BASE_URL);
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("limit", String(SNAPSHOT_LIMIT));
  const started = Date.now();
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${symbol}: REST snapshot HTTP ${response.status} ${(await response.text()).slice(0, 200)}`);
  const data = await response.json();
  const latency = Date.now() - started;
  if (!Number.isSafeInteger(data.lastUpdateId) || !Array.isArray(data.bids) || !Array.isArray(data.asks)
    || data.bids.length === 0 || data.asks.length === 0) {
    throw new Error(`${symbol}: malformed REST snapshot`);
  }
  return { data, latency };
}

function topLevels(levelMap, side) {
  return [...levelMap.entries()]
    .map(([price, quantity]) => [price, quantity])
    .sort((a, b) => side === "bid" ? Number(b[0]) - Number(a[0]) : Number(a[0]) - Number(b[0]))
    .slice(0, STORED_LEVELS);
}

let sampling = false;
async function writeSnapshots() {
  if (sampling || stopping) return;
  sampling = true;
  try {
    const receivedAt = new Date().toISOString();
    for (const symbol of SYMBOLS) {
      const state = books.get(symbol);
      if (!state.syncReady) throw new Error(`${symbol}: book not synchronized`);
      const bids = topLevels(state.bids, "bid");
      const asks = topLevels(state.asks, "ask");
      if (bids.length === 0 || asks.length === 0) throw new Error(`${symbol}: empty reconstructed book`);
      const bestBid = Number(bids[0][0]);
      const bestAsk = Number(asks[0][0]);
      if (!(bestBid > 0 && bestAsk > bestBid)) {
        throw new Error(`${symbol}: invalid/crossed reconstructed BBO bid=${bestBid}, ask=${bestAsk}`);
      }
      const snapshotAgeMs = state.lastReceivedAt
        ? Math.max(0, Date.now() - Date.parse(state.lastReceivedAt))
        : null;
      const row = {
        receivedAt,
        symbol,
        source: "Binance Spot public WebSocket depth@100ms + REST snapshot",
        lastUpdateId: state.lastUpdateId,
        initialSnapshotLatencyMs: state.initialSnapshotLatencyMs,
        updatesAppliedTotal: state.updatesApplied,
        updatesSincePreviousSnapshot: state.updatesSinceSample,
        staleUpdatesTotal: state.staleUpdates,
        lastEventTime: state.lastEventTime,
        lastDepthMessageReceivedAt: state.lastReceivedAt,
        snapshotAgeMs,
        storedLevelsPerSide: STORED_LEVELS,
        availableBookLevels: { bids: state.bids.size, asks: state.asks.size },
        bids,
        asks
      };
      if (!output.write(JSON.stringify(row) + "\n")) {
        await new Promise((resolve, reject) => {
          output.once("drain", resolve);
          output.once("error", reject);
        });
      }
      state.samplesWritten++;
      state.updatesSinceSample = 0;
    }
  } catch (error) {
    fail(error);
  } finally {
    sampling = false;
  }
}

const streamNames = SYMBOLS.map(symbol => `${symbol.toLowerCase()}@depth@100ms`).join("/");
const wsUrl = `${WS_BASE_URL}/stream?streams=${streamNames}`;
const ws = new WebSocket(wsUrl);

ws.addEventListener("message", event => {
  if (stopping || fatalError) return;
  try {
    const message = JSON.parse(String(event.data));
    const stream = String(message.stream ?? "");
    const symbol = stream.split("@")[0].toUpperCase();
    const state = books.get(symbol);
    const data = message.data;
    if (!state || !data || data.s?.toUpperCase() !== symbol) return;
    if (!Array.isArray(data.b) || !Array.isArray(data.a)) {
      throw new Error(`${symbol}: depth message missing bid/ask changes`);
    }
    const receivedAt = new Date().toISOString();
    if (!state.syncReady) {
      if (state.buffered.length >= 10000) throw new Error(`${symbol}: pre-snapshot update buffer exceeded`);
      state.buffered.push({ data, receivedAt });
    } else {
      applyUpdate(state, data, symbol, receivedAt);
    }
  } catch (error) {
    fail(error);
  }
});

ws.addEventListener("error", () => {
  if (!stopping) fail(new Error("Binance public WebSocket connection error"));
});
ws.addEventListener("close", event => {
  if (!stopping) fail(new Error(`Binance public WebSocket closed unexpectedly (code ${event.code})`));
});

console.log("Binance Spot public depth stream collector");
console.log(`Symbols: ${SYMBOLS.join(", ")}`);
console.log(`REST snapshot limit: ${SNAPSHOT_LIMIT}; stored levels per side: ${STORED_LEVELS}`);
console.log(`Sampling every ${SAMPLE_INTERVAL_MS} ms; duration: ${COLLECTION_DURATION_MS > 0 ? COLLECTION_DURATION_MS + " ms" : "until stopped"}`);
console.log("No API key, account access, or trading permissions are used.");
console.log(`Output: ${outputPath}`);

try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("WebSocket connection timed out")), 15000);
    ws.addEventListener("open", () => { clearTimeout(timer); resolve(); }, { once: true });
    ws.addEventListener("error", () => { clearTimeout(timer); reject(new Error("WebSocket connection failed")); }, { once: true });
  });
  console.log("Connected to Binance public depth streams.");

  const initialSnapshots = await Promise.all(SYMBOLS.map(async symbol => [symbol, await fetchInitialSnapshot(symbol)]));
  for (const [symbol, result] of initialSnapshots) {
    const state = books.get(symbol);
    const data = result.data;
    state.bids = new Map();
    state.asks = new Map();
    applySide(state.bids, data.bids, symbol);
    applySide(state.asks, data.asks, symbol);
    state.lastUpdateId = data.lastUpdateId;
    state.snapshotCount = 1;
    state.initialSnapshotLatencyMs = result.latency;
    const buffered = state.buffered;
    state.buffered = [];
    for (const update of buffered) applyUpdate(state, update.data, symbol, update.receivedAt);
    state.syncReady = true;
    console.log(`${symbol}: REST snapshot loaded at update ${state.lastUpdateId}; buffered ${buffered.length} messages; REST snapshot ${result.latency} ms`);
  }

  const syncDeadline = Date.now() + 10000;
  while (!SYMBOLS.every(symbol => books.get(symbol).firstUpdateValidated) && !fatalError && Date.now() < syncDeadline) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (fatalError) throw fatalError;
  for (const symbol of SYMBOLS) {
    if (!books.get(symbol).firstUpdateValidated) {
      throw new Error(`${symbol}: no depth update overlapped the REST snapshot within 10 seconds`);
    }
  }
  console.log("All four REST snapshots successfully synchronized with the live depth streams.");
  await writeSnapshots();
  sampleTimer = setInterval(() => { void writeSnapshots(); }, SAMPLE_INTERVAL_MS);
  if (COLLECTION_DURATION_MS > 0) {
    durationTimer = setTimeout(() => requestStop("configured collection duration reached"), COLLECTION_DURATION_MS);
  }
  process.on("SIGINT", () => requestStop("SIGINT received"));
  process.on("SIGTERM", () => requestStop("SIGTERM received"));
  await stopPromise;
} catch (error) {
  fatalError = error instanceof Error ? error : new Error(String(error));
  console.error("FATAL:", fatalError.message);
  requestStop("initialization failed");
}

if (sampleTimer) clearInterval(sampleTimer);
if (durationTimer) clearTimeout(durationTimer);
if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
  try { ws.close(1000, "collector stopped"); } catch {}
}
await new Promise(resolve => {
  if (ws.readyState === WebSocket.CLOSED) return resolve();
  const timer = setTimeout(resolve, 3000);
  ws.addEventListener("close", () => { clearTimeout(timer); resolve(); }, { once: true });
});
await new Promise((resolve, reject) => {
  output.once("error", reject);
  output.end(resolve);
});

for (const symbol of SYMBOLS) {
  const state = books.get(symbol);
  console.log(`${symbol}: ${state.samplesWritten} samples; ${state.updatesApplied} updates applied; ${state.staleUpdates} stale updates ignored`);
}
console.log(`Finished. Output file: ${outputPath}`);
if (fatalError) process.exitCode = 1;
