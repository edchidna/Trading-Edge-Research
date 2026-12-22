# Shared-Capital Portfolio Randomisation — First-Pass Screen

Date: 2026-12-22  
Workflow run: 50959383484  
Artifact: shared-capital-portfolio-results  
Random schedules: 100 per configuration (first-pass only).

## Validation, 1 bp slippage, 48-candle horizon

Medians across the four Donchian lookbacks:

| Entry-time portfolio cap | Actual compounded return | Regime-matched random median | Regime-matched random P95 | Median upper-tail probability |
|---:|---:|---:|---:|---:|
|25%|+35.3%|+22.3%|+52.5%|0.223|
|50%|+67.8%|+44.5%|+94.9%|0.342|
|75%|+82.1%|+66.2%|+123.9%|0.282|
|100%|+92.4%|+72.6%|+134.3%|0.238|

No 48-bar cap aggregate beats the median random 95th percentile. One individual lookback/cap configuration beats its random 95th percentile, which is not enough to select a cap. The median upper-tail probabilities are not combined p-values.

## Validation, 1 bp slippage, 24-candle horizon

| Entry-time portfolio cap | Actual compounded return | Regime-matched random median | Regime-matched random P95 | Median upper-tail probability |
|---:|---:|---:|---:|---:|
|25%|+1.4%|+17.8%|+46.5%|0.856|
|50%|+15.1%|+32.9%|+71.6%|0.876|
|75%|+34.6%|+42.9%|+86.7%|0.777|
|100%|+50.5%|+47.0%|+92.0%|0.460|

No 24-bar configuration beats its regime-matched random 95th percentile.

## Interpretation and limitations

- The 25/50/75/100% caps show a return/drawdown trade-off, not a demonstrated timing edge.
- The random screen uses only 100 schedules per configuration; p95 resolution is coarse. It is not final evidence.
- Random schedules are sampled independently across assets and do not preserve cross-asset signal synchrony. This weakens the portfolio null.
- Entry-time caps are not hard continuous exposure ceilings; exposure can drift above the cap after price movements.
- No cap or drawdown-throttle threshold is selected.
- Next: increase repetitions and design a joint cross-asset randomisation that preserves shared calendar dependence before making a portfolio risk decision.
