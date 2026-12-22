# Joint Cross-Market Block-Constrained Random Benchmark v1

Status: **Approved for research experiment only** (user approval: 2026-12-22). This protocol does not approve an indicator rule, portfolio exposure cap, drawdown throttle, or live-trading setting.

## Research question
Does the shared-capital, four-market UP portfolio produce results that are unusual relative to schedules that preserve the broad calendar and regime structure of the observed signals, while removing the exact entry timestamps?

## Governing principles
The study-case PDF remains the governing research foundation: no lookahead, chronological integrity, comparable costs, explicit uncertainty, adequate random benchmarks, and no promotion based on a favorable slice. This specific block-randomization formula is a proposed methodology, not a formula specified by the PDF. Its purpose and trade-offs are disclosed here.

## Fixed experiment design
- Markets: BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT, Binance Spot 4H.
- Signal universe: first completed close above the prior Donchian high; lookbacks 20, 40, 55, 80.
- Entry: next 4H open. Exit: close of the 24th or 48th entry candle.
- One open position per market/configuration; preserve non-overlap and gap exclusions.
- Validation period only for the primary random comparison. Train and previously exposed recent partitions remain descriptive.
- Fee: 0.10% per side. Slippage: 1bp per side primary, 5bps per side stress.
- Shared-capital portfolio simulator and its existing cash, per-asset allocation, liquidation-adjusted marking, and exposure-cap mechanics remain unchanged.
- Portfolio entry caps tested: 25%, 50%, 75%, 100%. These are experimental comparisons, not approved settings.

## Randomization method
1. Partition time into fixed 28-day UTC blocks aligned to Unix epoch boundaries (00:00 UTC block boundaries).
2. For each market, lookback, and horizon, preserve the exact number of actual trades in every block.
3. Generate two nulls:
   - **Block constrained:** preserve per-asset/per-block trade counts and randomize timestamps among eligible candles within the same block, without conditioning on the regime label.
   - **Block + regime constrained:** additionally preserve each asset's chronological regime-label sequence within each block.
4. Regimes use the already established ADX(14), directional DI, and relative-ATR classification; thresholds are unchanged.
5. Preserve signal-to-entry delay, holding horizon, chronological order, non-overlap, split boundaries, and missing-candle/gap rules. Candidate schedules that cannot satisfy all constraints are reported unavailable; constraints are not relaxed.
6. Generate 5,000 randomized joint portfolio schedules for each lookback/horizon and each null type.
7. Combine all four assets' randomized schedules in the same shared-capital simulator. Use the same randomized schedule set to evaluate all four exposure caps and both slippage assumptions.
8. Compare actual compounded return and maximum drawdown with the random distributions. Report empirical upper-tail probability with plus-one correction, P05/median/P95, and schedule-diversity diagnostics.

## Important interpretation
- The joint portfolio schedule preserves the four assets' actual trade counts in the same calendar blocks, so periods with more or fewer signals remain represented in the same broad market windows.
- Random timestamps are drawn independently by asset, subject to each asset's block and (for the conditional null) regime constraints. This deliberately removes exact cross-asset timestamp synchrony. Therefore this is a block-conditioned joint-portfolio null, **not** a model of correlated intrablock signal timing.
- A small number of unique joint schedules, a high frequency of the exact actual schedule, or very small timestamp displacement means the benchmark has insufficient randomization. Such results must be reported as inconclusive, not as evidence of edge.
- The 28-day block length is a design choice, not specified by the PDF. It balances preserving broad shared market periods against leaving enough eligible timestamps to randomize. It can miss dependence operating at shorter or longer scales.
- A 5,000-schedule benchmark improves tail resolution but does not cure small trade counts, multiple comparisons, or historical regime dependence.
- Portfolio caps are entry-time constraints; price movements can cause realized exposure to exceed the cap.
- Drawdown throttles at 10%, 15%, and 20% remain sensitivity research only and are not promoted by this benchmark.
- No cap, throttle, or strategy setting is approved by this experiment.

## Diagnostics required
- Per-asset/per-block/per-regime actual trade counts.
- Eligible candidate count and log count of feasible schedules.
- Number of unique joint schedules and duplicates among 5,000 draws.
- Exact-actual joint schedule frequency.
- Mean absolute signal displacement in 4H bars.
- Any infeasible configuration and its reason.
- Full actual and randomized distributions at 1bp and 5bps.

## Decision discipline
Do not select a cap or throttle because it has the highest historical return. A candidate requires consistent results against both nulls, acceptable drawdown, enough trades, adequate schedule diversity, cost robustness, and uncertainty/multiple-comparison treatment. If those conditions are not met, retain no portfolio setting in the core indicator.
