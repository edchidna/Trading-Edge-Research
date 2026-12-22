# Shared-Capital Portfolio Simulation — Interim Reproduction

Status: deterministic portfolio simulator completed. Random portfolio benchmarks are still running; no cap or throttle is approved.

## Run

- Initial deterministic workflow run: 50957707952
- Commit: 113dc49271e8ecbb770fb9b25ce6e2f842a00072
- Four markets: BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT, 4H.
- UP-only Donchian signals, lookbacks 20/40/55/80, fixed 24/48-candle holding periods.
- Shared starting equity; maximum intended 25% per asset; total entry caps 25/50/75/100%.
- Simultaneous eligible signals split available gross capacity equally, subject to cash and per-asset limits. Unused capacity is not reallocated if an asset reaches its cap.
- 0.10% fee per side; 1 bp primary and 5 bps stress slippage per side.
- Equity marked at every 4H close using liquidation value after estimated exit fee and slippage.
- Existing positions are not forcibly closed or rebalanced when exposure drifts above an entry cap.

## Validation snapshot

The following are medians across the four Donchian lookbacks, at 1 bp slippage, with no drawdown throttle:

| Horizon | Total entry cap | Median compounded return | Median max drawdown | Median average exposure | Median peak exposure |
|---|---:|---:|---:|---:|---:|
| 24 bars | 25% | +1.4% | -21.7% | 11.1% | 29.8% |
| 24 bars | 50% | +15.1% | -36.3% | 18.3% | 53.9% |
| 24 bars | 75% | +34.6% | -45.8% | 23.9% | 77.5% |
| 24 bars | 100% | +50.5% | -52.3% | 27.2% | 100.1% |
| 48 bars | 25% | +35.3% | -23.7% | 14.7% | 31.7% |
| 48 bars | 50% | +67.8% | -41.4% | 25.2% | 55.1% |
| 48 bars | 75% | +82.1% | -53.4% | 34.4% | 78.2% |
| 48 bars | 100% | +92.4% | -60.1% | 40.6% | 100.1% |

Higher entry caps increased historical returns but also increased drawdown materially. Actual exposure exceeded entry caps after prices moved, as expected when no forced rebalancing is used.

## Drawdown-throttle sensitivity

At the 100% total entry cap, reducing new per-asset allocation from 25% to 12.5% after portfolio drawdown thresholds of 10%, 15% or 20% reduced historical drawdown in most configurations, but also reduced compounded returns. Some thresholds triggered at effectively the same time, producing identical results. No threshold is selected.

## Important correction and limitation

These reproduced drawdowns are materially worse than some earlier provisional shared-capital figures. The new script marks liquidation-adjusted equity at each 4H close and should supersede those earlier unverified figures. Do not use the old drawdown table as a confirmed result.

The deterministic simulation is not yet a proof of trading edge. Matched random portfolio schedules are the next required check. Those schedules will preserve per-asset trade counts, horizons, non-overlap and gap exclusions; the conditional null also preserves each asset's chronological regime-label sequence. The current randomisation samples assets independently, so it does not preserve cross-asset signal synchrony.

The recent partition is exposed, not an untouched holdout. No portfolio cap, allocation rule or drawdown throttle is approved.
