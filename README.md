# Trading-Edge-Research

Research workspace for the AI Trading Edge project. The governing study-case PDF remains the foundation for research decisions; proposed formulas or implementation methods that it does not specify must be disclosed and agreed before use.

## Market-data sources

### Historical reconstruction checks

- Tardis Binance Spot public HTTP replay endpoint: `https://api.tardis.dev/v1/data-feeds/binance`.
- The no-key public sample covers the first UTC day of each month.
- The replay endpoint returns one-minute slices. Start at 00:00 UTC to receive the initial depth snapshot, then apply later depth updates in capture order.
- Empty lines in the feed indicate disconnect markers. The continuous reconstruction test rejects a sample that contains one rather than silently carrying a potentially stale book forward.
- The test checks snapshot/update sequence overlap, update continuity, valid bid/ask levels, and a non-crossed best bid/ask.

### Live collection

- REST snapshot endpoint: `https://data-api.binance.vision/api/v3/depth`.
- Public market-data WebSocket: `wss://data-stream.binance.vision`.
- These are Binance market-data-only endpoints. No API key, account permissions, user-data stream, or trading capability is used.
- The live collector connects to depth updates first, buffers them, obtains a REST snapshot, discards updates already covered by the snapshot, validates the first overlapping update, and applies subsequent updates in sequence.
- Any sequence gap, malformed update, crossed book, or unexpected connection closure stops collection with an error instead of silently writing a corrupted book.
- The collector samples the reconstructed book every five seconds, stores the top 100 levels per side, and retains the initial snapshot latency and update counters.

## Collection workflows

- **Validate Binance Depth WebSocket**: short public WebSocket connectivity and message-shape probe.
- **Test Tardis Order Book Reconstruction**: historical continuous replay test across BTCUSDT, ETHUSDT, SOLUSDT, and BNBUSDT.
- **Validate Binance Live Depth Collection**: one-minute sequence-checked live collection and execution-cost summary.
- **Binance Order Book Collection**: manually started two-hour live collection, with raw snapshots and a summary uploaded as a GitHub Actions artifact.

All collection and validation scripts are intended to run on GitHub-hosted runners. They do not need to be executed on a personal laptop.

## Execution-cost interpretation

The execution-cost analysis sweeps a hypothetical market order through the visible reconstructed bids or asks. It reports:

- **Spread cost**: the best bid/ask spread relative to the midpoint.
- **Market impact**: additional price movement through deeper visible levels beyond the best price.
- **Estimated round-trip book cost**: buy-side plus sell-side cost relative to midpoint.

These are order-book estimates, not actual fills. They do not automatically include Binance trading fees, queue position, network/execution latency, adverse selection, partial-fill behavior, or price movement between entry and exit. Results must be sampled across different market conditions before choosing a slippage assumption for strategy tests.

GitHub Actions artifacts currently retain raw collection files for seven days. Do not treat a short sample as a representative long-term slippage model.
