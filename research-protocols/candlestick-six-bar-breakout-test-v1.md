# Candlestick-to-UP-breakout event-window test v1

Status: approved research design; six-candle event window approved by the user on 2026-12-27.
Research only. This test does not change the indicator, create trade rules, or authorize deployment.

## Question

Does the presence of one or more previously screened candlestick patterns during the six completed 4H candles immediately preceding a structural UP breakout add useful information about the subsequent fixed-horizon price path?

## Frozen event definition

- Structural event: the existing UP Donchian breakout event from `scripts/run-evidence-ablation.mjs`.
- For a breakout event at candle index `i`, inspect only indices `i-6` through `i-1`.
- A pattern on the breakout candle `i` is excluded.
- A pattern must be fully confirmed by the close of its own candle. No future candles may be used to mark an earlier pattern.
- Six 4H candles = 24 hours. This is a single pre-approved window; do not optimize or search alternate windows.

## Pattern set

Use only the seven previously screened pattern families, preserving the earlier detector definitions and source-equivalent TA-Lib default candle settings:
1. Harami (bullish and bearish)
2. Hikkake (bullish and bearish, with its confirmation state)
3. Engulfing (bullish and bearish)
4. Hammer (bullish)
5. Hanging Man (bearish)
6. Doji Star (bullish and bearish)
7. Inverted Hammer (bullish)

Retain pattern identity and polarity in the event ledger for audit. The primary comparison uses one pooled binary flag: at least one qualifying pattern of either polarity in the preceding six candles. This avoids adding several separately tuned pattern filters. Family/polarity counts are descriptive only and are not separate confirmatory tests.

The earlier screening's trend qualification is retained: six-day SMA calculated on 4H data (36-bar SMA), with six consecutive SMA slope changes in the preceding direction ending before the pattern candle; bullish reversal patterns require the preceding downtrend and bearish reversal patterns require the preceding uptrend. Apply only the same pattern-specific trend qualification used in the earlier screen. All rolling calculations reset across missing 4H intervals. Hikkake initial and confirmed outputs are retained as separate ledger event types; each must be complete by its own candle close to be eligible for the six-bar lookback flag. Pattern detections are de-clustered by family/polarity (and Hikkake phase) at 48 bars. The pooled flagged breakout subset is also de-clustered to 48 bars, consistent with the prior pattern research. A pattern signal is timestamped only on its confirmed candle.

## Comparison

- M0: every eligible structural UP event (the unchanged baseline).
- M1: the subset of those same events with the pooled six-candle prior-pattern flag, then de-clustered to 48 bars.
- Do not alter the structural breakout event definition, entry timing, exit horizon, or market data.
- Entry: next 4H candle open.
- Fixed holding horizons: 24 and 48 entry candles.
- One active event per market/lookback/horizon; skip overlapping events under the existing simulator's convention.

## Data and costs

- Markets: BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT.
- Donchian lookbacks: 20, 40, 55, 80.
- Chronological partitions: existing train, validation, and previously exposed recent partitions in the evidence-ablation protocol.
- Primary inference: validation partition. The recent partition is descriptive only and is not an untouched holdout.
- Spot fee: 0.10% per side.
- Slippage: 1 bp per side primary; 5 bps per side stress.
- Apply a 48-bar purge at both edges of every chronological partition; additionally require each complete trade outcome to remain inside its effective partition. Reset all rolling calculations and six-bar pattern windows across missing 4H candles.

## Evaluation

- Report M0 and M1 event counts, retention rate, mean/median net trade return, win rate, and fixed-horizon outcome distributions.
- Use 5,000 random schedules for each validation configuration and cost scenario. Match M1 event count, UTC-aligned 28-day calendar block, preceding six-day-SMA trend direction, and 48-bar minimum spacing; preserve the existing non-overlap constraint. Report the number of valid schedules if fewer than 5,000 can be generated.
- Use paired 48-bar calendar-block bootstrap with 1,000 replicates for M1 versus M0; report valid replicate count and 95% interval. The baseline M0 event schedule remains unchanged; M1 is a strict subset of M0. Report the share of bootstrap differences above zero as descriptive only; do not interpret that share as a calibrated p-value.
- Apply Holm step-down correction across the 32 primary market/lookback/horizon matched-random upper-tail tests (4 markets × 4 lookbacks × 2 horizons). Do not manufacture a bootstrap p-value from the proportion of bootstrap replicates above or below zero. Pattern family/polarity breakdowns are descriptive and cannot be used to select a winner.
- Report all configurations, including null/negative results and low-sample groups. Do not select a best market, lookback, horizon, or pattern after seeing results.

## Decision rule

No candlestick feature is promoted solely because its raw mean or one isolated configuration is positive. A positive conclusion requires a repeatable validation improvement, benchmark performance beyond matched random schedules, uncertainty bounds that support improvement after multiple-comparison correction, and adequate event counts. Otherwise retain the feature as research-only or reject it.

## Reproducibility and change control

- Do not edit the existing baseline or evidence-ablation scripts.
- Implement this as a separate research script and manually triggered GitHub Actions workflow. Prefer the actual TA-Lib implementation with default candle settings over a hand-coded approximation; record the exact TA-Lib package/version and detector output codes in the artifact.
- Do not modify source OHLCV data.
- Save the full event ledger, per-configuration results, summary CSV, detector definitions/settings, and run metadata as an artifact.
- No indicator/Pine changes and no live-trading changes.
