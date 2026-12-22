# AI Trading Edge — Analytical Specification v1

**Status: consolidated research specification; implementation is not approved.**  
**Purpose:** Establish the evidence-supported analytical architecture, rejected components, risk-management boundaries, and remaining validation gates before any Pine Script implementation.

The governing study-case PDF, *How to Use AI to Win at Trading* by @koeet-eth, remains the foundation. It requires measurable hypotheses, realistic costs, no future leakage, chronological validation, random benchmarks, uncertainty assessment, adequate sample sizes, risk controls, and resistance to overfitting. It does not prescribe the formulas or numerical thresholds listed in this document. Any formula not explicitly established by the PDF must be presented as a proposal with its basis and trade-offs and must receive user approval before implementation.

## 1. Project boundary and operating assumptions

- Product: TradingView overlay indicator, with all implementation compatible with TradingView Free.
- Market context: Binance Spot crypto; research has primarily used 4H candles and BTC, ETH, SOL, BNB.
- Trading scope: spot-long only. No futures, leverage, or short selling.
- UP: bullish breakout-continuation long hypothesis.
- DOWN: bearish breakdown followed by a possible contrarian spot-long reversal hypothesis. DOWN is not a short signal, and a breakdown by itself is not a BUY.
- Research and indicator logic must be separated from portfolio allocation. The indicator must not imply that a backtested capital cap is approved.
- The supplied V1.2 indicator is an audit/reference artifact, not the blueprint for the new engine. Its scoring, confirmation, invalidation, re-anchoring, projection and Bollinger calculations are not automatically inherited.
- No Pine implementation begins until the user approves the completed specification and all implementation-critical formulas.

## 2. Evidence standard

A component is retained in the predictive core only if it demonstrates meaningful incremental value beyond simpler baselines and related evidence. Familiarity, visual appeal, one favorable asset, one historical slice, or a high raw return is insufficient.

Required discipline:
1. Use completed candles only and ensure every calculation is available at the decision time.
2. Enter no earlier than the next executable candle/open in historical simulations unless a separately justified execution model is approved.
3. Include fees and realistic slippage sensitivities.
4. Preserve chronological train/validation boundaries and purging; previously exposed recent data is not a fresh holdout.
5. Compare against simple baselines and appropriate randomized schedules.
6. Report trade counts, net returns, drawdown, MAE/MFE, uncertainty, chronological consistency, and cost sensitivity.
7. Treat multiple comparisons and parameter selection as sources of false positives.
8. If the evidence is mixed, underpowered, or non-incremental, exclude the feature from the core and preserve its experiment for auditability.

## 3. Analytical architecture

The engine is separated into responsibilities. These layers are architecture, not a claim that the underlying entry/exit formulas have been validated.

### Layer 0 — Data integrity

- Detect missing, duplicated, malformed, or incomplete candles.
- Do not carry indicator state across a data gap as if the series were continuous.
- Use only completed candles for signals and state transitions.
- A signal or trade whose required lookback/holding interval crosses an invalid gap is excluded from research evaluation.
- The eventual live indicator must avoid presenting a confirmed state from incomplete or invalid data.

### Layer 1 — Structural event

Identify a measurable price-structure event, separately for UP and DOWN.

Research has tested first completed close beyond prior Donchian boundaries at lookbacks 20, 40, 55 and 80. Bare Donchian breakout timing did not establish a robust, universal predictive edge over appropriate baselines. No lookback is approved as the final entry setting.

Therefore:
- Donchian structure remains a research candidate, not a locked BUY formula.
- UP and DOWN remain separate hypotheses and must never be pooled to make either look stronger.
- No repeated event should be emitted while the same structural event remains active; re-arming logic requires an explicit, tested definition.
- Structural boundaries may be displayed as context even when they are not trade triggers.

### Layer 2 — Evidence assessment

Evidence categories explored:
- Candle response/body strength.
- Breakout distance normalized by volatility.
- Relative volatility (ATR relative to its prior baseline).
- Volume relative to its prior baseline.
- Directional/trend regime context.

Research conclusions:
- Body strength, breakout distance and volume did not demonstrate consistent incremental improvement across assets, horizons and validation periods.
- Relative ATR was the most interesting single-feature candidate in selected tests, but results were asset- and period-dependent and did not justify a universal mandatory filter.
- Combined feature filters often reduced trade counts sharply and were vulnerable to small samples.
- Correlated evidence must not be counted as independent votes without demonstrating incremental value.
- No additive 3-of-5 score, feature weight, or confidence percentage is approved.

