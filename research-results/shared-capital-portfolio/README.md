# Shared-Capital Portfolio Research — Corrected Joint Random Benchmark

**Status: completed; no portfolio setting approved.**  
**Workflow run:** [50991512213](https://github.com/edchidna/Trading-Edge-Research/actions/runs/50991512213)  
**Code commit:** `5a6b1f8c0c60f19d4925ceb7977f7870918c6e97`  
**Artifact:** [`shared-capital-portfolio-results` (ID `17519777990`)](https://github.com/edchidna/Trading-Edge-Research/actions/runs/50991512213/artifacts/17519777990)  
**Artifact SHA-256:** `3a282b1e925ee3518f2b4a61e36cacbd8123f3e3248d4f3e3caddfcf5ee51dcb`  
**Generated:** 2026-12-22 06:47:43 UTC  
**Artifact retention:** GitHub Actions artifact expires 2027-03-22. This committed report preserves the key findings and diagnostics after artifact expiry.

## Research question

Does the actual timing of the four-market shared-capital UP breakout portfolio add measurable value relative to joint randomized schedules that preserve each market's broad calendar-block and chronological regime structure?

This is a portfolio-timing test, not proof of a complete trading system and not a test of the DOWN reversal-long hypothesis.

## Experiment

- Markets: BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT; Binance Spot 4H.
- UP event: first completed close above the preceding Donchian high; enter at next candle open.
- Donchian lookbacks: 20, 40, 55, 80.
- Fixed holding horizons: 24 and 48 entry candles.
- Portfolio entry caps: 25%, 50%, 75%, 100%; maximum per-asset allocation 25%.
- Fee: 0.10% per side.
- Slippage: 1 bp per side primary; 5 bps per side stress.
- Portfolio equity marked at every 4H close using estimated liquidation value after exit fee and slippage.
- Validation split used for the random comparison. Previously exposed recent data is not a holdout.
- One block-and-regime-matched randomization method only, as approved.

## Randomization integrity

The corrected run completed all eight lookback/horizon configurations:

| Lookback | Horizon | Unique joint schedules | Duplicates | Exact actual schedules | Mean absolute signal displacement |
|---:|---:|---:|---:|---:|---:|
| 20 | 24 | 5,000 | 0 | 0 | 12.83 bars |
| 20 | 48 | 5,000 | 0 | 0 | 15.49 bars |
| 40 | 24 | 5,000 | 0 | 0 | 19.80 bars |
| 40 | 48 | 5,000 | 0 | 0 | 20.88 bars |
| 55 | 24 | 5,000 | 0 | 0 | 21.27 bars |
| 55 | 48 | 5,000 | 0 | 0 | 22.20 bars |
| 80 | 24 | 5,000 | 0 | 0 | 20.41 bars |
| 80 | 48 | 5,000 | 0 | 0 | 21.29 bars |

All four markets were present. Every asset/configuration had thousands of eligible candidates and a large feasible-schedule space. Within each configuration, all 5,000 joint schedule draws were unique; 40,000 draws were generated across the eight configurations. No randomized joint schedule exactly reproduced the actual joint schedule.

The randomizer preserves:
- each asset's exact number of trades in each fixed 28-day UTC block;
- the chronological sequence of that asset's trade-regime labels within each block;
- holding horizon, non-overlap, signal-to-entry delay, split boundaries and gap exclusions.

Random timestamps are sampled independently by asset. Exact intrablock cross-asset signal synchrony is therefore not preserved. This is a block-conditioned joint-portfolio null, not a model of correlated intrablock timing.

## Results — median across four lookbacks

The following are medians of the four lookback-specific results for each horizon/cap, not pooled returns or a single combined statistical estimate.

### 24-bar horizon

| Entry cap | Actual return, 1 bp | Random median, 1 bp | Actual return, 5 bps | Random median, 5 bps |
|---:|---:|---:|---:|---:|
| 25% | +1.35% | +29.16% | -0.16% | +26.93% |
| 50% | +15.08% | +61.74% | +11.47% | +56.84% |
| 75% | +34.63% | +86.42% | +29.49% | +79.62% |
| 100% | +50.47% | +97.31% | +45.08% | +89.68% |

### 48-bar horizon

| Entry cap | Actual return, 1 bp | Random median, 1 bp | Actual return, 5 bps | Random median, 5 bps |
|---:|---:|---:|---:|---:|
| 25% | +35.33% | +52.90% | +34.09% | +51.02% |
| 50% | +67.77% | +110.22% | +65.08% | +106.09% |
| 75% | +82.07% | +161.45% | +78.11% | +153.66% |
| 100% | +92.45% | +187.76% | +87.55% | +179.67% |

### Random upper-tail comparison

Across the 32 lookback × horizon × cap comparisons:
- At 1 bp, only 2 actual configurations exceeded their randomized median.
- At 5 bps, only 2 exceeded their randomized median.
- **Zero configurations exceeded the randomized 95th percentile** at either cost assumption.
- Median random upper-tail rates were high: approximately 0.96–1.00 for the 24-bar horizon and 0.80–0.98 for the 48-bar horizon, depending on cap.

The empirical upper-tail rate is the plus-one-corrected fraction of randomized portfolios whose return is at least the actual portfolio return. A high value means the random schedules commonly matched or exceeded the actual schedule.

## Drawdown findings

At 1 bp:
- At the 25% cap, actual maximum drawdown was better (less negative) than the randomized median in 6 of 8 lookback/horizon comparisons, and better than the randomized 95th-percentile drawdown in 4 of 8.
- At 50%, actual drawdown was better than the randomized median in 3 of 8 and never better than the randomized 95th-percentile drawdown.
- At 75% and 100%, actual drawdown was better than the randomized median in only 1 of 8 each, and never better than the randomized 95th-percentile drawdown.

The 25% cap shows a relative drawdown tendency, but this does not establish a profitable signal-timing advantage. Higher caps generally increased historical returns and substantially increased drawdown.

## Decision

**No shared-capital portfolio cap is approved for the core indicator.**

The actual entry schedule did not demonstrate incremental return advantage against the approved block-and-regime-conditioned benchmark. No configuration beat the random 95th percentile, at either cost assumption. The 25% cap showed some relative drawdown protection but did not establish an overall edge.

Do not choose a cap by selecting the largest historical return. Do not promote the 25% cap as a validated risk setting. The experiment is evidence against retaining this particular shared-capital portfolio construction as a core predictive feature unless materially new, independently validated evidence emerges.

## Limitations

1. The 28-day UTC block length is a design choice and may miss shorter- or longer-scale dependence.
2. Independent per-asset timestamp randomization removes exact intrablock cross-asset synchrony.
3. The validation period is historical and has already been used in prior research; it is not a fresh untouched holdout.
4. Portfolio caps constrain entry allocation, not subsequent marked exposure after price movement.
5. The random benchmark does not cure small effective trade counts, model-selection bias, or all multiple-comparison concerns.
6. Fixed 24/48-bar exits are research comparators, not validated live exit rules.
7. This experiment tests UP-only portfolio timing, not DOWN reversal-long entries or a complete deployed strategy.

## Reproducibility

- Approved method: [joint-cross-market-block-random-benchmark-v1.md](../../research-protocols/joint-cross-market-block-random-benchmark-v1.md)
- Simulator: `scripts/run-shared-capital-portfolio-research.mjs`
- Workflow: `.github/workflows/run-shared-capital-portfolio-research.yml`
- Corrected regime-index fix: random target regime is looked up using the actual trade's `signalIndex`, not the schedule array index.
- The previous run with missing regime labels is invalid for random-benchmark conclusions and is superseded by run 50991512213.
