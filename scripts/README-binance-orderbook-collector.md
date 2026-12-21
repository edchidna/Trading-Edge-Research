# Binance Spot L2 depth collection

The research collector is `scripts/binance-depth-stream-collector.mjs`. It reconstructs Binance Spot order books from public depth updates and samples the reconstructed books for execution-cost research.

## Data sources

- REST initial snapshots: `https://data-api.binance.vision/api/v3/depth`
- Public depth WebSocket: `wss://data-stream.binance.vision`
- Symbols: BTCUSDT, ETHUSDT, SOLUSDT and BNBUSDT.
- No Binance API key, account access, user-data stream, or trading permission is used.

## Reconstruction safeguards

1. Connect to public `@depth@100ms` streams and buffer updates.
2. Fetch one REST snapshot per symbol.
3. Discard buffered updates already covered by the snapshot.
4. Validate the first update overlaps the snapshot update ID.
5. Apply subsequent updates in sequence and stop on any gap or malformed update.
6. Sample the reconstructed book every five seconds.

The collector uses a 1,000-level initial snapshot and writes the best 100 bid and ask levels per sample. A sequence gap or unexpected WebSocket closure stops the collector rather than silently recording a potentially incorrect book.

## GitHub Actions

Use the **Binance Order Book Collection** workflow for the validated two-hour collection. It runs on a GitHub-hosted runner, not on a personal laptop. The raw NDJSON and calculated summary are uploaded as an artifact with seven-day retention.

The short **Validate Binance Live Depth Collection** workflow runs a one-minute test after relevant collector changes.

## Optional settings

The workflow configures these environment variables:

- `COLLECTION_DURATION_MS`: collection duration (the two-hour workflow uses 7,200,000 ms).
- `SNAPSHOT_INTERVAL_MS`: sampling interval (default 5,000 ms).
- `ORDERBOOK_SNAPSHOT_LIMIT`: REST snapshot depth (default 1,000 levels).
- `STORED_BOOK_LEVELS`: levels saved per side (default 100).

## Research use and limitations

For each sample, the analysis estimates:

- Best bid/ask spread.
- Visible order-book depth.
- Market-order VWAP for different USDT notionals.
- Market impact beyond the best bid/ask.
- Approximate round-trip book cost relative to the midpoint.

These are static visible-book estimates, not actual fills. They exclude trading fees, queue position, order-routing latency, adverse selection, and price changes while an order is being executed. The live collection is prospective and cannot reconstruct historical order books from the existing 4H candle CSV files.

Collect across different market conditions and sessions before treating the measurements as representative. Keep raw artifacts unchanged so calculations can be reproduced.
