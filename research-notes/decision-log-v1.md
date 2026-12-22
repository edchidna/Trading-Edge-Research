# AI Trading Edge — Research Decision Log

This log records evidence-based keep/reject decisions. It is not an indicator specification.

## Evidence-ablation decisions

- Candle-body filter (M1): do not use as mandatory evidence. Incremental benefit is inconsistent across markets and horizons.
- Breakout-distance filter (M2): do not use as mandatory evidence. No consistent cross-market improvement.
- Volume filter (M4): do not use as mandatory evidence. Relationship is not stable or monotonic.
- Relative ATR alone (M3): not approved as a universal filter. SOL validation was strong against 5,000 unconditional and regime-matched random schedules, but the same filter failed to reproduce in training. Retain only as a SOL-specific research hypothesis pending independent prospective validation.
- Breakout distance plus relative ATR (M6): not approved. Similar SOL validation result but very low trade counts and failure to reproduce in training.
- Larger feature combinations (M5, M7, M8): not approved. They do not show a stable general benefit; some leave too few trades to support a conclusion.

## DOWN reversal-long decision

- Immediate DOWN breakdown entry: no proven edge; it remains a separate contrarian spot-long hypothesis, never a short.
- 1/3/6-candle reclaim above frozen breakdown boundary: reject as a core entry requirement. Drawdown often improved, but returns did not reliably beat immediate entry or matched random schedules; bootstrap intervals did not establish a positive improvement.

## Portfolio risk decisions

- No total portfolio cap selected. The reproduced deterministic results show the return/drawdown trade-off, but matched random portfolio results are still required.
- No 10/15/20% drawdown-throttle threshold selected. These are risk-control sensitivities, not PDF-prescribed rules.
- Actual exposure can exceed an entry-time cap when prices move; do not describe an entry cap as a hard continuous exposure ceiling.

- First-pass shared-capital random screen (100 schedules/configuration) did not support a cap selection: no 24-bar lookback/cap beat its regime-matched random 95th percentile; only one isolated 48-bar lookback/cap did. The 100-schedule sample is coarse, and independent per-asset random schedules fail to preserve cross-asset synchrony. Increase repetitions and improve the joint null before finalising portfolio controls.

## Exit methodology

- User approved the Chandelier-style trade-anchored ratcheted ATR(14) variant for research only on 2026-12-22. Test multipliers 2.5, 3.0, 3.5 and 4.0; no multiplier or trailing-exit rule is approved for the indicator.
- No structure-invalidation rule approved.


- First-pass trailing-exit run completed (1,536 rows; 21,688 validation ledger rows). Some validation configurations showed lower drawdown and higher compounded return, but stop rates were high, paired event-return differences were mostly negative or statistically inconclusive, and results did not reproduce cleanly across train/validation/exposed-recent periods. No multiplier is promoted. Random-entry and regime-matched random comparisons are still required before a final decision.

## Governing rule

If a feature does not demonstrate reliable incremental value beyond the structural baseline, it does not enter the core Trading Edge methodology merely because it is familiar, visually appealing, or performs well in one historical slice. Preserve rejected experiments for auditability, but leave them out of the indicator.