Consequently, the core must not retain a feature merely to make a score or dashboard look more complete. Any feature promoted later requires a predeclared ablation test and independent validation.

### Layer 3 — Market context and opportunity classification

Trend/sideways and volatility labels may help describe the environment, but the current research does not support using the tested regime labels as universal trade-permission gates.

The established research classifier (ADX(14), directional DI, and relative ATR classification) was used to preserve comparable market regimes in random benchmarks. That does not prove it improves entry selection.

The engine may internally distinguish:
- bullish trend context;
- bearish trend context;
- sideways context;
- higher/lower relative volatility;
- uncertain or conflicting context.

These are descriptive states until a filter demonstrates incremental benefit. Do not convert them into automatic BUY/NO-BUY rules without separate evidence.

### Layer 4 — Tradeability and risk gate

A structural opportunity and a tradeable opportunity are not the same thing.

The architecture should keep separate:
- whether a structural event exists;
- whether evidence supports the directional hypothesis;
- whether execution costs/liquidity make the opportunity practical;
- whether a valid risk plan exists.

The risk gate must be able to withhold a BUY when no approved entry, invalidation, exit, or position-risk methodology exists. It must not manufacture a risk percentage, stop distance, exposure cap, or confidence value.

### Layer 5 — Trade management

Entry logic, invalidation, exit, and position sizing are separate responsibilities. A future opposite-direction structural event must not automatically be interpreted as an exit or a short.

At present, no universal live exit formula, stop distance, take-profit, trailing stop, position-size percentage, portfolio exposure cap, or drawdown throttle is approved. The indicator must not imply otherwise.

## 4. UP and DOWN semantics

### UP

UP is a bullish breakout-continuation spot-long hypothesis. A close above a prior structural boundary is a research event, not automatically a BUY. The bare breakout tests did not establish a universal edge.

### DOWN

DOWN is a potential contrarian spot-long reversal hypothesis after bearish structural weakness. It is not short selling.

The DOWN reclaim experiment tested waiting for a completed close back above the frozen breakdown boundary before entering. It did not establish a robust improvement over immediate contrarian entry or matched random schedules. Reclaim is therefore not a core entry requirement.

A bearish breakdown alone must never be presented as a BUY. The eventual DOWN long setup requires its own independently validated positive evidence and risk plan.

## 5. Risk-management research decisions

### 5.1 ATR trailing exit — rejected from core

A Chandelier-style, trade-anchored, ratcheted ATR(14) trailing exit was tested using multipliers 2.5, 3.0, 3.5 and 4.0 against fixed 24/48-bar exits.

Corrected 5,000-schedule analysis found:
- 218/256 configurations reduced maximum drawdown;
- only 91/256 improved compounded return;
- only 1/256 had a bootstrap interval clearly positive;
- 235/256 bootstrap intervals crossed zero;
- 20/256 were clearly negative;
- median stop-out rate was approximately 79.7%;
- no configuration survived multiple-comparison correction against either unconditional or regime-matched random benchmarks.

**Decision:** reject trailing ATR exit from the core. Preserve the experiment and protocol for auditability. Do not continue tuning its multipliers for the core indicator.

### 5.2 Fixed-horizon exits — research comparator only

The 24- and 48-entry-candle exits are controlled research horizons used to compare entry hypotheses. They are not validated live exit rules, take-profit levels, or recommendations to hold every trade for four or eight days.

### 5.3 Protective stops and MAE/MFE — no universal stop approved

Historical 48-bar median adverse excursion was substantial:
- BTC: -4.08% all trades; -1.73% among eventual winners.
- ETH: -4.87%; -2.01% among winners.
- SOL: -5.43%; -3.01% among winners.
- BNB: -4.26%; -1.77% among winners.

A 2.5×ATR(14) stop-out study found median stop-out rates of approximately 42.1%–60.8%, with a material share of stopped trades later revisiting entry before the 48-bar horizon. This does not prove those trades would ultimately have become profitable, but it demonstrates that a simple universal ATR stop can prematurely remove trades.

**Decision:** do not adopt a universal 2.5×ATR stop or any other stop distance from this study. ATR remains a volatility measurement candidate, not an approved stop formula.

### 5.4 DOWN reclaim — not a core risk filter or entry requirement

One-candle reclaim sometimes reduced drawdown, but beat immediate entry in compounded return in only 14/32 configurations and beat the regime-matched random 95th percentile in only 1/32. No bootstrap interval established a positive improvement.

