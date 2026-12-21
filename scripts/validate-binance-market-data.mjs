// Read-only validation of two public sources for Binance Spot market data.
// No API keys, account access, trading, or local-machine execution is required.
const timeoutMs = 20000;

async function request(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "user-agent": "Trading-Edge-Research-data-source-check/1.0" }
    });
    const body = await response.text();
    return { status: response.status, ok: response.ok, body };
  } finally {
    clearTimeout(timer);
  }
}

let failures = 0;

// Test Binance's official market-data-only REST hostname.
console.log("\n[1/2] Binance market-data-only REST: BTCUSDT depth");
try {
  const url = "https://data-api.binance.vision/api/v3/depth?symbol=BTCUSDT&limit=100";
  const result = await request(url);
  if (!result.ok) {
    console.log(`FAIL: HTTP ${result.status}`);
    console.log(result.body.slice(0, 300));
    failures++;
  } else {
    const data = JSON.parse(result.body);
    const valid = Array.isArray(data.bids) && Array.isArray(data.asks)
      && data.bids.length > 0 && data.asks.length > 0;
    if (!valid) {
      console.log("FAIL: response did not contain non-empty bids and asks");
      failures++;
    } else {
      console.log(`PASS: HTTP ${result.status}; ${data.bids.length} bid levels, ${data.asks.length} ask levels; lastUpdateId=${data.lastUpdateId}`);
    }
  }
} catch (error) {
  console.log(`FAIL: ${error.name}: ${error.message}`);
  failures++;
}

// Test one minute of historical Binance Spot depth feed captured by Tardis.
// The first UTC day of each month is available without a Tardis API key.
console.log("\n[2/2] Tardis historical Binance Spot depth: BTCUSDT, 2026-12-01 00:00 UTC");
try {
  const filters = [
    { channel: "depth", symbols: ["btcusdt"] },
    { channel: "depthSnapshot", symbols: ["btcusdt"] }
  ];
  const params = new URLSearchParams({
    from: "2026-12-01",
    filters: JSON.stringify(filters)
  });
  const url = `https://api.tardis.dev/v1/data-feeds/binance?${params.toString()}`;
  const result = await request(url);
  if (!result.ok) {
    console.log(`FAIL: HTTP ${result.status}`);
    console.log(result.body.slice(0, 300));
    failures++;
  } else {
    const lines = result.body.split("\n").filter(line => line.trim().length > 0);
    let validJson = 0;
    let snapshots = 0;
    for (const line of lines) {
      const separator = line.indexOf(" ");
      if (separator < 1) continue;
      try {
        const message = JSON.parse(line.slice(separator + 1));
        validJson++;
        if (message.generated === true || String(message.stream ?? "").includes("depthSnapshot")) snapshots++;
      } catch {}
    }
    if (validJson === 0) {
      console.log("FAIL: response contained no parseable timestamped JSON messages");
      console.log(result.body.slice(0, 300));
      failures++;
    } else {
      console.log(`PASS: HTTP ${result.status}; ${validJson} valid messages in the one-minute sample; ${snapshots} snapshot messages`);
    }
  }
} catch (error) {
  console.log(`FAIL: ${error.name}: ${error.message}`);
  failures++;
}

console.log(`\nRESULT: ${failures === 0 ? "Both source checks passed" : failures + " source check(s) failed"}.`);
if (failures > 0) process.exitCode = 1;
