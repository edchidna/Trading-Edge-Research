# DOWN Reversal-Long Reclaim — Interim Interpretation

Status: reproducible historical experiment completed. No DOWN entry rule is approved.

## Run and method

- Final validation-only workflow run: 50957763362
- Commit: 3dcbb5e7c3443d2d275c83a79a092b2632186756
- BTCUSDT, ETHUSDT, SOLUSDT and BNBUSDT, 4H.
- Donchian lookbacks 20, 40, 55, 80; holding horizons 24 and 48 candles.
- DOWN means a contrarian spot-long hypothesis after a bearish breakdown; it is not a short.
- Compared immediate next-open entry with a completed-candle reclaim above the frozen breakdown boundary within 1, 3 or 6 candles.
- To keep the immediate and reclaim comparisons on the same event universe, both methods exclude breakdowns too close to the end of the split to allow the full six-candle wait plus the full holding horizon.
- 0.10% fee per side; 1 and 5 bps slippage per side.
- Validation random benchmarks: 5,000 unconditional and 5,000 exact-regime-sequence matched schedules per method/configuration, matching trade count, horizon, non-overlap and gap exclusions.
- 1,000 48-bar calendar-block bootstrap repetitions compare mean net trade return against immediate entry. These intervals are not portfolio-compounding intervals.
- Validation is historically exposed, not an untouched holdout.

## Results

Across 32 validation configurations (4 markets × 4 lookbacks × 2 horizons):

| Reclaim window | Compounded return beat immediate | Drawdown improved | Median trade-count retention | Median raw reclaim rate |
|---|---:|---:|---:|---:|
| 1 candle | 14/32 | 29/32 | 45.8% | 28.2% |
| 3 candles | 11/32 | 18/32 | 69.7% | 48.8% |
| 6 candles | 8/32 | 16/32 | 84.0% | 60.2% |

Random and uncertainty checks:
- 1-candle reclaim exceeded the unconditional random 95th percentile in only 2/32 configurations and the regime-matched 95th percentile in 1/32.
- 3-candle reclaim exceeded those benchmarks in 1/32 and 0/32 configurations respectively.
- 6-candle reclaim exceeded neither benchmark in any of the 32 configurations.
- None of the 32 calendar-block bootstrap 95% intervals for any reclaim window had a lower bound above zero versus immediate entry.
- The same broad conclusion held under 5 bps per-side slippage.

## Interpretation and design decision

The 1-candle reclaim often reduced drawdown, but it also removed more than half the trades and did not reliably improve compounded returns or beat random schedules. Longer reclaim windows recovered more trades but showed even less evidence of incremental benefit.

This does not establish a predictive DOWN reclaim edge. Do not add any of these reclaim windows as a mandatory DOWN entry rule. Keep the breakdown/reclaim concept as a rejected or unproven candidate, not as an automatic BUY. A DOWN signal must remain distinct from UP continuation and must not imply short selling.

The research protocol and results remain in the repository for reproducibility. Further work should focus on a materially different reversal hypothesis only if it can be specified without tuning to this exposed validation sample.