**Decision:** do not require reclaim in the core DOWN logic. Retain only as a rejected/unproven experiment.

### 5.5 Shared-capital portfolio — no allocation setting approved

The corrected joint cross-market benchmark completed successfully:
- BTC, ETH, SOL, BNB; UP only.
- 28-day UTC blocks; each asset's per-block trade counts and chronological regime sequence preserved.
- 5,000 randomized joint schedules per lookback/horizon.
- 40,000 unique joint schedule draws across eight configurations; zero duplicates and zero exact copies of the actual schedule.
- Mean absolute signal displacement ranged from 12.83 to 22.20 4H bars.
- At both 1 bp and 5 bps slippage, zero of 32 actual lookback × horizon × cap configurations beat the randomized 95th percentile.
- Only two configurations exceeded the randomized median at either cost assumption.
- The 25% entry cap showed relatively better drawdown in some comparisons, but no demonstrated timing edge.
- Higher caps generally produced larger drawdowns.

**Decision:** do not retain a shared-capital cap, 25% cap, 50% cap, 75% cap, 100% cap, or 10/15/20% drawdown throttle as a core indicator setting. These were experimental portfolio controls, not validated indicator logic.

Full corrected report: [shared-capital-portfolio research results](../research-results/shared-capital-portfolio/README.md). The raw JSON/CSV artifact is linked from that report.

## 6. Risk and execution principles for any future implementation

The following are requirements for future research/implementation, not approved numerical settings:

- Every BUY must be linked to a defined entry price/area and an explicit risk/invalidation concept.
- Do not issue BUY if the risk plan is undefined or cannot be evaluated.
- Display structural invalidation separately from an execution stop; they are not necessarily identical.
- Do not assume stop orders fill at the stop price during gaps or illiquid conditions.
- Include fees, spread, market impact and slippage when evaluating net opportunity.
- Avoid presenting a target or projection as a probability or promise.
- No percentage position sizing until a risk budget, stop methodology, gap treatment, and capital basis are separately agreed and tested.
- No portfolio allocation guidance can be inferred from a chart-level signal.
- EXIT must mean management/reduction/closing of an existing spot-long position under a separately validated exit condition. It must not mean opening a short.

## 7. Presentation requirements kept separate from predictive evidence

The planned user-facing overlay may include:
- potential UP and DOWN scenarios;
- distinct potential and confirmed states, if confirmation timing is validated;
- BUY, WAIT and EXIT semantics with clear definitions;
- horizontal structural and management levels with labels;
- a compact dashboard and alerts;
- user-customizable colors, line styles, labels and visibility;
- a Fibonacci-style visual arrangement of multiple levels without using Fibonacci ratios/calculations.

These are interface requirements, not proof of predictive value. Presentation must never make an unvalidated setup appear confirmed or high-confidence.

## 8. Research status and remaining gates

- The historical baseline, unconditional random, regime-matched random, evidence ablation, DOWN reclaim, MAE/MFE, trailing-exit, order-book cost, and corrected shared-capital studies are documented.
- Trailing ATR exit, DOWN reclaim as a core requirement, and shared-capital caps are not promoted.
- The locked SOL UP prospective forward test remains a separate, untouched-by-tuning experiment. Its last recorded sample was only a handful of forward candles with no qualifying completed trades; it is far too early to conclude anything. Refresh its workflow/data before making a current-status claim.
- The previously exposed recent historical partition is not a holdout.
- No predictive entry filter, confirmation count, stop, target, position sizing, portfolio cap, drawdown throttle, or confidence score is approved by this specification.
- Before Pine implementation, unresolved formulas must be proposed explicitly, sourced/based where possible, explained with trade-offs, and approved by the user.
- Any final rule set must be frozen before fresh prospective validation. If it fails to demonstrate incremental benefit after costs and uncertainty, remove it from the core rather than preserving it for appearance.

## 9. Implementation gate

**Pine Script implementation is not authorized by this document alone.**

Implementation may begin only after:
1. The user reviews and approves the analytical specification.
2. Each implementation-critical formula and parameter is explicitly specified and approved.
3. Entry, confirmation, invalidation, exit, and risk-gate behavior are defined without lookahead.
4. BUY/WAIT/EXIT and UP/DOWN semantics are unambiguous.
5. A final test plan is frozen, including costs, baselines, random benchmarks, sample sufficiency, and prospective validation.
6. All code remains compatible with TradingView Free.

The objective is not to preserve every V1.2 feature. It is to build the smallest analytical core that has demonstrated meaningful incremental benefit and can be explained, tested, and falsified.
