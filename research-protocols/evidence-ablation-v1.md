# AI Trading Edge — Evidence Ablation Protocol v1

Status: preregistered research protocol; no indicator rules are approved by this document.

## Purpose

Measure whether candidate evidence categories add information beyond the structural breakout event. This is a research experiment only. It must not modify the locked SOL UP prospective validation or the indicator source.

## Governing principles

- The study-case PDF governs research quality: no future leakage, chronological splits, costs, baselines, uncertainty, adequate observations, overfitting control, and risk awareness.
- Formula definitions and thresholds below are research proposals, not formulas prescribed by the PDF.
- No candidate is promoted to the indicator solely because it improves an already-exposed historical period.
- Report every market separately; do not conceal weak markets in a pooled result.

## Data and scope

- Markets: BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT.
- Timeframe: 4H Binance Spot OHLCV.
- Primary direction: UP breakout continuation long.
- DOWN breakdown/reversal-long is a separate research question and must not be mixed into UP ablation.
- Structural lookbacks: 20, 40, 55, 80.
- Holding horizons: 24 and 48 entry candles.
- Entry: next candle open after the completed signal candle.
- Exit for this ablation: close of the 24th or 48th entry candle.
- One position at a time for each market/lookback/horizon/model.
- Skip any candidate whose feature lookback, entry, or holding window crosses a missing 4H candle.
- Regular Spot fee: 0.10% per side.
- Slippage sensitivity: 1 bp per side primary; 5 bps per side stress. These are assumptions, not claimed fills.

## Chronological partitions

Use the existing fixed BTC-aligned partitions:
- Training: through 2023-03-27 16:00 UTC.
- Validation: 2023-03-27 20:00 UTC through 2025-02-06 16:00 UTC.
- Previously exposed recent: from 2025-02-06 20:00 UTC onward.

A 48-bar purge applies at partition boundaries when constructing any fitted threshold or comparing outcomes. The previously exposed recent partition is descriptive only, not a holdout. No parameter may be selected using that partition.

## Structural event

For lookback N, define the upper boundary on signal candle t as the maximum high over the preceding N completed candles, excluding candle t. An UP event occurs on the first completed close above that boundary after price has returned to or below the boundary. Rearm only after a completed close returns inside. Entry is the next 4H candle open.

This event definition is a baseline candidate, not a proven trading edge.

## Candidate feature definitions

All features are calculated using information available at the signal candle close. A missing or invalid feature excludes that event from the relevant feature model only; it must not silently change the baseline event count.

1. Directional candle body:
   - (Close - Open) / max(High - Low, minimum positive numeric guard).
   - Higher values indicate a stronger bullish close within the candle range.
2. Breakout distance normalised by ATR:
   - (Close - prior Donchian upper boundary) / Wilder ATR(14).
   - ATR is calculated through the signal candle close and resets after data gaps.
3. Relative ATR:
   - Wilder ATR(14) at t divided by the arithmetic mean of ATR(14) for the preceding 20 completed candles, excluding t.
4. Volume ratio:
   - Signal candle volume divided by the arithmetic mean of the preceding 20 completed candle volumes, excluding t.

These are four separate candidate measurements. They are not presumed independent.

## Threshold fitting

- For each market/lookback combination, estimate the 67th percentile of each feature using eligible training-period UP events only.
- Freeze that threshold and apply it unchanged to validation and the previously exposed recent partition.
- Do not re-estimate thresholds on validation or recent data.
- A feature filter selects events at or above its training-derived threshold.
- For candle body, only positive directional body values may qualify; the threshold still comes from the training event distribution.
- Report the actual threshold, training event count, selected count, and retained fraction for every market/lookback/feature.
- If the training sample is too small to estimate a stable threshold, mark that configuration insufficient rather than borrowing another market's threshold.

## Ablation models

Evaluate on identical baseline event universes:
- M0: structure only.
- M1: structure + directional candle body filter.
- M2: structure + breakout-distance/ATR filter.
- M3: structure + relative-ATR filter.
- M4: structure + volume-ratio filter.
- M5: structure + body + relative ATR.
- M6: structure + breakout distance + relative ATR.
- M7: structure + body + breakout distance.
- M8: structure + body + breakout distance + relative ATR + volume.

The first four are single-feature incremental tests. Combination models are exploratory and must be interpreted with multiplicity caution. Do not search a large grid of thresholds after seeing validation results.

## Metrics

For every model, market, lookback, horizon, partition, and cost scenario, report:
- Eligible baseline events and selected events.
- Executed trades after overlap and gap rules.
- Retained trade fraction.
- Win rate.
- Median and mean net trade return.
- Sequential compounded net return.
- Mark-to-market maximum drawdown using liquidation-adjusted equity at every 4H close.
- Median adverse and favourable excursion where feasible.
- Results with 1 bp and 5 bps slippage per side.

A filter must not be judged by compounded return alone. Report trade count and risk alongside return.

## Benchmarks and uncertainty

- Compare each filtered model against M0 on the same chronological partition.
- Compare each filtered schedule against an unconditional random schedule with the same selected trade count, holding horizon, non-overlap and gap exclusions.
- Also compare against a regime-matched random schedule preserving the exact chronological sequence of broad regime labels for the selected trades.
- Random schedules must use the same fee and slippage assumptions.
- Report empirical upper-tail probability, percentile, and 5th/50th/95th percentile random outcomes. Do not call these combined p-values.
- Use paired moving-block bootstrap for differences between model and baseline where the implementation can preserve time dependence and shared blocks. State block length and repetitions.
- Account for multiple comparisons across markets, features, combinations, horizons and lookbacks. Treat isolated winners as hypotheses, not discoveries.

## Interpretation rules

A candidate feature is not accepted merely because:
- it improves one asset or one lookback;
- it improves compounded return while sharply reducing sample size;
- it beats a random median but not the random 95th percentile;
- its confidence interval includes no improvement;
- it only works in the previously exposed recent partition;
- its combination appears better without evidence that it adds independent information.

A feature may remain useful as descriptive context even if it does not qualify as a mandatory filter.

## Separation from prospective validation

The locked SOL UP prospective test remains unchanged:
- SOLUSDT 4H, Donchian 20.
- First completed close above previous 20-candle high.
- Entry next candle open.
- Exit at close of 48th entry candle.
- One position at a time.
- No stops, targets, extra filters or tuning.
- Regular Spot fee 0.10% per side; 1 bp base and 5 bps stress slippage.

Do not add ablation filters to that prospective candidate or use its developing results to tune this protocol.

## Deliverables

- Machine-readable feature thresholds and event-level feature ledger.
- Per-configuration results and aggregate summaries.
- Random benchmark distributions.
- Paired uncertainty analysis.
- A written interpretation that identifies failed, mixed, promising and insufficient-sample results.
- Script and workflow must be reproducible from the repository data and pinned commit.

## Approval boundary

This protocol defines a research experiment. It does not approve any feature, threshold, scoring method, entry condition, stop, target, position sizing rule, or Pine Script implementation.
