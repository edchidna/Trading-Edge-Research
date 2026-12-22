# Shared-Capital Portfolio Research Protocol v1

Status: preregistered reproduction and risk-comparison protocol. It does not approve a portfolio cap, sizing rule, or drawdown control.

## Purpose

Reproduce the earlier shared-capital simulations from committed code, verify their accounting, and test whether the portfolio behaviour is better than matched random schedules. Earlier figures without a reproducible script remain provisional.

## Data and scope

- BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT Binance Spot 4H OHLCV.
- UP breakout continuation-long signals only. DOWN is excluded and remains a separate reversal-long experiment.
- Donchian lookbacks 20, 40, 55, 80.
- Fixed holding horizons 24 and 48 entry candles.
- Entry at next candle open; exit at final holding candle close.
- One open position maximum per asset.
- Regular Spot fee 0.10% per side; 1 bp slippage per side primary, 5 bps stress.
- Use the fixed chronological train, validation and previously exposed recent partitions. The recent partition is descriptive, not a holdout.
- Skip each asset's signals and trades whose relevant lookback/holding period crosses a missing 4H candle.

## Shared-capital allocation

- One shared starting equity unit across all four markets.
- Maximum intended allocation per asset: 25% of current marked equity at entry.
- Test total portfolio entry caps: 25%, 50%, 75%, 100%.
- Simultaneous eligible signals receive equal shares of available portfolio capacity, subject to the 25% per-asset limit and available cash.
- No new position in an asset while that asset already has an open position.
- Existing positions are not forcibly closed or rebalanced when market movement pushes exposure above an entry cap.
- Measure actual gross exposure continuously at every 4H close; distinguish entry-time cap from realised exposure.
- Account for entry and exit fees/slippage in cash, liquidation-adjusted equity and drawdown.

## Drawdown throttling sensitivity

Reproduce the previously discussed proposal as a sensitivity, not an approved rule:
- When portfolio drawdown from peak reaches 10%, 15% or 20%, reduce the maximum new allocation per asset from 25% to 12.5%.
- Do not force-close existing positions.
- Restore the 25% new-entry allowance only after marked equity recovers to within 5% of the prior equity peak.
- Report each threshold separately and compare with no throttle.
- These percentages and restoration logic are proposed risk-control settings, not prescribed by the study-case PDF.

## Random benchmarks

For each lookback/horizon:
- Preserve each asset's exact executed trade count, holding horizon, non-overlap and gap exclusions.
- Generate random entry schedules independently per asset, then combine them through the identical shared-capital allocation engine.
- Primary null: unconditional random eligible timestamps.
- Conditional null: exact chronological sequence of broad regime labels per asset, using the previously fixed ADX/relative-ATR regime definition.
- Apply identical fee/slippage assumptions and portfolio caps.
- Use deterministic seeds and report random 5th/50th/95th percentiles and empirical upper-tail rates.
- If no feasible schedule exists for an asset's exact regime sequence, report that configuration as unavailable rather than changing the target sequence.

## Required outputs

- Per-asset trade counts, accepted/unfilled signals, exposure and return contributions.
- Portfolio return, CAGR where meaningful, max drawdown, average/median/peak exposure, and time spent above each entry cap.
- Results for each lookback, horizon, portfolio cap, throttle threshold and cost scenario.
- Random benchmark distributions and uncertainty analysis.
- A clear distinction between exposure limits at entry and actual exposure after price movement.

## Interpretation safeguards

- Do not choose a cap because it maximises return in the exposed validation period.
- A higher return accompanied by materially worse drawdown is not automatically superior.
- Do not infer a portfolio edge from a handful of historical trades or a single asset's contribution.
- Account for multiple comparisons across lookbacks, horizons, caps and throttle thresholds.
- No portfolio setting or drawdown control is approved by this protocol.
