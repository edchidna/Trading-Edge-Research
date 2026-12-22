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

## Baseline spot breakout simulator

The baseline simulator is `scripts/run-baseline-spot-breakout-simulator.mjs`. Run it from the **Run Baseline Spot Breakout Simulator** GitHub Actions workflow; it reads the four existing 4H OHLCV CSV files and does not connect to Binance or place orders.

- UP breakout is tested as a long continuation entry at the next candle open.
- DOWN breakout is tested separately as a contrarian long/reversal entry at the next candle open. This is a research hypothesis, not a short trade and not a spot sell/exit rule.
- Donchian lookbacks: 20, 40, 55, and 80.
- Fixed holding periods: 24 and 48 candles (4 and 8 days), exiting at the final candle close.
- One position at a time for each independent market/lookback/direction/horizon test. Signals during an open position are ignored.
- No stop-loss, take-profit, pyramiding, or overlapping trades.
- Fee sensitivities: 0.10% per side (regular Spot) and 0.075% per side (BNB-discount scenario).
- Slippage sensitivities: 0, 1, 5, and 10 basis points per side. These are test assumptions, not claimed average Binance slippage.
- Benchmark: buy-and-hold over each split with the same fee and slippage assumptions.
- Missing 4H candles invalidate a signal's lookback window or its holding window; no indicator state is carried over a gap.
- Results are reported separately for training, validation, and the previously exposed recent period. The recent period is **not** an untouched holdout.

The workflow uploads JSON configuration-level results and a CSV summary as a 30-day artifact. Aggregate summaries use the median across the four lookbacks; the individual lookback results remain available for inspection. The fixed-horizon simulator is a baseline, not proof of a deployable edge.


## Matched random-entry benchmark

The matched random-entry benchmark is `scripts/run-random-entry-benchmark.mjs`. It runs in the **Run Baseline and Random-Entry Benchmarks** GitHub Actions workflow alongside the baseline simulator. It reads only the existing historical 4H CSVs; it does not access Binance accounts, send orders, or use real capital.

- Runs 5,000 deterministic random schedules for each market/lookback/holding-period/split/direction configuration.
- Each random schedule matches the actual Donchian test's exact trade count, fixed holding horizon, one-position-at-a-time rule, and missing-candle exclusions.
- Random entry dates are drawn uniformly from all valid non-overlapping schedules using dynamic programming and inverse-CDF sampling.
- UP and DOWN are both compared as spot-long entries; DOWN remains a separate reversal hypothesis.
- Applies the same 0.10% per-side fee and 0/1/5/10 bps-per-side slippage assumptions to actual and random entries.
- The same 5,000 random schedules are evaluated across all slippage assumptions to avoid changing the random dates when costs change.
- Reports random-return percentiles and the empirical upper-tail rate of random schedules matching or exceeding the actual result.

This is an unconditional random-timing baseline: it does not match random entries by trend, volatility, or regime. The empirical upper-tail rate is an exploratory comparison, not proof of future profitability. Four lookbacks and multiple markets/directions/horizons create multiple-comparison risk; inspect the individual configurations and chronological splits rather than relying on a single aggregate number. The previously exposed recent period is not an untouched holdout.

The workflow uploads JSON configuration-level results and a CSV aggregate summary as a 30-day artifact. All tests are historical simulations; no real money is used.


## Regime-matched random-entry benchmark

The regime-matched benchmark is `scripts/run-regime-matched-random-benchmark.mjs` and runs in the **Run Baseline and Random-Entry Benchmarks** GitHub Actions workflow. It uses only the repository's historical Binance 4H OHLCV CSV files.

- For each actual Donchian schedule, it generates 5,000 random schedules with the exact same trade count, holding horizon, non-overlap rule, missing-candle exclusions, and chronological sequence of regime labels.
- Regime is measured at the completed signal candle close: ADX(14) >= 25 identifies a trend; below 25 is sideways. In a trend, +DI(14) > -DI(14) identifies an uptrend and -DI(14) > +DI(14) a downtrend; ties are trend-flat.
- Relative ATR(14) is current Wilder ATR(14) divided by the mean of the previous 20 ATR(14) values, excluding current. High volatility is >= 1.03032; otherwise it is low volatility.
- Random schedules are sampled uniformly from feasible non-overlapping schedules that match the actual schedule's regime-label sequence. This preserves the mix and order of broad regimes while changing entry timestamps.
- Both UP continuation-long and DOWN reversal-long hypotheses are tested. DOWN is not treated as a short.
- The same 0.10% per-side fee and 0/1/5/10 bps-per-side slippage sensitivities are applied to actual and random schedules.
- This is a conditional timing test: it asks whether Donchian entry timing adds value beyond entering at other times in the same sequence of broad market regimes.

The regime thresholds and classification are research methods, not formulas specified by the governing study-case PDF. The 1.03032 relative-ATR threshold was previously calibrated on BTC training data and fixed across markets. Matching broad buckets does not match exact ADX/volatility values within each bucket. Results remain exploratory, are subject to multiple-comparison risk, and do not establish future profitability. The previously exposed recent period is not an untouched holdout. No real capital, exchange account, API keys, or orders are involved.


## Locked SOL UP prospective forward validation

The first prospective candidate is locked independently of the historical exploratory results:

- SOLUSDT, 4H candles.
- Donchian lookback 20; signal on the first completed close above the previous 20-candle high. The signal rearms only after a completed close returns to or below the prior upper boundary.
- Entry at the next 4H candle open; exit at the close of the 48th entry candle.
- One position at a time. No stop, target, additional filter, or parameter tuning during this test.
- Regular Spot fee assumption: 0.10% per side. Slippage scenarios: 1 bp and 5 bps per side.
- The immutable historical baseline ends at the SOL candle opening 2026-12-21 00:00 UTC. Only fully closed candles after that timestamp enter the prospective dataset.

The scheduled **SOL UP Prospective Forward Validation** workflow fetches public Binance Spot 4H klines, rejects incomplete candles and gaps, appends new candles to market-data/forward-validation/SOLUSDT_4H_forward.csv, and uploads a signal/trade ledger. It does not access an account, use API keys, or place orders. The workflow runs every four hours and can also be started manually.

The forward sample must remain untouched while it accumulates. Historical results used to select this candidate are not independent confirmation. The ledger is descriptive until enough prospective observations exist for uncertainty analysis and a regime-matched random-entry comparison. No claim of a trading edge should be made from a small early sample. This test evaluates entry timing only; it does not establish stop-loss, target, sizing, or complete portfolio risk rules.


## Consolidated analytical specification and completed risk research

- [AI Trading Edge Analytical Specification v1](research-protocols/ai-trading-edge-analytical-specification-v1.md): evidence-supported architecture, risk-management decisions, rejected components, unresolved formula approvals, and implementation gate.
- [Corrected Shared-Capital Portfolio Benchmark Results](research-results/shared-capital-portfolio/README.md): final 5,000-schedule joint benchmark, integrity diagnostics, return/drawdown comparisons, and limitations.
