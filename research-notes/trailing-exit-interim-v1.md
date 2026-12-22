# Trailing Exit Research — First-Pass Interim Results

Date: 2026-12-22  
Run: GitHub Actions 50960172989  
Artifact: trailing-exit-research-results (1,536 configuration rows; 21,688 validation event-ledger rows)  
Status: preliminary; no multiplier or exit rule approved.

## Method actually executed

- BTC, ETH, SOL and BNB spot 4H OHLCV.
- Donchian lookbacks 20, 40, 55 and 80; UP and DOWN treated as separate spot-long hypotheses.
- 24- and 48-entry-candle fixed horizons.
- Wilder ATR(14), reset after missing 4H candles.
- Trade-anchored ratcheted stop: highest high since entry minus k × ATR(14); k = 2.5, 3.0, 3.5, 4.0.
- Initial stop: next-open entry minus k × ATR(14) measured at the completed signal candle.
- Stops updated only after a completed candle and active from the next candle. Gap-through exit at next open; otherwise low touch at stop. Fees 0.10% per side; slippage 1 and 5 bps per side.
- Fixed chronological train, validation and previously exposed recent partitions; 48-bar purge. Recent is not holdout.
- Baseline and trailing portfolio schedules enforce one position at a time per market/configuration.
- Paired event-level circular moving-block bootstrap (2,000 resamples; block length up to 12) compares the same signal events independently. These intervals are not portfolio-level intervals.

## First-pass validation summary

Figures below are medians across four markets after first taking the median across four Donchian lookbacks. Regular fee, 1 bp slippage per side.

| Direction | Horizon | k | Fixed-horizon compounded | Trailing compounded | Fixed max DD | Trailing max DD | Trailing stop rate | Median hold bars |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UP | 24 | 3.0 | +24.4% | +34.2% | -36.4% | -22.6% | 74.5% | 15.3 |
| UP | 48 | 3.0 | +38.6% | +50.0% | -44.5% | -23.0% | 95.9% | 15.3 |
| UP | 48 | 4.0 | +38.6% | +48.1% | -44.5% | -25.8% | 78.7% | 23.6 |
| DOWN | 24 | 3.0 | +17.1% | +37.4% | -32.4% | -27.7% | 64.8% | 15.9 |
| DOWN | 48 | 4.0 | +77.6% | +65.5% | -33.7% | -33.7% | 73.8% | 29.0 |

The 48-bar UP trailing candidates show lower historical drawdown in this validation slice, but this is not a standalone success. Most trades are stopped early, and the apparent compounding improvement partly reflects capital being recycled into more trades. The paired event-level mean-return differences remain negative for most UP configurations; the median bootstrap intervals across markets/lookbacks cross zero. This is not evidence that the trailing exit improves the return of an individual signal.

DOWN 48-bar candidates generally underperform the fixed horizon on paired event returns. Some aggregated bootstrap intervals are below zero, especially tighter multipliers. This is a warning against assuming a single exit suits UP and DOWN.

## Cross-period warning

The results do not reproduce cleanly across train, validation and the previously exposed recent period:
- Training UP returns were materially reduced by trailing exits, despite some drawdown reduction.
- Validation shows some better compounding and drawdown combinations.
- The exposed recent period is weak for both baseline and trailing, with trailing not consistently improving returns.
- No multiplier is consistently best across direction, market, horizon and period.

## Stress costs

At 5 bps slippage per side, some validation medians remain attractive (for example UP 48-bar k=4), but other configurations weaken. This does not resolve the cross-period inconsistency or the paired-event return issue.

## Decision

No multiplier is promoted. No trailing exit is approved for the indicator.

## Required next work

1. Add unconditional and regime-matched random schedules to the trailing-exit simulator, preserving exact trade count, horizon, non-overlap and gap rules; regime-matched schedules must preserve the chronological regime sequence.
2. Compare actual trailing exits against those null schedules, not only against fixed-horizon exits.
3. Increase random repetitions to 5,000 for the final benchmark, report uncertainty and multiple-comparison cautions.
4. Audit the simulator's stop activation, gap fills, cost application, equity marking and signal handoff independently.
5. Only consider promotion if benefits survive training/validation/prospective evidence, stress costs, and random benchmarks. Otherwise discard the trailing exit from the core system.
