# Trailing Exit Methodology Proposal v1 — Approval Required Before Simulator

Status: approved for research experiment only (user approval, 2026-12-22). No trailing-exit formula or parameter is approved for the indicator. Do not implement this in Pine or use it in the indicator.

## Governing foundation

The study-case PDF requires measurable exits, realistic costs, no future leakage, chronological validation, random benchmarks, and risk evaluation. It does not prescribe a trailing-stop formula.

## Proposed established basis

Use a Chandelier-style ATR trailing exit as the primary candidate. The established Chandelier Exit is commonly expressed for a long position as:

Highest High − (ATR × multiplier)

StockCharts documents the method as developed by Charles Le Beau, with a conventional 22-period lookback and 3.0 ATR multiplier. TradingView's own support documentation gives the same long-exit structure. Sources:
- https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/chandelier-exit
- https://www.tradingview.com/support/solutions/43000773013-chandelier-exit/

## Proposed research variant

For the entry event, anchor the trailing reference to the highest high since the actual entry, rather than a rolling 22-bar window:

- ATR: Wilder ATR(14), available only from completed candles.
- Highest high: highest high observed since entry, including the current completed candle only after that candle closes.
- Candidate stop at close of candle t: highestHighSinceEntry(t) − k × ATR14(t).
- Ratchet: active stop for the next candle is max(previousActiveStop, candidateStop), so it never moves down.
- Initial stop: entry price minus k × ATR14 from the completed signal candle.
- Candidate multipliers: 2.5, 3.0, 3.5 and 4.0. These are research candidates, not selected settings.

This is a Chandelier-style variant, not the exact standard rolling 22/3.0 implementation. It is proposed because it uses an established volatility-based exit concept while anchoring the high to the current trade and preventing the stop from loosening. The ratchet and ATR(14) choices are additional design proposals, not specified by the PDF.

## Execution and no-lookahead rules

- Signal and entry rules remain unchanged during exit research.
- Entry remains at the next candle open.
- A stop calculated at a completed candle close becomes active on the following candle only.
- If the next candle opens below the stop, assume a gap-through fill at that candle's open before adverse slippage and fees.
- Otherwise, if the candle low touches the active stop, assume a stop-price fill before adverse slippage and fees.
- If neither condition occurs, continue holding; if no stop triggers, close at the existing 24- or 48-entry-candle horizon.
- Do not use the current candle's high to raise a stop and then test that same candle's low against the raised stop.
- Skip trades crossing missing 4H candles.

## Proposed comparison

Compare fixed 24/48-candle exits against each trailing multiplier using:
- Identical signal universe, next-open entries, fees and slippage.
- BTC, ETH, SOL and BNB 4H; UP and DOWN remain separate hypotheses.
- Train-only selection of any candidate; freeze before validation.
- Unconditional and regime-matched random schedules with matched trade count and holding rules.
- Net return, mean/median trade return, compounded return, mark-to-market drawdown, MAE/MFE, time in trade, stop-out rate, later recovery to entry, and uncertainty intervals.
- 1 bp primary and 5 bps stress slippage per side.

## Trade-offs

Potential benefit: preserve strong trends while exiting after a large volatility-adjusted reversal.

Potential costs: early stop-outs during ordinary pullbacks, reduced exposure to later recovery, sensitivity to volatility expansion, and gap-through losses. A ratcheted stop avoids loosening but can still whipsaw.

## Approval boundary

This document is a proposal for an experiment, not an approved methodology. Obtain the user's agreement to this exact Chandelier-style, trade-anchored, ratcheted ATR(14) approach before writing or running its simulator. If rejected, do not implement it; propose a different established exit methodology instead.
