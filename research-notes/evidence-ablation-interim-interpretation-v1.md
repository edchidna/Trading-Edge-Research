# Evidence Ablation v1 — Interim Interpretation

Status: reproducible historical experiment completed; interpretation remains provisional. No indicator rule is approved.

## Run and method

- Final cost-aware workflow run: 50957165301
- Commit: 66bbdce90a9db3d283c87e89d95f6b72b5d42a9e
- Four Binance Spot markets, 4H candles: BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT.
- Donchian lookbacks 20, 40, 55, 80; holding horizons 24 and 48 candles.
- Per-market/per-lookback feature thresholds fitted only on training UP events at the 67th percentile and frozen for validation and the previously exposed recent partition.
- Regular Spot fee 0.10% per side; 1 and 5 bps slippage per side.
- 5,000 unconditional random schedules and 5,000 exact-regime-sequence matched random schedules for each validation model configuration. Both preserve trade count, horizon, non-overlap and gap exclusions.
- 1,000 48-bar calendar-block bootstrap repetitions estimate differences in mean net trade return versus M0. These intervals are not confidence intervals for compounded portfolio return.
- The recent partition is exposed, not an untouched holdout. Validation has also been examined in earlier exploratory work.

## Interim findings

### No universal evidence filter established

- M1 candle body, M2 breakout distance and M4 volume do not produce a stable incremental improvement across all markets, horizons and chronological partitions.
- Combination models M5–M8 often retain very few events. A good-looking result with only a small number of trades is insufficient evidence.
- No feature is approved as a universal mandatory filter for the indicator.

### Relative ATR is the strongest candidate, but not stable enough to promote

M3 is the relative ATR filter alone. In SOL validation it is unusually strong:

- At both 24- and 48-candle horizons, all four Donchian lookbacks exceeded the 95th percentile of both unconditional and regime-sequence-matched random schedules.
- This persisted under both 1 and 5 bps per-side slippage.
- Median validation drawdown improved from approximately -36.9% to -17.3% at 24 bars, and from -47.4% to -19.0% at 48 bars.
- The filter retained roughly one-third of baseline events. Median executed trade counts were about 20 at 24 bars and 16 at 48 bars.
- Across lookbacks, the median upper-tail rate versus the regime-matched random schedule was approximately 0.009 at 24 bars and 0.0066 at 48 bars under 1 bp slippage. These are medians of per-lookback empirical rates, not combined p-values. The result persisted at 5 bps per side as well.

However, M3 did not reproduce in the training partition:
- SOL median compounded return for M0 was approximately +291% at 24 bars and +102% at 48 bars.
- SOL median compounded return for M3 was approximately -8% at 24 bars and approximately flat at 48 bars.
- M3 therefore appears period/regime dependent despite its strong validation result. The validation result is not sufficient to approve it.

The M6 combination (breakout distance plus relative ATR) also showed strong SOL validation comparisons against random schedules, but retained even fewer trades (roughly 8–17 per lookback/horizon) and also failed to reproduce in training. It remains a low-sample hypothesis, not a rule.

The 48-bar calendar-block bootstrap of mean net trade-return differences versus M0 was directionally positive for SOL M3 in 3/4 lookbacks at 24 bars and 2/4 at 48 bars. For M6, 4/4 24-bar and 2/4 48-bar lookback intervals were above zero. These are unadjusted per-configuration intervals, not portfolio-return intervals; the small samples and multiple comparisons prevent promotion.

### Asset-specific, not universal

The SOL M3 pattern did not reproduce across BTC, ETH and BNB. The broader evidence does not support a universal high-relative-ATR entry filter. Do not silently apply the SOL result to other markets.

## Decision for the indicator design

- Do not add body, breakout distance or volume as mandatory scoring components on current evidence.
- Do not add M3 or M6 as approved entry filters.
- Keep the SOL relative-ATR result as a clearly labelled research hypothesis only. It would need independent prospective validation before it could affect live signals.
- Do not alter the locked SOL UP prospective baseline to include any ablation filter.
- Keep M0 as the structural baseline comparator; it is not itself proven to have a deployable edge.

## Remaining work

- Review the DOWN reclaim-long random and bootstrap results when the current workflow completes.
- Reproduce trailing-exit and structure-invalidation comparisons with a committed simulator, including conservative stop-fill handling and no lookahead.
- Reproduce shared-capital portfolio randomisation and exposure/drawdown controls.
- Consolidate all results, caveats and rejected components into the final research specification.
