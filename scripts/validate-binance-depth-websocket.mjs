// Read-only connectivity and message-shape probe for Binance public Spot depth streams.
// Uses the market-data-only WebSocket domain; no credentials or account streams.
const symbols = ["btcusdt", "ethusdt", "solusdt", "bnbusdt"];
const durationMs = 15000;
const minimumMessagesPerSymbol = 5;
if (typeof WebSocket !== "function") {
  throw new Error(`Node runtime does not expose WebSocket (Node ${process.version})`);
}
const streams = symbols.map(symbol => `${symbol}@depth@100ms`).join("/");
const url = `wss://data-stream.binance.vision/stream?streams=${streams}`;
const counts = Object.fromEntries(symbols.map(symbol => [symbol, 0]));
const malformed = [];
let totalMessages = 0;
let opened = false;
let closed = false;
let fatalError = null;

const ws = new WebSocket(url);
const openedPromise = new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("WebSocket open timed out after 15 seconds")), 15000);
  ws.addEventListener("open", () => {
    opened = true;
    clearTimeout(timer);
    resolve();
  }, { once: true });
  ws.addEventListener("error", () => {
    clearTimeout(timer);
    reject(new Error("WebSocket connection error"));
  }, { once: true });
});
await openedPromise;
console.log("PASS: connected to Binance public market-data WebSocket.");

ws.addEventListener("message", event => {
  try {
    const message = JSON.parse(String(event.data));
    const stream = String(message.stream ?? "");
    const symbol = stream.split("@")[0];
    const data = message.data;
    if (!symbols.includes(symbol)) return;
    if (!data || data.s?.toLowerCase() !== symbol
      || !Number.isSafeInteger(Number(data.U))
      || !Number.isSafeInteger(Number(data.u))
      || !Array.isArray(data.b) || !Array.isArray(data.a)) {
      malformed.push(symbol);
      return;
    }
    totalMessages++;
    counts[symbol]++;
  } catch {
    malformed.push("unparseable");
  }
});

await new Promise(resolve => setTimeout(resolve, durationMs));
ws.addEventListener("close", () => { closed = true; }, { once: true });
ws.close(1000, "validation complete");
await new Promise(resolve => setTimeout(resolve, 250));

if (!opened || malformed.length > 0) {
  throw new Error(`WebSocket probe failed: opened=${opened}, malformed messages=${malformed.length}`);
}
for (const symbol of symbols) {
  if (counts[symbol] < minimumMessagesPerSymbol) {
    throw new Error(`${symbol}: received only ${counts[symbol]} valid depth updates`);
  }
}
console.log(`Total valid depth messages: ${totalMessages}`);
for (const symbol of symbols) console.log(`${symbol.toUpperCase()}: ${counts[symbol]} valid depth updates`);
console.log("RESULT: Binance public WebSocket connectivity and depth message structure passed.");
