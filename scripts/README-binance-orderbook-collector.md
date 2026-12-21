# Binance Spot order-book collection

This collector records public Binance Spot order-book snapshots for BTCUSDT, ETHUSDT, BNBUSDT and SOLUSDT.

## Requirements

- Node.js 18 or newer (the project environment previously reported Node.js 26).
- Internet access.
- No Binance account, API key, or trading permission is required.

## Run

From the repository root:

```powershell
node scripts/binance-orderbook-collector.mjs
```

The collector samples each symbol sequentially, then waits for the configured interval before the next cycle. The default interval is 5 seconds and the default depth is 100 levels per side. Press Ctrl+C to stop cleanly.

Output is written to:

```
market-data/orderbook-live/
```

Each line is one JSON snapshot. The collector does not place orders and does not access account information.

## Optional settings

PowerShell examples:

```powershell
$env:SNAPSHOT_INTERVAL_MS="5000"
$env:ORDERBOOK_LIMIT="100"
node scripts/binance-orderbook-collector.mjs
```

The default settings are deliberately conservative. Avoid reducing the interval aggressively or increasing depth without considering Binance request-weight limits.

## Research use and limitations

We will use the snapshots to estimate:

- Best bid/ask spread.
- Visible order-book depth.
- Estimated VWAP and price impact for market buys and sells of 50, 100, 250, 500 and 1,000 USDT notional.
- How these measurements vary by symbol and collection time.

These are **snapshot-based execution estimates**, not guaranteed fills. The book can change between a snapshot and a real order. The data is prospective; it cannot reconstruct historical order books from the existing 4H candle CSV files.

Collect samples across multiple sessions (for example, several hours at different times and on different days) before treating the results as representative. Keep the raw NDJSON files unchanged so the calculations can be reproduced.
