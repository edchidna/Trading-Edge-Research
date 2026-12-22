# AI Trading Edge — DOWN Reversal-Long Research Protocol v1

Status: proposed research protocol; not an approved indicator rule.

## Research question

Can a bearish structural breakdown followed by a reclaim of the broken support boundary identify a better-timed spot-long reversal opportunity than buying immediately after the breakdown?

DOWN means a potential contrarian spot-long opportunity. It does not mean short selling, and a breakdown alone is not a BUY signal.

## Governing principles

The study-case PDF governs research quality but does not prescribe the reclaim formula or its timing windows. The reclaim method below is a proposed, established price-structure methodology that must be evaluated rather than assumed effective.

Do not combine DOWN results with UP continuation results. Do not use the locked SOL UP prospective experiment to tune DOWN.

## Data and partitions

- BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT Binance Spot 4H OHLCV.
- Use the existing chronological train, validation and previously exposed recent partitions.
- Apply a 48-bar purge at partition boundaries for fitted quantities and outcome comparisons.
- Previously exposed recent data is descriptive, not a holdout.
- Skip missing-candle-crossing setups and holding windows.
- Regular Spot fee 0.10% per side.
- Slippage scenarios 1 bp and 5 bps per side.

## Baseline breakdown event

For Donchian lookback N, calculate the lower boundary as the minimum low of the preceding N completed candles, excluding the current signal candle.

A breakdown event occurs on the first completed close below that lower boundary after price has returned to or above it. The event is disarmed until price closes back at or above the relevant rolling lower boundary.

This is the same structural event definition used in the existing baseline simulator. It is not itself a buy instruction.

## Candidate reclaim-long entry

At a breakdown event, record and freeze the lower boundary from that signal candle as the reclaim reference.

After the breakdown:
- Wait for a completed candle close back above the frozen breakdown boundary.
- A reclaim is valid only if it occurs within a predeclared maximum window of 1, 3 or 6 completed 4H candles after the breakdown candle.
- Enter at the open of the candle immediately following the qualifying reclaim close.
- If no reclaim occurs within the selected window, no trade is taken.
- If the reclaim candle crosses a data gap or entry/holding period crosses a gap, exclude the setup.
- Only one trade may be open per market/configuration.
- Do not allow repeated entries from the same breakdown event.
- A new breakdown event cannot be used until the structural event detector has rearmed according to the baseline rule.

The 1, 3 and 6 candle windows are research candidates, not selected parameters. They must be reported separately. Do not select a preferred window from the exposed recent period.

## Comparators

For each market, lookback and holding horizon, compare:
1. Immediate contrarian long: existing baseline entry at the next candle open after the breakdown.
2. Reclaim-long entry with maximum wait of 1 candle.
3. Reclaim-long entry with maximum wait of 3 candles.
4. Reclaim-long entry with maximum wait of 6 candles.
5. Unconditional random schedules matched to each method's executed trade count, holding horizon, non-overlap and gap exclusions.
6. Regime-matched random schedules preserving the exact chronological sequence of regime labels at each method's actual entry time.

Do not compare raw returns without also reporting trade counts, retained fraction, and opportunity loss due to missed reclaims.

## Exit and cost assumptions

For comparability with existing research:
- Test 24 and 48 entry-candle fixed holding horizons.
- Exit at the close of the final holding candle.
- No stop, target, trailing stop or partial profit-taking in this entry-timing experiment.
- Apply identical fee and slippage assumptions to all actual and random schedules.

This isolates entry timing. It does not validate a complete trading system.

## Required metrics

Report by market, lookback, reclaim window, horizon, partition and slippage:
- Breakdown events.
- Reclaims within the window.
- Executed trades after overlap and gap rules.
- Percentage of breakdowns that reclaim.
- Time from breakdown to reclaim.
- Net median and mean trade return.
- Win rate.
- Compounded return.
- Mark-to-market maximum drawdown with liquidation-adjusted equity at every 4H close.
- MAE/MFE where feasible.
- Difference versus immediate-entry baseline.
- Random benchmark percentile, upper-tail rate and 5th/50th/95th percentile distribution.

Use paired block bootstrap for reclaim-versus-immediate-entry differences where feasible. Preserve temporal dependence and describe block length and repetitions. Address multiple comparisons across assets, lookbacks, windows and horizons.

## Interpretation safeguards

A reclaim method is not accepted because it has a higher win rate alone. It may simply take fewer trades or enter later.

A candidate must be evaluated on:
- net trade quality;
- missed opportunities;
- drawdown;
- sample size;
- consistency across chronological periods;
- performance relative to matched random schedules;
- uncertainty around the improvement.

If reclaim entries improve trade outcomes but produce too few observations, classify the result as insufficient evidence.

If results are mixed across assets, do not force a universal DOWN rule. Asset-specific rules require separate evidence and independent validation.

## Approval boundary

This protocol is a research proposal only. It does not approve a reclaim formula, wait window, threshold, score, entry rule, exit, risk percentage, or Pine Script implementation.
