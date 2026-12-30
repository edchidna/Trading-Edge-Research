# AI Trading Edge — Research Decision Log

**Purpose:** Chronological, append-only record of material research decisions, approvals, rejections, corrections, and unresolved approvals. The current state is summarized in `RESEARCH_MASTER_README.md`; this file preserves why decisions were made.

Do not silently rewrite an old decision when new evidence appears. Add a dated superseding entry and link the new protocol/result. Distinguish user-approved research designs from assistant-proposed methods. A user saying “keep going” is not blanket approval to merge PRs, change Pine, or run a methodology explicitly awaiting approval.

## 2026-12-27 — Research master documentation workflow

- **User decision:** Approved creation of permanent repository research notes to accelerate future research.
- **Action authorized:** Create `RESEARCH_MASTER_README.md` and `RESEARCH_DECISION_LOG.md`, using a separate branch and reviewable PR.
- **Purpose:** Preserve essential research methods, findings, limitations, rejected ideas, current decisions, and source references so future conversations can resume from repository evidence rather than relying on fragmented chat context.
- **Maintenance rule:** Update both documents after each completed experiment or material correction; preserve negative results and historical decisions.
- **Scope boundary:** This approval does not authorize Pine implementation, changes to source OHLCV data, or unrelated repository changes.

## 2026-12-27 — Six-bar candlestick context experiment completed

- **User-approved design:** Test seven previously screened candlestick families in the six completed 4H candles before a structural UP breakout; exclude the breakout candle; preserve prior pattern definitions and trend qualification; research only.
- **Implementation:** Separate Python research script and GitHub Actions workflow, using TA-Lib 0.6.8.
- **Statistical corrections before merge:**
  - Bootstrap share of positive differences is descriptive, not a calibrated p-value.
  - Holm correction applies to the 32 matched-random validation tests.
  - Missing/unavailable planned tests are conservatively represented as p=1 in the fixed 32-test family.
  - 48-bar purge is applied at both edges of every chronological partition.
- **User authorization:** Explicitly approved merging PR #1.
- **Merge:** PR #1 merged to main; merge commit `e3296982506c9b912dff6c1316123a7098d59c04`.
- **Workflow:** Run `52076730765`; artifact `17964340452`.
- **Result:** 1,417 baseline events across 32 configurations; 429 flagged (30.3%). 19/32 flagged mean returns were higher, but no configuration had a positive 95% bootstrap interval, two were negative, two raw random tests were below 5%, and zero passed Holm correction. Mean flagged-minus-baseline difference about +0.40 percentage points/trade but inconsistent by market. Two configs had fewer than 2,500 valid random schedules, one only 75.
- **Decision:** Do not add the six-bar candlestick filter to the core indicator. The opportunity reduction is large and incremental predictive value was not established.
- **Repository files:** protocol, script and workflow listed in the master reference.

## 2026-12-27 — Pooled asset-stratified candlestick family study proposed, not approved

- **Proposal:** 13 separate pattern hypotheses; four markets; pool evidence with equal market weighting; report each asset separately; preserve six-bar window and existing entry/horizon/cost conventions; match random schedules per market; Holm correction across the pre-registered family.
- **Methodology disclosure:** Equal-market pooled statistic and pooled matching are proposed methods, not formulas prescribed by the governing PDF. Potential benefit: greater power for sparse families. Trade-off: pooled result can mask market-specific disagreement.
- **Status:** Awaiting explicit user approval. Do not implement or run until approved.
- **Important distinction:** Approval of the earlier six-bar experiment does not automatically approve this new 13-hypothesis pooled study.

## 2026-12-22 — Shared-capital portfolio cap research completed

- **Design:** BTC/ETH/SOL/BNB UP-only portfolio; 28-day UTC blocks; per-asset trade counts and chronological regime sequence preserved; 5,000 randomized joint schedules per lookback/horizon; 40,000 draws across eight configurations; caps 25/50/75/100%; fee 0.10% per side; 1/5 bp slippage.
- **Integrity:** Zero duplicates and zero exact copies of the actual schedule.
- **Result:** Zero of 32 actual lookback × horizon × cap configurations beat the random 95th percentile at either cost. 25% cap had relatively better drawdown in some comparisons but no timing edge; higher caps generally increased drawdown.
- **Decision:** No shared-capital cap or drawdown throttle approved.
- **Primary report:** `research-results/shared-capital-portfolio/README.md`; workflow run `50991512213`; artifact `17519777990`.

## Date not preserved in this consolidated record — Evidence ablation

- **Research:** Incremental feature groups assessed using 96 configurations and a paired 48-consecutive-4H-bar (8-day) moving-block bootstrap (1,000 replicates), as implemented in `scripts/run-evidence-ablation.mjs`. Blocks are anchored at the split's first candle, not UTC-calendar-aligned; same sampled block indices are applied to baseline and filtered samples.
- **Results:** Price+volatility difference -0.000225 (95% CI -0.000710,+0.000269); structure added after volatility -0.000009 (-0.000510,+0.000498); S/R added after structure +0.000771 (+0.000344,+0.001210), worse; pattern+daily +0.001405 (+0.000538,+0.002283), worse.
- **Decision:** No incremental predictive feature promoted. S/R and pattern/daily group rejected in tested design. Preserve caveat that this pattern/daily group is not identical to the later TA-Lib six-bar study.

## Date not preserved in this consolidated record — Volume research and DATA-01 audit

- **Research:** Base volume, quote volume and trade count assessed across BTC/ETH/SOL/BNB, Donchian 20/40/55/80, horizons 24/48, fee 0.10% per side and 1 bp primary slippage.
- **Results:** Base volume 13/32 improved; quote volume 16/32; trade count 16/32, with only two positive intervals (both SOL). BNB was lower across all 24 configurations.
- **Decision:** No volume feature promoted.
- **Data caveat:** BTC/ETH monthly archive discrepancy at 2021-01-21 08:00 UTC unresolved; do not rely on affected volume records without resolving provenance.
- **Provenance correction (2026-12-27):** the previously cited run `51936708607` / artifact `17907802160` is the selected-timestamp Binance archive/REST verification workflow, not the full-CSV volume-quality audit. Its script does not reproduce the full volume statistics or test all-row OHLC candle-shape invariants. The original full-CSV audit source/artifact has not yet been recovered; retain the earlier volume-quality findings as provisional pending provenance recovery.

## Date not preserved in this consolidated record — Target projection and first-touch study

- **Research:** Statistical path targets, direct target-reach probabilities, structure-adjusted targets; distances 0.5/1/1.5/2 ATR; horizons 24/48.
- **Results:** 1 ATR reach rates varied by asset/direction; unconditional first-touch at 1 ATR/24 bars was near even between favourable and adverse first touch. Breakout structure did not consistently improve reach; 0/64 matched intervals positive. S/R target caps worsened error across all four markets/directions; proximity predictor 0/32 clear improvements. Relative-ATR grouping worsened macro Brier.
- **Decision:** No universal asymmetric target/invalidation pair, structure-adjusted target cap, or calibrated conditional probability approved. ATR projection remains a measurement candidate only.

## Date not preserved in this consolidated record — Warning and recovery study

- **Research:** Historical warning/recovery outcomes, structural reclaim and RSI context.
- **Results:** Recovered cases did better than unresolved cases, but not consistently better than no-warning cases. Recent descriptive partition showed false re-cross after recovery of 48.1% UP and 26% DOWN.
- **Decision:** No structural reclaim or RSI recovery feature promoted as an incremental predictive filter.

## Date not preserved in this consolidated record — Swing/structure validation

- **Research:** Pivot k=3/5/8 and ATR zigzag 1.0/1.5/2.0; 24/48 horizons; 48-bar de-clustering; matched random schedules.
- **Results:** Only 2/48 48-bar directional hit-rate metrics beat random 95th percentile, isolated to ETH pivot-3 bullish and BTC ATR-1.5 bearish.
- **Decision:** No swing method promoted as a predictive entry filter; structure may remain descriptive.

## Date not preserved in this consolidated record — Trailing ATR exit study

- **Research:** Chandelier-style ATR(14) trailing exit multipliers 2.5/3/3.5/4 compared with fixed 24/48-bar exits.
- **Results:** 218/256 reduced max drawdown, 91/256 improved compounded return, only 1/256 bootstrap interval clearly positive, 235/256 crossed zero, 20/256 negative; median stop-out about 79.7%; no config survived multiple-comparison correction.
- **Decision:** Reject trailing ATR exit from core. Do not continue parameter tuning absent a materially new hypothesis.

## Date not preserved in this consolidated record — Protective stop / MAE-MFE study

- **Research:** 48-bar adverse excursion and 2.5×ATR stop-out behavior.
- **Results:** Substantial adverse excursion across all four assets; 2.5×ATR stop-out medians about 42.1%–60.8%; some stopped trades later revisited entry but this does not establish eventual winners.
- **Decision:** No universal ATR stop distance approved. Structural invalidation and execution stop remain separate concepts.

## Date not preserved in this consolidated record — DOWN breakdown and reclaim study

- **Research:** DOWN as a separate contrarian spot-long hypothesis; immediate breakdown vs 1/3/6-candle reclaim above frozen breakdown boundary.
- **Results:** No reliable immediate breakdown edge; reclaim did not demonstrate robust return improvement. One-candle reclaim beat immediate entry in compounded return in 14/32 and random 95th percentile in 1/32; no positive bootstrap interval.
- **Decision:** DOWN is not a short. No automatic BUY on breakdown and no mandatory reclaim rule approved.

## Date not preserved in this consolidated record — Initial baseline and random benchmark programme

- **Research:** Donchian 20/40/55/80; UP continuation-long and DOWN reversal-long; next-candle-open entry; 24/48 holding horizons; fee/slippage sensitivities; buy-and-hold and unconditional random schedules, followed by regime-matched random schedules.
- **Decision:** Treat structural events as research hypotheses/context, not as proven trade triggers. No single lookback or directional rule approved from this evidence alone.

## Standing constraints and decisions (ongoing)

- The user's governing study-case PDF remains the foundation. Non-PDF formulas/methods require disclosure, rationale, trade-offs and approval before implementation.
- V1.2 is not automatically reused as the new indicator architecture.
- Forecast/projection only; the user decides entries and exits.
- No shorting, automated exit, position sizing, portfolio cap, drawdown throttle, or universal stop is approved.
- UP continuation and DOWN contrarian spot-long are separate hypotheses.
- No pattern, volume, S/R, relative-ATR, RSI/reclaim or swing feature should be retained solely because it is familiar or visually useful.
- All findings must preserve asset-level differences and statistical limitations.
- A historical recent partition already exposed during research is not an untouched holdout.
- Research scripts and workflows must remain isolated; do not edit source OHLCV data or Pine code without explicit authorization.


## 2026-12-27 — Reconciled prior SOL UP trade-contribution audit

- Original run: Analyze SOL UP Trade Contributions, run 50853002286, artifact 17460796844, generated 2026-12-21.
- Scope: SOLUSDT 4H, previously examined validation period 2023-03-27 20:00 UTC to 2025-02-06 16:00 UTC; Donchian 20/40/55/80; 24/48-bar horizons; next-open entry; 0.10% fee per side; 1 bp slippage per side.
- Result: 28–73 trades per configuration. Top trade contributed approximately 9.1%–16.1% of positive log-growth; top five 36.9%–48.1%. Removing the best three trades made Donchian-55/24 and Donchian-80/24 compounded returns negative. The 2025-H1 bucket contained only 2–3 trades.
- Interpretation: Concentration/fragility audit only. It was not a matched-random benchmark, inferential test, or untouched holdout; no parameter or feature is promoted. The historical returns must not be presented as a proven edge.
- Documentation action: Added the run, artifact, methodology, limitations and interpretation to the research master reference.

## 2026-12-27 — SOL UP prospective forward-validation status refreshed

- Run: 52065209521; artifact 17957394924; completed successfully at 2026-12-27 05:52 UTC.
- Locked test: SOLUSDT 4H, Donchian-20 first completed close above prior 20-bar high; next 4H open; close of 48th entry candle; 0.10% fee per side; 1/5 bp slippage.
- Data: 36 prospective 4H candles since immutable boundary 2026-12-21 00:00 UTC; latest candle open 2026-12-27 00:00 UTC. Zero qualifying signals and zero completed trades.
- Status: Collecting forward data only. No edge conclusion is possible. No tuning or parameter changes are permitted during the prospective test.


## 2026-12-27 — Reconciled Binance order-book execution-cost samples

- Two-hour REST collection: run 50810395428, artifact 17452242318; 5,760 snapshots, 1,440 per BTC/ETH/SOL/BNB, approximately 5-second spacing, 100 visible levels per side. Independent raw audit found no duplicate sample timestamps and a maximum sample interval of 5.003 seconds.
- Median / 95th-percentile spread in bps: BTC 0.0022/0.0022; ETH 0.0674/0.0678; SOL 1.7348/1.7408; BNB 2.2792/2.2860.
- At USD 25,000 notional, hypothetical visible-book round-trip spread-plus-impact median / 95th-percentile estimates in bps: BTC 0.0031/1.2718; ETH 0.2306/1.3868; SOL 1.8757/3.1359; BNB 3.5995/4.5559. Reported 100% full-fill is a static-book simulation, not an actual fill rate.
- Short WebSocket reconstruction validation: run 50810713625, artifact 17440474267; 48 samples total, 12 per market, about 56 seconds. Sequence synchronization succeeded; snapshot age p95 ranged 13–420 ms.
- Interpretation/decision: these samples show asset-level spread differences but cover only a short period and omit queue position, execution latency, adverse selection, dynamic book changes and fees. They are not a durable slippage model. Keep 1 bp primary and 5 bp stress assumptions unchanged; do not infer market-specific settings from this sample.


## 2026-12-27 — Reconciled regime-matched random-entry benchmark results

- Source: run 50848079184, artifact 17459115020; 5,000 deterministic schedules per configuration, matching the exact chronological sequence of broad regime labels, trade count, horizon, non-overlap and missing-candle exclusions.
- Validation at 1 bp: 64 configurations across BTC/ETH/SOL/BNB, Donchian 20/40/55/80, 24/48 bars, UP/DOWN. Only 3/64 exceeded random 95th percentile: BNB DOWN Donchian-20/24 (p=0.0006), BNB DOWN Donchian-20/48 (p=0.0010), SOL UP Donchian-20/48 (p=0.0246). No BTC or ETH config beat random 95th percentile; SOL UP/24 had 0/4.
- These p-values are nominal and unadjusted for the 64-test family; they are not independent confirmed edges. No universal lookback or directional timing rule is promoted. Costs at 0/1/5/10 bp did not change the count of 3/64 because costs were applied equally to actual and randomized schedules.
- Matching uses broad ADX/DI and relative-ATR buckets, with the high-volatility threshold 1.03032 calibrated on BTC training data; exact values within buckets are not matched. Previously exposed recent data is not a holdout.


## 2026-12-27 — Post-hoc multiple-testing and Monte Carlo precision audit of regime-matched benchmark

- Reopened run 50848079184 / artifact 17459115020 and selected the 64 validation comparisons at 1 bp primary slippage. Independently applied Holm correction across all 64 (not split by direction or asset).
- BNB DOWN Donchian-20/24 p=0.0006 -> Holm p=0.0384; BNB DOWN Donchian-20/48 p=0.0010 -> Holm p=0.0630; SOL UP Donchian-20/48 p=0.0246 -> Holm p=1.0000. Only the first nominally passes plug-in Holm at 5%.
- The leading configuration has 63 trades, actual compounded return 70.21%, random median -30.06%, random p95 11.37%. This is historical and not a forward expectation. DOWN is contrarian spot-long, not short.
- Critical caveat: p=0.0006 is based on only 2 exceedances among 5,000 schedules (add-one p=(2+1)/(5000+1)). Exact 95% binomial interval for schedule exceedance probability is about 0.000048–0.001444; conservative 64× upper bound about 0.092. Monte Carlo uncertainty therefore prevents calling the nominal Holm survivor robust.
- Decision: no feature/parameter promoted. BNB DOWN Donchian-20/24 is a provisional research lead only. Recommend a high-replication precision audit (e.g. 100,000 schedules per primary configuration or a justified sequential precision rule) with the same locked algorithm and 64-test family, then require independent prospective validation before any rule consideration.


## 2026-12-27 — Compared unconditional and regime-sequence-matched random benchmarks

- Sources: run 50848079184, artifacts 17459060114 (unconditional) and 17459115020 (regime-matched). Joined the same 64 validation configurations at 1 bp; actual trade counts and actual compounded returns matched exactly for all configurations.
- Unconditional random: 5/64 nominal p<0.05 / above random p95; 0/64 survive Holm across 64. Leading p-values: BNB DOWN-20/48 0.0040; SOL UP-20/48 0.0154; BNB UP-20/48 0.03039; BTC DOWN-80/48 0.04619; SOL UP-80/48 0.04719.
- Regime matched: 3/64 nominal p<0.05 / above random p95; BNB DOWN-20/24 plug-in Holm p=0.0384 but Monte Carlo precision remains insufficient; BNB DOWN-20/48 Holm p=0.063; SOL UP-20/48 Holm p=1.
- BNB DOWN-20/24: same actual +70.21%, 63 trades; unconditional random median +8.53%, p95 +90.50%, p=.09198; regime random median -30.06%, p95 +11.37%, p=.0006. This is a large null-model sensitivity.
- BNB DOWN-20/48: same actual +223.42%, 47 trades; p=.0040 unconditional and .0010 regime, but no Holm survival across 64 regime comparisons.
- SOL UP-20/48: same actual +1,130.29%, 48 trades; p=.0154 unconditional and .0246 regime; no Holm survival.
- Decision: treat regime-matched as the primary conditional timing null and unconditional random as a secondary baseline; never select whichever null produces a favorable result. No feature/parameter promoted. The BNB DOWN-20/24 result remains provisional and needs higher-replication precision plus untouched prospective validation.


## 2026-12-27 — 100,000-schedule regime-matched precision audit completed

- Source: run 52090745806, artifact 17968552999. All 64 validation configurations completed with 100,000 random schedules each, 1 bp slippage, same locked regime-sequence matching method.
- BNB DOWN-20/24: 63 trades, actual +70.21%, random median -30.77%, p95 +11.35%, p=.00132 (131 exceedances). BNB DOWN-20/48: 47 trades, actual +223.42%, random median +34.35%, p95 +115.80%, p=.00098 (97 exceedances). SOL UP-20/48: actual +1,130.29%, random median +368.61%, p95 +951.60%, p=.02396.
- Three of 64 raw p-values are below .05, but none survive Holm correction across the complete 64-test family: BNB DOWN-20/48 adjusted p=.06272; BNB DOWN-20/24 adjusted p=.08316; SOL UP-20/48 adjusted p=1.00000.
- The exact 95% binomial intervals for the two BNB exceedance rates are approximately .000787–.001183 (97/100,000) and .001095–.001554 (131/100,000). Precision is improved over 5,000 simulations, but multiplicity-adjusted significance is still not established.
- Decision: no feature/parameter promoted. BNB DOWN-20/48 is the strongest historical lead, not a validated rule. Independent prospective evidence is still required. Keep the SOL forward sample locked and untouched; no tuning against this validation result.
- Audit correction: artifact method metadata displayed 5,000 schedules although all 64 configuration rows recorded 100,000. The reporting string has since been corrected in the separate research-only PR #3 branch; the original artifact retains the stale description, but the simulation count itself was correctly driven by REPS.


## 2026-12-27 — Higher-replication unconditional null audit started

- A separate research-only branch and PR #4 were created to run the existing unconditional random-entry secondary benchmark at 100,000 schedules per configuration, using the same 64 validation configurations and 1 bp slippage. This does not change signal logic or the regime-matched primary null.
- GitHub Actions run 52092347891 was verified in progress at the time of this note. No unconditional 100,000-schedule result is available yet; do not infer its outcome.


## 2026-12-27 — 100,000-schedule unconditional random benchmark completed

- **Source:** Workflow run 52092347891; artifact 17969382418. All 64 expected validation configurations completed; each has exactly 100,000 schedules; no symbols missing. Fee 0.10% per side and 1 bp primary slippage. Same signal/event configurations and actual trade counts as prior benchmarks.
- **Method:** Existing unconditional random-entry method, preserving exact trade count, horizon, one-position-at-a-time/non-overlap and missing-candle exclusions. Random timestamps are not matched on market regime. This remains a secondary null, not a replacement for regime-matched testing.
- **Results:** 5/64 raw p-values below .05; 0/64 survive Holm correction. Strongest: BNB DOWN Donchian-20/48, 47 trades, actual +223.42%, random median +28.04%, p95 +132.29%, raw p=.00440, Holm p=.28160. SOL UP-20/48 p=.01489 (Holm .93807); BNB UP-20/48 p=.03386 (Holm 1); BTC DOWN-80/48 p=.04861 (Holm 1); BNB DOWN-55/48 p=.04998 (Holm 1).
- **Null sensitivity at 100k:** BNB DOWN-20/24 actual +70.21%, 63 trades; unconditional median +8.03%, p95 +88.33%, p=.08933, versus regime-matched median -30.77%, p95 +11.35%, p=.00132. BNB DOWN-20/48 actual +223.42%, 47 trades; unconditional p=.00440 versus regime-matched p=.00098; neither passes its 64-test Holm family. SOL UP-20/48 actual +1,130.29%, 48 trades; unconditional p=.01489 versus regime-matched p=.02396; neither passes Holm.
- **Decision:** No feature/parameter promoted. BNB DOWN-20/48 is the strongest historical lead but is not validated. Keep regime-matched as the primary conditional null and unconditional as secondary; never choose whichever null is favorable. Independent prospective evidence is required; do not tune against exposed validation. SOL forward sample remains locked.
- **PR #4:** https://github.com/edchidna/Trading-Edge-Research/pull/4 remains open/unmerged. Workflow: https://github.com/edchidna/Trading-Edge-Research/actions/runs/52092347891 ; artifact 17969382418.
- **Supersedes status note:** The earlier entry “Higher-replication unconditional null audit started” is historical only; the run is now complete and successful.


## 2026-12-27 — Full-family cross-null audit of the two 100k benchmarks

- Independently joined all 64 unconditional and 64 regime-matched rows by market/lookback/horizon/direction. Both artifacts were complete (64/64, 100,000 schedules per row, no missing symbols); actual trade counts and compounded returns matched exactly in every row.
- Raw p-value rank correlation: Spearman rho 0.800 (descriptive). Unconditional p was smaller in 40/64 configurations; regime-matched p smaller in 24/64. Raw p<.05: 5/64 unconditional, 3/64 regime-matched. Holm survivors: 0/64 in both families.
- Median unconditional-minus-regime random median return: -5.17 percentage points; median p95 difference: +3.78 percentage points. Regime p was smaller in 12/16 DOWN-24 configs, while unconditional p was smaller in 13/16 UP-24 and 9/16 UP-48. Descriptive only; not independent new hypothesis tests.
- **Decision unchanged:** retain regime-sequence matching as the primary conditional null and unconditional timing as secondary. Do not select whichever is favorable. No feature/parameter promoted; all candidate findings remain historical and require independent prospective evidence.


## 2026-12-27 — Random-schedule sampler logic audit

- Static-reviewed the unconditional and regime-sequence-matched dynamic-programming samplers. The recurrence counts feasible completions in log space; take/skip selection probabilities are proportional to the number of feasible completions, which yields uniform sampling over the defined feasible schedule set.
- Independent toy exhaustive checks: unconditional case had 10 valid schedules and 200,000 draws across all 10 (counts 19,810–20,430); regime-sequence case had 3 valid schedules and 200,000 draws across all 3 (counts 66,376–66,917). Frequencies were consistent with uniform sampling.
- Checked entry/exit and non-overlap indexing: signal index i enters at i+1 open, exits at i+horizon close; next signal at i+horizon is valid and its entry follows the prior exit.
- Limitation: this was a static review plus an independent toy translation, not execution of repository JS functions under a formal unit-test harness. No sampler defect identified; no claim of predictive validity follows.


## 2026-12-27 — BNB DOWN-20/48 contribution audit

- Reused the established descriptive trade-contribution method on BNBUSDT 4H DOWN Donchian-20/48, the strongest shared historical candidate from the two 100k null tests. Read-only use of repository CSV; no source data/code changed. Validation 2023-03-27 20:00 UTC–2025-02-06 16:00 UTC; 0.10% fee per side, 1 bp slippage; next-open entry; close of 48th entry candle exit.
- 47 trades; win rate 65.96%; median net trade +0.8643%; compounded net return +223.4236%. Top 1/3/5 trades contributed 23.47%/43.82%/56.11% of positive log growth. Removing top trade leaves +104.51%; removing top 3 leaves +37.47%.
- Half-year returns: 2023-H1 7 trades -12.43%; 2023-H2 13 +9.67%; 2024-H1 12 +162.88%; 2024-H2 13 +32.72%; 2025-H1 2 -3.49%. Gains cluster heavily in 2024-H1; 2025-H1 sample is too small.
- Neighboring settings: Donchian-20/24 +70.21% (63 trades), but removing top 3 turns it to -3.25%; Donchian-40/48 +68.19% (31), remove top 3 -15.43%; Donchian-55/48 +89.29% (22), remove top 3 -6.57%; Donchian-80/48 -5.62% (15).
- **Decision:** no parameter promoted. The 20/48 historical result is not solely one trade, but remains concentrated in one half-year and a small sample. This is descriptive only, not an independent test or holdout. Independent prospective evidence is still required.


## 2026-12-27 — V1.2 re-anchoring / invalidation logic audit (static)

- Existing V1.2 rule: re-anchor when absolute close-to-reference distance reaches 0.50 of reference ATR; update reference price to close and reference ATR to current ATR. Invalidation is 1.00 reference ATR adverse from the reference.
- Finding: absolute-distance re-anchoring also responds to adverse movement. UP can re-anchor downward after a 0.50-ATR decline; DOWN can re-anchor upward after a 0.50-ATR rise. This can move the invalidation boundary farther away before the 1.00-ATR breach and extend a directional state against price.
- Scope: static mathematical audit of the recorded formulas, not a full Pine execution-order replay or historical performance test. Large-gap behavior may depend on statement order; the ordinary 0.50-to-1.00 ATR adverse-move weakness follows directly from the thresholds.
- Decision: do not inherit V1.2 re-anchoring into the new engine. No replacement formula approved. Any proposed replacement must be direction-aware and prevent adverse movement from loosening invalidation; disclose its formula, rationale and trade-offs and obtain approval before implementation.


## 2026-12-27 — V1.2 score, confirmation and Bollinger components audit

- Recorded V1.2 score: breakout 2 points; momentum, candle strength and volume 1 point each; candidate requires score >=3 and greater than opposing score; direction requires two consecutive confirmed candidate bars.
- Prior body-strength, volume, candlestick-pattern and feature-ablation studies did not establish reliable incremental value for these components as a combined weighted score. The exact legacy weights, threshold, opposing-score rule and two-bar timing were not isolated and validated as one system.
- Recorded V1.2 Bollinger context: selectable moving-average basis, length 20, 2.0 standard-deviation multiplier, band-width percentage, 20-period width average, contraction/expansion and price-location descriptions. No completed study establishes incremental directional predictive value from these outputs.
- **Decision:** do not inherit V1.2 score/weights, two-bar confirmation or Bollinger-derived signal weighting into the new engine. Bollinger may remain optional descriptive display context only. No replacement formula or new scoring method approved.


## 2026-12-27 — DOWN reversal-long script / protocol audit

- Static comparison of `research-protocols/down-reversal-long-v1.md` and `scripts/run-down-reversal-long-research.mjs`; no script/data changes.
- The script implements the stated frozen breakdown boundary, 1/3/6-candle completed reclaim windows, next-open entries, 24/48-bar fixed exits, 0.10% fee per side, 1/5 bp slippage, immediate-entry baseline, unconditional and regime-sequence-matched random schedules, and paired 48-bar-block bootstrap of mean net trade-return differences.
- **Limitation:** it reports raw empirical upper-tail rates per configuration but no Holm/family-wide multiplicity correction. Validation family includes 96 reclaim configurations (4 markets × 4 lookbacks × 2 horizons × 3 windows), plus immediate baselines. Treat raw per-configuration rates as exploratory only; do not choose a window by its smallest raw p-value.
- Bootstrap target is mean net trade-return difference, not compounded portfolio return or a probability of profitability. Static review found no clear future-data leak in the reclaim trigger, but this was not an independent execution or complete statistical reanalysis.
- **Decision:** reclaim remains unpromoted. Any revisit requires a predeclared primary comparison family and multiplicity correction; do not tune using the exposed recent partition. No new reclaim rule approved.


## 2026-12-27 — UP evidence-ablation script / protocol audit

- Static comparison of `research-protocols/evidence-ablation-v1.md` and `scripts/run-evidence-ablation.mjs`; no code/data changes.
- Script implements body, breakout distance/ATR, relative ATR and volume-ratio measurements; training-only per-market/lookback 67th-percentile thresholds; M0–M8; next-open entries; 24/48-bar outcomes; 0.10% per-side fees; 1/5 bp slippage; 5,000-schedule unconditional and exact-regime-sequence benchmarks; and a 1,000-replicate 48-bar-block bootstrap for mean net trade-return differences versus M0.
- Script emits raw per-configuration upper-tail rates but no Holm-adjusted values. Any separate adjusted inference must document its exact family and raw inputs; do not infer it from this output. Bootstrap estimates mean trade-return difference, not compounded return or future profitability. The 48-bar bootstrap blocks are anchored at split start, not explicitly UTC-calendar-aligned as the protocol wording could imply.
- Static review found no obvious lookahead in signal feature timing; this was not an independent execution/reanalysis.
- **Decision:** no feature promoted. Treat script raw p-values as exploratory. A future rerun must align bootstrap blocks to the declared UTC convention or revise the protocol before execution, and explicitly report the multiplicity family and adjustment.


## 2026-12-27 — Target-projection and protective-risk source reconciliation

- Audited the current main-branch tree and relevant target/risk scripts. No dedicated first-touch/ATR-target script, target protocol, event ledger, or saved target artifact exists in the current tree. Fixed-horizon return simulators and portfolio random-entry benchmarks do not validate first-touch target probabilities.
- Preserved the unresolved event-ledger discrepancy: earlier 378 events (BTC/ETH/SOL/BNB 92/98/91/97) versus later 376 events (100/99/91/86). The previously reported 1 ATR / 24-bar favourable-first rates (UP 55.6%, DOWN 57.8%) came from the 378-event conversation record and cannot be called reproducible from repository artifacts. Same-candle dual touches must remain ambiguous/separately classified.
- Static review of `run-trailing-exit-research.mjs`: Wilder ATR(14) gap reset, next-bar stop activation, gap-open versus stop-price fill logic, fee/slippage handling, and stop-update order are internally coherent. The helper calculates MAE/MFE but the result/event outputs do not preserve those fields. No standalone fixed 2.5×ATR stop-only script or raw MAE/MFE ledger was found to reproduce the specification's quoted stop-out range and market-level adverse-excursion values.
- The trailing-exit script requires 48 contiguous future candles even for 24-bar horizon rows; this is conservative and should be disclosed in any reproduction. Its fixed-signal-schedule random comparison isolates exit quality and does not establish dynamic re-entry/capital-recycling benefit.
- **Decision:** no target distances, target probabilities, structural target caps, protective stop distances, or structural invalidation formulas approved. Keep trailing ATR exit rejected from the core. Recover/rebuild and version the original event definitions and raw ledgers before further target-projection inference. No historical data, Pine code, or research workflow was modified in this audit.


## 2026-12-27 — Baseline breakout event-generation audit

- Read-only static audit of `scripts/run-baseline-spot-breakout-simulator.mjs` on main.
- Source-verifiable baseline event: completed close strictly above the highest high of the preceding N candles (UP) or strictly below the lowest low of the preceding N candles (DOWN), with the signal candle excluded. N is independently 20/40/55/80. Each direction rearms only after a close returns to/inside its own current prior-N boundary. A gap or non-contiguous lookback resets both directions to armed and skips that bar. Event stores the frozen signal-bar boundary. Simultaneous UP and DOWN events are not explicitly tie-broken in the detector.
- Baseline simulation enters next candle open and exits after 24/48 entry candles at close; it skips overlapping signals and any non-contiguous holding window. This is not a first-touch target protocol.
- **Decision:** this detector is a reproducible candidate source definition only. Do not attribute the historical 378/376 first-touch ledgers to it without original source/timestamp evidence. Do not pool the four lookbacks without an explicit deduplication rule. No target research rerun or code change authorized by this static audit.
- Before a new first-touch script is created, disclose a proposed protocol and obtain approval for the event source/lookback, timestamp, ATR calculation/reset, target distances, horizons, same-candle dual-touch treatment, no-touch censoring, event overlap, and control family. Then reconcile timestamp-level event counts by market before outcomes are computed.


## 2026-12-27 — Proposed first-touch target-projection protocol v1 (approval pending)

- Drafted a proposed protocol using the source-verifiable baseline breakout detector as a candidate event source, with independent lookbacks 20/40/55/80 and UP/DOWN separated.
- Proposed frozen signal-candle Wilder ATR(14), next-candle-open reference, 0.5/1/1.5/2 ATR thresholds, 24/48 entry-candle horizons, explicit favourable-first/adverse-first/ambiguous/no-touch/invalid classifications, and no inference of intrabar ordering from OHLC.
- Proposed full descriptive ledger retaining overlaps plus a separate non-overlapping schedule for 100,000-schedule regime-sequence-matched and unconditional random controls. Proposed primary statistic is favourable-first minus adverse-first across all valid events; conditional favourable-first among unambiguous touches is secondary.
- Proposed time-block bootstrap and Holm correction across the complete predeclared market × lookback × direction × horizon × distance family. Exact block convention, regime-label source and edge-case policies must be frozen before execution.
- The proposal explicitly does not claim to reconstruct historical 378/376 event ledgers. Those remain unreconciled unless original timestamps/source evidence is recovered.
- **Status: awaiting user approval.** Documentation only. No new script, workflow, data collection, target calculation, Pine code, or main-branch change.

## 2026-12-27 — First-touch protocol static audit clarifications
- Bootstrap method research candidate (not approved): for each configuration, map the non-overlapping inferential schedule to a full 4H calendar series with paired event-count (n_t) and directional-contrast (y_t) contributions (+1 forecast-first, -1 opposing-first, 0 ambiguous/no-touch). Primary contrast is ratio sum(y)/sum(n); its ratio influence contribution is proportional to y_t - theta*n_t. A moving-block bootstrap should resample paired contiguous 4H blocks to preserve event clustering and denominator together. Politis & White (2004), DOI 10.1081/ETC-120028836, supplies data-dependent block-size selection for dependent stationary series; sparse event series and market nonstationarity make applicability an assumption to test, not a given. Require diagnostics and predeclared block-length sensitivity; never choose the block size by interval width or favourable result. This is a proposed method only; no calculation or implementation authorized.
- Inspected the separate `scripts/run-evidence-ablation.mjs` bootstrap implementation: it uses 48-bar (8-day) blocks anchored at the validation split's first row, resamples shared block indices for baseline/filtered samples, and estimates mean net trade-return difference. It is not a UTC-calendar-aligned 28-day bootstrap and is not the same estimand as first-touch directional outcome. Do not treat it as an automatically approved block convention for target projection.

- Read-only source review of the baseline breakout, regime-matched random benchmark, and trailing ATR scripts; no code, workflow, market data, or Pine changes.
- Confirmed split behavior: the baseline detector is run continuously over the full chronological series, then signal events are assigned to a split. The detector does not reset at split start. Eligible target outcomes must have signal candle inside the split and the complete next-open 24/48-bar window inside the same split and contiguous. Prior split candles may supply causal lookback/re-arm context.
- Confirmed ATR source convention: Wilder ATR(14) resets at a missing 4H interval; the first candle after a segment boundary is skipped, the next 14 true ranges seed ATR, then Wilder recurrence is applied. Freeze ATR from the completed signal candle if this candidate method is approved.
- Confirmed existing regime labels: Wilder ADX(14)/DI; ADX >=25 trend, otherwise sideways; DI determines trend direction, tie is trend_flat; relative ATR is current Wilder ATR(14) divided by the mean of the previous 20 ATR values excluding current; high-vol threshold >=1.03032. Signal-close information only, reset at gaps. The relative-ATR threshold was calibrated on BTC training data and fixed across markets; it is not a PDF formula.
- Corrected signal edge case: with valid OHLC, one lookback cannot generate UP and DOWN breakout events on the same candle because close cannot be simultaneously above the prior high and below the prior low. Different lookbacks may still signal on the same timestamp and remain separate configurations. Same-candle dual *target touches* remain ambiguous where OHLC cannot reveal intrabar order.
- Corrected terminology: classify forecast-direction-first versus opposing-direction-first. “Favourable/adverse” risks conflating a DOWN price forecast with the user's spot-long trade P&L; DOWN reversal-long is a separate hypothesis.
- **Important estimand correction:** full descriptive ledger may retain overlapping event windows, but primary actual-vs-random inference must compare a non-overlapping actual-event schedule against random schedules using the same non-overlap rule and exact event count. The initial proposal's full-overlap actual statistic versus non-overlap random controls was not an apples-to-apples comparison. Keep descriptive and inferential samples distinct.
- Touch rules clarified: inclusive high/low touch; a gap open beyond one threshold counts at the open; if open is between thresholds and both are hit in one candle, classify ambiguous. Incomplete split-edge horizons are excluded, not no-touch; gaps inside required windows are invalid/censored, not no-touch.
- Source-grounded non-overlap candidate: independently per market × lookback × direction × horizon, accept a subsequent signal only if its signal index is at least the previous accepted signal index + H. Existing code enters at signal+1 open and exits at signal+H close, so this makes the next entry occur after the prior exit candle closes. This matches the simulator's `busy = i + H` and random sampler's next-candidate lower bound at `i + H`. Configurations are not pooled or cross-excluded; actual and random schedules must use identical rules and counts. Pending final protocol approval.
- Remaining pre-execution decisions: exact bootstrap block convention/length for first-touch categorical outcomes; whether a data-driven selector is suitable for sparse event outcomes; and final frozen protocol. The feature-ablation paired return bootstrap is 48 consecutive 4H bars (8 days), not 28-day UTC blocks; neither that bootstrap nor the separate 28-day UTC portfolio randomization convention is automatically transferable. No target calculations or implementation authorized.



## 2026-12-27 — DATA-01 provenance and OHLC validation gate correction

- **Correction:** the previously cited run `51936708607` / artifact `17907802160` is titled **Verify Historical Binance 4H Candles**. Read-only inspection of its workflow logs and `scripts/verify-binance-4h-candles.mjs` confirms it compares selected correction dates and four special timestamps with Binance daily/monthly archives and current REST. It is not the full-CSV DATA-01 volume audit.
- The selected-timestamp workflow found daily archive/current REST matches and two monthly archive flow discrepancies for BTC/ETH at 2021-01-21 08:00 UTC. Its scope does not establish all-row OHLC validity or reproduce the recorded full-CSV volume-quality counts.
- The baseline simulator parser accepts finite positive OHLCV values but does not enforce candle-shape relationships. A first-touch study must add a pre-analysis integrity gate: finite positive O/H/L/C; high >= max(open, close); low <= min(open, close); high >= low; unique chronologically ordered 4H open timestamps. Invalid rows must be counted and handled by a frozen exclusion/quarantine rule, with gaps explicitly identified and rolling/event state reset rather than silently repaired.
- **Status:** original full-CSV DATA-01 audit source/artifact remains unlocated. The earlier volume-quality and “no malformed records” summary is retained as provisional, not discarded, but must not be attributed to run 51936708607. No market data, research script, workflow, or Pine code was changed in this audit.
- **Documentation:** corrected the master README's workflow pointer and added the OHLC validation gate to the pending first-touch protocol requirements.


## 2026-12-27 — Independent full-CSV integrity audit

- Directly fetched and inspected the complete four CSV files from `main` in read-only mode. No data, scripts, workflows, or Pine code were changed. This reproduces the earlier row/volume/gap/shortened-candle summary independently of the still-unlocated original audit script/report.
- Dataset blobs checked: BTC `794d015f034d7a49ac23437322a5a3bbe0dc9683` (20,462 rows); ETH `a578079ce8035401bf231336651956e260020e87` (13,999); SOL `9dd7e07bc8de9228acdfbb35079c874c1f9dd171` (13,938); BNB `9e98df11c3bef5bf27a4b7572c24bc13679be01c` (14,000). Snapshot ends: BTC/ETH/SOL 2026-12-21 00:00 UTC; BNB 2026-12-21 04:00 UTC.
- All 52,399 rows had 9 columns, no blank cells, valid timestamps, unique strictly increasing 4H-grid open times, and valid finite positive OHLC. Zero rows violated `high >= max(open, close)`, `low <= min(open, close)`, or `high >= low`. No duplicate or out-of-order timestamps.
- Base and quote volume fields had no blanks, non-finite values, or negatives. One zero-volume/zero-trade BTC candle: 2017-09-06 16:00 UTC. No other zero-trade candles.
- Shortened candles, defined as close time != open time + 4h - 1ms: BTC 21; ETH 6; SOL 6; BNB 6. Missing 4H slots: BTC 16 across 8 gaps; ETH/SOL/BNB 0.
- **Interpretation:** the OHLC-shape and CSV-structure integrity checks pass for these exact snapshots. This does not validate source authenticity for every row. The selected-timestamp Binance verification run 51936708607 still has unresolved BTC/ETH monthly archive flow discrepancies at 2021-01-21 08:00 UTC.
- **First-touch implication:** shortened candles are valid-shaped but incomplete-duration bars. Proposed conservative handling is to classify them as incomplete intervals and predeclare whether to exclude them and any windows crossing them, with rolling/event state reset where required. This handling is not yet approved; no target/ATR calculation was performed.
- The original full-CSV audit script/report remains unlocated. The earlier summary is now independently reproduced from the committed CSV blobs, so its counts are no longer merely conversation-recorded, but the provenance of the original audit itself remains unresolved.


## 2026-12-27 — Shortened-candle clustering and proposed handling

- Detailed timestamp inspection shows the six shortened-candle timestamps in ETH, SOL and BNB are identical and are also present in BTC: 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. BTC has 15 additional shortened rows. The shared cross-market pattern is observed; its cause is not established by the CSV audit.
- **Candidate conservative rule (not approved):** classify every shortened candle as an incomplete interval; exclude it from ATR and Donchian input; reset ATR and breakout/re-arm continuity; require fresh contiguous ATR warm-up and full lookback history after it; invalidate/censor any target horizon containing a shortened interval. This sacrifices partial-period price information but avoids treating incomplete-duration bars as full 4H observations.
- This rule must be included in the final first-touch protocol for explicit approval or replaced with another justified method. No first-touch outcomes or ATR values were calculated.


## 2026-12-27 — January 2021 Binance monthly-archive flow discrepancy resolved to field scope

- Re-inspected the complete row-level JSON/CSV artifact from **Verify Historical Binance 4H Candles**, workflow run `51936708607`, artifact `17907802160`. The workflow script `scripts/verify-binance-4h-candles.mjs` compares Open, High, Low, Close, Volume, CloseTime, QuoteVolume and Trades. The archive ZIP and checksum are verified before its rows are compared.
- At `2021-01-21T08:00:00Z`, BTC and ETH project CSV rows each match both the daily Binance archive and current Binance REST response across all eight compared fields.
- The monthly archive differs only in three flow fields for both symbols. BTC: project/daily/REST base volume 32,172.08607200 vs monthly 28,971.19234000; quote volume 1,061,862,863.49853981 vs 956,299,850.92974418; trades 653,835 vs 593,082. ETH: base volume 541,006.14541000 vs 484,962.376080; quote volume 680,579,131.62414970 vs 610,302,740.82798730; trades 392,286 vs 351,124. OHLC and close time agree for both.
- **Interpretation:** this sampled discrepancy is specifically a monthly-archive flow-field conflict, not an OHLC/price discrepancy. The project CSV's values are corroborated by the daily archive and current REST for these timestamps. The evidence does not establish why the monthly archive differs, whether it reflects a historical archive revision/correction, or which version is the original historical truth. Do not generalize this two-row check to all historical volume records or claim the full dataset's volume provenance is settled.
- **Research consequence:** retain the broader volume-data provenance caution. Do not use these two monthly-archive values as price evidence; keep volume-derived conclusions qualified and do not silently overwrite source CSVs.
- No market data, research script, workflow, Pine code, or main-branch file was changed. Only the research notes branch documentation was updated.


## 2026-12-27 — Selected archive verification scope totals

- Reconciled the complete artifact summary: all 94 daily-archive row comparisons matched; all four current-REST comparisons at the four special timestamps matched; monthly-archive comparisons had two matches (BTC and ETH at 2021-04-23 00:00 UTC) and two flow-only discrepancies (BTC and ETH at 2021-01-21 08:00 UTC).
- Thus no OHLC discrepancy was found anywhere in this workflow's selected sample. This is not a full historical archive comparison: monthly archive was checked only at four special timestamps, while daily archive covered 90 selected correction-date rows plus the four special timestamp rows.


## 2026-12-27 — ATR and breakout parser audit: shortened-candle handling gap
- Static read-only review of `run-trailing-exit-research.mjs` confirms its Wilder ATR(14) skips the first candle after a contiguous-segment boundary, seeds from the next 14 true-range observations, then applies Wilder recurrence. The baseline Donchian detector resets its directional armed states at missing 4H timestamps and requires a contiguous lookback.
- Both parsers discard CSV close-time values and do not test full 4H candle duration. Thus shortened-but-adjacent rows are treated as full bars; timestamp-gap handling alone does not exclude them.
- If the proposed conservative shortened-candle rule is approved, it must interrupt ATR, Donchian event/re-arm continuity, and outcome-window eligibility consistently. Prior experiments must not be described as having applied this rule.
- Static audit only; no calculations, data, scripts, workflows, or Pine code changed. First-touch protocol and shortened-candle handling remain pending approval.


## 2026-12-27 — Historical research-script shortened-candle impact audit

- Static read-only review found that the historical research parsers for baseline breakout, unconditional random, regime-matched random, evidence ablation, trailing exits, shared-capital portfolio, DOWN reversal/reclaim, six-bar candlestick, and SOL contribution analysis all use open timestamps plus OHLCV while ignoring CSV CloseTime. Their continuity rules catch missing 4H open timestamps but not shortened-but-adjacent bars. The Binance source-verification script reads CloseTime for comparison, but does not retrofit duration filtering into these research scripts.
- Direct inspection of all four exact main-branch CSV blobs confirms every shortened candle is in the training split: BTC 21; ETH/SOL/BNB 6 each. Validation and previously exposed recent contain zero shortened candles for all four markets.
- **Impact distinction:** validation/recent OHLC outcome windows are not directly contaminated by shortened rows in the checked snapshots. Training-period event counts, feature values, and training metrics can be. Indirect effects remain possible where training data set thresholds or recursive state is carried forward. Evidence ablation is particularly sensitive because feature thresholds are fitted on training UP events and then frozen for validation/recent. No blanket statement that all validation results are unaffected is justified without checking these dependencies.
- **Reproduction priority:** do not rerun all experiments by default. First identify which conclusions depend on training-fitted thresholds or training performance; prioritize sensitivity analysis of those (especially evidence ablation), then training-only descriptive results. Validation-only price-path results with no training-fitted parameter are lower priority. No numerical sensitivity/reproduction was run.
- `update-sol-up-forward-validation.mjs` retains CloseTime from the API but currently checks continuity using open-time spacing only; duration validation should be added to a future approved forward-data gate.
- This audit was static/read-only. No source data, research scripts, workflows, result artifacts, or Pine code changed. The conservative shortened-candle policy and first-touch protocol remain unapproved.


## 2026-12-27 — Refined dependency map and reproduction priority

- Evidence-ablation's 67th-percentile feature thresholds are fitted per market/lookback/feature from training UP events, then frozen for all splits. Training event membership and ATR-derived feature values include shortened rows. Therefore filtered-model validation comparisons depend on training estimates potentially affected by shortened rows; M0 is not subject to that feature-threshold selection dependency.
- The relative-ATR high-volatility threshold 1.03032 is hard-coded across regime-matched benchmark, trailing-exit, DOWN reversal and portfolio analyses. Code/report says it was calibrated on BTC training data and fixed across markets, but this pass did not recover the original calibration artifact. Do not silently treat it as PDF-derived or assume calibration excluded shortened candles.
- Regime/ATR state is recursively calculated through the historical series. Since the final shared shortened timestamp is in 2021 and validation begins in 2023, any Wilder-state carryover has a long decay interval; no original-versus-corrected state comparison was run. Record as low-likelihood residual dependency, not proven zero.
- Baseline and unconditional random validation price-path comparisons use no training-fitted feature threshold, and validation/recent contain no shortened candles. Direct shortened-row contamination of those validation outcome windows is absent in the checked snapshot. Training metrics and pooled summaries remain exposed.
- SOL forward updater preserves Binance CloseTime but checks continuity only through open-time spacing; it does not assert full 4H duration. Future forward collection should validate close-time duration before appending, subject to approved code changes.
- Prioritized sensitivity work: (1) recover original provenance of 1.03032; (2) if shortened-row handling is approved, test evidence-ablation training-threshold sensitivity; (3) only if still decision-relevant, compare ATR/ADX state carryover at validation boundary. Do not rerun all 64 benchmark configurations by default.
- No numerical recalculation or experiment was performed; no code, data, workflow, or Pine file changed. Shortened-candle policy remains unapproved.


## 2026-12-27 — SOL forward duration snapshot and regime-threshold provenance

- The stored SOL forward CSV currently contains 36 rows from 2026-12-21 04:00 UTC through 2026-12-27 00:00 UTC. All 36 satisfy exact 4H duration by CloseTime. This is a snapshot check only; the updater does not enforce this condition on future rows.
- A repository-wide review of main scripts, protocols and interim notes did not recover the original calculation artifact for the 1.03032 BTC-training relative-ATR threshold. Only the provenance statement “calibrated on BTC training data and fixed across markets” is documented. Do not infer the percentile or reconstruct the threshold without a separately justified and approved method.
- Read-only only; no forward data, scripts, workflows or Pine code changed.


## 2026-12-27 — Relative-ATR threshold source-history audit

- Inspected the original regime-matched benchmark implementation commit `3d1f27c3a6014bd329e26f7b9e662db787e90338`, workflow integration commit `40078bbb58909867260b9ad19a78311cf7c89c35`, and documentation commit `678e97a18d7fb8548e00099f6d07cd7b58b4b425`.
- **Recovered feature definition:** relative ATR(14) = current Wilder-smoothed ATR(14) divided by the arithmetic mean of the preceding 20 ATR(14) observations, excluding current. Regime is classified at the completed signal candle close; rolling Wilder state resets at missing 4H intervals.
- **Threshold derivation remains unrecovered:** the initial implementation already hard-codes `HIGH_REL_ATR_THRESHOLD = 1.03032`. The source report/README state only that it was calibrated from BTC training data and fixed across markets. The original source commit contains no derivation, percentile, objective, threshold sweep, or calibration output. Commit-history search for the literal threshold and calibration/relative-ATR terms found no calibration commit. The surviving workflow artifact contains result reports, not a calibration record.
- **Conclusion:** the feature formula is known; the threshold's numerical origin is not reproducible from surviving repository history/artifacts. Record 1.03032 as an unresolved legacy parameter. Do not reverse-engineer its percentile or replace it with a guessed threshold. It is not prescribed by the governing PDF.
- **Data-integrity dependency:** because the original BTC-training calibration artifact is absent, it is unknown whether the threshold was derived before or after shortened-candle treatment. Do not claim that its calibration excluded shortened rows.
- **Next priority:** retain 1.03032 only as a historical regime label for interpreting prior benchmark results. If regime labels are needed for future research, specify a new transparent threshold methodology as a proposal and obtain user approval before implementation/calculation. Separately, shortened-candle sensitivity remains blocked pending the user's choice of data policy. No recalculation, script/workflow/data/Pine change, or main-branch change was made.


## 2026-12-27 — First-touch bootstrap method literature audit

- Reviewed Politis & White (2004), *Automatic Block-Length Selection for the Dependent Bootstrap*, DOI 10.1081/ETC-120028836. Its framework concerns dependent stationary time series, with a stated sample-mean objective and moment/weak-dependence conditions. It supplies a principled candidate for block-length selection, but does not directly settle block length for this project's sparse event-level ratio estimand.
- First-touch primary statistic is theta = sum(y_t)/sum(n_t), where n_t counts valid events and y_t is +1 forecast-direction-first, -1 opposing-direction-first, 0 ambiguous/no-touch. Candidate bootstrap must resample paired calendar-time contributions (y_t,n_t) and recompute the ratio within each replicate. Resampling event rows alone or numerator/denominator independently is not acceptable.
- Candidate method: moving blocks over paired 4H calendar contributions, retaining zero-event periods and local clustering. This remains a proposal only. Sparse events, denominator variation, market regime changes, data gaps, and shortened-candle boundaries make generic automatic block-length selection insufficient without diagnostics.
- Before approval, candidate diagnostics should include nonzero-event-block coverage and event counts by block length; dependence diagnostics for n_t and influence contributions y_t - theta*n_t; a predeclared block-length sensitivity grid; no block crossing invalid-data boundaries; and a check that uncertainty is not dominated by a few event clusters. Automatic block-length output may inform the candidate grid but should not be treated as a self-validating answer.
- The evidence-ablation 48-bar paired bootstrap estimates a different mean-return contrast and is not automatically transferable. The portfolio 28-day UTC randomization blocks serve a different design and are likewise not transferable.
- Status: literature/static audit only. No data calculations, target outcomes, scripts, workflows, or Pine code changed. First-touch protocol and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch inference estimand separation

- Clarified two separate questions: uncertainty around the observed actual-schedule directional contrast theta_actual, versus whether the actual schedule is unusually high under the conditional random-timing null. Candidate paired calendar-block bootstrap estimates uncertainty around theta_actual; the predeclared 100,000-schedule conditional randomization distribution supplies the null comparison and Monte Carlo p-value.
- An interval for theta_actual alone is not an interval for theta_actual minus the random-null expectation/median. Report actual theta and its interval, random-null median/upper quantile, Monte Carlo p-value, and actual-minus-null descriptive effect size separately. Do not label the actual-only interval as an effect interval.
- If an actual-minus-null confidence interval is later desired, it requires a separate joint resampling design representing uncertainty in both the observed event process and conditional null. It is not part of the current proposal. The randomization p-value remains the primary timing test under the specified null.
- Static estimand audit only; no data calculations, protocol execution, scripts, workflows, or Pine changes.


## 2026-12-27 — First-touch bootstrap segmentation, split-edge and multiplicity audit

- Moving-block resampling must use only contiguous valid 4H contributions. Missing intervals, excluded shortened candles, invalid rows, and chronological split boundaries terminate a segment. Blocks cannot cross these boundaries or wrap circularly across segment ends.
- Candidate design: form contiguous valid segments separately by market/configuration/split; sample blocks only within each segment and preserve segment exposure when aggregating paired (y_t,n_t) contributions. Short segments unable to supply a full candidate block require a declared treatment and diagnostics; do not silently wrap or truncate.
- Keep valid no-event slots as (0,0), because they represent genuine calendar exposure. Missing/invalid slots are not zero events; they break segments.
- Event outcomes must be fully contained in their evaluated partition. Any event whose entry/horizon crosses a train/validation/recent boundary is censored/excluded, not a no-touch. No bootstrap block crosses a split. Historical warm-up may precede a split only under a frozen causal feature rule; event outcomes remain partition-contained.
- Primary denominator includes all fully observed valid events: forecast-first, opposing-first, ambiguous dual-touch, and completed-horizon no-touch. Numerator is +1, -1, 0, 0 respectively. Invalid/censored events are excluded from both and reported by reason. The unambiguous-touch conditional share is secondary and has a different denominator.
- Confirmatory family is 4 markets × 4 lookbacks × 2 directions × 2 horizons × 4 distances = 256 tests. Calculate raw p-values under the same predeclared primary conditional null and apply Holm once across all 256, not per subgroup. Holm controls family-wise error under arbitrary p-value dependence. See https://pmc.ncbi.nlm.nih.gov/articles/PMC6054729/.
- 100,000 random schedules provide nominal resolution near 1e-5, but the first Holm threshold at alpha=.05 is .0001953; only about 19.5 exceedances are expected at that boundary, so Monte Carlo error can materially affect the decision. Predeclare either more simulations for small p-values or a non-opportunistic sequential precision rule based on binomial Monte Carlo intervals. Report schedule count, exceedance count, raw p, Holm p, and Monte Carlo uncertainty. Holm does not fix an invalid null or Monte Carlo uncertainty.
- Literature basis: Künsch-style block resampling preserves within-block temporal adjacency; see https://www.theeffectbook.net/ch-Simulation.html and Politis & White (2004), DOI 10.1081/ETC-120028836. Holm method reference: https://pmc.ncbi.nlm.nih.gov/articles/PMC6054729/.
- Static audit only. No event outcomes, bootstrap block lengths, randomization p-values, scripts, workflows, data, or Pine code were calculated or changed. Protocol and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch Monte Carlo p-value validity and precision

- For the predeclared one-sided upper-tail test, count simulated conditional schedules with statistic >= observed. For B independent draws and b exceedances, use (b+1)/(B+1), never b/B and never zero. This is valid under exchangeability of the observed schedule and simulated schedules from the exact same conditional null. Reference: https://learn.oryontechnology.com/en/m05-estadistica/14-tests-de-permutacion/ and https://users.stat.umn.edu/~helwig/notes/nptest-notes.html.
- This requires the schedule generator to preserve exactly the declared count, valid timestamp eligibility, non-overlap, horizon, configuration and regime-sequence conditions. The prior sampler toy tests do not validate a new first-touch sampler.
- Fix one-sided vs two-sided alternative before inspecting results. Do not change tail direction post hoc.
- Report exceedance count b, simulations B, corrected Monte Carlo p, and a binomial interval for the underlying conditional tail probability. At b=0, report p=1/(B+1), not zero; the exact tail probability remains uncertain.
- If B is increased adaptively, do not repeatedly check ordinary fixed-sample intervals and stop at a favorable Holm threshold. Use a formally valid sequential confidence sequence/test (e.g. Stoepker & Castro 2024, https://arxiv.org/abs/2409.18908), or simpler, predeclare a fixed B.
- Holm is applied to the 256 valid raw Monte Carlo p-values. Monte Carlo intervals diagnose whether each estimate is precise enough relative to its Holm step-down threshold; overlap with the threshold means computationally unresolved and calls for predeclared additional precision, not a significance claim.
- Static methodology audit only; no first-touch simulations or p-values were run.


## 2026-12-27 — First-touch event identity, overlap scope and split-state audit

- Existing baseline/regime-matched scripts independently evaluate market × lookback × direction × horizon × split. The regime-matched sampler preserves the actual chronological regime-label sequence and exact event count.
- With entry at i+1 open and H entry candles through i+H close, accept the next signal at i+H or later. Both existing actual schedule selection and the DP random schedule use this spacing. This avoids overlapping positions while allowing a new entry immediately after the previous exit candle closes.
- Preserve separate event IDs for simultaneous timestamps across lookbacks. Do not globally deduplicate or cross-exclude across lookbacks, directions, assets, or distances. UP/DOWN are independent hypotheses; a single lookback close cannot strictly break both prior-N bounds, but future ledger should assert this.
- De-cluster per market × lookback × direction × horizon; distance does not change event eligibility, so all four distances share the same accepted event IDs. Prefer common random schedules across distances to retain paired comparisons and reduce Monte Carlo noise. Different horizons need separate schedules.
- Keep all raw detector signals in the audit ledger, including ATR-invalid or censored signals, with explicit reasons. Detector armed/re-arm state should follow the frozen event/data-continuity rule, not be retroactively changed by outcome censoring. Explicitly decide whether an ATR-unavailable signal consumes armed state. Missing gaps and any adopted shortened-candle breaks reset state as specified.
- Existing scripts create signals across the full chronology before assigning them to split windows; split candle boundaries are adjacent 4H opens. Candidate default: carry causal detector armed state across splits, because a live indicator does not know the research partition; nevertheless require full outcome windows to remain within their assigned split and reset the non-overlap cursor per split. A partition-local reset is an alternative protocol that changes boundary event counts and must not be mixed in silently.
- Random candidates should be built per market × lookback × direction × horizon × split and obey the same valid history, ATR/reference, full horizon and data-continuity gates as actual events. They need not satisfy the Donchian re-arm detector, since the null tests timing rather than synthetic breakout signals; they must preserve actual event count, ordered regime-label sequence and non-overlap.
- Existing benchmark parsers ignore CloseTime; shortened-candle eligibility must be implemented consistently for actual and random candidates if that conservative policy is approved.
- Static audit only; no first-touch outcome/schedule calculations or code/data/workflow/Pine changes. Protocol and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch null exchangeability and ATR-invalid signal audit

- Static source review confirms the regime classifier is causal at each completed candle close: Wilder ADX/DI(14), ATR(14), and current ATR divided by the prior-20-ATR mean; high relative ATR threshold 1.03032. It resets on missing 4H intervals. The regime-matched candidate builder and actual schedule use aligned split, lookback, regime availability, full contiguous horizon and non-overlap eligibility; the DP sampler preserves exact count and chronological regime-label sequence.
- **Correction/qualification to the proposed inference:** a uniform DP draw from the hypothetical eligible schedule set does not establish that the observed Donchian event schedule is exchangeable with those draws. Actual timestamps are deterministically selected by price breakouts, not randomized. Unless conditional exchangeability under the no-incremental-edge null is justified, the result is a regime-sequence-matched random-timing benchmark with empirical tail frequency/percentile—not a confirmatory randomization-test p-value with guaranteed type-I error. The plus-one Monte Carlo formula handles finite simulation only; it does not fix an invalid schedule null. Reference: Phipson & Smyth-style Monte Carlo correction remains conditional on a valid test design; exchangeability assumptions are discussed in https://pmc.ncbi.nlm.nih.gov/articles/PMC4109830/ and https://doi.org/10.1080/01621459.2023.2199814.
- Exact regime-label sequence does not preserve absolute calendar placement, within-bucket regime intensity, local path dependence or macro/market epoch. Consider, as an unapproved sensitivity proposal, preserving actual event counts within predeclared calendar blocks as well as regime sequence and non-overlap; assess feasibility/support and sampler integrity before outcome inspection. Do not choose block size based on favourable results.
- ATR-invalid handling: if a price breakout is valid under the frozen Donchian/data-continuity rule, record it and consume its direction-specific armed state even if ATR, next-open reference or later outcome window is invalid; mark the measurement invalid/censored with reason. Otherwise a measurement failure can leave the detector armed and duplicate an unrearmed breakout. If continuity itself is broken by a missing interval or approved shortened-candle boundary, reset state and require fresh contiguous history; that is not a valid breakout event. Given lookback 20 versus ATR14 on the same segment, ATR-unavailable valid signals should normally be rare.
- No first-touch outcomes, random schedules, p-values, bootstrap intervals, scripts, workflows, data or Pine code were run/changed. Protocol and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch calendar-time-stratified null design

- Located the previously approved `joint-cross-market-block-random-benchmark-v1.md` protocol: fixed 28-day UTC epoch-aligned blocks; exact actual trade count per market/configuration/block; chronological regime-label sequence within each block; same-block/same-regime candidate timestamps; non-overlap, full horizon and gap rules; infeasible schedules are reported, never relaxed.
- That approval was specific to the shared-capital portfolio study. It is precedent, not blanket approval for first-touch inference.
- Proposed adaptation only: represent each event's matching key as `(block ID, regime label)` and preserve the chronological composite-key sequence. Enforce non-overlap globally across blocks per market × lookback × direction × horizon. Candidate thresholds use candidate-specific signal-time ATR and next-open reference. Full outcome horizons may cross a 28-day block boundary, but not split/data-continuity boundaries; block membership is assigned by signal timestamp.
- Main feasibility concern: 28 days is only 4 or 8 times the proposed 24/48-bar horizon. Sparse block/regime strata plus non-overlap may sharply reduce schedule support. Required diagnostics: per-block/regime actual count and candidate count, feasible schedule log-count, unique schedule count, duplicates, exact-actual frequency, mean/median displacement and infeasibility reasons. No post-outcome block merging or constraint relaxation.
- This tighter null controls broad calendar epoch better than global regime matching but sacrifices randomization freedom; it still does not preserve within-regime intensity/local path dependence or prove exchangeability of deterministic breakout events. Treat as a descriptive robustness benchmark unless a valid conditional-exchangeability argument is independently established.
- No schedule generation, feasibility counts, first-touch outcomes, scripts, workflows, data or Pine changes. Adaptation and first-touch protocol remain unapproved.


## 2026-12-27 — First-touch calendar-block scale and sensitivity audit

- Corrected the 28-day block arithmetic: 24 four-hour bars represent 4 days, so 28 days is 7× the 24-bar horizon; 48 bars represent 8 days, so 28 days is 3.5× the 48-bar horizon. The 48-bar case is tighter relative to block length. This supersedes the earlier “4/8 times” wording.
- The 28-day blocks come from the approved shared-capital portfolio protocol, not the first-touch study. Its approval is not transferable.
- Proposed sensitivity grid only: 14/28/56 UTC-day blocks. Relative to the 24-bar horizon (4 days), these are 3.5/7/14 horizon lengths; relative to the 48-bar horizon (8 days), they are 1.75/3.5/7. This is a predeclared design proposal, not an approved calculation. Do not choose block size based on observed target outcomes.
- Evaluate feasibility and schedule diversity independently for every block size. Do not merge blocks, relax regime matching, or select the null with the most favourable result after seeing outcomes. Do not average the different null distributions into one test.
- Maintain one non-overlap constraint across adjacent blocks. Block boundaries define signal-time strata, not data gaps; a candidate outcome window may cross a block boundary if it remains fully inside its split and a valid continuous data segment. Actual and random candidates must have identical ATR/reference/full-horizon eligibility.
- Calendar-time stratification controls broad epoch more tightly but still does not establish exchangeability between deterministic Donchian events and random eligible timestamps. Unless separately justified, report these as descriptive random-timing benchmarks, not confirmatory randomization p-values.
- Static arithmetic/design audit only. No schedules, feasibility counts, outcomes, intervals, p-values, scripts, workflows, data or Pine changes. First-touch protocol and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch matched-schedule feasibility invariant

- Static source comparison shows the existing regime-matched benchmark's accepted actual schedule is drawn from timestamps satisfying the candidate pool's core eligibility gates (split, valid lookback, regime label, full continuous horizon, and non-overlap). Candidate timestamps are not filtered to remove actual breakout times.
- Carry this invariant into any proposed first-touch calendar/regime-matched benchmark: apply identical ATR/reference, shortened-candle/data-continuity, split-containment, horizon and non-overlap gates to actual and candidate timestamps; retain actual signal timestamps in the candidate pool; and match the actual schedule's `(calendar block, regime label)` sequence. The accepted actual schedule must then be one member of the feasible schedule set.
- Consequently, zero feasible schedules means a construction/implementation mismatch (e.g. eligibility, block assignment, regime sequence or spacing differs), not an inherent lack of possible schedules. Do not relax constraints to hide it; diagnose and fix the mismatch before outcome analysis.
- The substantive feasibility issue is low support/diversity. One feasible schedule means only the actual schedule exists; very low unique-schedule counts or high exact-actual frequency mean the benchmark has insufficient randomization resolution. Report these as inconclusive.
- Excluding actual signal timestamps from the candidate pool would remove this invariant and define a different null. Do not do so without an explicit pre-outcome rationale and approval.
- Static source/logic audit only; no schedule generation, feasibility counts, outcomes, p-values, code, workflow, data or Pine changes. First-touch protocol remains unapproved.


## 2026-12-27 — Regime-matching timing audit: signal-candle contamination

- **Static source finding:** The Donchian signal is recorded at candle i using its completed close against the prior Donchian boundary. The regime classifier also uses candle i high/low/close to update TR, directional movement, Wilder ATR/DI/ADX and relative ATR. Both actual and random candidate builders then read regimes[i].
- **Interpretation:** The label is causal (no future data) but not strictly pre-signal. The event candle can affect the regime stratum used to choose comparison timestamps. Matching on that label, or finer signal-candle ADX/DI/ATR/range values, can condition on an event-affected variable and distort the incremental-trigger comparison.
- **Proposed future correction, not approved or implemented:** For an incremental-breakout benchmark conditioned on prior market context, assign candidate timestamp i the regime calculated at i-1, identically for actual and random candidates. A benchmark intentionally conditioned on completed breakout-candle properties would be a distinct post-event-conditional estimand and must be labelled separately.
- **Covariate guidance:** Pre-signal ADX and relative ATR may be useful diagnostics; pre-signal DI state may be a limited optional stratum but is correlated with the regime categories and can reduce support. Features ending at i-1 that closely proxy the Donchian setup (recent displacement/returns) risk overmatching. Current-candle return/range/TR/DI/ADX/ATR are not pre-signal controls for this question.
- **Status:** Static audit only. No schedule generation, outcome calculation, code/workflow/data/Pine modification, or protocol approval. Existing regime-matched outputs are not strictly pre-signal regime-conditioned evidence.


## 2026-12-27 — Scope extension: shared-capital block/regime benchmark

- Static review of scripts/run-shared-capital-portfolio-research.mjs confirms the same timing issue: calculateRegimes() uses candle i; actual schedules attach regimes at signalIndex; random candidates use labels[i].
- The approved 28-day UTC calendar-block matching remains present, but the regime stratum is event-candle-conditioned, not strictly pre-signal. Therefore the historical result remains a valid report of the exact tested design, but it is not evidence conditioned only on pre-signal market regime.
- Any future rerun using a lagged regime at i-1 requires a separately reviewed protocol and explicit user approval. Do not silently alter or rerun the approved experiment. Existing results are not recalculated; their interpretation is narrowed.


## 2026-12-27 — First-touch ATR timing and event-source audit

- Recursive tree inspection of main and the documentation branch found no dedicated first-touch/ATR-target script, event ledger or saved target-result artifact. The protocol is still a proposal; there is no reproducible first-touch experiment implementation in the repository.
- Static comparison of baseline event detection, actual schedule selection and random candidate eligibility confirms aligned core gates: split-contained signal, contiguous Donchian lookback, next-open entry, complete contiguous H-bar outcome window, positive parsed prices and same per-configuration non-overlap convention (next signal index >= previous signal index + H). Actual signal timestamps remain in the candidate pool; the accepted actual schedule should be feasible. Zero feasible schedules indicates a gate/sequence/spacing mismatch, not ordinary infeasibility.
- The existing regime label at i uses signal/candidate candle high/low in TR, DI, ATR and ADX. For a strictly pre-signal regime-conditioned benchmark, proposed label is regime[i-1] for both actual and random timestamps. Existing benchmark outputs remain event-candle-conditioned descriptions.
- Source check of scripts/run-trailing-exit-research.mjs confirms ATR(14) seed: skip the first row after a segment start/gap; seed from the next 14 true-range observations; then Wilder recurrence (previousATR*13 + currentTR)/14; reset on missing 4H interval. A 20-bar contiguous Donchian lookback means ATR should be initialized by the earliest eligible post-gap signal under the existing data rules.
- ATR timing distinction: ATR[i] is available at completed signal close and is operationally plausible, but its current-range component is affected by the breakout/candidate candle. ATR[i-1] is a pre-signal volatility scale and better isolates incremental breakout information. They define different estimands; do not blend them.
- **Recommendation, unapproved:** ATR[i-1] primary for incremental-trigger research; ATR[i] separately labelled as an operational projection sensitivity only if predeclared and included in multiplicity/reporting. Apply identical ATR timing to actual and random candidates. Do not choose after seeing outcomes.
- Static audit only. No first-touch script, data, event ledger, schedules, target outcomes, workflow or Pine code was created/run/changed. First-touch protocol, lagged regime, ATR timing and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch bootstrap precedent audit

- Static audit of `scripts/run-evidence-ablation.mjs` found that its 48-row-block bootstrap estimates a difference in trade-weighted mean net returns, not uncertainty for the first-touch ratio θ = Σy_t / Σn_t.
- Its implementation resamples the same split-relative row blocks for baseline and filtered trades, but drops replicates if either sample has zero trades. That conditioning is unsuitable as a direct precedent for sparse first-touch event contributions.
- The ablation bootstrap uses split-relative row offsets and does not explicitly segment the calendar series at missing/invalid timestamps. Individual trade windows are gap-filtered, but bootstrap blocks themselves are not explicitly gap-aware.
- First-touch inference therefore needs a calendar-indexed paired (y_t,n_t) series, preservation of valid zero-event slots, segment-aware non-circular block resampling, and a predeclared rule for zero-denominator replicates and short segments. The ratio must be recomputed in each replicate.
- Candidate block lengths must be selected/declared before outcome inspection and assessed against both event-count dependence and the influence series y_t - θ n_t. Existing 48-bar and 28-day methods are not automatically transferable.
- No first-touch bootstrap code or results were found. Audit was read-only; no method or block length approved.


### Literature qualification — Politis–White block-length selection

- Politis & White (2004), *Automatic Block-Length Selection for the Dependent Bootstrap*, formulate their selector in a stationary weakly dependent time-series framework and target dependent-bootstrap inference for a sample mean/long-run variance. The paper's assumptions and estimand do not automatically establish validity for this project's sparse, segmented first-touch ratio statistic.
- The selector may be examined as a diagnostic, but must not be treated as an automatic answer unless its assumptions are justified for the paired numerator/denominator contribution process and segment handling. Preserve a predeclared block-length sensitivity analysis.
- Source: https://public.econ.duke.edu/~ap172/Politis_White_2004.pdf


## 2026-12-27 — Sparse-event bootstrap and segment-boundary qualification

- Retain all valid calendar slots, including zero-event periods. Inspect both n_t and z_t = y_t - theta_hat*n_t. Report event count/rate, inter-event gaps, cluster sizes, event-bearing and zero-event block occupancy, and distinct event-bearing blocks at each candidate length.
- With rare events, ACFs of n_t and z_t may be dominated by zeros and supported by very few nonzero pairs. Undefined or unstable ACFs, or estimates driven by one/few clusters, mean dependence is not estimable with useful precision; they do not demonstrate independence. Do not choose a block length from a noisy ACF cutoff.
- Nominal block count overstates effective support when only a few blocks contain events. If most events occupy one/few blocks, a computable bootstrap interval is not necessarily reliable; report insufficient support rather than shortening blocks to create apparent replication.
- Ordinary MBB uses fixed contiguous blocks without end-to-start wrap and has edge under-sampling. Canonical stationary bootstrap uses geometrically distributed block lengths and circular continuation, with its standard theory framed for stationary weakly dependent observations. Random block lengths do not fix nonstationarity or data gaps.
- No resampling block may cross missing/invalid 4H intervals, excluded shortened candles, or split boundaries. Segment-aware MBB draws only wholly contained blocks. A geometric-block variant must truncate at segment ends and restart within a valid segment; this is a modified segmented procedure, not the canonical stationary bootstrap. Never wrap a segment's final timestamp to its first.
- Data-gap segmentation does not establish stationarity within a segment; market regime/volatility drift remains a separate limitation.
- **No method selected:** calendar-time segment-aware resampling remains the design family under consideration. MBB versus segmented geometric blocks, numerical lengths, segment weighting and zero-denominator handling remain undecided and require a predeclared protocol plus explicit approval before implementation/calculation.
- Read-only literature/source review only; no first-touch series, ACFs, occupancy diagnostics, bootstrap results, scripts, data, workflows or Pine code generated or changed.
- References: Politis & Romano (1994), The Stationary Bootstrap, https://doi.org/10.1080/01621459.1994.10476870; arch time-series bootstrap method notes, https://bashtage.github.io/arch/bootstrap/timeseries-bootstraps.html.


## 2026-12-27 — First-touch ratio inference: denominator degeneracy

- The first-touch estimand is a ratio of paired calendar-time totals, theta = sum(y_t)/sum(n_t). Ratio inference is not equivalent to an ordinary mean interval. NIST's paired ratio-of-means reference notes that Fieller intervals can be unbounded when denominator uncertainty includes zero.
- A calendar bootstrap replicate with sum(n_t)=0 has an undefined ratio. Silently discarding it conditions the bootstrap distribution on at least one event and may understate uncertainty. Do not use an arbitrary epsilon denominator or assign a fabricated value.
- Report zero-denominator replicate frequency as an information/support diagnostic, together with event-bearing block count and event-cluster concentration. Such replicates reveal that the resampling design sometimes generates pseudo-samples with no information about the per-event estimand.
- **Candidate for future review, not approved:** invert tests based on the estimating equation sum_t(y_t - theta_0*n_t)=0, using a valid studentized statistic and paired calendar-block resampling. This avoids a ratio calculation in every replicate, but all-zero-event replicates yield degenerate zero contributions and do not solve the sparse-information problem. Studentization, degeneracy handling, and calibration require dedicated derivation and validation.
- Classical Fieller theory is not directly transferable as an iid formula to a serially dependent segmented time series; retain its denominator-near-zero warning, not its assumptions.
- No method chosen among direct ratio bootstrap with explicit degeneracy reporting, estimating-equation inversion, or alternatives. No replicate deletion, epsilon denominator, event-only resampling, or forced bounded interval.
- Read-only literature audit; no calculations, event ledger, bootstrap, scripts, workflows, market data or Pine code generated or changed.
- Sources: NIST Dataplot ratio-of-means reference, https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/ratimean.htm; Politis & Romano (1994), https://doi.org/10.1080/01621459.1994.10476870.


## 2026-12-27 — Test inversion does not remove sparse-event degeneracy

- Reviewed test inversion for the primary first-touch ratio \(\theta=\sum y_t/\sum n_t\), using the estimating equation \(\sum_t(y_t-\theta_0 n_t)=0\).
- Test inversion can avoid forming a ratio in every bootstrap replicate, but an all-zero-event resample has \(n_t^*=y_t^*=0\) throughout and therefore a zero score series for every \(\theta_0\). Studentization can be undefined; dropping such replicates or conditioning on event-bearing samples changes the resampling distribution and needs explicit justification.
- A dependent-data long-run variance/studentization method for \(z_t(\theta_0)=y_t-\theta_0n_t\) is necessary but not sufficient: rare nonzero support and a small number of event-bearing clusters can make variance estimation and finite-sample calibration unreliable.
- Hounyo's dependent wild bootstrap result is for smooth functions of sample means under stated dependence conditions; it does not automatically validate a sparse ratio with denominator-near-zero resamples. Xue et al. document rare-event bootstrap pathologies in correlated longitudinal data, but their subject-level permutation design is not transferable. MacKinnon, Nielsen & Webb emphasize effective cluster support and influential clusters in finite-sample inference; their methods are not directly the required segmented time-series ratio method.
- The event-level conditional first-touch share is a distinct secondary estimand: it conditions away no-touch and ambiguous signals, so it cannot silently replace the primary per-signal ratio. Event dependence remains.
- **Decision:** no inference method is approved. Do not adopt test inversion, wild bootstrap, event-level resampling, or a conditional estimand without a derivation and simulation-based coverage/type-I-error validation across rare-event rates, clustering, calendar discontinuities and nonstationarity. Do not silently delete degenerate replicates, assign arbitrary statistics, or condition on nonzero-event samples.
- **Evidence required before implementation:** explicit null and studentization derivation; predeclared zero-score/zero-variance handling; valid segmented resampling or justified generative model; simulation calibration; and a predeclared insufficient-support/inconclusive rule.
- Read-only literature review only. No calculations, simulation, event ledger, confidence intervals, scripts, workflows, market data or Pine code generated or changed.
- References: Hounyo (2023), https://doi.org/10.1017/S0266466621000487; Xue et al. (2017), https://doi.org/10.1177/0962280215581112; MacKinnon, Nielsen & Webb (2021), https://www.econstor.eu/bitstream/10419/247198/1/qed-wp-1456.pdf.


## 2026-12-27 — Hierarchical multinomial models considered, not approved

- Considered a model-based alternative for the unchanged primary first-touch estimand. Preserve four outcome categories per eligible signal: favourable first, adverse first, same-candle ambiguous, and completed-horizon no-touch. The primary per-signal contrast remains \(P(F)-P(A)\); ambiguous/no-touch stay in the denominator and contribute zero.
- Candidate family: hierarchical multinomial or Dirichlet-multinomial counts by predeclared calendar segments/blocks. This can accommodate overdispersion/within-cluster association in categorical outcomes. It does not automatically account for serial dependence between adjacent blocks. Beta-binomial is a simpler binary analogue but collapsing categories would lose useful primary diagnostics.
- Literature supports Dirichlet-multinomial models for overdispersed clustered categorical data (Morris et al. 2020; de Feitas et al. 2023), and rare-event hierarchical models can perform well in some simulated settings; performance degrades under high heterogeneity (Yao et al. 2025). These are adjacent domains, not direct validation for market event sequences.
- Bayesian partial pooling may stabilize sparse group estimates but shrinks toward a shared mean and can become prior-sensitive with few groups. Any model must show asset/configuration-specific results and prior sensitivity; do not pool BTC/ETH/BNB/SOL, lookbacks, directions or horizons by default.
- The estimand is per eligible signal, not per block. Unequal block sizes mean unweighted averaging of block-specific probabilities changes the estimand. Standardize posterior probabilities to the eligible-signal distribution or derive the correct event-weighted marginal target.
- Hawkes models target self-exciting event-arrival intensity, not the four-category outcome contrast. They are not the primary candidate for estimating theta.
- **Decision:** no model approved. Any model-based intervals remain conditional on likelihood, dependence, heterogeneity and prior assumptions. Required next evidence: predeclared grouping, event-weighted estimand derivation, serial-dependence treatment, prior sensitivity, posterior predictive diagnostics and simulation-based calibration/coverage under sparse clustered data, zero-event groups, gaps and cross-market heterogeneity. Permit an inconclusive result.
- No first-touch model fit, simulations, outcome calculations, data/script/workflow/Pine changes. Literature/source review only.
- References: Morris et al. (2020), https://doi.org/10.1016/j.jmva.2020.104651; de Feitas et al. (2023), https://doi.org/10.28951/bjb.v40i4.647; Yao et al. (2025), https://doi.org/10.1186/s12874-025-02664-5; Stan partial-pooling case study, https://mc-stan.org/learn-stan/case-studies/pool-binary-trials.html.


## 2026-12-27 — Hierarchical multinomial follow-up: independent groups and time dependence

- A standard Dirichlet-multinomial represents overdispersion by drawing each group's latent category-probability vector independently from a shared Dirichlet distribution. It can model within-group association/heterogeneity, but does not automatically model serial dependence between adjacent chronological groups.
- The actual number of independent time groups and event-bearing groups per asset/configuration has not yet been counted. Raw signal count must not be substituted for independent temporal support. No generic minimum-cluster threshold is adopted.
- Few-group multilevel models can have between-group variance/pooling strength dominated by priors; with two or three groups, one tutorial describes the group-scale parameter as essentially prior-determined. This is a caution rather than a universal threshold. Few-cluster simulation literature also finds Bayesian prior choice can materially affect performance.
- Dynamic multinomial-logit/state-space models can represent evolving categorical probabilities, but add latent states and temporal parameters. They are not a default fix: with sparse categories and few independent groups, persistence/innovation parameters may be weakly identified and prior-sensitive. They require chronological holdout validation and calibration.
- Keep BTC, ETH, BNB and SOL plus directions/lookbacks/horizons visible separately. Partial pooling is secondary sensitivity analysis only; never let it hide market/configuration heterogeneity. Preserve the event-weighted estimand theta=P(F)-P(A), not an unweighted average of group probabilities.
- Future prior predictive checks must assess plausible four-category base rates, rare categories, between-group dispersion and theta. Posterior predictive checks must assess category totals, per-group counts, zero-category groups, event-bearing group concentration, chronological runs/clustering, between-group dispersion and asset/configuration heterogeneity. A fit reproducing totals but missing temporal clustering is inadequate for uncertainty estimation.
- Distinguish calendar groups with eligible signals but no favourable outcome from groups with no eligible signals; the latter contain no category-outcome information.
- **Decision unchanged:** no DM, hierarchical multinomial, autoregressive latent-logit or other model approved. First count independent/event-bearing groups and inspect dependence. If support is weak, report descriptive estimates and unresolved inferential uncertainty rather than fitting a model whose variance/pooling is prior-determined.
- Literature/source review only. No counts, ACFs, models, simulations, calibration, data, scripts, workflows or Pine changes.
- References: PyMC DM example https://www.pymc.io/projects/examples/en/stable/mixture_models/dirichlet_mixture_of_multinomials.html; Cargnoni et al. (1997) https://doi.org/10.1080/01621459.1997.10474015; Moysiadis & Fokianos (2014) https://doi.org/10.1016/j.jmva.2014.07.004; few-groups tutorial https://donnie98.quarto.pub/bayesian-statistics-and-inference/chapters/models/hierarchical-and-multilevel-models.html; McNeish & Stapleton (2016) https://doi.org/10.1080/00273171.2016.1167008.


## 2026-12-27 — Calendar-group support and block-length qualification

- Few-cluster literature does not provide a universal minimum group count that can be used as a first-touch pass/fail rule. Reliability depends on balance, influential groups and inferential design; regression-specific 20/30/50 heuristics are not transferable as a blanket threshold.
- Any future support audit should report group-size distribution, number of event-bearing groups, groups with no eligible events, largest-group event share and concentration/influence diagnostics. Raw group count alone can overstate evidence.
- Block length trades dependence preservation against the number/diversity of available blocks. Too-short blocks break serial dependence; too-long blocks leave too few distinct blocks and overly similar resamples. Automatic selectors are target- and assumption-dependent; mean-oriented stationary-series selectors are not validated for the sparse paired first-touch ratio.
- Fixed UTC bins do not prove independence: adjacent bins may remain dependent and a market episode may cross an arbitrary bin boundary. Grouping and sensitivity choices must be declared without looking at outcomes.
- The approved 28-day UTC blocks belong to the shared-capital conditional-randomization protocol only. They are not automatically valid hierarchical groups or first-touch bootstrap blocks.
- No minimum group count or block length selected. No counts, block diagnostics, inference or simulations run.
- References: Cameron & Miller (2015), https://doi.org/10.3368/jhr.50.2.317; MacKinnon, Nielsen & Webb (2021), https://www.econstor.eu/bitstream/10419/247198/1/qed-wp-1456.pdf; Hall, Horowitz & Jing (1995), https://doi.org/10.1111/j.1467-937X.1995.tb00063.x; Politis & White (2004), https://public.econ.duke.edu/~ap172/Politis_White_2004.pdf.


## 2026-12-27 — Cross-market dependence and pooled inference

- BTC, ETH, BNB and SOL may share market-wide shocks. Treating their outcomes in the same time period as independent observations can overstate pooled effective sample size. Dependence exists both within each asset over time and across assets at common times.
- Finance-panel literature identifies these as separate dependence dimensions and discusses two-way clustering / joint dependence approaches. Such methods rely on adequate cluster support in both dimensions; the smaller dimension is limiting in the usual asymptotic framework.
- With only four assets, treating the asset dimension as four independent clusters is not a credible default for conventional multiway cluster-robust inference. Do not call the four assets four independent confirmations.
- Preserve asset-specific outcome counts and event-weighted theta. Any pooled estimand needs an explicit weighting target and a dependence-aware model; pooling must not hide asset heterogeneity.
- Shared time effects/factor structures are possible research directions only, not approved models. They require adequate time support, predeclared structure, prior sensitivity, and chronological predictive/calibration checks.
- No pooled model or pooled estimand approved. No calculations, data changes, model fits, simulations, scripts, workflows or Pine changes.
- References: Thompson (2011), https://doi.org/10.1016/j.jfineco.2010.08.016; finance-panel inference review, https://onlinelibrary.wiley.com/doi/10.1111/1475-679X.12219; Cameron & Miller (2011), https://www.econstor.eu/bitstream/10419/58373/1/635883198.pdf; Menzel (2021), https://doi.org/10.3982/ECTA15383.


## 2026-12-27 — Joint time-vector resampling considered for cross-market dependence

- Considered whether synchronized time-block resampling could preserve cross-asset dependence without treating BTC, ETH, BNB and SOL as four independent clusters.
- Candidate concept: represent each timestamp as a vector of already-defined asset/configuration contributions and resample contiguous timestamp blocks jointly, using the same sampled dates for all components. This can preserve observed contemporaneous alignment and within-block serial dependence, subject to valid common segments and assumptions.
- Important qualification: time-vector resampling is not universally valid for every panel estimator. De Vos & Stauskas (2024) show that a time-only vector bootstrap can fail for common-correlated-effects factor-regression inference because it does not reproduce uncertainty from estimating latent factors. This does not directly establish failure for a bootstrap of fixed first-touch contribution vectors, but means the target and estimator must be specified before transferring any bootstrap result.
- ECB Working Paper 3314 (Hipp, November 2026) provides a recent example of drawing entire multivariate residual vectors to preserve empirical cross-series dependence in scenario generation. It is not a validated interval method for the project's sparse first-touch ratio.
- Dataset constraints matter: BTC has missing 4H intervals, and the four files share shortened-candle timestamps. A joint design must not bridge missing/invalid rows, shortened intervals or split boundaries; restricting to jointly valid periods could also change the pooled population. Per-asset descriptive estimates must remain separate.
- **Decision:** no joint vector bootstrap, pooled target or cross-market model approved. Any future design must predefine its target, common-time eligibility, segmentation, block-length sensitivity, zero-denominator handling and simulation calibration. It must preserve event-weighted theta and avoid counting the four assets as four independent replications.
- Literature review only. No contribution vectors, event counts, bootstrap, simulations, data, scripts, workflows or Pine changes.
- References: Karabiyik, Palm & Urbain (2019), https://doi.org/10.1146/annurev-economics-063016-104338; De Vos & Stauskas (2024), https://doi.org/10.1016/j.jeconom.2023.105648; Hipp (2026), ECB Working Paper 3314, https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp3314~d53b357635.en.pdf.


## 2026-12-27 — Sparse temporal support: descriptive-only fallback

- Reviewed Clarke & Tapia-Schythe (2022), *Implementing the panel event study*. Their applied panel-regression discussion explains why cluster-robust inference can be unreliable with few independent clusters, why very few clusters containing actual events make inference harder, and why cluster-size imbalance matters. Their roughly 42/50-cluster rules are setting-specific guidance, not a universal threshold for this first-touch ratio; do not transplant them as a pass/fail rule.
- Raw eligible-signal count is not sufficient support evidence. For each asset/configuration and predeclared calendar grouping, a future support audit should distinguish total observed groups, groups with eligible signals, event-bearing groups, eligible-signal counts by group and largest-group share. Concentration of many signals in a few episodes limits temporal replication.
- Keep two zero categories distinct: (a) valid groups with no eligible signal, which contribute no first-touch category outcome; and (b) groups with eligible signals but zero favourable-first outcomes, which remain in the per-signal denominator. Do not confuse zero exposure with zero success.
- **Descriptive-only fallback (reporting recommendation, not an inference method):** if event-bearing temporal support is too sparse/concentrated to justify calibrated uncertainty, report the four outcome counts (favourable-first, adverse-first, same-candle ambiguous, completed-horizon no-touch), total eligible signals, descriptive theta = (F-A)/N, chronological group counts, event-bearing-group count, largest-group share, and exclusions/censoring by reason. Keep asset/configuration results separate. Label theta as a historical sample statistic, not a calibrated probability or confidence score; mark predictive-edge inference inconclusive.
- Grouping is a concentration diagnostic, not proof that adjacent groups are independent. Select grouping before inspecting outcomes. No universal minimum event-bearing-group count is adopted, and this fallback does not approve a CI/model method.
- **Decision:** prefer transparent descriptive reporting over a forced bootstrap, cluster-robust interval, or hierarchical model when support is inadequate. Preserve all four outcome categories and the unchanged per-eligible-signal estimand. Do not drop zero-event exposure periods from exposure summaries or add them to the per-signal denominator.
- Read-only literature review only. No event counts, calendar grouping, ACFs, models, bootstrap, simulations, data, scripts, workflows or Pine changes.
- Reference: Clarke & Tapia-Schythe (2022), https://doi.org/10.1177/1536867X211063144.


## 2026-12-27 — Signal clustering and first-touch window boundary audit

- Reviewed Nolde & Zhou (2021), *Extreme Value Analysis for Financial Risk Management*. Extremal-index and runs/block declustering methods concern clustering of threshold exceedances in stationary serially dependent extreme-value processes. The authors also note that separating serial clustering from changes in the underlying distribution is difficult. This is useful background, not direct validation for Donchian signal events or the first-touch four-category ratio.
- Reviewed Ferro & Segers (2003), *Inference for Clusters of Extreme Values*. Declustering-scheme choice can materially affect cluster characteristics; their automatic method is justified for a particular extreme-value exceedance setting, not as a universal signal-clustering solution.
- **Disposition:** retain every valid event in the primary per-eligible-signal estimand. Do not collapse signals into one event per episode; that changes the estimand. Use episode grouping only as a dependence/concentration diagnostic unless a distinct episode-level target is proposed and approved.
- Separate signal timestamps, outcome-window candles and broader market episodes. Disjoint outcome windows do not imply independent outcomes.
- **Boundary clarification:** signal at i; next-open entry at i+1; H outcome candles are i+1 through i+H inclusive. If the next signal is at j=i+H, its signal candle is also the final candle in the prior event's outcome window. The two entry-to-horizon outcome candle sets are still disjoint because the later entry begins at j+1; however, the combined signal-plus-outcome information windows overlap. Requiring j>=i+H+1 would avoid that overlap but changes schedule support and event counts. No dedicated first-touch script exists, so this is a proposed-protocol boundary issue, not an implementation bug. No rule changed or approved.
- Future read-only design diagnostics, if authorized: raw signal gap distribution; outcome-window spacing; signal/outcome information-window overlap; episode-size concentration under predeclared gap definitions; chronological stability. Any gap sensitivity grid must be declared before viewing outcome labels. No arbitrary gap selected and no independence claim made.
- The existing trailing-exit simulator's realised-exit-index scheduler is not evidence that the first-touch event sampler's eligibility rules are correct.
- **Research guardrail:** no first-touch outcome counts, episode assignments, ATR calculations, ACFs, bootstrap, model fits, simulations, data, scripts, workflows or Pine changes were performed. Literature/source review and documentation only.
- References: Nolde & Zhou (2021), https://doi.org/10.1146/annurev-statistics-042720-015705; Ferro & Segers (2003), https://doi.org/10.1111/1467-9868.00401.


## 2026-12-27 — Separate event-arrival clustering from outcome-mark dependence

- Reviewed Cebrián & Asín (2021), *Analyzing Dependence between Point Processes in Time Using IndTestPP*. Their framework distinguishes event occurrence times/counts, time-varying marginal intensities and dependence remaining after conditioning on those intensities; it also describes common-shock, shifted-event and dependent-mark mechanisms. This supports a two-process diagnostic architecture for our research, not a ready-made estimator for first-touch theta.
- **Signal-arrival process:** represent each asset/direction/configuration's events as 4H binary indicators or timestamps. Candidate descriptive diagnostics are inter-arrival times, run lengths, event counts across predeclared interval widths, variance-to-mean count ratios and event-indicator ACF at predeclared lags. Use valid contiguous segments. Donchian re-arm logic can mechanically inhibit short-gap repeats, so observed spacing is partly detector-induced and cannot alone prove low market dependence.
- Changing marginal event intensity can create apparent clustering without self-excitation. Any conditional-intensity adjustment must use pre-signal covariates and chronological validation. Hawkes/self-exciting models are not a default; finance applications to multivariate extreme threshold events do not automatically transfer to this signal-generation process.
- **Outcome marks:** retain all eligible signal categories and paired primary contributions (y_t,n_t). For first-touch, y is +1 favourable-first, -1 adverse-first, 0 ambiguous/no-touch; n=1 for each valid eligible signal. The calendar-time influence/score series is z_t(theta)=y_t-theta*n_t, with zero-event timestamps preserved within valid segments. Signal-arrival clustering and mark/outcome dependence are distinct; inspect both.
- Cross-lag mark indicators and signed contributions can describe outcome runs, but inference on theta concerns the paired ratio score/influence series, not only timestamp ACF. Any plug-in theta for exploratory diagnostics must be labelled; no outcome-selected lag, group size or model.
- Davis, Mikosch & Cribben (2012) describe the extremogram as an ACF analogue for extremal dependence in strictly stationary series and note the large-sample/threshold conditions. It is not a direct replacement for diagnostics of rule-generated Donchian events. Müller (2014) documents small-sample weakness of standard HAC inference under pronounced autocorrelation; generic HAC standard errors are not a solution to sparse-event uncertainty.
- Cross-market diagnostics should align timestamps and compare simultaneous signal arrivals and outcome contributions, while preserving per-asset results. Four assets are not four independent market clusters.
- **Candidate diagnostic order (not yet run or approved as an inferential method):** arrival counts/gaps/ACF; outcome-mark concentration/runs; paired score dependence; cross-asset synchrony; conditional-intensity/dependence models only if support justifies them. No metric alone certifies independence.
- No event counts, inter-arrival calculations, ACFs, mark diagnostics, conditional-intensity fits, Hawkes models, bootstrap, simulations, data, scripts, workflows or Pine changes were performed. Literature/source review and documentation only.
- References: Cebrián & Asín (2021), https://journal.r-project.org/articles/RJ-2021-049/; Grothe et al. (2014), https://doi.org/10.1016/j.jeconom.2014.03.011; Davis et al. (2012), https://doi.org/10.1016/j.jeconom.2012.04.003; Müller (2014), https://doi.org/10.1080/07350015.2014.931238.


## 2026-12-27 — Detector-state conditioning and discrete-time event model

- Signals are emitted on completed 4H candle closes. The natural initial representation is therefore a discrete-time event indicator/conditional hazard over candle intervals, rather than treating candle-close events as exact continuous-time arrivals.
- A discrete-time event probability must use the true detector risk set: only candles where the detector is armed and eligible to emit. Counting disarmed/cooldown/re-arm candles as ordinary non-events would distort the event-rate denominator. Reconstruct the actual state machine from source before any such analysis; do not assume its precise rules.
- Re-arm logic mechanically affects observed event gaps. Separate detector-state eligibility from market-driven clustering. Candidate state diagnostics: armed/disarmed time, transitions/re-arm delay, signal frequency conditional on eligibility, and signal gaps overall and conditional on state. These are not outcome-mark dependence diagnostics.
- Treat UP and DOWN as distinct event types, or a mutually exclusive categorical candle outcome only if source confirms exclusivity. Preserve simultaneous outcomes if possible; do not force them into a single class.
- The continuous-time time-rescaling theorem requires a justified fitted continuous-time conditional intensity and integrated-intensity transform. It is not a mechanical goodness-of-fit test for fixed 4H candle-close events. Point-process theory remains useful conceptually, but a discrete-time hazard is the natural candidate representation here.
- A candidate discrete-time conditional hazard/logistic model would need pre-signal covariates, detector-state risk set, chronological splits, calibration/residual diagnostics, adequate support and simple baseline comparisons. Separate time-varying background signal propensity from incremental dependence on prior events; a self-excitation coefficient is not causal contagion.
- Keep signal-generation hazard and first-touch outcome-mark distribution distinct: eligible candle intervals form the former's risk set; valid emitted signals form the latter's per-event denominator.
- Reference: Torkar & Mladenic (2021), *Characterizing financial markets from the event driven perspective*, https://doi.org/10.1007/s41109-021-00417-z; time-rescaling theorem overview, https://doi.org/10.1007/s10827-018-0698-4.
- No detector-state reconstruction, event counts, risk-set calculations, conditional hazard fits, time-rescaling, mark diagnostics, bootstrap, simulations, data, scripts, workflows or Pine changes. Literature/method review and documentation only.


## 2026-12-27 — Read-only audit of Donchian detector state machine

- Source audit: scripts/run-baseline-spot-breakout-simulator.mjs on main, detectSignals (blob SHA d7d9950e3087cb84daf185a3caf2465c2425bdae); scripts/run-trailing-exit-research.mjs, detect (blob SHA 95f8d9210401cf40d960b0ca89edf075ff978f8b); and scripts/run-random-entry-benchmark.mjs signal generation.
- Normal state: independent UP and DOWN armed flags begin true. Boundaries use the preceding N candles and exclude the current candle. UP re-arms when close <= current upper boundary; otherwise, if armed, emits UP and disarms. DOWN re-arms when close >= current lower boundary; otherwise, if armed, emits DOWN and disarms. There is no fixed cooldown.
- With valid OHLC and upper >= lower, strict UP close > upper and DOWN close < lower cannot both occur on one candle. A candle can emit one direction while re-arming the other. Future state reconstruction must preserve directional states independently.
- Gap/continuity: if previous timestamp is not exactly 4H earlier, or full N-bar lookback is not contiguous, baseline resets both directions to armed and skips that candle. Trailing detector resets its direction and skips when lookback is noncontiguous. After a gap, once a full contiguous lookback returns, the first eligible close can signal if it crosses that evaluation's current prior-channel boundary. With valid OHLC geometry this is necessarily a close-to-close cross because the preceding candle is included in the channel. What may be absent is a separately processed post-gap in-channel detector evaluation before the first emission; record this initialization separately.
- Detector functions contain no fixed cooldown or trade-exit busy filter. Later trade builders impose busy/busyUntilSignalIndex restrictions to prevent overlapping positions. Those execution filters must not be confused with raw detector event generation.
- Signals are detected across the full row series before split filtering. State is not reset at train/validation/recent boundaries; earlier history can determine armed state in later splits. This is causal for a continuously running detector but must be preserved or explicitly changed in any future reproduction.
- Baseline CSV parser silently skips rows with too few fields or invalid timestamp/OHLCV and sorts retained rows. A dropped timestamped row usually appears as a timestamp gap, but there is no row-level invalid-input ledger. This is a data-audit limitation.
- Future event-arrival risk set must reconstruct detector state candle by candle per direction and identify warm-up, armed/disarmed, gap-reset, lookback-rebuild and post-gap reinitialization intervals. Do not use all candles as the eligible denominator. Observed signal gaps are mechanically affected by both re-arm inhibition and post-gap reinitialization, so they do not directly measure exogenous market clustering or independence.
- No detector was executed; no event counts, state/risk-set reconstruction, inter-arrival statistics, ACFs, models, bootstrap, simulations, data, scripts, workflows or Pine code were changed. This was a read-only source audit.


## 2026-12-27 — Raw detector events are not the first-touch eligible sample

- Read-only cross-check of baseline breakout, trailing-exit and random-entry scripts confirms three distinct populations: raw detector events, events accepted by portfolio/trade schedulers, and the future first-touch measurement sample. Existing busy/position-overlap filters are trade execution rules, not raw detector eligibility and must not be copied into the primary per-signal first-touch denominator.
- Repository tree still contains no dedicated first-touch script, event ledger or saved first-touch result. The following is a protocol clarification, not a description of an implemented first-touch pipeline.
- Preserve staged audit records: raw event at completed signal candle i; detector state/direction/lookback/normal re-arm versus gap-reset metadata; split membership; next-open entry validity at i+1; reference availability (ATR timing unresolved); complete valid H-candle outcome path; and eventual four-category outcome. Store stage pass/fail and specific exclusion/censoring reason.
- A raw detector event may fail measurement eligibility because entry candle is missing/invalid, full horizon incomplete, invalid OHLC or 4H gap occurs inside the path, or horizon crosses split boundary. Retain it in raw ledger; do not silently erase it.
- Proposed split gate: signal in target split, entry at next candle open, and all H outcome candles remain inside same split and continuous. A signal near split end is retained as raw event but censored/excluded from that split's outcome denominator, not moved into the next split. Existing 48-bar purge/eligibility in other simulators is study-specific and not automatically the first-touch rule.
- Require valid positive OHLC and exact 4H continuity throughout measurement path. Existing parsers silently discard malformed rows, so a future first-touch implementation must preserve raw row/timestamp exclusion reasons; invalid rows form boundaries and must not be bridged or converted to ordinary zero-event candles.
- A breakout satisfying detector conditions should consume/update its directional armed state even if later outcome measurement is unavailable. Otherwise the same sustained outside-channel condition could be emitted repeatedly merely because the earlier event lacked an outcome window. This is a protocol recommendation, not an implemented code change. Genuine continuity break resets state per current detector rules.
- Do not reduce the raw event ledger to accepted trade schedules, and do not apply realized-exit busy filters or portfolio non-overlap to the primary per-signal first-touch sample. Any event-window overlap restriction is a separate predeclared design decision; preserve raw events and assess estimand/support impact.
- ATR/reference availability is a separate measurement gate. ATR[i-1] versus ATR[i] remains unresolved and requires approval before calculations.
- No detector or data was executed/read, no event rows/counts or first-touch outcomes generated, and no scripts, datasets, workflows or Pine changed. This was a read-only source/protocol audit.


## 2026-12-27 — First-touch boundary: outcome-window overlap versus signal-window reuse

- Re-audited scripts/run-regime-matched-random-benchmark.mjs on main (blob SHA dcf0e37d3367df236977f43b23f0237782b20b38). Actual scheduler accepts next signal at index >= prior signal index + H; randomized candidate DP uses the same lower-bound rule. This is the existing benchmark's exact non-overlap convention.
- For signal i, next-open entry i+1 and H outcome candles i+1 through i+H inclusive, the earliest next signal j=i+H occurs on the final candle of the previous event's outcome path. The next outcome path begins at j+1. Thus outcome paths are disjoint, but the next signal's selection candle is reused as the previous event's final outcome candle.
- Distinguish j>=i+H (disjoint entry-to-horizon outcomes) from j>=i+H+1 (disjoint combined signal-plus-outcome windows). Neither guarantees independence because broader market conditions can persist.
- Keeping j=i+H preserves the current one-outcome-path-at-a-time convention and more valid signal opportunities, but admits a next signal selected on the prior outcome's final candle. H+1 removes that direct boundary reuse but changes event count, schedule support and target sample. It is not automatically more valid for per-signal forecast quality.
- Future first-touch actual and random schedules must use identical boundary rules; rerun feasibility and unique-schedule diagnostics if rule changes. Existing regime-matched results remain under their original j>=i+H convention and must not be retroactively relabelled.
- Recommendation only, not approved: retain j>=i+H as primary if estimand is per-signal forecast quality with disjoint outcome paths; if approved, report j>=i+H+1 as a separately predeclared sensitivity. Report retention, schedule support and count of exact-boundary subsequent signals for both; do not select based on apparent edge.
- Candlestick protocol's 48-bar declustering/minimum spacing is feature-specific and not a basis for imposing 48-bar or H+1 spacing on first-touch.
- No first-touch events, counts, paths, schedule feasibility, randomization or calculations were generated. Read-only audit only; no code, data, workflows or Pine changes.


## 2026-12-27 — Full source-path audit: detector state and random-timing null

- Read-only audit covered baseline spot breakout, regime-matched random benchmark, random-entry benchmark, trailing-exit research, shared-capital portfolio research and analytical specification on main. Source blob SHAs: baseline `d7d9950e3087cb84daf185a3caf2465c2425bdae`; regime-matched `dcf0e37d3367df236977f43b23f0237782b20b38`; trailing `95f8d9210401cf40d960b0ca89edf075ff978f8b`; shared-capital `483c046df1b57f08d438d985a48806308f0aaf92`; analytical specification `582d98e5bb8abfecfb3cd5ce54630157b98be316`.
- Detector state is stateful and direction-specific: UP re-arms when close returns to/below the rolling prior-N-bar upper boundary; DOWN re-arms when close returns to/above the rolling prior-N-bar lower boundary. An armed outside-channel close emits one event and disarms that direction. This is not a fixed cooldown.
- Missing 4H continuity or incomplete N-bar lookback resets the relevant armed state and skips that candle. After contiguous lookback rebuilds, the first eligible close can emit only if it crosses that evaluation's current prior-channel boundary. Under valid OHLC geometry this is a close-to-close crossing, because the preceding candle is included in the channel. The source does not require a separately processed post-gap in-channel evaluation first; record this initialization separately.
- Detectors are run across full chronological history before split filtering, so pre-split detector state can affect later split signals. Random candidates are split-contained but can use a contiguous pre-split lookback. Preserve this continuous-running convention unless a separately justified protocol changes it.
- Actual schedules are detector-generated; random benchmark schedules are drawn from all structurally eligible candle timestamps, not only detector signals and not from a simulated detector armed-state process. This is intentional for a random-timing null: whether detector-selected timestamps outperform alternative eligible timestamps. It does not test a randomized Donchian detector or preserve detector-state risk-set eligibility. Name and interpret it accordingly.
- Regime-matched actualStarts and candidatesFor share split, N-bar lookback continuity, signal-plus-H path continuity and signal-candle regime availability gates. The candidate pool includes actual accepted timestamps. Actual and random schedule spacing both use j>=i+H. Therefore, with all gates/labels identical, the actual ordered schedule is itself feasible for the DP model; no-feasible-schedule indicates an eligibility/implementation mismatch. Future ATR/reference gates must be applied symmetrically.
- Regime label is regimes[i], formed from completed signal candle i OHLC-derived ATR/DI/ADX. It is causal at signal close but not strictly pre-signal. This preserves symmetry between actual and random candidate timestamps, while making the null conditional on event-candle regime. Pre-signal regimes[i-1] would define a different study and remains unapproved.
- Shared-capital benchmark additionally matches per-asset 28-day UTC block and regime sequence. This is specific precedent for that portfolio experiment, not automatic first-touch methodology. It randomizes assets independently within their matched blocks and does not preserve exact cross-asset synchrony.
- Trailing-exit candidate pool has a separate ATR-at-signal and 48-bar continuity gate; its realised-exit busy scheduler is not a first-touch event sampler.
- First-touch should maintain raw detector-event/state ledger, measurement-eligible event population, and any accepted non-overlapping schedule as distinct layers. Failed measurement events remain in raw ledger and do not undo detector state. Portfolio busy filters are not raw detector eligibility.
- At j=i+H, outcome paths are disjoint but next signal candle is prior outcome's final candle. j>=i+H+1 makes combined signal-plus-outcome windows disjoint but changes event count/support. Both actual and random schedules must use same rule. Existing benchmark remains at j>=i+H.
- Parser silently drops malformed rows before sorting; future first-touch implementation must retain invalid-row boundaries and exclusion reasons.
- No data, detector, schedule, event count, feasibility count, first-touch outcome, bootstrap, simulation, script, workflow or Pine execution/change. Read-only source audit and documentation only.


## 2026-12-27 — Regime-matched random schedule diversity diagnostics gap

- Static review confirms the regime-matched benchmark DP stores log counts of feasible schedules and uses a take/skip probability ratio consistent with uniform draws over the modelled schedule set.
- But its sampler returns only random schedule outcome values. It does not emit total feasible-schedule count/log count, unique schedules, duplicate rate, exact-actual schedule frequency, timestamp displacement, or per-stratum candidate support.
- Thus 5,000 draws do not establish adequate randomization diversity. This is a reporting/validation gap, not proof of sampler bias or invalidity of prior historical outputs.
- Shared-capital benchmark does report log feasible schedules and candidate counts by asset plus unique/duplicate joint schedules, exact-actual frequency and mean displacement; do not assume those diagnostics exist in the separate regime-matched benchmark.
- Future first-touch schedule comparison must predeclare and report candidate support, actual count/target labels, feasible schedule count, unique/duplicate draws, exact-actual frequency, displacement distribution, infeasibility reasons and stratum support. Low support means inconclusive; do not relax constraints. Monte Carlo replication count and schedule-space diversity are separate diagnostics.
- No code, data, schedule generation, calculations, workflow or Pine changes. Read-only source audit and documentation only.


## 2026-12-27 — First-touch OHLC ingestion requirements

- Compared parser contracts across baseline, regime-matched/random-entry, trailing-exit and shared-capital scripts. Baseline explicitly checks minimum CSV field count; other parsers read required fields without the same explicit row-width check. Parsers silently discard rows failing timestamp/numeric/positive-OHLCV gates, then sort retained rows.
- Inspected parsers do not consistently validate OHLC geometry (high/low enclosing open/close), duplicate timestamps, or retain raw row identifiers and exclusion reasons. A dropped timestamped row usually manifests later as a 4H gap but loses its source-level reason; a positive but inconsistent OHLC row may survive and corrupt first-touch high/low path classification.
- Separate candle-verification script compares selected correction dates/special timestamps against official archives using timestamp-keyed Maps; it is not a complete invalid-row ledger for all future first-touch input candles. No validator was executed.
- Future first-touch ingestion must retain raw row number/timestamp, parse and duplicate status, numeric validity, OHLC geometry validity, relevant volume validity, and explicit exclusion reason. Invalid rows create continuity boundaries; never silently bridge them or classify them as ordinary no-event candles.
- Read-only parser/source audit only. No CSV data, validation, calculations, code, workflow or Pine changes.


## 2026-12-27 — First-touch eligibility correction: per-signal estimand versus non-overlapping schedules

- **Correction to the earlier recommendation:** the primary first-touch estimand was defined as a per-eligible-signal quantity, with every fully measured valid detector signal in the denominator. The existing regime-matched benchmark does not preserve that population. In `actualStarts()`, it skips signals while `i < busy` and sets `busy = i + horizon`; the DP sampler likewise requires the next selected timestamp to be at least the prior timestamp plus `horizon`. This is a one-position-at-a-time schedule subset. Applying `j >= i+H` to the primary first-touch ledger would remove otherwise valid signals and change the estimand. Do not apply horizon spacing to primary per-signal eligibility.
- Keep schedule-level and per-signal analyses separate. A separately labelled non-overlapping schedule benchmark may use `j >= i+H` (disjoint entry-to-horizon outcome candles, but the later signal candle is the previous event's final outcome candle) or `j >= i+H+1` (disjoint combined signal-plus-outcome windows). Either restriction changes the sampled event population and must be reported as a secondary schedule-level analysis, never substituted for the all-valid-signal result. Neither spacing rule proves independence.
- If all valid detector signals are retained, their H-candle outcome paths may overlap. This is not by itself a reason to delete signals from the per-signal estimand; it is a dependence problem for uncertainty and randomization. The inference method remains unresolved and unapproved. Any per-signal random-timing null must be separately designed to retain the actual event count and predeclared label/stratum sequence without silently adding horizon spacing. It must report candidate support, feasible schedule-space size, unique/duplicate draws, exact-actual schedule frequency and timestamp displacement. The existing horizon-spaced DP cannot be reused unchanged.
- ATR source audit: `scripts/run-trailing-exit-research.mjs` (`95f8d9210401cf40d960b0ca89edf075ff978f8b`) computes Wilder ATR(14) from 14 TR observations after continuity reset, then recursively updates `(13*previousATR + currentTR)/14`. Its trailing-stop initial reference uses `ATR[signalIndex]`, including the signal candle's range. This is an existing rejected-exit experiment, not first-touch approval.
- ATR timing proposal only: `ATR[i-1]` is the cleaner primary candidate for incremental signal research because it is known before the signal candle and does not let that candle's range determine its own barrier scale. `ATR[i]` is available at signal close and may be operationally plausible, but is event-candle-conditioned. They answer different questions. If both are studied, predeclare `ATR[i-1]` primary and `ATR[i]` as a separately labelled sensitivity; use the same reference timing on actual and random candidates. No ATR timing or barrier formula is approved.
- Wilder ATR is recursive, so under the conservative proposed shortened-candle policy, a shortened/invalid candle must reset ATR state and trigger a fresh valid-candle warm-up. Checking only the most recent 14 rows is not enough because the recursive state carries earlier observations. Current inspected parsers do not enforce shortened-candle exclusion; regime/trailing ATR calculations therefore cannot be copied as-is into a strict first-touch pipeline.
- Detector-state/censoring contract: the existing detector emits an event and consumes/disarms its direction before later trade-measurement eligibility is checked. Preserve this ordering. A raw event failing next-open entry, ATR reference, split-contained horizon or valid-path checks remains in the raw ledger with a reason; it must not undo/reverse the detector state or be emitted again because its measurement failed. Genuine continuity resets, including any approved shortened/invalid interval, reset state.
- Actual/random eligibility: the regime-matched candidate pool consists of all structurally eligible timestamps, not only detector-armed timestamps. It is an alternative-timing null, not a randomized detector. Current candidates require a signal-candle regime, contiguous N-bar lookback and continuity from `i-1` through `i+H`; actual events additionally pass the direction-specific detector and non-overlap schedule. A first-touch design must apply every measurement gate symmetrically to actual and candidate timestamps: ATR reference availability/timing, shortened-candle exclusion, OHLC geometry, next-open validity, full outcome path, split containment and continuity. Preserve the null's limited interpretation.
- Staged implementation contract is now clear in principle: raw event and detector-state transition; split membership; next-open entry; ATR reference; full path/data validity; four-category outcome. The primary per-signal measurement ledger is specifiable, but the complete inferential protocol is not implementation-ready: overlap-aware uncertainty and a per-signal randomization design remain unresolved. No method may be selected by inspecting outcomes.
- Reviewed source blobs on `main`: baseline detector `d7d9950e3087cb84daf185a3caf2465c2425bdae`; regime-matched benchmark `dcf0e37d3367df236977f43b23f0237782b20b38`; trailing ATR/detector `95f8d9210401cf40d960b0ca89edf075ff978f8b`. The analytical specification and existing trailing-exit proposal were also read. Repository still has no dedicated first-touch protocol, script, event ledger or saved first-touch result.
- No CSVs/data were loaded, no ATR values or events/outcomes calculated, no random schedules or schedule counts generated, no bootstrap/simulation/model run, and no script/workflow/Pine changes. Read-only source/protocol audit and documentation only.



## 2026-12-27 — Per-signal random-timing null: no horizon spacing

- Further static source review resolves an important sampler mismatch. The primary first-touch estimand retains every measurement-eligible detector signal. Its random-timing comparison cannot inherit the existing regime-matched benchmark's `j >= i+H` schedule rule: that DP deliberately samples a one-position-at-a-time subset and would delete eligible signals whose outcome windows overlap.
- For the primary per-signal null, retain the actual eligible event count and any predeclared chronological label/stratum sequence, select unique candidate timestamps without replacement in chronological order, and permit overlapping H-candle outcome windows. The existing DP cannot be reused unchanged because its next-candidate pointer jumps by H. A no-spacing skip/take recurrence over the next candidate position is a possible design, but is not approved; it must be separately specified and checked against exhaustive enumeration on small candidate sets.
- Candidate pool must apply the same measurement gates as actual events: split membership and full split-contained horizon; valid next-open; contiguous Donchian lookback; valid full outcome path; positive, geometrically consistent OHLC; approved shortened-candle policy; ATR reference availability; and predeclared matching-label availability. Actual eligible timestamps must be included. Random candidates remain alternative eligible timestamps, not detector-armed timestamps; this null does not randomize the Donchian state machine or prove conditional exchangeability.
- The existing benchmark's signal-candle regime label `regimes[i]` is causal at close but includes the candidate/event candle. A pre-signal label `regimes[i-1]` is a distinct estimand and remains unapproved. Freeze label timing/strata before inspecting outcomes.
- Required support diagnostics: candidate counts by stratum, actual count and label sequence, exact feasible schedule count/log count, unique/duplicate draws, exact-actual frequency, timestamp displacement, and infeasibility reason. Replication count is not schedule-space diversity. Weak support means inconclusive; do not relax constraints.
- Overlapping outcomes create dependence; a no-spacing random schedule does not solve uncertainty, serial dependence, nonstationarity or exchangeability. No interval/model or randomization method is approved. The staged measurement ledger is specifiable, but full inferential protocol is not implementation-ready.
- ATR timing remains a proposal only: `ATR[i-1]` is the candidate primary for incremental signal information; `ATR[i]` is a separately labelled operational sensitivity. Neither is approved. Shortened-candle policy and regime-label timing also remain unresolved.
- Read-only source audit only. No data, events, ATR arrays, outcome calculations, schedules, feasibility counts, bootstrap, simulations, scripts, workflows or Pine changes.



## 2026-12-27 — ATR[i-1] warm-up availability invariant

- Static source arithmetic: the existing Wilder ATR(14) skips the first candle after a continuity reset, seeds from the next 14 valid true-range observations, then applies the Wilder recurrence. Its first value appears after 14 contiguous TR observations from the segment start.
- The smallest Donchian lookback under study is N=20. A detector signal requires a contiguous N-bar prior window plus the signal candle. If ATR and detector share the same full-valid-candle continuity boundaries, ATR[i-1] must already be initialized before the earliest eligible N>=20 signal. Larger lookbacks only increase the warm-up margin.
- Therefore an unavailable ATR[i-1] on an otherwise valid N>=20 signal should be treated as a diagnostic of inconsistent reset/warm-up rules, invalid-row handling or implementation mismatch. Retain an explicit ATR-reference availability gate/reason code, but do not silently discard such signals without investigating the discrepancy.
- This availability invariant does not decide ATR timing: ATR[i-1] remains the pre-signal incremental-information candidate; ATR[i] remains a distinct operational post-close scale including the signal candle's range. Neither is approved. Any sensitivity must be predeclared and applied symmetrically to actual and random timestamps.
- The result depends on the exact ATR seed and shared continuity policy; recheck if either changes. Read-only source arithmetic only. No ATR values, event rows, outcomes, scripts, workflows, data or Pine changes.


## 2026-12-27 — Shortened-candle handling: existing source does not enforce full 4H duration

- Read-only inspection of current main scripts found that all four inspected CSV parsers ignore the CloseTime field, despite the nine-column CSV schema containing it. They retain OpenTime, OHLC and volume only.
- Their continuity checks validate adjacent open timestamps at exactly four-hour spacing. Because shortened rows remain on the 4H open-time grid, they pass continuity checks and are treated as full-duration candles.
- Baseline Donchian, random-entry Donchian and trailing-exit detectors can use shortened-row OHLC in rolling boundaries, breakout tests and re-arm state. No shortened-row reset occurs.
- Wilder ATR(14) in trailing-exit research resets only on first row/open-time gap; shortened-row true range counts as a full seed or recursive observation. Regime ATR/DI/ADX likewise incorporates shortened-row true range/directional movement and may classify a regime using that row.
- Regime-matched and unconditional random candidate pools do not check close-time duration. They may include shortened candidate/signal timestamps and horizons containing shortened rows. Actual/candidate symmetry is present for this omission, but does not turn partial-duration observations into full 4H bars.
- Entry and outcome-path continuity checks use open-time spacing only. A shortened entry or outcome candle may be counted as one full horizon candle. Split membership is also based on open timestamps and does not independently censor shortened rows at split edges.
- This is a source-code limitation, not a newly run data audit or a recalculation. Historical outputs retain their original implementation and must not be retroactively labelled as excluding shortened candles. Their prior findings are not automatically invalidated, but any claim specifically requiring complete full-duration 4H observations needs a sensitivity/research design that addresses this omission.
- Proposed conservative first-touch handling, not approved or implemented: parse CloseTime and require exact 4H duration; shortened rows create a continuity boundary for detector, ATR and regime state; rebuild full contiguous lookback and indicator warm-up afterward; censor any entry/outcome path containing a shortened row with an explicit reason; apply the same gates to actual and random candidate timestamps; never silently drop and bridge. A shortened signal candle should not generate a full-4H detector event under this policy. A shortened candle after a valid raw signal leaves the raw event/state transition intact but censors measurement.
- This policy trades sample support and partial-interval information for consistent full-4H observations. Any alternative handling must be separately specified and justified before outcome inspection.
- Source-only audit. No CSV rows loaded/counts produced; no ATR/regime values, events, outcomes, models or schedules calculated; no scripts, data, workflows or Pine changes.


## 2026-12-27 — Extended shortened-candle audit across research scripts and validators

- Extended read-only source inspection to DOWN breakdown/reclaim, evidence ablation, candlestick six-bar, SOL forward-validation update and SOL contribution-analysis scripts.
- DOWN breakdown/reclaim, evidence ablation, candlestick six-bar and SOL contribution-analysis paths likewise retain shortened candles as ordinary rows and use open-time-only continuity. The candlestick Python reader selects OpenTime/OHLCV fields from the named CSV schema and does not retain or validate CloseTime.
- SOL forward-validation updater parses and preserves CloseTime in its CSV records, but its contiguous() and signal detector still validate only OpenTime spacing. CloseTime is stored, not used as a duration gate.
- The dedicated Binance candle-verification script compares CloseTime among selected fields for selected correction dates and special timestamps. It is not a full-dataset shortened-duration classifier and does not supply a filter to the research scripts. The separate market-data validator tests public depth-source connectivity, not OHLCV candle duration.
- Thus the omission is present across all inspected core price-research paths, not just the four initial scripts. Scope is limited to inspected main-branch files; no claim is made about uninspected external tools.
- Potential effect on old results is unknown: a shortened row may affect indicator state, detector decisions, regime labels, event eligibility or outcome paths. No numerical bias direction or magnitude can be inferred from source inspection alone. Preserve old results under their original method; do not silently relabel or invalidate them. Any corrected rerun must be separately versioned and report retained/excluded samples and result differences under a predeclared policy.
- No CSV/result data loaded; no shortened-row exposure counts or performance recalculations; no scripts, data, workflows or Pine changes.


## 2026-12-27 — Historical result provenance mapped to exact generating commits

- Matched successful GitHub Actions runs to exact generating commit hashes and inspected the source at each run commit. This avoids projecting current-main code backward onto older outputs.
- Baseline + unconditional random + regime-matched random: run 50848079184, commit 40078bbb58909867260b9ad19a78311cf7c89c35. Exact source blobs: baseline d7d9950e3087cb84daf185a3caf2465c2425bdae; random-entry f0350f41dbe9ea1db68378c535f35633f6ecc051; regime-matched dcf0e37d3367df236977f43b23f0237782b20b38. All ignore CloseTime and use open-time-only continuity.
- Evidence ablation: run 50957165301, commit 66bbdce90a9db3d283c87e89d95f6b72b5d42a9e, exact script blob 287e2bfbfec991833dd3bd3a34103ab559735644. CloseTime ignored.
- DOWN reversal/reclaim: run 50957763362, commit 3dcbb5e7c3443d2d275c83a79a092b2632186756, exact script blob 93108a720a5fb52fcd7fc5d31d0e1f31477861c1. CloseTime ignored.
- Shared-capital deterministic portfolio/first-pass random screen: run 50959383484, commit a171844a62a88af7b44ccc81c95fa9498237e7bd, historical script blob 1edacfaa218c80f55e2079b2769132e17e09219a. CloseTime ignored. This historical source differs from current main, so the exact run version was checked directly.
- Trailing exit: run 50960172989, commit 46f59f8d1f9f55e312e9f067d2b03df79e6bdbd5, historical script blob 80e7e1de76615c240fc9d240af10617dd88b256c. CloseTime ignored. This historical source differs from current main and was checked directly.
- SOL UP contribution analysis: run 50853002286, commit e413d06fbb7e690d2972760e9b39c946319cd58d, exact script blob 62453b585071ae7aecf4cfb4fc06527d829a410c. CloseTime ignored.
- Six-bar candlestick context: run 52076730765, commit e3296982506c9b912dff6c1316123a7098d59c04, exact script blob 9fd301591a9c356e191f56eeea260548d14bed08. Reader retains OpenTime/OHLCV only; shortened rows are not excluded.
- SOL UP prospective forward validation: run 52129714932, commit e3296982506c9b912dff6c1316123a7098d59c04, updater blob 99e5c61626f839dc396e659fb8331bd5e4d1e6a3. This parser does retain CloseTime from Binance and writes it to the forward CSV, but neither parser nor contiguous/signal/entry/horizon gates checks full duration. It only requires the kline to be closed and OpenTime increments of exactly four hours. A closed shortened candle can therefore pass. The locked prospective stream is not currently protected against partial-duration rows.
- Artifact metadata confirms named artifacts exist for these runs, including the SOL contribution artifact, six-bar results and prospective SOL forward ledger. This was metadata-only; artifact ZIP contents were not downloaded or inspected.
- The 100k random benchmark artifacts are sampler-precision audits, not independent performance studies. Higher Monte Carlo repetitions do not fix candle-duration omissions in underlying candidate eligibility.
- All listed OHLC-driven research families are potentially exposed through signal detection, indicator/regime state, entry/holding-window validity, or portfolio equity paths. Random comparators share the same incomplete candle-duration treatment; symmetry does not establish full-4H validity. Direction and magnitude of any resulting bias are unknown.
- Proposed revalidation priority (not approved execution): protect the ongoing SOL prospective stream first; then baseline plus its random comparators; then ATR/feature-dependent ablation and trailing exit; then DOWN, shared-capital, candlestick and contribution analyses. Preserve all old artifacts and interpretations as historical results. Any corrected full-duration rerun must be separately versioned and report exact source/data snapshot, retention/exclusion counts and result deltas; never overwrite original results or cherry-pick configurations.
- No artifact payloads or CSV rows were inspected; no counts, indicators, signals, outcomes or metrics recalculated; no code, data, workflow or Pine changes.


## 2026-12-27 — 100k random benchmark precision branches checked at exact commits

- Regime-matched 100k run 52092233806: commit e8beb8bc967bac0d41ec4e81d43c1488f87aabdc; exact script blob 4245cbb3aec752a0c29482a20ec809de902d828e. Unconditional 100k run 52092347891: commit 155e41742a05ed800306f7a0ea903d5350f6edc0; exact script blob dba4a3ebd4475357e2a0f7ba5ca425cce16e1ebb.
- Both exact branch versions ignore CloseTime and use only four-hour OpenTime spacing. Regime-matched script uses regime[i] for both actual and candidate timestamps; regime[i] includes the completed event/candidate candle's OHLC-derived state. It is event-candle-conditioned, not a strictly pre-signal conditioning label.
- Both retain the existing horizon-spacing/non-overlap sampler. Increasing to 100,000 repetitions improves Monte Carlo resolution only within that specified schedule space. It does not repair shortened-candle eligibility, event-candle conditioning, outcome dependence, or the exchangeability assumptions of the null.
- No artifact payloads downloaded; no candidate/event counts or outcome metrics recalculated.


## 2026-12-27 — Binance 4H close-time semantics and ingestion/parser audit

- **Read-only source audit:** inspected the current repository tree, historical candle verification script, historical baseline/random/regime parsers, SOL prospective collector, its workflow and the checked-in forward CSV sample. No source data or scripts were changed.
- **Binance convention:** official Spot REST documentation specifies millisecond timestamps by default and UTC interval interpretation by default. Its kline example and the official WebSocket kline example show the close timestamp as the inclusive final millisecond; the WebSocket payload also provides a separate x closed flag. For a UTC 4H bar the expected complete duration is represented by CloseTime = OpenTime + 14,400,000 - 1. Official sources do not explain the cause of the historical shortened rows.
- **Historical ingestion provenance unresolved:** repository tree has no dedicated historical OHLCV downloader. verify-binance-4h-candles.mjs reads existing project files and compares selected rows against Binance archives/REST; it is a verifier, not the original importer. The initial download/import process cannot be audited from the current repository.
- **Historical parser weakness:** baseline, unconditional-random and regime-matched parsers ignore CloseTime and rely on OpenTime spacing. Invalid rows are skipped/filtered without a structured row-level rejection ledger. The baseline parser skips rows with fewer than nine cells; other parsers lack robust schema diagnostics. No exact-duration check or comprehensive OHLC geometry validation is performed in those parsers. A dropped row may create an apparent OpenTime gap, but its source row and rejection reason are lost.
- **Prospective SOL collector weakness confirmed:** collector requests 4H klines with Binance's default UTC timezone; accepts any row with a finite open timestamp, at least nine fields, and a CloseTime earlier than current time. It does not validate the expected full 4H CloseTime, validate all numeric fields/geometry before append, or preserve rejected rows with reason codes. Continuity is checked only by OpenTime increments. Saved-forward parsing also silently filters invalid rows. The checked-in forward sample rows inspected have standard close times; this is not a guarantee for future rows.
- **Decision:** treat this as a confirmed ingestion/validation gap, not evidence that any new shortened row has actually entered the forward ledger. Keep the proposed full-duration gate and row-level audit ledger unapproved until the user approves implementation. Do not change historical files or retrospectively rewrite old results. Any future corrected research must be separately versioned and report retention/exclusion counts and result deltas.
- **No execution:** no Actions workflow was run, no data was downloaded or recalculated, no script/workflow/Pine code was edited, and no first-touch calculation was performed.


## 2026-12-27 — Historical CSV upload provenance and forward-file snapshot check

- Git history shows the four historical CSVs first entered the repository together via “Add files via upload” commit 1fd0fe50bfd081bcac6bf2cc14fcac747ad27c6e, then were moved into market-data/ without content changes in commit de4727c098acefd10801ebbb9a85d639d11cc002. This establishes when/how they entered GitHub, not how they were originally downloaded or whether they were modified before upload.
- Read-only check of the current SOL forward CSV: 38 rows; all have the expected nine columns, parseable timestamps, full inclusive 4H close duration and valid OHLC geometry. No malformed row was found in this snapshot. Collector logic remains unprotected for future rows because the full-duration check is absent.
- No collector, dataset, workflow, or Pine changes were made.


## 2026-12-27 — Historical shortened-candle source attribution

- Compared the exact 21 shortened BTCUSDT 4H rows against the public Binance binance-public-data issue #365, which lists missing BTCUSDT 1-second kline intervals. All 21 shortened 4H CloseTimes align with the final available timestamp of a listed 1-second interval; the next listed timestamp follows as the start of the missing interval. This includes the 2017-09-06 zero-duration row and all shortened BTC rows through 2021-09-29. Issue #365 is a community-reported public-data issue, not an official Binance incident log; it establishes close temporal correspondence with missing BTC 1-second data, not the cause of every gap.
- The six shortened timestamps shared by BTC/ETH/SOL/BNB align with Binance official Spot trading suspension/upgrade notices: 2020-12-21, 2021-02-11, 2021-04-20, 2021-04-25, 2021-08-13 and 2021-09-29. The published start times on Apr 20, Apr 25, Aug 13 and Sep 29 coincide with the partial-candle boundaries; the Dec 21 and Feb 11 temporary-maintenance notices corroborate interruptions around the partial candles. This is strong evidence that the six cross-market partial candles reflect exchange interruptions, not timezone misalignment.
- The other 15 BTC-only shortened rows also coincide with missing intervals in the BTC 1-second issue, but the cause of each older gap is not established by official notices reviewed here. Do not classify all 21 as scheduled maintenance.
- Interpretation: the partial 4H row keeps its 4H OpenTime but its CloseTime marks the last observed trade before the interruption. The next 4H-grid row may still be exactly four hours later. Therefore OpenTime-only continuity can falsely treat partial/outage-interrupted observations as full continuous 4H candles. The prior conservative full-duration proposal is supported: shortened bars must be treated as partial-interval boundaries, not ordinary 4H observations; any reset/censor rules remain unapproved until explicitly approved.
- Public evidence: Binance public-data issues #365/#368/#475; official Binance notices for the six dates (URLs recorded in the Master README).
- No repo source/data/workflow/Pine changes; no new numerical research or backtest was run.


## 2026-12-27 — Source audit: shortened-interval propagation

- Read-only source audit covered baseline, unconditional random, regime-matched random, evidence ablation, DOWN reversal/reclaim, trailing-exit, shared-capital portfolio and SOL prospective collector at current-main source versions. No scripts/data/workflows were run or changed.
- All historical research parsers discard CloseTime and determine continuity solely from 4H OpenTime spacing. The shortened partial candles keep their normal 4H OpenTime grid, so the current continuity tests do not reset on them.
- Partial OHLC is used in Donchian lookback highs/lows and signal-candle closes, so it can alter breakout/breakdown boundaries and signal emission. ATR, relative ATR, ADX/DI regimes and trailing ATR also ingest partial OHLC as if it represented a complete 4H interval. The ablation volume ratio can include partial volume in its rolling history.
- Outcome windows and random candidate windows also pass the OpenTime-only continuity checks. Partial bars can affect endpoint close returns, MAE/MFE, trailing stop touches, reclaim confirmations and random benchmark returns. Symmetric use of the same flawed duration gate for actual and random observations does not correct the partial-observation measurement defect.
- Shared-capital schedules/marking consume the partial OHLC. Prospective SOL collector accepts closed rows without checking exact 4H duration; saved-file parsing retains CloseTime but does not validate it, and signal/outcome logic again uses OpenTime-only continuity. The current 38-row SOL forward snapshot passed the duration check, but future ingestion is not protected.
- These are source-level exposure findings only. No signal/trade/label counts, metric changes or corrected backtests were calculated. Do not invalidate or silently rewrite historical result artifacts; preserve original provenance and separately version any corrected reruns with retention and result deltas.
- A shortened 4H interval must be treated as a boundary for full-duration 4H studies even if the next OpenTime is exactly four hours later. The detailed raw-event, detector reset, ATR warm-up and outcome-censor rules remain unapproved. Do not drop-and-bridge or synthesize missing data.
- Proposed future priority: protect SOL prospective ingestion; implement one shared row-level validation/continuity layer; rerun baseline and both random comparators together; then rerun ablation, DOWN, trailing and portfolio studies. This is a recommendation, not authorization to execute.


## 2026-12-27 — Shared data-validation architecture: source audit and proposal

- Inspected current-main baseline (d7d9950), evidence ablation (287e2bf), shared-capital portfolio (483c046), archive verifier (2f48c4d) and SOL forward collector (99e5c61). No scripts, workflows or data were changed; no workflow was triggered.
- Strategy parsers independently filter malformed/non-positive-price rows and sort accepted rows; historical parsers omit CloseTime. The verifier compares selected dates/timestamps, but duplicate OpenTimes overwrite in Maps and it does not perform full-series duration, geometry, order or duplicate validation. The forward collector retains CloseTime but does not enforce exact duration or complete row validation before append.
- The common need is a shared row-validation/continuity contract, not repeated local CloseTime patches. Archive comparison remains a separate source-consistency function.
- Proposal only: preserve every raw row with source location; validate schema, UTC timestamps, monotonic order, duplicates, 4H grid, inclusive CloseTime duration, positive/finite OHLC and OHLC geometry; keep flow-field quality distinct from price-only validity; create explicit continuity segment IDs; require all lookbacks/warm-ups/outcome paths to remain inside valid segments; emit a reconcilable manifest; test synthetic edge-case fixtures and parser parity; fail closed on prospective batch validation.
- Candidate full 4H predicate is CloseTime equals OpenTime plus 14,400,000 minus 1 ms, subject to confirmation against Binance documentation and user approval. Partial intervals should be classified and retained in audit evidence, not silently removed and bridged.
- Decisions still needed: whether invalid flow fields affect only volume-based studies; whether any canonical sorting is allowed after source-order auditing; whether one invalid API row blocks a whole batch; raw event/detector reset versus measurement censor behavior. No formula or implementation policy is approved by this audit.
- The proposal has trade-offs: conservative full-duration boundaries may reduce sample size and discard partial interval information. Any separate partial-candle research would need a distinct estimand.


## 2026-12-27 — Proposed synthetic test matrix for shared validator

- Checked current Binance Spot REST kline documentation: timestamps are milliseconds; kline OpenTime identifies the row; timeZone defaults to UTC; response includes CloseTime as inclusive final millisecond. Candidate UTC 4H duration check remains CloseTime = OpenTime + 14,400,000 - 1 ms. Source: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md
- Defined candidate fixture classifications for: full candle, shortened candle, missing interval, duplicate OpenTime, out-of-order rows, off-grid timestamp, malformed row, non-positive/non-finite OHLC, invalid OHLC geometry, invalid flow fields, unclosed prospective candle, and a valid row following a boundary.
- Required invariants: preserve and reconcile all raw rows; do not silently sort/deduplicate/repair; deterministic classification; explicit sequence diagnostics; segment isolation for rolling indicators and outcomes; separate price/flow eligibility; parity across consumers; atomic prospective append; source/config/version manifest.
- This matrix is a proposal. Exact full-duration rule, prospective close-time/clock-skew gate, invalid-row batch policy, out-of-order recovery, volume validity scope and detector armed-state treatment remain unapproved.
- No fixture files or tests were created or run; no scripts, datasets, workflows or Pine code changed.
- Next read-only task: inspect SOL forward workflow write semantics and repository CI conventions to specify a safe future validation gate without implementing it.


## 2026-12-27 — SOL prospective collector and CI write-path audit

- Workflow inspection: SOL forward collector runs on a four-hour cron, manual dispatch and relevant main pushes; it has contents: write permission and commits/pushes the forward CSV to main. Baseline research and historical verifier workflows inspected are read-only and artifact-producing. No root package.json/central test command or shared validator test harness was found in the inspected repository tree.
- Collector source 99e5c61: incoming rows need only nine array fields, finite OpenTime and CloseTime earlier than local Date.now(); exact 4H duration, explicit UTC parameter, OHLC geometry, flow-field quality and grid alignment are not validated. CloseTime is parsed but unused in continuity checks.
- Incoming rows are sorted before append, hiding original payload order. Gap checks can stop a bad batch before CSV write, but no complete row validation or dedicated duplicate diagnostics exist. Existing forward rows rejected by the parser are silently filtered and may disappear when the CSV is rewritten after a new batch.
- The forward CSV is written before signal/outcome evaluation; workflow then commits/pushes that CSV if changed. Result ledgers are uploaded as artifacts. Partial rows can consequently enter committed prospective data and OpenTime-only signal/outcome calculations.
- Safeguard proposal only: preserve raw payload/order; explicitly request UTC; validate every row and cross-batch continuity; write temp + atomic replace after full-batch approval; quarantine rejected rows/batches with diagnostics; add read-only validator CI and synthetic fixtures; never silently rewrite away existing raw evidence.
- Workflow was not dispatched, disabled or modified. No Actions run, data collection, data mutation, code change or permissions change was performed. Scheduled execution remains independently active and may commit future rows until separately changed by an authorized action.


## 2026-12-27 — CI and deterministic test-harness audit

- Existing repository convention is standalone Node 22 scripts invoked directly by GitHub Actions; no root package manifest, dedicated tests directory, shared test command or common unit-test harness was found in the inspected tree.
- Existing "validation" scripts primarily perform live integration/source checks or validate collected order-book data. They are not deterministic synthetic 4H candle fixtures and should not be treated as a substitute for row-validator unit tests.
- Existing read-only workflows generally use contents: read. SOL prospective collector workflow is the exception: contents: write and a commit/push step for the forward CSV.
- Proposed future design: dependency-free Node built-in test/assert fixtures; pure validator function over raw rows/config; separate CSV/API adapter tests; manual/push-triggered read-only CI first; live endpoint smoke tests separate; only integrate with forward writer after fixture/parity coverage and approved validation policy.
- No files, tests, workflows or scripts were changed; no Actions were run. Proposal only; implementation not authorized.


## 2026-12-27 — Additional pipeline exposure: candlestick context and SOL contribution

- Inspected current-main `run-candlestick-six-bar-breakout-test.py` (SHA `9fd301591a9c356e191f56eeea260548d14bed08`) and `analyze-sol-up-contributions.mjs` (SHA `62453b585071ae7aecf4cfb4fc06527d829a410c`).
- Candlestick study reads OpenTime/OHLCV only, ignores CloseTime/full duration, does not validate OHLC geometry, sorts accepted rows before segmentation, and uses OpenTime-only 4H segments for SMA trend, TA-Lib pattern detection, six-bar context, Donchian signals and outcomes. Its 48-bar spacing/purge are not partial-candle protections.
- SOL contribution script similarly ignores CloseTime, filters malformed/non-positive price rows without a rejection ledger, sorts accepted rows and checks continuity only by OpenTime. Partial rows can affect Donchian levels, signal close, entry/exit prices and contribution diagnostics.
- SOL contribution study is explicitly exploratory on a previously examined validation period, not independent confirmation.
- Revalidation inventory now explicitly includes data layer; baseline/unconditional/regime-matched timing; evidence ablation and candlestick context; DOWN/trailing; shared-capital portfolio; SOL contribution and prospective SOL UP.
- Source audit only: no execution, event recount, result calculation, test, data/workflow/Pine modification. Corrected reruns remain unapproved and unimplemented.


## 2026-12-27 — Volume comparison provenance gap and evidence-ablation scope

- Recursive current-main tree inspection found no separate script/protocol for the broader base-volume, quote-volume and trade-count comparison summarized in the master README. The only current volume-feature implementation located is M4/M8 in the evidence-ablation study.
- Evidence-ablation protocol defines signal volume divided by the mean of the preceding 20 completed candle volumes; current implementation reads one CSV volume column (base volume) only. It does not reproduce quote-volume or trade-count filters.
- Evidence-ablation script parser checks that base volume is finite but does not explicitly require nonnegative volume. The four audited historical CSVs contain no negative base-volume values, so this is a prospective validator requirement, not an established defect in those snapshots.
- The current parser ignores CloseTime and uses OpenTime-only continuity; partial 4H candles can enter the signal and preceding-volume calculations. This exposure is already covered by the shortened-candle propagation audit.
- The broader three-measure volume result remains a historical record, but its exact source/run/artifact provenance is not independently established by the current repository tree. Do not claim reproduction by evidence-ablation. Recover the original evidence or mark it as an unverified historical summary; do not recreate it and label it original.
- Inspected protocol SHA: 2f09a3ead3aa7f37caa69d03a279907e4fc88c58; script SHA: 287e2bfbfec991833dd3bd3a34103ab559735644; interim interpretation SHA: b5200f1445b7c3954800085fab0d1198add4cddf; workflow SHA: 80320b301bf5c469cc48dd502642cb654801627b.
- Read-only audit only. No experiment, calculation, Actions run, script/data/workflow/Pine change or new volume methodology was performed or authorized.


## 2026-12-27 — Extended recovery search for three-measure volume experiment
- Searched current branch inventory, recursive current-main tree, code index, first page of Actions run history (109 total reported) and first page of artifact inventory (86 total reported).
- No dedicated volume/quote-volume/trade-count workflow or matching artifact was found. No current source contains the queried field identifiers for base volume, quote volume or trade count.
- The final evidence-ablation artifact is identifiable as run 50957165301 / artifact 17504023535 / source commit 66bbdce90a9db3d283c87e89d95f6b72b5d42a9e. It implements only base-volume ratio. It cannot substantiate the separate 13/32, 16/32, 16/32 three-measure summary.
- Catalogue search is bounded; expired/deleted artifacts and older/unlisted runs cannot be ruled out. Record the conclusion as unrecovered in currently accessible records, not proof the original work never existed.
- Preserve the README summary as a historical claim with unrecovered provenance; do not treat it as reproducible evidence or approve volume features on its basis. No reconstruction from summary counts.
- Read-only search; no artifact downloaded, no experiment run, no scripts/data/workflows/Pine changed.


## 2026-12-27 — Target-projection / first-touch research status

- Current-main recursive tree and code-index searches found no dedicated first-touch/target-projection protocol, simulator, event ledger, results directory or workflow.
- Analytical specification SHA 582d98e5bb8abfecfb3cd5ce54630157b98be316 explicitly approves no target, stop, confidence score or projection formula.
- Trailing-exit proposal SHA c5e0cab5bb2a7eda7a67fe8e5fb5f97cddeb70e6 and interim report SHA ad724ba813e025a419e65c3fa3a7a7708c7660ce use ATR(14) for a rejected trailing-exit experiment. They do not validate ATR-multiple target distances or first-touch forecasts.
- Baseline 24/48-bar exits are research comparison horizons, not target prices or forecast horizons. SOL prospective forward test is entry-timing-only and does not establish target/stop/sizing rules.
- The previously discussed first-touch outcome framework is a proposal only: no implementation, event ledger, calculation, random schedule or calibrated uncertainty result exists in the inspected repository.
- Do not claim target-reach probabilities, T1/T2/T3, ATR projection multipliers or calibrated invalidation distances as research-supported. Do not transfer the trailing-exit 2.5–4.0 multipliers to projection levels.
- Before first-touch implementation/calculation: approve data row/segment policy; freeze eligibility and detector-state contract; design and calibrate uncertainty for sparse dependent outcomes; implement/exhaustively test the no-spacing random schedule; obtain explicit approval for all formula choices not specified by the governing PDF.
- Read-only audit only. No scripts, data, workflows, Actions, Pine code, calculations or event recounts were performed.


## 2026-12-28 — No-spacing first-touch random-schedule recurrence derived (not implemented)

- Re-read main's regime-matched sampler (source blob SHA `dcf0e37d3367df236977f43b23f0237782b20b38`). Its dynamic program advances to the first candidate at or after `candidateIndex + horizon`; it enforces non-overlap and is incompatible unchanged with the primary per-eligible-signal estimand that permits overlapping outcome windows.
- Derived a separate exact-count skip/take recurrence for sorted unique candidates with predeclared labels and the actual schedule's ordered label sequence: `F(M,i)=1`; `F(k,N)=0` for `k<M`; `F(k,i)=F(k,i+1)+1[label_i=actualLabel_k]*F(k+1,i+1)`. A take advances only to `i+1`, so timestamps are unique and chronological while overlapping outcome windows remain allowed.
- The recurrence counts disjoint skip/take subsets. Exact-count sampling with take probability `F(k+1,i+1)/F(k,i)` is uniform over feasible schedules. Log-count arithmetic may be required for numerical stability, but it needs validation.
- If actual timestamps are in the candidate pool and all gates/labels match, the actual ordered schedule itself is feasible. Zero support indicates an implementation/eligibility mismatch; tiny support means the random-timing comparison is inconclusive, not a reason to relax constraints.
- Required before use: exhaustive subset enumeration on small candidate sets, exact count and probability checks, repeated/rare/impossible label sequences, actual inclusion, duplicate/order checks, empty/oversized schedule cases, and large-count numerical-stability checks.
- This only defines a candidate conditional random-timing sampler. It does not establish exchangeability, address outcome dependence, or estimate uncertainty around actual theta.
- No code, tests, schedule generation, calculations, bootstrap, simulations, data, workflow or Pine changes. No methodology approved.


## 2026-12-28 — First-touch uncertainty calibration design specified (proposal only)

- Specified a simulation-calibration plan for the unresolved direct paired-ratio bootstrap, estimating-equation test inversion and hierarchical categorical-model candidates. No candidate is selected.
- The synthetic data structure separates the eligible-event arrival process from the four-category outcome-mark process, while preserving full calendar slots, zero-event periods, valid segments, gaps and split boundaries. The target remains the event-weighted paired ratio theta = E[y_t]/E[n_t]; ambiguous and completed-horizon no-touch events remain in the event denominator and contribute zero to y_t.
- Predeclared scenario families for future protocol drafting: independent reference/null/alternative cases; clustered arrivals; dependent outcome marks; heterogeneous and overdispersed groups; zero-event/weak-support cases; abrupt/gradual nonstationarity including sign reversal; gaps/shortened/invalid boundaries and censoring; cross-market common shocks; and overlapping outcome windows.
- Defined staged evaluation: truth/bookkeeping checks; identical-replication candidate comparison; misspecification stress; one-factor and interaction sensitivity; and empirical-support mapping only after a valid event ledger exists.
- Required outputs include nominal coverage with Monte Carlo uncertainty, type-I error/power, interval width/informativeness, zero-denominator and zero-score/variance frequencies, numerical failure, event-bearing block support, and explicit inconclusive rate. Report unconditional and support-stratified calibration; do not hide failure by dropping degenerate replications.
- Candidate-specific safeguards: paired calendar resampling for ratio bootstrap; explicit zero-score treatment for inversion; event-weighted marginal estimand, serial-dependence stress and prior sensitivity for hierarchical models; and no automatic transfer of 48-bar or 28-day block lengths.
- No arbitrary minimum event/group counts, calibration tolerances, DGP parameter values or method-selection thresholds are chosen here. These require a frozen protocol, rationale and user approval. The plan does not authorize simulation, calculation, implementation, Actions, data changes or Pine work.
- Status: design derivation/documentation only; no simulations or empirical event outcomes generated; no uncertainty method approved.


## 2026-12-28 — Synthetic first-touch DGP formalized symbolically (proposal only)

- Defined a full-calendar synthetic contribution representation: per-slot event count A_t, four-category event marks (favourable first, adverse first, same-candle ambiguous, completed-horizon no-touch), paired contributions n_t=A_t and y_t=sum of +1/-1/0 marks, and the finite-window event-weighted truth theta_T = sum E[y_t]/sum E[n_t].
- Specified symbolic arrival-process families: independent Bernoulli, Markov-modulated Bernoulli, optional multi-event count extension, and optional bounded-link self-exciting stress. These are candidate DGPs, not claims about market signal generation.
- Specified symbolic mark-process families: independent four-category categorical marks, independent-group Dirichlet-multinomial heterogeneity, serial latent-softmax marks, and episode-persistent marks. Arrival clustering and mark dependence are varied independently.
- Defined arrival-only, mark-only and joint nonstationarity, including sign reversal; finite-window truth is event-weighted by expected arrival intensity, not generally an unweighted average of time-varying category contrasts.
- Added explicit validity masks, segment boundaries, split-edge censoring and optional informative-missingness stress; no missing slot is recoded as a zero-event slot and no resampling/state transition may bridge a boundary.
- Added cross-market latent-factor candidate for independent/partially/strongly shared shocks, with mandatory per-market marginal calibration and separate joint-coverage reporting. No automatic pooling.
- Kept all parameters symbolic. Numeric ranges must be mapped only after a validated event ledger and support manifest exist; abstract adversarial stress ranges must be separately labelled. No intuition-based “realistic” values chosen.
- The reduced-form DGP tests uncertainty methods only. It does not simulate OHLC paths, validate first-touch labels, infer ATR target distances or establish projection levels.
- Status: mathematical specification/documentation only. No parameter estimation, simulation, calculation, code, data, workflow, Actions or Pine changes. No inferential method approved.


## 2026-12-28 — Shared-path overlapping-window dependence specified (proposal only)

- Identified a limitation in the prior reduced-form categorical DGP: serially correlated marks do not mechanically reproduce dependence from two first-touch events observing the same future market candles.
- Added a separate shared-path DGP candidate. A single latent market path per asset supplies candle increments and within-candle excursions; every event reads its own entry-to-H window from that same path. Overlapping windows therefore share exact underlying innovations and excursion observations.
- Defined the symbolic event-level first-passage mapping: forecast direction d∈{+1,-1}; next-open entry; favourable/adverse barriers τ_F and τ_A; chronological first-touch; same-candle dual touch classified ambiguous when intrabar order is unavailable; no touch by H classified no-touch. All thresholds and OHLC-generation rules remain unspecified/unapproved.
- Kept four dependence mechanisms separate: (1) mechanical shared-candle overlap; (2) repeated event arrivals within an episode; (3) persistent latent market/outcome regimes; (4) cross-market common shocks. Each must first be isolated on matched schedules/paths, then combined in stress cases.
- Event arrivals and direction labels are independent inputs for the pure path-dependence test. A path-conditioned Donchian detector is a separate end-to-end selection scenario requiring its own detector-state specification and approval.
- Added required diagnostics for outcome-window overlap, signal-plus-outcome information overlap, arrival episodes, paired contribution dependence, per-market and cross-market dependence, and matched contrasts between independent marks, persistent marks and shared-path marks.
- Primary per-signal estimand retains every eligible overlapping event. Overlap changes dependence/effective information, not the event denominator. Neither non-overlap filtering nor a hierarchical conditional-independence assumption is accepted as an automatic fix.
- The shared-path design does not establish realistic OHLC, intrabar execution, exchange microstructure, fees/slippage or Donchian selection. No numerical parameters, simulations, calculations, code, workflows, data or Pine changes. No inferential method approved.


## 2026-12-28 — Synthetic OHLC and intrabar-identifiability specification (proposal only)

- Continued the shared-path DGP design by separating opening gap, open-to-close body and within-candle upper/lower excursions. In log-price coordinates: prior close c_(t-1), open o_t=c_(t-1)+g_t, close c_t=o_t+r_t, high h_t=max(o_t,c_t)+u_t and low l_t=min(o_t,c_t)-d_t, with u_t,d_t>=0. Exponentiation guarantees positive prices and valid OHLC geometry.
- Kept gap, body and joint upper/lower excursion laws separate and symbolic. Upper/lower excursions must not be assumed independent; possible dependence on body, volatility state, prior state and common shocks remains a model-family choice. No distribution or parameter selected.
- Distinguished latent intrabar path from observable OHLC. The latent path may support an optional oracle-order diagnostic, but the primary classifier receives only OHLC. If both barriers are within one candle's range and neither was touched earlier, classify ambiguous; do not infer ordering from candle colour, body, wick or a fabricated path.
- If only one barrier is touched in a candle, OHLC identifies the touched barrier for that candle but not exact touch time or fill price. A later candle open already beyond a barrier is recorded as an open touch; gap-through execution price/slippage remains a separate unapproved convention.
- Specified an identifiability fixture: two latent paths with identical OHLC and opposite high/low ordering must yield the same OHLC-observable ambiguous label. This guards against hidden-path leakage.
- Added geometry, latent-path consistency, barrier-touch, opening-gap, split/boundary, equality, direction-symmetry and fixed-seed reproducibility fixture requirements. These are design requirements only; no tests were created or run.
- The model must generate one shared OHLC path per asset for all events, preserving exact overlap. Cross-market common shocks remain latent-factor driven; candles/labels must not be copied across assets.
- Limits: valid OHLC geometry does not establish realistic market dynamics; latent path ordering is not historical OHLC information. Numeric laws, parameters, calibration and executable generator require explicit protocol approval and validated empirical support.
- No distributions, parameters, empirical fit, candles, tests, calculations, simulations, code, workflows, data or Pine changes. No method approved.


## 2026-12-28 — First-touch OHLC classification contract drafted; censoring decision remains open

- Formalized the candidate event clock: signal on completed candle i, entry reference at open i+1, and H outcome candles i+1 through i+H inclusive. The entry candle is outcome candle 1; the Hth candle counts. This is a proposed indexing contract, not approved.
- Defined direction-normalized barrier notation x(P)=d·(P-E), with d=+1 UP and -1 DOWN, favourable threshold +τ_F and adverse threshold -τ_A. No barrier distance, ATR anchor, multiplier, tick rule or numeric value selected.
- Drafted a candle scan that checks open first, then the OHLC range. Inclusive equality is a candidate rule. An open already at/beyond one barrier takes precedence; otherwise a range touching only one barrier is directional, touching both is ambiguous, and touching neither continues.
- Explicitly prohibited candle colour, close location, wick shape or hidden latent-path order from resolving a same-candle dual touch. OHLC-observable dual range touch remains U.
- Mapped outcomes to paired contribution: F=+1, A=-1, U=0, N=0. U and completed-horizon N remain distinct categories and both remain in the event denominator. Censored/invalid events are not N and are excluded with reason codes.
- Identified a material unresolved issue in the earlier complete-horizon eligibility rule: if a first touch is observed before a later invalid candle or boundary, must the event still be excluded because the full H candles are unavailable? Recorded two mutually exclusive candidates: A, require all H candles valid even after early touch (consistent with prior gate but potentially wasteful/selection-sensitive); B, stop observation once first touch is determined and censor only if boundary occurs before any touch (changes prior gate and requires approval). No silent choice.
- Added boundary precedence, event audit fields and deterministic fixture requirements, including mirrored UP/DOWN, equality, gap opens, both barriers, horizon edge, missingness, split boundaries and early-touch/later-invalid contrasts.
- No labels, recount, calculation, test, simulation, code, workflow, data or Pine changes. Equality, precision, censoring policy, barrier formula and upstream data policy remain unapproved.


## 2026-12-28 — Censoring and chronological split implications formalized (proposal only)

- Separated the intended fixed-H event-weighted estimand from (a) complete-case ratio among events with fully observed horizons and (b) a time-to-first-touch cumulative-incidence estimand under right censoring. These are different targets/populations.
- Candidate A (full H candles required even after early touch) yields a uniform complete-case sample, but can select events by gap/segment/split availability. It estimates the complete-case population unless complete-horizon availability can be justified as non-distorting. Recommended reporting inclusion/exclusion by asset, direction, split, time, regime, cluster, overlap and censor reason.
- Candidate B (stopping-time) preserves an observed early F/A/U touch but right-censors unresolved events at a boundary. The naive shortcut of including early touches in the denominator while dropping unresolved censored events is biased for the fixed-H contrast because early events become classifiable sooner. Candidate B requires an explicit time-to-event/competing-risks estimand or a justified censoring-adjusted fixed-H estimator; none selected.
- Favourable and adverse first touches are competing events. U is a same-candle OHLC ambiguity state; its role in any survival formulation must be defined in advance. Non-informative censoring, positivity and adjustment assumptions cannot be presumed for exchange gaps, maintenance or split boundaries.
- Fixed-horizon chronological split rule candidate: assign each event by signal timestamp; require entry and all H outcome candles inside that same split and valid segment. Split-edge events stay in raw ledger with reason split_horizon_crossing and are excluded from that split's fixed-H outcome analysis. This avoids cross-split label leakage but makes split-specific complete-case populations interior subsets.
- Early touch before split boundary may be observable without using later-split data, but including it while censoring unresolved events still creates unequal follow-up and is not equivalent to a complete fixed-H split analysis.
- Existing 48-bar purge/embargo from other studies is not transferable by convention; any first-touch purge must be justified against horizon, feature lookback, overlap and leakage mechanism.
- Gaps/shortened/invalid rows are not N. Under A, any within-horizon boundary excludes the event even after touch. Under B, a known touch remains observed and unresolved events are right-censored; no naive fixed-H denominator treatment.
- Future uncertainty calibration must reproduce segments, split edges, overlaps and censoring mechanisms, including independent, covariate-linked and informative censoring/positivity stress. Resampling completed event rows alone cannot fix censoring selection.
- Conditional random schedules must use identical timestamp-specific eligibility gates; this does not establish exchangeability or cure censoring bias.
- Current sequencing proposal: retain complete-horizon fixed-H analysis as a clearly labelled baseline candidate, inspect its selection/support after a validated event ledger exists, and evaluate stopping-time/competing-risk as a separate synthetic-calibration candidate. No user approval or method selection implied.
- No event recount, numerical adjustment, survival estimator, weighting, purge, calculation, tests, simulations, code, workflow, data or Pine changes.


## 2026-12-28 — Raw-signal and first-touch denominator contract drafted (proposal only)

- Separated seven populations: received source rows (including rejects); validated candles/segments; detector evaluation opportunities; raw detector emissions; measurement-eligible events; classified outcomes; and strategy-executable trades.
- Defined the primary first-touch denominator as measurement-eligible raw detector emissions under the approved outcome contract—not executed trades and not all detector evaluation candles. Raw signals remain auditable when entry, ATR/barrier, horizon, data-quality or split gates fail.
- Preserved all overlapping measurement-eligible events for the per-signal estimand. Busy-position, cooldown, capital and execution filters belong to a separate trade population and must not silently remove first-touch events.
- Noted that a future detector hazard/risk-set estimand would instead use eligible armed detector opportunities, requiring explicit reconstruction of armed/rearmed state.
- Specified source-row provenance before sort/dedupe/filter; segment IDs; detector-state audit; per-event pass/fail/not-evaluated stages; earliest terminal failure reason; immutable source/config identity; and a reconciliation invariant that every raw emission maps exactly once to a split/out-of-split bucket and exactly once to either a classified outcome or one primary exclusion reason.
- Required stage counts by asset/config/direction/split, including source rejects, segments, detector opportunities/state, raw signals, entry/ATR/horizon exclusions, F/A/U/N counts and final denominator. Later-stage not-evaluated records are not extra exclusions; overlapping flags must not be summed as unique failures.
- Kept calendar-time zero-event slots (y,n)=(0,0) distinct from censored raw events; censored events are not N. U and N remain separate categories although both contribute zero to y when admitted.
- Read-only source audit: baseline simulator SHA d7d9950e3087cb84daf185a3caf2465c2425bdae silently filters malformed rows, sorts accepted candles, detects events over full chronology, then applies split/direction/busy/entry/horizon/continuity filters with silent skips. Regime-matched benchmark SHA dcf0e37d3367df236977f43b23f0237782b20b38 similarly lacks raw-to-final schedule stage reconciliation and explicitly uses non-overlapping schedules.
- Existing historical trade counts cannot stand in for first-touch per-signal denominators; they are strategy-specific subsets under original assumptions. This narrows interpretation only; no historical output was recalculated or retroactively changed.
- Open decisions remain: full candle validator, detector state behavior at invalid/partial boundaries, ATR/barrier reference, A versus properly adjusted B, split/horizon contract, precision/equality and event identity.
- No counts, ledger, tests, simulations, calculations, code, workflow, data or Pine changes. Proposal only; no method approved.


## 2026-12-28 — Post-boundary detector re-arming alternatives recorded (proposal only)

- Separated outcome censoring for an existing raw event from detector reset/re-arming for future raw emissions. A single boundary can affect both populations independently.
- Source audit confirms baseline simulator main SHA d7d9950e3087cb84daf185a3caf2465c2425bdae resets UP/DOWN armed flags to true on a 4H discontinuity and skips that candle. After a fresh lookback, the first eligible outside close is necessarily a close-to-close cross of its current prior-channel boundary under valid OHLC geometry, because the preceding candle is included. The source does not require a separately processed post-gap in-channel detector evaluation before that first emission.
- Recorded D0 current-source reset-and-arm; D1 reset disarmed until an in-channel close re-arms; D2 explicit fresh in-segment crossing; D3 carry prior state across boundary (not a defensible default because unseen re-arm conditions may have occurred).
- D0 preserves historical reset-and-arm behavior and permits the first eligible post-gap close-to-close crossing without a separately processed in-segment re-arm evaluation. D1 requires an evaluated in-channel close after the boundary before a later emission. D2's close-to-close crossing inequalities are already implied by valid OHLC geometry and the prior-N window; they add an audit invariant, not a distinct detector, unless paired with an additional state/segment rule. No policy selected.
- Full-duration validation must treat shortened on-grid candles as boundaries even though OpenTime continuity alone cannot detect them.
- Added mirrored UP/DOWN transition fixtures and required audit fields for segment, lookback validity, channel relation, armed state, transition, event identity and boundary reason. Detector state must be frozen independently of later entry/ATR/outcome censoring.
- No event counts, tests, simulations, code, workflow, data or Pine changes. Proposal only.


## 2026-12-28 — Detector opportunity and state-transition accounting formalized (proposal only)

- Expressed audited baseline detector state in directional notation. For valid evaluation t, prior channel is built from preceding N contiguous candles; UP re-arm side is close <= upper and outside condition close > upper; DOWN re-arm side is close >= lower and outside condition close < lower.
- With armed-before state A, raw emission is A times the direction's outside-condition indicator. After each valid evaluation, armed-after equals the direction's re-arm-side indicator. This reproduces the source's independent UP/DOWN armed flags on valid evaluations.
- Partitioned every direction-specific valid evaluation into exactly one of four transitions: armed-inside/no emission; armed-outside/emission; disarmed-inside/re-arm; disarmed-outside/suppressed. Count identities: directional evaluations equal the sum of these four; outside conditions equal emissions plus suppressed outside conditions; armed and disarmed opportunities partition evaluations.
- Each valid candle creates one UP and one DOWN directional evaluation; directional counts must not be mistaken for unique candle counts. With valid channel geometry upper >= lower, simultaneous UP and DOWN outside conditions/emissions are impossible; any dual emission is an invariant failure.
- Distinguished no-opportunity rows (initial warm-up, post-boundary warm-up, boundary skip, invalid source) from valid evaluations with no emission. Disarmed-suppressed outside conditions are evaluated states, not missing data.
- Required candle-level transition records as well as event-level emission records, state-sequence reconciliation within segments, and explicit boundary/reset records. Reconciliation precedes entry/ATR/outcome gates; detector opportunity counts are not first-touch denominators.
- Current source semantics are documented, not approved for new research. D0 versus D1 remains open; D2 is an audit invariant rather than a distinct policy. Full-duration validation, equality/precision and invalid-row behavior also remain open.
- No state reconstruction, counts, event ledger, tests, simulations, calculations, code, workflow, data or Pine changes. Proposal only.


## 2026-12-28 — Moving Donchian boundary does not create a false outside-close emission (read-only correction)

- Audited the exact baseline source against the proposed concern that a rolling Donchian boundary might move around an already-outside close and produce an UP/DOWN emission without a fresh crossing.
- For evaluation (t), the source's prior-(N) window includes candle (t-1) and excludes candle (t). Valid OHLC geometry therefore gives (U_t\ge H_{t-1}\ge C_{t-1}) and (L_t\le L_{t-1}\le C_{t-1}).
- Since UP emission requires (C_t>U_t), every valid UP emission satisfies (C_{t-1}\le U_t<C_t). Since DOWN emission requires (C_t<L_t), every valid DOWN emission satisfies (C_t<L_t\le C_{t-1}). A valid contiguous raw emission is necessarily a close-to-close crossing of its current prior-channel boundary. The boundary cannot move below the preceding close (UP) or above it (DOWN), because the preceding candle is part of the channel.
- The concern is narrower and applies to re-arming, not emission: an UP close can remain above the previous channel upper while the newly rolled upper expands to contain that close, re-arming the detector without a pullback below the old boundary. The mirrored DOWN case is possible. A later signal still requires a fresh crossing of its own current boundary.
- Correct interpretation: this is a rolling-channel re-arm rule, not a fixed-level re-cross rule. Re-arm may be due to price retracement, boundary expansion, or both; current source does not attribute the cause. Do not label such later emissions as boundary-created false breakouts.
- The proof assumes valid candle geometry, a contiguous evaluation, and inclusion of the immediately preceding candle in the lookback. Existing parser/data-quality concerns remain: malformed rows are silently filtered; shortened candles are not recognized by OpenTime-only continuity.
- Proposed future invariant for an audited event ledger: UP (C_{t-1}\le U_t<C_t); DOWN (C_t<L_t\le C_{t-1}). A violation should trigger data/implementation review, not be normalized away.
- No detector change, event reconstruction, counts, market-data calculation, tests, simulations, code, workflow, data or Pine changes. This is a source-semantics correction, not approval of a new detector methodology.


## 2026-12-28 — D0/D1 state convergence and bounded event-population difference (proposal only)

- Formalized D0 versus D1 at the first valid evaluation (t_0) after a boundary and complete lookback rebuild. D0 initializes armed; D1 initializes disarmed. Both use the ordinary source state update after evaluating (t_0): armed-after equals the current close's re-arm-side indicator.
- For each direction, if the first close is inside/on the current channel, neither policy emits and both become armed. If outside, D0 emits once and becomes disarmed; D1 suppresses and remains disarmed. In either case, their armed-after states are identical after that first evaluation.
- Since all subsequent valid inputs and states are then identical, all later transitions and emissions within the segment are identical. D0-D1 raw emission difference per direction/segment is exactly one if the first eligible close is outside for that direction, otherwise zero.
- With valid (U\ge L), the first evaluation cannot be simultaneously outside UP and DOWN. D0 can therefore contribute at most one additional raw event total per rebuilt segment per asset/lookback, not two directional events.
- D1's effect is limited to suppressing the first post-boundary crossing when that first eligible evaluation is outside. It does not suppress later ordinary crossings after the state update; both policies share the same later re-arm and emission sequence. The difference can still alter raw-event denominator, event timing, split assignment and measured outcome mix. No empirical magnitude was calculated.
- This exact convergence assumes D1 remains disarmed through warm-up but processes the first valid evaluation with the same ordinary update as D0. A variant that ignores the first evaluation until a later in-channel close is a different policy and must be separately named.
- D2 crossing inequalities remain implied by valid OHLC geometry and prior-N inclusion; they do not define a distinct detector without an additional state/segment condition. D3 carry-over remains unsupported as a default because unseen state transitions may have occurred during the boundary.
- Scope excludes the unresolved initial dataset-origin rule, full-duration validator, partial/invalid-row policy, equality/precision, lookback selection and detector version. D0/D1 comparison requires these to be held identical.
- If later authorized, audit first eligible evaluation status and D0-only event IDs per segment, then assert state/emission identity from the second valid evaluation onward. No state reconstruction or event count was run.
- No policy selected or approved; no market-data calculations, tests, simulations, code, workflow, data or Pine changes.


## 2026-12-28 — Left-truncated dataset-origin initialization remains a separate policy (proposal only)

- Baseline source initializes both directional armed flags to true before its first evaluation. The first evaluation occurs only after N prior candles are available; the current signal candle is excluded and the immediately preceding candle is included in the channel.
- With valid OHLC geometry, a first-evaluation outside close is necessarily a close-to-close crossing of its current prior-channel boundary. What is unknown at the dataset's left edge is the detector state before the available history, not whether the current close crossed its channel.
- Distinguished the initial dataset origin from internal gap/partial/invalid boundaries. It is left-truncated state history; do not infer an unobserved prehistory or treat the file's first row as a market re-entry.
- Candidate I0 initializes armed, matching source. Candidate I1 initializes disarmed until an in-channel evaluation. Because both use the same state-after update on the first valid evaluation, their state sequences converge immediately afterward; only a first-evaluation outside close can create a difference, bounded to one raw event total per asset/lookback under valid channel geometry.
- I0/I1 startup choice is separate from D0/D1 internal-boundary choice. If selected differently, first segment and later segments have intentionally different initialization rules and must be reported separately.
- The current parser silently filters invalid rows and sorts accepted candles, so a future source-row audit must establish the true first valid segment origin before applying either startup policy.
- No policy selected, no market-data state reconstruction/counts, and no calculations/tests/simulations/code/workflow/data/Pine changes.

## 2026-12-28 — Source-row and 4H-series boundary taxonomy recorded (proposal only)

- Separated source-row audit, feature-family eligibility, chronological series construction, detector/indicator state and outcome follow-up. A rejected row is not itself a complete reset policy; detector reset and event censoring remain separate decisions.
- Classified the cases separately: missing expected slot; malformed row with parseable timestamp; unparseable timestamp; invalid OHLC/geometry; volume-only defect; shortened/partial interval; missing/invalid duration metadata; overlong/impossible duration; duplicate OpenTime; off-grid OpenTime; and out-of-order source rows.
- Proposed full Binance 4H duration as CloseTime = OpenTime + 14,400,000 - 1 ms, respecting inclusive close time. Earlier CloseTime is partial; missing/unparseable CloseTime is unknown duration, not presumed full. Not approved.
- Candidate treatment: missing slot, invalid price candle, partial interval, unresolved duplicate and off-grid timestamp create price-series boundaries; out-of-order rows are recorded as a source-order defect and may be sorted only after uniqueness/validity audit; volume-only defects may preserve an otherwise valid price candle for price-only work while excluding it from volume/flow. All are proposals, not selected policy.
- Required reconciliation distinction: source rows rejected and expected grid slots unavailable are separate counts; an invalid row with a known timestamp and the resulting absent slot must not be double-counted as two rejected source rows.
- Reaffirmed effects: rolling indicators and detector lookbacks rebuild inside segments; first post-boundary evaluation requires a complete in-segment lookback; D0/D1 reset remains open; initial dataset origin remains separate; boundaries inside existing event horizons follow unresolved censoring Candidate A/B.
- Confirmed source paths and limitations: baseline and regime-matched parsers silently filter/sort, ignore CloseTime and omit geometry/grid/duplicate validation; price parser finite-volume gate can discard a price-valid row. DOWN, trailing, shared-capital and ablation parsers share OpenTime-only continuity and no full-duration enforcement. Python candlestick parser filters OHLC/volume and sorts but also ignores duration/geometry. SOL forward collector retains CloseTime but does not enforce full duration or geometry; its workflow was not changed. The public-depth source validator is not a candle validator; selected-record verifier is not a full-file validator and its OpenTime Maps can overwrite duplicates.
- No boundary policy, parser, validator, collector, workflow, market data, event ledger, test, simulation, calculation or Pine implementation approved or changed. Proposal only.

## 2026-12-28 — BTC zero-volume record is also zero-duration (DATA-01 clarification)

- Inspected the exact BTCUSDT CSV row at OpenTime 2017-09-06T16:00:00 UTC: OHLC all equal 4619.43000000; CloseTime equals OpenTime; base volume = 0, quote volume = 0 and trades = 0.
- Corrected the classification: this is not a volume-only defect. It is a zero-duration/invalid-duration row and must be assessed under the duration/segment policy before volume eligibility.
- Baseline and evidence-ablation parsers accept zero volume as finite, ignore CloseTime and use OpenTime spacing; therefore they can include this row as a full 4H price and volume observation. Its potential effect is broader than the volume feature.
- Candidate corrected treatment is exclusion from full-bar price and flow inputs with a segment boundary and fresh rolling warm-up. Not approved; no recalculation, parser, data, workflow or Pine changes.

## 2026-12-28 — Cross-script volume-field eligibility audit recorded (read-only)

- Confirmed the historical JavaScript parser family (baseline, regime-matched, DOWN, trailing, shared-capital, evidence-ablation) requires finite volume but does not require non-negative volume. Non-finite volume can drop a price-valid row; negative finite volume would pass.
- Confirmed the Python six-bar parser requires finite, non-negative volume, so negative/non-finite volume drops the whole price row.
- Confirmed the SOL forward collector's row filter checks OpenTime and positive finite OHLC but not volume validity; its current signal logic does not use volume.
- Zero volume passes all these acceptance rules. The sole audited BTC zero-volume/zero-trade row is also zero-duration, and no parser validates that duration; see the preceding DATA-01 clarification.
- The audited snapshots contain no negative, blank or non-finite base/quote volume rows, so this establishes inconsistent parser contracts, not a measured result difference. A corrected pipeline should separate price eligibility from volume/flow eligibility after row/duration validation.
- No volume results recalculated and no source, data, workflow or Pine changes.

## 2026-12-28 — Zero-duration BTC row downstream feature pathways mapped (read-only)

- Traced the accepted 2017-09-06 16:00 UTC zero-duration BTC row through source code: baseline Donchian detector; regime-matched Wilder TR/DM/ATR/DI/ADX and relative ATR; evidence-ablation ATR/relative ATR, Donchian, candle body/range and 20-row volume-ratio inputs; trailing-exit ATR(14), Donchian and signal-time initial-stop input; DOWN/shared-capital Donchian and regime context; and Python six-bar candle/trend calculations.
- In evidence ablation, the row's zero volume can enter the prior-20-volume mean for later events or be the current signal candle's volume numerator. This is not limited to one volume-only outcome.
- These are code-path implications, not reconstructed affected events or quantified bias. No rolling values, event populations, trades or results were recalculated; no policy or code change.

## 2026-12-28 — Shortened/invalid-duration candles and first-touch population pathways (read-only; policy open)

- Confirmed no dedicated first-touch, ATR-target, target-reach or barrier-outcome implementation exists in the current main source tree. Historical baseline/ablation scripts are fixed-horizon trade-return studies, not first-touch ledgers. Historical 378/376 first-touch figures remain exploratory and unreproducible from a recovered ledger/generator.
- Because shortened rows retain normal 4H OpenTimes, historical parsers accept them and OpenTime-only continuity treats them as full candles. This can affect prior-N Donchian channels, the partial row's own detector close/raw emission, ATR and regime history, next-open entry/outcome OHLC, and candle/stop/wick measures. No affected event or numerical impact was reconstructed.
- Mapped the first-touch stages: source validation, segment, detector lookback, signal close, raw event, split, next-open reference, ATR, outcome horizon, label, and random candidate eligibility. Full-duration validity must be checked separately from timestamp spacing.
- Separated next-open price availability from entry-candle full-range validity and full-H outcome completeness. Under Candidate A, all H outcome candles (including entry candle) must be full-duration and same-segment/split. Under Candidate B, a unique touch observed before interruption may remain known; an unresolved event at interruption is right-censored, never N. A partial signal candle is not a completed-close detector evaluation.
- ATR[i-1] does not eliminate contamination if earlier partial bars entered the ATR seed/smoothing history. Validate segments before ATR initialization and restart warm-up inside each approved segment.
- Random schedules must share corrected timestamp-specific gates with actual events; symmetric OpenTime-only eligibility does not fix partial-candle contamination. Existing non-overlap schedule null remains a separate estimand mismatch for overlapping per-signal first-touch.
- Added event-ledger reconciliation fields for source provenance, duration/geometry, segment/boundary, lookback/ATR, entry reference/range, per-horizon row status, split containment, touch/censor state and random-candidate eligibility.
- No labels, counts, ATR values, affected-event lists, backtests, simulations, calculations, scripts, validators, workflows, market data or Pine code. Candidate A/B and all boundary policies remain unapproved.

### 2026-12-28 — Boundary location versus raw-event retention precedence (proposal refinement)

- Clarified that "retain raw events" applies only after a valid detector opportunity emits. A partial/invalid signal candle or partial/invalid row in the prior-N detector lookback cannot produce an eligible raw emission under the proposed full-bar segment contract; those rows remain in the source audit/opportunity-exclusion ledger.
- A valid raw event is retained if a later next-open, ATR, entry-candle, outcome-horizon or split gate fails. Those are downstream measurement dispositions, not reasons to erase the raw event.
- Separated a partial entry candle's observed open from full-range outcome validity. Candidate A excludes incomplete H paths; Candidate B may retain a unique observed touch before interruption and right-censors unresolved follow-up.
- Clarified that ATR failure is downstream of the raw detector when ATR only scales outcome barriers. If the approved shared price-segment policy makes the partial row a hard boundary, both Donchian and ATR histories must rebuild; independent feature-family segments would be a distinct explicit architecture.
- Proposed primary disposition as first failed required measurement stage, with all secondary flags retained and no double-counting. Candidate A and B handle early touches followed by later boundaries differently. The exact stage order remains open.
- No event-level dispositions, counts, labels, ATR values, calculations, tests, simulations, code or data changes.


## 2026-12-28 — Shared price-series boundary with feature-specific readiness (proposal only)

- Read-only source audit covered baseline Donchian, regime-matched Wilder ATR/+DI/-DI/ADX/relative ATR, evidence-ablation ATR/relative ATR and the six-bar parser's contiguous-segment logic. Current parsers use OpenTime spacing and do not enforce full candle duration; this note is a proposed corrected dependency contract, not a description of current enforcement.
- Candidate: one validated OHLC price-series segment shared by Donchian and ATR. A price-integrity defect ends the segment; no OHLC-derived feature bridges it. Donchian and ATR then regain readiness independently. Donchian needs a complete in-segment prior-N lookback plus a completed valid signal candle. Wilder ATR restarts its seed/smoothing state and needs its own in-segment true-range seed (14 observations in the audited implementation). A valid Donchian evaluation does not imply ATR readiness.
- Regime classification adds further readiness: the audited code seeds/smooths directional movement and ADX and requires 20 prior ATR observations for relative ATR. These are feature readiness conditions within the same price segment, not separate price-series segment identities.
- Volume/flow remains a separate quality stream. A full-duration, valid-geometry OHLC row with a volume-only defect can remain available to price-only features while being excluded from volume-derived features. Volume rolling history must independently require valid observations; do not substitute zero or silently skip a missing volume observation. Partial/zero-duration OHLC rows are price-integrity defects before any volume-only classification.
- Fully independent Donchian and ATR price segments were considered but are not preferred: observed defects affect the underlying OHLC observation, so allowing one price feature to bridge a row another rejects creates inconsistent price histories. A downstream ATR-unavailable state may prevent ATR-scaled measurement while preserving an otherwise valid Donchian raw event; it must not erase the event.
- Still open: exact row/segment validation policy; unknown CloseTime treatment; duplicate/off-grid handling; D0/D1 reset; dataset-origin initialization; ATR seed/readiness and any stabilization requirement; equality/precision. No arbitrary Wilder “forgetting” period is assumed.
- Proposal only. No calculations, labels, counts, tests, simulations, code, validator, workflow, data or Pine changes; no policy approved.

## 2026-12-28 — Post-boundary Donchian, ATR and regime warm-up offsets derived from source (read-only)

- Let a new validated price segment start at row s. The audited Donchian detector first evaluates at s+N: rows s..s+N-1 form the prior-N channel and s+N is the completed signal candle.
- In the audited Wilder ATR(14) loop, row s is skipped because no prior in-segment close exists. TR observations begin at s+1; the 14th is at s+14, so first ATR is s+14. First signal index with a pre-signal ATR[i-1] reference is s+15. ATR[i] first exists at s+14 but includes the signal candle's TR; ATR anchor selection for first-touch remains unapproved.
- Regime implementation: first smoothed TR/+DM/-DM state at s+14; 14 DX observations run s+14..s+27, first ADX at s+27; 20 prior ATR observations are available for relative ATR at s+34. Because both ADX and relative ATR are required, first regime label is s+34. A strictly pre-signal regime[i-1] first becomes available for signal i=s+35. Existing regime[i] conditioning at i=s+34 includes the completed signal candle and represents a different conditioning choice.
- Volume ratio in evidence ablation uses current signal volume divided by the previous 20 row-volume mean. Under a future quality contract, all 20 prior observations and the current observation must be flow-valid. Existing JS parsing checks finite volume but not non-negative volume. Price continuity and Donchian lookback do not establish flow validity.
- Therefore readiness is feature-specific within the shared price segment: Donchian can be ready before ATR; ATR before regime labels; and volume ratio has its own flow-quality gate. Preserve a valid raw Donchian event if downstream ATR/regime context is unavailable; do not fabricate a feature value or erase the raw event.
- These are source-derived index offsets, not empirical measurements or approved protocols. No additional Wilder burn-in is assumed. No calculations on market data, event labels/counts, tests, simulations, code, validators, workflows, data or Pine changes.


## 2026-12-28 — ATR reference and actual/random eligibility symmetry audit (read-only; no policy selected)

- Re-inspected regime-matched source blob `dcf0e37d3367df236977f43b23f0237782b20b38`. `calculateRegimes` processes row i's OHLC to compute TR, directional movement, Wilder ATR/DI/ADX and relative ATR, then stores `regimes[i]`. Both `actualStarts` and `candidatesFor` use `regimes[i]`; therefore the regime includes the completed signal candle. This is causal at signal close, but not strictly pre-signal. It can condition on information from the same candle that generated the breakout and changes the estimand for incremental trigger value.
- A pre-signal sensitivity would use `regimes[i-1]` on both actual and random timestamps. The source-derived first eligible signal moves from s+34 to s+35 after a clean segment start s. This is a separate methodology; historical current-row results must retain their original label and must not be represented as pre-signal conditioned.
- The benchmark's current-row ATR/relative-ATR regime calculation is not the first-touch barrier ATR. For a first-touch signal at i and next-open entry i+1, `ATR[i-1]` excludes the signal candle's TR; `ATR[i]` includes it. Earlier partial/invalid rows can contaminate either recursive history unless segment validation precedes ATR initialization. No ATR anchor or barrier convention was approved by the PDF or by the user.
- Compared existing timestamp gates. Actual and random candidate timestamps both require a regime label, contiguous prior-N-plus-signal window `i-N..i`, contiguous signal/entry/outcome path `i-1..i+horizon`, split/horizon eligibility, and positive entry/exit prices (the last is implied by the current parser). Actuals add direction-specific detector-event membership; random candidates intentionally include any eligible timestamp, not only breakout events. Thus each accepted actual timestamp is eligible in the generic random pool, with the same `regimes[i]` label.
- Existing schedule spacing is also aligned: actual selection rejects `i < busy` and advances busy to accepted i+horizon; DP random selection advances to the first candidate at index >= i+horizon. Both permit the same boundary spacing and enforce non-overlapping fixed-horizon positions. This is a valid description of the existing one-position-at-a-time benchmark, not a valid default for the proposed overlapping per-signal first-touch population.
- Code-level symmetry does not establish exchangeability and does not fix shared upstream data defects: parsers silently filter/sort, use OpenTime-only continuity, and do not enforce CloseTime/full-duration validity. Identical flawed gates remain flawed.
- Decision status: preserve historical regime-matched results as contemporaneous-signal-candle conditioned and non-overlapping. Treat `regimes[i-1]` as an unapproved pre-signal sensitivity. For first-touch, specify and approve ATR anchor, regime timing, duration/segment, censoring, overlap and event-level random eligibility before any calculations or implementation. No formulas or policies selected.
- No data calculations, event counts/labels, ATR values, benchmark execution, tests, simulations, code, validator, workflow, market data or Pine changes. Source inspection and documentation only.

## 2026-12-28 — First-touch actual/random eligibility contract audit (proposal only)

- Specified the intended contrast: a conditional timing benchmark compares valid raw detector events with alternative eligible timestamps; random timestamps are not required to be Donchian breakouts, or the trigger contrast would disappear. Random schedule positions inherit the actual event sequence's direction and approved context labels.
- Keep separate populations: all valid detector raw emissions; measured actual events passing the selected observation contract; and generic random candidate timestamp slots passing the same outcome-independent gates. Raw events failing ATR, entry, split or outcome-observation gates remain in the raw ledger with stage-specific disposition; they are not silently deleted or recoded.
- Generic actual/random gates must match: valid completed signal candle and prior Donchian history; valid next-open reference; approved ATR readiness/anchor if ATR-scaled; approved regime readiness/index if regime-matched; signal split; and the selected Candidate A/B observation contract. Every actual measured timestamp must exist in the random pool with identical direction slot and context. A mismatch is a protocol failure.
- For a combined UP/DOWN event sequence, match ordered direction/context labels jointly, rather than sampling independent direction schedules that could select two hypothetical events at one timestamp. Require strictly increasing, unique selected timestamps. Distinct events may have overlapping outcome windows in the primary per-signal population.
- Remove fixed-horizon busy/spacing constraints from the primary overlapping first-touch schedule. Existing DP's horizon spacing belongs to the historical one-position-at-a-time portfolio estimand. Keep any execution/cooldown-constrained population separately named. The no-spacing exact-count/exact-label chronological recurrence previously documented is a candidate only; no implementation authorized.
- Candidate A complete-case: require valid full H follow-up, entry, same-segment and same-split before measurement inclusion; do not use F/A/U/N outcomes to choose candidates. Incomplete paths are explicitly censored/excluded from that fixed-H denominator, never N. This is a complete-case estimand with possible availability-selection bias; actual/random must share the gate.
- Candidate B stopping-time: include eligible opportunities without requiring full H in advance; retain a unique F/A touch observed before a later boundary; unresolved follow-up is right-censored at first invalid/missing/partial/split boundary or H. Do not drop censored events or encode them N. Requires a declared time-to-event/competing-risk or justified censoring-adjusted estimator and censoring assumptions; none approved.
- Split is assigned by signal timestamp, while entry and outcome observations must remain within that split. Candidate A excludes a path crossing the split boundary; Candidate B can retain a known pre-boundary touch and censor unresolved follow-up if approved. A partial signal candle cannot emit a valid raw event; a partial prior lookback row blocks Donchian readiness until lookback rebuilds. Next-open entry reference is separate from entry-candle range validity.
- ATR and regime context must be available from information no later than the declared conditioning time. ATR[i-1] and regimes[i-1] are pre-signal candidates; ATR[i] and regimes[i] are contemporaneous completed-signal-candle choices. Any selected convention must be identical for actual/random timestamps and accurately named.
- Candidate pool must not be filtered by future return, barrier touch, favourable/adverse outcome or MAE/MFE. Candidate A may gate on full-path data validity only; Candidate B handles incomplete follow-up as censoring. Matching is not exchangeability; segment/calendar clustering and residual context remain.
- Feasibility checks before any draw: every actual measured event appears in the generic pool; unique chronological timestamps; exact event count and ordered direction/context labels; all candidate slots satisfy identical gates; report feasible support and diagnostics. Zero support is inconsistency; tiny support is inconclusive. Never relax gates to force a result.
- No choice approved for Candidate A/B, ATR anchor, regime timing, estimator, split policy or sampler. No calculations, outcomes, event counts, schedules, simulations, tests, code, validators, workflows, data or Pine changes.


## 2026-12-28 — Candidate B censoring and competing-risk estimator audit (read-only; choices open)

### Event process and time scale

- Candidate B is a discrete-time, candle-indexed time-to-first-event process. Under the current unapproved first-touch candidate, the signal is completed at candle i, entry reference is the open of i+1, and observed outcome candles are i+1 through i+H. The time origin should be stated explicitly in any eventual protocol (signal time versus entry time); the measured barrier path begins from the next-open entry reference. Candle bins are the observable time resolution. OHLC does not reveal exact intrabar ordering or exact event time within a candle.
- Retain the existing proposed open-first rule: inspect each candle's open before its high/low range. A unique barrier crossed at the open is observed at that open; otherwise inspect the range. If both barriers are touched in the same candle range, classify U because OHLC cannot identify the order. This is a protocol candidate, not an approved implementation.

### Competing terminal events are not ordinary censoring

- Favourable F and adverse A are mutually exclusive first-event causes. Once F occurs, the opportunity is no longer at risk of a later first A; once A occurs, it is no longer at risk of a later first F. For the cumulative probability of favourable touch by time t, A is a competing event, not an independent right-censoring observation. Censoring A as if it could later have produced F would estimate a different and generally inflated net-risk quantity.
- U is a same-candle ambiguous first event, not a known F or A and not a later-resolvable state. Once U occurs, subsequent candles must not overwrite it. A candidate multi-cause presentation retains F, A and U as separate terminal causes, with U's cumulative incidence explicitly representing ambiguity. Alternative partial-identification bounds or sensitivity allocations of U to F/A would require a separately specified proposal. Do not assign U to either side by convention without approval.
- N is only an observed no-touch-through-H state: all H follow-up candles are valid and no F/A/U occurred. H is administrative end of observation, not an event cause. If the path reaches H unresolved, it is complete N. If a boundary interrupts follow-up before H and no F/A/U has occurred, the observation is right-censored at the last valid candle; it is not N.
- If a unique F or A occurs before a later missing/partial/split boundary, retain the already observed terminal event. If U occurs before a later boundary, retain U. A later boundary only censors an unresolved path; it cannot erase a known terminal state.

### Candidate estimator families and assumptions

- A discrete-time competing-risk cumulative-incidence estimator (Aalen–Johansen-style formulation adapted to candle intervals) is a candidate family for estimating cause-specific cumulative incidence of F, A and separately U in the presence of right-censored unresolved follow-up. It must respect discrete candle intervals and the actual open-first/range classification. No estimator has been implemented or selected.
- Cause-specific discrete-time hazards are another possible estimand: they describe the conditional hazard of a given cause among opportunities still event-free at each candle. A cause-specific hazard is not itself the cumulative probability of that cause by H. Its conversion to cumulative incidence must account for the competing causes and the risk-set transitions. Treating A as ordinary independent censoring for an F cumulative-incidence calculation is not acceptable.
- Inverse-probability-of-censoring weighting (IPCW) is a possible adjustment if censoring is conditionally independent given a declared set of pre-censoring covariates and censoring probabilities are estimable with adequate positivity. This requires a defensible censoring model, diagnostics, weight stability/truncation policy and sensitivity checks. Weighting does not correct dependence on unobserved market/path information.
- The current data audit does not establish non-informative censoring. Missing/shortened bars, exchange/data interruptions and split boundaries may cluster by calendar period, exchange condition, volatility or market stress. Such conditions may also alter barrier-touch behaviour. A right-censor label is bookkeeping, not evidence that the censoring mechanism is ignorable. If censoring remains informative after measured covariates, point identification may fail; sensitivity analysis or bounds may be needed, and an honest result may be inconclusive.

### Actual/random comparison implications

- Actual and random opportunities must share the same event-time origin, valid-bar boundaries, terminal-event rules, censoring timestamp, horizon, split handling and estimator. Candidate B must not filter candidate timestamps on future full-H availability, F/A/U, future return, MAE or MFE.
- Censoring is observed after timestamp selection. If actual and random schedules have different censoring incidence because their pre-signal contexts differ, an unadjusted comparison may confound trigger timing with follow-up availability. Pre-signal context matching and/or a justified conditional censoring model may be required. Do not use future censor status to select a more favourable random pool.
- Distinct events may have overlapping follow-up windows and share market shocks/segments. Event-level independence is not justified. Uncertainty must preserve the paired actual/random schedule comparison and relevant calendar/segment clustering. Block length, resampling unit, paired statistic and multiplicity treatment remain unselected; the earlier 48-bar ablation bootstrap and 28-day portfolio schedule blocks must not be imported by analogy.

### Open decisions and audit conclusion

- Still open: time origin (signal versus entry), exact candle-index convention, entry-candle open/range handling, terminal U reporting or bounds, H-end N rule, split-boundary censoring, censoring covariates and model, conditional-independence/positivity diagnostics, estimator family, weight policy if applicable, sensitivity/bounds, paired uncertainty and multiplicity handling.
- Candidate B is not yet implementable as a defensible probability comparison. The competing-risk structure and potentially informative censoring must be resolved before calculations. Candidate A remains a distinct complete-case estimand with its own availability-selection limitation; this audit does not select A instead.
- No data calculations, event counts/labels, estimator fitting, censoring model, schedules, simulations, tests, scripts, validators, workflows, market data or Pine code were created or changed. No methodology or formula is approved.


## 2026-12-28 — First-touch paired uncertainty and random-schedule inference audit (read-only; no method selected)

### Four different uncertainty layers

1. **Schedule-null variation:** variation in the outcome statistic over alternative eligible timestamp schedules, conditional on the observed price history, candidate universe, fixed ordered direction/context sequence, and all matching rules.
2. **Schedule Monte Carlo error:** numerical error from estimating that conditional schedule distribution using a finite number of sampled schedules rather than enumerating all feasible schedules.
3. **Historical-sample uncertainty:** variation in the first-touch estimand or actual-versus-null contrast across comparable market histories. This requires dependence-aware inference and cannot be inferred from the spread of random schedules alone.
4. **Censoring/identification uncertainty:** uncertainty or non-identification caused by incomplete follow-up and potentially informative censoring. A block bootstrap does not by itself repair missing-not-at-random outcomes.

These answer different questions and must be reported separately. A large number of random schedules reduces only Monte Carlo error in the conditional schedule distribution; it does not create more independent market histories or validate exchangeability.

### Existing schedule-randomization precedent

- Read-only source audit of scripts/run-regime-matched-random-benchmark.mjs (main blob dcf0e37d3367df236977f43b23f0237782b20b38) confirms that it constructs a feasible non-overlapping schedule model, counts feasible schedules in log space by dynamic programming, and samples 5,000 schedules with a deterministic seeded PRNG. It preserves exact trade count, ordered regime-label sequence, horizon and one-position-at-a-time spacing. This is schedule-null sampling conditional on the observed candidate universe, not historical-sample uncertainty.
- For first-touch, the corresponding candidate null would condition on the actual ordered direction/context sequence and the eligible timestamp pool, while permitting overlapping outcome windows if the primary estimand is per-signal. Its schedule statistic and feasible-schedule measure must be specified. If sampling is used, record seed, draw count, exceedances, feasible support/diagnostics and Monte Carlo error. Exact enumeration, if feasible, removes schedule Monte Carlo error but not inferential assumptions.
- A tail area from schedules generated by a constructed null is not automatically a formal randomization-test p-value. Formal randomization inference requires a defensible assignment/exchangeability argument for the actual schedule under the null. A deterministic price-based detector does not become a randomized assignment because alternative timestamps were sampled afterward. Unless that argument is established, label the result a conditional random-timing benchmark/tail area, not causal evidence or a guaranteed calibrated p-value.

### Existing bootstrap and calendar-block precedents are not transferable

- Direct source inspection of scripts/run-evidence-ablation.mjs (main blob 287e2bfbfec991833dd3bd3a34103ab559735644) shows its 48-row bootstrap maps observed baseline and filtered trade net returns into split-relative row blocks, draws common block indices for both groups, and calculates a difference in mean trade return. The implementation does not retain calendar slots with zero events and does not explicitly segment bootstrap blocks at invalid/missing timestamps. It estimates a different trade-weighted mean-return contrast, not the first-touch paired ratio or actual-versus-random per-signal contrast. The shared block draw is a useful pairing principle only; the code and 48-row length are not first-touch precedents.
- The 28-day UTC blocks in research-protocols/joint-cross-market-block-random-benchmark-v1.md are a conditional schedule-randomization constraint: preserve per-block counts and ordered regime labels, then draw eligible timestamps within blocks. They are not a confidence-interval bootstrap. Random timestamps are independently drawn by asset in that protocol, so it does not preserve exact cross-asset timestamp synchrony. Neither its block size nor its inferential role transfers to first-touch.

### Requirements for any future historical-sample uncertainty method

- Preserve calendar-time paired contributions, including zero-event slots within valid segments; do not resample completed event rows alone. For the primary per-event estimand, retain each eligible event's category and paired contribution at its signal slot, and preserve the complete time grid/validity mask so periods with no events remain distinguishable from unavailable periods.
- Resample the same contiguous calendar blocks for actual and comparator components. Every block must lie wholly within one validated price segment and one chronological split. No block may cross missing/invalid/shortened intervals or split boundaries; no circular end-to-start wrap. For a joint multi-market estimand, same sampled time blocks across assets are a candidate for preserving observed synchrony, but common-time eligibility and the target population would need separate definition; do not count assets as independent replications.
- Overlapping outcome windows induce shared-path dependence across event slots. Block adequacy must be stress-tested against H, event-arrival clusters, outcome-mark runs, the paired score/influence process and longer regime persistence. H alone is not a justified block length; neither a noisy ACF cutoff nor the existing 48-bar/28-day precedent can select it. Short blocks may sever dependence; long blocks may leave too few distinct/event-bearing blocks.
- If the random comparator is itself generated by constrained schedule sampling, a nested procedure may need to regenerate the feasible schedule distribution and recompute the same statistic within each resampled calendar history. Bootstrapping a precomputed random-schedule percentile, or treating thousands of schedules as independent historical replications, does not quantify historical-sample uncertainty. Exact nested design and calibration remain open.
- Preserve paired actual/comparator contributions under each replicate so shared market shocks are not treated as independent samples. Recompute the target ratio/contrast in each replicate. Explicitly handle zero-event/zero-denominator and degenerate replicates; never silently delete them, add epsilon, or invent a finite statistic. Report event-bearing block count and concentration; if support is too weak, report descriptive results and inconclusive inference rather than shortening blocks to create apparent replication.
- Report schedule Monte Carlo error, historical-sample uncertainty, censoring sensitivity and support diagnostics separately. No single interval combines all four layers automatically.

### Audit conclusion

- The first-touch uncertainty design must distinguish a conditional schedule-null distribution from historical-sample inference and from censoring identification. Existing 5,000-schedule randomization, 48-row paired trade bootstrap and 28-day portfolio blocks answer different questions.
- No schedule statistic, formal randomization test, exchangeability claim, bootstrap family, block length, nested resampling procedure, zero-denominator rule or interval is selected or approved. Simulation calibration remains necessary before any candidate is implemented.
- Read-only source/protocol audit only. No event data, schedules, schedule draws, ACFs, bootstrap, simulations, tests, calculations, scripts, workflows, market data or Pine changes.


## 2026-12-29 — First-touch comparison statistic and estimand audit (read-only; no statistic selected)


### 5.12 First-touch comparison statistic and estimand audit (read-only; no statistic selected)

#### Keep the research question at the per-signal level

- The indicator research question is whether a structural event provides useful directional price-path information after its signal candle. The primary population under consideration is therefore **measurement-eligible signal opportunities**, one record per market × lookback × direction × signal timestamp, including distinct events whose future outcome windows overlap. This is not the same question as whether a one-position-at-a-time portfolio compounds faster than a random portfolio.
- Four quantities must not be substituted for one another: (1) per-signal first-touch incidence; (2) conditional resolved-touch share among only unambiguous F/A first touches; (3) event-level return or normalized excursion under a separately defined price/execution convention; and (4) schedule/portfolio outcome involving non-overlap, capital constraints, compounding and position availability. Each answers a different question.
- The historical regime-matched fixed-horizon benchmark is a non-overlapping one-position-at-a-time portfolio schedule. Its compounded return and random-schedule tail cannot be reused as the primary first-touch per-signal statistic. Any non-overlap first-touch subset must be separately labelled secondary and must not replace or filter the overlapping per-signal population.

#### Outcome vector and denominator

- For each eligible signal and each declared barrier distance/horizon, preserve the mutually exclusive terminal categories already defined in the first-touch audit: F (favourable first touch), A (adverse first touch), U (same-candle dual-touch ambiguity), N (valid full-H no touch), and C (unresolved right-censoring before H, where the selected censoring design permits it). C is not a terminal outcome category and must not be folded into N.
- A transparent descriptive summary is the category-incidence vector (F, A, U, N) over the explicitly stated observed denominator, accompanied by censoring count/time and denominator accounting. For complete-case Candidate A, denominator is only eligible fully observed paths and C/incomplete paths are excluded with reasons; this estimates a complete-path conditional quantity and may have availability-selection bias. For Candidate B, censored unresolved paths remain represented through the chosen competing-risk/time-to-event estimator; raw category proportions among observed complete cases are not a substitute.
- The earlier candidate scalar F rate minus A rate (equivalently the proposed per-slot +1/-1/0 score) is **not approved**. Although it keeps U/N at zero in the denominator under Candidate A, it collapses distinct F/A/U/N incidence changes into one number and implicitly treats an increase in F as offsettable by an increase in A. It can conceal materially different outcome distributions. No utility weights or scalar loss have been authorized.
- The conditional F share among F/A only can be reported as a secondary descriptive quantity, but it must be labelled “among unambiguous directional first touches”; it must not be presented as the unconditional probability of favourable touch by H. The F and A cumulative-incidence curves over candle time, with U separately reported, preserve timing information that a single endpoint share discards.

#### Actual-versus-random comparison

- For every actual event schedule and each eligible alternative schedule, calculate the same per-signal outcome vector using the same event-time origin, barrier definition, H, open-first/OHLC classification, censoring policy, split and segment rules. Preserve the actual ordered direction/context labels on random timestamps. The random timestamp is an alternative measurement time assigned the event's direction; it is not asserted to be a detector breakout.
- Report UP and DOWN separately. A direction-adjusted barrier definition can make “favourable” consistently mean movement in the hypothesized direction, but pooling UP and DOWN can still hide opposite market behaviour and different hypotheses. Any cross-direction summary is secondary and must show both direction-specific components and their denominators. Keep markets and lookbacks visible as well; do not let a pooled count-weighted total allow the highest-event market/configuration to dominate silently.
- The comparison is conditional on the declared candidate pool and matched sequence. It asks whether observed detector-event timestamps have a different first-touch outcome distribution from alternative eligible times carrying the same direction/context sequence. It does not isolate the value of the detector's direction assignment, prove causal trigger value, or establish exchangeability. Broad regime-label matching does not control every within-regime or calendar-time difference.
- A schedule-level result should retain the vector of category counts/rates, not replace it with compounded return or a mean of per-event returns. If the intended question is instead a single-position execution strategy, define that as a separate estimand with its own non-overlap/position rules and costs.

#### Statistical comparison, multiplicity and reporting

- A vector comparison creates multiple related components (F, A, U, N; potentially time-specific cumulative incidence, directions, distances, horizons, markets and lookbacks). Component-wise random-distribution ranks or tail areas can be descriptive, but selecting the most favourable component after inspection creates multiplicity. The complete primary family and directional alternatives must be fixed before any outcome calculation.
- A single scalar randomization statistic would require a justified loss/utility function or a predeclared multivariate test. Assigning F=+1, A=-1, U=N=0 is one possible utility choice, not a neutral mathematical fact; it discards category detail and requires explicit rationale and user approval. A multivariate maximum-statistic or closed-testing approach is a possible family-wise method, but its null construction and calibration would need to be specified and simulated before use. No such procedure is selected.
- Do not combine marginal p-values or medians into an improvised overall statistic. Do not claim a formal randomization p-value unless conditional exchangeability is defensible; otherwise describe the result as a conditional random-timing benchmark distribution and empirical tail area. Schedule Monte Carlo precision, historical-sample uncertainty, censoring/identification sensitivity and multiplicity remain separate layers.
- A schedule's event count and ordered direction/context labels must be identical between actual and comparator. For each schedule, preserve the event-level category vector and denominators. If event windows overlap, dependence is expected and event rows are not independent replications. The calendar-time paired uncertainty design remains open.

#### Audit conclusion and open decisions

- The most faithful current reporting candidate is a **multi-category per-signal first-touch incidence summary**, with F/A/U/N kept distinct and censoring separately accounted for, plus time-to-event cumulative-incidence curves if Candidate B is ultimately chosen. This is a reporting candidate, not an approved estimator or final primary statistic.
- Still unresolved: Candidate A versus B; time origin and candle-index convention; barrier distances and ATR anchor; whether endpoint category incidence or full time-to-event curves are primary; estimator under censoring; how actual/random schedule-level vectors are compared; primary direction/market/lookback/horizon/distance family; multiplicity procedure; and whether any scalar utility is genuinely needed.
- No scalar score, probability estimator, multivariate test, p-value, event count, schedule, return, confidence interval, simulation, code, workflow, data or Pine change was produced. This was a source/protocol and estimand audit only; no methodology is approved.


## 2026-12-29 — Multivariate first-touch comparison and multiplicity audit (read-only; no method selected)


### 5.13 Multivariate F/A/U/N comparison and multiplicity audit (read-only; candidates not selected)

#### The outcome vector is compositional, not four independent endpoints

- For a fixed market × lookback × direction × distance × horizon and a specified denominator/estimator, the terminal category proportions p=(pF,pA,pU,pN) sum to one. Only three coordinates are free. A four-component covariance matrix is therefore singular in the ideal complete-category case; treating four category tests as independent duplicates information and can produce incoherent uncertainty.
- Censored observations are not a fifth terminal category unless a separately defined fixed-time estimand explicitly treats unresolved status as an observed state. Under a competing-risk/time-to-event estimand, censoring must be handled by the estimator and shown in follow-up diagnostics, not added to the terminal composition as if it were a market outcome.
- The composition also changes with the chosen denominator. Candidate A's complete-path composition is conditional on full follow-up and may be selected by data availability. Candidate B needs a censoring-aware cumulative-incidence estimator. The same vector notation does not make these estimands interchangeable.

#### Candidate omnibus comparisons and their trade-offs

- **Total-variation distance:** one-half the sum of absolute category-proportion differences between actual and random-reference distributions. It is a recognised distance between categorical distributions and does not assign a favourable/adverse utility score. However, it treats all probability-mass movement symmetrically, gives no direction to the difference, and can make a change in N look as important as a change in F. It is a possible descriptive discrepancy measure, not a selected primary statistic and not a calibrated test by itself.
- **Covariance-aware quadratic/Mahalanobis discrepancy:** compare the three-dimensional independent composition contrast against the schedule-null centre, using the null covariance (or a carefully justified regularized/generalized inverse). This accounts for correlation among category changes, but sparse categories, low schedule variation, near-singular covariance and unstable inverse estimates can dominate. The empirical null distribution of the same distance would need to be calibrated without reusing a biased in-sample centre/covariance naively. It can indicate an overall distribution departure but does not identify which category drives it.
- **Maximum standardized component discrepancy (max-T style):** standardize predeclared category contrasts by their schedule-null scale and take the maximum absolute deviation. This can retain component interpretation while controlling a predeclared family under a correctly generated joint null. It requires explicit treatment of zero/near-zero variance, sparse categories, scale estimation and joint dependence. Because the four raw proportions sum to one, use only three independent contrasts (or a mathematically equivalent constrained formulation); do not count all four as independent tests. The maximum statistic is a test construction, not a user-utility score, but it still needs calibration and a fixed family.
- **Multinomial likelihood/deviance approaches:** ordinary multinomial reference distributions assume independent categorical observations (or a specified sampling model). Overlapping event windows, shared candle paths, schedule constraints and censoring violate a naive iid multinomial interpretation. A likelihood-based statistic would need a defensible dependence-aware model or empirical schedule calibration; simply applying a textbook chi-square reference distribution is not justified.
- These candidates answer slightly different questions: overall categorical discrepancy, covariance-weighted departure, or largest component departure. None is selected. A scalar omnibus statistic is not automatically more objective than a scalar utility; its geometry, scaling, covariance estimate and calibration are design choices that must be justified.

#### Component interpretation and directional hypotheses

- Always accompany any omnibus result with the actual category vector, random-reference centre/distribution, component differences, denominators, censoring diagnostics and uncertainty/support information. An omnibus departure does not establish that favourable incidence improved; it could be driven by adverse, ambiguous or no-touch changes.
- If the substantive directional claim is specifically “favourable incidence is higher”, that is a predeclared one-component alternative on pF, with adverse incidence and U/N retained as essential companion outcomes. A one-sided pF test is not a substitute for the full distributional audit and must not be chosen after seeing which component looks strongest.
- A/F/U/N contrasts are dependent by construction. At fixed denominator, increasing one category requires at least one other category to decrease. Do not report four independent confidence intervals or four unadjusted p-values as though the outcomes were independent. If component-level inferential claims are desired, predeclare a reduced set of independent contrasts or use a joint max-statistic/closed-testing procedure; show all descriptive components regardless.
- Distance and horizon configurations are also dependent because the same event paths are reused and thresholds/windows are nested or overlapping. Use common event IDs and common random schedule draws wherever the eligibility design permits, so differences across distances are paired rather than contaminated by independent Monte Carlo noise. Horizon-specific eligibility can differ and must be documented rather than assumed paired.

#### Multiplicity across configurations requires a joint null, not merely a list of p-values

- A family spanning markets × lookbacks × directions × distances × horizons plus category contrasts can be very large. Holm can adjust a set of valid marginal p-values under arbitrary dependence, but it cannot make invalid marginal p-values valid, repair censoring/selection, or establish schedule exchangeability. It also does not provide a coherent global multivariate test by itself.
- A max-T/max-statistic family-wise procedure could preserve dependence and be less conservative than Bonferroni/Holm when a valid joint null is available. But its calibration requires joint replicate statistics across the entire predeclared family. Independently sampled random schedules for each configuration do not preserve cross-configuration dependence. Reusing a numeric seed is not enough; the joint draw mechanism must preserve the relevant shared event timestamps, price paths, common market-time shocks and any cross-asset dependence that belongs to the estimand.
- Some configurations have different candidate pools, horizons or schedule-feasibility constraints. The protocol must specify how a joint replicate is constructed when exact pairing is impossible, and whether the intended family is within one asset/configuration, across directions, or across all assets/configurations. A collection of unrelated per-configuration null draws cannot be retrofitted into a valid global max-T distribution.
- A time-block bootstrap could potentially supply joint historical replicates across outcomes/configurations, but the prior uncertainty audit already established that block length, segment handling, event-window dependence, zero-event periods, censoring and nested schedule regeneration remain unresolved. It cannot be presumed to solve multiplicity until its target and calibration are established.

#### Exchangeability and interpretation boundary

- Even a correctly calibrated joint schedule distribution remains a conditional random-timing benchmark unless the actual detector schedule is exchangeable with generated schedules under a defensible null. The detector timestamps are deterministically selected from price paths. A max-T statistic, Mahalanobis distance, total-variation distance or Holm adjustment does not fix that fundamental inferential limitation.
- Until a defensible exchangeability argument exists, report descriptive actual-versus-random vector differences and their position in the conditional benchmark distribution; do not label the resulting tail area a confirmatory p-value or claim family-wise type-I error control. Keep schedule Monte Carlo error, historical-sample uncertainty and censoring/identification sensitivity separate.

#### Audit conclusion and open decisions

- A multi-category per-signal outcome vector remains the clearest descriptive representation. Total variation, covariance-aware discrepancy and max-T are candidate comparison geometries; none has been chosen. Ordinary iid multinomial tests are not justified by the present dependent event design.
- Before any implementation or outcome calculation, the protocol still needs to fix: Candidate A/B and denominator; endpoint versus time-to-event estimand; whether the primary question is omnibus distributional departure or a specific favourable-incidence claim; independent contrasts; one primary family and its joint replicate construction; sparse/zero-variance handling; calibration and exchangeability interpretation; and paired historical uncertainty.
- No outcome data, schedules, category proportions, covariance matrices, distances, p-values, confidence intervals, simulations, code, workflow, market data or Pine changes were produced. This was a static methodology audit only. No statistic or testing method is approved.


## 2026-12-29 — Joint first-touch schedule construction audit (read-only; no method approved)

### Source audit

- Re-read `scripts/run-regime-matched-random-benchmark.mjs` (blob `dcf0e37d3367df236977f43b23f0237782b20b38`). Its DP sampler requires the next selected candidate index to be at least the current selected index plus the fixed holding horizon. It is a non-overlapping execution schedule, not an all-events per-signal schedule.
- The existing sampler matches the actual ordered regime-label sequence separately within each asset/lookback/horizon/direction configuration. It does not create one joint draw across distances/horizons/configurations. Reusing a seed across independent configuration samplers would not preserve common event identities or dependence.
- The 28-day cross-market portfolio protocol samples each asset independently and explicitly removes exact cross-asset timestamp synchrony. The evidence-ablation 48-bar bootstrap resamples existing trade-return blocks and is not a first-touch schedule/category bootstrap.

### Joint schedule requirements

- Primary per-signal population: preserve all distinct eligible events, including overlapping future outcome windows. Do not impose the existing horizon-based spacing. Any executable-position restriction belongs in a separate execution estimand.
- Preserve each actual event slot's identity and ordered direction/context label. Assign distinct, strictly increasing alternative timestamps to the ordered slots; do not resample direction independently, reorder slots, or reuse a timestamp. Actual timestamps must be represented in their own slot's generic candidate support.
- Candidate times are alternative measurement opportunities and need not themselves be detector emissions. Candidate eligibility must not use future outcomes, future returns, MAE/MFE, or future follow-up completeness.
- For distances evaluated on the same event slots, a common schedule draw should be evaluated on the same price paths at every distance. Independent per-distance draws cannot later be paired by replicate number.
- Horizon pairing depends on the unresolved observation contract. A pre-outcome Candidate-B-style population may allow common slots across H with horizon-specific censoring. Candidate-A complete-case populations can differ by H; forcing all H onto the longest-horizon complete-case intersection changes the shorter-H estimand and may create selection bias. Separate H-specific draws cannot support a paired global cross-H max-statistic without another justified joint construction.
- If no schedule satisfies exact count, ordered labels and unique chronological timestamps, report infeasibility; do not relax constraints to manufacture support. Required future diagnostics include candidate support, feasible-schedule count, unique schedules, duplicate rate, exact-actual frequency, timestamp displacement and numerical stability.

### Cross-market scope and conclusion

- The existing independent-by-asset 28-day benchmark is not a synchronous cross-market null. A synchronized construction would need a declared joint estimand and explicit treatment of asset listing histories, common calendar timestamps, missing/partial bars, segment boundaries and per-asset readiness. Forcing common timestamps without such a target may overconstrain and change the population.
- A within-asset joint family across compatible directions/configurations, with markets initially treated as separate strata, is a possible staged design; it is not approved. Cross-asset joint inference would require a separate synchronized construction if common shocks are part of the target.
- Exact label matching and paired draws preserve specified dependence but do not prove exchangeability between deterministic detector events and random candidate times.
- No calculations, schedules, candidate pools, outcome data, simulations, scripts, workflows, market data or Pine code were created or changed. No sampler, estimand, or inferential method is approved.


## 2026-12-29 — Ordered-slot sampler feasibility and configuration pairing (read-only; no method approved)

- A no-spacing ordered-slot sampler can conceptually use a log-space dynamic-programming recurrence: for slot k and candidate i, count schedules by adding skip-i schedules to take-i schedules when candidate i matches the slot's fixed direction/context label, then continue at candidate i+1. This enforces unique, strictly increasing timestamps while allowing overlapping future outcome windows. This is a design sketch only; it has not been coded or validated.
- The recurrence alone does not resolve slot-specific candidate supports, temporal/block restrictions, context matching, or cross-configuration pairing. Uniform sampling over feasible schedules is itself a design choice and is not automatically inherited from the older benchmark.
- Within a fixed event definition/lookback, different barrier distances share event identities and price paths; this is the clearest common-schedule family. Under pre-outcome Candidate-B-style eligibility, horizons may also share slots with horizon-specific censoring. Under Candidate A, eligibility can differ by H.
- Different Donchian lookbacks generally have different event identities, event counts and ordered labels. They cannot be paired slot-for-slot as if they were the same events. An intersection of detector events or candidate pools could change the estimand and has not been evaluated.
- Direction can be combined into one ordered UP/DOWN sequence for a fixed event definition, or treated as separate strata. Independent direction draws would not preserve cross-direction dependence or prevent timestamp collisions unless the joint construction explicitly handles them.
- A global max-statistic across lookbacks/directions requires a joint coupling over the shared calendar/price process. Separate configuration samplers with the same replicate numbers or seeds are not a joint null. A common candidate intersection may be overly restrictive and alter the target; no such design has been evaluated.
- Candidate staged scope for further review: one asset and one event definition/lookback, jointly across distances and potentially horizons if the observation contract permits; initially report other lookbacks/markets as separate descriptive strata. This is not approved and does not solve multiplicity across the full research family.
- No sampler, schedule counts, candidate pools, outcomes, simulations, code or methodology were created or approved.


## 2026-12-29 — Pattern-to-projection scope clarification (read-only; no method approved)

- The overall research goal includes technical measurements, selected pattern evidence and validated price projections. The recent first-touch schedule/multiplicity audits cover the projection-outcome and random-benchmark architecture; they do not complete pattern research or the final projection model.
- Existing six-candle study tested one specific combined pre-breakout filter: seven grouped TA-Lib pattern families in six completed 4H candles before an UP breakout. It retained about 30.3% of baseline opportunities; none of the 32 primary comparisons survived Holm correction, and no positive 95% paired-block bootstrap interval was observed. Decision remains: reject this combined filter from the indicator.
- That rejection does not prove every individual pattern is useless. The proposed 13-variant follow-up remains NOT APPROVED and must not be run until its methodology and trade-offs are presented and explicitly approved.
- The existing pattern study measured fixed-horizon trade returns for flagged UP breakouts; it did not establish pattern-conditioned first-touch probabilities, DOWN-pattern projections, standalone pattern forecasts, or a direct mapping from pattern names to target distances.
- To connect patterns to projections, future research must compare a predeclared technical-only baseline against the same baseline plus predeclared pattern/phase features on the same first-touch outcome definition and eligible population. Pattern definitions must be causal, completed by forecast time, and fixed before outcomes; setup/confirmation phases must not leak future candles. Report opportunity retention and all outcome categories, not only successful flagged events.
- Pattern variants × directions × distances × horizons form a dependent multiplicity family. Redundant patterns must not be stacked as independent evidence or arbitrary score increments. Only reproducible incremental value under appropriate out-of-sample and multiplicity safeguards can justify pattern context in the indicator.
- No pattern, pattern-to-target formula, target distance, target probability, or indicator feature is newly approved by this clarification.


## 2026-12-29 — Candidate support and temporal-constraint audit (read-only; no method approved)

- Exact ordered direction/context matching preserves composition and sequence, but not absolute calendar placement, local event clustering, within-regime intensity or longer market epochs. It is insufficient by itself to claim temporal dependence is controlled.
- Calendar-time strata could preserve event counts and ordered context labels within predeclared blocks, reducing movement between distant market epochs. The 28-day UTC design belongs to a separate shared-capital portfolio experiment. The proposed 14/28/56-day first-touch sensitivity grid remains unapproved and must not be selected by outcome or schedule convenience.
- Calendar blocks are event-time strata, not data segments. Outcome follow-up may cross a block edge when otherwise valid; gaps, shortened/invalid candles and split boundaries remain hard source/observation constraints.
- Exact block × context matching may create sparse support for long horizons or rare direction/context sequences. If actual slots lack alternatives or no exact schedule exists, report infeasibility; do not merge blocks, remove labels, widen strata or reduce event count after seeing results.
- Pre-outcome support diagnostics should include counts by asset/segment/split/block/context, number of actual slots with alternative support, feasible schedule support, unique schedules, duplicate rate, exact-actual frequency, timestamp displacement and calendar concentration. A large nominal pool can still have low effective support if schedules concentrate on a small set of timestamps.
- Candidate pools must not condition on future outcome or follow-up completeness for a stopping-time/censoring estimand. If fixed-H complete-case is chosen, its future-completeness selection and estimand must be explicitly disclosed. Neither Candidate A nor B is approved.
- Validated data segments are hard integrity boundaries; calendar blocks do not replace them. Context labels must use a frozen information timestamp. Completed-signal-candle context is causal at signal close but is not strictly pre-signal. Additional matching variables may reduce imbalance while also shrinking support or conditioning on part of the trigger itself.
- Global ordered-context versus calendar-stratified ordered-context matching is a possible predeclared robustness comparison, not an approved run. Calendar matching may reduce epoch mismatch but cannot establish exchangeability.
- No block length, context covariates, segment rule, support threshold, sampler or outcome method is approved. No candidate pools, counts, schedules, outcomes, simulations, code, workflows, data or Pine changes were made.



## 2026-12-29 — Static pattern-library and projection-role inventory (read-only; no method approved)

- Inspected the current six-candle pattern protocol, its Python implementation, the feature-ablation protocol and the analytical specification. No script was executed, no results were recalculated, and no data or code was changed.
- The repository's explicit named pattern experiment covers seven TA-Lib families: Harami, Hikkake, Engulfing, Hammer, Hanging Man, Doji Star and Inverted Hammer, with the polarity restrictions specified in the protocol. Hikkake setup and confirmed outputs are retained as distinct ledger phases. The script uses TA-Lib defaults; its exact installed version/output codes were intended for artifact metadata but were not independently verified in this static audit.
- The pattern screen uses a 36-bar 4H SMA and six consecutive SMA slope changes ending before the pattern candle for its trend qualification. Pattern detections are de-clustered by family/polarity/phase at 48 bars. A pooled “any qualifying pattern in the preceding six candles” flag is applied to UP Donchian breakouts; the breakout candle itself is excluded. The flagged subset is also de-clustered at 48 bars.
- Conceptual role inventory only: Harami, Engulfing, Doji Star, Hammer, Hanging Man and Inverted Hammer are reversal-style candidates under the protocol's trend qualification; Hikkake is a possible failed-move/trap candidate. These are not validated predictive roles. No dedicated continuation-pattern family is specified. The breakout candle is excluded, so breakout-candle confirmation is not tested. The experiment's structural events are UP only; bearish candle polarity does not amount to DOWN breakdown-pattern validation.
- The primary inferential comparison pooled the seven families into one binary flag. Family/polarity/phase breakdowns were descriptive, not separate confirmatory tests. The existing combined filter remains rejected from the indicator: about 30.3% average baseline opportunity retention; none of 32 primary comparisons survived Holm correction; no positive 95% paired-block bootstrap interval. This does not prove every individual pattern is useless.
- Untested in the first-touch projection framework: standalone pattern forecasts, continuation patterns, breakout-candle confirmation, pattern-specific DOWN events, pattern-conditioned F/A/U/N outcomes, conditional target calibration, and named-pattern-to-T1/T2/T3 mapping. No direct pattern-to-target formula is supported.
- The study-case PDF remains the governing foundation. Any formula or method not specified by it must remain a clearly disclosed proposal with rationale and trade-offs, requiring user approval before implementation. Pattern candidates must be causal at forecast close and cannot use later confirmation candles.
- Future bridge remains: compare the same technical-only baseline with the same baseline plus a predeclared pattern/phase feature, on the same eligible event population and first-touch outcome contract. Preserve opportunity retention, all outcome categories, censoring, uncertainty, multiplicity and out-of-sample safeguards. Do not infer target distances from conventional pattern lore.
- The proposed 13-variant follow-up remains NOT APPROVED. No new pattern test, feature, scoring, weighting, target formula, script, workflow, dataset or Pine change is authorized by this audit.
- Next static task: cross-check all prior pattern-result references and artifacts to determine whether any family/polarity breakdown was inferentially tested beyond the pooled flag. No new experiment should be run to fill gaps without explicit approval.



## 2026-12-29 — Historical candlestick artifact and inferential-scope cross-check (read-only)

- Verified successful GitHub Actions run 52076730765 (run 6) on main commit `e3296982506c9b912dff6c1316123a7098d59c04`; retrieved unexpired artifact 17964340452, `candlestick-six-bar-breakout-results`, created 2026-12-27.
- Inspected the saved JSON results, CSV summary and pattern event ledger. Artifact metadata confirms TA-Lib 0.6.8 and the approved six-candle pre-UP-breakout study. No workflow was rerun and no market data or outcomes were recalculated.
- The JSON has 192 aggregate rows. The 32 validation primary comparisons at 1 bp test the pooled six-candle pattern flag, not individual families. Family hit counts and event-level family/polarity/Hikkake-phase records are descriptive only.
- The summary CSV contains no per-family/per-polarity return, first-touch outcome, matched-random tail, bootstrap interval or adjusted inferential result. Thus no individual family, polarity or Hikkake phase was inferentially tested for incremental predictive value in this experiment.
- In the 32 validation rows, two unadjusted matched-random upper-tail values are below 0.05, but all 32 Holm-adjusted values are 1.0. No paired 48-bar bootstrap interval has a lower bound above zero (30 cross zero; two have upper bounds at or below zero). Mean pooled opportunity retention is approximately 30.8%.
- This reinforces rejection of the pooled filter from the indicator, but does not prove each individual family is useless. Do not extract post-hoc family winners from descriptive counts.
- The 13-variant follow-up remains NOT APPROVED. No new experiment, market-data calculation, code/workflow/data/Pine change was made.
- Next: static traceability audit of the original study-case PDF against the research inventory, distinguishing explicit PDF requirements from proposed formulas and methods. Do not invent PDF rules or treat the audit as approval for new experiments.



## 2026-12-29 — Governing study-case PDF traceability audit (source re-read; no method approved)

- Re-opened the exact Library source `study case.pdf`, seven pages, titled **How to Use AI to Win at Trading** by @koeet-eth. All seven pages were inspected as page images because the PDF text layer is not extractable. It remains the governing foundation for Trading Edge.
- The PDF is a system-building/evaluation framework, not a ready-made technical strategy. It does not prescribe candlestick patterns, Donchian, ATR, ADX/DI, RSI, Bollinger Bands, support/resistance, target distances, T1/T2/T3, invalidation, confirmation bars or indicator scoring.
- Its 20 sections map to the research as follows: (1) end-to-end data→signal→risk→order chain; (2) fit tool to task; (3) convert subjective inputs to measurable variables; (4) include break-even/costs; (5) prevent future leakage; (6) account for correlated outputs; (7) calibrate confidence and require sample support; (8) chronological splits; (9) control feature/overfit risk; (10) compare with a simple baseline; (11) sample size and dependence; (12) execution speed/cost; (13) volatility-aware position sizing; (14) independent external risk controls; (15) errors compound across pipeline; (16) monitor edge decay; (17) end-to-end net edge after costs; (18) drawdowns/loss streaks/risk of ruin; (19) explain the whole system as a pipeline; (20) staged progression from backtest to after-cost validation, paper trading and small real-money testing.
- Section 13's formula, `position = target volatility / asset volatility`, is a position-sizing principle. It is not a target-price formula, ATR multiplier, or T1/T2/T3 calculation.
- PDF-grounded requirements: measurable inputs, end-to-end decomposition, costs/break-even, no lookahead, chronological validation, correlation awareness, confidence/sample-size discipline, simple baselines, volatility-aware sizing concept, independent risk controls, edge monitoring, drawdown/loss-sequence awareness and staged validation.
- Proposed methods not specified by the PDF (and therefore requiring explicit disclosure, rationale, trade-offs and user approval before implementation): Donchian event definitions/lookbacks; ATR/ADX/DI and regime labels; Bollinger/volume calculations; pattern families/windows/trend filters; S/R construction; first-touch barriers/censoring and random schedule designs; estimators/multiplicity procedures; target distances/probabilities; invalidation, confirmation, scores/weights, exits and position-sizing parameters.
- Pattern research is an optional measurable-input family, not a PDF-mandated feature list. The six-bar experiment is a separately approved experiment, not blanket approval for other pattern variants or an indicator rule.
- Projection research operationalizes the PDF's testability principles but the PDF does not prescribe target calculations. Any ATR anchor, first-touch method, T1/T2/T3 calibration or invalidation formula remains a proposal requiring approval before implementation.
- This traceability audit changes no code, data, workflow or Pine implementation. No new formula or method is approved.



## 2026-12-29 — PDF-principle implementation coverage audit (static; no method approved)

- Compared the current analytical specification and documented experiments against all 20 sections of the governing PDF. “Covered” means a documented control/study exists, not that the final indicator or deployment gate has passed.
- Sections 1–3 (system chain, tool fit, measurable inputs): partially covered by the layered architecture and numeric feature protocols; final end-to-end projection system remains unvalidated.
- Section 4 (break-even/costs): execution studies include 0.10% per-side Spot fees and slippage scenarios. First-touch price-path touches are not realized fills or net returns; a later execution-feasibility layer must distinguish them.
- Section 5 (future leakage): completed-candle/next-open rules and causal pattern timing are documented, but shortened Binance candles remain an upstream integrity blocker because parsers ignore early CloseTime.
- Sections 6–7 (correlation/confidence): correlation and sample-size safeguards are documented; no score/confidence is approved and first-touch censoring/dependence/joint inference remain unresolved.
- Section 8 (chronological splits): train/validation/recent partitions exist, but recent historical data is exposed and not a fresh holdout; untouched prospective validation remains necessary.
- Sections 9–10 (overfit/simple baseline): anti-search rules and baseline comparisons exist; pooled six-bar pattern filter was rejected. Technical-only versus technical-plus-pattern first-touch comparison remains unrun and unapproved.
- Section 11 (sample size/dependence): counts, bootstrap and multiplicity exist in prior work; first-touch schedule/censoring/temporal dependence/effective support remain unresolved.
- Section 12 (execution timing/cost): prior studies use next-open assumptions and slippage, but the final projection horizon/executable realization contract is not selected.
- Section 13 (volatility sizing): the PDF's formula is a position-sizing concept, not a projection formula. Current user scope is forecast/projection with user-decided entries/exits; do not add sizing.
- Section 14 (external risk controls): architecture separates structural invalidation, execution stop and risk gate, but no live stop/exit/risk formula is approved.
- Section 15 (error chain): layered audits exist; partial-candle data integrity remains an upstream issue.
- Section 16 (edge fade): prospective baseline exists but mature monitoring/drift rules and refresh cadence are incomplete.
- Section 17 (net edge): execution studies are after-cost; projection system has not demonstrated end-to-end executable net edge.
- Section 18 (drawdown/loss streaks): historical drawdown/MAE work exists; no approved sizing/risk-of-ruin model exists or should be invented.
- Section 19 (whole-system clarity): analytical specification documents the layers but is not an approved implementation blueprint.
- Section 20 (staged validation): historical/after-cost studies exist; prospective validation is early, and paper-trading/small-real-size stages have not been passed or authorized.
- Priority blockers remain source-candle integrity, defensible first-touch observation/estimation, validated technical-only projections, incremental pattern evidence, and untouched prospective/staged validation. No formula, feature or deployment stage is approved by this audit.


## 2026-12-29 — Static source-candle integrity propagation audit (read-only; no method approved)

- Resumed from the latest PDF-principle coverage audit. The first priority blocker is source-candle integrity, so this pass statically inspected the CSV readers and continuity checks in the baseline breakout simulator, evidence-ablation research, regime-matched random benchmark, DOWN-reversal research and six-bar candlestick study, plus the separate market-data validator and Binance candle-verification utility. No script, workflow or market data was executed or changed.
- **Confirmed common parser gap:** all five historical research parsers use candle OpenTime and OHLCV fields but do not read or validate the CSV CloseTime field. The JavaScript parsers in the baseline, evidence-ablation, regime-matched and DOWN-reversal scripts retain finite OHLCV values with positive OHLC; they do not reject a row based on shortened interval duration. The Python candlestick parser likewise reads OpenTime and OHLCV only; it checks non-negative volume but does not inspect CloseTime.
- **Continuity checks are insufficient for interval completeness:** the examined research scripts check adjacent OpenTime spacing against four hours. A shortened candle can have a normal 4H OpenTime grid position and still pass that continuity test. Therefore the existing gap-reset logic does not detect the already-audited early-CloseTime rows.
- **Volume validation is inconsistent:** the examined JavaScript historical parsers require finite volume but do not require volume >= 0; the Python candlestick parser explicitly requires volume >= 0. This is a separate parser-contract inconsistency. Zero volume is accepted by both styles and should not be conflated with shortened-candle validity.
- The validate-binance-market-data.mjs utility is not a 4H OHLCV integrity validator; it checks connectivity/response shape for a Binance depth endpoint and a Tardis depth sample. The verify-binance-4h-candles.mjs utility is a selected-timestamp source-comparison tool and includes CloseTime among compared fields, but this static inspection does not establish that it validates every local row's expected 4H duration or gates historical research parsers.
- **Propagation risk:** because shortened rows are accepted as ordinary candles, they can affect rolling high/low structure, close-based breakout detection, ATR/DI/ADX/relative-ATR state, volume ratios, pattern detection, next-open entry references and any OHLC outcome path that includes the row. This is a source-level risk assessment; affected event counts and result changes were not recalculated.
- The independent CSV audit previously recorded 21 shortened BTC rows and six each for ETH, SOL and BNB. Their timestamps and cross-market overlap remain as documented in the DATA-01 section. The parser audit confirms the historical readers do not enforce the recorded CloseTime distinction.
- **Decision boundary:** this is a confirmed implementation gap, not approval to patch parsers or rerun historical studies. No common integrity contract, shortened-row treatment, warm-up/reset rule, censoring rule or data-version replacement is newly approved. Existing historical results must remain traceable to the parser behaviour that generated them; do not silently relabel them as integrity-clean.
- Next static task: trace the first-touch/projection and technical-feature calculations to identify every affected consumer and determine which historical outputs depend on the same permissive parser. Then prepare a clearly separated proposal for a single data-integrity contract, including its impact on sample availability and reset/censoring semantics, for user review before any implementation or recalculation.
- No market-data calculation, script execution, test, workflow run, data edit, code edit or Pine change was performed.


## 2026-12-29 — Projection and technical-feature consumer trace (static audit; no method approved)

- Extended the source-candle integrity trace across the remaining historical consumers: random-entry benchmark, shared-capital portfolio research, trailing-exit research, SOL contribution decomposition and SOL forward-validation updater. This was source inspection only; no scripts, tests, data or calculations were run.
- **Nine additional historical consumers share the same basic exposure:** baseline breakout, evidence-ablation, regime-matched benchmark, DOWN-reversal, six-bar candlestick, random-entry, shared-capital portfolio, trailing-exit and SOL contribution scripts parse OpenTime plus OHLCV and use four-hour OpenTime adjacency as their continuity test. None validates each row's CloseTime against the expected inclusive four-hour close timestamp. The SOL forward-validation updater is a partial exception only in that it parses and stores CloseTime; its filter does not check that CloseTime equals OpenTime + 14,400,000 - 1 ms, so it also admits shortened rows.
- The SOL forward-validation updater is especially important to classify correctly: it is an append/update workflow for an already exposed forward-validation series, not a clean prospective holdout. Its parser's CloseTime awareness does not establish interval-duration enforcement, and its existing report must not be described as integrity-verified.
- **Technical calculations exposed to the issue:** the inspected code derives Donchian highs/lows and breakout state from row OHLC; Wilder ATR(14), DI/ADX and relative ATR from true range/high/low/close sequences; and trailing-stop paths from ATR plus candle highs/lows. These calculations reset on missing four-hour OpenTime intervals, but not on a shortened row with normal OpenTime. The pattern study likewise forms its six prior candles from those parsed rows, so a shortened candle may enter its pattern window.
- **Outcome/execution consumers exposed:** fixed-horizon entry-open/exit-close returns, OHLC MAE/MFE, stop-touch/gap handling, random candidate outcomes, and portfolio marking all read the same row series. A shortened row can therefore affect both signal/features and later outcome/execution paths. This audit identifies code paths, not the number or magnitude of affected observations.
- **Projection scope clarification:** the inspected repository contains fixed-horizon return and MAE/MFE research, plus exploratory trailing-stop studies. It does not contain an implemented first-touch T1/T2/T3 projection engine or an accepted direct mapping from patterns/technical features to target distances. The first-touch barrier protocol remains a design candidate documented in the research notes, not a completed calculation or validated projection model. No target multiplier, ATR anchor, horizon, barrier estimator or forecast formula is approved.
- **Technical-only baseline boundary:** the evidence-ablation script's M0 is an unfiltered Donchian-breakout event baseline; M1-M8 add body, breakout distance, relative ATR and volume filters. These are fixed-horizon execution-return comparisons, not an established first-touch probability baseline. The pooled candlestick filter is a separate UP-breakout experiment. Neither can be presented as a validated technical-only target-projection baseline or as evidence that a pattern improves first-touch forecasts.
- **Candidate integrity contract — proposal for review only:** (1) retain raw source rows and validate finite timestamps/OHLCV plus exact expected inclusive 4H CloseTime; (2) treat a shortened/invalid candle as an invalid observation, never silently coerce it to a full bar; (3) split contiguous valid full-duration segments at invalid rows, missing intervals and other established hard boundaries; (4) calculate rolling structure, Wilder state and pattern windows only within a valid segment, with warm-up restarted according to each indicator's declared initialization; (5) require signal, next-open reference and any required outcome path to satisfy the same declared segment/split contract; (6) classify later observation interruption as invalid/censored according to a separately approved outcome protocol, not as a no-touch result; (7) validate volume separately from price validity, preserve zero-volume rows where source integrity is otherwise valid, and reject non-finite/negative volume for volume-dependent features rather than silently treating it as valid evidence; (8) retain row-level exclusion reasons and report counts by asset, segment, split and reason. This proposal is not yet selected or implemented.
- **Important trade-off:** rejecting shortened rows and restarting state at each resulting boundary will reduce usable history and may alter first-ready indices, event counts, pattern eligibility, benchmark support and outcome censoring. Carrying indicators across invalid rows would preserve more sample but bridge an observation-integrity break; treating partial rows as full bars is not acceptable. The exact treatment of a partial row's timestamp as a hard segment break versus a missing/invalid observation and whether a known partial row may be retained for any limited purpose require an explicit decision. No sample impact was estimated.
- **Decision boundary:** no parser, data file, feature, first-touch protocol, estimator, pattern test or indicator was changed. Historical outputs remain tied to their original parser semantics and are not retrospectively certified. The study-case PDF continues to govern; this proposed data contract is a research-method implementation proposal, not a formula or rule prescribed verbatim by the PDF.
- Next task: inspect the existing data-quality audit artifacts and exact timestamp-level CloseTime findings to turn this source-level proposal into a traceable row disposition and sample-impact plan. Then present the unresolved policy choices (including partial-row handling, reset/warm-up, volume treatment and censoring) for explicit approval before any code or recalculation.
- No market-data calculation, script execution, test, workflow run, data edit, code edit or Pine change was performed in this audit.


## 2026-12-29 — DATA-01 artifact traceability and row-disposition plan (static; no approval)

- Inspected the tracked `main` tree and current continuity branch. The repository contains `market-data/{BTCUSDT,ETHUSDT,SOLUSDT,BNBUSDT}_4H_Binance.csv`, `scripts/verify-binance-4h-candles.mjs` and its workflow, but no committed full-CSV DATA-01 report, row-level shortened-candle ledger, or machine-readable exclusion manifest. The original full-audit script/report remains unrecovered. The selected-timestamp verifier is not a full-file duration audit.
- Previously documented counts remain BTC 21 shortened rows, ETH 6, SOL 6, BNB 6. Six shared timestamps are 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. BTC has 15 additional shortened rows whose exact timestamps are absent from the current continuity record; do not infer them. BTC also has 16 missing 4H slots across eight gaps and a separate zero-duration/zero-volume/zero-trade row at 2017-09-06 16:00 UTC (OHLC 4619.43; CloseTime=OpenTime).
- Proposed ledger fields: asset, source blob SHA, row index, OpenTime, recorded/expected CloseTime, duration delta, OHLC and volume validity, trade count, neighboring timestamps, anomaly class, proposed disposition, affected consumers, segment/split IDs and exclusion reason. Preserve immutable raw facts separately from eligibility decisions.
- Proposed anomaly classes: valid full 4H row; shortened row; zero-duration/degenerate row; missing-slot boundary; invalid price/schema row; volume-only invalid row. Zero-volume full-duration rows remain distinct from shortened rows and invalid volume rows.
- Proposed disposition only: preserve raw data; do not coerce partial rows into full bars; exclude shortened and zero-duration rows from ordinary full-bar calculations/outcomes unless limited use is separately approved; consider them and missing slots continuity boundaries; restart rolling feature/pattern warm-up inside valid segments; require signal, next-open entry reference and required outcome path to satisfy the same segment/split contract. Keep invalid observation, censoring, ambiguous first touch and valid full-horizon no-touch distinct.
- Proposed sample-impact report, to be calculated only after authorization: per-asset anomaly/disposition counts; valid segment lengths; indicator readiness after warm-up; event/signal eligibility by direction/configuration; entry exclusions; outcome complete/censored/ambiguous counts by horizon; actual/random support and infeasible slots; and deltas versus original permissive parser results. No sample-impact calculation was performed.
- User approval is still required for: partial-row boundary semantics; separate treatment of zero-duration BTC row; any limited descriptive use of partial rows; volume gate (including zero vs negative/non-finite volume); per-feature warm-up reset; signal/entry/outcome same-segment rules; and interruption classification as invalid versus right-censored. These are implementation proposals, not rules prescribed verbatim by the governing PDF.
- Exact BTC-only 15 shortened timestamps and a complete row ledger cannot be reconstructed from the current documentation alone. Recovering the original artifact or conducting a read-only full-CSV audit requires separate authorization. No CSV was parsed, script/test/workflow run, count recalculated, data/code/Pine changed, or method approved.
- Next: present and resolve the row-disposition policy; only after explicit authorization create the reproducible read-only ledger and quantify sample impact before any rerun.


## 2026-12-29 — DATA-01 full row audit and sample impact; projection approval gate

- User asked to continue all six immediate tasks and update the research log. The four source CSV blobs on main were parsed in memory by their exact Git blob SHAs. No repository data/code, Pine, workflow or test was changed or executed.
- Correction: BTC has 20 shortened rows plus one separate zero-duration row; the earlier count of 21 grouped both. Across all assets there are 38 shortened rows plus one zero-duration row. Exact BTC-only shortened OpenTimes: 2018-01-04 00:00; 2018-02-08 00:00; 2018-06-26 00:00; 2018-07-04 00:00; 2018-10-19 04:00; 2018-11-14 00:00; 2019-03-12 00:00; 2019-05-15 00:00; 2019-08-15 00:00; 2019-11-13 00:00; 2019-11-25 00:00; 2020-02-19 08:00; 2020-04-25 00:00; 2020-06-28 00:00 UTC. Six shared shortened timestamps: 2020-12-21 12:00; 2021-02-11 00:00; 2021-04-20 00:00; 2021-04-25 04:00; 2021-08-13 00:00; 2021-09-29 04:00 UTC. BTC zero-duration row: 2017-09-06 16:00 UTC, CSV line 125, CloseTime=OpenTime, OHLC 4619.43, volume/trades zero.
- Selected conservative operational disposition for this research pass (not a rule stated verbatim by the PDF): retain raw data; accept only exact 4H inclusive CloseTime; exclude shortened and zero-duration rows from all full-bar features/signals/entries/outcomes; make each invalid row and missing 4H slot a hard segment boundary; restart all rolling feature/pattern warm-ups inside the new segment; no limited partial-row use; full-duration zero-volume rows remain price-valid but volume feature values with undefined/zero denominator are unavailable; negative/non-finite volume invalid; require signal, next-open entry and required outcome path inside the same valid segment and split; after an interruption, retain a prior resolved touch, otherwise right-censor/invalid rather than calling it no-touch; same-candle dual touch remains ambiguous. The PDF supports integrity, causality and error-chain discipline but does not dictate these exact choices.
- Exact per-asset row disposition: BTC 20,462 total / 20 shortened / 1 zero-duration / 20,441 valid full bars / 22 valid segments / 16 missing 4H slots; ETH 13,999 / 6 / 0 / 13,993 / 7 / 0; SOL 13,938 / 6 / 0 / 13,932 / 7 / 0; BNB 14,000 / 6 / 0 / 13,994 / 7 / 0. Total 62,399 source rows, 38 shortened, 1 zero-duration, 62,360 valid full bars, 43 segments, 16 missing slots. No invalid OHLC shape, negative/non-finite base/quote volume or invalid trade count found. One zero-volume row is the separate BTC zero-duration row.
- Reimplemented the existing baseline's separate UP/DOWN armed-state Donchian close-breakout detector in memory and compared OpenTime-gap-only parser semantics against exact-duration segment semantics. All four markets pooled; UP/DOWN remain separate; counts are event emissions, not trades or probabilities:
  - Lookback 20: permissive UP/DOWN 2,368/1,826; integrity-gated 2,324/1,814; complete H24/H48 paths 4,070/3,991.
  - Lookback 40: 1,636/1,160; integrity-gated 1,569/1,145; H24/H48 2,662/2,600.
  - Lookback 55: 1,440/926; integrity-gated 1,348/906; H24/H48 2,209/2,154.
  - Lookback 80: 1,193/727; integrity-gated 1,089/705; H24/H48 1,758/1,712.
- These totals correspond to combined event counts 4,194→4,138; 2,796→2,714; 2,366→2,254; 1,920→1,794. Complete H24 paths 4,170→4,070; 2,776→2,662; 2,350→2,209; 1,909→1,758. Complete H48 paths 4,147→3,991; 2,758→2,600; 2,337→2,154; 1,901→1,712. These are overlapping per-signal event populations, not one-position portfolio trades. H24/H48 figures are path-eligibility counts only, not first-touch classifications.
- Tasks 1–4 are completed for DATA-01 under the above operational policy. Task 5 is complete only as a feature/projection eligibility reassessment: Donchian, ATR, DI/ADX, relative ATR and pattern windows must be recomputed on clean segments. Existing fixed-horizon ablation M0 is not a first-touch projection baseline. No first-touch engine or approved T1/T2/T3 mapping exists.
- Task 6 is not complete as a projection test. The current six-bar TA-Lib study is UP-only and fixed-horizon; it used the permissive parser and cannot establish incremental first-touch projection value. Recompute only after a technical-only first-touch baseline and paired pattern protocol are approved. No pattern is promoted.
- Proposed first-touch protocol awaiting explicit approval: signal at completed i; entry at open i+1; Wilder ATR14 anchored at signal close i, calculated only within valid segment; symmetric F/A barriers 0.5/1/1.5/2 × ATR(i) from entry; H=24/48 entry candles; inspect open before candle range; same-candle dual barrier touch U; unique first touch F/A; completed horizon without touch N; interruption before resolution right-censored; UP/DOWN separate; overlapping per-signal events retained; pattern increment compared against same technical-only event identities and outcome definitions. This is not prescribed by the PDF. The distance grid/horizons are prior research comparators, not approved live settings.
- No first-touch outcomes/probabilities, pattern incremental results or indicator formulas were calculated. No code/data/Pine/workflow changed and no old result was overwritten or reclassified as integrity-clean. Next: obtain approval/amendment of the first-touch protocol, then calculate technical-only baseline followed by paired pattern comparison with censoring, ambiguity, uncertainty and multiplicity reported.


## 2026-12-29 — User approval and first integrity-gated first-touch baseline

- **Approval recorded:** user explicitly approved the proposed first-touch protocol. The approved elements are: completed signal candle i; next-candle open entry; Wilder ATR(14) calculated within valid full-duration segments and anchored at signal close i; symmetric 0.5/1.0/1.5/2.0 ATR favourable/adverse barriers from entry; 24/48 entry-candle horizons; candle open checked before high/low; same-candle dual range touch classified U; first unique touch F/A; full-horizon no-touch N; interruption before resolution right-censored C; separate UP/DOWN; overlapping per-signal events retained. This is a user-approved research methodology, not a formula prescribed by the study-case PDF and not an approved live indicator setting.
- Reused the baseline's armed-state Donchian close-breakout detector for lookbacks 20/40/55/80, explicitly as comparison populations rather than selected production settings. ATR was seeded from the first 14 available true ranges within each integrity segment, then Wilder-smoothed. The exact-duration segment policy from DATA-01 was applied. No row was repaired, filled or modified.
- Calculated first-touch classifications across BTC/ETH/SOL/BNB, UP and DOWN separately, within the established train, validation and previously exposed recent partitions. Signal, entry and outcome path were kept inside one partition and one valid segment. Earlier resolved touches were retained; unresolved paths interrupted by a boundary were C, not N. No 48-bar purge was added because it is not part of the newly approved observation contract and no fitted model was estimated here.
- Pooled 1.0 ATR results (all four assets × all four lookbacks; overlapping lookback populations are not independent):
  - Train UP: 3,146 events; H24 F/A/U/N/C = 1,535/1,521/80/0/10; H48 = 1,535/1,521/80/0/10.
  - Train DOWN: 2,144; H24 = 1,086/1,009/31/5/13; H48 = 1,091/1,009/31/0/13.
  - Validation UP: 1,704; H24 = 884/805/15/0/0; H48 = 884/805/15/0/0.
  - Validation DOWN: 1,039; H24 = 537/467/34/1/0; H48 = 538/467/34/0/0.
  - Previously exposed recent UP: 1,480; H24 = 734/715/29/2/0; H48 = 736/715/29/0/0.
  - Previously exposed recent DOWN: 1,387; H24 = 714/635/38/0/0; H48 = 714/635/38/0/0.
- At 0.5 ATR, U ambiguity counts are high: train UP/DOWN 484/368; validation 226/231; previously exposed recent 192/214. U remains its own outcome. H24 and H48 0.5 ATR pooled counts coincide because these events resolve or become ambiguous within the first 24 candles.
- These are descriptive event counts, not independent samples, trade returns, calibrated probabilities or evidence of predictive edge. Repeated lookbacks, overlapping event paths and shared calendar periods induce dependence. No confidence intervals, p-values, matched-random schedules, inference estimator or target calibration were calculated. No barrier multiplier is selected from these raw counts.
- The pre-existing six-bar TA-Lib protocol is not automatically transferable: it tests a pooled six-candle pattern flag before UP breakouts with its own trend qualification, family definitions, de-clustering and fixed-horizon outcomes. It does not authorize DOWN pattern extension or first-touch outcome substitution. Pattern increment remains unrun pending a frozen comparison design and approval. No patterns are promoted.
- No code, workflow, data, Pine or indicator formula changed. Research progress remains 75%; baseline calculation alone does not close the remaining inference, pattern, calibration and prospective-validation blockers.


## 2026-12-29 — First-touch pattern comparison design approved; execution blocked on exact TA-Lib runner

The user explicitly approved the proposed design: existing seven TA-Lib families and frozen detector/trend definitions; six completed pre-breakout candles only; breakout candle excluded; 48-bar pattern de-clustering; UP and DOWN tested separately; all eligible technical events retained; pattern-present versus pattern-absent comparison on the same first-touch event/outcome contract; F/A/U/N/C retained; family-level counts descriptive only.

The primary descriptive estimand is the F/A/U/N/C distribution by asset, Donchian lookback, direction, ATR distance, horizon and chronological partition, contrasting pattern-present and pattern-absent event groups. The pattern flag is causal and uses only qualifying detections timestamped in the six completed candles before the structural event. The UP-only prior pattern study does not itself establish DOWN performance; DOWN is an explicitly approved extension in this new first-touch study.

No family/distance/horizon/lookback/asset winner may be selected from raw results. The approved design requires uncertainty and multiplicity reporting but does not specify a dependence-aware estimator, resampling unit, test family or correction. These are not supplied by the PDF; no significance claim will be made until those choices are separately proposed and approved.

Execution attempt: the active local Python environment has no TA-Lib package. The GitHub connector exposes workflow read/run-history/log/artifact operations but no workflow-dispatch action. A hand-coded pattern approximation would violate the frozen TA-Lib detector contract, so no pattern calculations were fabricated or substituted. No code, workflow, market data, Pine or research output files were modified. Next is to execute the frozen detector with the actual TA-Lib package/version in a controlled GitHub Actions runner, then publish the descriptive paired event ledger and tables. Research progress remains 75%.


## 2026-12-29 — Existing TA-Lib workflow and implementation audit

- Corrected the prior statement that no manually triggered workflow exists. The main branch contains active workflow `.github/workflows/run-candlestick-six-bar-breakout-test.yml`, workflow ID 470017618, with `workflow_dispatch`; it installs TA-Lib 0.6.8 and runs `scripts/run-candlestick-six-bar-breakout-test.py`. The connected GitHub toolset lacks a workflow-dispatch action, so it cannot be launched directly from this session; the workflow can be launched through GitHub Actions UI.
- Recovered the exact seven TA-Lib functions and implementation rules from the main-branch script/protocol: CDLHARAMI, CDLHIKKAKE, CDLENGULFING, CDLHAMMER, CDLHANGINGMAN, CDLDOJISTAR, CDLINVERTEDHAMMER; default TA-Lib candle settings; 36-bar SMA and six consecutive SMA slope changes for trend qualification; bullish patterns after downtrend, bearish after uptrend; 48-bar pattern detector de-clustering.
- Audited why the old workflow must not be reused for the approved first-touch extension: it does not parse or validate CSV CloseTime, only checks OpenTime adjacency, detects UP breakouts only, computes fixed-horizon returns, uses non-overlapping one-position events, and de-clusters the flagged breakout subset. It therefore violates the newly required exact-duration segment gate and does not implement the approved UP/DOWN overlapping first-touch population or F/A/U/N/C outcome contract. Running it would create results that look relevant but answer the wrong question.
- Safe reuse: preserve the exact TA-Lib functions/defaults/trend rules and detector-level 48-bar spacing; replace the loader/event/outcome pipeline with exact-duration segments, both directions, all technical event identities retained, six prior completed candles only, breakout candle excluded, and the approved first-touch contract. Do not de-cluster/drop the flagged structural events, because the approved comparison keeps the full event population and contrasts present versus absent.
- No workflow/script/data/Pine changes or workflow execution occurred. The local environment lacks TA-Lib; no hand-coded approximation was substituted. Preparing a separate first-touch runner/workflow is a code/workflow change and is not covered by read-only continuation authorization. Research progress remains 75%.


## 2026-12-29 — Legacy TA-Lib runner: detailed compatibility findings

Read the complete legacy Python runner (main SHA `9fd301591a9c356e191f56eeea260548d14bed08`) and its protocol. Confirmed:
- The loader omits CloseTime and only uses OpenTime spacing, so it cannot enforce exact-duration row eligibility or break at shortened/zero-duration rows.
- It implements UP-only Donchian events; new experiment requires canonical integrity-gated UP and DOWN event identities using the established armed/re-arm definition.
- The pattern trend gate is a 36-bar SMA plus six consecutive slope changes ending before the pattern candle. Pattern-specific polarity restrictions must be preserved. Rolling calculations need to reset at exact-duration segment boundaries.
- Hikkake setup/confirmation are separate TA-Lib phases and have distinct 48-bar spacing keys; other patterns use family/polarity keys. Preserve signed TA-Lib output codes and phase in the ledger.
- Its six-prior-candle scan correctly excludes the breakout candle, but the new runner must require the complete six-bar window to lie in the same valid segment and chronological partition.
- It applies one-active-event-per-horizon fixed-close simulation and an additional 48-bar spacing to the pattern-positive breakout subset. Both are incompatible with the approved overlapping per-signal first-touch comparison.
- Its old bootstrap and matched-random procedures target the legacy subset/non-overlap estimand and cannot be repurposed for the new first-touch comparison.
- Future implementation invariant: construct the canonical full eligible technical-event ledger first; attach pattern flags and detector metadata without removing events; then apply the identical first-touch outcome engine to both groups. Pattern detection must not determine technical-event eligibility.
- No new calculations or source/workflow/data/Pine changes. Progress remains 75%.


## 2026-12-29 — Source legitimacy and data-provenance audit

The user reiterated that research must use valid and legitimate sources. Checked primary-source references:
- Official TA-Lib Python repository: https://github.com/TA-Lib/ta-lib-python
- Official TA-Lib wrapper release v0.6.8: https://github.com/TA-Lib/ta-lib-python/releases/tag/v0.6.8 (official release page identifies short commit `cbd8921`). Existing research workflow pins TA-Lib 0.6.8; preserve this for detector parity.
- PyPI TA-Lib 0.6.8 release record: https://pypi.org/project/TA-Lib/0.6.8/. PyPI currently reports no provenance attestations for the release files. Record this as a supply-chain transparency limitation; do not claim provenance-attested artifacts.
- Official Binance public-data repository: https://github.com/binance/binance-public-data. It documents monthly/daily Spot klines and SHA-256 checksum files, plus the SPOT timestamp unit change to microseconds from 2025-01-01.
- Official Binance Spot REST kline documentation: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data; official public market-data-only endpoint documentation: https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md.

Audit of the repository's existing `scripts/verify-binance-4h-candles.mjs`:
- It verifies SHA-256 checksums of downloaded official Binance archive files and compares selected project rows. Coverage is 90 correction-date project rows plus four special timestamps; four special timestamps also receive monthly-archive and current REST checks.
- This is useful independent corroboration, but not a complete comparison of every row in the four CSVs. The full DATA-01 audit proves internal consistency and exact-duration eligibility; it does not authenticate every historical candle against Binance.
- Do not claim all 62,399 source rows are Binance-archive verified. Any new analysis must either add a full-history archive/checksum verification gate or prominently label the dataset provenance as selected-row corroborated only.
- New runner must preserve exact TA-Lib 0.6.8 functions/defaults and must not use third-party or hand-coded pattern substitutes. External primary sources authenticate library and data semantics; the study-case PDF remains the governing research foundation.
- No new calculation or workflow run in this audit. No data/Pine changes. Progress remains 75%.


## 2026-12-29 — First-touch runner created with official Binance full-history gate

- User reiterated primary-source requirements and authorized continuation. Created `scripts/run-first-touch-pattern-comparison.py` and `.github/workflows/run-first-touch-pattern-comparison.yml` on the existing research branch. Existing legacy pattern workflow was not modified.
- Workflow ID: 472614707. Manual `workflow_dispatch`; branch push trigger; read-only contents permission; immutable SHA-pinned checkout, setup-python and artifact actions; Python 3.12; NumPy 2.2.6; TA-Lib 0.6.8.
- Runner source gate downloads all monthly Binance Spot 4h archive files covering each local CSV date range, verifies the official .CHECKSUM SHA-256, then compares each eligible full-duration local row across OHLC, volume, CloseTime, quote volume and trade count. A source mismatch, missing reference row, checksum error or archive retrieval failure blocks the analysis. Official archive rows missing from local files are counted/listed, not filled. Shortened/zero-duration/invalid local rows remain excluded under DATA-01.
- Source manifest includes SHA-256 of local CSVs, official archive URLs and checksums, TA-Lib/NumPy versions, and per-asset comparison results. The earlier source-verification workflow remains a selected-row check only; it is not treated as full-history verification.
- Analysis stage preserves seven exact TA-Lib 0.6.8 functions, default settings, 36-bar SMA/six consecutive slope trend gate, polarity restrictions, and 48-bar detector spacing (Hikkake setup/confirmation distinct). Uses six prior completed candles only; breakout candle excluded; all UP/DOWN Donchian events retained; same approved first-touch outcomes and ATR distances/horizons; complete-window pattern-present/absent comparison; not-evaluable windows stay explicit.
- Output ledgers: structural events, pattern detections, event-distance-horizon first-touch outcomes, grouped F/A/U/N/C summary, provenance and report. Descriptive only; no unapproved inference/multiplicity method or probability calibration.
- Source quality caveat: official TA-Lib wrapper release v0.6.8 is pinned; PyPI reports no provenance attestation for its release files. This limitation is recorded, not hidden.
- Files are committed but no successful workflow run or artifact has been observed. Do not report pattern findings until workflow success and artifact verification. Workflow dispatch action is unavailable through the connected GitHub toolset; user can manually start it in Actions UI.
- No market-data file, legacy workflow, Pine code, indicator formula or merge changed. Research progress remains 75%.


## 2026-12-29 — First-touch workflow diagnostics and source-gate correction

- Run 1 (`52469355711`): environment setup, NumPy/TA-Lib install, wrapper version check and Python compilation passed; the analysis stopped at an official Binance archive HTTP 404. No calculation or artifact was produced.
- Run 2 (`52469495945`): source-check errors were captured, but JSON serialization failed because `talib.__ta_version__` is bytes. Corrected by decoding the C runtime version before writing provenance. The environment reported TA-Lib Python wrapper 0.6.8 and C runtime 0.6.4 (Oct 20 2025); record both distinctly.
- Added a daily-archive fallback when a monthly archive URL returns 404. The fallback fetches the date range for that month from Binance's official daily 4h archive path and verifies every supplied SHA-256 checksum. Official Binance public-data documentation states daily files are available the next day and monthly files on the first Monday; no unofficial mirror is used.
- Added console printing of per-asset source-gate diagnostics so exact failing URLs/reasons are visible in logs. Any daily archive/checksum failure still blocks analysis.
- Latest script SHA `a16623dfbf041d77396993f04f08eb48b6109aa8`. Latest fallback version has not yet completed a workflow run. No pattern or first-touch findings may be reported until a successful artifact is retrieved and checked.
- No market data, legacy workflow, Pine or indicator settings changed. PR #2 stays open/unmerged. Progress remains 75%.


## 2026-12-29 — First-touch runner static audit and primary-source recheck

- Re-read the current first-touch runner and workflow, then checked the two failed GitHub Actions job logs directly. Run `52469355711` checked out commit `ffd2efd4d77a34c87edd69ecc1bd9ccbfaffd24c`; Python 3.12, NumPy 2.2.6, TA-Lib wrapper 0.6.8 and compilation passed, but the Binance monthly archive source gate stopped on HTTP 404 before analysis. Run `52469495945` checked out commit `50aa0b64060955056baadf07c826865ccd1536ff`; the same environment and compilation steps passed, but JSON serialization failed because the TA-Lib C runtime version was bytes. Neither run produced an artifact.
- Current runner source SHA remains `a16623dfbf041d77396993f04f08eb48b6109aa8`. It decodes the C-runtime version and adds a daily-archive fallback for monthly 404s, with per-asset source-gate diagnostics. The workflow has not yet been run against this corrected source. No current-run evidence exists for whether the daily fallback resolves the archive retrieval issue.
- Static review of the current runner found the approved core comparison contract represented in code: exact-duration valid segments; official-source gate before analysis; seven pinned TA-Lib functions; six prior completed candles excluding breakout candle; existing trend/polarity and 48-bar detector spacing; armed UP and DOWN Donchian events; event population retained before pattern attachment; overlapping events; next-open entry; signal-close ATR; symmetric barriers; open-before-range first-touch ordering; F/A/U/N/C; and partition/segment censoring. This is a source review only, not a successful execution or independent numerical validation.
- Source-gate interpretation: every eligible full-duration local project row is compared with the official Binance archive across OHLC, base volume, CloseTime, quote volume and trade count after archive checksum verification. Official archive rows absent from the project CSV are counted and listed, not inserted. This preserves the no-fill policy; it also means the gate authenticates eligible rows present in the project dataset rather than asserting that the project CSV contains every official archive row.
- Rechecked primary-source documentation. Binance's official public-data repository states daily archives become available the next day, monthly archives on the first Monday, supplies a .CHECKSUM file for each ZIP, and documents Spot timestamps in microseconds from 2025-01-01. The official TA-Lib Python repository identifies the wrapper/C-library compatibility line; the official v0.6.8 release page identifies tag commit `cbd8921`. These sources support the archive fallback, checksum verification, timestamp normalization and pinned library choice; they do not establish trading edge or override the study-case PDF.
- External primary references: https://github.com/binance/binance-public-data ; https://github.com/TA-Lib/ta-lib-python/releases/tag/v0.6.8 ; https://github.com/TA-Lib/ta-lib-python .
- No successful first-touch pattern comparison, pattern effect, confidence interval, significance test, probability calibration or target selection can yet be reported. No workflow, script, market-data, Pine or indicator change was made during this static audit. Research progress remains 75%.


## 2026-12-29 — First-touch runner second-pass static audit

- Re-read the complete current runner (`a16623dfbf041d77396993f04f08eb48b6109aa8`) and workflow (`d61734b5d3bca906441126b4df236c2e882cf176`). The approved mechanics are internally represented in source: segment-local TA-Lib ATR(14); pre-pattern 36-SMA trend gate from six prior SMA slope changes; exact seven-family detector and polarity restrictions; Hikkake setup/confirmation phases; 48-bar de-clustering; armed Donchian UP/DOWN events; complete six-prior-bar pattern window; next-open entry; 24/48 entry-candle horizons; open-first then intrabar touch ordering; same-candle dual touch U; boundary/partition interruption C; and descriptive F/A/U/N/C group summaries.
- Reviewed index boundaries and chronology in the code: pattern window excludes the breakout candle; all six bars must be within the same valid segment and split; entry must be the next candle in the same segment and split; outcome candles are counted from entry candle; and events are not removed for overlapping outcome windows. Events with a complete entry/ATR but incomplete pattern window remain explicitly labelled `not_evaluable`, rather than silently assigned absent.
- Workflow is pinned to Python 3.12, NumPy 2.2.6 and TA-Lib wrapper 0.6.8; checkout/setup/upload actions use immutable commit SHAs; permissions are `contents: read`; job timeout is 120 minutes; artifact upload runs even after failure. It has `workflow_dispatch`, PR opened/synchronize/reopened triggers, and a push trigger limited to runner/workflow/market-data paths. Documentation-only commits do not trigger that push path. The connected GitHub action set still has no workflow-dispatch action, so this session cannot start a fresh run against the latest corrected source. Re-running either old failed job would not test the latest commit and was not done.
- Important source-gate boundary remains explicit: the verifier compares all eligible project rows to checksummed official Binance archives and fails on project-row mismatches or absent official references. It counts official archive rows absent from the local project CSV but does not fail solely because those rows are absent, and does not insert them. Thus it proves source agreement for eligible local rows, not completeness of the local historical dataset. This is consistent with the no-fill policy but must remain visible in any report.
- No code defect was established by this second-pass static review, but static review cannot substitute for a successful execution and artifact audit. No new pattern or first-touch result exists. No code, workflow, market-data, Pine or indicator change was made. PR #2 remains open/unmerged; its current description still characterizes the change as documentation-only and should be corrected before any eventual review/merge. Research progress remains 75%.


## 2026-12-29 — Workflow #13: verified archive comparison found local-data mismatches

- Inspected GitHub Actions run #13 (`52473768050`), head `d49165dcb1040ebdaa70d71a09f544fee13dc5bc`. Setup, pinned dependencies, TA-Lib runtime check, runner compilation and diagnostic artifact upload succeeded. The strict Binance source gate failed before any first-touch or TA-Lib pattern calculation. Thus the corrected runner now gets past the earlier archive-retrieval and runtime-serialization blockers, but the research calculation itself remains untested.
- Artifact: `first-touch-pattern-comparison`, ID `18124487126`, SHA-256 `b953bf6353938d9f7ed187cb8b2a1b6202581c37b331c1838856ba7867e9da8f`. Per-symbol mismatched-row counts: BNBUSDT 5; BTCUSDT 13; ETHUSDT 5; SOLUSDT 5. Total 28. Eligible matched rows: BNB 13,989/13,994; BTC 20,428/20,441; ETH 13,988/13,993; SOL 13,927/13,932. No missing official references were reported.
- Mismatch types include Volume, QuoteVolume and Trades, but not exclusively: BTC 2017-09-06 12:00 UTC has a CloseTime discrepancy (project 1504713599999; official 1504713600000); ETH 2020-10-27 04:00 UTC has Low 1049.01 vs official 1063; BTC 2026-12-21 00:00 UTC has Low/Close 45775/45906.5 vs official 45510.72/45580.63. Several timestamps recur across asset reports: 2020-10-27 04:00 UTC, 2021-01-11 08:00 UTC, 2021-01-21 08:00 UTC, 2021-12-24 00:00 UTC and 2021-12-27 04:00 UTC.
- This strict source gate correctly prevented calculations on unverified rows. The mismatch list is evidence of disagreement, not yet proof of which copy is wrong or why. Do not auto-correct, silently exclude mismatches, or weaken verification. Reconcile every mismatch against the checksum-verified official archive row, local CSV row and source-generation provenance; classify only with evidence. Any data correction or code change requires a separate approved proposal.
- No pattern/first-touch findings were generated. No data, code, workflow, Pine or indicator settings changed. Progress remains 75%; PR #2 remains open/unmerged.


## 2026-12-29 — DATA-01: likely Binance archive correction lead found; attribution not yet proven

- Downloaded the run #13 artifact `first-touch-pattern-comparison.zip` (ID `18124487126`) and inspected full `provenance.json`. It records CSV SHA-256 values: BTC `bbe805e6c69cf1bc32009d414e509575b3b4a83600c29fb8c86186eb5185459c`, ETH `0d6c9b06dc991bb3e65d5efd73ce5c4cc33af7e7dbb01a39bca6540c3ca6c583`, SOL `d16856b312175644d032bc20e425e15415576c85998677e52bfe8ada07483761`, BNB `a65e796c972dbcec02fad5b4a963428ab204f7d602ef492fcc31d9031cec8512`. Runtime versions recorded: TA-Lib Python 0.6.8, TA-Lib C 0.6.4, NumPy 2.2.6. Archive ZIPs and supplied SHA-256 checksums were verified by the runner before comparing rows.
- Full mismatch grouping: 20 rows share five timestamps across all four assets (2020-10-27 04:00, 2021-01-11 08:00, 2021-01-21 08:00, 2021-12-24 00:00, 2021-12-27 04:00 UTC); all 20 differ in Volume, QuoteVolume and Trades. Six additional BTC rows (2018-11-26, 2019-05-08, 2018-12-17, 2019-10-01, 2019-12-04 04:00 and 08:00) also differ only in those three fields. Remaining: BTC 2017-09-06 12:00 CloseTime differs by 1 ms; BTC 2026-12-21 00:00 has Low, Close, Volume, QuoteVolume and Trades differences. ETH 2021-01-11 08:00 additionally has Low 1049.01 vs official 1063. Total remains 28 row mismatches.
- Primary-source lead: Binance's official public-data README says archive files may be updated for recently discovered issues and lists `updates/2022-08-08_kline_updates.zip` as "Fixed inconsistent data". Official merged PR #174, "Kline data update", says "Data update for archived klines" and merged 2022-08-09. This is a strong candidate explanation for the 26 pre-2022 rows with volume/trade discrepancies, but no exact row-to-update-bundle mapping has been demonstrated yet. Do not label those rows corrected/revised until the ZIP's manifest and data are matched.
- Project history shows all four CSVs were first uploaded together at commit `1fd0fe50bfd081bcac6bf2cc14fcac747ad27c6e` (2026-12-21 08:28:45 UTC), then moved unchanged at `de4727c098acefd10801ebbb9a85d639d11cc002` (08:31:05 UTC). No earlier file-level history or download provenance exists. We cannot currently establish original acquisition date, source snapshot or whether the 2022 correction was applied.
- BTC 2026-12-21 mismatch is not explained by a 2022 archive update. BTC 2017 CloseTime one-ms difference is also separately unresolved. Keep all discrepancies gated. No auto-repair, omission, normalization or source-gate relaxation.
- Next: obtain and map Binance's 2022-08-08 correction bundle to symbol-months/rows; separately resolve BTC 2017 CloseTime and BTC 2026 row; then present a deterministic dataset reconciliation plan for approval. No calculations until strict verification passes.
- No code, workflow, market data, Pine or indicator change. Progress 75%; PR #2 open/unmerged.


## 2026-12-29 — Follow-up: official Binance Kline correction PR confirmed; exact row mapping not yet proven

- Official GitHub API metadata confirms Binance PR #174, `Kline data update`, merged 2022-08-09 as `d246b9785575078d02730d02240bf99d9f36feec`. Its body links `2022-08-08_kline_updates.zip`; the PR added the ZIP (Git blob `90631298cf50ac2e1ee8372a087767b010d78a21`, 6,653,240 bytes) and added the README update table. Binance's current README says historical archives may be updated for recently discovered issues and the update index contains old/new archive checksums. This establishes that a real official Kline correction bundle exists, not that our exact 26 older mismatches are in it.
- The binary ZIP's internal files and checksum manifest were not inspected in this pass. Therefore do not attribute any mismatch to that update until a matching old/new archive checksum or row payload is produced. The 20 cross-asset records at five common timestamps plus six BTC volume/trade-only records remain unresolved; the ETH 2021-01-11 08:00 record additionally differs in Low (1049.01 local vs 1063 official).
- Re-read BTC local CSV line 20463 (2026-12-21 00:00 UTC): Open 46442.96 and High 46472.66 agree with the official archive; Low 45775 vs 45510.72, Close 45906.5 vs 45580.63, Volume 1430.19296 vs 3233.01714, QuoteVolume 65895885.598515 vs 148505056.0191275, Trades 324507 vs 768429 disagree. This post-2022 one-row mismatch is not explained by the 2022 correction; cause remains unresolved.
- BTC 2017-09-06 12:00 UTC line 124: local CloseTime 1504713599999 vs archive 1504713600000. The local value matches the project's inclusive 4-hour duration rule; the archive value is the next interval boundary. Treat as a real source mismatch pending historical convention confirmation, not harmless rounding. Binance's documented switch to microsecond Spot timestamps begins 2025-01-01 and does not explain this 2017 case.
- The GitHub connector returned metadata for the correction ZIP but not its binary payload; its manifest was not parsed. Next: obtain the ZIP through a supported file path, map old/new checksums to exact monthly archives, and independently verify the 2017/2026 BTC rows. No auto-repair, exclusion or gate relaxation.
- No market data, code, workflow, Pine or indicator changes; no pattern/first-touch calculations. Progress 75%; PR #2 remains open/unmerged and its description still inaccurately says documentation-only.


## 2026-12-29 — DATA-01: Binance 2022 correction manifest inspected; no row-level match

- Successfully retrieved and decompressed the official Binance `updates/2022-08-08_kline_updates.zip` through the GitHub file endpoint. ZIP blob SHA `90631298cf50ac2e1ee8372a087767b010d78a21`, 6,653,240 bytes. Internal manifest `2022-08-08_kline_updates.csv` has 73,234 data rows with original and replacement archive checksums.
- Complete manifest filter for BTCUSDT, ETHUSDT, SOLUSDT and BNBUSDT, Spot 4h Klines, returns 15 entries, all daily archive files and no monthly 4h archives. Dates: BNB 2021-10-23, 2021-11-01, 2021-11-09, 2022-01-26, 2022-03-10, 2022-03-28, 2022-04-08; BTC 2021-08-02, 2022-03-10, 2022-03-14, 2022-03-22; ETH 2021-06-28, 2021-12-17, 2022-03-10; SOL 2022-03-10.
- None corresponds to the 28 mismatched candle dates. ETH 2021-12-17 does not cover 2021-12-24/27. No matching symbol/date daily 4h archive or monthly 4h archive appears for the mismatches. The 2022-08-08 update bundle is therefore ruled out as a direct explanation of the current mismatch set. Retire the earlier tentative hypothesis that it explains the 26 older rows; do not apply these unrelated archive replacements.
- Remaining work: determine local CSV acquisition/source provenance; compare official monthly and daily archives for representative affected timestamps; independently verify BTC 2017 CloseTime and BTC 2026 OHLC/volume/trade mismatch. Strict gate remains unchanged.
- No dataset, code, workflow, Pine or indicator changes. No first-touch/pattern calculation. Progress 75%; PR #2 remains open/unmerged.


## 2026-12-29 — DATA-01: monthly-vs-daily/API scope audit and a directly relevant 4h discrepancy lead

- Re-read the active first-touch runner scripts/run-first-touch-pattern-comparison.py. Its full-history source gate downloads every monthly Spot 4h archive across each CSV's date range, verifies each archive's supplied SHA-256, and compares every eligible full-duration project row against that monthly archive. If a monthly archive returns HTTP 404, it falls back to daily archives for that month. It does not cross-check a month against daily archives when the monthly archive exists, and it does not query the REST API. Therefore Workflow #13's 28 mismatches are confirmed against the monthly archive snapshot used by that run, not yet resolved against daily/API data.
- Separately inspected scripts/verify-binance-4h-candles.mjs. It is a read-only diagnostic script, not invoked by the current first-touch workflow. Its daily checks cover only the dates listed in its correction/special-target arrays; its monthly-archive and REST checks cover four selected timestamps (BTC/ETH 2021-01-21 08:00 UTC and BTC/ETH 2021-04-23 00:00 UTC). It is not a complete daily/API audit of all 28 mismatch rows. No evidence that this diagnostic has been run or produced a verified report was found in this pass.
- The original market-data upload commit 1fd0fe50bfd081bcac6bf2cc14fcac747ad27c6e has message 'Add files via upload', contains all four CSVs, and has no patches or acquisition metadata. The subsequent move commit is content-preserving. Repository history therefore does not identify the CSV download method, acquisition date, archive tier (monthly/daily), or source snapshot. The source-provenance gap remains unresolved.
- Found a directly relevant external investigation in Binance's public-data issue #475. A contributor comment dated 2026-07-10 reports BTCUSDT and ETHUSDT Spot 4h candles at 2021-01-21 08:00 UTC where deterministic 4x1h child aggregation corroborated the current GET /api/v3/klines flow fields rather than the monthly 4h archive. These are two exact asset/timestamp overlaps with our 28-row mismatch set. The same issue documents monthly-vs-daily/API inconsistencies for lower intervals, and a later comment says some corrected daily files from the 2022 changelog were not propagated to monthly files. This is a third-party reproducible investigation on Binance's public repository, not an official Binance confirmation; treat it as a strong targeted lead, not proof for our local rows or the remaining mismatches. Source: https://github.com/binance/binance-public-data/issues/475 and its comments.
- The 2022-08-08 correction-manifest conclusion remains narrow: its four-asset 4h entries do not match the 28 discrepancy dates. The issue #475 observations show why that does not establish monthly archives as canonical; stale monthly rows can exist outside, or separately from, the correction manifest. Do not revive the retired claim that the manifest directly explains our 26 older rows.
- Revised next verification order: (1) independently compare all 28 exact local rows against checksum-verified daily archives; (2) query the official Spot REST endpoint for each exact open time where accessible; (3) compare 1h child bars and aggregate their flow fields for the BTC/ETH 2021-01-21 08:00 4h pair as a cross-check, without treating aggregation as canonical by itself; (4) separately verify BTC 2017 CloseTime and BTC 2026 OHLC/flow. Preserve field-by-field source results and checksums. No row is cleared merely because one alternate source agrees.
- No source CSV, runner, diagnostic script, workflow, Pine code or indicator setting was changed. No first-touch/pattern calculations were run. Progress remains 75%; DATA-01 remains blocking. PR #2 remains open/unmerged (currently reported mergeable), and its description still incorrectly characterizes the branch as documentation-only.


## 2026-12-29 — DATA-01: complete daily-archive and REST reconciliation of all 28 flagged rows

- Added read-only verifier scripts/reconcile-binance-4h-mismatches.py and wired it into the research workflow before the monthly-archive research gate. It checks all 28 exact mismatch rows against checksum-verified Binance daily 4h archives and current Spot REST Klines. It also aggregates the four 1h child candles for BTCUSDT and ETHUSDT at 2021-01-21 08:00 UTC from both daily 1h archives and REST. The script preserves the project CSVs and writes a report only.
- First verifier pass reported one missing daily-archive row for BTCUSDT 2026-12-21 00:00 UTC. This was a verifier timestamp-unit bug, not a source absence: Binance's official public-data README specifies that Spot archive timestamps from 2025-01-01 are in microseconds, whereas the REST API defaults to milliseconds. The verifier now normalizes archive microseconds to milliseconds and retains raw row values for any mismatch. Sources: https://github.com/binance/binance-public-data and https://developers.binance.info/en/docs/products/spot/rest-api.
- Corrected verifier run: workflow run 52480384297; artifact ZIP SHA-256 83c17035311527beab996851a43ac579ca51ec103d709ac241e4df68c2890e3e. All retrievals succeeded. It checked 28 target rows against both daily archives and REST, and verified 29 daily archive files in total (27 daily 4h files plus two daily 1h files). Results: daily archive — 27 matching, 1 price/flow discrepancy; REST — 27 matching, 1 price/flow discrepancy; no retrieval failures.
- The same 27 rows that differed from the monthly archive in the full-history gate match the local project CSV exactly against both the checksum-verified daily archive and current REST API. This includes the 2017 CloseTime case and the 2018–2021 flow-only cases. Thus the monthly archive is the discrepant source for these 27 rows; they are not local CSV defects. The current evidence supports treating those monthly rows as stale/unreconciled, consistent with the third-party investigation in Binance public-data issue #475, but the daily archive + REST comparison is the direct evidence for our exact rows.
- The sole remaining local discrepancy is BTCUSDT 2026-12-21 00:00 UTC. Project CSV row: Open 46442.96, High 46472.66, Low 45775.00, Close 45906.50, Volume 1430.19296, QuoteVolume 65895885.598515, Trades 324507. Both the checksum-verified daily archive (SHA-256 0df56041aeeeef0f343640ca276f38b9e893150e82d29948cefeefa9d5371725) and REST return Open 46442.96, High 46472.66, Low 45510.72, Close 45580.63, Volume 3233.01714, QuoteVolume 148505056.0191275, Trades 768429. CloseTime also agrees. This is a genuine cross-source discrepancy in the project row, not a monthly-only disagreement.
- Both daily-archive 1h aggregation and REST 1h aggregation match the project 4h row for BTCUSDT and ETHUSDT at 2021-01-21 08:00 UTC across all compared fields. The two checksum-verified 1h archive SHA-256 values are BTC be62b957c0a5e494fba7da2a7daf8871e1467cb10f0ed21f193c7206db6407dc and ETH 0e0da2db5b07947410d7e0f4416fd07081f67b1161788f516b45c338a0504fcb. This independently corroborates the exact flow-field lead in issue #475.
- Important scope distinction: the full-history monthly archive gate still fails because the monthly archive differs on 27 rows that are corroborated by daily archive + REST, and on the remaining BTC 2026 row. The gate must not be weakened or silently changed to accept monthly values. Future gate logic should record the source hierarchy explicitly and verify daily/API alongside monthly.
- No source CSV was changed and no research calculation ran. The one BTC 2026 row remains unresolved pending approval to replace that single row with the identical daily-archive/REST values while preserving the original raw CSV and recording the before/after checksums, or to exclude it under the existing integrity policy. Progress remains 75% until the data correction/decision and clean integrity-gated rerun are complete. PR #2 remains open and unmerged.


## 2026-12-29 — DATA-01: user approved the single BTC 2026-12-21 row correction

- User explicitly approved replacing only BTCUSDT 2026-12-21 00:00 UTC with the exact values independently confirmed by the checksum-verified daily archive and current Spot REST API.
- The original row and original Git blob SHA are preserved in research-evidence/DATA-01-BTCUSDT-2026-12-21-correction.json. The full original CSV remains available from Git history. No other asset or timestamp is authorized for modification.
- The GitHub Contents API update for the 3.8 MB CSV failed at the connector transport layer; no CSV bytes were changed by that attempt. To apply the approved edit safely, added scripts/apply-approved-btc-2026-correction.py and .github/workflows/apply-approved-data01-btc-correction.yml. The manually dispatched workflow re-downloads the daily archive and checksum, re-queries REST, requires daily/API agreement, checks the original full-file Git blob SHA and exact original row, replaces that one exact CSV line byte-for-byte, and commits the CSV plus an application receipt. Any unexpected source or local-row change aborts without editing.
- The correction workflow is prepared on the research branch but has not yet been dispatched; this environment exposes no workflow-dispatch action. User must start it from the Actions tab using the workflow 'Apply approved DATA-01 BTC correction', branch research/master-notes-and-decision-log. After the run succeeds, re-fetch the CSV and receipt, verify only one row changed, then rerun DATA-01. No research calculation is authorized until the monthly-vs-daily archive discrepancy policy is separately resolved.
- No merge, rebase, Pine edit, indicator setting change, or other data correction was performed. PR #2 remains open/unmerged.


## 2026-12-29 — DATA-01: approved BTC correction applied and commit diff verified

- The guarded GitHub Actions workflow completed successfully as run 52481544451. It independently re-fetched the BTCUSDT 2026-12-21 daily 4h archive, verified its SHA-256, queried the current Spot REST API, confirmed all compared numeric fields and trade count agree, checked both sources' full 4h CloseTime, verified the original full-file Git blob SHA, and required the exact original target row before editing.
- Commit 4713abe9ccf9238bd3116970f1c326bf964fe83c updates market-data/BTCUSDT_4H_Binance.csv and adds research-evidence/DATA-01-BTCUSDT-2026-12-21-application-receipt.json. The commit diff was re-fetched and inspected: exactly one CSV line changed (the approved BTCUSDT 2026-12-21 00:00 UTC row); no other CSV rows changed. The receipt records original/corrected whole-file SHA-256 values, archive SHA-256, REST parameters, exact before/after row values, and the changed/unchanged fields.
- The corrected row now reads Low 45510.72000000, Close 45580.63000000, Volume 3233.01714000, QuoteVolume 148505056.01912750, Trades 768429. Open, High, OpenTime and CloseTime are unchanged. The full original row remains in the correction evidence JSON and Git history.
- This resolves the one local row discrepancy. It does not resolve the 27 monthly-archive discrepancies: those rows match checksum-verified daily archives and current REST, but the existing full-history runner still uses monthly archives as its reference and therefore remains blocked. Do not weaken or bypass that gate without an explicit source-authority policy decision.
- No first-touch or pattern calculations have been run after this correction. Progress remains 75% pending a complete integrity-gate pass and subsequent approved research execution. PR #2 remains open and unmerged.


## 2026-12-29 — DATA-01: official source documentation reviewed; monthly archive authority remains unresolved

- Binance's official public-data README says Spot Kline archive files are obtained from the Spot /api/v3/klines endpoint, daily files become available the next day, monthly files on the first Monday, and archived files may later be updated after discovered issues. The README lists the 2022-08-08 correction bundle but does not specify which archive tier is authoritative when monthly and daily files disagree. Official Spot REST documentation identifies GET /api/v3/klines as a database-sourced endpoint; it does not explicitly state that current REST responses override historical archive snapshots for research. Sources: https://github.com/binance/binance-public-data and https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md.
- Binance public-data issue #475 remains open and has no maintainer resolution in the inspected discussion. The issue author reports 398 historical conflicting rows across 1m/5m/15m/1h where daily archives matched Klines/uiKlines and monthly archives differed. A separate contributor reports deterministic 4x1h -> 4h aggregation for BTCUSDT and ETHUSDT at 2021-01-21 08:00 UTC agreeing with REST rather than the monthly 4h rows; these are two of our exact mismatch timestamps. A later contributor reports persistent monthly-vs-daily/API discrepancies and examples where daily corrections were not propagated into monthly files. These are community reproductions in Binance's official repository, not an official Binance statement of canonical precedence. Source: https://github.com/binance/binance-public-data/issues/475.
- Our own cross-source evidence is stronger for the exact 27 historical rows: every one matches its checksum-verified daily archive and current REST response, while the monthly archive differs. The separate BTC 2026 row was corrected only after the daily archive and REST independently agreed, and its exact one-row diff and application receipt are preserved.
- Data-source policy decision is still pending. Proposed non-PDF operational policy for user approval: (a) use checksum-verified daily Spot archives as the historical reproducible input; (b) query current REST for each flagged row as an independent corroboration, recording timestamp and response; (c) treat monthly archives as a secondary integrity cross-check, not as the sole source of truth when a verified daily archive and REST agree; (d) if daily and REST disagree, or daily archive is missing/unverifiable, quarantine the row and block affected segments; (e) preserve all original source files and row-level provenance. Rationale: the daily archive is an immutable checksum-verifiable snapshot and Binance documents Kline archives as sourced from /api/v3/klines; current REST agreement and our exact-row results support the daily values. Trade-off: REST is a mutable current database view, so it is corroboration rather than the stored reproducibility source. This policy is a proposal only; do not change the monthly gate or rerun research calculations until approved.
- No further data changes were made. BTC 2026 correction is applied and verified. The 27 monthly-only discrepancies remain unchanged in local data because they already match daily+REST. First-touch and pattern calculations remain blocked. Progress remains 75%. PR #2 remains open/unmerged.


## 2026-12-29 — DATA-01: approval scope confirmed; source hierarchy remains the active blocker

- The user's latest "approve" applies to the previously requested single-row BTCUSDT 2026-12-21 00:00 UTC correction. That correction had already been applied and verified by guarded workflow run 52481544451 and commit 4713abe9ccf9238bd3116970f1c326bf964fe83c. Re-fetch verification confirms the corrected CSV row and the application receipt; no second correction was made.
- Current BTC CSV blob SHA: 90ded355dfba6105466724fe2ad78218550b1385. The receipt blob SHA is a6f2f5456b9eb6be05881a3737945650e76f5d68. The receipt records the checksum-verified daily archive, REST request, original/replacement row, and that only the target row changed.
- The approval does **not** approve the separate proposed archive-source policy. That decision remains pending; no monthly gate change and no first-touch/pattern calculations are authorized until it is explicitly approved.
- Fresh review of Binance's official public-data README confirms: Spot Kline archive data is described as obtained from /api/v3/klines; daily archives are published the next day and monthly archives on the first Monday; ZIP checksums are provided; and Binance explicitly says archived files may be updated after issues are discovered. The README does not state that monthly archives outrank daily archives, or vice versa. Source: https://github.com/binance/binance-public-data (reviewed 2026-12-29).
- Binance's official Spot REST documentation defines GET /api/v3/klines, timestamp conventions, and API data-source concepts, but the reviewed material does not state a precedence rule for reconciling an older monthly ZIP against a daily ZIP and a later REST response. Source: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md (reviewed 2026-12-29).
- Binance public-data issue #475 remains open. It contains community reproductions of monthly-vs-daily/API conflicts and cross-timeframe aggregation examples. This is useful corroborating evidence, but it is not an official Binance maintainer ruling on canonical source precedence. Source: https://github.com/binance/binance-public-data/issues/475 (reviewed 2026-12-29).
- Evidence for this project remains: all 27 historical rows match their checksum-verified daily archive and current REST response, while monthly archive rows differ; the 2026 BTC local discrepancy was separately corrected only after daily archive and REST agreed. The observed data supports the proposed policy, but cannot by itself establish Binance's intended canonical hierarchy.
- **Policy still proposed for approval (not implemented):** use checksum-verified daily Spot archives as the frozen/reproducible historical input; record current REST as independent corroboration, not the stored dataset; retain monthly archives as a secondary discrepancy check; quarantine/block any row where daily and REST disagree or daily archive is missing/unverifiable; preserve all source checksums and row-level provenance. Trade-off: daily archives are reproducible snapshots, while REST is mutable; the policy is an explicit research convention, not a Binance-declared precedence rule or a formula from the study-case PDF.
- Next task: obtain explicit approval or rejection of this source policy. Until then, keep the existing monthly gate intact, leave all 27 local rows untouched, and do not run first-touch or pattern calculations. DATA-01 remains blocking; progress remains 75%.
- PR #2 remains open and unmerged. Its current description still incorrectly calls the branch documentation-only; no merge or rebase was performed.


## 2026-12-29 — DATA-01: daily-archive source policy approved

- User explicitly approved the five-point operational source policy proposed on 2026-12-29. This is a project research convention, not a Binance-declared precedence rule and not a formula specified by the governing study-case PDF.
- Approved policy:
  1. Use checksum-verified Binance Spot daily Kline archives as the frozen, reproducible historical data source.
  2. Query current Spot REST as independent corroboration and preserve request/response provenance; do not substitute mutable REST responses for the frozen historical dataset.
  3. Retain monthly archives as a secondary integrity cross-check. A monthly-only disagreement must be recorded, but must not override daily archive values when daily and REST agree.
  4. If the daily archive is missing, cannot be checksum-verified, or disagrees with current REST on a flagged row, quarantine the affected row and block its integrity segment/research use until resolved.
  5. Preserve original source files, checksums, row-level differences, and reconciliation provenance.
- Rationale and trade-off: Binance documents daily and monthly archive publication schedules and says archives may be updated after issues are discovered, but does not declare which tier takes precedence in a conflict. Daily ZIP + checksum provides a frozen reproducible snapshot; current REST provides corroboration but is mutable. Monthly archives remain useful for detecting and documenting historical revisions.
- Application to the known 27 historical mismatches: do not edit local CSV rows. They match checksum-verified daily archives and current REST; retain each monthly discrepancy in the evidence report as a secondary-source conflict. The single BTC 2026-12-21 local correction remains separately applied and verified with its receipt.
- Implementation requirement: replace the monthly-only hard gate with a source-aware gate that verifies the full eligible project history against daily archives, independently corroborates the known discrepancy rows against REST, records monthly differences without treating monthly-only mismatches as fatal, and fails closed on missing/unverified daily sources or daily/REST disagreement. No calculation may run before the daily-source gate passes.
- Until that gate is implemented and passes, no first-touch or pattern calculations may run. This approval authorizes the source-policy implementation and required verification, not changes to the already-approved first-touch/pattern methodology, Pine code, indicator settings, or PR merge.
- Progress remains 75% until the new full-history daily-source gate passes and the approved research rerun completes. PR #2 remains open and unmerged.

## 2026-12-29 — DATA-01: approved daily-source gate implemented; verification pending

- Implemented `scripts/verify-binance-4h-daily-full-history.py`. It reads all four project CSVs without modifying them, identifies every eligible exact-duration valid 4H candle, downloads the corresponding Binance Spot daily 4H ZIP for each symbol/day, verifies each supplied SHA-256 checksum, and compares Open, High, Low, Close, base Volume, CloseTime, QuoteVolume and Trades. Missing/unverifiable daily archives, checksum failures, missing reference candles or field mismatches fail the gate. Official archive rows absent from the project CSV are recorded and never inserted. Concurrency is bounded at 12 workers with retry/backoff.
- Updated `scripts/reconcile-binance-4h-mismatches.py` to fail closed unless all 28 flagged rows match both daily archive and current Spot REST (56 row/reference checks), and all four BTC/ETH 1H child-aggregation checks match.
- Updated `scripts/run-first-touch-pattern-comparison.py` so calculations require both machine-readable DATA-01 reports and passing daily/REST checks. Monthly archive comparisons remain in the provenance report as secondary, non-blocking checks; monthly-only disagreements no longer override the approved daily source.
- Updated the workflow to compile and run the full-history daily gate first, then flagged-row daily/REST reconciliation, then the approved research runner. Artifact upload remains unconditional.
- Workflow push run #48, ID `52484901101`, was created for commit `42647a77c846102d751178b0edcd2b8560bca5fe` and was queued at the time of this note. No successful verification or research result is claimed yet. The full-history check is expected to be materially heavier than the former 28-row check; the run must be inspected for duration, throttling and completeness.
- Static-review caveat to resolve through the run: verify that the full-history report's eligible/matched counts equal the project eligible-row totals (BTC 20,441; ETH 13,993; SOL 13,932; BNB 13,994; total 62,360). Any discrepancy must be investigated before accepting the gate.
- No project CSV, Pine code, indicator setting, approved first-touch/pattern methodology, or PR merge state was changed. No first-touch/pattern calculations have yet been confirmed. Research progress remains 75%; PR #2 remains open/unmerged.


## 2026-12-29 — DATA-01 passed; approved first-touch/pattern descriptive comparison completed

- GitHub Actions workflow run #48, ID `52484901101`, completed successfully. Job conclusion: success. All compile, full-history verification, flagged-row reconciliation, research execution and artifact-upload steps passed. Run commit: `42647a77c846102d751178b0edcd2b8560bca5fe`. Artifact: `first-touch-pattern-comparison`, artifact ID `18130785479`, SHA-256 `7589ae24f63344db95ac574607b6d42144e42bcefac902e4dacb86edeb561145`.
- **Full-history daily archive gate passed:** 62,360/62,360 eligible full-duration project candles matched checksum-verified Binance Spot daily 4H archives; 10,405/10,405 symbol-day archives were verified; zero mismatches, missing daily references, retrieval/checksum failures, or eligible rows blocked by unavailable archives. Expected eligible counts were met: BTC 20,441; ETH 13,993; SOL 13,932; BNB 13,994.
- The verifier recorded 19 official archive rows absent from the project CSV and did not insert them. It excluded 39 invalid/short-duration project rows from eligible price-path research (38 shortened rows and one zero-duration row). Project CSVs were not modified by this verification.
- **Flagged-row reconciliation passed:** all 28 flagged 4H rows matched both checksum-verified daily archives and current Spot REST (28 + 28 matching checks); all four 1H child-aggregation checks matched. No retrieval errors. The report explicitly cautions that agreement is a consistency result, not independent proof of original truth.
- **Monthly archives remain secondary/report-only:** the run recorded 27 monthly-only row discrepancies (BTC 12, ETH 5, SOL 5, BNB 5). These did not override the approved daily source and did not block calculations. No local CSV rows were changed for these monthly-only differences.
- **Approved research execution completed descriptively:** report status `completed_descriptive_only`; TA-Lib 0.6.8 runtime verified. Output contains 10,900 structural events, 4,781 pattern detections, 87,144 event-distance-horizon rows, and 1,536 configuration summary rows. Structural-event labels: 3,945 pattern-present and 6,955 pattern-absent. Seven events had no next open in the same segment/partition and were excluded from entry-path outcome summaries; all 10,900 had evaluable six-prior-candle pattern windows.
- The output preserves UP and DOWN separately, four assets, lookbacks 20/40/55/80, ATR distances 0.5/1.0/1.5/2.0, horizons 24/48, and train/validation/previously-exposed-recent partitions. Pattern-present vs pattern-absent summaries are provided at each configuration. The pooled seven-family flag is the planned comparison; family/polarity breakdowns remain descriptive.
- **No inferential conclusion is authorized by this output.** It reports counts and shares only: no confidence intervals, p-values, dependence correction, matched-random inference, or calibrated probabilities. Events, lookbacks and market paths overlap and are dependent; the previously exposed recent partition is not an untouched holdout. Do not select a pattern family, ATR distance, horizon, asset or lookback based on the largest raw result. ATR distances and horizons remain research comparators, not live target settings.
- This run completes the previously blocked DATA-01 full-history source verification and the approved first-touch/pattern descriptive comparison. It does not complete the broader research program, approve any live indicator formula/settings, or authorize Pine implementation. The study-case PDF remains the governing foundation; this approved protocol is a disclosed research convention, not a formula stated verbatim in the PDF.
- **Next research task:** audit the generated event ledger and configuration summaries, then prepare a clearly disclosed proposal for uncertainty estimation, resampling unit, confirmatory test family and multiplicity correction. Obtain user approval before adding inferential claims. Keep PR #2 open/unmerged; no merge, rebase, Pine edit, or indicator-setting change was performed.


## 2026-12-29 — first-touch artifact structural audit

- Reviewed the generated event ledger, structural-event file, pattern detections and configuration summary after workflow run 52484901101.
- Ledger integrity checks passed: 10,893 entry-eligible structural events each have exactly eight outcome rows (four ATR distances × two horizons), producing 87,144 rows. Entry time is exactly the next 4H candle open after the signal. Every summary row's F/A/U/N/C counts sum to its event count.
- Outcome cross-check passed: for every event/distance pair, an H24 first-touch result never changes in H48. The only H24-to-H48 transitions were from N to a later F/A/U or C; no already-resolved F/A/U/C outcome changed. This is consistent with the frozen first-touch observation contract.
- All 10,900 structural events had complete, same-segment six-prior-candle pattern windows. Seven lacked a valid next open in the same segment/partition and therefore have no entry-path rows. The remaining 10,893 events form the outcome ledger. There were no not-evaluable pattern windows in this run.
- All 5,212 event-linked pattern hits were timestamped within the six completed candles immediately before their signal and shared the event's integrity segment. The 4,781 detector output rows also satisfy the 48-bar de-clustering spacing within each symbol/family/polarity/phase/segment group (minimum observed spacing: 48 bars).
- Across the 768 paired configuration cells (asset × lookback × direction × partition × ATR distance × horizon), pattern-present versus pattern-absent favourable-share differences were mixed: 392 positive, 374 negative, 2 ties; median difference +0.392 percentage points, interquartile range -8.186 to +7.614 points. This is a descriptive consistency check only. The cells are highly dependent, sample sizes differ, and this count is not an inferential test or evidence of a pattern edge.
- No structural ledger or summary arithmetic defect was found in these checks. The audit does not establish detector predictive validity, uncertainty bounds, independence, or calibration. Continue to prohibit best-cell selection and inferential claims until the uncertainty/multiplicity protocol is proposed and approved.
- PR #2 remains open and unmerged. Its current description still labels the work documentation-only even though the branch now includes research scripts/workflow changes and generated research documentation; this is a metadata mismatch to correct before any future merge review. No merge was performed.


## 2026-12-29 — inference protocol proposal (pending user approval; no tests run)

### Purpose and status

- The DATA-01-gated descriptive artifact has passed structural checks. Its 768 configuration cells are dependent because they reuse events, assets, lookbacks, horizons and overlapping market paths. Treating event rows or cells as independent would understate uncertainty.
- This section proposes an uncertainty and multiplicity protocol for review. It is not prescribed by the study-case PDF, is not an approved formula, and does not authorize inferential calculations yet.
- No inferential tests, bootstrap runs, confidence intervals, adjusted p-values, feature selection, or Pine changes have been performed under this proposal.

### Proposed estimand

- For each frozen configuration cell (asset × lookback × direction × partition × ATR distance × horizon), estimate the difference in favourable-first-touch incidence:
  `Delta = F_share(pattern-present) - F_share(pattern-absent)`.
- Use the existing `F_share` definition: F events divided by all eligible events in that group. A, U, N and C remain in the denominator and are separately reported. Therefore this is favourable-first-touch incidence per event, **not** the probability of F conditional on a resolved F/A contest and not a trade win rate.
- Keep BTC, ETH, SOL and BNB separate; keep UP and DOWN separate; do not pool assets or pattern families. The seven-family pooled presence flag remains the only pattern feature in this comparison. Family/polarity breakdowns remain descriptive.
- Preserve the complete F/A/U/N/C vector in outputs. The inferential primary statistic is only the F-share difference; do not quietly promote another outcome category after seeing results.

### Proposed dependence-aware uncertainty procedure

- Use a stationary block bootstrap on the chronological 4H signal-time index, not an IID event bootstrap and not the previous one-position-at-a-time random sampler.
- Resample whole UTC time blocks jointly across BTC, ETH, SOL and BNB. At each sampled timestamp, carry every asset's events and all configuration/event records together. This preserves contemporaneous cross-asset shocks and the dependence between lookbacks, ATR distances, horizons, pattern labels and overlapping signal paths.
- Keep the original integrity/availability masks and partition labels attached to their timestamps. Never create synthetic candles, join indicator warm-ups across source gaps, or allow a resampling block to cross train/validation/recent partition boundaries. The bootstrap operates on the frozen event ledger; it does not recompute signals or pretend that the observed event set was regenerated.
- Set the expected block length using a corrected Politis–White automatic block-length selector (Politis & White, 2004; correction by Patton, Politis & White, 2009) applied to the relevant chronological score/influence series. Because the longest outcome horizon is 48 bars and paths overlap mechanically within that window, impose a proposed minimum expected block length of 48 4H bars. This 48-bar floor is a conservative project convention, not a theorem from those papers.
- Report sensitivity runs at expected block lengths of 48, 96 and 192 bars in addition to the automatically selected length. If the automatic selector cannot be applied reliably to the sparse/event score series, stop and return the issue for review rather than substitute an arbitrary length.


- **Common block-length rule clarified:** estimate the corrected automatic expected block length separately for each of the 768 chronological cell-level score/influence series, then use the maximum selected length across cells (subject to the proposed 48-bar floor) as the single shared expected length for the synchronized bootstrap. This avoids giving short-memory cells shorter blocks than other tested cells while retaining a joint resampling calendar. Report the automatic common length explicitly; if it exceeds 192 bars, include it as an additional sensitivity case. If any cell's selector is undefined or unstable, do not silently omit that cell or fall back to an arbitrary length—pause and return the issue for review.

- Generate 10,000 bootstrap replicates for final inference, with a fixed recorded random seed and Monte Carlo diagnostics. A smaller pilot may be used only to test implementation and must not be reported as evidence.

### Proposed multiplicity control

- Treat every frozen cell in the full comparison grid—4 assets × 4 lookbacks × 2 directions × 3 partitions × 4 ATR distances × 2 horizons = 768—as one family of hypotheses for the pooled seven-family pattern-presence effect.
- Use studentized statistics and the Romano–Wolf stepdown max-T procedure to control family-wise error at 5%, using the same synchronized block-bootstrap replicates for all cells. Report adjusted p-values and 95% simultaneous confidence intervals; retain unadjusted estimates as descriptive context only.
- This controls multiplicity within this explicitly frozen 768-cell grid. It does **not** correct for every prior experiment, alternative detector, feature, parameter or analysis already explored elsewhere in the project. Therefore even adjusted findings remain exploratory and cannot be described as prospective confirmation.
- Do not use the smallest adjusted p-value, largest effect, or most favourable cell to choose a live setting. No target distance, horizon, asset, lookback or pattern family is selected by this analysis.

### Limitations and required implementation checks

- This is conditional inference on the observed, DATA-01-verified event ledger. Because signals are not regenerated in bootstrap samples, uncertainty from detector/event-generation itself is not fully represented.
- The stationary bootstrap assumes dependence weakens sufficiently with time under its regularity conditions. Crypto regime changes and nonstationarity may violate those assumptions; report block-length sensitivity and partition-specific results, and avoid claiming universal calibration.
- Before implementation, validate the synchronized timestamp/block construction, integrity masks, partition isolation, sparse score series, corrected automatic block-length routine, studentization, and Romano–Wolf stepdown implementation against small deterministic fixtures.
- Keep training and previously exposed recent partitions labelled as such. None is an untouched prospective holdout. A later untouched chronological period would be needed for genuinely prospective validation.
- The 48/96/192 sensitivity lengths, 48-bar floor, 10,000 replicates, F-share estimand, 768-cell family and 5% family-wise threshold are all proposed operational choices requiring user approval; they are not study-case PDF requirements.

### Primary methodological sources

- Politis, D. N. & Romano, J. P. (1994), “The Stationary Bootstrap,” *Journal of the American Statistical Association*, 89(428), 1303–1313. DOI: https://doi.org/10.1080/01621459.1994.10476870
- Politis, D. N. & White, H. (2004), “Automatic Block-Length Selection for the Dependent Bootstrap,” *Econometric Reviews*, 23(1), 53–70. DOI: https://doi.org/10.1081/ETC-120028836
- Patton, A., Politis, D. N. & White, H. (2009), “Correction to ‘Automatic Block-Length Selection for the Dependent Bootstrap’,” *Econometric Reviews*, 28(4), 372–375. DOI: https://doi.org/10.1080/07474930802459016
- Romano, J. P. & Wolf, M. (2005), “Stepwise Multiple Testing as Formalized Data Snooping,” *Econometrica*, 73, 1237–1282. DOI: https://doi.org/10.1111/j.1468-0262.2005.00615.x
- Sullivan, R., Timmermann, A. & White, H. (1999/2002), “Data-Snooping, Technical Trading Rule Performance, and the Bootstrap,” *The Journal of Finance*, 54(5), 1647–1691. DOI: https://doi.org/10.1111/0022-1082.00163

### Approval gate

- Await explicit user approval or requested revisions to this proposal before implementing the bootstrap, calculating confidence intervals/p-values, or making inferential claims. Until then, preserve the current descriptive results and continue no statistical testing.


- PR #2 metadata was corrected to describe the branch's actual contents: continuity documentation, DATA-01 verification scripts/workflow, and the completed descriptive pipeline. The PR remains open and unmerged; no code or research methodology was changed by this metadata update.


## 2026-12-29 — inference protocol approved; implementation and verification in progress

- User explicitly approved the dependence-aware inference proposal. This approval authorizes implementation and inferential analysis under the frozen protocol; it does not authorize Pine implementation, live target selection, or changing the approved first-touch/pattern observation contract.
- Added `scripts/run-first-touch-inference.py`. It consumes the frozen event ledger and descriptive summary, verifies all 87,144 ledger rows and all 1,536 pattern-group summary records reconcile, constructs one chronological 4H influence series for each of the 768 configuration cells, and estimates the corrected Politis–White expected stationary-bootstrap block length for every cell.
- Formula audit correction: Politis & White (2004), p. 59–60, specify the practical implied-correlation threshold using base-10 logarithms (their footnote explicitly defines `log` as base 10). The selector therefore uses `K_N = ceil(max(5, sqrt(log10(N))))`, `c=2), and `M=2*m_hat` capped by `round(sqrt(N))+K_N`. The previous natural-log draft was corrected before accepting any inference output.
- The block-length calculation uses `G_hat = sum(lambda(k/M) * |k| * R_hat(k))` and the Patton–Politis–White (2009) correction `D_SB_hat = 2*g_hat(0)^2`. The common expected block length is the maximum selected value across the 768 cell score series, rounded up and subject to the approved 48-bar floor. Local calculation against the audited ledger gives a preliminary maximum of about 82.7 bars and common length 83; the workflow output must independently reproduce this before it is accepted.
- The stationary bootstrap uses geometric block lengths, uniform block starts and circular wrapping within each partition. A single sampled time-index multiplicity vector is shared by all assets/configurations within that partition, preserving contemporaneous cross-asset and cross-configuration dependence. Train, validation and previously-exposed-recent partitions are resampled separately; no block crosses partition boundaries.
- For each distinct expected length among the automatic common length and 48/96/192-bar sensitivity settings, run 10,000 replicates with recorded deterministic seeds. If the automatic common length exceeds 192, it is included as an additional scenario. A replicate that loses either pattern group in any cell causes a fail-closed stop; it is not silently dropped.
- The inferential estimand is the difference in F-share (F divided by all eligible events) between pattern-present and pattern-absent events. A/U/N/C remain in the denominator. The implementation computes two-sided studentized Romano–Wolf stepdown max-|t| adjusted p-values across the frozen 768-cell family, using the original-sample bootstrap standard error in bootstrap t statistics (the first-order-consistent fixed-studentization option discussed by Romano & Wolf). It also reports two-sided 95% single-step max-|t| simultaneous confidence intervals, unadjusted p-values, approximate p-value Monte Carlo standard errors, and block-length sensitivity.
- Deterministic self-tests cover the corrected PWSD selector on an autocorrelated fixture, stationary-bootstrap index construction, and Romano–Wolf p-value/interval invariants. The workflow compiles and runs these tests before the full inference step.
- Interpretation caveats: this is conditional inference on the observed event ledger; it does not regenerate Donchian signals or TA-Lib detections. The 768-cell correction does not cover every earlier exploratory experiment. The partitions are resampled independently, so residual dependence between partition-specific test statistics is not directly recreated. The previously exposed recent partition is not an untouched holdout. Stationarity/mixing assumptions may be imperfect under crypto regime changes.
- Primary references:
  - Politis, D. N. & White, H. (2004), “Automatic Block-Length Selection for the Dependent Bootstrap,” *Econometric Reviews*, 23(1), 53–70. DOI: https://doi.org/10.1081/ETC-120028836.
  - Patton, A., Politis, D. N. & White, H. (2009), “Correction to ‘Automatic Block-Length Selection for the Dependent Bootstrap’,” *Econometric Reviews*, 28(4), 372–375. DOI: https://doi.org/10.1080/07474930802459016.
  - Politis, D. N. & Romano, J. P. (1994), “The Stationary Bootstrap,” *Journal of the American Statistical Association*, 89(428), 1303–1313. DOI: https://doi.org/10.1080/01621459.1994.10476870.
  - Romano, J. P. & Wolf, M. (2005), “Stepwise Multiple Testing as Formalized Data Snooping,” *Econometrica*, 73, 1237–1282. DOI: https://doi.org/10.1111/j.1468-0262.2005.00615.x.
- Workflow runs #65 (`52489686915`) and #67 (`52489812080`) were cancelled before the full-history gate completed; neither produced accepted inference evidence. The duplicate pull-request trigger was removed so the research workflow now runs once on relevant branch pushes (or manual dispatch), with a shared concurrency group. Latest authoritative run #68, ID `52489898351`, uses commit `ef21f07e29585c0b3b9bb3f5ad8a87173692e622`, includes the base-10 selector correction and is queued. Earlier natural-log runs and cancelled runs are not accepted as inference evidence.
- Until run #65 completes and its artifacts are audited, no inferential result is claimed. Research progress remains 75%. PR #2 remains open/unmerged; no market-data CSV, Pine code or indicator settings were changed.


## 2026-12-29 — first conditional-inference attempt stopped on a sparse bootstrap replicate

- Inference-only workflow run #1, ID `52490705485`, successfully downloaded the frozen run-48 artifact, verified both input CSV SHA-256 hashes, rechecked the full-history DATA-01 receipt (62,360/62,360 matched; 10,405/10,405 daily archives; zero mismatches/retrieval failures), verified the 28-row daily/REST reconciliation, compiled the script and passed deterministic self-tests.
- The raw event-resampling bootstrap then stopped fail-closed at validation replicate 7,279 of the 48-bar scenario because one cell's resampled sample contained zero events in either the pattern-present or pattern-absent group. Its F-share difference is therefore undefined for that replicate. The workflow did not drop the replicate, impute a value, or produce accepted p-values/confidence intervals. The uploaded artifact is diagnostic only and is not inference evidence.
- This demonstrates a finite-sample edge case in the exact ratio bootstrap for sparse pattern groups. The frozen ledger itself remains valid; no DATA-01 issue was found and no source data changed.
- **Proposed adjustment pending explicit user approval:** use the same corrected stationary block bootstrap on the 768 chronological influence-function score series already constructed for block-length selection. For cell (j), retain the observed estimate (hat\Delta_j), resample synchronized 4H blocks of the influence series (I_{j,t}), and form (hat\Delta_j^* = \hat\Delta_j + \sum_{t=1}^{T} I_{j,t^*}). The score series is the first-order linearization of the pattern-present minus pattern-absent F-share difference. One synchronized time-index sample remains shared across all assets/configurations within each partition, preserving the dependence structure; the bootstrap no longer recomputes a finite-sample group ratio that can be undefined when a rare group disappears.
- Trade-off: this is a first-order influence-function/block-bootstrap approximation rather than the exact finite-sample ratio-resampling bootstrap. It avoids conditioning on valid replicates or silently replacing them, but its approximation may be less accurate in cells with very small pattern groups. The output would explicitly label this limitation; we can additionally compare it against the exact ratio bootstrap on a smaller diagnostic run where all groups remain represented.
- The theoretical basis for bootstrapping approximately linear statistics through their influence-function time series is discussed in Bühlmann (2002) and Shao (2010). These sources support the general approach, not a guarantee for this project's finite-sample cells:
  - Bühlmann, P. (2002), “Bootstraps for Time Series,” *Statistical Science*, 17(1), 52–72. DOI: https://doi.org/10.1214/ss/1023798998.
  - Shao, X. (2010), “The Dependent Wild Bootstrap,” *Journal of the American Statistical Association*, 105(489), 218–235. DOI: https://doi.org/10.1198/jasa.2009.tm08744.
- Await explicit approval before changing the bootstrap statistic and rerunning inference. Do not interpret the diagnostic artifact or the pilot calculations as evidence. The full combined workflow run #68 is still a redundant full-history rerun; its inference step uses the same raw-ratio implementation and is not accepted if it encounters the same undefined-replicate issue.
- PR #2 remains open and unmerged. No Pine code, live indicator settings or market-data CSVs were changed.


## 2026-12-29 — influence-function bootstrap approved and implemented; verification pending

- User explicitly approved replacing the raw finite-sample ratio bootstrap with the first-order influence-function bootstrap after the raw-ratio workflow stopped when a sparse pattern group disappeared in a resample. This approval is limited to the inference statistic; it does not authorize changing the event ledger, DATA-01 policy, first-touch outcome definitions, target settings, Pine code, or indicator implementation.
- Updated `scripts/run-first-touch-inference.py` to retain each observed cell estimate \u0394-hat and form each bootstrap estimate as \u0394-hat-star = \u0394-hat + sum of the cell's chronological influence scores at the synchronized stationary-bootstrap timestamp draws. The timestamp multiplicities are common across all cells/assets within each partition, and partitions remain isolated.
- The influence series is checked to sum to zero within numerical tolerance. Deterministic self-tests now include a small influence-function bootstrap fixture in addition to the corrected PWSD, stationary-index and Romano–Wolf checks.
- The sparse-group failure mode is removed because bootstrap replicates no longer recompute present/absent finite-sample F-share ratios. No replicate is dropped or imputed. This is a first-order approximation, not exact finite-sample ratio resampling; cells with very small pattern groups may have weaker approximation accuracy, and that limitation is carried into the output metadata.
- The corrected Politis–White/Patton–Politis–White selector, common maximum block length, 48/96/192 sensitivity scenarios, 10,000 replicates, synchronized Politis–Romano stationary blocks, 768-cell Romano–Wolf stepdown family, and simultaneous intervals remain unchanged.
- The inference-only workflow remains the execution path and continues to download the frozen run-48 artifact and verify the exact CSV hashes and DATA-01 receipts. The full-history workflow no longer triggers merely because the inference script changes; this prevents unnecessary repeated archive downloads. A change to the full-history workflow itself still triggers one full validation run under its normal path filter.
- Implementation has been committed, but no new inference result is accepted until the workflow completes, its artifact is inspected, the block-length output is reconciled, and all 10,000 replicates per scenario plus Romano–Wolf outputs pass audit. Research progress remains unchanged at 75% until that audit.
- Primary theoretical references remain Bühlmann (2002), *Bootstraps for Time Series*, DOI 10.1214/ss/1023798998, and Shao (2010), *The Dependent Wild Bootstrap*, DOI 10.1198/jasa.2009.tm08744. These support the general use of influence-function/approximately linear statistics in dependent time-series bootstrap settings; neither paper prescribes this project's exact implementation.
- PR #2 remains open and unmerged. No market-data CSV, Pine code, live indicator setting, or event-ledger source file was changed.


## 2026-12-29 — conditional first-touch inference completed and independently cross-run audited

- Frozen-ledger inference-only workflow run #2 (ID `52492962785`) completed successfully and uploaded artifact `first-touch-conditional-inference` (artifact ID `18132941871`; ZIP SHA-256 `e9f982f7f6952d2cd631d3b977e5f45d7f51fa1d6d3c087d63833fc73e279dc6`). The full-history workflow run #70 (ID `52492969499`) also completed successfully, including the DATA-01 daily archive gate, flagged-row reconciliation, detector/event-ledger build, deterministic inference tests and conditional inference.
- Full-history source gate in run #70: 62,360/62,360 eligible project candles matched checksum-verified Binance daily archives; 10,405/10,405 symbol-days verified; zero daily mismatches, missing references or retrieval/checksum failures. All 28 flagged rows matched both daily archive and current Spot REST; both 1H-child aggregation checks for daily and REST matched. Monthly archives remain secondary-only and their known discrepancies do not override the passing daily+REST gate.
- Independent artifact comparison: run #2 and run #70 have byte-identical event-ledger CSV (SHA-256 `f71438946fff92199ef01c4be43b587eebd6be48354e71b7a0ff8d56ec727709`), descriptive-summary CSV (`d64d95d33de5b2f09837d3237d35b94ed5a2d23f92291c43c1b5ccfe89b1a2a6`), inference-results CSV (`da92e7a1e4f281e7894f0ecf271b33f4dc9870c43c25cf1ce5adb23c4df69eed`) and block-length CSV (`5b7704a7d4ec224a540a3b9ee7eb01925d5a34c7dead5fbf6b4e2ce0c3616dfd`). The inference-summary JSON is identical apart from its generated-at timestamp. This establishes reproducibility across the frozen-ledger and full-history workflows.
- Inference input reconciled 87,144 event-distance-horizon rows and all 1,536 pattern-group summary records across the frozen 768-cell family. Four scenarios completed with 10,000 replicates each: expected block lengths 48, automatic common 83, 96 and 192. The automatic selector's maximum raw expected length was 82.6928 bars; no selector failures. The 95% familywise Romano–Wolf stepdown procedure and 95% simultaneous max-|t| intervals completed for all 768 cells in every scenario.
- **Only one cell survives Romano–Wolf adjustment at familywise 5% in all four scenarios:** SOLUSDT, Donchian lookback 55, UP, validation partition, 1.5 ATR favourable/adverse barrier, 24-bar horizon. Pooled seven-family pattern-present events: 30/43 F (69.77%); pattern-absent: 27/72 F (37.50%); F-share difference +0.322674 (32.27 percentage points). Adjusted p-values by block length: 48 = 0.02450; 83 = 0.02070; 96 = 0.01680; 192 = 0.01540. The corresponding simultaneous 95% intervals all remain above zero: [0.01584, 0.62950], [0.01956, 0.62579], [0.02544, 0.61991], [0.02561, 0.61974].
- No BTCUSDT, ETHUSDT or BNBUSDT cell survives correction in any scenario. No cell in the previously-exposed-recent partition survives. This matters because BTC/ETH/BNB remain the project's core assets; the sole surviving result is in SOL, which remains optional/volatility-context rather than a core basis for indicator methodology.
- Interpretation is deliberately narrow: this is a conditional comparison within the observed Donchian event population, using the pooled seven-family pattern flag from the six completed candles before the breakout. It does not identify which of the seven pattern families contributed, does not show that a pattern improves outcomes versus an outcome-independent/random timing benchmark, and does not regenerate signal or detector events. The significant cell has only 43 pattern-present and 72 pattern-absent observations and a wide simultaneous interval. The first-order influence-function bootstrap is an approximation rather than exact finite-sample ratio resampling; crypto stationarity/mixing assumptions may be imperfect. Multiplicity correction covers the frozen 768-cell family, not all earlier exploratory analyses. Previously exposed recent data is not an untouched prospective holdout.
- Therefore this result is **not** a calibrated target probability, win rate, expected trade return, selected ATR target, pattern-to-T1/T2/T3 mapping, production rule or authorization to implement Pine. No target setting or indicator code changed. The raw-ratio bootstrap's sparse-group failure remains diagnostic only; all accepted inference outputs come from the explicitly approved influence-function method.
- Research progress is updated from 75% to **80%** on a milestone basis: DATA-01 full-history verification, first-touch/pattern event comparison and conditional inference are now executed and audited. Remaining work includes outcome-independent benchmark interpretation, comparing statistical price-path targets with direct target-reach probabilities and structure-adjusted targets, projection calibration/robustness, and prospective validation before any indicator implementation decision.
- PR #2 remains open and unmerged. No merge/rebase, market-data CSV modification, Pine implementation or live indicator-setting change occurred.


## 2026-12-29 — outcome-independent benchmark interpretation audit

- Completed a primary-literature and estimand review following the audited conditional first-touch inference.
- Confirmed the existing pattern inference is conditional on observed Donchian events only; it does not establish detector-versus-random-timing superiority.
- A count/order/direction/context-matched synthetic schedule is a constructed timing reference, not automatically a valid randomization null. Donchian timestamps are deterministically selected from the same price path used for outcomes; exchangeability is not established by matching constraints alone. Do not report schedule-tail proportions as confirmatory p-values, causal effects or family-wise error-controlled evidence without a defensible assignment/exchangeability model.
- Kept distinct: (1) descriptive actual-versus-constructed schedule positioning; (2) out-of-sample forecast accuracy versus a simple forecast baseline. For the latter, relevant primary frameworks include Diebold–Mariano (1995) for paired forecast-loss comparison, Giacomini–White (2006) for conditional predictive ability, and White (2000)/Hansen (2005) for data-snooping/model-family comparisons. These methods require a valid forecast/loss family and do not validate arbitrary timestamp randomization.
- Reaffirmed that C is right-censored/unresolved, not N. The approved F-share denominator includes F/A/U/N/C for its stated conditional association estimand; it is not a calibrated fixed-horizon probability among fully observed paths. A future forecast scoring design must resolve censoring explicitly.
- Existing projection study remains unchanged: 0.5/1/1.5/2 ATR, 24/48 bars; near-even unconditional 1 ATR/24-bar F-versus-A first touch; no robust structural/SR improvement; relative-ATR grouping worsened macro Brier. No live target formula is selected.
- **Proposal only:** freeze a point-in-time forecast issued at every eligible timestamp, a simple earlier-data-only baseline, a predeclared outcome/loss and censoring treatment, chronological evaluation, dependence-aware uncertainty, multiplicity control, and an untouched prospective holdout. Keep UP/DOWN and core assets separate. Obtain approval before any new estimator, formula or market-data calculation not specified by the study-case PDF.
- Sources: White (2000), DOI 10.1111/1468-0262.00152; Hansen (2005), DOI 10.1198/073500105000000063; Diebold & Mariano (1995), DOI 10.1080/07350015.1995.10524599; Giacomini & White (2006), DOI 10.1111/j.1468-0262.2006.00718.x; Politis & Romano (1994), DOI 10.1080/01621459.1994.10476870.
- Static literature/estimand audit only: no schedules, forecasts, outcome calculations, statistical tests, simulations, scripts, workflows, CSVs or Pine code changed. Research progress remains 80%.
- Repository comparison shows the research branch divergent from main (354 ahead, 5 behind at audit). No merge, rebase or PR integration action taken.


- Additional censoring literature review: F/A are competing first-touch causes; U remains an ambiguous same-candle outcome requiring an explicit policy; N is observed no-touch through H; C is right-censored interruption. A fixed-H favourable-touch forecast should be evaluated as a cumulative-incidence prediction with A treated as competing, not censoring. C cannot be scored as N. Graf et al. (1999), Gerds & Schumacher (2006; DOI 10.1002/bimj.200610301) and Schoop et al. (2011; DOI 10.1002/bimj.201000073) provide survival/competing-risk prediction-error methods. IPCW requires a credible censoring model and conditional-independence/positivity assumptions; these are not established for the project's data-boundary censoring. Complete-case scoring changes the target population and can be selected. No censoring estimator or scoring rule is selected.


## 2026-12-29 — forecast evaluation and censoring protocol design (proposal; no calculations authorized)

- Cross-checked the current `RESEARCH_MASTER_README.md` and this decision log before resuming. The last unfinished task was to draft a forecast-versus-baseline protocol and resolve how C observations should be handled.
- Inspected `scripts/run-first-touch-pattern-comparison.py`. C is returned when the first-touch loop cannot observe the full requested H horizon because it reaches the end of available rows, a different integrity segment, or the current chronological partition's end. Integrity segments restart after invalid rows and after any gap where adjacent valid open times differ from one 4H interval.
- The ledger has `outcome` and `observed_bars`, but does not record a dedicated censoring reason or censor timestamp. The mechanism can be identified from source code; cause-specific C counts cannot be asserted until a row-level audit reconstructs the first stopping boundary. Candidate causes: invalid/shortened row, missing 4H slot, partition end, dataset end. Do not modify the frozen ledger during that audit.
- Important distinction: partition-end censoring is administrative and deterministic; data-segment interruption reflects the candle-integrity policy. Keep these causes separate in all future summaries.
- Proposed binary target for a fixed direction/distance/H: 1 if F occurs first by H; 0 if A occurs first or N is observed after full H. F/A are competing first-touch causes. U (same-candle dual range touch) and C (interrupted follow-up) have unknown binary labels; neither is silently assigned to F/A/N. For DOWN, F means the downward directional barrier was first, not profitable spot-long return. UP/DOWN must remain separate.
- Proposed assumption-light primary scoring candidate: paired Brier-loss difference between candidate and baseline forecasts on the same origins, with per-origin lower/upper bounds for U/C obtained by evaluating both possible binary labels. An upper bound below zero would mean candidate loss is lower under every assignment of unknown labels; an interval crossing zero is inconclusive. This is a worst-case partial-identification design, not an accepted estimator/result. Its conservatism and aggregation/inference details still need review.
- Complete-follow-up scoring may be reported only as a secondary, explicitly selected-subpopulation analysis. Since completeness depends on future data and can vary by era/regime, it must not be described as an unbiased estimate for all origins.
- IPCW is not selected. It requires a defensible censoring model, conditional independent-censoring assumptions, positivity and stable-weight diagnostics; none are established for the current data-boundary mechanism. Never score C as N.
- Proposed forecast comparison: point-in-time forecasts at completed 4H closes; all features known at the forecast origin; simple baseline fitted only on earlier chronological data; freeze update schedule, forecast origins, target, distances/horizons, loss, chronological splits, dependence-aware uncertainty and multiplicity family. Compare statistical path references, direct first-touch probabilities and structure-adjusted variants separately. BTC/ETH/BNB primary, SOL optional; UP/DOWN separate. The prior target study remains descriptive, not calibration evidence.
- Primary literature checked: Gerds & Schumacher (2006), DOI 10.1002/bimj.200610301; Schoop et al. (2011), DOI 10.1002/bimj.201000073; Diebold & Mariano (1995), DOI 10.1080/07350015.1995.10524599; Giacomini & White (2006), DOI 10.1111/j.1468-0262.2006.00718.x. These support censoring-aware/competing-risk prediction assessment and paired/conditional forecast evaluation in their stated settings; they do not establish the assumptions or validate the proposed implementation for this project.
- This continuation was a source-code and literature audit only. No C counts, forecasts, outcome calculations, Brier scores, tests, confidence intervals, scripts, workflows, CSVs or Pine code were produced or changed.
- No new method is approved. The bounded paired Brier-loss proposal must be reviewed before any calculations. Next task: read-only row-level classification of every C record by its first censoring boundary, using the frozen event ledger and verified candle rows; then finalize the scoring protocol for explicit approval.
- Research progress remains **80%**. PR #2 remains open/unmerged; no merge/rebase or branch integration action occurred.


## 2026-12-29 — read-only C-boundary audit completed against frozen run #70

- Audited the frozen run #70 artifact ID `18133008061`; did not regenerate or modify the event ledger.
- Recomputed raw SHA-256 for the four current research-branch market-data CSV files and matched the run #70 `provenance.json` hashes exactly (BTC `830207da0769acc63eaef5e4408e32654b145fcb4144120172bb947c5c1c4185`; ETH `0d6c9b06dc991bb3e65d5efd73ce5c4cc33af7e7dbb01a39bca6540c3ca6c583`; SOL `d16856b312175644d032bc20e425e15415576c85998677e52bfe8ada07483761`; BNB `a65e796c972dbcec02fad5b4a963428ab204f7d602ef492fcc31d9031cec8512`). This establishes that the C audit used the exact CSV bytes that generated the frozen artifact.
- Classified all 231 C ledger rows by their first stopping boundary:
  - 157 (68.0%) invalid shortened 4H candle row;
  - 50 (21.6%) chronological partition end;
  - 24 (10.4%) dataset end.
- The shortened-row cases correspond to 19 distinct boundary contexts (14 BTC, 1 ETH, 4 SOL). In each, the first next source row was at the next 4H open but had a CloseTime earlier than the required full-bar CloseTime. BNB had no invalid-row C cases.
- Partition-end cases comprise six contexts and 50 ledger rows (BTC 6, ETH 6, SOL 32, BNB 6); the next candle is after the training split's 2023-03-27 16:00 UTC end.
- Dataset-end cases comprise five contexts and 24 ledger rows (BTC 4, ETH 8, SOL 8, BNB 4); the requested horizon exceeds the final candle available in the frozen CSV snapshot (data ends on 2026-12-21).
- No first stopping boundary was a standalone missing-4H-slot boundary. For shortened-row cases the first next source row itself is invalid; later history falls outside the same integrity segment.
- These are ledger-row counts, not independent incidents: multiple rows share signal origins across direction/distance/horizon configurations.
- Interpretation: C is heterogeneous. 68.0% is due to the fail-closed integrity rule; 32.0% is administrative truncation. The audit does not establish independent censoring or justify IPCW. Partition/data-end C is not evidence of no barrier touch. Preserve all C rows as C; never recode them as N.
- The audit supports cause-stratified descriptive reporting, but does not prove the proposed bounded paired Brier-loss approach is the best forecast metric. That proposal remains unapproved. No forecasts, Brier scores, hypothesis tests, confidence intervals or calibration calculations were run.
- Next gate: inspect the study-case PDF's exact projection/forecast requirements alongside the existing analytical specification, then submit a final forecast target and scoring protocol for explicit approval before generating forecasts or scores.
- No source data, ledger, scripts, workflows or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Progress remains **80%**; this resolves C accounting but not calibration, projection robustness or prospective validation.


## 2026-12-29 — governing PDF and analytical-specification cross-check

- Inspected the seven-page image-only `study case.pdf` page by page and cross-checked it against `research-protocols/ai-trading-edge-analytical-specification-v1.md` (blob SHA `582d98e5bb8abfecfb3cd5ce54630157b98be316`). The PDF remains governing; the analytical specification consolidates project decisions and does not replace it.
- PDF pp. 1 and 7 define the model chain as data → signal → risk → order and caution against asking a model what to buy; test whether measured scores predict anything instead. Project boundary remains projection/measurement only, with user-controlled entries/exits and no autonomous order execution.
- PDF p. 2 requires a break-even hit-rate calculation before claiming economic edge, using (P_{BE}=(L+C)/(W+L)), with W/L and costs defined. It also requires at least three baselines: coin flip, buy-and-hold and the simplest viable rule. Report improvement over the best metric-compatible baseline, not raw score; if the gap is zero, prefer the baseline. These baselines are not all comparable under one forecast loss: coin flip and simple rule may share a directional/forecast target; buy-and-hold is a net-return opportunity-cost benchmark. Exact simple-rule definition and forecast loss remain unapproved. Include the project's 0.10% per-side fee and 1/5 bp slippage sensitivities in any economic return comparison.
- PDF p. 3 requires chronological splits, no random time-series split, and an embargo at least as long as the maximum holding period. Any future 48-bar forecast/outcome model therefore needs at least a 48-bar gap between training outcomes and validation/test. The existing first-touch event ledger is descriptive, not a fitted forecast model; its near-adjacent train/validation edge cannot be reused as the fitted-model validation design. Previously exposed recent data is not a holdout.
- PDF pp. 3–4 and 6 require repeated uncertainty checks, caution against a single confidence figure or favorable slice, and warn that extra inputs can add noise. Freeze features, scales and model version during each evaluation.
- PDF pp. 5 and 7 separate model authority and risk controls and describe stages before real size: backtest, post-cutoff test, paper trading, then small real-money use. The PDF's volatility-sizing idea is not adopted here: this project is projection-only and has no approved risk budget or entry/exit strategy.
- Correction: the earlier forecast proposal's single simple baseline was incomplete relative to PDF p. 2. It is superseded by the three-baseline requirement above. Do not combine incompatible metrics to choose a single "best" baseline.
- The existing target study already compared statistical price-path references, direct target-reach rates and structure-adjusted variants. Unconditional reach is not favourable-first-touch probability; 1 ATR/24-bar first-touch was near even F versus A; relative-ATR grouping worsened macro Brier; structural caps and S/R proximity did not improve tested errors. These remain descriptive results, not calibrated probabilities.
- Future research must distinguish (a) reaching a level, (b) favourable versus adverse first touch, and (c) economic trade outcome. They are different targets. The PDF does not prescribe the statistical price-path, direct probability or structure-adjustment formula. Any new formula remains a proposal requiring explicit approval before calculation.
- The PDF break-even equation cannot be populated until W, L and C are defined by an approved trade/payoff model. Do not invent a hypothetical strategy to manufacture a break-even number when the indicator is projection-only and entries/exits remain user decisions.
- No new forecast, Brier, hit-rate or economic-return calculation was run. No estimator, target probability, simple-rule baseline or bounded-Brier method is approved.
- Next: draft a PDF-compliant forecast protocol that separates reach/first-touch/economic targets; specifies all three baselines with metric compatibility; includes a 48-bar embargo for 48-bar horizons; and resolves unknown U/C labels. Submit it for explicit approval before any new calculation.


## 2026-12-29 — draft forecast protocol for user review (not approved; no calculations)

- Drafted a PDF-compliant proposal after reading the seven-page study-case PDF and cross-checking the consolidated analytical specification. This is not a user-approved methodology and does not authorize calculation or implementation.
- Split the forecasting questions into three distinct targets:
  1. Level reach within H: whether the favourable level was touched at least once. A dual touch in one candle is a known reach, not ambiguous ordering; C before reach remains unknown.
  2. Favourable first touch within H: existing F/A/U/N/C contract. F positive; A and fully observed N negative; U and C unknown. DOWN F is a directional downward touch, not a profitable spot-long outcome.
  3. Economic trade outcome: deferred because no entry/exit/stop/payoff/position-size/execution method is approved. Do not invent a strategy to calculate break-even or profitability.
- Candidate families: statistical price-path reference; direct level-reach probability; direct favourable-first-touch probability; structure-adjusted target. The first is not a probability without calibration. Direct reach is not first-touch probability. Existing structural target caps/SR proximity remain rejected absent a new predeclared hypothesis and approval.
- Corrected baseline plan to meet PDF p. 2: coin-flip, buy-and-hold, simplest-rule. Keep metrics compatible: coin flip and simplest rule are compared on the same forecast target/origins; buy-and-hold is a net-return opportunity-cost strategy benchmark, not a Brier/pinball comparator. Add a training-only unconditional base-rate forecast as a minimum statistical calibration reference, not as a replacement for the PDF's simplest-rule baseline. Report candidate improvement over the best compatible baseline; if no reliable gap, prefer the simpler baseline. Exact simplest rule remains unresolved.
- Chronology: no random splits. For a 48-bar horizon require at least 48 complete 4H bars of embargo between training outcome windows and validation/test forecast origins; 24 bars for H=24. Freeze training-only estimates, features, scales, model version, targets and update schedule before test. Existing historical validation/recent periods are exposed, not untouched holdouts. The separate locked SOL prospective experiment must not be repurposed or tuned against.
- C treatment: retain audited causes (157 shortened-row, 50 partition-end, 24 dataset-end ledger rows). For level reach, a favourable touch observed before interruption is known positive; otherwise interrupted follow-up is unknown. For first-touch, U/C remain unknown. Do not score as N or silently drop from primary all-origin claims.
- Worst-case bounds on paired Brier-loss difference across both possible U/C labels remain a proposal only. Complete-follow-up-only scores are secondary and conditional on complete follow-up. IPCW remains unselected; the audit does not establish conditional independent censoring, positivity or stable weights.
- Freeze uncertainty/multiplicity method; do not automatically reuse the existing 768-cell influence-function bootstrap for a new forecast-loss estimand. Repeated checks and cost sensitivity are required by the PDF. Forecast skill and economic edge remain separate.
- Economic layer only after a trade definition is approved: use 0.10% fee per side plus predeclared spread/slippage, compute break-even from actual W/L/costs, compare net returns with buy-and-hold and the simplest viable strategy rule. Do not calculate break-even for the current projection-only indicator.
- PDF deployment sequence: backtest → post-cutoff test → paper trading → small real-money stage; no skipping.
- Approval gate: target(s), exact simplest-rule baseline, metric mapping, embargo, U/C treatment and uncertainty/multiplicity design require explicit user approval before any new forecast or score calculation. The PDF does not prescribe the new estimators/formulas; they remain proposals.


## 2026-12-29 — user approval of forecast evaluation protocol

- User explicitly approved the complete draft forecast evaluation protocol. The protocol is now approved as the governing design for the next forecast research stage.
- Approved: distinct level-reach, favourable-first-touch and economic-outcome targets; separate UP/DOWN hypotheses; PDF-required coin-flip, simplest-rule and buy-and-hold baselines with metric-compatible comparisons; training-only unconditional base-rate reference; chronological splits with embargo at least equal to the maximum horizon (48 complete 4H bars for H=48; 24 for H=24); unknown U/C treatment; complete-follow-up scoring secondary; no IPCW absent validated assumptions; frozen uncertainty/multiplicity design; forecast skill distinct from economic performance; staged deployment gates.
- The proposed worst-case paired Brier-loss sensitivity for U/C is accepted as an assumption-light sensitivity design for protocol purposes. It is not a score, a guarantee of identification, or permission to silently impute labels. Aggregation, interval construction and multiplicity family must be frozen before scoring.
- The exact simplest-rule baseline remains the one outstanding operational definition: the approved draft intentionally left its price-only rule open. It must be specified and justified before validation results are examined, and frozen with forecast origins, target, estimator, update schedule, loss and uncertainty family.
- No forecasts, labels, Brier scores, calibration metrics, tests, confidence intervals, scripts, workflows, market-data files or Pine code were changed or produced in recording this approval. No exposed historical partition is reclassified as an untouched holdout. The locked SOL prospective experiment remains isolated.
- Next: predeclare and justify the simplest-rule baseline and finish the estimator/score specification using training-only information and primary literature. No validation/test calculations until this freeze is complete.
- PR #2 remains open and unmerged. No merge/rebase or branch integration action occurred.


## 2026-12-29 — candidate simplest-rule baseline research (not yet approved)

- Literature review: Hewamalage, Ackermann & Bergmeir (2023), *Forecast evaluation for data scientists: common pitfalls and best practices*, DOI 10.1007/s10618-022-00894-5, identifies the naïve/persistence/no-change forecast as a standard simple benchmark for financial price-level series and stresses correct benchmark/loss compatibility and time-series evaluation. The no-change price forecast is not itself a binary first-touch probability.
- Crypto rule literature is mixed and does not select a project-specific baseline: Grobys et al. (2020), DOI 10.1016/j.frl.2019.101396; Fang et al. (2014), DOI 10.1016/j.rfe.2013.05.004; Hudson & Urquhart (2021), DOI 10.1007/s10479-019-03357-1. The evidence argues against selecting a moving-average parameter because of a favorable historical slice.
- Proposed binary simplest rule, awaiting user approval: at every eligible completed 4H close, use only the immediately preceding completed candle's close-to-close return. For each UP/DOWN favourable direction, output p(F)=1 if the last return sign agrees with that direction, p(F)=0 if it opposes, and p(F)=0.5 if exactly zero. No tuned lookback or other inputs. Evaluate on the same origins and same binary target as each candidate; preserve U/C as unknown and apply the approved worst-case paired Brier-loss sensitivity. This is a minimal one-bar directional-persistence rule, not a presumption of predictive momentum.
- Separate path benchmark: no-change price forecast \(\hat P_{t+h}=P_t\), scored only with a compatible price-path loss. Keep distinct from binary forecast simple rule, training-only unconditional base rate, coin-flip p=0.5, and buy-and-hold net-return benchmark.
- Trade-off: transparent, parameter-free and available at every eligible origin, but potentially noisy/overconfident. It is a falsifiable simple comparator and must not be tuned after validation. Alternative only if predeclared before any validation scoring.
- No forecasts, labels, Brier scores, tests, CIs or data calculations were run. This exact rule is not yet approved; no scripts, workflows, data or Pine changed.


## 2026-12-29 — user approval of one-candle simplest-rule baseline

- User explicitly approved the one-candle directional-persistence rule proposed in the research notes.
- Frozen binary baseline: at each eligible completed 4H forecast origin, use only the immediately preceding completed candle's close-to-close return. For a given UP/DOWN favourable direction, p=1 when the return sign agrees with that direction, p=0 when it opposes, and p=0.5 for an exactly zero return. No tuned lookback, threshold, pattern, volume, ATR or structural input.
- Evaluate on the same origins and exact binary target as the candidate. Keep UP/DOWN separate. Retain unknown U/C treatment and approved worst-case paired Brier-loss sensitivity. Do not tune or replace the rule after validation.
- Keep the no-change price-path forecast \(\hat P_{t+h}=P_t\) separate and score it only with compatible price-path loss. The training-only unconditional base-rate forecast, coin-flip p=0.5 and buy-and-hold net-return benchmark are also separate.
- The baseline approval does not approve a particular candidate probability estimator, calibration method, update schedule, aggregation, or uncertainty/multiplicity implementation. These remain pre-calculation specification items.
- No forecasts, labels, Brier scores, tests, confidence intervals or data calculations were run. No scripts, workflows, market data or Pine changed.


## 2026-12-29 — probability-estimation and scoring review (proposal only)

- Literature review supports binary Brier loss \((p-y)^2\) as a strictly proper primary score; report calibration/reliability and resolution separately because total Brier alone does not isolate calibration. References: Brier (1950), DOI 10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2; Murphy (1973), DOI 10.1175/1520-0450(1973)012<0595:ANVPOT>2.0.CO;2; Gneiting & Raftery (2007), DOI 10.1198/016214506000001437; Gneiting & Katzfuss (2014), DOI 10.1002/wics.1364.
- Primo & Gneiting (2009), DOI 10.1175/2008MWR2579.1, discusses beta-binomial/Bayesian and logistic calibration approaches; this does not establish their suitability under our sparse, dependent and censored training sample. Ferro & Fricker (2012), DOI 10.1175/WAF-D-11-00044.1, is relevant to finite-sample Brier decomposition caution.
- Proposed primary loss: per-origin Brier \((p_i-y_i)^2\), with paired candidate-minus-baseline differences on identical origins. Report U/C label uncertainty bounds, calibration/reliability and resolution diagnostics, and counts. Do not treat accuracy as probability calibration. Log loss is not primary because the frozen simple baseline emits 0/1 and can have infinite loss; any clipped-log-loss sensitivity needs a predeclared clipping constant.
- For validation U/C rows, evaluate both possible binary labels and preserve the same label assignment for candidate and baseline in the paired difference. Individual Brier loss lies between \(\min(p^2,(1-p)^2)\) and \(\max(p^2,(1-p)^2)\). This bounds outcome uncertainty but does not solve training-set selection bias.
- Estimator decision remains unresolved: complete-follow-up training frequency is simple but estimates a selected complete-follow-up population; all-origin empirical bounds \([F/n,(F+U+C)/n]\) preserve unknowns but yield an interval, not a point forecast; IPCW/survival methods add assumptions not supported by the current censoring audit. No method selected.
- Proposed origin universe: retain the frozen Donchian breakout-event universe for this first comparison, rather than changing silently to all 4H candles. An all-candle forecast would be a separate study requiring its own predeclared origin and multiplicity family.
- No estimator is approved; no validation/test forecast, labels, scores, tests, CIs or data calculations were run. No code/data/workflows changed.


## 2026-12-29 — user approval of conservative first-touch probability estimator

- User explicitly approved the proposed estimator approach for favourable-first-touch research.
- Primary research estimate: an all-origin partial-identification interval, calculated from the training partition only for each frozen asset × lookback × direction × ATR-distance × horizon cell. Lower bound = observed F count / all eligible training origins; upper bound = (F + U + C) / all eligible training origins. A and fully observed N are negative. U and C remain unknown and are not imputed as either outcome.
- Interpretation: this is an identified range for the empirical favourable-first-touch frequency under unresolved outcomes, not a single calibrated point probability. Do not collapse it to a midpoint or select an endpoint as a forecast without a separately justified and approved method.
- Secondary comparison: complete-follow-up training frequency may be reported only with its explicit conditional interpretation (the fully observed subset); it must not be presented as an all-origin probability or assumed unbiased because censoring independence has not been established.
- IPCW and survival/competing-risk regression remain unselected. The C-boundary audit does not establish independent censoring, positivity or stable weights.
- This approval selects the estimator family only. Before any validation/test forecasts or scores, still freeze: (1) forecast-origin and cell eligibility/count rules; (2) how interval-valued probabilities are scored and compared with the one-candle point-probability baseline without inventing a midpoint; (3) calibration/reliability and resolution diagnostics appropriate to interval forecasts; (4) aggregation across cells/assets and handling of sparse/empty cells; (5) U/C worst-case paired Brier sensitivity details; and (6) the uncertainty, bootstrap and multiplicity family for these new forecast-loss estimands. Existing 768-cell influence-function bootstrap is not automatically transferable.
- The frozen Donchian event universe remains the first-comparison origin universe; an all-4H-candle forecast remains a separate study. UP/DOWN remain separate. H=48 fitted evaluation requires at least 48 complete 4H bars of embargo; H=24 requires at least 24.
- No forecasts, labels, Brier scores, calibration metrics, tests, confidence intervals, scripts, workflows, market data or Pine code were produced or changed by recording this approval. Existing exposed historical partitions remain exposed; the locked SOL prospective experiment remains isolated.
- Next: specify and submit the interval-forecast scoring/comparison and aggregation protocol for approval, then freeze uncertainty/multiplicity before calculations. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80% because estimator approval resolves one design gate but scoring, validation and prospective gates remain.


## 2026-12-29 — interval-estimator scoring research (proposal only; no calculations)

- Reviewed primary literature on scoring interval-valued probability forecasts, including Mitchell & Ferro (2017), “Proper Scoring Rules for Interval Probabilistic Forecasts,” *Quarterly Journal of the Royal Meteorological Society* 143(704), 1597–1607, DOI `10.1002/qj.3029` (open author-hosted paper: https://empslocal.ex.ac.uk/people/staff/ferro/Publications/mitchell2017.pdf). Their result is important: applying ordinary Brier loss to an interval midpoint is not generally proper for interval forecasts; it is interval-proper only for equally spaced probability bins. The paper constructs proper scores for interval forecasts selected from a fixed partition.
- Critical distinction: our approved `[F/n, (F+U+C)/n]` is an empirical partial-identification set caused by unresolved training outcomes. It is not a forecaster's subjective probability interval selected from a fixed partition. Therefore the Mitchell–Ferro interval-proper score cannot simply be imported, and midpoint Brier is expressly rejected. Do not claim this identified set is a calibrated probability forecast.
- Proposed comparison design for approval: use a **robust paired Brier-loss difference interval**, not a midpoint score. For each frozen cell, let candidate probability `p` range over its training identification interval `[L,U]`; let the frozen one-candle baseline probability at origin `i` be `b_i`; and let each validation outcome `y_i` be its observed 0/1 value when resolved, or either 0 or 1 when U/C. Bound the paired candidate-minus-baseline mean loss
  `mean_i { (p - y_i)^2 - (b_i - y_i)^2 }`
  over all admissible `p ∈ [L,U]` and all unresolved validation labels. Keep `p` common across origins within the cell because the approved estimator is cell-level; do not optimize a separate candidate probability for each validation row. Report lower and upper bounds. Candidate superiority is established only if the entire paired-difference interval is below zero; if it crosses zero, conclude not robustly distinguished; if entirely above zero, baseline is better under all admissible assignments. This is a conservative comparison of the approved set-valued estimator against the point baseline, not a conventional proper-score evaluation of a calibrated forecast.
- The optimization is a proposed deterministic sensitivity calculation. It must respect repeated event origins and overlapping outcome windows; unknown labels for duplicated origin/target identities must share the same assignment where they represent the same event. Cell-level aggregation and cross-cell dependence still require a frozen rule. The paired-loss interval alone is not a confidence interval and does not account for sampling uncertainty.
- Proposed reporting: alongside paired-loss bounds, show identification-interval width, counts F/A/U/N/C and resolved fraction per cell; complete-follow-up Brier remains a secondary conditional diagnostic only. Do not present calibration/reliability decomposition as established for the set-valued estimate. A separate calibration diagnostic requires an approved point forecast or a principled interval-calibration method and adequate sample sizes.
- Remaining freeze items: (1) exact identity/deduplication key for shared unknown outcomes across cells; (2) cell eligibility and sparse-cell policy; (3) primary aggregation (asset-balanced versus event-weighted) without post-hoc selection; (4) joint worst-case optimization across cells versus cellwise summaries; (5) dependence-aware uncertainty and multiplicity for paired-loss bounds; (6) how to report the simple baseline and unconditional base-rate comparator without mixing incompatible estimands. Existing 768-cell influence-function bootstrap is not automatically valid for these bound-valued statistics.
- Sources also reviewed: Brier (1950), DOI `10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2`; Murphy (1973), DOI `10.1175/1520-0450(1973)012<0595:ANVPOT>2.0.CO;2`; Gneiting & Raftery (2007), DOI `10.1198/016214506000001437`; Mitchell & Ferro (2017), DOI `10.1002/qj.3029`.
- No forecast probabilities, validation labels, Brier scores, bounds, hypothesis tests, confidence intervals or market-data calculations were generated. No scripts, workflows, CSVs or Pine code changed. PR #2 remains open/unmerged; progress remains 80%.


## 2026-12-29 — user approval of robust paired Brier-loss interval comparison

- User explicitly approved the robust paired Brier-loss interval proposal as the primary comparison method for the approved all-origin partial-identification estimator.
- For each frozen cell, candidate probability `p` ranges over its training-only identification interval `[L,U]`; the frozen one-candle baseline probability `b_i` is evaluated on the same validation origins. For each origin, use paired loss difference `(p-y_i)^2 - (b_i-y_i)^2`. Resolved labels remain observed; each unresolved validation U/C label may take either 0 or 1. Bound the mean paired difference over all admissible candidate `p` and unresolved labels, with one common `p` across origins within the cell.
- Interpretation is frozen: upper bound below zero means candidate beats the simple baseline under every admissible assignment; interval crossing zero means no robust distinction; lower bound above zero means the baseline is better under every admissible assignment. This is a conservative sensitivity comparison, not a conventional proper-score evaluation of a calibrated probability and not a sampling confidence interval. Midpoint Brier scoring is not authorized.
- The proposal's underlying interval-estimator distinction and literature limitation are retained: the approved training interval is a partial-identification set due to unresolved outcomes, not a subjective interval forecast from a fixed probability partition. Do not claim Mitchell–Ferro's interval-proper score applies directly.
- Approval does not yet authorize calculations. Still to freeze: (1) shared event/outcome identity and deduplication across cells; (2) cell eligibility and sparse-cell policy; (3) primary cross-cell/asset aggregation and weighting; (4) whether joint or cellwise worst-case assignments govern summary claims; (5) dependence-aware uncertainty and multiplicity for bound-valued paired losses; and (6) reporting alongside the training-only unconditional base-rate reference and conditional complete-follow-up diagnostic.
- Existing 768-cell influence-function bootstrap is not automatically transferable. No forecasts, labels, scores, bounds, tests, confidence intervals or market-data calculations were generated. No scripts, workflows, CSVs or Pine code changed. PR #2 remains open/unmerged; progress remains 80%.
- Next: resolve identity, eligibility, aggregation and dependence-aware inference from the frozen event structure and relevant literature, then submit the complete pre-calculation specification for approval.


## 2026-12-29 — Forecast-origin identity and bounded-loss inference audit (proposal only)

- Static-reviewed `scripts/run-first-touch-pattern-comparison.py` (blob `1c28ace121dde6d465acae8fb58b08485492c3bd`). Its structural event key is `symbol|lookback|direction|signal_time`; each eligible event expands into eight rows across four ATR distances and two horizons. The unique target/outcome record is therefore (event_id, atr_distance, horizon_bars), not event_id alone.
- Pattern status/hits and structural origin attributes are event-level and must be stable across all eight rows. Different ATR-distance/horizon outcomes remain distinct targets and cannot be collapsed. Same symbol/time across different lookbacks/directions remains distinct structural hypotheses, while common timestamp dependence is handled at the time-series inference layer.
- Proposed pre-calculation integrity checks: unique composite outcome key; exact eight-row expansion for each eligible event; stable event-level fields; reconstruct event_id from source fields; reconcile all row counts to the frozen ledger. No such checks were executed against market data in this audit.
- The current inference script synchronizes resampled 4H timestamp multiplicities across cells, which preserves common time shocks better than independent cell resampling. However, its first-order influence-function bootstrap for F-share differences is not automatically transferable to the partial-identification paired-loss endpoint. The endpoint optimizes over a common p and unresolved labels and may be non-smooth when its optimizer changes.
- Reviewed Andrews & Guggenberger (2009), DOI 10.1017/S0266466608090257; Andrews & Soares (2010), DOI 10.3982/ECTA7502; Romano & Shaikh (2010), DOI 10.3982/ECTA6706; Politis & Romano (1994), DOI 10.1080/01621459.1994.10476870; and Politis, Romano & Wolf (1997), DOI 10.1016/S0304-4076(97)86569-4. These support the need for inference methods adapted to partial identification and dependent observations; none directly validates a project-specific block-subsampling procedure for the bounded paired Brier statistic.
- **Decision status:** event/outcome identity proposal only; no user approval requested or implied. Sparse-cell eligibility, aggregation/weighting, joint versus cellwise worst-case assignment, dependent-data inference for bound endpoints, and multiplicity remain unresolved. No calculations, scripts, workflows, CSVs, or Pine code changed. PR #2 remains open/unmerged; progress remains 80%.


## Approved decision — shared forecast-origin identity (2026-12-29)

**Approved by user.** Structural event `symbol|lookback|direction|signal_time` is the shared forecast-origin cluster. The unique target/outcome record is `event_id|atr_distance|horizon_bars`. The eight ATR-distance × horizon rows per eligible event remain separate target definitions and are not independent origins. Same symbol/time under different lookbacks/directions remains separate detector hypotheses, with shared market-time dependence handled in inference.

Future pre-calculation validation must assert unique composite keys, eight-row expansion per eligible event, stable event-level fields, event-ID reconstruction, and reconciliation to the frozen ledger. This approval freezes identity only; it does not authorize calculations or settle sparse-cell eligibility, aggregation/weighting, joint versus cellwise worst-case assignments, dependence-aware endpoint inference, or multiplicity. No data/code changes authorized.


## 2026-12-29 — sparse-cell eligibility research (proposal; approval required)

### Research basis

- Reviewed Tamer (2010), “Partial Identification in Econometrics,” *Annual Review of Economics* 2:167–195, DOI 10.1146/annurev.economics.050708.143401. It emphasizes reporting the information supplied by the data under explicit assumptions and treating finite-sample inference for identified sets as a separate problem; partial identification is not a reason to force a point estimate.
- Reviewed Imbens & Manski (2004), “Confidence Intervals for Partially Identified Parameters,” *Econometrica* 72(6):1845–1857, DOI 10.1111/j.1468-0262.2004.00555.x. The paper distinguishes an identification region from a sampling confidence interval and shows that inference must account for sampling variation in its estimated bounds. This directly supports keeping our empirical [F/n, (F+U+C)/n] identification interval distinct from later uncertainty intervals.
- Reviewed Horowitz & Manski (2006), “Identification and Estimation of Statistical Functionals Using Incomplete Data,” *Journal of Econometrics* 132(2):445–459, DOI 10.1016/j.jeconom.2005.02.007. Their abstract establishes that incomplete data can often yield sharp bounds without imposing untestable missingness assumptions, while inference and estimation remain separate considerations.
- The literature does not supply a universal minimum event count for this project's exact statistic. A rule such as 5, 10 or 30 would be an arbitrary imported threshold unless justified by a design-specific precision/power analysis. No such analysis has been approved, and overlapping 4H outcomes mean raw row counts are not independent sample sizes.

### Proposed sparse-cell policy

1. **Do not filter cells by an arbitrary minimum count.** Keep every predeclared asset × lookback × direction × ATR-distance × horizon cell in the frozen research grid and report it. Do not pool assets, directions, lookbacks, distances or horizons merely to make a sparse cell look adequately populated.
2. **Separate mathematical estimability from evidential strength.** For each cell report the number of unique structural event origins (using the approved event identity), the F/A/U/N/C counts, resolved count (F+A+N), unresolved count (U+C), resolved fraction, and training identification-interval width. The eight outcome rows per event are distinct target definitions, not eight independent origins.
3. **Training denominator rule:** if a cell has zero eligible training origins, its training interval is undefined and the candidate is marked “not estimable — no training origins”; it is not assigned zero, one, a pooled value, or a favorable substitute. If the denominator is positive, compute the approved interval exactly, even if it is wide or equals [0,1]. An all-unresolved cell is mathematically bounded but supplies no resolved outcome information; label it “uninformative — all outcomes unresolved,” not as a useful probability estimate.
4. **Validation comparison rule:** if a cell has zero eligible validation origins, its paired-loss interval is undefined and marked “not estimable — no validation origins”. If validation origins exist, retain the cell in the comparison and compute the approved robust paired-loss bounds, including U/C assignments. A wide or zero-crossing interval is inconclusive, not grounds for exclusion.
5. **Sparse/informative labels are descriptive, not gates.** Report counts, resolved fraction and identification width. Do not create a binary “enough data” label from an unvalidated numeric cutoff. A cell may be mathematically estimable yet too weakly informative to support a useful conclusion; its uncertainty/bounds must show that directly.
6. **No post-hoc pooling or shrinkage.** Do not merge cells, use hierarchical/Bayesian shrinkage, borrow strength across assets, or fit a new pooled model to rescue sparse cells. Any such method changes the estimator and requires a separately specified, sourced proposal and user approval before use.
7. **No multiplicity escape.** Do not remove sparse, inconclusive or unfavorable cells from the predeclared family after seeing results. The eventual multiplicity procedure must explicitly state how genuinely non-estimable zero-denominator cells are represented; it must not silently shrink the family or treat them as null discoveries. This detail remains open for the multiplicity design.

### Decision status and limits

- This is a research proposal only; user approval is required. It is intended to preserve the complete frozen grid and prevent arbitrary small-sample exclusions, not to claim that every estimable cell has adequate power.
- The identification interval is not a sampling confidence interval. Sparse-cell counts and widths are descriptive diagnostics; they do not replace dependence-aware inference for the paired-loss endpoints.
- No event ledger, forecast, label, score, loss bound, test, confidence interval, or market-data calculation was run. No scripts, workflows, CSVs or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.
- Next unresolved items: cross-cell/asset aggregation and weighting; joint versus cellwise worst-case assignments; dependence-aware inference for bounded paired-loss endpoints; and multiplicity treatment, including zero-denominator cells.


## 2026-12-29 — cross-asset and cross-configuration aggregation research (proposal; approval required)

### Research question
How should the already-approved per-cell robust paired Brier-loss difference intervals be summarized across assets and configurations without allowing larger event counts, duplicated structural origins, or a selected configuration to dominate the headline?

### Literature and methodological findings
- Athey & Imbens (2017), “The Econometrics of Randomized Experiments,” *Handbook of Economic Field Experiments*, DOI 10.1016/bs.hefe.2016.10.003, explain that population-weighted and equally weighted cluster-average estimands answer different questions. Weighting is therefore part of the estimand, not a neutral presentation choice.
- Cameron & Miller (2015), “A Practitioner’s Guide to Cluster-Robust Inference,” *Journal of Human Resources* 50(2):317–372, DOI 10.3368/jhr.50.2.317, explain that observations correlated within clusters cannot be treated as independent and that clustering choices must reflect the dependence structure. Their paper also cautions that few broad clusters create their own inference problems.
- The 2025 *Advances in Statistical Climatology, Meteorology and Oceanography* article “Proper scoring rules for multivariate probabilistic forecasts based on aggregation and transformation,” DOI 10.5194/ascmo-11-23-2025, describes aggregation of proper scores with non-negative weights, while emphasizing that one scalar score does not fully characterize forecast quality and that complementary diagnostics remain important.
- These sources do not prescribe the exact weights for this Trading Edge research grid. The proposed weights below are a project-specific estimand choice and require user approval.

### Proposed aggregation policy
1. **Keep the full per-cell result table primary.** Report every predeclared asset × lookback × direction × ATR-distance × horizon cell with its paired-loss lower/upper bounds, origin counts and outcome diagnostics. A grand mean must never replace or hide this table.
2. **Keep UP and DOWN separate.** They are distinct spot-long hypotheses and must not be averaged into one headline. DOWN remains a separate contrarian reversal-long hypothesis, not a short.
3. **Core-asset summary:** for each direction separately, calculate an equal-weight mean across the 32 frozen configuration cells within each core asset (4 lookbacks × 4 ATR distances × 2 horizons), then an equal-weight mean across BTC, ETH and BNB. This is a macro-average over the predeclared configuration grid and the three core assets; it is not an event-frequency-weighted estimate.
4. **SOL remains a separate supplemental result.** Report its same 32-cell macro summary independently as a volatility/diversity check; do not let it alter the primary BTC/ETH/BNB core summary. Also show SOL cell results in the complete table.
5. **No outcome-count or event-count weights in the primary summary.** Weighting by row count would let cells with more detected events dominate and would change the target to a frequency-weighted mixture. The eight target rows per structural event are distinct outcomes, not eight independent forecast origins. Do not pool those rows as if independent.
6. **No post-hoc weights or selected best cells.** Weights are fixed by the frozen grid before results are calculated. Do not select weights based on validation performance, volatility, sample size, or favorable outcomes. Any alternative weighting scheme is a separately labeled sensitivity analysis requiring predeclaration.
7. **Non-estimable cells must not trigger silent reweighting.** If any required cell has no eligible training or validation origins, do not silently redistribute its weight across remaining cells. Mark the relevant fixed-grid aggregate incomplete/not estimable and report coverage. Exact treatment of non-estimable cells must be reconciled with the still-unapproved sparse-cell policy before calculations.
8. **Interpretation limitation:** averaging cellwise robust paired-loss intervals yields a macro summary of the cellwise endpoint bounds. It is not automatically the sharp joint bound for a single shared assignment of unresolved outcomes across cells. The distinction between cellwise and joint worst-case assignments remains a separate unresolved design decision; no joint-robust claim may be made from this macro summary.
9. **Show asset-specific and configuration-specific dispersion.** Report all cell endpoints and asset summaries; include the range/distribution of cell estimates so that a favorable mean cannot conceal heterogeneous or opposing cells. No universal edge claim from the macro mean alone.

### Decision status and next steps
- This is a sourced proposal only; it is **not user-approved** and authorizes no calculations.
- The sparse-cell policy recorded immediately before this section also remains a proposal pending explicit approval. Its non-estimable-cell treatment must be reconciled with item 7 above.
- No forecasts, labels, Brier scores, paired-loss bounds, aggregates, tests, confidence intervals, bootstrap/subsampling runs, market-data calculations, scripts, workflows, CSVs or Pine code were generated or changed.
- Next research item: determine whether summary claims should use cellwise worst-case assignments or a joint worst-case assignment that respects shared unknown outcomes and structural-event dependence. Then resolve dependence-aware sampling uncertainty and multiplicity for the bounded endpoints.
- PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — joint versus cellwise worst-case assignment research (proposal; approval required)

### Question and distinction
The approved per-cell robust paired Brier comparison permits one common candidate probability p within the training identification interval for that cell, and permits each unresolved validation outcome to be either 0 or 1. The unresolved issue is how those assignments should be coordinated across cells when producing a multi-cell summary.

- **Cellwise worst case:** optimize each cell's lower and upper paired-loss endpoints separately. This answers whether the candidate is robustly better or worse within each particular cell.
- **Joint worst case:** optimize a predeclared aggregate over a single feasible assignment of all unresolved outcomes, respecting every cross-cell identity and logical constraint. This answers whether the aggregate conclusion holds under every globally feasible assignment.
- **Naïve independent cell assignments:** allowing each cell to choose its own unrelated missing label can be more conservative than a feasible joint assignment where labels are logically linked. Conversely, choosing assignments independently and then describing the result as a sharp joint bound is not justified.

### Project-specific dependency structure
- The approved unique outcome key is event_id|atr_distance|horizon_bars; structural origin is symbol|lookback|direction|signal_time.
- Eight distance/horizon records from one structural event are distinct targets, not duplicate labels. They must not be forced to share one binary outcome merely because they share an origin.
- Distinct structural events may occur at the same symbol/time under different lookbacks/directions. They remain distinct detector hypotheses, but share market-time dependence.
- Different targets can nevertheless be functions of overlapping portions of the same underlying OHLC path. Thus a globally feasible assignment may need constraints from the common observed path, target definition and censoring boundary; the current ledger's U/C labels alone do not encode a complete joint distribution of all counterfactual unresolved outcomes.
- The current C-boundary audit shows several causes of unresolved outcomes (invalid shortened candles, partition end, dataset end). It does not establish independent censoring or a joint missingness model.

### Literature findings
- Manski (2005), “Partial Identification with Missing Data: Concepts and Findings,” International Journal of Approximate Reasoning 39(2–3):151–165, DOI 10.1016/j.ijar.2004.10.006, explains that the identified region is generated by all distributions of missing data consistent with observed information; additional restrictions can narrow the region only when justified.
- Horowitz & Manski (2006), “Identification and Estimation of Statistical Functionals Using Incomplete Data,” Journal of Econometrics 132(2):445–459, DOI 10.1016/j.jeconom.2005.02.007, describe sharp bounds as values consistent with the observed data and explicit assumptions. Marginal bounds alone do not automatically identify a joint distribution.
- Tamer (2010), “Partial Identification in Econometrics,” Annual Review of Economics 2:167–195, DOI 10.1146/annurev.economics.050708.143401, emphasizes that identified sets depend on maintained restrictions and that stronger restrictions must be explicit.
- These sources support the distinction between marginal/cellwise identified sets and a joint identified set, but do not provide a ready-made joint assignment algorithm for this event ledger. The project must not claim sharp joint bounds without defining and validating the feasible cross-cell outcome set.

### Recommended proposal
1. **Primary inference remains cellwise.** Retain the approved lower/upper robust paired Brier-loss interval for every frozen cell. This is directly defined by the approved cell-level estimand and requires no invented cross-cell dependence model.
2. **Macro aggregation may use a conservative outer envelope.** If the previously proposed fixed equal weights are approved, form the lower macro endpoint as the same-weight average of cell lower endpoints and the upper macro endpoint as the same-weight average of cell upper endpoints. This is a valid outer bound for the weighted average whenever each cell's true paired-loss difference lies in its reported interval. It may be wider than the sharp joint bound because it ignores feasible cross-cell restrictions. Label it “cellwise outer envelope,” never “sharp joint bound.”
3. **No global superiority claim from cellwise results alone.** A negative upper endpoint for every cell supports per-cell robustness. A negative upper endpoint of the macro outer envelope supports a conservative aggregate superiority claim under the cellwise intervals. A macro interval crossing zero is inconclusive; do not infer a sharper conclusion from the mean of cell midpoints.
4. **Do not force shared labels across distinct target keys.** Reuse an unknown assignment only when the exact same unique outcome key is repeated as the same target record. Different distance/horizon keys remain distinct outcomes even if their price paths overlap.
5. **Defer sharp joint optimization.** A sharper joint bound would require an explicitly constructed feasible set of outcome vectors based on common price-path constraints, event identity, horizon overlap, and censoring/integrity boundaries. It also requires proving that the feasible set neither excludes possible paths nor admits impossible combinations. No such model is currently approved or validated.
6. **Keep the two uncertainty layers separate.** Identification/assignment bounds describe uncertainty from unresolved labels; sampling confidence sets describe finite-sample uncertainty in estimated endpoints. The outer envelope is not a confidence interval. The later dependence-aware inference procedure must cover the endpoint bounds and account for synchronized market-time dependence.
7. **Do not treat synchronized timestamp dependence as joint identification.** Resampling common time blocks can preserve dependence for sampling inference, but it does not by itself specify which unresolved binary outcomes are jointly feasible.

### Decision status and next steps
- This is a research recommendation only; no user approval is implied. The sparse-cell and aggregation proposals also remain unapproved.
- Recommended order: first obtain approval of sparse-cell eligibility and fixed aggregation weights; then approve cellwise primary bounds plus the conservative macro outer envelope. Keep sharp joint optimization deferred unless a defensible joint feasible-set construction is developed.
- Next research item: dependence-aware sampling inference for these bounded paired-loss endpoints, including whether block subsampling or another method has a defensible coverage argument for this non-smooth endpoint functional. Multiplicity and non-estimable-cell handling remain open.
- No forecasts, labels, Brier scores, paired-loss bounds, aggregates, tests, confidence intervals, bootstrap/subsampling runs, market-data calculations, scripts, workflows, CSVs or Pine code were generated or changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.



## 2026-12-29 — dependence-aware inference for bounded paired-loss endpoints (research proposal; not approved)

### Research question
How can sampling uncertainty be quantified for the already-approved lower/upper robust paired Brier-loss endpoints without reusing an influence-function bootstrap whose derivation applies to a different statistic?

### Literature findings
- Andrews & Guggenberger (2009), “Validity of Subsampling and ‘Plug-in Asymptotic’ Inference for Parameters Defined by Moment Inequalities,” *Econometric Theory* 25(3):669–709, DOI 10.1017/S0266466608090257. For specified test-statistic classes, they establish uniform asymptotic validity of subsampling and m-out-of-n methods for partially identified/moment-inequality parameters, allowing dependent observations. This is promising but does not automatically cover the project's exact endpoint functional.
- Politis, Romano & Wolf (1997), “Subsampling for Heteroskedastic Time Series,” *Journal of Econometrics* 81(2):281–317, DOI 10.1016/S0304-4076(97)86569-4. They develop subsampling confidence procedures for heteroskedastic dependent time series. Their theory supports considering subsampling rather than assuming a generic moving-block bootstrap is valid for a non-smooth statistic.
- Politis, Romano & Wolf (1999), “Weak Convergence of Dependent Empirical Measures with Application to Subsampling in Function Spaces,” *Journal of Statistical Planning and Inference* 79(2):179–190, DOI 10.1016/S0378-3758(98)00174-8. This provides a broader dependent-series/function-space subsampling foundation, subject to its stationarity and dependence conditions.
- Bugni (2010), “Bootstrap Inference in Partially Identified Models Defined by Moment Inequalities: Coverage of the Identified Set,” *Econometrica* 78(2):735–753, DOI 10.3982/ECTA8056. The paper's specialized bootstrap can improve coverage-error rates over subsampling under its assumptions; it is not evidence that the project's previous influence-function bootstrap or an off-the-shelf stationary bootstrap applies.
- Tamer (2010), “Partial Identification in Econometrics,” *Annual Review of Economics* 2:167–195, DOI 10.1146/annurev.economics.050708.143401. It distinguishes the identified set from sampling uncertainty and emphasizes the role of explicit maintained assumptions.

### Mapping to the project statistic
For each frozen cell, the approved endpoint optimizes the average
`d_i(p,y)=(p-y)^2-(b_i-y)^2`
over a common candidate probability `p∈[L,U]` estimated from training and admissible assignments of unresolved validation U/C labels. The minimizing/maximizing unresolved label can switch as p changes; the optimizing p may occur at an interval endpoint or a kink. The statistic is therefore a piecewise extremum functional. The previous influence-function bootstrap was derived for a smooth F-share difference and must not be reused without a new mathematical derivation.

### Leading candidate proposal: synchronized time-series block subsampling
1. Treat the common 4H timestamp vector across all four assets as the sampling unit. Resample contiguous time blocks synchronously across assets and the full frozen cell family; do not resample individual event/outcome rows.
2. Carry every event and cell record associated with selected timestamps together, preserving structural-event identity and shared market-time dependence.
3. Recompute the training-only identification interval [L,U] and the validation robust paired-loss endpoints within each subsample if the target is unconditional sampling uncertainty. If [L,U] is held fixed, the resulting statement is conditional on the observed training sample and must be labelled accordingly.
4. Never let a block cross a chronological split, an invalid-data/integrity boundary, or a missing 4H slot. No synthetic gap filling.
5. Use a theoretically defensible subsampling block-length sequence (growing with sample size but remaining small relative to it) and document finite-sample sensitivity. Do not import the prior 48/83/96/192 influence-bootstrap lengths or its Politis–White selected length 83 as if they were validated subsampling choices.
6. Preserve the distinction between identification/assignment bounds and sampling confidence sets. Subsampling would address sampling variation in the endpoint estimators; it does not narrow the admissible U/C assignments or turn the identification interval into a point forecast.

### Critical limitations and unresolved proof obligations
- Andrews–Guggenberger's results apply to specified statistic classes and dependence conditions. Before selecting the method, derive the project's endpoint as an admissible extremum/moment-inequality statistic and verify the paper's assumptions, including the relevant moment and dependence/tightness conditions.
- The Politis–Romano–Wolf time-series results require their own stationarity/dependence framework. Crypto regime shifts and distinct train/validation distributions may violate a simple stationary-series approximation. Resampling does not cure nonstationarity or structural breaks.
- The approved 48-bar future-model embargo prevents direct 48-bar outcome-window overlap across a split, but it does not prove stochastic independence across the split. Any unconditional inference that resamples training and validation separately needs an explicit argument for cross-boundary dependence.
- A fixed 48/83/96/192-bar block menu is not an asymptotic subsampling rule. Block-length selection and sensitivity remain unapproved.
- A simultaneous confidence procedure for both endpoints across the 768-cell family (and treatment of non-estimable cells) remains unresolved. The earlier Romano–Wolf stepdown max-|t| procedure cannot be transferred without proving validity for the new endpoint statistics.
- A conditional-on-training validation-only subsampling analysis could be simpler, but it answers a narrower question and cannot be presented as full uncertainty in the train-derived candidate interval.

### Status
This is literature research and a leading-method proposal only; the user has not approved it. No method, block length, studentization, confidence-set construction, multiplicity rule, or sparse-cell policy is selected. No market data or forecast calculations, endpoint calculations, subsampling/bootstrap runs, tests, confidence intervals, scripts, workflows, CSVs or Pine code were changed. Existing PR #2 remains open and unmerged; no merge/rebase. Research progress remains 80%.

### Next research step
Work through the Andrews–Guggenberger and Politis–Romano–Wolf conditions against the exact robust endpoint functional and the project's partitioned, multi-asset timestamp process. Establish whether a valid unconditional subsampling design is defensible; if not, define the narrower conditional-on-training estimand and state its limitations before asking for approval.



## 2026-12-29 — superseding qualification: direct subsampling of bounded endpoints is not accepted

A deeper review identified a critical caveat to the preceding subsampling proposal:

- Andrews & Han (2009), “Invalidity of the Bootstrap and the m out of n Bootstrap for Confidence Interval Endpoints Defined by Moment Inequalities,” *The Econometrics Journal* 12(s1):S172–S199, DOI 10.1111/j.1368-423X.2008.00265.x, demonstrate that directly constructing confidence interval endpoints by adding bootstrap or m-out-of-n quantiles of estimated identified-set endpoints can fail finite-sample and uniform asymptotic coverage. Resampling validity depends on the construction, not merely the resampling label.
- Andrews & Guggenberger (2010), “Asymptotic Size and a Problem with Subsampling and with the m out of n Bootstrap,” *Econometric Theory* 26(2):426–468, DOI 10.1017/S0266466609100051, show that subsampling/m-out-of-n tests for statistics with discontinuous limit distributions can also be oversized in some cases. This prevents a blanket claim that subsampling automatically fixes non-smooth endpoint inference.
- Chernozhukov, Hong & Tamer (2007), “Estimation and Confidence Regions for Parameter Sets in Econometric Models,” *Econometrica* 75(5):1243–1284, DOI 10.1111/j.1468-0262.2007.00794.x, develop criterion-function-based confidence regions for identified parameter sets. Tamer (2010), DOI 10.1146/annurev.economics.050708.143401, explains that subsampling can be used to calibrate such set-level procedures, but only when the objective-function conditions are satisfied.

**Superseding decision status:** The previous entry's suggestion to recompute endpoint estimates on time blocks and use their direct subsampling distribution is downgraded to an unapproved exploratory idea and is **not recommended as the primary inference procedure**. The leading research direction is now:
1. Formally represent the robust paired-loss identified set as a finite-dimensional criterion/moment-inequality problem, including the common training probability p, validation resolved outcomes, and admissible U/C assignments.
2. Determine whether a criterion-inversion confidence region for the identified set or its endpoints can be constructed under the relevant literature.
3. Only then select a dependence-aware critical-value method. Verify the exact statistic-specific conditions and potential size distortions; do not assume Andrews–Guggenberger (2009) or generic subsampling applies automatically.
4. Preserve synchronized timestamp dependence, partition boundaries, integrity boundaries, and training-estimation uncertainty in any eventual method.

No method is selected or approved. No calculations, tests, confidence intervals or resampling runs were performed. This correction does not change any earlier user-approved estimator or robust paired-loss identification interval; it only corrects the proposed sampling-inference route.



## 2026-12-29 — finite-dimensional representation of robust paired-loss endpoints (research; proposal only)

### Exact endpoint reduction
For one frozen cell, let (p\in[L,U]) be the common candidate probability interval from training and (b_i\in\{0,0.5,1\}) the frozen one-candle baseline. For resolved validation label (y_i\in\{0,1\}),
`d_i(p,y_i)=(p-y_i)^2-(b_i-y_i)^2`.
For unresolved U/C outcomes, (y_i\in\{0,1\}) is admissible. Let (g_i(p)=\min_{y\in\{0,1\}}d_i(p,y)) and (h_i(p)=\max_{y\in\{0,1\}}d_i(p,y)). The approved cellwise robust endpoints can be expressed exactly as:
- `Δ_lower = min_{p∈[L,U]} n^{-1} Σ_i (d_i for resolved origins; g_i(p) for unresolved origins)`.
- `Δ_upper = max_{p∈[L,U]} n^{-1} Σ_i (d_i for resolved origins; h_i(p) for unresolved origins)`.
The same p is common across all origins within a cell. Unresolved labels remain independently adversarial only as defined by the previously approved cellwise robust envelope.

For unresolved observations, (d_i(p,1)-d_i(p,0)=2(b_i-p)). The selected worst-case label therefore changes only when (p=b_i). Because the approved baseline takes only (0,0.5,1), the objective is piecewise quadratic with at most three internal breakpoints. Exact extrema can be obtained by evaluating the candidate interval endpoints, internal breakpoints, and stationary points of each quadratic segment where applicable. This is a deterministic algebraic reduction of the approved statistic; it changes no estimator and produces no market result.

### Finite-dimensional moment vector
Within each cell and separately in training/validation, the required empirical information is captured by eligible-origin counts/proportions cross-classified by baseline (b∈{0,0.5,1}) and outcome status/label (F, A/N, U/C), plus the eligible-origin denominator. Training resolved-positive/unresolved proportions determine [L,U]; validation cross-classified proportions determine the piecewise-quadratic robust-loss objective. The endpoint pair is therefore a deterministic function of a finite vector of bounded sample moments/ratios.

The denominator must be represented explicitly; a ratio requires positive eligible-origin probability. Zero/very sparse cells remain unresolved under the separate sparse-cell policy. At each timestamp, all assets/configurations must be represented as one synchronized vector. Do not resample event rows or treat the eight target rows per structural event as independent.

### Literature and inference connection
- Romano & Shaikh (2010), “Inference for the Identified Set in Partially Identified Econometric Models,” *Econometrica* 78(1):169–211, DOI 10.3982/ECTA6706, construct confidence regions for identified sets and for images of identified sets under known functions. Their Section 2.1.4 explicitly extends the subsampling critical-value construction to consecutive time-series observations under an alpha-mixing condition, while retaining the other theorem conditions. This gives a more precise possible route than direct endpoint percentile resampling.
- Chernozhukov, Hong & Tamer (2007), “Estimation and Confidence Regions for Parameter Sets in Econometric Models,” *Econometrica* 75(5):1243–1284, DOI 10.1111/j.1468-0262.2007.00794.x, develop criterion-function inversion for confidence regions of identified sets. The project's finite-moment reduction may allow its feasible parameter vector and endpoint-image mapping to be specified.
- Andrews & Soares (2010), “Inference for Parameters Defined by Moment Inequalities Using Generalized Moment Selection,” *Econometrica* 78(1):119–157, DOI 10.3982/ECTA7502, provides a GMS alternative for moment-inequality models. It is not selected as a time-series method without checking dependence assumptions and long-run covariance requirements.
- Andrews & Han (2009) and Andrews & Guggenberger (2010), recorded in the preceding entry, remain binding warnings against direct resampled endpoint percentiles and generic claims that subsampling always works.

### Unresolved adaptation requirements
1. Jointly account for training-derived [L,U] uncertainty and validation moments, or explicitly narrow the estimand to conditional-on-training. Treating [L,U] as fixed omits training uncertainty.
2. Verify a suitable alpha-mixing/stability framework for the multi-asset timestamp vector. Crypto structural breaks, nonstationarity and changing detector event rates may invalidate a stationary process assumption.
3. Include dependence induced by the forward-looking 24/48-bar outcome windows, not just raw candle autocorrelation.
4. Preserve split membership, integrity boundaries, missing 4H slots and event eligibility. No block may bridge invalid-data segments or silently alter the origin population.
5. A simultaneous confidence region for the 768-cell family needs a valid joint inversion/test procedure. Romano–Shaikh's set-coverage/FWER framework is conceptually relevant, but dimension, continuum of p values, sparse/non-estimable cells and computation remain unresolved. The previous Romano–Wolf result for a different smooth statistic is not transferable.
6. Sampling confidence regions do not resolve U/C labels, create a point forecast, establish calibration, or establish profitability.

### Status and next step
This finite-dimensional representation makes criterion/set inversion a credible research candidate, but no project-specific coverage proof or implementation is established. Next, formalize the population parameter set and sample criterion, map the endpoint pair as an image of that set, and verify the dependent-time-series and simultaneous-coverage conditions against Romano–Shaikh (2010) and the underlying Politis–Romano–Wolf results.

Proposal only; no user approval is implied. No market data, forecasts, endpoint values, paired-loss bounds, tests, confidence intervals or resampling runs were generated. No scripts, workflows, CSVs or Pine code changed. The 80% progress estimate and open/unmerged PR #2 status remain unchanged.


## 2026-12-29 — population moment representation and train/validation distribution gap (research; proposal only)

### Population moment representation

For each frozen cell and partition (s\in\{T,V\}), define a timestamp-level vector of eligible structural-event origin counts cross-classified by the frozen baseline (b\in\{0,0.5,1\}) and outcome category (k\in\{F,A/N,U,C\}), plus the eligible-origin denominator. All assets and cells at a timestamp remain one synchronized vector. Existing event/outcome identity rules are unchanged.

Let (q_{T,b,k}) be training population category proportions normalized by the eligible-origin denominator. The training-only candidate interval has population analogue
- (L_T=\sum_b q_{T,b,F});
- (U_T=\sum_b(q_{T,b,F}+q_{T,b,U}+q_{T,b,C})).

Let (q_{V,b,k}) be the corresponding validation proportions. For common (p\in[L_T,U_T]), the validation lower/upper criteria sum resolved paired loss (d(p,y)=(p-y)^2-(b-y)^2) for F ((y=1)) and A/N ((y=0)), and the minimum/maximum over (y\in\{0,1\}) for U/C. The target endpoint pair is the minimum of the lower criterion and maximum of the upper criterion over the same interval. This formalizes the existing approved finite-sample statistic; it changes no estimator and imputes no unresolved outcomes.

Keep U and C separate in the moment vector for diagnostics even though both are unresolved in the current robust endpoint. Denominators must be explicit. A zero eligible-origin probability makes the ratio target undefined; sparse/zero-cell treatment remains unapproved.

### Candidate inference architecture

A possible route is a simultaneous confidence region for the joint training and validation category-moment vector and denominators, mapped through the deterministic interval/extremum function. Its image could cover the paired-loss endpoint pair if the joint moment region has valid coverage and denominator/mapping conditions are satisfied. This is not endpoint-percentile resampling. It is only a candidate: it still needs a dependent-time-series approximation, a defensible treatment of different train/validation periods, and simultaneous coverage across the frozen cell family. The mapped set must retain latent U/C completion uncertainty; confidence about observed category moments does not resolve unknown labels.

### Exact scope of Romano–Shaikh (2010)

Romano & Shaikh, “Inference for the Identified Set in Partially Identified Econometric Models,” *Econometrica* 78(1):169–211, DOI 10.3982/ECTA6706, define confidence regions for identified sets and their images (pp. 170–172), using a familywise-error-controlled testing construction. Their main theorem is presented for i.i.d. observations. Section 2.1.4 extends the subsampling critical-value construction to consecutive observations from one distribution (P) with alpha-mixing coefficients tending to zero, while retaining the other theorem conditions (pp. 176–177). This does not directly prove coverage for the project's train-derived/validation-evaluated statistic when the chronological periods have different distributions or the data-generating process changes regime. It is a relevant framework, not a plug-in solution.

### Nonstationarity and dependence

- Dahlhaus (2012), “Locally Stationary Processes,” *Handbook of Statistics* 30:351–413, DOI 10.1016/B978-0-444-53858-1.00013-2, explains that locally stationary asymptotics require a specified smoothly evolving process structure; general nonstationarity has no automatic common asymptotic framework. This is only a possible model family if smooth evolution is defensible; it does not justify treating abrupt crypto regime changes as smooth.
- Zhao (2015), “Inference for Local Autocorrelations in Locally Stationary Models,” *Journal of Business & Economic Statistics* 33(2):296–306, DOI 10.1080/07350015.2014.948177, illustrates time-varying dependence inference under a specified locally stationary Gaussian framework, not a general result for this project's event/outcome statistic.
- The sampling process must be the synchronized four-asset OHLC timestamp vector with all cell/event contributions attached. Forward 24/48-bar outcomes are finite-window functions of future OHLC and induce overlap dependence; a valid mixing argument must include that transformation.
- Different structural events may share timestamps and price paths. Eight target rows per event are distinct outcomes, not independent sampling units.
- Train and validation are non-overlapping chronological periods, but non-overlap and the 48-bar future-model embargo do not prove stochastic independence or equal period distributions.
- Invalid candles, missing 4H slots, and chronological partitions remain hard boundaries; no inferential block may bridge them or alter eligibility.

### Assessment and next research step

A joint moment-vector confidence-region/image approach is more explicit than a generic endpoint bootstrap. Romano–Shaikh set inversion may be useful only if the statistic is expressed as a suitable criterion-defined identified set and all theorem conditions are verified. A locally stationary framework is conditional on a defensible smooth-evolution model. A piecewise-regime model, prospective rolling evaluation, or narrower conditional-on-training estimand may prove more defensible than a single historical unconditional confidence claim; none is selected.

The 768-cell simultaneous region remains unresolved: high dimension, sparse denominators and non-estimable cells, and the prior Romano–Wolf method for a different statistic prevent transfer. Identification/assignment bounds and sampling confidence regions remain separate.

**Status:** literature and population formalization only; proposal not approved. No confidence procedure, stationarity assumption, regime model, conditional estimand, block length, multiplicity rule, sparse-cell policy or aggregation is selected. No market data, forecasts, endpoint values, paired-loss bounds, tests, confidence intervals or resampling runs were generated. No scripts, workflows, CSVs or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.

**Next:** compare a joint two-period moment-vector confidence region under explicit dependence/stability assumptions, a locally stationary or piecewise-regime formulation, and a conditional-on-training validation estimand. State the population claim and assumptions for each before proposing a method for approval.


## 2026-12-29 — comparison of historical joint inference, regime-aware inference, and conditional/prospective evaluation (research; proposal only)

### Option A: joint two-period moment inference

Target: a confidence region for the pair of training and validation population moment vectors, mapped to the robust paired-loss endpoint pair. This retains both training-interval and validation-moment uncertainty.

Obstacle: the periods are different chronological eras. A stationary alpha-mixing theorem for one common distribution does not apply automatically if the data-generating process changes. A joint CLT shortcut is invalid unless common stability is defended. A nonstationary triangular-array or locally stationary result would need to cover the synchronized timestamp vector and forward 24/48-bar outcome transforms, event-rate changes, denominator positivity and 768-cell simultaneous coverage.

Assessment: conceptually complete but currently assumption-heavy. No reviewed source provides the exact two-period, high-dimensional, partially identified endpoint procedure ready for direct use.

### Option B: locally stationary or piecewise-regime inference

Target: time-varying or regime-specific event/category moments rather than one unconditional distribution across all years.

Relevant literature:
- Pesaran & Timmermann (2004), “How Costly is it to Ignore Breaks when Forecasting the Direction of a Time Series?”, *International Journal of Forecasting* 20(3):411–425, DOI 10.1016/S0169-2070(03)00068-2. Large structural breaks can materially harm directional forecasts; conditioning on the most recent break may help when the break is sufficiently large. This is not a rule to model every detected break.
- Boot & Pick (2020), “Does Modeling a Structural Break Improve Forecast Accuracy?”, *Journal of Econometrics* 215(1):35–59, DOI 10.1016/j.jeconom.2019.07.007. Their test addresses whether modelling a break improves forecast accuracy and highlights the bias–variance trade-off; small breaks need not improve forecasts when modelled.
- Giraitis, Kapetanios & Price (2013), “Adaptive Forecasting in the Presence of Recent and Ongoing Structural Change,” *Journal of Econometrics* 177(2):153–170, DOI 10.1016/j.jeconom.2013.04.003. Downweighting older observations can help under ongoing change, but the degree of downweighting must be selected rather than guessed.
- Dahlhaus (2012), DOI 10.1016/B978-0-444-53858-1.00013-2, gives a locally stationary framework under specified smooth-evolution assumptions; abrupt breaks and smooth local evolution are not interchangeable.

Obstacle: break-date, regime-count, bandwidth or rolling-window selection adds uncertainty. Regime-specific samples may be sparse and require multiplicity control. No break detector, model, bandwidth, regime count or window is approved.

Assessment: relevant as a separate sensitivity/design family, not a default solution. Avoid adding complexity or selecting regimes after observing favourable results.

### Option C: conditional-on-training historical validation

Target: conditional on the realized training sample and its fixed [L,U], report robust paired-loss endpoints over the named historical validation origins.

Strength: avoids pretending the training interval is newly sampled and makes the claim explicitly conditional on the realized training sample.

Limitations: does not support an unconditional population claim over both periods or include training-estimation uncertainty. Conditionality does not make validation stationary. If all observed validation origins are the finite target population, the result is a deterministic historical descriptive quantity, not a sampling confidence interval. Generalization to future observations still needs a validation-process stability/dependence assumption.

Assessment: cleanest historical analysis if explicitly labelled conditional/descriptive and no unjustified confidence interval is attached.

### Option D: prospective rolling-origin evaluation after protocol freeze

Target: performance of a frozen forecasting procedure through genuinely future chronological origins under a predeclared update policy.

Design principles: each origin uses only information then available; outcomes mature before scoring; training quantities update only on the frozen schedule; 24/48-bar paths and the 48-bar embargo are respected; candidate and one-candle baseline share origins and targets; and expanding/rolling window and update choices are frozen before evaluation. Use multiple evaluation periods rather than relying on one market phase.

Tashman (2000), “Out-of-Sample Tests of Forecasting Accuracy: An Analysis and Review,” *International Journal of Forecasting* 16(4):437–450, DOI 10.1016/S0169-2070(00)00065-0, reviews fixed/rolling origins, recalibration, rolling windows and multiple test periods, and recommends rolling origins and multiple periods to reduce sensitivity to a single phase. Hewamalage, Ackermann & Bergmeir (2023), “Forecast Evaluation for Data Scientists: Common Pitfalls and Best Practices,” DOI 10.1007/s10618-022-00894-5, emphasize that evaluation design depends on the form of nonstationarity and that rolling-origin evaluation cannot anticipate a future break absent from observed data.

Assessment: strongest eventual generalization gate, but requires a frozen candidate forecast procedure and genuinely prospective observations. Existing historical validation/recent periods are exposed and must not be relabelled as untouched prospective tests.

### Comparative conclusion and recommended sequence

1. Do not claim one unconditional historical confidence region across the existing train and validation periods until a defensible two-period nonstationary sampling model is established.
2. If historical paired-loss calculations are later authorized, the most defensible first report is a finite-period, conditional-on-training descriptive result: hold the realized training interval fixed, report validation robust identification bounds and complete U/C diagnostics, and do not call them sampling confidence intervals or future probabilities.
3. Keep regime-aware inference separate. Do not select break dates, windows, bandwidths or regimes after seeing which yields the best result.
4. Treat prospective rolling-origin evaluation after complete protocol freeze as the eventual generalization gate. It must be genuinely post-freeze and cannot reuse exposed historical partitions as untouched holdout.
5. None of these options changes the approved estimator or robust paired-loss identification bounds. No option is approved for implementation or calculation; user approval is required for the intended inferential claim and scope.

**Status:** literature comparison only. No break detection, regime segmentation, rolling-window selection, forecasts, endpoint values, paired-loss bounds, tests, confidence intervals, resampling, market-data calculations, scripts, workflows, CSVs or Pine code were run or changed. Sparse-cell policy, aggregation, joint-vs-cellwise summaries and multiplicity remain open. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — prospective rolling-origin protocol and outcome-maturity controls (research; proposal only)

Recorded the proposed primary prospective design as a frozen-candidate rolling-origin evaluation:

- At a documented UTC freeze time, derive each cell's approved training-only all-origin interval from eligible events whose maximum 48-bar outcome has fully matured. Record data hashes, protocol/event-ledger version, cell definitions and freeze time.
- Keep [L,U] fixed during the primary prospective block. This avoids silently selecting an unapproved expanding/rolling recalibration schedule and does not convert the interval into a point probability.
- Issue forecasts at chronological completed 4H origins using only information then available. Compare with the already-approved one-candle persistence baseline on identical origins and target definitions.
- Preserve the eight distinct outcome records per structural event; they are not independent origins. Keep synchronized timestamp identity across assets/cells.
- Do not finalize 24/48-bar outcomes before 24/48 subsequent valid bars have elapsed. Pending outcomes cannot enter a later training snapshot. Invalid shortened candles/missing-slot interruptions remain integrity C, not N; first-touch U and level-reach known-positive treatment remain as approved.
- Persist forecast issuance immutably and append resolution only after maturity. Keep pending, F/A/N, U and C distinct, with resolution time/reason.
- No feature, pattern, lookback, distance, horizon, weighting, window or score tuning during the primary prospective period. Protocol changes require a new version and new prospective block.
- Use multiple predeclared chronological reporting blocks to expose phase sensitivity; do not select the best period.

Literature: Tashman (2000), *International Journal of Forecasting* 16(4):437–450, DOI 10.1016/S0169-2070(00)00065-0, reviews rolling origins, updating versus recalibration, window choices and multiple test periods. Hewamalage, Ackermann & Bergmeir (2023), *Data Mining and Knowledge Discovery*, DOI 10.1007/s10618-022-00894-5, discuss rolling-origin/retraining design, preprocessing leakage and dependence between forecast errors. These sources support design principles, not the project's estimator or inference assumptions.

Important limits: rolling origins and overlapping 24/48-bar outcomes are dependent; ordinary independent-row standard errors/binomial intervals are not justified. The 48-bar embargo governs availability of matured outcomes for fitting; it does not establish independence. No block length, dependence model, confidence procedure, multiplicity, aggregation or sparse-cell policy is selected. A later recalibration experiment must be separately versioned and have its schedule/window frozen before testing.

Recommended next decision: retain frozen-candidate/no-recalibration as the first prospective design. Before prospective collection/calculation, separately approve freeze date/data snapshot, origin cadence, calendar evaluation-block boundaries, and asset scope (all four versus BTC/ETH/BNB core with SOL supplemental).

**Status:** proposal only; no forecasts, labels, scores, paired-loss bounds, tests, confidence intervals, or market-data calculations generated. No scripts/workflows/CSVs/Pine changed. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — event-triggered forecast cadence, timestamp alignment, and reporting blocks (research; proposal only)

Further specified the prospective protocol:

- **Event-triggered cadence:** issue one structural forecast-origin record for each unique eligible event (symbol/lookback/direction/signal-candle time), not every 4H candle. Different lookbacks/directions at the same time remain distinct detector hypotheses. The four ATR distances × two horizons remain eight outcome records under one event, not eight independent forecast origins. Non-event bars create no candidate forecast.
- **Asset scope:** BTC/ETH/BNB remain the core group; SOL remains supplemental and must be reported separately rather than silently pooled.
- **No-lookahead timestamp alignment:** confirm/persist the breakout at completed candle i close; use candle i+1 open only once observable as the approved outcome anchor and prospective forecast/measurement timestamp. If i+1 is missing, non-contiguous, or fails full-duration integrity, mark the event ineligible with reason; do not shift to a later open. Record both signal close and forecast/measurement time.
- **Outcome maturity:** 24/48-bar maturity clocks begin from the approved next-open anchor. Do not score pending outcomes early.
- **Reporting:** fixed UTC calendar quarters are proposed as descriptive strata alongside the whole prospective period. They are not statistical regimes or independent samples, and must not be selected/merged after seeing outcomes.
- **Stopping:** predeclare forecast-issuance start and end, then retain a 48-bar maturity tail after final issuance. No arbitrary minimum event-count stop or favourable-result early stop is selected.
- Tashman (2000), DOI 10.1016/S0169-2070(00)00065-0, discusses sufficient forecasts at each horizon and multiple test periods. Its regular rolling-origin minimum-count formula is not mechanically transferable to this event-triggered multi-cell design. Hewamalage et al. (2023), DOI 10.1007/s10618-022-00894-5, discuss rolling-origin/prequential evaluation, skipped origins and dependence/leakage issues.

**Recommendation:** event-triggered origins; next-open issuance/measurement timestamp; core BTC/ETH/BNB with SOL supplemental; quarterly UTC descriptive reporting; fixed predeclared forecast-issuance window plus 48-bar maturity tail. Exact freeze/start/end dates, acceptance of quarterly reporting, and future completed-candle source/monitoring remain unapproved. No prospective data collection or calculations authorized.

**Status:** design refinement only. No forecasts, labels, scores, endpoint values, paired-loss bounds, tests, confidence intervals or market-data calculations generated. No scripts/workflows/CSVs/Pine changed. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — prospective Binance Spot candle capture, provenance, and revision controls (proposal only)

Reviewed Binance-maintained Spot REST, public market-data-only, WebSocket market-stream, and rate-limit documentation.

### Verified source facts

- Spot `GET /api/v3/klines` supports 4H candles; candles are uniquely identified by open time; timestamps are milliseconds; the response carries OHLC, volumes, close time and trade count. The endpoint documents its data source as the database. Timezone selection changes interval boundaries; start/end timestamps remain UTC.
- Binance's public market-data host `data-api.binance.vision` supports public `/api/v3/klines` without API-key authentication.
- UTC WebSocket kline updates include `k.x` (closed flag), `k.t` (open time), `k.T` (close time) and event time `E`. Updates for 4H candles arrive on the documented 2-second cadence. Connections are limited to 24 hours.
- REST rate-limit guidance: back off on HTTP 429, honor `Retry-After`, and avoid repeated violations that can trigger HTTP 418 IP bans.
- Primary documentation:
  - https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data
  - https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md
  - https://github.com/binance/binance-spot-api-docs/blob/master/web-socket-streams.md
  - https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#limits

### Proposed project controls

- Prefer REST as the persisted prospective snapshot; WebSocket is optional prompt/monitoring evidence, not the only source of record.
- Do not accept an in-progress candle. Require server time later than close, UTC 4H alignment and exact full-duration close time `openTime + 14,399,999 ms`. If WebSocket is used, require `k.x=true` and reconcile against REST.
- Preserve raw payload bytes, SHA-256, a separate canonical parsed-row hash, source host/endpoint, request parameters, status/headers, request/receipt UTC times, server-time observation, symbol/interval/open/close times and collector version. WebSocket records also include connection/session, stream, event/receipt times and `x`.
- Use immutable key `symbol|interval|openTime`. Identical repeats are duplicate observations. Any later field difference creates an appended revision record; never overwrite. Quarantine the candle and dependent segment until reviewed.
- Re-query on a predeclared later pass; preserve both snapshots. A matching second REST response is a reconciliation check, not proof of permanent immutability.
- Missing intervals remain missing; never synthesize or shift anchors. REST backfill and the existing DATA-01 checks must run before admission.
- Preserve request failures and retry history; respect `Retry-After`. Disconnects/missed WebSocket messages require REST recovery, not inferred bars.
- Keep the approved historical source policy intact: checksum-verified daily archives remain canonical for frozen history; monthly archives remain secondary; prospective REST snapshots do not replace or rewrite historical archives.

### Limits / approval boundary

The official docs do not promise that a closed kline can never be revised, nor prescribe this project's post-close delay, number of matching reads, retry ceiling, retention location or quarantine-release authority. Those remain project choices.

Open for explicit approval before any prospective capture: REST-only or REST+WebSocket; post-close and recheck cadence; retry/backoff ceiling; raw evidence retention/access; required response-header retention; discrepancy-release authority; and freeze/start/end dates.

**Status:** documentation research and proposal only. No API polling, live data collection, scripts, workflows, market data, CSVs, forecasts or Pine code changed or started. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — capture-record schema and clock/hash interpretation (proposal only)

Additional primary-source checks:
- Binance Spot `GET /api/v3/time` returns `serverTime` in milliseconds. Capture it alongside local request-start/receipt UTC times; it is a clock cross-check, not a cryptographic timestamp. Official source: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#check-server-time
- NIST FIPS 180-4 specifies SHA-256 message digests for detecting message changes. Hashes protect stored-byte integrity relative to a recorded digest; they do not authenticate Binance as source, prove market-data correctness, or guarantee finality. Source: https://csrc.nist.gov/pubs/fips/180-4/upd1/final

Proposed logical records:
1. **Capture attempt:** unique request/message ID, host, method/path/stream, exact parameters, symbol/interval, request-start/receipt UTC times, status/headers/error, server-time samples, collector/parser version, raw payload location/hash; WebSocket adds session, stream, event/receipt times and closed flag.
2. **Candle observation:** immutable key `symbol|interval|openTime`, close time, source OHLC and all volume/trade fields preserved as exact decimal strings/integers, source attempt ID, raw-payload SHA-256, canonical parsed-row hash, observed-at time and validation flags. No rounding before comparison.
3. **Reconciliation/revision:** candle key, observation IDs/hashes, field-level differences, first/last observed times, disposition, reviewer and decision time, quarantine/release reason. Never rewrite an earlier observation.

Proposed sequence: bracket the REST request with local UTC and Binance server-time records; require server-time evidence later than expected candle close; retain raw payload bytes; hash raw bytes and a versioned canonical parsed row separately; validate UTC 4H grid, exact full-duration close time, symbol/interval and OHLC; compare later observations on every market field; append revisions and quarantine discrepancies. Missing/failed attempts remain recorded; never synthesize a candle.

No database/storage format, retention/access scheme, canonical serialization, clock-skew tolerance, post-close delay, recheck cadence, retry ceiling or release authority is selected. No API requests, collection, code, workflows, market data, CSVs, forecasts or Pine code were run or changed. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — GitHub Actions artifact retention and archival suitability (proposal only)

Reviewed current GitHub Actions documentation:

- Workflow artifacts support job-to-job/file storage; `upload-artifact` exposes a SHA-256 digest and download validation. Artifacts uploaded with v4 are immutable after upload, but immutability does not prevent deletion.
- Default retention is 90 days. Public repositories can configure 1–90 days; private repositories 1–400 days, subject to organization/enterprise limits. Deleting a workflow run deletes its artifacts.
- Sources:
  - https://docs.github.com/en/actions/tutorials/store-and-share-data
  - https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository
  - https://docs.github.com/en/actions/how-tos/manage-workflow-runs/remove-workflow-artifacts

Assessment:
- GitHub Actions is a suitable execution environment for a future approved collector and artifacts can be short-term staging/transfer.
- Actions artifacts alone are not a durable archive for a long-running prospective study. Public retention caps at 90 days; artifacts expire and can be deleted with workflow runs. V4 immutability prevents overwrite but is not permanent retention.
- Record workflow run ID, commit SHA, artifact ID/name, digest, expiry, raw Binance response hashes and row-level reconciliation in each capture-batch manifest.
- Artifact digest checks the downloaded artifact against the uploaded digest; it does not establish source authenticity or market-data correctness.
- Durable archive independent of expiring workflow artifacts is still required. No provider, release-asset/repository storage, retention or backup design selected.

**Status:** research only; no settings, workflows, artifacts, collection, data, scripts or Pine changed. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — durable archive provider comparison and retention controls (proposal only)

Compared current official documentation for Cloudflare R2, Backblaze B2, Amazon S3, GitHub immutable Releases and GitHub Actions artifacts.

### Findings

- **Cloudflare R2:** bucket-lock rules now prevent overwrite/deletion for a configured duration or indefinitely. Rules can be changed/removed by an identity with bucket-configuration permission, so collector credentials must not have that permission. Current published Standard price is $0.015/GB-month through 2026-12-31, changing to $0.0185 for new subscriptions from 2027-01-01; free allowance is 10 GB-month, 1M Class A, 10M Class B and no egress fees.
- **Backblaze B2:** Object Lock supports governance and compliance modes, default bucket retention and legal hold. Compliance retention cannot be removed by any user; it can be extended. Lock cannot be disabled after enabled on a bucket. Published starting price $6.95/TB/month, no minimum file-size or storage-duration fee, free egress up to 3× monthly average storage.
- **Amazon S3:** Versioning plus Object Lock; compliance mode prevents overwrite/delete of protected versions even by root during retention. More configuration and billing complexity.
- **GitHub immutable Releases:** published assets and associated tags cannot be modified/deleted while the immutable release exists, but deleting the release permits tag deletion. Suitable for frozen milestone bundles, not a sole continuous archive.
- **Actions artifacts:** still staging/transfer only, not durable archive.

Sources:
- R2 locks: https://developers.cloudflare.com/r2/buckets/bucket-locks/
- R2 pricing: https://developers.cloudflare.com/r2/pricing/
- B2 Object Lock: https://www.backblaze.com/docs/cloud-storage-object-lock
- B2 pricing: https://www.backblaze.com/cloud-storage/pricing
- S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
- GitHub immutable Releases: https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases

### Candidate assessment

- R2 is the low-cost/simple candidate, provided bucket-lock administration is outside the GitHub Actions collector identity. This protects against workflow credential compromise but does not prevent a higher-trust account administrator from removing lock rules.
- B2 Compliance Object Lock is the stronger practical WORM candidate where even privileged operators must not shorten retention. Use default compliance retention and a narrowly scoped collector app key; validate the exact S3-compatible/native API path before implementation.
- S3 Compliance is the strongest documented administrative resistance, including root-user deletion protection during retention, but likely more setup than the small dataset warrants.
- GitHub immutable Releases can serve as secondary frozen monthly/milestone bundles with verified manifests; not the only archive.

### Proposed provider-neutral controls

- Deterministic append-only object keys; every revision is a new observation/key.
- Per-batch manifest with raw and parsed hashes, candle identities, request provenance, workflow run/commit, archive version, retention-until date and reconciliation status.
- Separate collector/admin identities. Collector cannot delete, overwrite, change retention or alter bucket settings.
- Download-after-upload hash verification; periodic inventory/hash audit and clean-location restore test.
- Second independent copy or frozen milestone bundle in a separate administrative boundary.
- Retention must cover prospective issuance, 48-bar maturity tail, analysis and post-study reproduction.

### Recommendation / decision boundary

Take **R2 bucket locks** and **B2 Compliance Object Lock** forward as practical finalists; keep S3 Compliance as stronger but more complex alternative. No provider chosen. No account/bucket/credentials/workflow/archive/API call/data collection created or changed.

Before implementation, approval is needed for provider, retention duration, independent-copy policy, credential boundaries, verification/restore tests, and use of GitHub immutable Releases for frozen snapshots. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — durable archive finalists: lock semantics and API implementation risk (proposal only)

### New primary-source findings

- Cloudflare R2 bucket locks are configured through Cloudflare's dashboard/CLI/API. The rules protect objects from overwrite/delete for a duration or indefinitely, including against lifecycle deletion. However, Cloudflare's current S3 API compatibility matrix explicitly marks S3 Object Locking / `x-amz-bucket-object-lock-enabled` as unimplemented. Therefore, do not assume an AWS S3 SDK's Object Lock configuration or retention-inspection calls will work on R2. A future R2 collector would need a separate Cloudflare control-plane integration for lock administration and verification.
- R2 lock rules can be removed or replaced by an identity with bucket-configuration permission. The collector must not possess that permission; the administrator credential must remain outside GitHub Actions. This materially reduces workflow-compromise risk but does not protect against a sufficiently privileged Cloudflare account administrator changing the rule.
- Backblaze B2 Object Lock supports both the Native API and S3-Compatible API. Compliance mode prevents any user from removing the retention setting; retention can be extended. Default bucket retention applies automatically to files uploaded/copied after the default is configured. Object Lock cannot be disabled after it is enabled on a bucket; supported retention range is 1–3,000 days.
- Backblaze's current app-key documentation supports bucket-scoped and prefix-restricted standard keys, with expiry and limited capabilities. Retention configuration uses separate capabilities such as `readBucketRetentions` and `writeBucketRetentions`; file-retention operations have their own capabilities. A collector key should not receive bucket-retention administration, file-retention modification, governance bypass, delete, or account-management permissions. The exact minimum upload/read/list capabilities must be validated in a test bucket.
- Backblaze warns that if an object is locked for longer than intended, the documented remedy may require closing the account. Treat enabling Object Lock and selecting default retention as effectively irreversible for operational planning; test the entire upload/read-back/recovery path before creating a production archive.

### Updated candidate comparison

| Criterion | Cloudflare R2 | Backblaze B2 Compliance |
|---|---|---|
| Prevent workflow overwrite/delete | Yes, if a matching bucket-lock rule is active | Yes, for objects covered by compliance retention |
| Can a privileged account administrator shorten protection? | Bucket-lock rules can be changed by a sufficiently privileged identity | Compliance retention cannot be removed by any user; it can be extended |
| Standard S3 Object Lock API | Not implemented in current R2 compatibility matrix; use Cloudflare control-plane API for bucket locks | Supported through S3-Compatible API |
| Default protection of new uploads | Prefix-based bucket-lock rules cover new objects | Default bucket retention covers new uploads/copies once configured |
| Irreversibility / setup risk | Lock rules can be removed by bucket-config admin | Object Lock cannot be disabled; mistaken retention can be operationally severe |
| Operational burden | Two API/control planes if S3 upload plus Cloudflare lock administration | More standard S3 workflow; retention administration still separated by credentials |

### Revised recommendation (still unapproved)

**B2 Compliance Object Lock is now the preferred candidate for a future test-bucket pilot**, because it provides the stronger WORM property and supports the S3-compatible API. R2 remains a credible lower-complexity/cost alternative only if the project accepts Cloudflare-admin-controlled bucket-lock rules and the separate control-plane dependency. S3 Compliance remains a stronger but more complex alternative if the project later requires AWS's broader governance/retention ecosystem.

This is a research recommendation, not provider approval. Before any real archive: (1) approve B2 or another provider; (2) choose a conservative retention duration that covers issuance, the 48-bar maturity tail, analysis and review; (3) create only a disposable test bucket first; (4) test default compliance retention, append-only unique keys, upload/read-back hashes, attempted overwrite/delete denial, object-retention inspection, restricted collector-key permissions, and restore to a clean location; (5) confirm billing, region, account recovery and independent-copy plan. Do not place API credentials in GitHub Actions until these tests pass and the user explicitly authorizes implementation.

### Sources

- Cloudflare R2 S3 API compatibility matrix: https://developers.cloudflare.com/r2/api/s3/api/ (Object Locking marked unimplemented; current page last updated 2026-11-10).
- Cloudflare R2 bucket locks: https://developers.cloudflare.com/r2/buckets/bucket-locks/ (rules, protection behavior, and configuration/removal methods; last updated 2026-12-08).
- Backblaze B2 Object Lock: https://www.backblaze.com/docs/en/cloud-storage-object-lock (compliance/governance, default retention, irreversible enablement, 1–3,000 day range, operational warning).
- Backblaze S3-Compatible Object Lock: https://www.backblaze.com/docs/en/cloud-storage-enable-object-lock-with-the-s3-compatible-api.
- Backblaze application keys: https://www.backblaze.com/docs/cloud-storage-application-keys and https://www.backblaze.com/docs/cloud-storage-application-key-capabilities.

**Status:** provider comparison only. No provider chosen; no account, bucket, credentials, API request, test upload, storage configuration, workflow, script, dataset, CSV, forecast or Pine code created/changed. No prospective collection started. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — secondary-copy design, B2 replication limits, and collector-key scope (proposal only)

### Backblaze replication facts and caveats

- B2 Cloud Replication can copy objects between buckets within or across regions. Cross-region replication requires a separate B2 account for the destination region. Replication rules are configured through the Backblaze console or Native API; the S3-Compatible API does not configure replication, although rules apply to objects uploaded through either API.
- Newly uploaded objects are queued for replication; existing objects are processed daily at 00:00 UTC. Replication is asynchronous and per-file status can be Pending, Completed, Failed or Replica. A Failed status is documented as non-recoverable for that file; to retry, upload a new version to trigger reevaluation.
- Deleted files are not replicated. This is useful against accidental source deletion, but means destination cleanup/deletion is not a mirror of source state. Replica files cannot be used as a source for another replication rule; replication chaining is not supported.
- If Object Lock is enabled on a replication source, the destination must also have Object Lock enabled or replication fails. The Object Lock documentation separately says Object Lock cannot be enabled on a bucket that contains a source replication configuration. These statements create a configuration-order/compatibility question; do not assume the combination works without a test using the intended bucket-creation sequence and current provider behavior.
- Replication can provide a second copy in another account/region, but it remains within the Backblaze service/control plane. It reduces single-account/region concentration risk, not provider-wide or shared-identity risk. For stronger independence, keep a separately administered second provider or offline frozen export as an additional copy.

### Collector identity and verification

- Backblaze standard app keys can be restricted to a single bucket, a filename prefix, a selected capability set and an expiry. They can be revoked without disrupting other keys. The master key has broad account-wide access and should never be used by the collector.
- Proposed collector key: bucket- and prefix-restricted; only the minimum upload and read/list permissions needed for append-only writes and read-back verification. Exclude delete, bucket configuration, retention configuration, file-retention modification, legal-hold modification, governance bypass, replication administration and account-level capabilities. Exact S3-compatible API capability mapping must be confirmed in the test bucket; do not assume a broad Read/Write preset is least privilege.
- A separate archive administrator configures Object Lock/default retention and replication. Do not store this administrator credential in GitHub Actions. A second-account destination uses separate credentials and should not be placed under the same routine collector identity.
- Replication status is not a substitute for content verification. Compare destination object inventory, immutable object identity/version metadata and SHA-256 against the source manifest; perform periodic clean-location restore tests. Preserve Failed/Pending statuses and do not silently mark a batch backed up until the destination has been read and verified.

### Updated recommendation

B2 Compliance remains the preferred candidate for a disposable test-bucket pilot, not an approved production provider. A test must establish: (1) exact bucket creation and Object Lock configuration sequence; (2) default compliance retention applies to every intended new upload; (3) collector can upload and read back but cannot overwrite/delete or change retention; (4) destination retention and replication behavior if replication is considered; (5) failure/retry handling and clean-location restore; and (6) whether an independently administered second-provider/offline copy is affordable and practical. Because replication has asynchronous and configuration caveats, do not treat it as the sole backup.

No retention duration is selected. It must be decided only after the prospective issuance period, 48-bar outcome-maturity tail, analysis/review period and required reproducibility window are approved. No provider, account, bucket, key, replication rule, workflow, test upload or data collection is authorized by this research note.

### Sources

- Backblaze Cloud Replication: https://www.backblaze.com/docs/cloud-storage-cloud-replication (replication cadence/status, cross-region account requirement, S3 configuration distinction, deletion behavior, retry limitations, Object Lock destination requirement).
- Backblaze Object Lock: https://www.backblaze.com/docs/en/cloud-storage-object-lock (Object Lock enablement restriction where source replication configuration exists; compliance retention behavior).
- Backblaze Application Keys: https://www.backblaze.com/docs/cloud-storage-application-keys (bucket/prefix restriction, expiry, revocation, standard vs master keys).
- Backblaze Application Key Capabilities: https://www.backblaze.com/docs/cloud-storage-application-key-capabilities (separate retention, delete, governance-bypass and replication capabilities).

**Status:** archival secondary-copy and credential-scope research only. No provider/account/bucket/key/replication rule/test upload created; no credentials, API calls, workflows, scripts, datasets, CSVs, forecasts or Pine code changed. No prospective collection started. PR #2 remains open/unmerged; no merge/rebase. Progress remains 80%.


## 2026-12-29 — provider-neutral retention sizing and test-bucket acceptance checklist (proposal only)

### Retention sizing rule

The approved outcome horizon is 48 completed 4H bars, equal to 8 calendar days of bar time. Retention must protect the earliest raw evidence until the entire prospective study has matured, been analyzed/reviewed and remains reproducible. Define:

- (D_c): planned elapsed duration from first prospective capture to final forecast issuance/capture.
- (M=8) days: maximum outcome-maturity tail after final issuance.
- (A): planned analysis, reconciliation and review period after maturity.
- (P): required post-review reproducibility/access period.
- (B): explicit safety buffer for delayed candles, retries, reconciliation, workflow outages and restore testing.

Provider-neutral planning minimum for a single fixed default-retention period applied from each object's upload time:

`R_min = D_c + M + A + P + B`

Round up to a whole supported retention day and record the actual retention-until timestamp for every object. This is a conservative earliest-object bound; the actual required lock for an individual object is `max(0, T_required_end - object_upload_time)`, where `T_required_end = T_final_issuance + M + A + P + B`. Do not select numerical values for (D_c), (A), (P) or (B) until the prospective issuance window and post-study reproducibility requirement are approved. Do not assume the 8-day outcome tail alone is sufficient.

Backblaze B2 default retention is calculated from the file upload timestamp. Replica files inherit the source upload timestamp, so the destination's default retention must be verified against the same required end date rather than assuming replication restarts the retention clock. B2 supports retention periods from 1 to 3,000 days; compliance retention cannot be shortened. An overlong lock may require account closure, so no production retention duration should be configured before the study calendar and buffer are fixed.

### Lifecycle and versioning controls

- For an immutable raw-evidence prefix, proposed safest initial test configuration is no lifecycle rule that hides or deletes current or prior versions. Backblaze lifecycle rules can hide current versions after a configured upload age and delete hidden versions; overlapping prefix rules combine the smallest non-null values. A lock blocks actual modification/deletion before expiry, but lifecycle interactions may still create hidden objects or failed lifecycle operations. Do not rely on Object Lock as a substitute for explicitly excluding raw evidence from lifecycle rules.
- Every retry/revision must use a new unique object key; do not upload a changed payload under the same logical key. Keep candle identity in manifest metadata and distinguish capture ID/version from candle key.
- Keep raw evidence, manifests, parser/canonicalization version, and reconciliation decisions under the same retention plan. If a separate index is mutable, version and independently back it up; the manifest cannot be the sole copy of its own integrity evidence.
- Retention expiration means an object may become mutable/deletable; it is not an automatic archive-expiry policy. Any lifecycle deletion after expiry must be a separately approved policy and must not precede the reproduction deadline.

### Test-bucket acceptance checklist (no implementation authorized)

1. **Bucket setup:** create a disposable test bucket only after explicit approval; enable Object Lock at creation; configure default COMPLIANCE retention; confirm actual mode, duration and retention timestamp using an independent read credential.
2. **Irreversibility safeguard:** verify the selected test duration and account/bucket identity twice before enabling. Test bucket must contain no unique research data. Production and test credentials must be distinct.
3. **Append-only behavior:** upload known fixture bytes under a unique key; record SHA-256 locally; read back through a separate credential/path; recompute hash and compare byte-for-byte.
4. **Lock enforcement:** attempt overwrite and delete using the collector identity; both must fail. Attempt to read retention metadata; it must succeed. Collector must not be able to modify file retention, bucket defaults, legal holds, lifecycle rules or bucket settings.
5. **Revision behavior:** upload changed fixture bytes under a new capture ID/key; verify original object remains readable and unchanged. Confirm no same-key overwrite path is used by the client.
6. **Lifecycle isolation:** inspect all bucket lifecycle rules and prove the raw prefix is excluded from hide/delete rules, including overlapping prefixes. Verify no default cleanup integration can mutate the raw prefix.
7. **Manifest and provenance:** record source-response hash, parsed-row hash, request metadata, capture timestamp, upload timestamp, object ID/version, retention mode/until date, workflow run/commit and validation state. Do not treat provider SHA-1 transport checks as a replacement for project SHA-256 evidence.
8. **Backup/restore:** if replication is tested, inspect per-object replication status and verify destination bytes/hashes; test a clean-location restore. Do not mark backup complete while Pending/Failed. Replication is not the independent second-provider copy.
9. **Recovery and access:** test key revocation/rotation, account recovery, separate administrator access, and recovery when the collector credential is unavailable. Confirm a second copy in a distinct administrative boundary or document why it is deferred.
10. **Cost and retention review:** estimate stored bytes, request volume, download/restore costs and locked-object growth using a disposable sample. Verify retention expiry is later than the approved study reproduction deadline plus buffer.

### Approval boundary

This freezes a provider-neutral planning formula and a proposed acceptance checklist only. It does not select a numerical retention period, provider, account, bucket, region, lifecycle setting, replication design, credentials, collector architecture, or prospective start/end date. No test bucket or account should be created until the user explicitly approves the provider and pilot. No API credentials should be added to GitHub Actions before a passing pilot and separate explicit authorization.

### Sources

- Backblaze Object Lock FAQ: https://help.backblaze.com/hc/en-us/articles/360052973274-Object-Lock-FAQs (per-file retain-until date, extension-only behavior, account-closure warning for excessive lock, lifecycle interactions).
- Backblaze Object Lock documentation: https://www.backblaze.com/docs/cloud-storage-object-lock (1–3,000 day range, default retention applies to future uploads/copies, replica upload timestamp inherited from source, compliance retention cannot be removed).
- Backblaze upload API: https://www.backblaze.com/apidocs/b2-upload-file (retention-until timestamp is UTC Unix milliseconds; file-retention mode requires a separate capability).
- Backblaze lifecycle rules: https://www.backblaze.com/docs/cloud-storage-lifecycle-rules (hide/delete behavior, overlapping prefix rules, current-version hiding).

**Status:** retention arithmetic and test criteria only. No numerical duration, provider, account, bucket, credentials, lifecycle/replication settings or test upload selected/created. No API calls, collection, scripts, workflows, datasets, CSVs, forecasts or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — independent second-provider archive and recovery model (proposal only)

### Provider comparison for a copy independent of Backblaze

| Candidate | Immutable-storage control | Separation/recovery characteristics | Main caution |
|---|---|---|---|
| **Amazon S3 Object Lock (Compliance)** | Versioned object retention; protected object versions cannot be overwritten/deleted by any user, including AWS account root, until retain-until date. Default bucket retention and per-version retention are supported. | Different provider from B2; cross-account replication is supported, destination owner can own replicas; source deletions are not replicated. S3 Object Lock replication requires Object Lock on destination as well. | AWS setup/IAM/KMS and replication permissions add complexity. A locked version does not prevent a new version or delete marker, so use unique immutable keys and verify the exact version referenced by the manifest. |
| **Google Cloud Storage Bucket Lock** | Locked bucket retention policy cannot be removed or shortened; applies to all objects in bucket, current and future. | Different provider and project/account boundary; can serve as a separately uploaded frozen-copy destination. | Irreversible bucket policy; project lien and inability to delete bucket until all objects mature. Editable object metadata is not covered by the bucket retention policy. |
| **Azure Blob Immutable Storage** | Time-based WORM and legal holds; Microsoft documents protection against modification/deletion even by account administrators. | Different provider and identity/control plane; supports separately uploaded frozen bundles. | More policy/identity choices to test; do not assume that a retention policy on one scope protects unrelated containers/versions. |

### Preferred architecture for further design (not selected)

- Keep B2 Compliance as the candidate primary raw-evidence archive, subject to the previously proposed disposable pilot.
- Prefer **periodic sealed, content-addressed evidence bundles** copied to a separately administered second provider over immediate continuous cross-provider replication as the initial design. A sealed bundle should include raw capture observations, append-only revision records, reconciliation decisions, parser/canonicalization version, source manifest, and a top-level inventory with SHA-256 hashes. The bundle is frozen only after a batch has passed source reconciliation; later revisions create a new bundle rather than rewriting the old one.
- Amazon S3 Compliance is the leading second-provider candidate because Object Lock Compliance has a clear root-resistant WORM property and S3 supports cross-account ownership separation if replication is later required. Google Cloud Storage Bucket Lock is a viable alternative, especially for a simpler whole-bucket retention policy, but its irreversible bucket-wide policy and editable metadata need careful controls. Azure remains a valid alternative but no current project-specific advantage outweighs the need for another platform to operate.
- Do not configure cross-provider replication as the only backup. A separate upload of verified frozen bundles makes the second copy's completeness explicit and avoids coupling the recovery path to replication state. If automation is later approved, require a distinct backup job and credential boundary, plus periodic read-back/hash verification and a clean-location restore drill.

### Credential and workflow separation

- The backup destination must use a separate provider account and preferably a separate billing/admin identity with MFA and independent recovery contacts. Do not reuse B2 administrator credentials or the routine collector credential.
- For a future AWS/GitHub Actions integration, prefer GitHub OIDC short-lived role credentials over long-lived AWS access-key secrets. AWS requires the trust policy to constrain the OIDC subject to the intended repository and branch/environment; GitHub recommends environment protection rules where available. The role should only write new objects to a dedicated backup prefix and read back/list the exact objects needed for verification; it must not delete objects, change bucket policy, change Object Lock retention, administer IAM, or modify the account.
- A same-repository workflow is still part of the threat surface: compromise of the permitted repository/workflow could obtain the scoped short-lived role. Therefore keep destination admin and retention configuration outside GitHub Actions, restrict the OIDC subject, require an independently reviewed/manual backup release where supported, pin third-party actions to immutable commit SHAs, and alert on unexpected uploads. If those protections cannot be independently enforced, use a separately operated backup process instead.
- A second provider copy should not be marked complete until the destination object/version has been independently read and its SHA-256 recomputed against the sealed manifest. Periodically restore a full bundle to a clean environment and verify every file, not merely the manifest object.

### Recovery procedure proposal

1. Declare the primary archive unavailable or compromised; stop collector writes and revoke/disable its credentials. Preserve incident logs and all surviving manifests.
2. Use the separately recovered second-provider administrator identity, not the primary provider account or GitHub collector secret.
3. Inventory the latest completed sealed bundles. Ignore incomplete/pending uploads; verify bundle-level and file-level SHA-256 values and object/version identifiers.
4. Restore into a new clean bucket/account or offline location; do not restore over the primary archive or reuse its credentials.
5. Recompute hashes, validate manifests, candle identity uniqueness, capture provenance and revision chains. Compare the restored evidence with the last known verified inventory and record any gaps.
6. Resume only after an explicit recovery review; create new append-only capture IDs and preserve the incident/recovery record. Do not silently backfill missing candles or overwrite old observations.
7. Conduct periodic restore drills and retain the drill logs with the archive evidence.

### Key technical caveats

- AWS S3 Object Lock requires versioning. Compliance mode protects the locked object version, not the key namespace from creation of a new version/delete marker; manifest references must pin exact version IDs. Cross-account replication requires destination policy/permissions; Object Lock must be enabled at both ends. Source version deletions are not replicated to the destination, which helps against malicious deletion.
- Google Cloud Storage Bucket Lock applies retention to existing and new objects; after locking, the policy cannot be reduced or removed and the bucket cannot be deleted until all objects have met retention. A bucket retention policy does not protect editable object metadata. Keep the content hash and provenance inside the immutable object body/manifest, not solely in mutable metadata.
- GitHub OIDC avoids long-lived AWS secrets but does not make a workflow trustworthy by itself. AWS explicitly recommends a restrictive token.actions.githubusercontent.com:sub condition; GitHub recommends environment protection rules for workflows using environments.

### Sources

- AWS S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html (version-specific WORM, default/per-object retention, compliance and governance modes).
- AWS S3 replication across accounts: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-walkthrough-2.html (cross-account policy and source deletion not replicated).
- AWS replication requirements: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html (versioning and Object Lock destination requirement).
- Google Cloud Storage Bucket Lock: https://docs.cloud.google.com/storage/docs/bucket-lock (irreversible retention lock, applies to current/future objects, editable metadata caveat, bucket deletion restriction).
- Azure immutable Blob storage: https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview (time-based WORM and legal hold).
- GitHub Actions OIDC for AWS: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws (short-lived credentials, trust conditions, environment subject format).
- AWS IAM GitHub OIDC guidance: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html (restrict repository/branch subject; environment protection rules).

**Status:** independent-backup and recovery design only. No second provider selected; no account, bucket, role, OIDC trust, credentials, workflow, replication rule, upload or restore test created. No prospective collection started. No scripts, datasets, CSVs or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — sealed-bundle signatures, manifest integrity and rollback resistance (proposal only)

### Threat model and limits

- A plain SHA-256 manifest detects accidental corruption only when the expected manifest/hash is held somewhere an attacker cannot replace. If an attacker can replace both bundle and checksum/manifest, the pair can be internally consistent but fraudulent.
- A digital signature authenticates the manifest against a trusted public key and detects changes after signing. It does not prove that the underlying Binance response was genuine, that the collector parsed it correctly, or that the signer approved truthful content.
- Object Lock protects retained object versions against deletion/overwrite within its documented scope. It does not by itself prove which version is authoritative, prevent creation of a newer version/delete marker, prove source truth, or stop a privileged actor from signing a false replacement manifest. Pin exact object version IDs in the signed manifest and use unique immutable keys.
- A compromised signing identity can issue a new valid signature. A signed hash chain can expose missing/reordered prior batches only if the verifier retains a trusted prior checkpoint; it does not stop a compromised signer from creating a competing fork. Independent checkpoint witnessing or an external transparency log can help detect forks/rollback, but requires monitoring and trust in the witness/log.

### Proposed sealed-bundle structure

1. Bundle contains raw capture payloads, parsed canonical rows, immutable observation/revision records, reconciliation outcomes, parser/schema versions and a deterministic inventory.
2. Inventory lists every file's relative path, byte length, SHA-256, logical object/candle identity, capture ID and source provenance. It also records archive format/version, batch sequence, UTC coverage interval, included/excluded/quarantined counts, source workflow run/commit and the preceding accepted manifest digest.
3. Canonicalize the manifest before hashing/signing. RFC 8785 JSON Canonicalization Scheme is a candidate because cryptographic signing requires invariant serialization; alternatively use a fixed binary/canonical format. Do not sign arbitrary pretty-printed JSON bytes or leave number/string normalization unspecified.
4. Compute SHA-256 over each exact bundle file; compute the manifest digest over the canonical manifest bytes; sign that digest. Store signature, algorithm, signer key ID/fingerprint, certificate or public-key reference, signing time evidence and verification instructions as a separate sidecar.
5. Store the bundle, canonical manifest, signature sidecar and verification public-key material in both providers and a separate offline recovery set. Pin exact S3 version IDs and B2 file IDs where available; the manifest must identify the exact immutable objects rather than only mutable object keys.
6. Keep a separate append-only batch index with monotonically increasing sequence and previous-manifest digest. Periodically export and independently retain the latest trusted checkpoint so that an attacker cannot silently roll back the archive to an older internally valid chain.

### Signing-key separation options

- **Preferred security property:** signing authority must be separate from the routine collector and archive-writer identity. The collector must not possess signing permission or private-key material. Signing happens only after an independent reconciliation/acceptance step.
- **Offline/hardware-backed signing key:** strongest separation from cloud workflow compromise when the operator can reliably perform and document the signing ceremony. The private key is not present in GitHub Actions or either storage provider. Public key and fingerprint are distributed to at least two offline recovery locations. Operational friction and key-loss risk are higher.
- **Dedicated AWS KMS asymmetric SIGN_VERIFY key:** viable if AWS is chosen for the second archive, but place the signer in a separately administered AWS account/role from the S3 writer. KMS private key material does not leave KMS unencrypted; public key can be downloaded for independent offline verification. The signer role should have only kms:Sign for the designated key, not key administration/deletion, bucket administration or IAM administration. The archive writer must not have kms:Sign. This still trusts AWS KMS and the signer account; a compromised authorized signer identity can request malicious signatures.
- **Sigstore/Cosign keyless signing:** useful for verifiable identity-bound signatures and transparency-log evidence, and bundles can be verified offline when the required trusted root is retained. However, a workflow using the same compromised GitHub identity/repository can potentially produce a new valid signature. It is therefore not an independent human approval mechanism by itself. A public transparency log also exposes signature metadata/digests and timing; assess privacy before use.
- Do not select an algorithm or provider-specific key configuration until the signature format, verification environment, retention horizon and recovery process are frozen. NIST FIPS 186-5 defines recognized digital-signature requirements; implementation must use a supported, maintained library/service and explicit algorithm/key identifiers.

### Timestamp, key rotation and rollback controls

- A local created_at field is not independent proof of time. For stronger evidence, attach a trusted timestamp token over the signed manifest digest (RFC 3161) or a transparency-log inclusion proof. Retain the token/proof and the trust roots needed to validate it offline.
- A transparency log provides a tamper-evident append-only record and inclusion/consistency proofs, but clients must persist and compare trusted checkpoints; it is not a substitute for an independent witness or private backup. Avoid publishing raw market data; only publish a manifest digest and minimal non-sensitive signing metadata if privacy review permits.
- Each signed manifest records sequence, previous_manifest_sha256, manifest_sha256, signer key ID, algorithm, signing time evidence and bundle coverage. Verification rejects gaps, duplicate sequence numbers, unexpected predecessor hashes, unrecognized keys and manifests older than the verifier's last trusted checkpoint.
- Key rotation creates a new key ID and a signed key-transition record. Retain all historical public keys, fingerprints, validity periods, transition records and compromise/revocation cutoffs with the offline recovery kit. Never replace the old public key in place.
- If a signing key is suspected compromised, freeze acceptance of new signatures under it, preserve logs, establish the last independently witnessed good checkpoint, and require a new key plus independent review. Signatures after the compromise window are suspect; an earlier timestamp is only as trustworthy as the TSA/transparency evidence and its own trust chain.
- For AWS KMS, deletion is irreversible after its 7–30 day waiting period; disablement is reversible. Protect key deletion permissions and alert on scheduling/deactivation. Keep the public key and algorithm metadata outside AWS so old signatures remain independently verifiable even if the KMS key becomes unavailable.

### Independent verification and recovery acceptance checklist

1. Retrieve the bundle from each provider independently, using read-only recovery credentials; do not trust the primary provider's inventory as the sole expected state.
2. Verify the signature against a previously pinned public key/fingerprint and allowed algorithm; validate signer identity, key validity/revocation state and timestamp/transparency evidence.
3. Recompute every file SHA-256 and byte length; compare with the signed canonical manifest, not provider ETags or metadata alone.
4. Verify exact provider object/version IDs, bundle sequence, previous-manifest digest, coverage interval, counts, schema/parser versions and revision chain.
5. Compare both provider copies; differences are quarantined and investigated, never automatically resolved by choosing the newest timestamp.
6. Verify the chain against the latest independently retained checkpoint and, where used, validate transparency-log inclusion and consistency proofs.
7. Restore into a clean offline location and rerun the verification using only the recovery kit; no live AWS/B2 account or network access should be required for signature and file-hash verification.
8. Record verification result, verifier software/version, trust-root/key fingerprints, checkpoint used, missing objects and discrepancies. A failed signature, chain gap or unexplained mismatch blocks research use.

### Research conclusion

The strongest practical design is not merely "hash then upload." It is **canonical manifest + SHA-256 inventory + detached digital signature + separately retained public key/trust material + sequence/previous-manifest chain + independently witnessed checkpoint + two provider copies + offline restore verification**. The signature key must be independent of the collector and archive writer. For the candidate B2/S3 architecture, an offline/hardware-backed signing key offers the clearest separation; a dedicated AWS KMS signing account is a more automatable alternative but adds AWS account trust. Sigstore is an optional transparency layer, not the core trust anchor.

This remains a proposal. It does not select an exact manifest schema, canonicalization implementation, signature algorithm, signer, timestamp authority, transparency service, key-custody method, checkpoint witness, rotation cadence or operational owner. No signing keys, cloud resources, code, workflows, manifests, bundles or data have been created.

### Sources

- RFC 8785 JSON Canonicalization Scheme: https://www.rfc-editor.org/rfc/rfc8785 (deterministic JSON representation for hashing/signing).
- NIST FIPS 186-5 Digital Signature Standard: https://csrc.nist.gov/pubs/fips/186-5/final (digital signatures detect unauthorized modification and authenticate signatory).
- AWS KMS Sign API: https://docs.aws.amazon.com/kms/latest/APIReference/API_Sign.html (asymmetric SIGN_VERIFY key, signer permission, algorithm identification).
- AWS KMS asymmetric keys: https://docs.aws.amazon.com/kms/latest/developerguide/symmetric-asymmetric.html (private key remains in KMS; public key can be downloaded; messages over 4 KB require external digest).
- AWS KMS Verify API: https://docs.aws.amazon.com/kms/latest/APIReference/API_Verify.html (verification and algorithm/key requirements).
- AWS KMS key deletion: https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html (7–30 day waiting period, irreversible deletion, disable/cancel options).
- Sigstore Cosign blob signing: https://docs.sigstore.dev/cosign/signing/signing_with_blobs/ (detached/bundled signatures, keyless and self-managed signing).
- Sigstore offline verification: https://github.com/sigstore/cosign (bundle and retained trusted root support offline verification).
- Sigstore Rekor security model: https://docs.sigstore.dev/about/security/ (append-only log, signed Merkle checkpoints, monitoring and short-window timestamp caveat).
- RFC 3161 Time-Stamp Protocol: https://www.rfc-editor.org/rfc/rfc3161 (trusted timestamp token demonstrates datum existed before a particular time).
- Amazon S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html (retention protects a specific version; new versions/delete markers can still be created).
- Amazon S3 upload checksums: https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity-upload.html (provider-side SHA-256 checksums available for upload/download integrity, not an independent signed manifest).

**Status:** signature and rollback-resistance design only. No schema, key, algorithm, signer, timestamp authority, transparency service, checkpoint witness or rotation policy approved. No account, bucket, workflow, signing operation, bundle, upload, restore test or data collection created. No scripts, datasets, CSVs or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — signing-key loss, compromise, rotation and long-term signature validation (proposal only)

### Core distinction: signing capability versus historical verification

- A signing private key creates new signatures; the corresponding public key verifies existing signatures. Losing or retiring the private key does not by itself invalidate a previously created signature if the public key, signature bytes, signed content, algorithm parameters and necessary trust evidence have been preserved.
- A public key alone proves only mathematical consistency with that key. It does not establish who controlled the private key, whether the key was authorized at signing time, or whether the private key had already been compromised.
- Do not destroy old public keys, certificates, key identifiers, algorithm parameters, signer authorization records or historical validation evidence when rotating signing authority.
- Private signing-key backup is a separate risk decision. Duplicating a signing private key increases compromise surface; losing it can stop future signing but need not prevent old signature verification. For this research archive, preserving the ability to verify old signatures is more important than preserving the ability to recreate signatures with a retired key.

### Loss, compromise and retirement cases

| Event | Required response | Treatment of historical signatures |
|---|---|---|
| Private key lost, no evidence of compromise | Stop signing with that key; preserve all public verification material; authorize a new key and record a transition. | Existing signatures remain mathematically verifiable; signer identity/time assurance depends on preserved certificates and evidence. |
| Private key suspected or confirmed compromised | Immediately suspend acceptance of new signatures from it; preserve audit logs, access records and the last independent checkpoint; establish a conservative compromise window; create a new key under separate control. | Signatures with reliable independent proof of existence before the compromise window may remain supportable. Signatures without trustworthy time evidence, or potentially created during/after compromise, are indeterminate and must be quarantined pending review. |
| Planned cryptoperiod end or algorithm deprecation | Introduce new key/algorithm before the old one becomes unacceptable; record signed key transition; continue retaining old verification material. | Revalidate and preserve existing evidence; add archival time evidence before old algorithms or timestamp chains become weak. |
| KMS account/service unavailable | Use retained public keys and offline verification kit for old signatures; suspend new signing until signer recovery or replacement. | Old offline verification remains possible if the complete signature and trust evidence were exported and retained. |
| Signing key deleted from KMS | Treat the private key as permanently unavailable; do not expect KMS recovery. | Public-key verification can remain possible if public key/certificate and algorithm metadata were exported before deletion. |

NIST SP 800-57 says compromised keys should be revoked as soon as feasible and that a compromised private key must not be used to create new cryptographic protection. It allows controlled verification of signatures made under a compromised key when the signature was protected before compromise or reliable timestamp evidence exists; this is not a blanket assurance that every old signature is valid. RFC 5280 explains certificate revocation and the importance of retaining signed revocation evidence and its timing.

### Long-term evidence package for every signed bundle

Preserve the following in the bundle or a separately signed validation-evidence package, under the same retention and independent-copy policy:

1. Exact signed manifest bytes and canonicalization format/version.
2. Signature bytes, signature container format, algorithm identifier/parameters and signing key ID.
3. Signer's public key and, if certificate-based, complete certificate chain, trust-anchor identity and certificate policy/identity claims.
4. Signer authorization evidence: which independent reviewer/process authorized the signing identity and what scope it was permitted to sign.
5. Trusted time evidence: RFC 3161 timestamp token and TSA certificate chain, or transparency-log signed entry/checkpoint and inclusion proof. A self-declared local created_at field is not trusted time evidence.
6. Certificate status evidence available at signing/validation time, such as signed CRLs or OCSP responses, including issuer, thisUpdate, nextUpdate, serial numbers and retrieval/source provenance.
7. Key lifecycle records: creation/activation, authorization, rotation, suspension, revocation, compromise discovery, retirement and destruction timestamps, plus reason and approving authority.
8. Independent checkpoint evidence: sequence number, previous-manifest digest, accepted manifest digest, witness identity/signature and checkpoint time.
9. Verification policy/version and the verifier implementation/version used, including supported algorithms and trust roots.
10. Any later archival timestamp or preservation evidence that protects the original signature, certificate/revocation material and prior timestamp evidence.

A certificate's claimed signing-time attribute or a local timestamp is not independent proof that the signature existed at that time. ETSI EN 319 102-1 treats a trusted time indication as evidence used in validation and distinguishes the earliest proven existence time from a claimed time. RFC 5280 CRLs carry signed revocation information, but status is time-sensitive; preserve the exact signed evidence used rather than assuming it can always be retrieved years later.

### Archival timestamp renewal

- ETSI long-term preservation guidance describes adding new time assertions before algorithms, keys or supporting certificates become weak or expire/revoke, and repeating the process using stronger algorithms or longer keys as needed.
- For this project, treat archival renewal as a preservation event over the complete evidence set: original bundle, manifest, signature, signer certificate chain, revocation evidence, previous timestamp tokens and transparency proofs.
- A renewal timestamp must cover the prior evidence package, not merely the original data file, otherwise later-added validation material could be substituted without being covered by the renewed proof.
- Preserve every prior timestamp and validation package; never replace the original signature or claim that a later timestamp proves the original signer personally signed at the later time.
- Set renewal triggers by cryptographic policy and algorithm-deprecation monitoring, not by an invented fixed number of years. The archive retention horizon and selected algorithms are not yet approved, so no calendar schedule can be set now.

### AWS KMS asymmetric-signing implications

- AWS KMS automatic/on-demand key-material rotation is not supported for asymmetric signing keys. AWS describes manual rotation as creating a new KMS key and updating key references.
- Therefore each signing generation should have a distinct immutable key ID/fingerprint. Sign new manifests with the new key; retain old public keys and their evidence for verification of old manifests. A signed key-transition statement should bind old key ID, new key ID, activation time, reason and approving authority.
- Do not schedule deletion of old KMS keys merely because a new key is active. Keep old KMS keys disabled or otherwise protected according to operational policy until no required KMS-side verification/audit operation depends on them; independently preserve public verification material so offline verification does not depend on KMS availability.
- AWS states KMS key deletion is irreversible after the waiting period. For asymmetric keys, downloaded public keys can continue to be used even after KMS deletion, but the deleted private key cannot sign. Key deletion is therefore not a key-rotation procedure and must never be part of routine rotation.
- A KMS asymmetric signing key should be separate from the S3 writer role and managed by a separately administered account. The signer identity must not be able to alter archive retention or object contents; the archive writer must not be able to sign.

### Proposed key lifecycle and incident procedure

1. **Provision:** generate a new signing key under separate administration; record key ID/fingerprint, algorithm/parameters, owner, permitted purpose, activation and policy version. Export public verification material immediately and test offline verification.
2. **Authorize:** record independent approval of the signer identity and exact permitted scope. A collector upload or repository commit alone must not authorize signing.
3. **Sign and preserve:** sign only after evidence-batch reconciliation; immediately attach trusted timestamp/transparency evidence and preserve certificate/revocation material.
4. **Checkpoint:** publish the signed manifest digest to a separately administered witness/checkpoint store; independently retain a copy outside both archive accounts.
5. **Monitor:** alert on signing events, key-policy changes, disablement/deletion scheduling, unusual signer requests and checkpoint gaps. Retain cloud audit logs outside the signer account.
6. **Rotate:** create a new key with a new key ID; test it; issue a signed transition record; start new signatures under it; retain the old public key and complete evidence package.
7. **Compromise:** suspend signer, preserve logs, revoke certificate/key authorization where applicable, identify earliest plausible compromise time, freeze affected bundles, compare independent checkpoints and require independent review before assigning historical validity.
8. **Preserve:** before algorithm deprecation or timestamp/certificate expiry, validate existing signatures and add a new archival time assertion covering all prior validation evidence.
9. **Recover:** restore public keys, certificates, revocation records, timestamp tokens, trust roots, transition records and checkpoints from the offline recovery kit; verify old signatures without live provider access.

### Recommended minimum policy for this project

- Prefer an offline/hardware-backed signing key for the initial design because the research collector and archive writer are not trusted to approve their own evidence. If operationally impractical, a separately administered KMS signer account is the alternative; do not place signer and uploader in the same GitHub Actions role.
- Treat private-key loss as a signing continuity incident, not automatic loss of historical verifiability.
- Treat suspected compromise as a validity incident: signatures without independent pre-compromise proof of existence are indeterminate, not automatically accepted.
- Preserve old public verification keys and full validation evidence for at least as long as the corresponding bundles must remain reproducible.
- Plan periodic archival timestamp renewal when the cryptographic policy requires it; do not choose a calendar interval before algorithms and retention horizon are frozen.
- Do not use KMS automatic rotation as if it rotated asymmetric signing keys. Use explicit new key IDs and signed transition records.
- This policy is proposed, not approved. No exact cryptoperiod, key algorithm, signer, timestamp service, renewal trigger, retention period or operational owner is selected.

### Sources

- NIST SP 800-57 Part 1 Rev. 5: https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final (key lifecycle, compromise, revocation, retention of public-key metadata and controlled verification where reliable time evidence exists).
- AWS KMS key rotation: https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html (asymmetric KMS keys require manual rotation using a new key).
- AWS KMS manual rotation: https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys-manually.html (new key ID and update references; retain old key as needed).
- AWS KMS deletion: https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html (irreversible deletion, asymmetric public-key caveat, disable instead of delete when uncertain).
- Sigstore bundle format: https://docs.sigstore.dev/about/bundle/ (verification material, transparency entry and RFC 3161 timestamp needed to validate short-lived certificate signatures after certificate expiry).
- Sigstore Cosign offline verification: https://github.com/sigstore/cosign (offline verification requires artifact, signature bundle and retained trusted root).
- RFC 5280: https://www.rfc-editor.org/rfc/rfc5280 (certificate revocation, CRLs, revocation dates and invalidity dates).
- ETSI EN 319 102-1 V1.3.1: https://www.etsi.org/deliver/etsi_en/319100_319199/31910201/01.03.01_60/en_31910201v010301p.pdf (trusted signature-existence time, validation material and long-term validation).
- ETSI TS 119 511 V1.2.1: https://www.etsi.org/deliver/etsi_ts/119500_119599/119511/01.02.01_60/ts_119511v010201p.pdf (long-term preservation evidence for signatures, timestamps, certification paths and revocation information).
- RFC 3161: https://www.rfc-editor.org/rfc/rfc3161 (Time-Stamp Protocol).

**Status:** key lifecycle and long-term validation proposal only. No key, algorithm, signer, timestamp service, cryptoperiod, renewal schedule, certificate authority, witness, account, bucket or workflow selected or created. No signing, uploads, restores, API collection, scripts, datasets, CSVs or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — archive verification automation and independent restore testing

**Decision status: RESEARCH DESIGN PROPOSAL ONLY — no implementation or provider selection approved.**

### Four distinct acceptance claims

Do not report an archive as simply “verified.” Report four independent results:

1. **Authenticity/authorization:** exact signed manifest bytes verify under an allow-listed key/algorithm, with signer authorization, key lifecycle, trusted-time evidence and independent checkpoint accepted. This does not prove source data truth or parser correctness.
2. **Completeness:** every expected object exists at the exact pinned provider version/file ID; sequence, predecessor, coverage, revision and inventory reconciliation have no unexplained gaps or duplicates.
3. **Integrity/semantic validity:** local SHA-256 and byte length match the signed manifest; schemas, record counts, identities, provenance and DATA-01 validation pass. A hash proves identity relative to the signed manifest, not market-data correctness.
4. **Recoverability:** a clean restore from the secondary provider succeeds using the offline recovery kit and secondary-provider read credentials, without primary-account credentials, original GitHub workflow/secrets, cached files or original collector environment.

Any failed mandatory claim blocks research use. Preserve separate results and failure reasons; no aggregate green result may hide a failed layer.

### Proposed deterministic verification sequence

1. Load offline trust kit, allow-listed algorithms, public-key fingerprints, signer authorization, key transitions, revocation/compromise records, timestamp/TSA or transparency evidence and latest independent checkpoint.
2. Verify the exact signed manifest bytes before parsing/reserializing. Validate canonicalization version and reject duplicate JSON keys, ambiguous/duplicate paths, invalid encodings and path traversal.
3. Verify sequence, predecessor digest, bundle identity, coverage, schema/parser version and checkpoint. Reject rollback, forks, missing sequence/predecessor links and unknown keys.
4. Reconcile the signed logical inventory separately against each provider's inventory. Record missing, extra, duplicate and mismatched objects.
5. Pin exact S3 object version IDs and B2 file IDs. Do not use a mutable “latest” object lookup when a version/file ID is recorded. Confirm object length and retention state; inventories are discovery aids and may lag.
6. Read back every expected object and compute local SHA-256 plus byte length. Provider checksums are additional transport/storage checks, not substitutes for the signed manifest digest.
7. For B2 large/multipart files, whole-file SHA-1 may be absent (“none”); full readback and local SHA-256 are mandatory. For S3, record checksum algorithm/type and do not assume multipart/composite checksum equals a locally computed full-object SHA-256.
8. Compare provider copies by logical identity and signed digest. Quarantine discrepancies; do not choose newest/current copy automatically.
9. Validate required bundle members, archive counts/bytes, record counts, schema, unique candle key (symbol|interval|openTime), UTC alignment, exact 4H close-time rule, append-only revisions, source/request provenance, response status, parser version and reconciliation/quarantine ledgers.
10. Re-run DATA-01 read-only checks on restored files: OHLC shape/finite-positive values, timestamp order/grid/duplicates, missing-slot boundaries, shortened/zero-duration handling, daily archive/checksum provenance and quarantine rules. Never repair, fill, normalize or overwrite restored source files.
11. Run semantic checks using separately pinned verifier/parser source revision, dependency lockfile, runtime and test vectors. A manifest's parser-version string alone is not proof that the executable matches.
12. Produce machine-readable and human-readable reports with verifier version, trust-root/key fingerprints, provider object IDs, request IDs, results, failures and warnings.

### Independent restore drill

- Select a completed sealed bundle; record sequence, manifest digest, coverage and expected inventory before restore.
- Start from a clean isolated environment with no cached data, primary credentials/network dependency or GitHub workflow secrets. Use only offline recovery material and narrowly scoped secondary-provider read credentials.
- Retrieve exact secondary object versions/file IDs, record identity/request IDs/timestamps, and restore into a new empty destination.
- Verify trust/signature/checkpoint/sequence first; then exact object inventory, hashes/lengths, archive structure and DATA-01 semantics.
- Rebuild deterministic inventory and reconcile all included/excluded/quarantined/revised rows.
- Verify historical signatures with offline public keys/trust material, not a live KMS call.
- Record measured recovery time, last complete sealed sequence/coverage, missing objects, interventions, credentials, software/runtime/network dependencies, bytes transferred, cost, warnings and failures.
- Preserve drill report and digest outside both archive providers. Failed mandatory check means not accepted for research use; preserve failure evidence and repeat only after documented corrective action.

The drill is not independent if it consults primary account for expected inventory, fetches trust roots only from primary, calls original GitHub workflow, uses cached source files or requires primary credentials. The expected manifest/checkpoint and trust kit must be independently retained offline.

### Disposable failure-injection cases

A pilot should test a known-good bundle plus disposable fixtures for: missing/truncated/altered object; wrong hash/length; duplicate or unexpected path; duplicate/skipped sequence or wrong predecessor; wrong S3 version/delete-marker resolution; missing/hidden B2 file ID; invalid/untrusted/revoked signature key; missing timestamp or stale checkpoint; malformed schema; duplicate candle identity; invalid close time; broken revision chain; count mismatch; interrupted download; expired read credential; unavailable provider; and insufficient restore capacity.

Failure injection must never mutate retained research archives, source CSVs, live credentials or collection workflows. The verifier must fail with explicit reason codes and must not silently repair or accept the fixture.

### Recovery metrics and cadence

Record:
- Recovery point: last complete independently checkpointed bundle and coverage end; gap from expected capture.
- Recovery time: start-to-verified-usable-restore, separating transfer, verification and manual intervention.
- Completeness: expected/retrieved object count and bytes, plus missing/extra/quarantined records.
- Integrity and semantic results: signature, manifest, version, hash, checkpoint, schema, identity, revision, provenance and DATA-01.
- Dependencies and cost: credentials, keys, trust roots, software, runtime, network, capacity, human approvals, egress, requests, storage, compute and operator time.

Do not set numeric RPO/RTO or fixed drill frequency before capture cadence, archive size, retention horizon, acceptable loss/delay and recovery environment are known. Proposed future triggers: initial pilot acceptance; material provider/format/key/verifier changes; and periodic drills at a risk-justified interval. Exact cadence and targets remain open.

### Provider-specific constraints

- S3 Inventory can aid object and Object Lock metadata discovery; exact version IDs and readback remain required. S3 supports checksums and Batch Operations at-rest checksum calculation. Object Lock is version-specific; new versions/delete markers can still exist. Encryption-key availability remains a separate dependency.
- B2 download-by-file-ID exposes file ID, content length, SHA-1 and retention headers. Ordinary-file SHA-1 is an additional check; large-file whole-object SHA-1 may be “none”, requiring local SHA-256.
- B2-to-S3 bundle copying is not assumed to be native replication. Provider object IDs, retention, inventory, checksums and access policies must be independently verified on each side.

### Conclusion and boundaries

Proposed acceptance chain: **signed expected inventory → independent provider inventory reconciliation → exact-version readback → local SHA-256/length verification → signature/checkpoint verification → semantic/DATA-01 validation → clean secondary-provider restore → independently retained drill report**.

This is a research design proposal only. No verifier, fixture, account, bucket, provider, credential, restore environment, RPO/RTO, cadence, retention period or owner is selected. No workflow, upload, restore, data collection, source-data, script, CSV or Pine code changed.

**Sources**
- AWS S3 object integrity: https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html
- AWS S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
- AWS S3 Object Lock considerations / Inventory / encryption: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-managing.html
- AWS S3 Batch Operations checksum: https://docs.aws.amazon.com/AmazonS3/latest/userguide/batch-ops-compute-checksums.html
- Backblaze B2 download by file ID: https://www.backblaze.com/apidocs/b2-download-file-by-id
- Backblaze B2 large-file checksum behavior: https://help.backblaze.com/hc/en-us/articles/225719728-Why-Are-My-Files-Missing-a-SHA-1
- NIST contingency planning: https://csrc.nist.gov/Topics/Security-and-Privacy/security-programs-and-operations/contingency-planning

**Project state:** PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%. No implementation, restore, cloud resource or data change authorized or performed.


## 2026-12-29 — verifier toolchain provenance and trust bootstrap

**Decision status: RESEARCH DESIGN PROPOSAL ONLY — no verifier/toolchain selection approved.**\n\n### Why the verifier is part of the recovery trust boundary

A correct archive can be falsely accepted or rejected if the verifier executable, parser, runtime, dependencies, trust roots or test data have been replaced. Therefore the restore package must establish not only what is being verified, but why the verifier used for that decision is itself trustworthy and reproducible.

### Proposed recovery-kit contents

- Verifier source repository identity and exact immutable commit/release identifier.
- Source-tree digest and signed release/tag evidence, with signing key identity and trust material.
- Dependency lockfile with exact versions and package hashes; no unpinned “latest” dependencies.
- Runtime/compiler/interpreter version, operating-system compatibility notes and required system libraries.
- Build instructions, build environment identity, build provenance and produced binary digest where a binary is distributed.
- Known-answer test vectors covering valid/invalid signatures, canonicalization, hash mismatch, chain rollback, missing objects, malformed candle data and DATA-01 edge cases.
- A separately retained known-good verifier copy or independently reproducible build path, so recovery does not require the original repository host or package registry.
- A documented trust-bootstrap procedure explaining how the reviewer validates the verifier before using it to validate the archive.

### Provenance options and limitations

- **SLSA provenance** is a candidate format for recording source revision, builder identity, build process and resolved dependencies for a verifier artifact. A provenance statement must be checked against independently pinned expectations for the source and builder. Provenance existing by itself, particularly at a low assurance level, is not proof of a trustworthy build.
- **in-toto** is a candidate for describing an authorized sequence of verifier release steps, approved functionary keys, materials and products. Its signed layout and link metadata can help show that expected steps occurred and artifacts were not substituted in transit. Its assurance still depends on secure layout/key bootstrap, functionary separation and correct artifact rules.
- Neither SLSA nor in-toto replaces offline signature verification, SHA-256 readback, independent checkpoint validation, provider-version pinning, semantic checks or DATA-01.
- Avoid circular trust: the verifier must not be the sole authority that validates its own signature, provenance or trust roots. The expected verifier digest/source commit and the key that authorizes it must be retained independently from the verifier package itself.

### Proposed bootstrap and test sequence

1. Begin with the independently preserved recovery kit and trust anchor, not a verifier downloaded from the archive provider being tested.
2. Verify the verifier source/release identity and its signing/provenance evidence against independently pinned keys and expected repository commit.
3. Rebuild from source in a clean environment where practical, or verify a distributed binary against its signed digest and provenance. Record whether the build is reproducible; do not claim reproducibility unless independent rebuilds actually match.
4. Install dependencies only from the pinned lockfile and verify package hashes. If dependencies cannot be obtained or verified offline, record that as an explicit recovery dependency and failure mode rather than silently fetching unpinned packages.
5. Run known-answer tests before processing archive data. The test suite must demonstrate both acceptance of known-good fixtures and rejection of deliberately invalid fixtures.
6. Record verifier source commit, binary digest, builder/provenance identity, dependency set, runtime, test results and operator/environment identity in the restore report.
7. Only then run the archive verification sequence described in the preceding section.

### Scope and decision status

This is a proposal, not a selection of SLSA, in-toto, a build platform, package registry, language, runtime, signing key, verifier binary format or reproducible-build target. The verifier has not been implemented, built, installed or run. No workflow, dependency, repository source, archive, CSV, market data or Pine code has changed.

### Sources

- NIST SP 800-218 SSDF: https://csrc.nist.gov/Pubs/sp/800/218/Final (secure software development practices and protection of software components from tampering).
- SLSA Build Provenance: https://github.com/slsa-framework/slsa/blob/main/spec/build-provenance.md (source, builder, build process, resolved dependencies and artifact subjects).
- SLSA tracks: https://slsa.dev/spec/v1.2/tracks (different assurance levels and threat protections; provenance must be evaluated against expected trust).
- in-toto getting started: https://in-toto.io/docs/getting-started/ (authorized supply-chain layout, functionaries and signed link metadata).
- in-toto verification: https://in-toto.readthedocs.io/en/stable/command-line-tools/in-toto-verify.html (layout, link signatures, authorized functionaries and material/product rules).

**Status:** verifier provenance and bootstrap design proposal only. No verifier, build, dependencies, keys, workflow or archive operation created. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — archive acceptance matrix and restore-drill report specification

**Decision status: RESEARCH DESIGN PROPOSAL ONLY — no acceptance policy, test cadence or provider configuration approved.**

### Status vocabulary

Each check and each layer uses exactly one status:
- **PASS:** the test completed, every required assertion passed, and evidence is retained.
- **FAIL:** a completed test contradicted a required assertion or found corruption, absence, unauthorized evidence or a dependency/independence violation.
- **INCOMPLETE:** execution began but could not establish the assertion because evidence, access, capacity, time or a dependency was unavailable.
- **NOT TESTED:** no execution was attempted. Never treat as PASS.

A layer is PASS only if every mandatory child check is PASS. Any mandatory FAIL makes the layer FAIL. With no FAIL, any mandatory INCOMPLETE or NOT TESTED means the layer is not PASS; use INCOMPLETE if an attempted check was blocked, otherwise NOT TESTED. Optional/advisory checks are reported separately.

### Acceptance matrix

| ID | Layer / control | Required evidence | PASS | FAIL | INCOMPLETE / NOT TESTED |
|---|---|---|---|---|---|
| T-01 | Trust bootstrap | Offline trust-kit inventory, fingerprints, authorization and verifier identity | Expected trust materials present and independently authenticated | Missing/untrusted anchor or verifier mismatch | Material unavailable / no test |
| T-02 | Signature | Exact signed manifest bytes, key ID and approved algorithm | Cryptographic verification succeeds under authorized key | Invalid signature, unknown key or disallowed algorithm | Verification blocked / not attempted |
| T-03 | Signer/time validity | Authorization, lifecycle, revocation/compromise and trusted-time evidence | Supports signer authority and validity at evidenced time | Unauthorized signer, invalid key or compromised window | Evidence unavailable / not tested |
| T-04 | Manifest/canonicalization | Encoding, canonicalization, duplicate keys/paths, lengths and digest | Unambiguous manifest; digest matches signed bytes | Ambiguity, unsupported format, duplicate/path traversal or mismatch | Parser/dependency unavailable / not tested |
| T-05 | Chain/checkpoint | Sequence, predecessor digest, external witness and anti-rollback state | Links/checkpoint reconcile without fork or rollback | Fork, rollback, wrong predecessor or unexplained gap | Witness unavailable / not tested |
| C-01 | Expected inventory | Signed expected inventory and required-member policy | Deterministic, unique, schema-complete inventory | Duplicate/ambiguous entries or omitted required member | Manifest incomplete / not tested |
| C-02 | Provider inventory | Provider listing reconciliation and snapshot time | All differences explained; exact IDs pinned | Unexplained missing/extra/duplicate/conflicting object | Listing/metadata unavailable; consistency unresolved / not tested |
| C-03 | Exact object identity | S3 version IDs, B2 file IDs, retention/version action | Every expected object resolves to exact version | Wrong ID, hide/delete marker, expired/missing version or wrong retention | Metadata inaccessible / not tested |
| C-04 | Readback/hash | Download each object; local SHA-256 and byte length | Every object readable; hash/length match | Missing/truncated/altered object or mismatch | Transfer/access/capacity blocks completion |
| C-05 | Cross-copy agreement | Primary/secondary logical identities and signed digests | Copies agree for every required object | Conflicting bytes or unresolvable identity | One copy unavailable / not tested |
| S-01 | Bundle structure | Required raw, parsed, manifest, signature, provenance, checkpoint, revision and quarantine members | All required members/counts reconcile | Required evidence absent or malformed | Parser/format unavailable / not tested |
| S-02 | Schema and identities | Schema, symbol/interval, UTC grid, unique candle keys and order | All admitted records satisfy declared constraints | Duplicate/conflicting keys, malformed schema or unexplained order | Parser/test vectors unavailable / not tested |
| S-03 | DATA-01 | Exact duration, OHLC, missing slots, shortened/zero duration, provenance/quarantine | Restored classifications/counts match frozen DATA-01 | Unexplained mismatch or invalid row admitted | Reference/provenance unavailable / not tested |
| S-04 | Revision/reconciliation | Raw-to-parsed counts, append-only revisions, exclusions and quarantine | Every difference has traceable reason/source row | Missing revision, unexplained count or silent repair | Evidence missing / not tested |
| R-01 | Independence | No primary credentials/account/network, GitHub workflow/secrets or cached data | Only offline kit and secondary read access used | Prohibited dependency used | Independence cannot be established / not tested |
| R-02 | Clean restore | Exact objects restored into empty isolated destination | All expected files restored and inventory rebuilt | Restore fails or inventory differs | Interrupted/blocked / not tested |
| R-03 | Offline verification | Historical signatures verified without live signer/KMS/primary | All historical signatures verify from retained material | Verification fails or depends on unavailable live key service | Offline material unavailable / not tested |
| R-04 | Usability | Open/parse with pinned dependencies; run read-only checks | Data/evidence usable without original environment | Cannot interpret/validate restored archive | Dependency unavailable / not tested |
| R-05 | Drill evidence | Report, timings, gaps, dependencies, cost, corrective action and review | Evidence complete and independently retained | Required evidence omitted or report unverifiable | Report incomplete / not tested |

T rows are authenticity/authorization; C rows completeness; S rows integrity/semantic validity; R rows recoverability. No layer compensates for another. Overall acceptance is PASS only when all four layers are PASS for the tested bundle and checkpoint chain.

### Provider inventory caveat

- S3 Inventory is an eventually consistent snapshot and may omit recent additions/deletions. Use it for discovery, then query exact version metadata (for example, HeadObject with version ID) and download the pinned version before asserting existence/retention. Inventory alone cannot pass C-03 or C-04.
- B2 download-by-name resolves the latest version; a hide marker can make name-based retrieval fail while older versions remain. Use list-versions and exact file ID. Older versions can be permanently deleted and lifecycle rules can hide/delete them; verify the pinned ID and retention rather than assuming version history guarantees permanence.
- Record inventory query time, request/response IDs, pagination completion and snapshot limitations.

### Restore-drill report fields

1. Report identity: drill ID, report schema version, UTC start/end, operator/reviewer, environment, report digest and independent retention reference.
2. Scope: bundle ID, sequence, manifest/predecessor digest, checkpoint, coverage, expected object count/bytes, symbols/intervals, source run/commit and parser/schema versions.
3. Independence declaration: primary account/network unavailable by design; primary credentials absent; GitHub workflow/secrets absent; no cached data; recovery-kit digest; secondary provider and read-only principal. Exceptions are failures or unresolved limitations.
4. Toolchain trust: verifier source commit, release/binary digest, provenance, lockfile digest, runtime, trust-root/key fingerprints and known-answer tests.
5. Per-check results: ID, status, timestamps, expected/observed values, evidence reference, error code, notes and mandatory flag.
6. Inventory/retrieval: provider, object path, exact S3 version ID/B2 file ID, size, retention metadata, request ID, retrieval result, SHA-256 and provider checksum.
7. Semantic reconciliation: raw/parsed counts, candle-key count, duplicates, revisions, exclusions/quarantine, missing slots, shortened/zero-duration counts and DATA-01 result.
8. Recovery measurements: last fully recovered sealed sequence/coverage (RPO observation), elapsed restore time (RTO observation), transfer/verification/manual time, bytes, cost and interventions. These are observations, not target compliance absent approved targets.
9. Findings: failed/incomplete/not-tested checks, limitations, root-cause status and research-use block.
10. Corrective actions: unique ID, failure reference, owner/due date if assigned, corrective change, independent retest evidence and closure approval. A code/config change alone does not close an action.
11. Conclusion: four layer statuses, overall status, accepted/rejected bundle, reviewer and evidence location.

### Failure and retest policy

- Preserve the first failed/incomplete report immutably; do not overwrite it with a later pass.
- Corrections create a new bundle/revision and signed manifest/checkpoint; never rewrite bytes represented by an earlier accepted manifest.
- Retest affected checks and downstream dependencies; rerun full acceptance if manifest, trust chain, inventory or restored content changes.
- Any unexplained difference blocks acceptance. Do not downgrade mandatory checks to advisory to obtain PASS.
- A reviewer must be able to reproduce outcomes from retained evidence without relying only on operator narrative.

### Exercise governance

NIST contingency planning guidance supports testing/exercising recovery procedures, reviewing results and initiating corrective actions; exercise depth can range from walkthroughs to simulations and full recovery. This is a design principle, not a claim of a regulatory obligation for this project or a prescribed fixed interval. Choose depth/frequency only after retention horizon, capture cadence, RPO/RTO and acceptable risk are known. Candidate triggers: initial pilot; material provider/key/format/verifier changes; and periodic risk-based testing. No interval selected.

### Sources

- NIST SP 800-53 Rev. 5 CP-4 and CP-9: https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final
- NIST SP 800-34 Rev. 1: https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final
- NIST SP 800-84: https://csrc.nist.gov/pubs/sp/800/84/final
- AWS S3 Inventory consistency: https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-inventory.html
- Backblaze B2 file versions: https://www.backblaze.com/docs/cloud-storage-file-versions
- Backblaze B2 lifecycle rules: https://www.backblaze.com/docs/cloud-storage-lifecycle-rules

**Status:** acceptance matrix and report schema are proposals only. No PASS is asserted because no drill has been performed. No cadence, RPO/RTO, verifier, provider, account, bucket, credentials or owner selected. No archive, restore, workflow, data, script, CSV or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — independent evidence custody for restore attestations

**Decision status: RESEARCH DESIGN PROPOSAL ONLY — no witness, notary, transparency log, reviewer, signing identity or retention location selected. No restore drill has been performed.**

### The claims must remain separate

A restore report is not a single proof. Its evidence should distinguish:

1. **Existence by a time:** an RFC 3161 timestamp token or transparency-log inclusion record can support that exact report digest existed no later than the evidenced time. It does not prove the restore happened or that the report is true.
2. **Integrity and origin:** a report signature binds the report bytes to a signing key. It establishes cryptographic origin under the key, not the truth of its claims or the human identity/authority unless that identity and authorization are independently established.
3. **Review and approval:** a separately signed reviewer statement records that an identified reviewer examined specified evidence and accepted/rejected specified assertions. It is evidence of review, not automatic proof that the reviewer personally observed execution.
4. **Execution:** machine-generated evidence records which exact bundle/version IDs were fetched, from which provider, by which verifier build, in which environment, with what inputs, outputs, timestamps, errors and measurements. Operator-generated logs alone remain forgeable by a dishonest or compromised operator.
5. **Independent reproduction or observation:** a second operator in a separate trust domain repeats the clean restore, or an independent witness directly observes the critical steps and validates the evidence. This gives stronger assurance than a report signed only by the operator, but still depends on the witness's competence, independence and scope.

No one mechanism establishes all five claims.

### Independent witness models

| Model | What it adds | Main limitation |
|---|---|---|
| Second operator / reviewer in a separate administrative domain | Independently retrieves exact object versions, runs the verifier and signs a review statement | Independence is weak if the same person, credentials, network, device, source control or administrator controls both sides |
| Independent timestamp authority (RFC 3161) | Third-party proof that a report digest existed by a time | Does not attest to execution, truth, completeness or reviewer competence |
| Transparency log plus independent witnesses | Publicly/verifiably records a digest and supports inclusion/consistency checking and detection of log rollback or split views | A log's own signed checkpoint is not enough; clients must retain checkpoints and independent witnesses must compare consistency. Logging a false report only preserves the false report |
| Independent auditor / specialist recovery provider | Can observe or perform a second restore and issue a scoped attestation | Cost, access/privacy, conflicts, scope limits and auditor independence require review; no provider is selected |
| Dual-control approval | Separates execution from acceptance and makes unilateral fabrication harder | Two colluding people or shared compromised administration can still defeat it; two signatures do not prove actual execution |

**Research direction:** the strongest proportionate design is a separate second operator who performs a clean restore using only the offline recovery kit and secondary archive access, signs a scoped review statement, and submits the report digest to a timestamp authority and/or independently witnessed append-only log. The primary operator's report remains evidence, not the sole acceptance authority. A third-party auditor is an optional higher-assurance path, not a prerequisite selected here.

### Proposed evidence-custody flow

1. The restore operator creates a machine-readable report containing a unique drill ID; exact bundle, manifest, predecessor and checkpoint digests; exact provider object version IDs/file IDs; retrieval request IDs; expected and observed lengths/hashes; verifier source/build digest; runtime and dependency identities; known-answer test results; start/end times; environment/independence declaration; per-check PASS/FAIL/INCOMPLETE/NOT TESTED; output digests; errors; and recovery measurements.
2. The operator signs the exact canonical report bytes using an identity distinct from the archive-manifest signer and collector/uploader identity. The report signature must identify the key and signing policy; it must not be treated as an independent review.
3. The report digest is submitted to a separate timestamp authority and/or transparency log. Preserve the signed timestamp token or log entry, inclusion proof, signed checkpoint and consistency proof. Do not place raw market data, credentials, private keys or sensitive environment details in a public log; log only the minimum digest/metadata required.
4. A witness independent of the log operator retains its own checkpoint and periodically verifies consistency. Prefer more than one independently operated witness; a single log plus a single colluding witness can still present a split view. Checkpoints must be distributed/stored outside the log's own account.
5. A second operator, with separate credentials/device/account and no primary archive credentials, GitHub workflow secrets, cached archive or primary network access, repeats the critical retrieval and verification steps. The reviewer signs a separate statement binding the exact report digest, manifest/checkpoint, checks reviewed, steps personally repeated or observed, exceptions, decision and review time.
6. Store report, operator signature, timestamp/log proofs, reviewer statement, witness checkpoint, exact object references and verifier evidence in a separate append-only/WORM custody location and in an offline recovery kit. Pin object version IDs and verify the stored bytes on retrieval.
7. Future reviewers verify both signatures and authorizations, timestamp evidence, log inclusion and consistency against independently retained checkpoints, exact object IDs/hashes, verifier identity, execution evidence and reviewer scope. They must be able to reject the report if any link is absent.

### Threat model and residual risk

| Threat | Required detection / control | Residual limitation |
|---|---|---|
| Operator fabricates a successful report without running restore | Second operator independently retrieves and restores exact versions; compare provider request IDs, output hashes and execution evidence | Fabricated telemetry may still be possible if all evidence originates from the same compromised host |
| Operator and reviewer collude | Separate organizational/admin domain; random or independently scheduled witness drill; third-party audit for higher assurance | No technical scheme eliminates collusion among all trusted parties |
| Provider inventory omits or misstates objects | Compare signed expected inventory to provider listing, exact version metadata and actual downloaded bytes; verify both copies independently | Provider control plane can still deny service or provide misleading metadata; byte-level checks and independent copy reduce but do not remove this trust |
| Primary and secondary accounts are jointly compromised | Separate account ownership/admin identities, MFA, independent recovery contacts and offline evidence/checkpoints | Common identity provider, email, endpoint or organization-wide administrator can create hidden common-mode failure |
| Report signing key compromised | Separate report key, authorization records, key lifecycle/revocation evidence and independent timestamp/checkpoint | A compromised authorized key can sign false statements; timestamp proves existence, not truth |
| Transparency log rolls back or forks | Persist checkpoints outside log; independently operated witnesses verify consistency; compare checkpoint views | One witness can collude or receive a targeted split view; multiple independent witnesses reduce but do not eliminate risk |
| Report copied to WORM after the fact | Timestamp/log evidence records when the digest entered custody; report must bind to drill artifacts and exact version IDs | A timestamp cannot prove when the underlying restore occurred |
| Reviewer signs without observing/repeating | Reviewer statement explicitly distinguishes reviewed documents, witnessed steps and personally repeated steps; independent second restore for stronger claim | A signature alone cannot establish the scope actually performed |
| Verifier itself is compromised | Previously documented independent verifier bootstrap, known-answer tests, pinned build/provenance and separate clean environment | Build provenance and signatures do not prove absence of malicious code; independent rebuild/review remains useful |

### Attestation vocabulary

Use precise statements in reports:
- **Timestamped:** report digest existed by the trusted time.
- **Operator-signed:** report bytes were signed by the identified operator key.
- **Reviewer-approved:** identified reviewer approved the stated scope after examining the cited evidence.
- **Independently witnessed:** named witness directly observed the explicitly listed steps.
- **Independently reproduced:** second operator repeated the specified clean restore and checks from retained inputs.
- **Fully accepted:** all mandatory T/C/S/R checks passed and the required independent reproduction/review evidence passed.

Do not use “independently verified” without naming the independent party, trust domain, exact actions and evidence. Do not call a timestamp, signature or transparency-log entry a proof that a restore succeeded.

### Design cautions

- A transparency log is a witness to recorded digests, not a repository for the archive itself. Its append-only property is detected through consistency proofs and retained checkpoints; independent witnesses are needed to reduce split-view risk.
- RFC 3161 timestamping supports proof of existence before a time. It does not establish the truth of report contents or the time at which a physical restore step occurred.
- A signed DSSE/in-toto-style attestation is a useful envelope for binding a typed statement to a subject digest, but the verifier must authenticate the signer and validate the predicate's meaning and scope. The format itself does not make the statement true.
- Independent evidence must be privacy-minimized. Publicly logging raw candle data, account identifiers, hostnames, internal URLs, access tokens or detailed operational metadata is unnecessary and may be harmful.
- The witness, report signer, archive-manifest signer, collector/uploader, provider administrator and reviewer should be distinct roles where practical. Exact staffing and separation remain open.
- The project is not asserting compliance with a regulatory or certification regime; NIST CP-4 is used only as a research reference for testing, review and corrective action.

### Sources

- RFC 3161, Time-Stamp Protocol: https://datatracker.ietf.org/doc/rfc3161/ (timestamp token supports proof that a datum existed before a specified time).
- Sigstore Rekor overview: https://docs.sigstore.dev/logging/overview/ (inclusion proofs, integrity verification and monitoring).
- Sigstore security model: https://docs.sigstore.dev/about/security/ (log monitoring and limits of timestamp/log trust).
- Sigstore Rekor specification: https://github.com/sigstore/architecture-docs/blob/main/rekor-spec.md (Merkle inclusion/consistency, independent witnesses, split-view threat and privacy).
- RFC 9162, Certificate Transparency v2: https://www.rfc-editor.org/rfc/rfc9162.html (independent clients comparing signed tree heads/gossip to detect inconsistent views; experimental protocol).
- in-toto DSSE envelope: https://github.com/in-toto/attestation/blob/main/spec/v1/envelope.md (signed envelope and authenticated payload requirements).
- NIST SP 800-53 Rev. 5 CP-4: https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final (test contingency plan, review results and initiate corrective action; project use is advisory, not a compliance claim).

**Status:** evidence-custody architecture is a research proposal only. No reviewer, witness, timestamp authority, transparency log, notary/auditor, report signer, account, key, retention location, test cadence or service selected. No drill, archive, restore, workflow, data, script, CSV or Pine code changed. PRs remain open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — adversarial restore-drill scenario design

**Decision status: RESEARCH DESIGN PROPOSAL ONLY — no drill, attack simulation, fixture, verifier, archive mutation or workflow change authorized or performed.** All proposed negative tests must use synthetic fixtures or disposable copies. Never inject faults into the retained archive, live credentials, production accounts or protected workflow.

### Two outcomes must not be conflated

Each scenario records two separate results:

- **Control-test result:** PASS means the verifier/recovery process correctly detected and handled the deliberately injected condition; FAIL means it accepted a prohibited condition, missed a required detection or violated the exercise safety boundary; INCOMPLETE means evidence or execution was insufficient; NOT TESTED means no attempt.
- **Archive acceptance result:** independently remains PASS/FAIL/INCOMPLETE/NOT TESTED under the existing T/C/S/R matrix. A negative fixture being correctly rejected is a successful control test, not a successful archive acceptance. The real archive remains unaccepted until all mandatory positive acceptance checks pass.

For every scenario preserve the fixture definition and digest, expected result, actual result, verifier build, exact inputs, output/evidence digest, operator, reviewer, UTC times, safety boundary and corrective action. The fixture must be clearly marked non-production and must never be eligible for ingestion as research market data.

### Adversarial scenario matrix

| ID | Threat / safe injection | Expected detection and required response | Control-test PASS condition | Real archive disposition if observed |
|---|---|---|---|---|
| ADV-01 | **Operator fabricates a successful report.** Use a synthetic report claiming success while omitting retrieval evidence or referencing nonexistent object IDs. | Require exact version/file IDs, retrieval request evidence, output hashes and second-operator reproduction. Reject unsupported claims. | Report cannot receive accepted status without required evidence; independent operator identifies the omission. | INCOMPLETE if evidence absent; FAIL if report falsely claims verified checks or bypasses required gates. |
| ADV-02 | **Object deletion, omission or wrong version.** In a disposable provider fixture, omit a required object, substitute a prior version, or return a hide/delete marker. | Reconcile signed expected inventory, provider listings, exact version IDs and actual readback. | Missing/wrong version is detected; no silent fallback to latest-by-name or another version. | FAIL for a confirmed missing/wrong required object; INCOMPLETE if provider evidence is unavailable. |
| ADV-03 | **Byte corruption or truncation.** Alter a fixture byte, truncate it, or change length while retaining the original manifest. | Local SHA-256 and byte-length check must fail; provider composite checksum must not be mistaken for the expected whole-object digest. | Every altered/truncated fixture is rejected and the mismatch is attributable to the exact object. | FAIL for any required object mismatch. |
| ADV-04 | **Manifest/signature substitution.** Change a path, digest, size, canonicalization field or signed bytes; use an unknown key or disallowed algorithm. | Verify exact signed bytes, canonicalization, signer authorization, algorithm policy, duplicate/path rules and object binding. | Each malformed or unauthorized fixture is rejected; no parser ambiguity or permissive fallback. | FAIL for invalid signature, ambiguous manifest or unauthorized signer; INCOMPLETE if trust evidence cannot be obtained. |
| ADV-05 | **Rollback or fork.** Present an older validly signed manifest/checkpoint, skip a sequence, alter predecessor digest, or provide two inconsistent log views. | Compare sequence/predecessor chain against independently retained checkpoints and witness views; stop acceptance on unexplained rollback/fork. | Old/forked chain is detected; no latest-only check or single-log assertion overrides retained checkpoint. | FAIL for confirmed rollback/fork; INCOMPLETE if independent checkpoint/witness is unavailable. |
| ADV-06 | **Signer/report-key compromise.** Use a synthetic unauthorized or revoked key, or a signature timestamped inside a declared compromise window. | Apply authorization, lifecycle, revocation and trusted-time evidence; quarantine signatures whose validity cannot be established. | Unauthorized/revoked fixture is rejected; uncertain compromise-window evidence is not silently accepted. | FAIL if unauthorized signature is accepted; INCOMPLETE/quarantine where historical validity cannot be established. |
| ADV-07 | **Primary and secondary trust-domain compromise.** Tabletop scenario where common identity provider, organization admin, endpoint or recovery email controls both accounts. | Map common-mode dependencies; require independent offline trust material and an alternate recovery route. Do not claim independence merely because account IDs differ. | Exercise identifies shared control-plane dependencies and refuses R-01 PASS until independence is evidenced. | FAIL if a prohibited primary dependency is used; INCOMPLETE if independence cannot be demonstrated. |
| ADV-08 | **Verifier compromise or substitution.** Use a synthetic verifier with altered digest, wrong dependency lockfile, failed known-answer test or mismatched provenance. | Bootstrap verifier from independently pinned recovery kit; verify source/build identity and run known-answer tests before archive processing. | Altered verifier or failed test vector is rejected before archive verdict is issued. | FAIL if untrusted verifier was used to assert acceptance; INCOMPLETE if trusted verifier cannot be recovered. |
| ADV-09 | **Transparency-log split view or missing checkpoint.** Present inconsistent synthetic signed tree heads/checkpoints to two witness clients, or omit a required consistency proof. | Compare independent witness checkpoints and consistency proofs; preserve both views and halt report acceptance on unexplained divergence. | Split view or missing proof is detected; no single log's self-assertion is accepted as independent confirmation. | INCOMPLETE pending independent witness evidence; FAIL if known fork is ignored or falsely reported as consistent. |
| ADV-10 | **Timestamp or report-custody backdating.** Attach a later timestamp token to an earlier claimed drill time, or copy a report into WORM after the claimed execution. | Distinguish claimed execution time, trusted timestamp time and custody time; require contemporaneous execution evidence and independent reproduction. | Report does not claim timestamp proves execution time; mismatch is explicitly recorded. | INCOMPLETE if execution time cannot be supported; FAIL if a false execution-time claim is accepted. |
| ADV-11 | **Reviewer collusion or scope inflation.** Synthetic reviewer statement says “independently reproduced” when the reviewer only read the report. | Require reviewer statement to enumerate exact actions: document review, direct observation or independent repetition; bind it to report/manifest/checkpoint digests. | Scope mismatch is detected and the stronger attestation label is refused. | INCOMPLETE if required independent reproduction is absent; FAIL if false reviewer scope is accepted. |
| ADV-12 | **Semantic/data-integrity corruption.** Synthetic candle fixture contains duplicate keys, shortened duration, invalid OHLC, missing interval, silent revision or a quarantined row marked eligible. | Run schema, key uniqueness, UTC-grid, exact-duration, segment-boundary, raw-to-parsed and DATA-01 checks. | Each planted defect is classified exactly as specified; no invalid row enters the accepted research segment. | FAIL for invalid row admitted or unexplained reconciliation; INCOMPLETE if source/provenance reference is missing. |
| ADV-13 | **Incomplete recovery kit / unavailable dependencies.** Withhold one public key, timestamp proof, verifier dependency, schema or required parser reference from a disposable kit. | Recovery must identify the missing dependency and stop the affected verification step; no live service fallback unless explicitly permitted by the protocol. | Missing dependency is reported as INCOMPLETE, never converted to PASS or silently downloaded from an untrusted source. | INCOMPLETE; no overall acceptance. |
| ADV-14 | **Unsafe recovery environment / cached-data contamination.** Start a disposable test with a deliberately planted cached file or primary credential marker. | Independence check detects the prohibited material; isolate and discard the test environment, then repeat from a clean image. | Test refuses R-01/R-02 PASS and records environment contamination. | FAIL if prohibited primary credentials/cached data were used; otherwise INCOMPLETE until clean retest. |
| ADV-15 | **Evidence/report deletion or alteration after review.** Alter a report copy, remove a signature/proof, or provide a different version at the custody location. | Recompute report digest, verify signatures/timestamp/log inclusion and compare pinned custody object IDs/checkpoints. | Altered or substituted evidence is rejected; original evidence remains independently retrievable. | FAIL if required retained evidence is altered/lost; INCOMPLETE if custody location is inaccessible. |
| ADV-16 | **Provider outage or denial of access.** Simulate unavailable primary provider/API in a tabletop or controlled mock endpoint; do not disrupt real accounts. | Recovery proceeds only from the approved independent copy and offline kit; record transfer, verification and manual intervention. | Independent copy is usable without primary provider credentials; if not, the control test exposes the dependency. | INCOMPLETE if secondary recovery cannot complete; FAIL if claimed independence depends on primary service. |

### Severity and status rules

- **Critical acceptance blockers:** accepted invalid signature/manifest, accepted altered bytes, missing required object, rollback/fork ignored, untrusted verifier used, invalid candle admitted, or prohibited primary credentials/cache used. These are FAIL, not warnings.
- **Evidence gaps:** unavailable witness, timestamp, provider metadata, key lifecycle record or recovery dependency that prevents a claim from being established is INCOMPLETE unless the evidence proves a control was violated.
- **Negative fixture correctly rejected:** control-test PASS; fixture/archive acceptance FAIL by design and clearly labelled synthetic.
- **No attempt:** NOT TESTED. Absence of a test is never evidence of success.
- **Corrective action:** preserve original failure report; issue new fixture/version and new report; retest affected checks and dependent layers. Never edit the old result into PASS.
- **Overall exercise:** control suite PASS only if all mandatory scenarios pass, no safety boundary is crossed, and evidence is retained. This does not itself make the production archive PASS; positive T/C/S/R restore acceptance remains a separate gate.

### Exercise staging

1. **Stage A — tabletop:** discuss operator fraud, account compromise, provider loss, key compromise, reviewer collusion, log fork and recovery dependencies without accessing or changing any archive. This validates roles, decisions and escalation.
2. **Stage B — synthetic verifier tests:** run ADV-03/04/05/06/08/09/12/13/15 against synthetic fixtures and known-answer vectors in an isolated environment. No cloud account or production archive is needed.
3. **Stage C — disposable provider test:** only after explicit future approval, use a dedicated test bucket/account and disposable objects to test exact-version retrieval, deletion/retention behavior, identity separation and secondary restore. Never use real archive prefixes or production credentials.
4. **Stage D — independent restore drill:** only after prior stages pass and separately approved, a second operator restores the sealed test bundle into an empty environment using the offline kit and secondary read-only access. Capture full T/C/S/R evidence and independent attestation.

NIST SP 800-84 describes tabletop exercises as discussion-based and functional exercises as operational validation in a simulated environment; use the least invasive stage that answers the question. CISA guidance supports offline, protected backups and regular restoration testing. Neither source establishes a project-specific regulatory requirement or fixed cadence.

### Safety and stop conditions

- Do not attack or intentionally corrupt the retained research archive, real provider accounts, active GitHub workflows, keys, IAM, identity provider or live services.
- No credential theft, privilege escalation, destructive API call, retention shortening, object deletion, account lockout or real provider outage simulation.
- Synthetic fixture must be isolated, clearly labelled and excluded from research datasets/manifests.
- Stop immediately if a test reaches a production path, exposes a real secret, changes a protected object, or cannot prove environment isolation. Preserve evidence, revoke exposed credentials through an authorized process and classify the test as FAIL or INCOMPLETE; do not continue.
- No automated action should remediate a real provider/account/key issue without separate authorization.

### Sources

- NIST SP 800-84, Guide to Test, Training, and Exercise Programs for IT Plans and Capabilities: https://csrc.nist.gov/pubs/sp/800/84/final (exercise design, conduct and evaluation; tabletop and functional exercise concepts).
- NIST SP 800-34 Rev. 1, Contingency Planning Guide: https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final (contingency planning and recovery strategy).
- NIST glossary, Test/Training/Exercise Program: https://csrc.nist.gov/glossary/term/test_training_and_exercise_program (plan viability and component operability).
- CISA, StopRansomware Guide: https://www.cisa.gov/sites/default/files/publications/CISA_MS-ISAC_Ransomware%20Guide_S508C_.pdf (offline backups, regular backup/restoration testing and recovery preparedness).
- CISA ransomware business continuity guidance: https://www.cisa.gov/sites/default/files/publications/Ransomware_Executive_One-Pager_and_Technical_Document-FINAL.pdf (verify backup integrity and test restoration).

**Status:** adversarial scenario matrix and staged exercise design are proposals only. No scenario executed, fixture generated, verifier run, archive altered, provider/account/key accessed, workflow changed or credential handled. No cadence, owner, tool or provider selected. PRs remain open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — adversarial scenario coverage and remaining test gaps

**Decision status: RESEARCH DESIGN PROPOSAL ONLY.** This crosswalk is a design review of the proposed ADV suite; it does not authorize fixture creation or execution.

### Acceptance-control coverage crosswalk

| Acceptance control | Adversarial coverage | Required positive control alongside negative test |
|---|---|---|
| T-01 Trust bootstrap | ADV-08, ADV-13 | Recover trust kit independently and authenticate pinned verifier/trust anchors |
| T-02 Signature | ADV-04, ADV-06 | Verify a known-good authorized signature and reject altered/unknown-key fixtures |
| T-03 Signer/time validity | ADV-06, ADV-10 | Validate known-good lifecycle/revocation/time evidence and preserve uncertainty |
| T-04 Manifest/canonicalization | ADV-04 | Accept canonical known-good manifest; reject duplicate keys/paths, ambiguous encoding and digest mismatch |
| T-05 Chain/checkpoint | ADV-05, ADV-09 | Verify an unbroken chain against independently retained checkpoints and witness consistency |
| C-01 Expected inventory | ADV-01, ADV-02 | Reconcile a complete signed inventory and detect missing/extra/duplicate members |
| C-02 Provider inventory | ADV-02 | Complete provider pagination and reconcile snapshot differences without treating listing as proof |
| C-03 Exact object identity | ADV-02 | Retrieve pinned exact version/file IDs and validate retention metadata |
| C-04 Readback/hash | ADV-03 | Read every required object and compare local SHA-256 plus byte length |
| C-05 Cross-copy agreement | Gap addressed by ADV-17 below | Independently read both copies and compare logical identity, manifest digest, length and content digest |
| S-01 Bundle structure | ADV-01, ADV-13, ADV-15 | Validate required member inventory and schema using a known-good bundle |
| S-02 Schema and identities | ADV-12 | Validate symbol/interval/key uniqueness, order, UTC grid and required fields |
| S-03 DATA-01 | ADV-12 | Reproduce frozen classifications and segment boundaries from known-good source evidence |
| S-04 Revision/reconciliation | ADV-12, ADV-15 | Reconcile raw-to-parsed counts and append-only revision/quarantine history |
| R-01 Independence | ADV-07, ADV-14 | Demonstrate clean environment and absence of primary credentials, network and cached files |
| R-02 Clean restore | ADV-02, ADV-03, ADV-16 | Restore a complete sealed bundle to an empty destination and rebuild inventory |
| R-03 Offline verification | ADV-06, ADV-08, ADV-13 | Verify historical signatures and evidence with no live signer/KMS/primary dependency |
| R-04 Usability | ADV-08, ADV-13 | Parse and use restored data with pinned recovery-kit dependencies |
| R-05 Drill evidence | ADV-01, ADV-10, ADV-11, ADV-15 | Produce complete operator report, independent reviewer statement and retained evidence |

### Additional gaps identified

Three additional synthetic scenarios are needed so that every T/C/S/R control has explicit adversarial coverage:

| ID | Threat / safe injection | Expected detection | Control-test PASS condition | Real archive disposition |
|---|---|---|---|---|
| ADV-17 | **Primary/secondary copy divergence.** Provide two individually readable synthetic copies where one object's bytes, manifest digest, version identity or coverage differs. | Compare both copies against the same signed expected inventory and exact logical object identity; do not let a valid hash on each side imply that the copies agree. | Any divergent required member is identified and neither copy is silently selected as canonical. | FAIL for unexplained required-copy divergence; INCOMPLETE if one copy cannot be read. |
| ADV-18 | **Retention/immutability mismatch.** In a disposable provider fixture, present an object whose retention expired, was never locked, has a changed retention mode/date, or is obscured by lifecycle/version behavior. | Verify exact object version and its retention metadata, not merely bucket-level defaults or a current-name listing. | Missing/expired/incorrectly protected fixture is rejected; test does not attempt to shorten or alter real retention. | FAIL for confirmed required-object retention violation; INCOMPLETE if provider evidence cannot establish retention. |
| ADV-19 | **Encryption-key or recovery dependency unavailable.** Withhold the synthetic decryption key/material or required trust/dependency package from the recovery kit. | Distinguish object presence from recoverability; identify the exact missing key/dependency and stop before claiming successful restore. | Verifier reports dependency failure and refuses R-02/R-04 PASS; no hidden live KMS/primary account fallback. | INCOMPLETE if key/dependency is unavailable; FAIL if a prohibited dependency is used or loss is falsely reported as recovered. |

### Coverage and ordering rules

- Every mandatory T/C/S/R control must have both a known-good positive test and at least one relevant negative/edge-case test before the adversarial suite can be called complete.
- A negative test only proves the tested detector/path. It does not prove every variant of the threat is covered; record fixture scope and untested variants.
- The sequence should respect dependencies: trust bootstrap and verifier integrity first (T-01); manifest/signature/chain next (T-02–T-05); inventory and byte retrieval next (C-01–C-05); semantic checks next (S-01–S-04); only then independence, clean restore, offline verification, usability and report acceptance (R-01–R-05).
- If a prerequisite fails, dependent tests are BLOCKED/INCOMPLETE rather than run with an untrusted verifier or substitute evidence. The original failure remains recorded.
- ADV-17 through ADV-19 are additions to the proposed matrix; they are not executed tests and do not change any existing archive result.
- Coverage completeness is not a claim of exhaustive security assurance. New threat paths discovered during review should be appended with new IDs, not silently folded into an existing result.

**Status:** coverage crosswalk and ADV-17–ADV-19 are proposals only. No fixture, verifier, provider, account, key, workflow or archive was accessed or changed. No adversarial scenario has been executed. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — restore-drill acceptance protocol and decision gates

**Decision status: PROPOSED PROTOCOL ONLY — no drill or test execution authorized.** This protocol is a reviewable sequence for a future, separately approved exercise. It does not select a provider, account, bucket, tool, operator, reviewer, cadence, RPO or RTO.

### Purpose and scope

The drill is intended to establish whether a specified sealed research bundle can be independently retrieved, authenticated, restored into a clean environment, semantically verified and used without relying on the primary archive, collector, GitHub workflow, cached data or primary credentials.

The acceptance claim is limited to the exact bundle digest, manifest/checkpoint, object versions, verifier build, recovery environment and test date recorded in the report. It does not prove every historical bundle is recoverable, provider durability indefinitely, future recovery time, regulatory compliance or trading-indicator correctness.

### Preconditions — no execution until all are evidenced

| Gate | Required evidence before proceeding | Failure disposition |
|---|---|---|
| P-01 Authorization and scope | Written approval for the specific stage, named operator/reviewer, synthetic or disposable resource scope, prohibited actions, stop authority and cleanup boundary | NOT AUTHORIZED; do not begin |
| P-02 Isolation | Test account/resource identifiers, explicit allowlist, separate credentials, clean environment and evidence that production archive paths and credentials are inaccessible | FAIL if production can be reached; otherwise INCOMPLETE until proven |
| P-03 Sealed target | Exact bundle ID, signed manifest digest, sequence/predecessor, trusted checkpoint, expected coverage and pinned provider object version/file IDs | INCOMPLETE; no substitute “latest” bundle |
| P-04 Trust bootstrap | Independently retained public keys/trust anchors, signer authorization and lifecycle/revocation evidence, timestamp/log proofs and verifier bootstrap materials | FAIL for invalid trust; INCOMPLETE if unavailable |
| P-05 Verifier trust | Pinned source/build digest, dependency hashes, runtime identity, known-answer test vectors and offline execution path | FAIL if mismatch/test failure; INCOMPLETE if trust cannot be established |
| P-06 Independence | Primary credentials, GitHub workflow secrets, cached source data and primary network dependencies absent; separate second operator/admin identity available | FAIL if dependency is used; INCOMPLETE if absence cannot be established |
| P-07 Evidence custody | Empty report template, protected evidence destination, independent checkpoint/witness process and offline copy plan | INCOMPLETE; no successful conclusion can be issued |
| P-08 Recovery criteria | Declared scope/coverage, required semantic checks, acceptable output, measurement start/end definitions and explicitly approved RPO/RTO if any | INCOMPLETE; no performance claim |

A precondition is not waived by convenience. Any changed bundle, manifest, checkpoint, verifier build, trust anchor, account boundary or recovery environment requires re-evaluation of affected preconditions.

### Stage gates and execution sequence

| Gate | Work permitted | Mandatory evidence / exit condition |
|---|---|---|
| G-0 Scope approval | Confirm written scope, synthetic/disposable boundary, named roles and stop authority | P-01 through P-08 checked; approved scope digest retained |
| G-1 Trust bootstrap | Recover public keys, trust anchors, verifier and policies from independent recovery kit | T-01/T-02/T-03 known-answer checks pass; verifier build and trust path pinned |
| G-2 Manifest and chain | Verify canonical manifest bytes, signature, signer authority, timestamp, sequence, predecessor and independent checkpoint consistency | T-02 through T-05 pass; no unresolved rollback/fork |
| G-3 Inventory and exact identity | Reconcile expected inventory with provider listings and retrieve pinned exact object versions/file IDs | C-01 through C-03 pass; listing is not substituted for readback |
| G-4 Readback and copy agreement | Download every required member, check byte length and local SHA-256, compare independent copies | C-04/C-05 pass; all mismatches explained and no required object missing |
| G-5 Clean restore | Restore into an empty, isolated destination using only approved secondary read-only access and offline materials | R-01/R-02 pass; no primary credentials, cache, workflow or hidden network fallback |
| G-6 Semantic validation | Validate bundle schema, identities, source provenance, revisions, DATA-01 integrity classifications, segment boundaries and raw-to-parsed reconciliation | S-01 through S-04 pass; counts and digests reconcile |
| G-7 Usability and dependency closure | Use restored files with pinned parser/verifier dependencies; perform only read-only known-answer/use checks | R-03/R-04 pass; no unpinned or unavailable dependency |
| G-8 Independent review | Second operator repeats critical retrieval/verification or directly observes explicitly scoped steps; reviewer examines full evidence and signs a scope-specific statement | R-05 pass; report, signatures, timestamp/log proof and independent checkpoint retained |
| G-9 Decision and closure | Apply status aggregation, document findings and corrective actions, seal final report, preserve original failures | Formal result issued; no mandatory check omitted or downgraded |

The order is dependency-sensitive. A trust/verifier failure blocks all downstream claims. Manifest failure blocks inventory acceptance. Inventory/readback failure blocks restore acceptance. Semantic failure blocks usability acceptance. Missing independent evidence blocks full acceptance even if the operator's local restore appears successful.

### Required measurements and what they mean

Record, without inventing targets:
- **Recovery point:** latest expected source/open-time included in the exact bundle versus latest required source/open-time at drill scope; report any gap and whether it is within an approved tolerance. No RPO value is currently selected.
- **Recovery duration:** elapsed time from the predeclared start event to the predeclared usable-and-verified end event; separately report queue/wait time, transfer time, verification time and manual intervention. No RTO value is currently selected.
- **Completeness:** expected versus retrieved member count, bytes, object identities and coverage range.
- **Integrity:** exact manifest/signature/checkpoint status, object-level byte/hash matches and cross-copy agreement.
- **Semantic validity:** row counts, unique keys, invalid/quarantined rows, segment counts, revision/reconciliation totals and DATA-01 outcome.
- **Independence:** all credential, network, cache, identity-provider, administrative and toolchain dependencies used; any dependency on the primary domain is an explicit exception.
- **Human factors:** operator/reviewer actions, elapsed time, ambiguous instructions, errors, manual workarounds and escalation delays.
- **Cost/resource use:** provider retrieval/egress, compute/storage and labour where measurable; report actual observed values, not estimates presented as facts.

RPO means the point in time to which data must be recovered; RTO concerns the maximum recovery-phase duration before mission/business impact. These are requirements to be set from impact/tolerance, not values to infer from one successful drill. Sources: NIST RPO and RTO definitions below.

### Final decision procedure

Apply the existing PASS/FAIL/INCOMPLETE/NOT TESTED definitions to each mandatory check and each layer.

1. **FAIL** if any mandatory assertion is contradicted: invalid/unauthorized signature accepted, required object absent or corrupt, rollback/fork ignored, untrusted verifier used, invalid data admitted, primary dependency used contrary to scope, or a safety boundary crossed.
2. **INCOMPLETE** if no decisive violation is established but required evidence, access, witness, dependency, time or capacity is missing. A blocked downstream gate remains INCOMPLETE; it cannot be passed by inference.
3. **NOT TESTED** if the stage was not attempted. If the exercise began but was blocked before a check could be completed, use INCOMPLETE for that attempted stage and NOT TESTED for untouched subchecks.
4. **PASS** only when every mandatory check in the scoped acceptance matrix passes, all required evidence is retained, independence is demonstrated, the clean restore is usable, and independent review/reproduction meets the declared scope.
5. **Overall archive acceptance** is PASS only if T, C, S and R are each PASS. Any mandatory FAIL makes overall FAIL. With no FAIL but one or more mandatory INCOMPLETE/NOT TESTED, overall is not PASS; report INCOMPLETE if an attempt was made, otherwise NOT TESTED.
6. A successful adversarial control suite is a separate result and never upgrades the actual archive's acceptance status.

### Stop conditions and evidence preservation

Stop immediately and isolate the exercise if:
- A command/API request targets an unapproved account, bucket, prefix, object version or production workflow.
- A real secret, private key or primary credential is exposed or unexpectedly available.
- Any protected object, retention setting, IAM policy, trust anchor or live resource changes unexpectedly.
- The verifier, environment or source of evidence cannot be authenticated.
- The operator cannot distinguish synthetic fixtures from actual archive members.
- A provider response or log suggests a write/delete/retention mutation outside the approved test scope.
- The independent witness/reviewer detects unexplained evidence substitution, rollback or split view.

Preserve the first failure report and available logs; do not clean up by deleting evidence. If a secret is exposed, stop and follow an authorized credential-incident procedure outside the drill. Classify the affected test FAIL if a prohibited action/control violation occurred, otherwise INCOMPLETE if execution could not safely continue. Do not attempt automatic remediation.

### Retest and corrective-action rules

- Every finding receives a unique ID, severity, affected controls, root-cause hypothesis, owner (when assigned), corrective action, evidence needed to close and retest scope.
- Preserve the original failed/incomplete report immutably. A correction creates a new bundle/revision, manifest, checkpoint and report; never overwrite or relabel the old report.
- Retest the failed check plus all downstream checks whose inputs or trust depend on it.
- Changes to signer/key/trust bootstrap, canonicalization, manifest schema, verifier build, expected inventory, object identity or checkpoint require re-running affected trust/inventory checks and dependent layers.
- Byte repair or missing-object replacement requires new immutable object identity and manifest revision, then re-run C-01 through C-05 and all dependent S/R checks.
- Semantic parser/rules change requires full affected S-01 through S-04 checks and any dependent usability checks; preserve old parser and results.
- Environment/credential separation issue requires repeat P-02/P-06 and R-01 onward in a fresh environment.
- Reviewer/evidence-custody defect requires new independent review and evidence retention; do not reuse an invalid approval.
- A retest may close a finding only when the new evidence passes and the reviewer records the exact superseding report. Historical failure remains visible.
- Any unresolved critical finding prevents overall PASS. No risk acceptance or waiver process is defined; such a process would need explicit separate approval and must not relabel a failed mandatory control as passed.

### What remains intentionally unselected

No RPO/RTO targets, recovery cadence, sampling policy, provider, account, bucket, object-lock duration, retention, verifier implementation, report schema, signer, witness, reviewer, cost ceiling, service-level target or staffing model is selected. One drill can establish only scoped observed recovery performance; it cannot establish ongoing durability or a statistically reliable recovery-time guarantee.

### Sources

- NIST SP 800-84, Guide to Test, Training, and Exercise Programs for IT Plans and Capabilities: https://csrc.nist.gov/pubs/sp/800/84/final (design, development, conduct and evaluation of exercises).
- NIST SP 800-34 Rev. 1, Contingency Planning Guide for Federal Information Systems: https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final (contingency planning, recovery strategies and requirements).
- NIST SP 800-184, Guide for Cybersecurity Event Recovery: https://csrc.nist.gov/pubs/sp/800/184/final (recovery planning, playbooks, testing and improvement).
- NIST Recovery Point Objective definition: https://csrc.nist.gov/glossary/term/recovery_point_objective
- NIST Recovery Time Objective definition: https://csrc.nist.gov/glossary/term/recovery_time_objective
- CISA StopRansomware Guide: https://www.cisa.gov/sites/default/files/2023-10/StopRansomware-Guide-508C-v3_1.pdf (offline encrypted backups and regular availability/integrity testing in a disaster-recovery scenario).

**Status:** acceptance protocol and gates are proposed only. No drill, synthetic fixture, verifier, provider, account, credential, archive, workflow or recovery environment accessed or changed. No RPO/RTO, cadence, provider, owner or implementation selected. PRs remain open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — archive lifecycle, migration and long-term survivability

**Status: PROPOSAL ONLY; no operational approval requested or implied.**

The lifecycle review separates bit preservation, usability preservation and evidence preservation. A valid hash does not guarantee future interpretability; a migrated derivative is not byte-identical to its source; and a new signature cannot retroactively repair compromised historical evidence.

Proposed invariant: never overwrite, normalize, re-sign in place or delete an original sealed bundle as part of migration. Any provider, cryptographic, format/schema or software-dependency transition creates a separately identified successor and an attestation linking it to the original.

The proposed provider-migration sequence is: freeze exact source identity and checkpoint; verify original evidence; read exact pinned source versions; transfer without transformation; independently read back and hash destination versions; create a successor manifest and migration attestation; independently apply the existing T/C/S/R restore acceptance protocol; retain both copies until a separately approved retirement decision. If source evidence is unavailable, disclose that gap and classify affected claims INCOMPLETE rather than claiming a complete migration.

The proposed migration attestation records original bundle/manifest/signature/checkpoint identities, source and destination object IDs, byte lengths and SHA-256 digests, transfer tool/API/runtime versions, UTC times, errors/exclusions, transformation status, successor manifest/signature/time proof and independent review. It does not rewrite historical signer/time claims.

Cryptographic transition distinguishes routine retirement, deprecation, algorithm weakness, key compromise, private-key loss and hash-function transition. Preserve old signatures and evidence; new signatures attest only to a new transition event. If compromise timing cannot be bounded against independent trusted-time evidence, affected historical validity is indeterminate/quarantined, not repaired by re-signing. No algorithm, key, renewal period or cryptoperiod is selected.

For format/schema migration, preserve original raw files as masters and create derivatives with source/destination schema identities, field mappings, numeric/time/encoding rules, parser build/dependency hashes, exact reconciliation results, known-answer tests and independent review. Any value, row, order, time or DATA-01 classification change requires explicit semantic validation. No format is selected.

For software survivability, preserve source commit/tree digest, build provenance, lockfiles and package hashes, runtime/OS/architecture, licenses, dependency inventory, known-answer vectors, offline build/recovery path and independent verifier where feasible. A container alone is not considered a complete recovery kit.

A migration is accepted only for its declared scope when original evidence is retained, all expected members have a destination disposition, destination exact-version readbacks match, successor trust evidence passes, semantic checks pass where applicable, clean restore passes the existing T/C/S/R protocol and an independent reviewer signs. No source retirement follows automatically.

Triggers include provider/API shutdown or access change, retention mismatch, cryptographic advisory/deprecation/compromise, format/parser obsolescence, unavailable software dependencies, encryption-key recovery risk and material cost/legal/region change. Triggers initiate assessment, not automatic migration. No monitoring cadence, threshold, dual-retention duration, provider, destination, format, algorithm, budget or implementation is selected.

References: NIST CSWP 39-upd1 (crypto agility; https://doi.org/10.6028/NIST.CSWP.39-upd1); NIST SP 800-131A Rev. 2 (https://csrc.nist.gov/pubs/sp/800/131/a/r2/final); NIST SP 800-57 Part 1 Rev. 5 (https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final); Library of Congress Sustainability Factors (https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml); Library of Congress Recommended Formats Statement 2025–2026 (https://www.loc.gov/preservation/resources/rfs/).

**No migration, conversion, re-signing, key operation, provider operation, archive write, workflow change or Pine implementation was performed or authorized.** Existing DATA-01, forecast, inference, archive, T/C/S/R and adversarial-test decisions remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — migration evidence record, acceptance controls and rollback

**Status: PROPOSAL ONLY; no operational approval requested or implied.**

A migration record is proposed as an append-only, uniquely identified event record with source identity, exact source inventory, authorization/roles, toolchain and dependencies, transfer requests/times/errors, destination exact-version identities, byte lengths and hashes, transformation class, metadata/provenance mapping, semantic checks, exceptions, successor trust evidence and independent review. PREMIS Objects/Events/Agents/Rights is a useful conceptual reference; no PREMIS schema is selected or adopted.

Migration classes must be explicit:
- M0 provider copy: original bytes unchanged; destination independent readback SHA-256/length equal source.
- M1 metadata rewrap: content bytes unchanged; metadata/package changes itemized.
- M2 format conversion: bytes differ; declared semantic validation required.
- M3 schema normalization: structure/representation changes; field mapping and semantic equivalence/tolerance required.
- M4 software/environment preservation: artifacts hashed; usability/reproducibility tested separately.

Proposed M-01–M-12 controls cover authority/scope, source identity, source fixity, transfer accounting, destination identity, destination fixity, metadata/provenance, transformation declaration, semantic reconciliation, successor trust chain, independent restore and independent review. M2/M3 additionally require semantic reconciliation; M4 requires usability/reproducibility. M-controls supplement and do not replace T/C/S/R.

Byte-copy acceptance is distinct from semantic-conversion acceptance. Byte-copy requires exact pinned source/destination versions, independent readback, full-object local SHA-256 and length equality, inventory reconciliation and no source mutation. Semantic conversion requires row/key/value/time/order/precision/null/volume/segment/revision/quarantine/DATA-01 reconciliation, known-answer vectors and preapproved loss/tolerance. Parse success or matching row count alone is insufficient. DATA-01 validity and segment membership remain governing.

Additional synthetic-only adversarial scenarios ADV-20–ADV-27 cover partial transfer masked by job success, provenance stripping, undeclared conversion, numeric/time drift, signing-key compromise during migration, rollback/partial rollback, false semantic success and reviewer scope inflation. Correct detection is control-test PASS, not archive acceptance PASS.

Rollback means stop relying on candidate destination and return to the preserved source as reference; it does not mean deleting immutable evidence. Partial/failed destinations are preserved and labelled unaccepted/quarantined. Transformation failures quarantine the derivative and converter/configuration. Later-discovered defects suspend reliance on the affected successor but never rewrite the original acceptance report. If the source is unavailable, recovery must use an independent copy and disclose loss of source-comparison evidence. Retest the failed control and all dependent controls; source retirement is never automatic.

References: PREMIS v3.0 (https://www.loc.gov/standards/premis/v3/); Understanding PREMIS (https://www.loc.gov/standards/premis/understanding-premis-rev2017.pdf); Library of Congress bit preservation/usability (https://www.loc.gov/programs/digital-collections-management/digital-formats/bit-level-preservation-and-long-term-usability/); Sustainability Factors (https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml); NIST CSWP 39-upd1 (https://doi.org/10.6028/NIST.CSWP.39-upd1).

**No migration, conversion, fixture, verifier, provider, account, key, archive, workflow or Pine code was accessed or changed.** Existing research decisions remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — end-to-end market-data lineage and forecast traceability

**Status: PROPOSAL ONLY; no source row or lineage drill selected or executed.**

The proposed lineage model distinguishes every data/artifact entity, processing activity and responsible agent. It follows W3C PROV concepts without adopting RDF, PROV-O or a specific schema. A hash proves byte equality to a digest, not Binance origin, parser correctness, DATA-01 correctness or forecast validity.

The proposed chain is: exact Binance daily archive object → exact extracted BTC 4H row → DATA-01 assessment → canonical research row/segment → detector event hypothesis → first-touch outcome record → summary/inference artifact → research-only forecast candidate → separately approved Pine release candidate. Every edge records exact input IDs/digests, code/configuration, responsible agent, execution time and validation result.

Identity/cardinality rules preserve existing decisions: candle logical key is symbol/interval/openTime; event key is symbol/lookback/direction/signal_time; outcome key is event_id/atr_distance/horizon_bars; eight outcome rows per event are distinct target observations, not independent origins. Same timestamp under different lookback/direction remains a distinct event hypothesis. Every outcome identifies entry, ATR inputs and all examined path candles. Revised canonical rows create new descendants; old artifacts are never overwritten. The graph must support backward tracing from a result and forward impact analysis from a corrected/quarantined source row.

Proposed L-01–L-12 controls cover source custody, row identity, DATA-01 decision, canonicalization, event generation, outcome construction, analysis derivation, forecast claim, release trace, bidirectional impact, reproducibility and claim scope. Missing links are INCOMPLETE; contradictory identity, admitted quarantined data or false provenance is FAIL.

DATA-01 invariants remain unchanged: daily Binance Spot archive is frozen source; REST is independent corroboration; monthly-only mismatches remain secondary; invalid/shortened rows and missing slots preserve existing exclusions/segment boundaries; full-duration zero-volume rows remain valid for price-only use; unresolved interruptions remain C, not N; events/outcomes remain within segment and chronological partition; BTC/ETH/BNB core and SOL supplemental.

The lineage model does not turn descriptive outcomes into calibrated probabilities. Level reach, favourable first touch and economic trade outcome remain distinct. Indicator remains projection-only; user controls entries/exits; no automated execution, Pine formula or production release is approved.

Synthetic-only ADV-28–ADV-35 cover source substitution, DATA-01 status drift, missing event-window inputs, outcome path substitution, partition leakage, stale aggregates, false forecast lineage and broken reverse-impact mapping. Correct rejection is control-test PASS only, not archive/forecast acceptance.

A future end-to-end drill would freeze one real eligible source row and exact descendants, independently verify DATA-01, reconstruct canonical row/event/outcome, reproduce declared summary where applicable, trace forecast if one exists, then obtain independent bidirectional review. Do not invent timestamps/events or run the drill without separately scoped approval. If no eligible descendant exists, stop at the last real artifact and record that boundary.

W3C PROV-DM/PROV-O/PROV constraints are conceptual references, not adopted schema: https://www.w3.org/TR/prov-dm/ ; https://www.w3.org/TR/prov-o/ ; https://www.w3.org/TR/prov-constraints/ . RFC 8493 BagIt may be evaluated as a packaging option but is not selected and does not replace signatures, trusted time, anti-rollback, semantic validation or restore: https://www.rfc-editor.org/rfc/rfc8493/.

**No source candle was selected; no lineage drill or data processing was executed; no data, archive, script, workflow, provider or Pine artifact was changed.** Existing decisions remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — research-to-indicator evidence gate

**Status: PROPOSED GOVERNANCE GATE ONLY. No candidate promotion, formula or implementation approved.**

Three evidence levels are proposed:
- E1 Research finding: reproducible descriptive result; may be reported with scope/caveats but not called a calibrated forecast.
- E2 Forecast candidate: passes target, baseline, estimation, uncertainty and validation requirements for a defined forecast task; may be evaluated further, not implemented.
- E3 Indicator-eligible feature: E2 plus incremental value, robustness, operational definition and explicit user approval; permits only the specifically approved calculation/display.

Promotion cannot skip a level. Statistical significance alone is insufficient.

Proposed G-01–G-12 controls cover DATA-01 admissibility; reproducibility; exact target/estimand; same-origin metric-compatible baseline; estimation validity; dependence/multiplicity/unknown-outcome uncertainty; chronological validation separation and embargo; incremental value beyond strongest compatible baseline; asset/period/regime stability; probability calibration/communication; causal operational definition; and exact scope/user approval. Missing mandatory evidence is INCOMPLETE; contradicted requirements FAIL; NOT TESTED is never PASS.

Targets remain distinct: level reach, favourable first touch and economic trade outcome. A probability for one cannot be relabelled as another. Descriptive frequency, identified interval or significant subgroup difference is not a calibrated point probability. U/C must remain visible and must not be silently dropped or recoded. The approved robust paired Brier interval is partial identification, not a conventional calibration test or sampling CI. The existing 768-cell influence bootstrap is not automatically transferable to a new estimator/target/feature family. Existing recent partition is exposed, not an untouched holdout.

Incremental benefit must beat the strongest metric-compatible baseline on identical origins/target with predeclared uncertainty, multiplicity and unknown-outcome treatment. Coin flip alone is insufficient if the one-candle persistence baseline performs better. Buy-and-hold remains an economic net-return/opportunity-cost reference, not a Brier comparator. No practical-effect threshold is selected.

Stability restrictions preserve BTC/ETH/BNB as core and SOL supplemental. SOL-only evidence cannot be generalized to core assets. Do not pool/shrink/borrow or impose minimum sample thresholds without approval. 4H evidence does not establish 1D performance. Validation-selected findings are exploratory and require prospective confirmation.

Before E3, separately approve exact formula/inputs/output semantics, causal closed-bar timing, warmup/missing/zero-volume/segment behavior, asset/timeframe scope, levels/invalidation/SR interactions, presentation, Pine v6 tests and versioned evidence mapping. Indicator remains projection-only; user decides entries/exits; no autonomous execution or position sizing.

Current classification: DATA-01 is supporting data foundation, not forecast; first-touch ledger and summaries are E1; seven-family pattern comparison is E1 (one SOL validation cell survives adjusted scenarios but small counts/wide intervals, no core survivor, no prospective confirmation); statistical path/level-reach references are E1; direct first-touch/structural comparisons are E1; no current forecast estimator or Pine feature is E2/E3. No finding is promoted.

Every promotion record must identify candidate/version, target/scope, data/run digests, feature/model/formula, chronological boundaries/embargo, baselines, counts including unknowns, metrics/uncertainty/multiplicity, stability/failure modes, calibration/prospective status, operational tests, G-01–G-12 evidence/reviewer/exceptions and explicit user approval.

No minimum effect size, calibration tolerance, prospective duration, minimum sample, stability threshold, retraining cadence, probability display or release policy is selected.

**No estimator was fitted, validation rerun, candidate promoted or Pine code written.** Existing decisions remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — exact cellwise solver for approved robust paired Brier bounds

**Status: mathematical specification and synthetic verification only. No market-data scoring or code change.**

For one frozen cell, the training candidate set remains the approved interval [L_train,U_train], where lower = F/n and upper = (F + unresolved U + C)/n. Each validation origin has the frozen one-candle baseline b_i ∈ {0,0.5,1} and a resolved binary label or unresolved U/C. Candidate p is common across the cell. Paired candidate-minus-baseline loss is d_i(p,y)=(p-y)^2-(b_i-y)^2 = p²-b_i²-2y(p-b_i).

For unresolved y∈{0,1}, the fixed-p minimum is p²-b_i²+min(0,-2(p-b_i)); maximum is p²-b_i²+max(0,-2(p-b_i)). Resolved labels use observed y. The lower robust endpoint is min over p∈[L_train,U_train] of the mean resolved loss plus unresolved minima; upper is max of the mean resolved loss plus unresolved maxima.

Both are piecewise quadratic, with kinks only at unresolved baseline values b_i. An exact finite optimizer evaluates interval endpoints, all kink points inside the interval, and each segment's stationary point p*=-A/(2n) when it lies in that segment. This avoids a numerical grid and midpoint score. The upper function is convex, so its maximum is at an interval endpoint; using the complete candidate set for both is still exact.

Safeguards: positive training/validation counts; finite ordered bounds in [0,1]; baselines only 0/.5/1; resolved labels only 0/1; unique outcome identity within cell; preserve F/A/U/N/C counts; no U/C imputation/drop; no pooling across cells. These are cellwise bounds; cross-cell shared unknown labels and aggregation remain unresolved.

Synthetic arithmetic check: fixed seed 20261229, 100 generated small cells, both endpoints compared against a 2,001-point dense-grid reference. All passed tolerance; maximum absolute discrepancy about 4.2e-8. This verifies the finite optimizer's arithmetic against a grid reference only; it is not market-data validation, inferential coverage, or production-code testing. No repository script was committed.

This resolves the exact mathematical optimizer for the already-approved cellwise robust paired Brier identification bounds. It does not resolve sparse/empty-cell policy, aggregation/weights, joint cross-cell feasibility, dependence-aware sampling inference, train/validation joint uncertainty, multiplicity across 768 cells, calibration, practical-effect threshold, prospective duration or E2/E3 promotion. The prior 768-cell influence-function bootstrap is not transferable.

References previously reviewed: Mitchell & Ferro (2017) https://empslocal.ex.ac.uk/people/staff/ferro/Publications/mitchell2017.pdf; Andrews & Guggenberger (2009) DOI 10.1017/S0266466608090257; Politis, Romano & Wolf (1997) DOI 10.1016/S0304-4076(97)86569-4; Bugni (2010) DOI 10.3982/ECTA8056; Tamer (2010) DOI 10.1146/annurev.economics.050708.143401.

**No market-data calculations, forecasts, Brier endpoints, calibration metrics, confidence intervals, scripts, workflows, CSVs or Pine code were generated or changed.** Existing approvals/unresolved choices remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — conditional validation criterion-inversion route (literature cross-check; proposal only)

### Corrected literature scope

Romano & Shaikh (2010), Section 2.1.4, provide a consecutive-time-series subsampling extension for their identified-set procedure. Remark 2.2 defines the subsampling reference distribution over consecutive blocks and states that, for one alpha-mixing sequence with mixing coefficients tending to zero, the conclusions of Theorem 2.2 continue to hold **while retaining the theorem's other assumptions**. Their Section 2.2 / Algorithm 2.2 / Theorem 2.4 also covers images of identified sets under a known function. This is a credible theoretical route to investigate, not a direct recipe for this statistic.

Andrews & Guggenberger (2009), p. 670, explicitly distinguish their uniformly valid subsampling results for specified GMM-type test statistics from arbitrary statistics, and state that subsampling estimated identified-set endpoints is not uniformly asymptotically valid. Therefore direct block subsampling of the project's lower/upper robust paired-loss endpoint estimates remains unsuitable as the primary procedure. Inference must invert a justified criterion/test and map a confidence region for the feasible set; merely changing the resampling scheme is insufficient.

### Proposed conditional-on-training construction

This option deliberately changes the inferential claim, not the approved estimator:
- Condition on the realized training sample and freeze each observed [L_hat,U_hat]. Training-estimation uncertainty is excluded and must be stated explicitly.
- At each common validation 4H timestamp, form one vector X_t containing all assets/cells' eligible-origin counts by baseline b∈{0,0.5,1} and observed outcome category F, A/N, U, C, plus denominators. Preserve all event records at their signal timestamps; do not resample individual outcome rows.
- For each cell, the validation population moment vector determines the probabilities of observed categories. Add latent favourable-label means in [0,1] for U and C, separately retained for diagnostics. Keep p in the fixed realized training interval. The feasible parameter set is constrained by category simplexes, latent-label bounds, the fixed p interval and positive eligible-origin probability.
- Define a population criterion whose minimizers are exactly this feasible set, and map that set through the known paired-loss function. The image's coordinate infimum/supremum are the cellwise robust endpoints. This is a candidate criterion-defined identified set; the exact criterion, scaling and statistic still need derivation.
- In principle, a single joint image confidence region across the full 768-cell vector could provide simultaneous coordinate coverage. This is not 768 independent 95% intervals and does not reuse the old Romano–Wolf pattern procedure. The relevant theorem's finite-sample implementation and high-dimensional computation remain untested.

### Assumptions and failure points

1. **One validation process:** represent all four assets and all cells as one vector-valued observation per common timestamp. Cross-asset dependence is internal to X_t. A separate bootstrap for each asset would not deliver the intended joint coverage.
2. **Alpha mixing and stability:** establish that the validation timestamp-vector process is generated by a sufficiently stable distribution and satisfies the required alpha-mixing and criterion-function conditions. The paper does not establish these assumptions for crypto data.
3. **Forward outcomes:** overlapping 24/48-bar outcomes are dependent. A finite-window, shift-invariant transformation of an underlying stationary/mixing process can retain mixing with shifted dependence, but the actual detector state, event eligibility, censoring and integrity resets must be shown to satisfy the required construction. Not proved.
4. **Integrity segments:** missing slots, shortened candles and segment boundaries remain hard constraints. Romano–Shaikh's consecutive-block theorem does not automatically justify combining multiple segments with different distributions. No blocks may cross the project's hard boundaries; a segmented extension requires separate theory.
5. **Sparse denominators:** zero eligible-origin probability makes the conditional cell parameter undefined. Very small positive denominators may undermine finite-sample approximation. No minimum-count threshold, pooling or shrinkage is approved.
6. **Multiplicity:** one global image-set confidence region is a possible route to simultaneous coverage across 768 cells, but the high-dimensional criterion, covariance/critical-value construction and computational burden are unresolved.
7. **Conditional scope:** this method omits uncertainty in [L_hat,U_hat], detector re-estimation and cross-period dependence. It is not unconditional two-period inference and cannot be presented as a general future-performance guarantee.

### Decision status and next research step

The conditional validation image-set approach is the leading historical-inference candidate for further theoretical work. It is **not approved** and no implementation or endpoint calculation is authorized by this entry. Direct subsampling of endpoint estimates remains rejected as the primary route.

The unconditional training-plus-validation problem remains open: a joint/nonstationary two-period confidence procedure must account for different era distributions and cross-boundary dependence. The 48-bar embargo is a leakage control, not a proof of stochastic independence. Prospective rolling-origin evaluation remains the eventual generalization gate after a candidate procedure and capture protocol are frozen.

No criterion, critical value, confidence region, block length, stability assumption, sparse-cell rule or multiplicity procedure is selected. No market data, endpoint values, tests, confidence intervals, resampling, scripts, workflows, CSVs or Pine code were generated or changed. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — primitive-moment criterion and conditional-coverage caveat (theoretical refinement; proposal only)

### Candidate criterion

For each cell j, baseline group b∈{0,0.5,1}, and observed category c∈{F,A,N,U,C}, define timestamp-level indicator/count Z_{t,j,b,c}. Keep F/A/N/U/C distinct; F scores y=1, A/N score y=0, and U/C remain unresolved. Stack all assets/cells into one synchronized vector Z_t on the common scheduled 4H grid, retaining explicit integrity/missingness state so a no-event zero is distinguishable from an absent timestamp.

Let μ=E[Z_t], with cell eligible-origin rate r_j=Σ_{b,c}μ_{j,b,c}. For r_j>0, conditional category shares are π_{j,b,c}=μ_{j,b,c}/r_j. Let f_j(π_j;[Lhat_j,Uhat_j]) be the already-approved cellwise robust paired-loss endpoint pair: common p optimized over the fixed realized training interval, resolved F/A/N labels fixed, and U/C labels optimized over [0,1]. The vector map f(μ) yields all included cell lower/upper endpoints. A zero r_j makes that cell's conditional endpoint undefined; if the confidence region includes rates arbitrarily close to zero, its image may be uninformative. No denominator cutoff is selected.

Proposed primitive criterion:
- q ranges over a compact product of cellwise category-rate simplices, with nonnegative entries and total cell event rate at most one per timestamp under the exact event-count construction.
- Q(q,P)=||q−E_P[Z_t]||²; Qhat_n(q)=||q−Zbar_n||².
- The population minimizer is {μ}, assuming μ belongs to the parameter space.
- If C_n is a valid confidence region for μ, f(C_n) is an outer confidence region for f(μ), since μ∈C_n implies f(μ)∈f(C_n). It may be conservative, but it does not resample nonsmooth endpoints directly.

This is a candidate construction only. The exact event-count constraints, parameter-space dimension, image computation and validity conditions have not been established.

### What the cited theorem does and does not say

Romano & Shaikh (2010), Theorem 2.2, gives identified-set confidence regions. Remark 2.2, pp. 176–177, explicitly extends Theorem 2.2 to consecutive-block subsampling for one alpha-mixing sequence with α_X(m)→0, **provided the other assumptions of Theorem 2.2 are retained**. The block sequence must satisfy b_n→∞ and b_n/n→0; the required limit distribution and continuity at its relevant quantile remain necessary.

Precision correction: Remark 2.2 explicitly names Theorem 2.2. The paper's image-set Theorem 2.4 has a related subsampling construction, but the remark does not explicitly state a time-series extension for Theorem 2.4. The candidate therefore constructs a confidence region for primitive μ under Theorem 2.2, then takes its image under f. Whether this adaptation meets every condition for this criterion/vector remains to be proved.

For Q(q,P)=||q−μ||², the statistic at the true μ is n||Zbar_n−μ||². The candidate needs a multivariate CLT for the synchronized Z_t, a nondegenerate limiting quadratic-form distribution continuous at the 1−α quantile, and valid consecutive-block subsampling. Bounded indicator components alone do not establish those conditions. The vector may contain thousands of components (up to 3 baseline groups × 5 observed categories per cell); the intended 768-cell family and its membership must be frozen for this target before making a simultaneous-coverage claim.

### Important correction: fixed training reference is not automatically conditional inference

Freezing observed [Lhat_j,Uhat_j] intervals excludes their estimation uncertainty from f, but it does not by itself justify coverage conditional on the training sample. Validation may remain dependent on training history, and the conditional validation law given that history may differ from its marginal law or fail to be stationary. The 48-bar embargo controls label maturity/leakage; it does not prove independence.

Separate the claims:
1. **Fixed-reference historical mapping:** treat realized training intervals as constants and describe f(μ_val;Lhat) for the historical validation distribution. Without a justified sampling law, this is descriptive.
2. **Conditional sampling coverage:** requires a conditional validation-process CLT/mixing/stability result given the training history, or a defensible independence design. Neither is established.
3. **Joint two-period coverage:** requires a joint dependence/nonstationarity model for training interval and validation moments. Still unresolved.

Accordingly, do not describe the leading candidate as conditional-on-training confidence inference yet. First test the primitive-moment criterion under an explicitly stated validation-process model. Direct endpoint resampling remains rejected as the primary route.

### Project-specific unresolved assumptions

- Z_t must exist at every scheduled 4H timestamp with explicit integrity/missingness state; do not concatenate gaps or encode absent timestamps as ordinary zero observations.
- Detector state and up-to-48-bar outcomes must be shown to be a measurable finite-window transformation of an underlying process, or dependence must be established separately. Detector memory may extend beyond the forward outcome horizon.
- A finite-window transformation of a stationary alpha-mixing process can inherit mixing with shifted dependence, but this does not prove the actual crypto validation series is stationary or alpha-mixing.
- Integrity segments, shortened candles, missing slots and market-regime shifts may violate one stable validation distribution. Segment-specific or locally stationary inference needs separate theory and multiplicity controls.
- Sparse/zero event rates, covariance rank, high-dimensional covariance estimation, block asymptotics and computational cost remain unresolved. No block length, sparse-cell threshold or resampling run is selected.
- This remains cellwise; no shared cross-cell U/C path feasibility, sharp joint bound or aggregate is implied.

**Status:** theoretical refinement only; not approved. No confidence region, block length, conditional-law assumption, mixing-rate condition, multiplicity family, sparse-cell policy or aggregation is selected. No market-data endpoints, tests, confidence intervals, resampling, scripts, workflows, CSVs or Pine code were generated or changed. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — dependence and subsampling assumptions for the primitive-moment route (literature refinement; proposal only)

A candidate sufficient condition for a multivariate CLT of the bounded timestamp-level vector Z_t is strict stationarity plus an Ibragimov-type alpha-mixing summability condition: for some δ>0, Σ_{k≥1} α_Z(k)^{δ/(2+δ)} < ∞, finite (2+δ) moments and nondegenerate long-run covariance in relevant directions. Bounded indicator/count components satisfy the moment condition when per-cell timestamp counts are bounded. This does not establish stationarity, the mixing rate, or nondegeneracy for the crypto data. Cross-cell/category dependencies may make the long-run covariance singular; the limiting quadratic-form distribution and continuity at its target quantile must be checked.

Romano–Shaikh's consecutive-block extension additionally requires the relevant statistic to have the required limit law and block sizes b_n→∞ with b_n/n→0. This is asymptotic and does not choose a practical finite-sample block length. The earlier 83-bar pattern-study selector and 48/96/192 sensitivity lengths are not transferable to this problem. No blocks may cross integrity boundaries without a separate argument.

Finite-window inheritance is conditional: if the underlying market-plus-data-quality process is stationary alpha-mixing and Z_t is a measurable function of a fixed finite window, the transformed vector remains alpha-mixing with a shifted dependence range. The detector's armed state must be proven finite-memory; missingness/integrity state must be represented; and future outcome maturity through 48 bars must be included. These conditions have not been demonstrated for the existing event process. Locally stationary, piecewise-regime or deterministic integrity breaks require another theory.

Sources:
- Ibragimov (1962), “Some Limit Theorems for Stationary Processes,” *Theory of Probability and Its Applications* 7(4), DOI https://doi.org/10.1137/1107036.
- Politis, Romano & Wolf (1999), *Subsampling*, Theorem 3.2.1.
- Romano & Shaikh (2010), Theorem 2.2 and Remark 2.2, DOI https://doi.org/10.3982/ECTA6706.

**Status:** literature refinement only. No mixing rate estimated, stationarity test run, block length selected, subsampling or market-data calculation performed. Proposal remains unapproved; research progress remains 80%.


## 2026-12-29 — detector armed-state dependence audit (read-only code inspection; inference blocker confirmed)

Read-only inspection of:
- `scripts/run-baseline-spot-breakout-simulator.mjs`, `detectSignals()`, lines 65–98, blob `d7d9950e3087cb84daf185a3caf2465c2425bdae`.
- `scripts/run-first-touch-pattern-comparison.py`, `events_for()`, lines 208–220, blob `1c28ace121dde6d465acae8fb58b08485492c3bd`.

Both implementations use recursive UP/DOWN armed flags. A flag becomes false after its breakout event and remains false until a later close returns inside the current Donchian boundary or a data-integrity/non-contiguous segment reset occurs. The state can persist for an unbounded number of bars within a segment. The finite Donchian price lookback does not make the event process a fixed finite-window transform.

Therefore the earlier finite-window alpha-mixing inheritance argument does not directly apply. The full event/category vector includes persistent detector state plus up-to-48-bar forward outcomes. A valid dependence argument must establish mixing/stationarity for an augmented market-plus-armed-state process, or an appropriate finite-approximation/near-epoch-dependence result. Neither is established. Resetting at a fixed age or changing the event detector would change the approved event definition and is not proposed or authorized.

Segment resets make the historical implementation computable but do not prove stationarity or mixing across segments. Code inspection alone cannot establish whether the armed-state process is stationary, mixing, regenerative or sufficiently approximable.

**Status:** read-only source inspection only; scripts not executed or modified; no event ledger, market data, endpoints or inference recalculated. Primitive-moment inference remains proposal-only; research progress remains 80%.


## 2026-12-29 — armed-state regeneration and finite-past approximation review (theory only; proposal)

### 1. What a re-arm event does establish

For each direction and detector configuration, the armed flag is a deterministic recursive state driven by the observed price path. After a breakout it is false; it becomes true again only when the documented close returns inside the applicable current Donchian boundary, or when the existing integrity/segment logic resets the detector.

A re-arm is therefore a **synchronizing time for two copies of the Boolean detector state driven by the same future price path**: if one copy began armed and another began disarmed, then after the first qualifying re-arm both copies are armed, and subsequent flag updates agree as long as they receive the same inputs and reset treatment.

This is useful, but it is not by itself a regenerative time for the full market-plus-detector process. The re-arm does not reset price, volatility, the Donchian input window, market regime, or other market history. The post-re-arm market path need not be independent of the pre-re-arm path. A regenerative process requires a stronger post-time independence / cycle-law property, not merely that one internal Boolean variable is overwritten.

### 2. Exact finite-past coupling bound

For a fixed observed price path, compare:
- the actual recursive armed flag at time t; and
- a truncated copy initialized as armed at time t−m, then updated using the same price inputs and the unchanged detector rules.

If at least one qualifying re-arm occurs during (t−m,t], the two flags agree by that re-arm and remain equal through t. Consequently, for each direction/configuration,

P(actual flag at t differs from m-past initialized flag at t)
≤ P(no qualifying re-arm during the previous m bars).

This is an exact pathwise coupling implication; it does not require independence. It provides a candidate finite-past approximation route. For the complete synchronized vector, a simple union bound across all included flags is available, but may be loose and its dimension/family must be frozen.

The bound is not yet a usable NED or mixing rate. It requires a defensible upper bound on the tail probability of the backward time since the most recent re-arm (equivalently, on the forward waiting time to re-arm under a suitable stationary formulation). A geometric tail would be sufficient for many summability goals, but no geometric tail is assumed or demonstrated. Polynomial or heavier tails may be inadequate for the previously proposed CLT/subsampling conditions.

### 3. Why re-arm is not automatically regeneration

A qualifying re-arm is a stopping time with respect to the observed price history under the detector's filtration, but the following do not follow from that fact:
- the market process after re-arm is independent of its pre-re-arm history;
- post-re-arm cycles are identically distributed;
- the current price/Donchian window belongs to an atom or a suitable small set with a valid splitting construction;
- inter-re-arm times have finite moments or a sufficiently fast tail;
- the process is stationary across integrity segments or market regimes.

Even if an augmented market state were Markov, return of the Boolean component to true would not generally return the entire augmented state to a fixed atom. A Markov-chain regeneration argument would need a justified state-space model and an appropriate atom/minorisation or splitting construction. No such model or construction is established for this project.

### 4. Requirements for a defensible approximation argument

A future theoretical route would need all of the following, not just an empirical count of re-arms:
1. Specify the underlying market/data-quality process and filtration, including the finite Donchian input window.
2. Define the re-arm waiting-time variable separately for UP and DOWN, and for every frozen detector configuration.
3. Establish a tail bound that is valid under the intended validation law, including treatment of conditional history if the claim is conditional on training.
4. Show the bound is sufficiently strong for the chosen approximation norm and the exact CLT / criterion-inference theorem. For bounded indicator components, a probability-of-disagreement bound can control Lp approximation error, but the required summability exponent must be derived from the theorem actually used.
5. Extend the argument to the full timestamp vector, integrity state and up-to-48-bar forward outcomes. The forward horizon adds finite dependence but does not cure an unbounded armed-state memory.
6. Address stationarity or an explicitly justified locally stationary / segmented alternative. Integrity-boundary resets are deterministic data-quality handling, not automatically probabilistic regeneration.

The coupling bound concerns only the Boolean detector state. It does not establish that the underlying price process is stationary or alpha-mixing, that the full event/category vector has a CLT, or that Romano–Shaikh subsampling conditions hold.

### 5. Integrity segments and initialization

The existing detector initializes its flags at segment boundaries. This makes each historical segment's calculation reproducible, but segment starts are not proven draws from a stationary equilibrium distribution. Different segment lengths, missing-slot patterns, shortened candles and market regimes may produce different distributions. Treating each segment start as a regeneration would be unjustified unless the post-start process law is shown to be independent of the preceding segment and appropriately invariant; no such claim is made.

A burn-in argument would also need a bound on the probability that the initialized flag has not been overwritten by a re-arm after m bars. The same tail probability appears. No burn-in length is selected.

### 6. Literature scope and conclusion

Regenerative-process references define regeneration through independence of the post-regeneration process from the past (with an invariant post-time law / cycle structure), not simply an internal state reset:
- Thorisson, “The Coupling of Regenerative Processes,” *Advances in Applied Probability* 15(3), 531–561, DOI https://doi.org/10.2307/1426618. The coupling and convergence results require explicit recurrence-time and distributional conditions.
- Sigman & Wolff, “A Review of Regenerative Processes,” *SIAM Review* 35(2), DOI https://doi.org/10.1137/1035046. Reviews classical independent-cycle regeneration and weaker dependent-cycle extensions.
- Davidson, *Stochastic Limit Theory*, Chapter 17, “Near-Epoch Dependence,” DOI https://doi.org/10.1093/0198774036.003.0017. NED is a quantitative approximation/dependence concept for functions of mixing processes; naming an approximation does not replace proving its error rate.
- Glynn, “Some New Results in Regenerative Process Theory” (1982), Stanford technical report. Discusses mixing and CLTs for regenerative processes under additional cycle conditions.

**Research conclusion:** natural re-arm events are not established regeneration points for the full process. They do provide an exact Boolean-state coupling mechanism and a candidate finite-past approximation inequality. Whether that inequality is useful depends on an as-yet-unproved re-arm waiting-time tail bound and separate assumptions for the market process. The current historical subsampling route therefore remains blocked; do not use the bound as if it were an established rate.

**Status:** literature/theory review only. No re-arm frequencies, waiting-time distributions, market-data calculations, simulation, scripts, workflows, CSVs, event definitions, detector code or Pine code were changed. No fixed-age reset or altered detector is proposed. No regeneration, NED, mixing, stationarity, CLT or inference claim is approved. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — recurrence assumptions and what they do not establish (literature review; proposal only)

### Qualitative recurrence versus a quantitative tail bound

The detector's re-arm condition can be represented as a measurable event A in an augmented stationary state (market inputs plus the finite Donchian window and detector-relevant state), if such a stationary augmented process exists. Under a stationary ergodic measure-preserving model, positive probability μ(A)>0 gives almost-sure recurrence to A. Kac's lemma gives the mean return time under the conditional measure on A as 1/μ(A).

These are qualitative / mean recurrence statements. They do not provide an exponential, geometric, polynomial, or other useful upper bound for
P(no re-arm in the previous m bars).
In particular, finite mean return time when observed from A does not by itself give a useful quantitative tail bound for the age since the last re-arm at an arbitrary stationary time. A tail rate requires additional assumptions about the process and the re-arm set.

A candidate sufficient condition for a geometric tail would be a uniform conditional hazard lower bound: for some ε>0, at every step and every relevant no-rearm history, the conditional probability of re-arm on the next step is at least ε. Iterated conditioning then gives a no-rearm probability bounded by (1−ε)^m. This is a strong assumption; it is not implied by stationarity, ergodicity, or alpha-mixing alone, and is not established for crypto prices or this Donchian re-arm event. A time-varying hazard bound could instead yield a product bound, but it too must be justified uniformly over the intended process law and histories.

### Why existing hitting-time results do not solve this project

Abadi & Saussol (2011), “Hitting and returning to rare events for all alpha-mixing processes,” establish exponential asymptotics for suitably normalized hitting/return times of n-strings as n grows under their stated assumptions. That is not a universal finite-m geometric tail bound for an arbitrary fixed event A, nor does it identify the tail for this detector's re-arm condition. It cannot be imported as the missing rate.

Davidson's NED treatment defines approximation to a mixing base process through a quantitative norm bound on the approximation error. The project has a pathwise Boolean coupling inequality, but it still needs a quantitative bound on the no-rearm probability to turn that inequality into a usable NED size. Naming the process NED without this rate would be circular.

### A possible mathematical bridge, still unverified

Let S_t be the actual binary armed state and S_t^(m) a copy initialized armed m bars ago and updated on the same last-m price inputs. The established pathwise implication is:
P(S_t ≠ S_t^(m)) ≤ P(no re-arm in the preceding m bars).

For any p≥1, since the state difference is bounded by one, this gives
||S_t−S_t^(m)||_p ≤ P(no re-arm in the preceding m bars)^(1/p).
If S_t^(m) is measurable with respect to a finite window of a proposed mixing base process, the best-Lp conditional-expectation projection is no worse than this particular finite-window approximant. Thus a proved tail rate could yield an Lp-NED approximation rate, subject to the exact NED definition and theorem's required rate/summability conditions.

This bridge still requires:
- a justified stationary base process and filtration;
- a valid re-arm event with positive probability under that law;
- a quantitative no-rearm tail bound for the relevant direction/configuration;
- an NED rate strong enough for the intended CLT and criterion/subsampling theorem;
- extension to the synchronized vector, data-integrity state and finite forward-outcome window;
- a treatment of conditional-on-training versus marginal validation law.

Qualitative recurrence only gives eventual forgetting almost surely under the assumed ergodic model. It does not give a uniform rate, a finite burn-in, or the summability needed for inference.

### Literature reviewed

- Kac recurrence / return-time mean: standard Kac lemma under measure-preserving ergodicity. A concise mathematical statement is in the lecture notes “Ergodic Theory,” Theorem 3.6.26: https://www.mat.uc.cl/~giommi/ET_notes_n.pdf (see the theorem around PDF page 60). Another set of notes explicitly observes that Poincaré recurrence gives almost-sure finiteness but says nothing about how large the return time is: https://dornsife.usc.edu/nicolai-haydn/wp-content/uploads/sites/220/2023/06/625Notes18.pdf.
- Abadi, M. & Saussol, B. (2011), “Hitting and returning to rare events for all alpha-mixing processes,” *Stochastic Processes and their Applications* 121(2), 314–323, DOI https://doi.org/10.1016/j.spa.2010.11.001. Its rare n-string asymptotic is not a project-specific fixed-event tail bound.
- Davidson, J. (2021), *Stochastic Limit Theory*, 2nd ed., Chapter 18 “Near-Epoch Dependence,” DOI https://doi.org/10.1093/oso/9780192844507.003.0018. NED is quantitative approximation to a mixing process; its required decay rate must be established.
- Glynn, P. W. (1982), “Some New Results in Regenerative Process Theory,” Stanford technical report: https://web.stanford.edu/~glynn/papers/1982/G82d.html. Regenerative mixing/CLT results depend on additional cycle and recurrence conditions.

**Conclusion:** Stationarity plus ergodicity and positive re-arm probability could justify almost-sure recurrence under a hypothetical model, but not the quantitative rate needed here. Alpha-mixing does not license an assumed geometric tail. The finite-past route remains conditional on an explicit, defensible recurrence-tail assumption; no such assumption is currently justified for this detector.

**Status:** literature/theory review only. No empirical re-arm rate, waiting-time distribution, market-data calculation, simulation, script, workflow, CSV, event definition or detector code was changed. No geometric hazard, stationary market model, NED rate, CLT or inference procedure is approved. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — augmented-state Markov versus physical-dependence framework (comparison; no route selected)

### Question

Can either framework establish the forgetting needed for inference without assuming a geometric tail for the detector's re-arm waiting time? The relevant object is the existing recursive armed-state detector, not a redesigned detector. This is a theory comparison only.

### Route A — finite-dimensional augmented-state Markov model

A finite state sufficient to make the detector recursion Markov would need, at minimum, the market-input state required to predict the next input plus the detector's deterministic memory:
- the relevant recent OHLC/close history or sufficient rolling extrema for the frozen Donchian lookbacks (20/40/55/80);
- UP and DOWN armed flags for each detector configuration;
- ATR state/warm-up information where ATR-based outcomes are included;
- integrity/segment state, including whether a valid transition or reset is occurring;
- any additional variables actually used by the frozen event definition.

If the underlying market-input process were itself finite-order Markov, the finite rolling detector memory could be appended to that state. The resulting augmented process would then be Markov. A latent-regime model is another possible specification, but its latent-state filtering and model assumptions would need separate treatment.

This does not establish that the market process is finite-order Markov. A finite Donchian window makes the detector's price-history dependence finite, but it does not make the next market input conditionally independent of older market history. Augmenting by the entire past always gives a formally Markov history-state, but that is an infinite-dimensional restatement, not a tractable finite-dimensional model.

Even a valid Markov property is insufficient for the desired inference. The augmented chain would still need an invariant law and suitable irreducibility/aperiodicity or Harris recurrence conditions, plus a quantitative convergence/forgetting result. Geometric ergodicity is one possible route. Standard sufficient-condition strategies use drift and minorization/small-set conditions; those conditions are not implied by the Markov property and have not been established for crypto returns or this augmented detector. A Markov-chain CLT also requires conditions on the function being averaged, including appropriate moments; geometric ergodicity is not a universal guarantee for every statistic.

A useful distinction: geometric ergodicity of the *whole augmented chain* could control dependence on an initially different armed flag, because the armed flag is part of the chain state. But merely fitting a transition model, observing frequent re-arms, or demonstrating that the flag is deterministic conditional on prices does not prove geometric ergodicity. If the model has persistent/absorbing regimes or heavy-tailed return-to-coupling times, the needed rate may be slower or absent.

The price level itself may be nonstationary. A candidate state would likely model returns or normalized price history rather than raw price level, while preserving the exact rolling comparisons needed by the event detector. This is a modelling choice requiring validation, not an automatic solution.

### Route B — causal physical-dependence framework

Wu (2005) represents a stationary causal process as X_t = G(..., epsilon_{t-1}, epsilon_t), with iid innovations, and measures the Lp effect on X_t of replacing a past innovation by an independent copy. Summability or other quantitative decay conditions on these physical-dependence coefficients support limit theory for specified statistics. This framework can be useful even when strong/alpha mixing is difficult to establish.

For the market-input vector alone, a candidate physical-dependence analysis would need:
- a defensible stationary causal innovation representation for the relevant returns/OHLC-derived inputs;
- finite moments for the variables/statistics used;
- a quantitative decay bound for the market-input dependence coefficients strong enough for the intended theorem.

The armed flag adds a separate obstacle. Replacing a remote innovation can alter a past breakout and hence the flag. If the two coupled market-input paths subsequently become identical, a common qualifying re-arm synchronizes the two flags. But under a general causal market model the two market-input paths need not become exactly identical: their difference may merely decay. Therefore the previous same-input pathwise inequality cannot simply be reused unchanged. A valid bound for the flag's physical-dependence coefficient must control both (i) residual differences between the coupled market paths and (ii) the probability/time until a common re-arm or another proven state-contraction event. Without that joint control, the flag can retain a remote innovation's influence even when the market-input physical-dependence coefficients themselves decay quickly.

Thus physical dependence may avoid an alpha-mixing assumption for the market inputs, but it does not automatically solve the recursive armed-state memory. A summable coefficient for the complete event/state vector must be demonstrated, not inferred from a coefficient for returns alone.

### Side-by-side assessment

| Issue | Augmented-state Markov | Physical dependence |
|---|---|---|
| Main modelling burden | A defensible finite-dimensional transition law for market inputs | A defensible causal representation with iid innovations |
| Detector memory | Add finite rolling inputs, flags and integrity state to the Markov state | Treat the flag/event vector as a causal functional and bound its remote-innovation effect |
| Quantitative forgetting | Ergodicity/mixing rate for the complete augmented chain | Decay/summability of dependence coefficients for the complete output vector |
| Typical proof route | Invariant law, recurrence/aperiodicity, drift/minorization or coupling, then statistic-specific CLT conditions | Coupled-innovation bounds, moment conditions and theorem-specific coefficient decay |
| Main failure mode | Market process not finite-order Markov, or augmented chain lacks adequate ergodicity | Flag retains remote-shock influence until common re-arm; market path coupling may only be approximate |
| What it does not permit | Assuming Markov property implies geometric mixing | Assuming market-return decay automatically transfers to recursive flags |

### Current assessment

Neither route currently qualifies as a justified inference framework for the actual detector.

- The augmented-state Markov route is conceptually cleaner for the detector recursion because the armed flag is an explicit state coordinate. It would become a viable candidate only if a credible finite-dimensional market transition model and a suitable quantitative ergodicity/coupling result can be justified for the entire augmented state.
- The physical-dependence route is more flexible about the market-input dependence class, but its key coefficient must include the armed flag. That coefficient still needs a quantitative common-rearm/contraction argument in the coupled market paths; the old no-rearm tail issue therefore reappears in a more general form.
- Neither route can be selected from the historical sample merely because one fitted model appears to have short memory. Model specification, stability across regimes/assets, and out-of-sample diagnostics would be needed; diagnostics alone would not prove the theorem's assumptions.

**Provisional research judgement:** retain both as theoretical alternatives, with the augmented-state Markov route the more direct next specification exercise and physical dependence as a complementary route if a causal innovation model is defensible. Do not treat either as approved, do not claim a CLT or valid confidence procedure, and do not resume inferential interpretation of the existing 768-cell results on this basis.

### Literature reviewed

- Wu, W. B. (2005), “Nonlinear system theory: Another look at dependence,” *PNAS* 102(40), 14150–14154, DOI https://doi.org/10.1073/pnas.0506715102. Introduces physical/predictive dependence for stationary causal processes and develops limit theory under quantitative dependence conditions. Full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC1242319/.
- Wu, W. B. (2009), “An asymptotic theory for sample covariances of Bernoulli shifts,” *Stochastic Processes and their Applications* 119, 453–467. Illustrates summable physical-dependence conditions for specific limit results: https://doi.org/10.1016/j.spa.2008.02.008.
- Geyer, C. J. (2023), “Geometric Ergodicity and the Markov Chain CLT,” lecture notes. Defines geometric ergodicity and notes the additional moment/function conditions and difficulty of proving it: https://www.stat.umn.edu/geyer/8054/notes/geometric.html.
- Jones, G. L. (2004), “On the Markov chain central limit theorem,” *Probability Surveys* 1, 299–320. Reviews convergence rates, drift/minorization and CLT conditions: https://www.stat.rice.edu/~dcox/Stat552/Mcmc/JonesProvSurv2004.pdf.

**Status:** theoretical comparison only. No market-data analysis, simulation, model fit, script, workflow, CSV, event definition, detector code or Pine code changed. No Markov model, causal innovation model, drift/minorization condition, dependence rate, CLT or inference procedure is approved. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — finite-dimensional Markov state sufficiency audit (theory review; no model selected)

### Question

What would a genuinely finite-dimensional Markov state have to contain for the existing multi-asset detector and first-touch outcomes, and does the current OHLC dataset identify such a state without adding a market-model assumption?

### Detector state can be made finite; market state is the unresolved component

A sufficient augmented state can be separated into four layers:

1. **Market transition state, M_t.** This must be sufficient for the conditional joint distribution of the next 4H OHLC inputs across the assets being modelled. It must capture whatever return, volatility, regime, jump and cross-asset information the chosen market model requires. This is the unresolved stochastic component; the historical OHLC files do not, by themselves, specify a unique finite-dimensional M_t.
2. **Donchian memory, D_t.** The maximum frozen lookback is 80 bars. Retaining the rolling high/low history over the required 80 completed bars (or an exactly equivalent expiry-aware extrema data structure) is sufficient to update all 20/40/55/80 boundaries. Include the UP and DOWN armed flags for every configured lookback. The flags are deterministic state coordinates once the price inputs and detector update rule are fixed.
3. **ATR state, V_t.** If the first-touch outcome process is included, retain the Wilder ATR(14) recursive value and its initialization/warm-up status. The ATR recursion can be updated from the next valid OHLC bar; it does not require pretending that the market itself has finite memory.
4. **Integrity state, Q_t.** Retain per-asset validity/segment status and the prescribed reset/warm-up conditions. These resets are deterministic data-integrity operations. They are not random regeneration events and do not create a common stationary invariant law.

For a joint timestamp inference procedure, M_t and the detector/output state must represent the cross-asset market vector, not four independent chains by default. Separate single-asset Markov fits would not, without additional assumptions, represent the synchronized cross-asset dependence used by the frozen simultaneous-inference design.

The 24/48-bar first-touch outcomes are future-path functionals of the OHLC process. They should be treated as finite-horizon rewards/labels generated over the next 24 or 48 transitions (or as delayed observations when indexed causally), not inserted into the time-t state as if their future values were already known. The 48-bar horizon adds finite look-ahead dependence; it does not resolve the armed flag's historical memory or establish a market transition law.

### Candidate market-state families — none selected

The following are possible model classes, not approved methods or findings:

- **Finite-order observed-return model:** use a predeclared number of lagged return/range variables as M_t and specify the conditional joint OHLC law. The lag order is an assumption to be selected and tested; passing a finite set of residual-dependence diagnostics does not prove that all older history is irrelevant.
- **Conditional-volatility model:** include a recursively updated volatility state (for example, a specified conditional-variance recursion) with the required return lags. This can create a finite-dimensional Markov representation under that model's exact assumptions. It still needs a defensible innovation law, stability and moment conditions, and a suitable model for OHLC high/low ranges rather than close returns alone.
- **Latent-regime / stochastic-volatility model:** include the latent regime/volatility state and, where necessary, its filtering distribution. A finite-regime hidden Markov specification can yield a finite-dimensional posterior-probability recursion under a specified transition/emission model and known parameters; that is a model-based sufficient statistic, not evidence that the observed market series is intrinsically finite-order Markov. Parameter uncertainty, filtering approximation and regime misspecification remain.

No one of these is preferred from the present evidence. Choosing one because it is convenient or because it fits the sample well would move the unverified assumption into the model specification rather than solve it.

### What would be required before a Markov route could support inference

A candidate would need all of the following, specified before fitting:

- exact state vector and update timing, including whether inputs are close returns, full OHLC ranges, volume (not currently promoted), latent variables and cross-asset terms;
- a transition/emission law and innovation assumptions, with parameters estimated using training data only;
- a defensible stationary or explicitly time-varying formulation, including treatment of market-regime changes and the deterministic integrity-segment resets;
- an invariant distribution and appropriate irreducibility/aperiodicity or Harris recurrence conditions for the complete augmented state;
- a quantitative convergence/coupling rate for that complete state (geometric, polynomial or another theorem-compatible rate), not just for returns or a fitted latent market component;
- moment and function conditions for the exact timestamp-level statistics and the intended CLT/criterion-inference procedure;
- diagnostics capable of falsifying the proposed model: residual and conditional-dependence checks, conditional OHLC calibration, regime stability, cross-asset dependence checks and sensitivity to predeclared alternative state specifications;
- a separate argument that the armed flags, integrity state and 24/48-bar outcome vector are covered by the state and theorem.

Jones (2004) makes the distinction explicit: Harris ergodicity gives convergence, but the rate requires additional conditions; geometric and polynomial drift/minorization conditions are sufficient routes in particular settings, and the CLT also imposes conditions on the statistic/function. A Markov property alone is not a CLT or a rate. See DOI https://doi.org/10.1214/154957804100000051, especially Sections 2 and 4.

Diagnostics can expose misspecification but cannot prove a finite-order Markov property or establish a uniform geometric-ergodicity bound from a finite historical sample. The current four-asset OHLC dataset also has integrity-segment boundaries and exposed chronological partitions; it is not a controlled sample from a known invariant law. No fitted transition kernel, stationarity claim or ergodicity theorem is available.

### Physical-dependence cross-check

Wu (2005) defines physical dependence by coupling a stationary causal process driven by iid innovations and measuring the Lp change in an output when an innovation is replaced by an independent copy. The coefficient is about the output being studied, not merely an upstream input. Therefore a rapidly decaying coefficient for close returns would not establish a rapidly decaying coefficient for the detector's armed-state/event vector. The detector output needs its own coupled-innovation bound, including changes to Donchian triggers, armed-state persistence and the resulting forward labels. See DOI https://doi.org/10.1073/pnas.0506715102.

This confirms the earlier comparison: physical dependence is a possible alternative dependence language for the market component, but it is not a shortcut around proving forgetting for the complete detector output.

### Conclusion and next research gate

The exact detector memory can be represented in a finite state, but **no defensible finite-dimensional stochastic market state is currently identified or approved**. The Markov route is therefore not ready for model fitting or inference. The next theoretical gate is to compare candidate market-state model classes against the full OHLC, cross-asset and armed-state requirements, and write a falsification plan before any fit. If no candidate can justify the state and rate assumptions, retain the historical inferential block rather than force a Markov model.

**Status:** specification/sufficiency audit only. No market-data analysis, model fit, simulation, script, workflow, CSV, event definition, detector code or Pine code changed. No finite-order Markov order, GARCH/stochastic-volatility/latent-regime model, transition law, parameter, invariant distribution, drift/minorization condition, dependence rate, CLT or inference procedure is approved. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — candidate market-state model families and falsification plan (comparison; proposal only)

### Purpose

The preceding state audit found that the detector's deterministic memory is finite, but the stochastic market state is not identified. This section compares plausible model families and sets out what would have to be falsified before any model could be considered. It does not select a model or authorize fitting.

### Candidate family comparison

| Candidate family | Possible market state | Strength for this problem | Main limitation / failure point |
|---|---|---|---|
| Finite-lag return model with conditional volatility (AR(p)-GARCH-type) | Required return lags, lagged innovations, recursively updated conditional variance, plus the detector state | Most direct finite-dimensional observed-state candidate; conditional variance recursion is explicit | Must specify the conditional OHLC/range distribution, not only close returns; innovation tails/asymmetry and cross-asset dependence may be misspecified; stationarity and moments are parameter-dependent |
| Asymmetric/heavy-tailed conditional-volatility extension | As above, with an explicitly specified asymmetric variance recursion and/or heavy-tailed innovation law | Can address leverage/asymmetry and tail behavior omitted by a simple symmetric Gaussian model | More parameters and estimation uncertainty; improved in-sample fit does not establish a valid transition rate or CLT |
| Latent stochastic-volatility model | Latent log-volatility state and any return/observation lags, plus a filtering distribution | Represents volatility as a persistent latent process rather than a deterministic function of past squared returns | Observed returns are emissions, not the latent Markov state; filtering distributions are generally not finite-dimensional exact sufficient statistics except in special model families; particle-filter approximation adds numerical and Monte Carlo error |
| Finite-state regime-switching / hidden Markov model | Latent regime plus the K-dimensional filtered regime-probability vector; regime-specific emission/volatility state if required | Explicitly represents a small number of latent regimes; finite-state filter can be recursively updated under a specified transition/emission model | Regime count and emissions are assumptions; filtered state is model-dependent; regime-switching GARCH stationarity is not automatic and requires model-specific conditions; cross-asset regimes may greatly increase dimension |

The classical GARCH formulation was introduced as a recursive conditional-variance model; the original paper discusses stationarity conditions and the use of squared-residual autocorrelation for checking the variance specification. These are model-specific properties, not a general guarantee that any fitted GARCH state is geometrically ergodic. See Bollerslev, “Generalized Autoregressive Conditional Heteroskedasticity,” DOI https://doi.org/10.1016/0304-4076(86)90063-1 (reprint page: https://www.sciencedirect.com/science/article/abs/pii/S0304407623000477).

For a finite-state HMM, the hidden regime follows a transition model and observations follow a regime-conditional emission model; the forward filter recursively updates the posterior distribution over the finite hidden states. That posterior vector is a finite-dimensional model-based belief state. It is not proof that the observed OHLC series itself is finite-order Markov. See the HMM filtering derivation at https://www.cs.cmu.edu/~15281/coursenotes/hmm_pf/index.html.

Regime-switching GARCH needs particular caution: Abramson & Cohen (2007) derive stationarity conditions for specific variants and explicitly address the state-dependent conditional-variance recursion. The existence of a finite regime chain alone is not a stationarity proof for the full switching-volatility process. DOI https://doi.org/10.1017/S0266466607070211.

### Falsification plan before any fitting

If model fitting is separately authorized later, the following sequence should be frozen first. Failure at an earlier gate stops promotion; adding complexity is not an automatic remedy.

1. **Data and target gate.** Freeze the exact DATA-01-admitted OHLC inputs, asset universe, 4H timing, detector configurations, and whether the model must predict close returns only or the full joint OHLC/range distribution. The current first-touch outcomes depend on highs and lows, so a close-only model is inadequate unless an independently justified range model is added.
2. **State sufficiency gate.** Write the exact state vector and transition equations. Verify that the next joint market-input distribution is conditionally determined by the proposed state under the model. Include cross-asset dependence needed for synchronized inference; do not assume four independent markets.
3. **Training-only estimation gate.** Estimate parameters and choose any lag order, innovation distribution or regime count using training data only. Freeze them before validation. Record convergence failures, boundary estimates, initialization sensitivity and parameter uncertainty.
4. **Conditional-distribution diagnostics.** Test standardized-residual serial dependence and squared-residual dependence; test conditional tail calibration and predictive-distribution calibration; inspect conditional coverage of high/low ranges and first-touch-relevant path features. A model that predicts close returns acceptably but fails on intrabar ranges is not adequate for first-touch outcomes.
5. **Cross-asset diagnostics.** Check residual contemporaneous and lagged dependence, joint-tail behavior and stability of the fitted dependence structure. If a joint model is not fitted, explicitly limit claims to per-asset results and do not use it to justify synchronized multi-asset inference.
6. **Regime/stability diagnostics.** Check parameter and residual stability across the chronological training/validation eras and across integrity segments. A regime model must show that its inferred regimes are reproducible and not merely encoding a few historical episodes. Validation remains exposed historical data, not a fresh holdout.
7. **Theorem-assumption gate.** For the exact fitted model class, establish the relevant stationarity/invariant-law conditions, irreducibility/aperiodicity or Harris recurrence where applicable, quantitative convergence/forgetting rate, and statistic-specific moment/CLT conditions. Numerical diagnostics cannot substitute for this mathematical argument.
8. **Detector-coupling gate.** Under the specified model, couple copies with different initial armed flags but common subsequent innovations/market path. Derive or bound the probability that the complete detector/event state has not synchronized by m bars, for every direction and frozen lookback. A model-implied tail is conditional on the model being adequate; it is not empirical proof of the real-market tail.
9. **Estimation-uncertainty gate.** Determine whether the intended inference is conditional on fixed true parameters or accounts for estimated transition parameters. If parameters are estimated, their uncertainty and model-selection step must be included in the inferential design; treating fitted parameters as known is not automatically valid.
10. **Prospective gate.** Only after the preceding gates pass should a newly timestamped prospective period be considered. Existing validation/recent partitions are exposed and cannot be relabelled as untouched holdout data.

### What the literature does and does not establish

- Jones (2004) distinguishes Harris ergodicity from a quantitative convergence rate and gives drift/minorization conditions that can establish geometric or polynomial rates in particular models. Its CLT results also impose function/moment conditions. This supports the theorem-assumption gate, not a shortcut based on merely writing a Markov transition equation. DOI https://doi.org/10.1214/154957804100000051.
- Bollerslev's GARCH paper provides a recursive conditional-variance family and model-specific stationarity/testing discussion. A fitted GARCH recursion is a candidate state model, not a universal proof of stationarity, geometric ergodicity or a CLT.
- Abramson & Cohen (2007) show that even Markov-switching GARCH stationarity requires a dedicated analysis for the specified variants. A finite-state regime process does not automatically confer stationarity on its coupled volatility recursion.
- The HMM forward algorithm supplies a recursively updated finite-state posterior under the assumed transition and emission model. It does not validate those assumptions against the market data or eliminate parameter uncertainty.

### Assessment

No model family can currently be promoted. A simple conditional-volatility model is the most transparent first *candidate to falsify* if a model route is later authorized, because its state recursion can be written explicitly. This is not a recommendation to fit it now: the full OHLC distribution, cross-asset dependence, stationarity/rate conditions and armed-state coupling remain unresolved. A latent-regime model should not be added merely to make historical regimes look explainable; it needs independent predictive and stability justification.

The next gate is a written, model-specific state/transition specification and a predeclared falsification checklist. If the required stochastic and inferential conditions cannot be defended, retain the current block on historical CLT/subsampling inference and do not force a parametric route.

**Status:** literature/model-family comparison and proposed falsification design only. No market-data analysis, model fit, simulation, parameter estimation, script, workflow, CSV, event definition, detector code or Pine code changed. No AR/GARCH, asymmetric volatility, stochastic-volatility or regime-switching model, lag order, regime count, innovation law, transition kernel, stationarity condition, dependence rate, CLT or inference procedure is approved. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — conditional-volatility state equations and OHLC bridge (specification audit; not approved)

### Scope

This is a mathematical specification exercise for a possible finite-dimensional Markov candidate. It does not authorize estimation, model selection, simulation or inference. BTC/ETH/BNB remain the core assets; SOL remains supplemental. The detector, event identities, first-touch definitions, data partitions and DATA-01 rules are unchanged.

### Layer 1 — parsimonious joint close-return volatility candidate

Let k=4 assets be indexed by i and let r_t be the k-vector of close-to-close log returns on a valid synchronized 4H timestamp. A simple VAR(1)-DCC-GARCH(1,1) candidate is:

r_t = c + Φ r_{t-1} + ε_t,

ε_t = D_t R_t^(1/2) z_t,

D_t = diag(√h_{1,t}, …, √h_{k,t}),

h_{i,t} = ω_i + α_i ε_{i,t-1}² + β_i h_{i,t-1},

u_t = D_t^(-1) ε_t,

Q_t = (1−a−b) Q̄ + a u_{t-1}u_{t-1}' + b Q_{t-1},

R_t = diag(Q_t)^(-1/2) Q_t diag(Q_t)^(-1/2).

Here Q̄ is a positive-definite target correlation matrix; the usual candidate restrictions include ω_i>0, α_i≥0, β_i≥0 and a,b≥0 with a+b<1. These are familiar parameter restrictions for a conventional specification, not a complete stationarity theorem for this project. The standardized innovation vector z_t would have mean zero, identity covariance and a predeclared joint distribution (for example, Gaussian or standardized multivariate Student-t with finite second moment). No innovation law is selected.

The stochastic market state for this layer can be written as (r_t, ε_t, h_t, Q_t), together with fixed parameters. Given the specified innovation law and parameters, this is a finite recursive state. It represents contemporaneous and time-varying cross-asset close-return dependence; it does not assume BTC, ETH, BNB and SOL are independent.

The DCC decomposition H_t=D_t R_t D_t is a parsimonious way to separate marginal conditional variances and conditional correlations. Its appeal is computational feasibility compared with unrestricted multivariate covariance parameterizations. It remains a candidate, not a finding that DCC is adequate here. See Engle's original DCC paper and the multivariate-volatility literature: https://escholarship.org/uc/item/56j4143f; https://doi.org/10.1002/jae.842.

### Layer 2 — the missing OHLC observation kernel

Close returns alone cannot generate the approved first-touch labels. For each asset, define observable candle geometry relative to the previous close C_{t−1}:

g_t = log(O_t/C_{t−1})  (open gap),

r_t = log(C_t/C_{t−1})  (close return),

ℓ_t = log(H_t/L_t)      (log high-low range),

z_t = (C_t−L_t)/(H_t−L_t)  (close location within the range, when H_t>L_t).

Given C_t, ℓ_t and z_t, the high and low can be reconstructed as:

L_t = C_t / [1 + z_t(exp(ℓ_t)−1)],

H_t = exp(ℓ_t) L_t.

The open is O_t=C_{t−1}exp(g_t). The conditional OHLC distribution must be supported only on geometries satisfying L_t≤min(O_t,C_t) and H_t≥max(O_t,C_t), with explicit handling for zero-range candles (H_t=L_t), which make z_t undefined. The support restriction matters: an unconstrained Gaussian model for arbitrary transformed OHLC components can generate impossible candles.

A complete candidate therefore needs a joint conditional observation kernel for (g_t, r_t, ℓ_t, z_t) across assets, conditional on the previous state and with the OHLC feasibility constraints enforced. It must capture dependence between close returns, open gaps, ranges, close locations and cross-asset shocks. One possible architecture is to couple the return-volatility layer to a range/location kernel with its own finite recursive parameters ψ_t:

p(OHLC_t | C_{t−1}, market_state_{t−1})
 = q_{ψ_t}(g_t,r_t,ℓ_t,z_t),

where q has support restricted to valid OHLC geometry and ψ_t has an explicitly specified finite update ψ_{t+1}=F(ψ_t, OHLC_t, r_t). This notation states the required object; it is not yet a chosen or fully specified distribution. In particular, no range recursion, endpoint/zero-range treatment, cross-component copula, or cross-asset tail dependence model has been selected.

Range-based DCC research demonstrates that high/low information can be incorporated into conditional variance/correlation modelling and may improve covariance forecasts in some datasets. That does not provide a ready-made OHLC path law for this crypto first-touch problem; the proposed joint kernel still needs its own specification and tests. See Fiszeder, Fałdziński & Molnár (2020/2023): https://doi.org/10.1016/j.jempfin.2019.08.004 and https://doi.org/10.1016/j.jempfin.2022.12.007.

### Layer 3 — deterministic detector and outcome state

Append the already audited deterministic state without changing its rules:

- the rolling OHLC history or expiry-aware extrema needed for Donchian lookbacks 20/40/55/80;
- each UP/DOWN armed flag for every frozen configuration;
- Wilder ATR(14) value and warm-up state for first-touch barrier construction;
- per-asset integrity/segment status and prescribed reset state.

Call this combined deterministic state D_t. The complete candidate state would be:

X_t = (r_t, ε_t, h_t, Q_t, ψ_t, D_t).

If the OHLC kernel is not finite-recursive, then X_t is not a demonstrated finite-dimensional Markov state. If integrity boundaries/reset rules are externally imposed by data availability rather than generated by the model, the analysis must condition on the observed valid segments or explicitly model the observation/missingness mechanism; a reset cannot be treated as a stochastic regeneration event by declaration.

The 24/48-bar first-touch outcomes remain future-path functionals generated from successive OHLC draws. They are not included as known time-t state variables. Their finite horizon does not remove the recursive armed-state memory.

### Parameter and theorem conditions still missing

Even after q_ψ is specified, the following are separate proof obligations:

1. Existence of a stationary/invariant law for the joint return-volatility-correlation-range state, under explicit parameter and innovation assumptions.
2. A quantitative ergodicity/coupling rate for that full state, not merely for univariate conditional variances.
3. Adequate moments for the actual timestamp-level event/category statistics and the intended CLT or criterion-inference theorem.
4. A detector-state coupling result that includes Donchian triggers, armed flags, ATR and OHLC path outcomes.
5. Correct treatment of integrity segmentation and the conditional training/validation design.
6. Parameter-estimation uncertainty and any two-step estimation uncertainty for the marginal-volatility and correlation components.
7. Cross-asset tail calibration and conditional OHLC support/calibration, not only linear residual correlation.

The restrictions a+b<1 and α_i+β_i<1 sometimes used in simple specifications are not, by themselves, a complete proof of geometric ergodicity for this multivariate augmented process, nor do they establish the detector's coupling rate. The exact theorem must match the exact model, innovation law and statistic.

### Falsification questions before any fitting

- Does a close-return VAR(1)-DCC layer remove material linear and nonlinear serial dependence from standardized residuals and their squares, consistently across the chronological eras?
- Does it reproduce contemporaneous and lagged cross-asset dependence and joint-tail behavior, rather than merely pairwise average correlations?
- Can a constrained OHLC kernel reproduce open gaps, high-low ranges, close locations, zero-range candles and their joint dependence without assigning mass to impossible OHLC tuples?
- Does the joint model reproduce empirical first-touch-relevant path properties at the 24/48-bar horizons, without using future data at forecast time?
- Are fitted state parameters stable enough across training/validation eras and integrity segments to support the intended conditional law?
- Can the exact parameterized process be shown to possess an invariant law and a usable quantitative convergence rate?
- Can two copies with different initial detector flags be coupled under common future innovations, with a provable bound for synchronization of the entire detector/output state?

A diagnostic pass is necessary for model adequacy but is not a proof of Markov sufficiency, stationarity, geometric ergodicity or a CLT. Failure of the OHLC kernel or theorem-assumption gate means the Markov route remains unavailable; do not silently fall back to close-only returns for first-touch inference.

### Conclusion

The return-volatility-correlation layer has a clear finite recursive candidate state. The full OHLC layer does not yet have a selected or fully specified feasible-support conditional law. Therefore the combined state X_t is only an architecture sketch, not a completed Markov model. It cannot currently justify historical confidence intervals, CLT inference or the prior 768-cell subsampling results.

The next research task is to compare feasible OHLC observation-kernel designs (joint parametric density versus marginal distributions plus a dependence copula), with explicit zero-range and support handling, and determine which can be mathematically specified without excessive parameters. Do not fit either design before that comparison and a separate authorization.

**Status:** equation/specification audit only. No data, model, parameter, fit, simulation, script, workflow, CSV, event definition, detector code or Pine code changed. No VAR(1)-DCC-GARCH, innovation distribution, OHLC kernel, range recursion, copula, stationarity condition, dependence rate, CLT or inference procedure is approved. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — OHLC joint-density versus marginal-copula architecture comparison (design audit; not approved)

### Scope and decision boundary

This comparison addresses the missing conditional OHLC observation kernel in the preceding state-equation audit. It compares (A) a single joint parametric conditional distribution over candle geometry and (B) conditional marginal distributions joined by a copula. It does not select a family, estimate parameters, fit a model, run simulations, or authorize any code/data/workflow changes. The purpose is to establish the mathematical support requirements and compare dimension, dependence assumptions, estimation burden and falsification risks.

### First: use a candle parameterization that cannot create impossible OHLC bars

For one asset, let the previous close be C₋, and define:

- g = log(O/C₋), the open gap;
- r = log(C/C₋), the close return;
- a = log(min(O,C)/L), the lower-wick log extension;
- b = log(H/max(O,C)), the upper-wick log extension.

By construction a ≥ 0 and b ≥ 0. Reconstruct the candle by:

O = C₋ exp(g),   C = C₋ exp(r),

L = min(O,C) exp(−a),   H = max(O,C) exp(b).

This guarantees L ≤ min(O,C) and H ≥ max(O,C), with H ≥ L. Its log high-low range is |g−r|+a+b. A zero-range candle occurs exactly when g=r and a=b=0. Thus the model can represent wickless candles (a=0 or b=0), candles with a nonzero body but no wicks, and the degenerate zero-range case without assigning probability to geometrically impossible OHLC tuples.

This parameterization is an algebraic representation, not a statistical distribution. A statistical kernel still needs support a,b≥0 and an explicit mixed/atom treatment for exact zero-wick and zero-range observations. A plain continuous density on transformed coordinates assigns zero probability to exact boundary atoms; blindly applying log(a) or log(b) also fails at zero. Price tick-size/rounding and data precision must be considered rather than silently smoothing away observed zeros.

For k=4 assets, the per-timestamp geometry vector is:

Yₜ = (gᵢ, rᵢ, aᵢ, bᵢ : i ∈ {BTC, ETH, BNB, SOL}) ∈ ℝ⁸ × [0,∞)⁸,

so there are 16 scalar components before any latent mixture indicators or additional state variables. BTC/ETH/BNB remain the core assets and SOL supplemental. A complete kernel must be conditional on the prior finite market state and capture both within-candle and cross-asset dependence. The 16-dimensional vector is a one-step observation vector, not by itself a proof of a finite-dimensional Markov process; any time-varying distribution parameters must have explicit finite updates.

### A. One joint parametric conditional distribution

Write a candidate kernel as:

p(Yₜ | Xₜ₋₁) = f_{θₜ}(Yₜ),

where its support is exactly ℝ⁸ × [0,∞)⁸, with explicit boundary atoms/mixture components where required. θₜ must either be fixed or updated by a specified finite recursion. A direct multivariate family could encode all cross-component and cross-asset dependence in one object.

**Strengths**
- One joint likelihood directly represents the joint candle geometry; it avoids stitching separately estimated margins to a dependence model.
- A structured multivariate family (for example, a low-rank/factor or sparse conditional construction) can impose a compact dependence structure.
- Joint simulation produces complete multi-asset candles in one draw, which is useful for checking first-touch paths and synchronized market-time dependence.
- If a suitable family is correctly specified, the transition/state description can be conceptually direct.

**Limitations**
- An unconstrained Gaussian or Student-t law on raw (O,H,L,C), or on unconstrained transformed coordinates, is not acceptable: it can generate impossible OHLC combinations or negative wick extensions. The support transformation and boundary mixture are mandatory.
- A fully unrestricted 16-dimensional covariance matrix alone has 16×17/2 = 136 distinct covariance entries, before means, marginal scales, tail/skew parameters, dynamic recursions, or mixture probabilities. This illustrates the parameter burden; it is not a claim that every joint model needs 136 free parameters.
- A compact elliptical family may be too restrictive for asymmetric upper/lower tails, different dependence between gaps/ranges/body returns, or conditional tail co-movement. A more flexible joint family can rapidly lose parsimony.
- The likelihood and diagnostics can be sensitive to the mixed boundary observations and the exact treatment of price ticks/rounding.
- A good in-sample joint likelihood does not establish stationarity, quantitative ergodicity, detector-state coupling, or a CLT.

**Assessment:** mathematically possible and potentially the cleanest one-step specification if a genuinely suitable constrained family is found. At present there is no identified low-parameter family with demonstrated support, boundary handling and tail adequacy for this data. A generic multivariate normal/t distribution is not an acceptable default.

### B. Conditional marginals plus a dependence copula

For continuous components, Sklar's representation writes:

Fₜ(y₁,…,y₁₆ | Xₜ₋₁)
 = C_{ηₜ}(F₁,ₜ(y₁|Xₜ₋₁), …, F₁₆,ₜ(y₁₆|Xₜ₋₁)).

The corresponding density, where it exists, is the copula density times the product of the 16 conditional marginal densities. The margins can be selected for each component's scale, skew, tails and nonnegative support; the copula separately models dependence. For a,b and exact zero observations, this must be extended to mixed/discrete-continuous margins or a hurdle/atom construction. The usual continuous-density formula cannot simply be applied unchanged to atoms.

**Strengths**
- Marginal tail and support choices can be tailored to each variable rather than forcing every component into one common elliptical shape.
- Dependence can be chosen separately: a parsimonious elliptical copula is one baseline; asymmetric or tail-dependent pair copulas/vines are more flexible alternatives.
- Staged estimation can reduce computational burden and make marginal misspecification distinguishable from dependence misspecification. It introduces two-step parameter uncertainty that must be carried into any later inference.
- The copula gives a clear way to test whether cross-asset extremes and within-candle components co-move more strongly than linear correlation suggests.

**Limitations**
- A simple Gaussian copula has no asymptotic tail dependence; a Student-t copula imposes symmetric tail dependence. Either may be wrong for asymmetric crypto selloffs, upside gaps, or high-range co-movement.
- A full regular vine over 16 components has 16×15/2 = 120 pair-copula terms. This is a count of possible edges, not necessarily the number retained in a truncated/sparse model. Choosing tree structure, pair-copula family, parameters and conditional distributions creates substantial selection and estimation burden.
- The common simplifying assumption makes higher-tree conditional copulas independent of their conditioning values. This improves tractability but may be false; allowing conditional copulas to vary with conditioning values adds dimension and estimation difficulty.
- A copula cannot repair invalid marginal support: the margins still need to encode a,b≥0 and boundary atoms correctly. The dependence model also needs to preserve valid joint candle reconstruction.
- Tail dependence and asymmetric dependence require diagnostics, not a family selected because it is popular. Weak dependence and limited tail observations make family discrimination difficult.
- Two-step marginal/coplan estimation uncertainty, model selection and any time-varying copula parameters must be included in the full inference/state argument.

**Assessment:** more modular and adaptable than one rigid joint family, but a full unconstrained vine is likely excessive for the 16-dimensional one-step vector and the available historical sample. A parsimonious structured copula could be a candidate only if diagnostics justify its assumptions and the mixed-boundary issue is solved. A constant/simplified copula must not be assumed valid merely to keep the model finite.

### Side-by-side conclusion

| Criterion | Joint parametric kernel | Marginals + copula |
|---|---|---|
| OHLC geometry | Valid only with constrained parameterization/support and boundary atoms | Same requirement; copula alone does not enforce candle geometry |
| Marginal flexibility | Depends on joint family; often coupled | High; margins can differ by component |
| Dependence flexibility | Depends on joint family; compact families can be restrictive | High with vines/factor copulas, but complexity rises |
| Parameter burden | Potentially high; 136 covariance entries in an unrestricted 16-D elliptical example | 16 margins plus dependence; up to 120 pair-copula edges in a full vine |
| Estimation | One joint likelihood; may be difficult with mixed support | Often staged; modular but adds two-step uncertainty |
| Main hidden assumption | Joint family and support/mixture specification are adequate | Margins, copula family, vine structure and any simplifying assumption are adequate |
| Markov-state implications | Must recursively update all dynamic joint parameters | Must recursively update marginal and dependence parameters; finite dimension is not automatic |
| Current status | Not selected or fitted | Not selected or fitted |

### Research judgement and next falsification gate

Neither architecture is currently defensible as a selected model. The joint route has the advantage of one coherent joint law but no demonstrated low-dimensional family that handles all support and tail requirements. The copula route has better modularity, but a full vine is likely too parameter-intensive, while a simplified/elliptical copula could impose unverified tail and conditional-dependence assumptions.

The most defensible next step is not to fit either model. It is to write a small set of *restricted candidate specifications* for comparison, with the exact same 16-dimensional feasible candle representation and mixed-boundary treatment. Before any fitting is separately authorized, the protocol should specify:
1. which components are continuous and which have boundary atoms, including zero-range and zero-wick handling;
2. whether the candidate dependence structure is across all 16 components, factor-structured, asset-blocked, or otherwise sparse;
3. how conditional dependence changes with volatility/state and how any simplifying assumption will be tested;
4. which lower/upper joint-tail and cross-asset co-exceedance diagnostics are mandatory;
5. how conditional margins and dependence parameters are updated using only information available at the forecast origin;
6. how estimation/model-selection uncertainty enters the later stationarity, coupling and inference arguments.

A restricted joint model and a restricted copula model should be judged on the same held-out conditional log score where densities are comparable, plus marginal PIT/calibration, joint-tail/co-exceedance calibration, OHLC support violations (required zero), range/body/wick calibration and 24/48-bar first-touch path diagnostics. A likelihood advantage alone is insufficient. The existing historical validation partitions are exposed, not fresh holdouts. No model should be promoted if the zero-boundary treatment or tail diagnostics fail.

Relevant literature: Sklar decomposition and copula-GARCH estimation are reviewed in the multivariate GARCH survey (https://doi.org/10.1002/jae.842); conditional copula forecasting and staged estimation are reviewed by Patton (2013, https://doi.org/10.1016/B978-0-444-62731-5.00016-6). Chang & Joe (2020) discuss diagnostics for tail asymmetry and the vine simplifying assumption (https://doi.org/10.1080/02664763.2019.1685080). Nagler (2025) reviews the flexibility/limitations of simplified vines (https://doi.org/10.1016/j.risk.2025.100022). These sources establish modelling options and caveats, not adequacy for these four crypto assets.

**Status:** architecture comparison only. No joint distribution, marginal family, copula family, vine structure, factor structure, boundary mixture, dynamic parameter update, model, parameter, fit, simulation, script, workflow, CSV, event definition, detector code or Pine code is approved or changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — restricted OHLC candidate set and common falsification protocol (proposal only)

### Purpose and boundary

The preceding comparison found that neither a generic joint elliptical distribution nor a full 16-dimensional vine is presently defensible as a default. This section narrows the design space to two matched, low-rank candidates that can be compared on the same candle representation. It is a proposal for a future protocol only. It does not authorize fitting, parameter estimation, simulation, data collection, code or workflow changes, or selection of either architecture.

### Boundary-aware candle representation

For each asset, retain:

g = log(O/C₋),   r = log(C/C₋),
a = log(min(O,C)/L) ≥ 0,
b = log(H/max(O,C)) ≥ 0.

Reconstruction:

O=C₋ exp(g), C=C₋ exp(r),
L=min(O,C) exp(−a), H=max(O,C) exp(b).

This guarantees valid OHLC geometry. Boundary observations must not be replaced by arbitrary epsilon values. Use an explicit candle-type indicator Z:
- Z=0: zero-range atom, for which O=C=H=L and therefore g=r, a=b=0;
- Z=1: nonzero-range candle, with the observed g,r and wick indicators Jₐ=1[a>0], Jᵦ=1[b>0], plus positive a and/or b magnitudes only where their indicators equal one.

The nonzero-range type can still have one or both zero wicks. The model must preserve exact equality constraints for Z=0 and exact zero values for absent wicks. Tick-size/rounding and the source precision rule must be frozen before classifying atoms; do not infer a zero atom by silently rounding small positive values. If the source data cannot distinguish a true zero from rounding, record that as a measurement-resolution limitation and test sensitivity to the documented precision rule.

For four assets the one-step observation includes 4 candle-type indicators, 8 wick-presence indicators, and up to 16 continuous geometry values (g,r and positive wick magnitudes per asset, with magnitudes present only when their wick indicator is one). The effective dimension is therefore variable, but the maximum continuous dimension is 16. Cross-asset dependence must include the discrete indicators as well as the continuous values; modelling only continuous residuals would omit co-occurrence of zero-range and wick events.

### Candidate J — joint mixed factor distribution

Specify a single joint conditional law for the candle-type indicators, wick-presence indicators and continuous components. A low-rank latent-factor construction is the proposed restriction:
- a small common factor vector drives shared market-wide candle/range shocks;
- asset/component-specific idiosyncratic innovations retain marginal variation;
- discrete candle/wick indicators and continuous positive magnitudes are conditionally generated from the same factor state, so their dependence is part of the joint law;
- continuous positive wick magnitudes are modelled on log scale; g and r retain their own conditional marginal forms inside the joint construction;
- factor and conditional-distribution parameters have explicit finite updates or are fixed at forecast time.

A multivariate Student-t latent innovation is a candidate tail-sensitive version; a Gaussian latent innovation is a simpler comparator, not a presumed adequate model. Factor count must be predeclared and kept small (one common factor as the simplest candidate; a two-factor sensitivity only if training diagnostics justify it). No skew/tail extension should be added after seeing validation outcomes.

**Why retain it:** one joint mixed likelihood directly represents co-occurrence of boundary events, continuous candle components and cross-asset shocks. The low-rank structure avoids an unrestricted 16-dimensional covariance matrix.

**Main risks:** latent factor loadings and discrete/continuous link functions are assumptions; a low-rank structure may miss pair-specific or asymmetric dependence; joint likelihood estimation may be fragile with sparse zero-range events; a Student-t factor may impose symmetric tail co-movement. It still needs marginal and joint-tail calibration.

### Candidate C — conditional margins with a low-rank t-copula

Specify conditional margins separately, then join their probability transforms using one structured dependence model:
- g and r have separately specified conditional margins;
- positive a and b magnitudes have nonnegative-support conditional margins;
- Z, Jₐ and Jᵦ use explicit Bernoulli/conditional categorical margins;
- exact zero-range and absent-wick cases are represented as atoms, not continuous pseudo-observations;
- continuous margins are connected by a low-rank t-copula; discrete indicators are included through a latent-variable/rectangle-probability construction so their dependence with continuous components is not discarded.

The simplest dependence comparator is a Gaussian factor copula; the t-factor copula adds symmetric tail dependence. The t version is the primary tail-sensitive candidate only if its mixed discrete-continuous likelihood/score can be evaluated correctly. Do not use a full vine in the first comparison. A full 16-dimensional vine's up to 120 pair-copula edges are disproportionate before evidence of residual pair-specific dependence exists.

**Why retain it:** margins can match different component distributions and boundary frequencies without forcing one joint marginal family. A low-rank dependence structure limits parameter growth and permits a transparent Gaussian-versus-t tail sensitivity.

**Main risks:** the copula family and factor structure can be wrong; mixed discrete-continuous copulas are not uniquely identified at atoms without additional conventions; naive randomized PIT values do not create a unique exact likelihood. Use the correct rectangle/mixed likelihood or a clearly labelled composite/pseudo-likelihood, and carry its estimation uncertainty. A simplified dependence structure may hide state-dependent conditional dependence.

### Fair comparison rules

The two candidates must use:
- the same admitted synchronized OHLC timestamps, asset universe, candle geometry and atom classification;
- the same information set at each forecast origin, with no future candle fields;
- the same training-only parameter estimation and frozen model version for validation;
- the same predeclared factor-count budget and comparable regularization;
- the same chronological partitions and integrity-segment rules; existing validation/recent partitions remain exposed, not fresh holdouts;
- the same treatment of missing/invalid rows; no model-generated replacement candles may bridge integrity boundaries;
- uncertainty that includes estimated marginal, factor, copula and model-selection parameters as applicable.

Do not compare one model's in-sample joint likelihood to another model's out-of-sample score, or select factor count/copula family after inspecting the validation winner.

### Common falsification protocol

1. **Support and atom audit (hard gate).** Reconstruct every generated candle. Invalid OHLC geometry must be exactly zero. Check zero-range and zero-wick frequencies and exact constraints. Any support violation fails the candidate before forecast scoring.
2. **Marginal calibration.** For continuous components use conditional PIT diagnostics; for discrete/atom components use randomized PIT or probability calibration with the randomization convention frozen. Inspect conditional calibration by asset, component, volatility state and chronological era. Marginal calibration alone is insufficient.
3. **Joint distribution score.** Use held-out joint log score only when both candidates' exact mixed likelihoods are comparable and correctly normalized. Otherwise use a predeclared proper multivariate score (energy score plus a variogram score for component dependence) and state its sensitivity/limitations. A pseudo-likelihood must not be called a joint log score.
4. **Dependence calibration.** Compare pairwise and selected multivariate co-exceedance rates, lower/upper tail asymmetry, conditional dependence by volatility state, cross-asset range shocks and co-occurrence of boundary indicators. The chosen tail thresholds must be training-defined and frozen.
5. **Candle-shape calibration.** Check open-gap, body, total range, upper/lower wick, close-location and wick-presence distributions, including conditional quantiles and tail coverage. The model must reproduce the dependence between body size, range and close location, not just each marginal.
6. **Path adequacy.** Generate 24/48-bar OHLC paths only after the one-step kernel passes. Compare first-touch-relevant path summaries and F/A/U/N/C frequencies using the approved event, barrier, entry and censoring definitions. This is a distributional diagnostic, not a new strategy or a source of live target probabilities.
7. **Stability and theorem gate.** Examine training-era parameter stability and boundary-event sparsity; then separately establish invariant-law, quantitative convergence, detector coupling and statistic-specific moment conditions for the exact fitted transition. Passing empirical diagnostics does not prove these conditions.
8. **Decision rule.** Reject any candidate with support violations, material conditional miscalibration, unstable estimation or an unsupported dependence assumption. If neither passes, retain the block on parametric Markov/CLT inference. Do not automatically expand to a vine or more factors.

### Candidate-set assessment

This restricted pair is the smallest useful architecture comparison presently identified:
- J: one joint mixed low-rank factor law, with Gaussian and t latent innovations as predeclared tail sensitivity;
- C: separate mixed conditional margins plus a low-rank factor copula, with Gaussian and t dependence as predeclared sensitivity.

They are matched on representation, information set, factor budget and tests. Their key distinction is whether marginal and dependence components are estimated as one joint law or modularly. Even this pair may be too ambitious if zero-range/zero-wick events are too sparse for stable joint estimation. If the mixed likelihood cannot be specified and validated, the copula candidate is not eligible merely because it is modular.

**Status:** restricted candidate set and falsification protocol proposed only. No atom threshold/precision rule, margin family, factor count, factor dynamics, Gaussian/t law, copula, likelihood, score, estimator, model, parameter, fit, simulation, script, workflow, CSV, event definition, detector code or Pine code is approved or changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — mixed-copula identification and multivariate score audit

### Mixed discrete-continuous copula identification

The proposed OHLC candidate C contains discrete candle-type/wick-presence indicators and continuous gap, return and positive-wick magnitudes. This is not the ordinary all-continuous copula setting.

For continuous margins, Sklar's copula is unique. With discrete margins, the copula representation is generally not unique away from the ranges identified by the marginal CDFs. Therefore a fitted copula parameter can depend on the chosen latent/extension convention, and should not be interpreted as uniquely identified empirical dependence without qualification. This does not make a mixed copula model impossible: the observable joint distribution and its likelihood can still be specified.

For a discrete component D with observed category d, its copula-scale probability occupies an interval (F_D(d−), F_D(d)]. A mixed likelihood contribution must integrate the copula density over the relevant interval(s) for discrete dimensions and differentiate with respect to continuous dimensions. In several discrete dimensions this becomes a rectangle probability, with derivatives/integrals for any continuous components. The likelihood must be for the observable mixed distribution, not simply the continuous copula density evaluated at randomized PIT points.

Randomized distributional transforms can support calibration diagnostics for discrete margins, but the randomization convention must be fixed and does not by itself create a uniquely identified copula or an exact likelihood. If a practical candidate uses a composite likelihood, inference function for margins, or pseudo-likelihood, it must be labelled as such; its uncertainty and efficiency limitations must be accounted for. Ahn, Fuchs & Oh (2021) specifically discuss why the clean product of marginal density and copula density decomposition does not carry over unchanged to mixed discrete-continuous margins, and propose a transformation approach: https://doi.org/10.1016/j.fss.2020.11.008. The general non-uniqueness issue for discrete margins is also described in the copula literature; it is not resolved by selecting a t-copula.

**Implication:** candidate C remains mathematically possible only after its mixed observable likelihood or explicitly labelled estimation criterion is written down. Until then, its apparent modularity is not a sufficient reason to prefer it over candidate J.

### Multivariate forecast-score audit

The proposed common evaluation should not rely on one multivariate score:
- A correctly normalized joint log score is suitable only if the full mixed joint density/mass is actually available and both candidates' likelihoods are comparable.
- The energy score is applicable to ensemble forecasts and is a proper multivariate score, but published work warns that it can be relatively insensitive to dependence misspecification in some settings.
- The variogram score is designed to be more sensitive to component dependence and is a useful complement, but it is not a universal detector of every form of tail or higher-order dependence.
- Therefore score the same held-out joint observation vectors with a predeclared energy score and variogram score, alongside marginal calibration and explicit lower/upper tail co-exceedance diagnostics. Define scaling/weights from training data only so high-scale components do not dominate merely because of units.

Scheuerer & Hamill (2015) introduce variogram-based proper scoring rules and show greater sensitivity to correlation misspecification in their studied examples than the energy score: https://doi.org/10.1175/MWR-D-14-00269.1. The broader literature is not unanimous that energy score is always weak for dependence; results depend on the forecast class and evaluation design. The score pair is a diagnostic complement, not a theorem that one score is universally superior.

### Revised gate for candidate C

Before any fit, write and verify the observable mixed likelihood for the exact atom structure:
1. the zero-range candle type is a discrete joint event with exact equality constraints;
2. zero/nonzero upper and lower wick indicators are discrete components;
3. continuous magnitudes are included only for positive wicks;
4. likelihood contributions integrate over all discrete probability intervals and use densities for continuous observations;
5. cross-asset dependence between discrete indicators and continuous geometry is represented;
6. any latent copula extension/identification convention is explicitly stated;
7. numerical integration accuracy and boundary cases are tested on synthetic known-parameter fixtures before market fitting.

If this exact likelihood is impractical, candidate C may only proceed under a separately specified composite/pseudo-likelihood protocol, with its inferential consequences stated in advance. It must not be described as a full maximum-likelihood joint model.

**Status:** literature/theory audit only. No copula, latent extension, mixed likelihood, estimator, scoring weights, model, parameter, fit, simulation, script, workflow, CSV, event definition, detector code or Pine code is approved or changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — observable likelihood factorization and dimension audit (proposal only)

### Purpose and scope

This section makes the observable likelihoods for the two restricted OHLC candidates explicit. It is a mathematical specification refinement only. It does not select either candidate, choose a link/marginal/factor family, authorize fitting or simulation, or approve any code/data/workflow change.

Use the already defined per-asset discrete candle state
\[
S_i\in\{0,1,2,3,4\},
\]
with five valid states:
- zero-range candle (then \(g_i=r_i\), with no wick coordinates);
- nonzero-range candle with neither wick;
- nonzero-range candle with upper wick only;
- nonzero-range candle with lower wick only;
- nonzero-range candle with both wicks.

For the four-asset vector \(S=(S_1,\ldots,S_4)\), there are at most \(5^4=625\) joint discrete patterns. This is a support count, not a recommendation to estimate 625 unrelated cells.

Let \(A(S)\) denote the active continuous-coordinate set. For asset \(i\), its contribution to the active dimension is one coordinate \(g_i=r_i\) in the zero-range state, and otherwise two coordinates \((g_i,r_i)\) plus one positive magnitude for each present wick. Thus
\[
d(S)=|A(S)|=\sum_{i=1}^4
\begin{cases}
1,&S_i=\text{zero-range},\\
2+J_{a,i}+J_{b,i},&S_i=\text{nonzero-range},
\end{cases}
\]
so the active continuous dimension ranges from 4 to 16. The maximum 16 is attained when all four candles are nonzero-range and both wicks are present. Coordinates for absent wicks are not zero-valued continuous observations; they are absent by construction. In the zero-range state, \(g_i\) and \(r_i\) are one equality-constrained coordinate, not two.

Let \(\mathcal F_{t-1}\) denote the pre-candle information set. All likelihood terms below are conditional on that information set; no current-candle field may enter a predictor.

### Candidate C — exact observable factorization

A tractable exact observable factorization is
\[
p_C(S,Y_{A(S)}\mid\mathcal F_{t-1})
=
p_C(S\mid\mathcal F_{t-1})\,
f_C(Y_{A(S)}\mid S,\mathcal F_{t-1}).
\]

The first term is one joint probability mass for the four-asset discrete pattern. It must preserve cross-asset co-occurrence; multiplying four independently fitted per-asset category probabilities would impose cross-asset independence and is not acceptable unless independently justified.

For the second term, condition on the observed discrete pattern and use continuous conditional margins and a copula on the active coordinates:
\[
f_C(y_A\mid s,\mathcal F_{t-1})
=
c_{s,A}(u_A\mid\mathcal F_{t-1})
\prod_{j\in A(s)}
f_{j\mid s}(y_j\mid\mathcal F_{t-1}),
\quad
u_j=F_{j\mid s}(y_j\mid\mathcal F_{t-1}).
\]
This is an ordinary continuous copula density within each observed stratum, provided every active conditional margin is genuinely continuous. The conditional copula is unique for those continuous conditional margins. The observable likelihood contribution is the discrete pattern mass multiplied by the conditional continuous density; it does not require evaluating a continuous copula density at randomized values for discrete indicators.

The discrete/continuous association is retained because the continuous margins and dependence law are conditional on the full joint pattern \(S\). The cross-asset discrete association is retained by \(p_C(S\mid\mathcal F_{t-1})\). A compact shared parameterization is required: fitting 625 unrelated pattern-specific copulas/margins would be a severe over-parameterization and sparse-cell problem. A low-rank dependence structure can be represented by a common maximum-dimension factor/correlation parameterization, with each observed pattern using the corresponding active-coordinate submatrix. The exact parameter-sharing map and the joint discrete mass model remain unspecified and must be predeclared before a fit.

This factorization is exact as a probability factorization, not a claim that the estimator is automatically easy or low variance. If a pattern-specific conditional margin or copula parameter is not estimable, the candidate must not silently substitute an arbitrary value or merge patterns after validation.

### Candidate J — corresponding joint mixed likelihood

A matching joint latent-factor construction can be written as
\[
p_J(s,y_A\mid\mathcal F_{t-1})
=
\int
q(h\mid\mathcal F_{t-1})
\prod_{i=1}^4
\left[
\pi_{i,s_i}(h,\mathcal F_{t-1})\,
f_i(y_{i,A_i(s_i)}\mid s_i,h,\mathcal F_{t-1})
\right]dh.
\]

Here \(h\) is the common latent factor; \(q\) is its conditional law; \(\pi_{i,s_i}\) is the conditional probability of asset \(i\)'s valid discrete candle state; and \(f_i\) is the density of that asset's active continuous coordinates conditional on its state and the common factor. Conditional independence across assets given \(h\) is the explicit factor-model restriction in this displayed version. The integral mixes over the common factor and therefore induces cross-asset dependence between discrete states and continuous geometry. Any within-asset dependence among active continuous coordinates must be represented inside \(f_i\).

The likelihood is a density with respect to the appropriate mixed dominating measure: counting measure over the finite valid discrete patterns and Lebesgue measure over the active continuous coordinates for each pattern. It is not a 16-dimensional ordinary density on a fixed Euclidean space. The integral must be evaluated or approximated with a declared method and numerical error diagnostics before it can be called an operational likelihood.

The displayed factorization is one restricted joint-factor construction, not the only possible J model. Its conditional-independence assumption, factor dimension, factor distribution, category link, within-asset continuous density and dynamic update law are all unresolved assumptions. A Gaussian or Student-t factor law remains a sensitivity proposal only.

### Likelihood and support checks common to both

1. For every observed row, exactly one valid discrete state per asset must be assigned under a frozen source-precision rule.
2. Zero-range rows contribute one continuous coordinate per asset with the exact equality \(g_i=r_i\); no artificial second coordinate or epsilon is permitted.
3. Absent wick magnitudes contribute no continuous density term. Present wick magnitudes must be strictly positive and use a density on their admitted support.
4. Each candidate's likelihood integrates/sums to one over all valid discrete patterns and their associated active continuous supports.
5. Numerical likelihood evaluation must be tested on synthetic fixtures with known parameters, including every per-asset discrete state, mixed cross-asset patterns, and near-boundary positive wick values.
6. Any likelihood approximation must report numerical error separately from parameter-estimation uncertainty.
7. Candidate C's copula density is conditional on a fully observed discrete pattern and only active continuous coordinates. This avoids the non-unique mixed-copula extension at discrete margins, but does not remove the need to model pattern probabilities and pattern-dependent continuous distributions correctly.
8. Candidate J's latent-factor integral is the joint mixed likelihood. A product of conditional asset likelihoods is valid only inside the integral and only under its stated conditional-independence assumption.

### Parameter and state-dimension audit

The observation-support dimensions are now explicit:
- discrete observation: four five-state asset categories (equivalently 12 indicators under structural constraints), with 625 possible joint patterns;
- active continuous observation: \(d(S)\in[4,16]\);
- fixed maximum continuous coordinate space: 16, but the observed likelihood dimension varies by pattern;
- latent factor dimension: not selected; a scalar common factor is the smallest proposed comparator, not an approved value.

A numeric parameter count cannot yet be truthfully supplied. The earlier candidate descriptions deliberately leave unspecified the category link, factor loading constraints/normalization, conditional margin families, within-asset dependence, copula parameterization, factor distribution/df, state dependence and dynamic update equations. These choices change the number of free parameters and sometimes create non-identifiability (for example, factor scale/sign without normalization). Reporting a numeric total now would therefore invent a model that has not been approved.

The parameter inventory that must be frozen for a genuine count is:
- **J:** factor-law parameters; factor loading and normalization parameters for each asset's five-state category probabilities; per-asset conditional continuous-margin parameters; within-asset dependence parameters; any factor-conditioned scale/location parameters; and dynamic-state/update parameters.
- **C:** joint four-asset discrete-pattern model parameters; conditional-margin base parameters and the declared pattern-effect/parameter-sharing terms; common factor-copula loading/normalization parameters; copula correlation/dependence parameters; t degrees of freedom if applicable; and dynamic-state/update parameters.
- **Both:** number of free parameters after constraints, identifiable parameter combinations, recursive state dimension, initialization/warm-up state, and any parameters estimated rather than fixed.

The dynamic state dimension is not equal to the observation dimension or parameter count. It includes the factor/filter state needed to update the conditional law, any time-varying margin/dependence states, and the already identified market/detector/integrity state. Neither candidate currently has explicit recursive update equations, so neither has a demonstrated finite-dimensional Markov state. A static conditional density alone does not close that proof obligation.

### Current assessment and next gate

The likelihood hurdle is now specified at the observable-distribution level for both architectures. Candidate C's cleanest version is a discrete joint mass followed by a pattern-conditional continuous copula density. Candidate J's displayed version is a common-factor mixture of per-asset mixed conditional laws. They are not yet fair, fully instantiated competitors: their parameter counts cannot be compared numerically until the same factor budget, link restrictions, conditional-margin family, within-asset dependence and update schedule are frozen.

Next specification-only task: build a parameter ledger with symbolic counts under one explicitly stated minimal parameterization for each candidate, identify scale/sign and label-switching constraints, and compare the resulting recursive state variables. Any concrete parameterization must be presented as a new methodology proposal with rationale/trade-offs for approval before implementation or fitting.

**Status:** observable likelihood factorizations and support dimensions documented as proposals only. No categorical link, conditional margin, copula, factor distribution/dimension, loading constraint, numerical integration method, estimator, parameter count, recursive update, state model, fit, simulation, script, workflow, CSV, event definition, detector code or Pine code is approved or changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — illustrative matched one-factor parameter ledger (proposal only)

### Why this ledger is illustrative

To compare actual free-parameter burdens without silently inventing an unspecified model, this section defines one deliberately minimal Gaussian example for each likelihood architecture. These are newly proposed research parameterizations, not formulas supplied by the governing study-case PDF. They are not selected, approved for fitting, or claimed adequate. The value of the exercise is to expose the assumptions and make the count reproducible.

Both examples use the same four assets, five valid per-asset candle states, the same active-coordinate map, one-factor dependence per dependence block, and Gaussian rather than t tails. No dynamic persistence is assumed in this static one-step illustration.

### Shared discrete state parameterization

For each asset, model its five valid states with a multinomial-logit model conditional on a standard-normal scalar factor. Use one category as the fixed reference, leaving four logits per asset:
\[
P(S_i=k\mid h)=
\frac{\exp(\alpha_{ik}+\gamma_{ik}h)}
{1+\sum_{l=1}^{4}\exp(\alpha_{il}+\gamma_{il}h)},
\quad k=1,\ldots,4,
\]
with the reference category's logit fixed at zero. Let \(h\sim N(0,1)\). This gives 4 assets × 4 non-reference categories × (one intercept + one loading) = **32 free parameters**. Integrating over \(h\) gives a joint mass for the four-asset discrete pattern, so the four assets are not treated as marginally independent.

The standard-normal factor mean and variance are fixed, not estimated. A sign convention is required for its loadings; use a fixed deterministic orientation rule (for example, the first nonzero loading in a frozen ordering is positive). If all identifying loadings are zero, the factor is unidentified and the model reduces to an independence boundary case. The category labels are semantic and fixed, so there is no category label switching.

### Shared continuous-coordinate inventory

Across the five valid states, one asset has active-coordinate counts:
- zero-range: 1 coordinate (\(g=r\));
- nonzero-range, no wicks: 2 coordinates;
- upper-only: 3 coordinates;
- lower-only: 3 coordinates;
- both wicks: 4 coordinates.

That is 13 state-coordinate slots per asset and **52 slots across four assets**. Positive wick magnitudes are modelled on log scale in this illustrative Gaussian specification; unrestricted gap/return coordinates remain on their defined scale. Each slot exists only in its corresponding state. This count is a parameter inventory across possible states, not the number of continuous values observed in one candle; each realized four-asset observation has between 4 and 16 active continuous coordinates.

### J-min — shared-factor joint mixed model

Use the same scalar \(h\) for both the discrete state probabilities and all active continuous coordinates. Conditional on \((S,h)\), assume the 52 possible state-coordinate slots are independent Gaussian variables on their specified transformed scales:
\[
Y_{i,s,j}\mid(S_i=s,h)
\sim N(\mu_{i,s,j}+\lambda_{i,s,j}h,\sigma_{i,s,j}^2).
\]
Only the coordinates active under the realized state contribute a density. The observable mixed likelihood is
\[
p_{J\text{-min}}(s,y_A)
=
\int\phi(h)
\prod_{i=1}^4
P(S_i=s_i\mid h)
\prod_{(i,s_i,j)\in A(s)}
\phi\!\left(
\frac{y_{i,s_i,j}-\mu_{i,s_i,j}-\lambda_{i,s_i,j}h}
{\sigma_{i,s_i,j}}
\right)
\frac{1}{\sigma_{i,s_i,j}}
\,dh.
\]
The category probabilities and continuous residuals share the same factor, which directly couples candle-type events to continuous geometry and cross-asset outcomes. The conditional-independence restriction is strong: after conditioning on the single factor and discrete state, no additional pair-specific residual dependence remains.

Parameter count:
- discrete state model: 32;
- continuous slot intercepts \(\mu\): 52;
- continuous slot factor loadings \(\lambda\): 52;
- continuous slot log-scales \(\log\sigma\): 52;
- factor distribution: 0 estimated parameters (standard normal fixed).

**Total: 188 free parameters.** This excludes any dynamic update parameters, because none are included in this static example.

### C-min — modular discrete mass plus conditional Gaussian factor copula

Use the same 32-parameter integrated one-factor categorical model for \(p_C(S)\). Conditional on the realized pattern \(S=s\), give every active continuous coordinate a state-specific Gaussian margin:
\[
Y_{i,s,j}\mid S_i=s
\sim N(\mu_{i,s,j},\sigma_{i,s,j}^2).
\]
Join the probability transforms of the active coordinates with a one-factor Gaussian copula. For an active coordinate \(m\), write its latent normal score as
\[
Z_m=\rho_m H_c+\sqrt{1-\rho_m^2}\,\eta_m,
\]
where \(H_c\) and the \(\eta_m\) are independent standard normals. The copula density is the induced multivariate Gaussian copula density on the active coordinates; its dimension varies from 4 to 16 with \(s\). The continuous factor \(H_c\) is independent of the discrete-state factor \(h\) in this modular example.

The exact observable likelihood is
\[
p_{C\text{-min}}(s,y_A)
=
\left[
\int\phi(h)\prod_{i=1}^4P(S_i=s_i\mid h)\,dh
\right]
\,
c_{s,A}(u_A;\rho_A)
\prod_{m\in A(s)}f_m(y_m\mid s).
\]
This is an exact discrete mass times a continuous conditional density. It does not use randomized PIT values for discrete indicators. The copula is unique conditional on the realized pattern when the active conditional margins are continuous.

Parameter count:
- discrete state model: 32;
- continuous slot marginal means: 52;
- continuous slot marginal log-scales: 52;
- continuous copula factor loadings \(\rho\): 52;
- both standard-normal factor distributions: 0 estimated parameters (fixed).

**Total: 188 free parameters.** This equals J-min numerically, but the assumptions differ: C-min uses one factor for the discrete pattern and a separate, independent factor for continuous dependence; J-min uses one shared factor for both. C-min's state-conditional margins depend on each asset's own state, not the full 625-way cross-asset pattern. It therefore does not represent arbitrary effects of another asset's discrete state on this asset's continuous margins. That is a deliberate restriction to be tested, not an innocuous omission.

### What this count does and does not establish

| Quantity | J-min | C-min |
|---|---:|---:|
| Per-asset discrete categories | 5 | 5 |
| Joint discrete patterns | 625 | 625 |
| Active continuous dimension per observation | 4–16 | 4–16 |
| State-coordinate slots across all assets | 52 | 52 |
| Free parameters in this illustration | 188 | 188 |
| Latent scalar factors per one-step likelihood | 1 shared | 2 independent blocks |
| Within-asset residual dependence beyond factors | None | Captured only through the copula factor |
| Discrete-to-continuous factor association | Shared factor | Only via state-conditioned margins |
| Recursive latent state demonstrated | No | No |

The equal 188 count does not prove equal flexibility or equal effective complexity. Parameter count does not capture latent integration cost, weak identification, sparsity, conditional-independence restrictions, or sensitivity to misspecification. The Gaussian copula's loading normalization fixes each latent variance at one; factor sign orientation must be frozen. The categorical factor's scale is fixed by \(h\sim N(0,1)\). These constraints remove scale indeterminacy, but near-zero loadings can still make factor directions weakly identified.

The latent factors in these examples are integrated out separately for each one-step likelihood. They are not persistent hidden states. If a later proposal makes them dynamic, it must specify transition parameters, filtering state, initialization, update timing and finite-recursion rules; those additions change both parameter count and state dimension. Neither J-min nor C-min currently establishes the finite-dimensional Markov property required by the broader theorem programme.

### Trade-offs and next falsification questions

- **J-min advantage:** a shared factor directly links discrete candle states and continuous shocks; one scalar integral; exact mixed likelihood under its stated conditional-independence assumptions.
- **J-min weakness:** strong shared-factor restriction and conditional independence may miss asymmetric, pair-specific or within-asset residual dependence; Gaussian tails may understate joint extremes.
- **C-min advantage:** modular continuous margins and a standard continuous copula density conditional on the observed discrete pattern; exact likelihood without mixed discrete copula rectangles.
- **C-min weakness:** its discrete and continuous factors are independent; cross-asset state-to-continuous effects beyond own-asset state conditioning are omitted; the active-dimensional copula changes dimension by pattern.
- **Both:** the 52 state-coordinate slots may be weakly informed in rare states; no empirical support count has been used to establish estimability; neither includes temporal factor dynamics.

Before any fitting, the next specification review must decide whether these restrictions are scientifically acceptable, whether the rare state-coordinate slots are observable often enough, and whether a one-factor Gaussian baseline is an adequate *falsification comparator* rather than an intended production model. If the user does not approve these new assumptions, retain the symbolic likelihood audit and do not implement them.

**Status:** J-min and C-min are explicit illustrative one-factor Gaussian parameterizations with 188 free parameters each, proposed for comparison only. No parameterization, factor, margin, estimator, numerical integration method, fit, simulation, code, workflow, CSV, event definition, detector code or Pine code is approved or changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — read-only OHLC discrete-state support audit (exact source decimals)

### Method

A read-only audit was run against the four existing main-branch CSV files. Their Git blob SHAs match the previously recorded DATA-01 snapshot:
- BTCUSDT: 794d015f034d7a49ac23437322a5a3bbe0dc9683
- ETHUSDT: a578079ce8035401bf231336651956e260020e87
- BNBUSDT: 9e98df11c3bef5bf27a4b7572c24bc13679be01c
- SOLUSDT: 9dd7e07bc8de9228acdfbb35079c874c1f9dd171

Only exact full-duration 4H rows were admitted, using CloseTime = OpenTime + 14,399,999 ms. Shortened and zero-duration rows were excluded. OHLC equality was evaluated from the original decimal strings using exact decimal arithmetic; no floating-point epsilon, rounding, or atom threshold was introduced. Zero-range was correctly defined as O=H=L=C. A nonzero-range candle with H=max(O,C) and L=min(O,C) is the distinct wickless state, not a zero-range candle.

### Per-asset state counts

State definitions: ZR = zero-range; NW = nonzero-range with neither wick; U = upper wick only; L = lower wick only; B = both wicks.

| Asset | Full-duration rows | ZR | NW | U | L | B |
|---|---:|---:|---:|---:|---:|---:|
| BTC | 20,441 | 0 | 2 | 179 | 203 | 20,057 |
| ETH | 13,993 | 0 | 0 | 103 | 98 | 13,792 |
| BNB | 13,994 | 0 | 2 | 134 | 313 | 13,545 |
| SOL | 13,932 | 0 | 0 | 158 | 180 | 13,594 |
| **Total** | **62,360** | **0** | **4** | **574** | **794** | **60,988** |

There were no malformed rows in this pass. Excluded shortened/zero-duration rows were BTC 21 (20 shortened plus one zero-duration), ETH 6, BNB 6 and SOL 6, consistent with the prior DATA-01 counts.

### Synchronized four-asset support

The four assets have **13,932 common timestamps** at which all four rows are full-duration. On this synchronized subset:
- BTC: ZR 0, NW 0, U 113, L 121, B 13,698.
- ETH: ZR 0, NW 0, U 101, L 98, B 13,733.
- BNB: ZR 0, NW 2, U 133, L 311, B 13,486.
- SOL: ZR 0, NW 0, U 158, L 180, B 13,594.

Only **38 of the 625** possible joint five-state patterns were observed; 587 were unobserved. The most frequent pattern was B|B|B|B (12,917 synchronized rows). The rarest observed patterns occurred once. The two synchronized BNB wickless rows did not coincide with a wickless row in any other asset.

### Consequence for J-min and C-min

This audit materially weakens the illustrative 188-parameter-per-candidate proposal:
- The zero-range state has no observations in any asset. Its four state-specific continuous coordinate slots are entirely unsupported.
- The wickless nonzero-range state has only four observations across the full dataset (two BTC, two BNB); on the synchronized subset, only the two BNB observations remain. Six of its eight cross-asset continuous slots have no observations, and the two BNB slots have only two observations each.
- Thus at least 10 of the 52 state-coordinate slots have zero empirical support, while two more have only two observations. In the illustrative three-parameter-per-slot continuous specification, 30 parameters correspond to unsupported slots, and the two sparsely observed slots cannot support their six parameters each without strong sharing assumptions.
- The discrete pattern support is also extremely sparse: most possible joint patterns are unobserved. A 625-cell unrestricted joint categorical mass is not estimable from these data.

This does **not** establish that zero-range or wickless candles are impossible in the underlying process. It establishes only that the frozen historical source snapshot provides no or very few exact observations under the stated full-duration/exact-decimal rule. The source precision/rounding interpretation remains unfrozen; any alternative precision rule would be a new classification sensitivity and must be disclosed before it is used.

### Decision consequence and next gate

Do not fit J-min or C-min as written. Their 188-parameter counts are arithmetic counts for illustrative structures, not evidence of estimability. A future candidate would need a principled, predeclared way to share or regularize rare-state parameters and represent unobserved boundary states, or it should restrict its estimand/support explicitly. It must not silently merge categories, smooth zeros with epsilon, or claim empirical calibration for unobserved states. The next specification task is to assess support-preserving simplifications and whether the intended forecast domain can be limited to the empirically observed state support without invalidating the OHLC generator's support.

**Status:** read-only source-support audit completed; no CSV, script, workflow, model or parameter was changed or fitted. This is a data-support finding, not an approval to redefine the atom rule or drop boundary states. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — support-preserving shared-factor hurdle candidate (proposal only)

### Motivation

The exact-decimal support audit shows that a five-state category for each asset creates unsupported zero-range slots and nearly unsupported wickless slots. The five-state representation also creates 625 possible joint four-asset patterns, of which only 38 were observed. The underlying OHLC constraints do not require estimating a separate continuous law for every such pattern.

A simpler representation is to model the two wick-presence indicators per asset directly, then model the always-observed body/gap coordinates and only the positive wick magnitudes that are actually present. This is a proposed new methodology, not a formula from the governing study-case PDF. It is not selected or authorized for fitting.

### Observable representation

For asset \(i\), retain:
\[
g_i=\log(O_i/C_{i,-1}),\qquad
r_i=\log(C_i/C_{i,-1}),
\]
\[
a_i=\log(\min(O_i,C_i)/L_i)\ge0,\qquad
b_i=\log(H_i/\max(O_i,C_i))\ge0.
\]

Define exact binary indicators:
\[
J_{a,i}=1\{a_i>0\},\qquad J_{b,i}=1\{b_i>0\}.
\]
If an indicator is zero, its corresponding wick coordinate is exactly zero and no positive-magnitude density is evaluated. If it is one, the positive magnitude is modelled on log scale. No epsilon substitution is used.

Reconstruction remains:
\[
O_i=C_{i,-1}e^{g_i},\quad C_i=C_{i,-1}e^{r_i},
\]
\[
L_i=\min(O_i,C_i)e^{-a_i},\quad
H_i=\max(O_i,C_i)e^{b_i}.
\]
Because \(a_i,b_i\ge0\), every generated observation satisfies \(L_i\le\min(O_i,C_i)\) and \(H_i\ge\max(O_i,C_i)\). The four wick-presence combinations (neither, upper only, lower only, both) are represented without a separate five-state categorical variable.

An exact zero-range candle requires both indicators to be zero and \(g_i=r_i\). Under a continuous model for \((g_i,r_i)\), that equality has probability zero. The zero-range boundary is in the closure of the model's support, but an exactly zero-range generated candle is not assigned positive probability. If an observed exact zero-range row appears, it must be flagged as a boundary observation outside the model's positive-probability sample space; it must not be silently treated as an ordinary wickless candle. The current source snapshot has no full-duration exact zero-range observation, but this does not prove the event impossible in the underlying process. Whether zero-range observations must receive an explicit atom is still an open design decision.

### Candidate H — one shared latent factor with eight wick hurdles

Let \(h\sim N(0,1)\) be a one-step common latent factor. For each of four assets and each of its upper/lower wick indicators, specify:
\[
P(J_{q,i}=1\mid h)
=\operatorname{logit}^{-1}(\alpha_{q,i}+\gamma_{q,i}h),
\quad q\in\{a,b\}.
\]
Conditional on \(h\), the eight indicators are independent. Integrating out the shared factor induces cross-asset and upper/lower co-occurrence dependence. This is a strong one-factor restriction; there are no pair-specific residual indicator interactions.

For the two always-observed body/gap coordinates, use a bivariate Gaussian conditional law:
\[
(g_i,r_i)\mid h
\sim N_2(\mu_i+\lambda_i h,\Sigma_i).
\]
The covariance matrix \(\Sigma_i\) includes two residual standard deviations and one residual correlation per asset. This retains within-asset residual association between gap and close return.

For each positive wick magnitude, use a conditional lognormal law:
\[
\log a_i\mid(J_{a,i}=1,h)
\sim N(\mu_{a,i}+\lambda_{a,i}h,\sigma_{a,i}^2),
\]
\[
\log b_i\mid(J_{b,i}=1,h)
\sim N(\mu_{b,i}+\lambda_{b,i}h,\sigma_{b,i}^2).
\]
The density term is included only when its corresponding indicator equals one. The same common factor links wick presence, body/gap coordinates and positive wick magnitudes. Conditional residuals are otherwise independent, apart from the within-asset \((g_i,r_i)\) covariance above.

The exact observable mixed likelihood for one synchronized four-asset candle is:
\[
\begin{aligned}
p_H(j,y_A)
=\int \phi(h)\prod_{i=1}^4
&\left[
\prod_{q\in\{a,b\}}
p_{q,i}(h)^{j_{q,i}}
(1-p_{q,i}(h))^{1-j_{q,i}}
\right]\\
&\times f_{N_2}(g_i,r_i;\mu_i+\lambda_i h,\Sigma_i)\\
&\times f_{LN}(a_i;\mu_{a,i}+\lambda_{a,i}h,\sigma_{a,i})
^{j_{a,i}}\\
&\times f_{LN}(b_i;\mu_{b,i}+\lambda_{b,i}h,\sigma_{b,i})
^{j_{b,i}}
\,dh.
\end{aligned}
\]
Here \(p_{q,i}(h)=\operatorname{logit}^{-1}(\alpha_{q,i}+\gamma_{q,i}h)\). The lognormal density is evaluated only for a positive magnitude. This is a mixed likelihood with counting measure for the eight binary indicators and Lebesgue measure for the always-present continuous coordinates plus the active positive magnitudes. The integral is one-dimensional. Numerical integration accuracy would need its own validation if this candidate were ever authorized for fitting.

### Illustrative parameter count

Under the displayed static one-factor specification:
- Eight Bernoulli-logit indicator models, each with intercept and factor loading: 16 parameters.
- Four bivariate Gaussian \((g_i,r_i)\) models, each with two means, two factor loadings, two residual log-standard-deviations and one residual correlation: 28 parameters.
- Eight positive-wick lognormal margins, each with a mean, factor loading and log-standard-deviation: 24 parameters.
- Standard-normal factor mean and variance are fixed; they contribute zero estimated parameters.

**Total: 68 free parameters.** If the four \((g_i,r_i)\) residual correlations are omitted, the restricted conditional-independence version has 64 parameters. Neither count includes temporal dynamics, parameter regularization, time-varying volatility, or any detector/integrity state.

The factor scale is fixed by \(h\sim N(0,1)\); a deterministic sign-orientation convention for the factor loadings must be frozen. Near-zero loadings can still cause weak identification. These are one-step latent mixtures, not persistent hidden states, so neither count establishes a finite-dimensional Markov recursion.

### Empirical support relevant to H

From the same 62,360 full-duration rows, the positive/absent indicator counts are:

| Asset | Upper present | Upper absent | Lower present | Lower absent |
|---|---:|---:|---:|---:|
| BTC | 20,236 | 205 | 20,260 | 181 |
| ETH | 13,895 | 98 | 13,890 | 103 |
| BNB | 13,679 | 315 | 13,858 | 136 |
| SOL | 13,752 | 180 | 13,774 | 158 |

Unlike the five-state model, H does not allocate a separate continuous parameter triplet to the wickless combination. Each binary indicator has both outcomes observed for every asset. The positive-wick margins also have many observations. The remaining concern is dependence: the joint event that both wicks are absent occurred only four times across the complete four-asset dataset (two BTC and two BNB); the shared one-factor model must not be assumed to estimate that joint probability reliably merely because the marginal absence counts are larger.

The synchronized subset has 13,932 timestamps. Its per-asset counts are:
- BTC: upper present 13,811 / absent 121; lower present 13,819 / absent 113.
- ETH: upper present 13,834 / absent 98; lower present 13,831 / absent 101.
- BNB: upper present 13,619 / absent 313; lower present 13,797 / absent 135.
- SOL: upper present 13,752 / absent 180; lower present 13,774 / absent 158.

### Trade-offs and required falsification

**Advantages**
- Avoids 625-way categorical parameterization and unsupported state-specific continuous slots.
- Uses exact zero values for absent wicks; no arbitrary epsilon or threshold.
- Preserves OHLC inequalities by construction.
- Gives an explicit, normalized one-dimensional mixed likelihood.
- A shared factor can induce dependence among all eight presence indicators and continuous geometry.

**Limitations**
- Conditional independence of the eight binary indicators given one factor may miss pair-specific, asymmetric or tail co-occurrence.
- Conditional residual independence between wick magnitudes and other continuous coordinates may be too restrictive.
- Gaussian body/gap residuals and lognormal wick magnitudes may miss heavy tails or multimodality.
- Exact zero-range observations have probability zero and would be out-of-model observations, even though the boundary lies in the support closure.
- Four assets are not fully synchronized over their complete histories; joint fitting must use only valid common timestamps or an explicitly specified missing-data likelihood. The 13,932 synchronized observations are the available complete four-asset rows in the audited snapshot.
- Static one-step factor integration does not establish temporal dependence, a finite recursive state, stationarity, mixing, CLT conditions or forecast calibration.

A falsification comparison, if later approved, must preserve chronological splits and the already approved target/outcome definitions. It must test marginal indicator calibration, joint wick co-occurrence, continuous conditional PITs, joint energy/variogram scores, explicit tail co-exceedance, candle-shape reconstruction, and 24/48-bar path calibration only after the one-step kernel passes. Numerical integration error and parameter-estimation uncertainty must be reported separately. The same factor budget and comparable tail sensitivity must be used for fair alternatives.

### Decision boundary and next gate

H is a more parsimonious and support-compatible candidate than J-min/C-min as currently illustrated, but it is not selected. The next specification task is to examine whether the one-factor conditional-independence structure can reproduce observed upper/lower co-occurrence and cross-asset dependence, and to quantify the joint absence uncertainty. Also decide explicitly whether exact zero-range is an acceptable probability-zero boundary event for the forecast domain or requires a separate atom that cannot be estimated from the present sample.

**Status:** H is a proposed 64/68-parameter static mixed hurdle model only. No user approval to fit, simulate, implement, or replace J/C has been given. No CSV, script, workflow, event definition, detector code or Pine code was changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — descriptive dependence audit for the eight wick hurdles

### Method and scope

A read-only descriptive audit was run on the same 13,932 synchronized full-duration timestamps and exact-decimal wick indicators used in the support audit. The eight binary variables are BTC/ETH/BNB/SOL upper-wick presence and lower-wick presence. Pairwise association is reported as the ordinary Pearson/phi correlation of the binary indicators. This is not a fitted model, hypothesis test, confidence interval, or proof of stationarity.

The existing chronological partitions were retained:
- Training: 5,746 synchronized observations.
- Validation: 4,092 synchronized observations.
- Previously exposed recent period: 4,094 synchronized observations.

### Observed pairwise association

Across all 13,932 synchronized observations, pairwise phi correlations ranged from -0.0123 to +0.2235. The strongest positive pair was BTC upper-wick presence with ETH upper-wick presence (+0.2235). The most negative pair was SOL upper-wick presence with SOL lower-wick presence (-0.0123).

The strongest positive pair differed by chronological partition:
- Training: BTC upper with ETH upper, +0.319.
- Validation: ETH upper with SOL upper, +0.206.
- Previously exposed recent period: ETH lower with SOL lower, +0.269.

The weakest pairwise correlations were close to zero in every partition. Because wick presence is very common (most marginal rates exceed 97%), the raw phi coefficients and joint counts are sensitive to relatively small numbers of absent-wick observations. These descriptive values should not be read as large or stable dependence effects.

### One-factor sign restriction

For the proposed H model, each indicator probability is a logistic function of the same scalar factor with a fixed loading. Conditional independence given that factor implies a testable sign restriction: for any three indicators with nonzero loadings, the product of their three pairwise marginal covariance signs must be nonnegative. This follows because each indicator's conditional probability is monotone in the common scalar factor; the sign of each pairwise covariance is determined by the product of the two loading signs.

In the raw sample phi matrices:
- Training had zero sign-inconsistent triples among the eight indicators.
- Validation had 18 sign-inconsistent triples.
- The previously exposed recent partition had 16.
- The full synchronized sample had six.

Several contradictions involve pairwise correlations extremely close to zero (for example, approximately 0.002 to 0.01 in magnitude). Their signs may be sampling noise, and serial dependence means ordinary iid sign-count reasoning is not valid. Therefore this is a structural diagnostic to test with dependence-aware uncertainty, not a rejection of H. It does show that one-factor conditional independence is falsifiable and should not be assumed adequate merely because it reduces parameter count.

### Implications

1. H's shared factor can induce dependence, but it cannot reproduce arbitrary pair-specific indicator dependence. A statistically credible sign-inconsistent triple would contradict the displayed one-factor conditional-independence model.
2. The strongest pairwise association changes across chronological partitions. This may reflect sampling variability, changing market regimes, or both; the current descriptive audit cannot distinguish them.
3. The model as written is a static unconditional one-step mixture. It has no pre-candle covariates, persistent latent factor, or regime transition. Its unconditional pairwise correlations therefore cannot be treated as the required conditional 4H forecast law.
4. A multi-factor or pair-specific extension might relax the sign restriction, but it would add assumptions and parameters. No such extension is selected or authorized.
5. Any formal assessment must use synchronized timestamp blocks, respect the existing chronology and embargo, and account for sparse absences. It must compare out-of-time joint calibration and proper scores, not choose a factor count by maximizing in-sample correlation fit.

### Next specification gate

Before H can be considered fit-ready, specify a dependence-aware test of its indicator sign restrictions and temporal stability, with uncertainty calibrated for serial dependence and the existing train/validation/recent chronology. In parallel, decide whether H is intended only as a static unconditional benchmark or whether its factor and indicator probabilities must condition on the pre-candle information set. The latter requires an explicit, frozen predictor set and recursive update/state specification; none is authorized yet.

**Status:** descriptive eight-indicator dependence audit completed; no formal inference or model fit performed. H remains a proposal only. No data, script, workflow, event definition, detector code or Pine code was changed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — dependence-aware one-factor sign-constraint test design (proposal only)

### Null restriction to be examined

For H's eight wick-presence indicators, conditional independence given one scalar \(h\) and logistic conditional probabilities with fixed loadings imply:
\[
\operatorname{sign}\{\operatorname{Cov}(J_j,J_k)\}
=\operatorname{sign}(\gamma_j\gamma_k)
\]
whenever the covariance is nonzero. Consequently, there must exist a sign vector \(s\in\{-1,+1\}^8\) such that every nonzero pairwise covariance sign equals \(s_js_k\). Equivalently, the signed graph of nonzero pairwise associations must be balanced: the product of edge signs around every cycle must be positive. This is a necessary condition for H, not a sufficient condition for the full one-factor distribution.

### Proposed inference procedure

1. Keep the eight indicators and their order fixed: BTC upper/lower, ETH upper/lower, BNB upper/lower, SOL upper/lower. Estimate all 28 pairwise phi correlations separately in each of the existing training, validation and previously exposed recent partitions.
2. Preserve synchronized timestamp rows. Any resample must draw the same timestamp multiplicities for all eight indicators; never resample assets or indicators independently.
3. Build a time-indexed influence series for each of the 28 pairwise correlations in each partition, or use a numerically equivalent block-resampling statistic whose validity is documented. The exact estimator and handling of degenerate resamples must be frozen before inference.
4. Select a common block length using the already documented corrected Politis–White selector applied to these 84 partition-specific pairwise influence series, with a floor of 48 bars. This is a proposed reuse of the established selector, not an automatic extension of the previously approved pattern-inference result. Report the raw selector maximum and the common length.
5. Use synchronized stationary-bootstrap resampling within each chronological partition only; no block may cross a partition boundary. Recompute all 28 pairwise correlations in every replicate. Use at least 10,000 replicates and deterministic seeds. Report Monte Carlo diagnostics and sensitivity at block lengths 48, 96 and 192, plus the automatic common length if distinct.
6. Construct simultaneous family-wise confidence intervals for the 84 pairwise correlations (28 pairs × 3 partitions), using a max-absolute-studentized statistic if stable; otherwise a predeclared non-studentized max-deviation procedure. If any required variance or correlation is undefined in a replicate, fail closed and report it rather than silently dropping the replicate or pair.
7. For each partition, create a signed graph containing only edges whose simultaneous interval excludes zero. An edge's sign is the sign of its entire interval. Test whether there exists a vertex sign assignment \(s\) satisfying every constrained edge. If no assignment exists, the simultaneous intervals establish an unbalanced cycle and contradict the one-factor sign restriction at the stated family-wise confidence level. If a compatible assignment exists, the sign restriction is not rejected; this does not validate H.
8. Report all constrained edges, unconstrained edges, cycles/triangles causing any contradiction, partition-specific indicator rates, block-length sensitivity and all failure diagnostics. Do not turn a raw near-zero sign into a rejection.

### Interpretation boundaries

- The sign-graph test is only a necessary-condition falsification test. A pass does not establish the one-factor model's likelihood fit, calibration, tail dependence, temporal validity or Markov property.
- The raw sample's six full-sample, 18 validation and 16 recent sign-inconsistent triples are exploratory diagnostics only; they are not rejections because several involve near-zero pairwise correlations and no dependence-aware simultaneous uncertainty has yet been calculated.
- The training partition's zero raw sign-inconsistent triples does not establish compatibility after uncertainty or goodness-of-fit assessment.
- Pairwise correlation magnitudes can vary with marginal indicator rates even under a common loading sign pattern. A difference in raw phi correlations across partitions is not, by itself, proof of parameter drift. A formal temporal-parameter stability test would require a separate predeclared model and test.
- The validation partition must not be used to choose a new factor count, loading sign, predictor set or alternative after seeing its result. Any model revision requires a fresh prospective evaluation.
- The recent partition is previously exposed and cannot be relabelled an untouched holdout.

### Status and next gate

This is an inference-design proposal only. No bootstrap was run, no p-value or confidence interval was calculated, and no one-factor sign restriction has been accepted or rejected. Before execution, the procedure, selector transfer, studentization/fallback, simultaneous family and interpretation must be approved. No fitting, simulation, script, workflow, data or Pine change is authorized. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-29 — refinement: influence function and cross-partition family-wise coverage (proposal only)

Review of the proposed one-factor sign-constraint test found that a single max-statistic bootstrap over 84 correlations would need a justified joint bootstrap approximation across the three chronological partitions. Resampling each partition separately does not by itself establish that joint approximation, and chronological separation does not prove estimator-error independence.

For a binary pair \((X,Y)\), with means \(\mu_X,\mu_Y\), variances \(v_X,v_Y\), covariance \(c\), and phi correlation \(\rho=c/\sqrt{v_Xv_Y}\), the proposed first-order influence value is:

\[
I_t=
\frac{(x_t-\mu_X)(y_t-\mu_Y)-c}{\sqrt{v_Xv_Y}}
-\frac{\rho}{2}\left[
\frac{(x_t-\mu_X)^2-v_X}{v_X}
+\frac{(y_t-\mu_Y)^2-v_Y}{v_Y}
\right].
\]

Use empirical moments consistently within each partition. This is a first-order linearization, not an exact finite-sample resampling identity.

**Revised simultaneous inference proposal:** retain synchronized stationary-bootstrap blocks within each partition and the common block length selected over all 84 influence series. Within each partition, form a max-absolute-studentized statistic over its 28 correlations. Allocate family-wise error \(0.05/3\) to each partition-level family, giving 98.333...% simultaneous intervals within each partition. The union bound then controls the probability of any false interval exclusion across all 84 intervals at no more than 5%, without requiring cross-partition independence or a joint cross-partition bootstrap.

Studentization requires a predeclared stable long-run-variance estimator and non-degenerate bootstrap variance. Do not switch to a fallback based on which result is more favorable. A non-studentized partition-wise max-deviation fallback is permissible only if its scale, critical-value construction and trigger are frozen before execution; otherwise mark that partition INCOMPLETE. Report all three critical values and diagnostics.

This is still conditional on valid within-partition stationary-bootstrap approximation, block-length adequacy and the first-order influence approximation. No bootstrap or inference was run. The sign restriction remains neither accepted nor rejected; H remains unapproved for fitting. Long-run-variance estimation, fallback trigger, numerical tolerances and diagnostics remain to be specified and approved.


## 2026-12-29 — scope clarification: static H is not a conditional forecast model

The current H candidate defines a contemporaneous shared standard-normal factor for one synchronized four-asset candle. It has no specified factor transition, no link between the factor and the pre-candle information set \(\mathcal F_{t-1}\), and no lagged observable predictors in its margins. It therefore specifies a one-step unconditional joint distribution, not a conditional 4H forecast law.

If an additional assumption were made that a fresh \(h_t\sim N(0,1)\) is drawn independently of \(\mathcal F_{t-1}\) at each origin, then \(p_H(Y_t\mid\mathcal F_{t-1})=p_H(Y_t)\): the same unconditional forecast would be issued at every origin. That temporal independence assumption is not specified or approved. Without a transition or conditioning rule, the conditional law is undefined.

**Scope boundary:** H can only be considered as an unconditional joint OHLC-geometry reference or cross-asset dependence benchmark in its current form. It must not be represented as a context-aware forecast, finite-recursive Markov model or calibrated next-candle predictor. A future conditional extension would need either frozen pre-candle observable predictors with exact effects on all margins, or a persistent latent-factor transition/filter with initialization and update rules. No such extension, predictor set, factor count, regime structure or update rule is selected. Prior negative/neutral feature findings do not justify adding volume, relative ATR, support/resistance or patterns.

Any later conditional model must use only information available at the forecast origin, train/freeze transformations chronologically, respect the approved horizon embargo, and undergo fresh prospective evaluation. This clarification is not approval to fit or implement H. No model, data, script, workflow, detector or Pine code changed; progress remains 80%.


## 2026-12-29 — gap-aware resampling requirement for the one-factor sign test

The synchronized sample contains 13,932 timestamps where all four assets have eligible full-duration candles. It must not be assumed to be 13,932 consecutive 4H observations. The integrity audit records shortened candles and BTC missing 4H slots. Removing excluded timestamps can leave non-consecutive rows in the compressed synchronized table.

A stationary bootstrap applied to compressed row indices could therefore join observations separated by one or more missing/excluded 4H slots. Its nominal block length would count retained rows rather than elapsed 4H bars, creating artificial adjacency and potentially distorting dependence.

**Mandatory pre-inference audit:** reconstruct the full UTC 4H grid within each chronological partition; mark each slot jointly valid only when all four assets have eligible full-duration candles at the exact open time; define breaks for any timestamp gap, any asset integrity-segment change, and partition boundaries. Compute the eight-indicator influence vector only at jointly valid slots, without compressing elapsed time. Report grid/valid/invalid counts by reason, contiguous-run count and run-length distribution, and counts of 48/96/192-bar blocks that fit wholly within valid runs.

The current stationary-bootstrap proposal is not executable until gap handling is specified. Candidate approaches have distinct assumptions:
- Calendar-grid block resampling with a validity mask preserves elapsed time, but must specify missing-slot numerator/denominator treatment and whether missingness is fixed or stochastic.
- Within-run block resampling avoids artificial adjacency, but can discard dependence across gaps; a gap is not automatically a regeneration point.
- A gap-aware dependent bootstrap/HAC method may preserve timestamp distances and the observed mask, but needs its own validity argument.

No approach is selected. Do not choose based on interval width or significance. First perform the read-only common-valid run inventory, then specify a method compatible with the observed structure. If block-length requirements cannot be met, mark the affected partition INCOMPLETE rather than shortening blocks or bridging gaps.

No run inventory, bootstrap, CI or p-value was produced in this step. The sign test remains unrun and unapproved; H remains a proposal. No data, script, workflow, model, detector or Pine code changed. Research progress remains 80%.


## 2026-12-29 — common-valid timestamp run inventory (read-only)

The four frozen main-branch CSVs were re-read and their Git blob SHAs matched the audited snapshots: BTC `794d015f034d7a49ac23437322a5a3bbe0dc9683`, ETH `a578079ce8035401bf231336651956e260020e87`, BNB `9e98df11c3bef5bf27a4b7572c24bc13679be01c`, SOL `9dd7e07bc8de9228acdfbb35079c874c1f9dd171`.

Across the common four-asset overlap (2020-08-11 04:00 through 2026-12-21 00:00 UTC), the exact 4H-grid inventory is:

| Partition | Grid | Joint valid | Invalid | Runs | Run lengths |
|---|---:|---:|---:|---:|---|
| Training | 5,752 | 5,746 | 6 | 7 | 794, 308, 407, 30, 658, 282, 3,267 |
| Validation | 4,092 | 4,092 | 0 | 1 | 4,092 |
| Recent (previously exposed) | 4,094 | 4,094 | 0 | 1 | 4,094 |
| Total | 13,938 | 13,932 | 6 | 9 | — |

All six invalid training slots were common shortened-candle timestamps: 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. All four assets had a source row at each slot, but none was a full-duration 4H candle. No other invalid common-overlap slots were found. Validation and recent are gap-free on the common 4H grid.

Contiguous valid-window start counts:
| Partition | 48 bars | 96 bars | 192 bars |
|---|---:|---:|---:|
| Training | 5,434 | 5,146 | 4,570 |
| Validation | 4,045 | 3,997 | 3,901 |
| Recent | 4,047 | 3,999 | 3,903 |

These are candidate windows, not independent samples or proof of bootstrap validity. The 30-bar training run cannot contain a 48-bar block.

The compressed-row adjacency problem is therefore confirmed and localized to training. Calendar-grid stationary bootstrap with a joint validity mask and influence vector is a candidate, but needs a ratio statistic over valid slots, treatment of resampled valid counts, and a missingness assumption. Within-run resampling is another candidate, but must account for dependence across the six one-slot gaps; gaps are not regeneration points. Neither method is selected.

Next gate: compare and specify the calendar-grid mask and within-run methods, including long-run variance estimation with missing slots. No bootstrap, CI, p-value or model fit was run. No data, script, workflow, detector or Pine code changed. Progress remains 80%.


## 2026-12-29 — irregular-time inference method comparison for the one-factor sign test (proposal only)

### Finding

The read-only common-valid inventory established that the training partition has 5,752 calendar-grid slots and six isolated invalid slots, leaving seven valid runs (lengths 794, 308, 407, 30, 658, 282 and 3,267). Validation and previously exposed recent are gap-free. The six training exclusions are common shortened-candle timestamps, not absent source rows. The inferential target is the distribution of the eight-indicator, 28-correlation influence process conditional on the observed eligible timestamps; the missing timestamps are fixed by the data-integrity rule for this sample.

A literature review compared (a) calendar-grid stationary bootstrap of paired validity-mask/influence observations, (b) within-run block resampling, and (c) the dependent wild bootstrap (DWB) for irregularly spaced observations.

### Assessment of the two original block methods

**Calendar-grid stationary bootstrap carrying (M_t, I_t).** This preserves elapsed 4H time inside sampled blocks and avoids compressed-row adjacency. However, resampling the paired validity mask treats the six observed exclusions as draws from a stochastic missingness process and relocates/repeats them in bootstrap samples. That is not the desired conditional-on-the-observed-mask experiment unless a stochastic, sufficiently stationary missingness mechanism is explicitly assumed. The cause and stochastic law of the six common shortened candles have not been established. A fixed-mask variant would need a separate construction; simply setting missing influence values to zero and then resampling mask/influence pairs does not condition on the actual mask.

**Within-run block resampling.** Restricting blocks to the seven valid runs avoids putting a block across an invalid slot, but it treats run boundaries as resampling boundaries. The six one-slot gaps are not known regeneration points. This loses dependence between observations on either side of each gap (their elapsed separation is two 4H slots), and concatenating sampled runs can create artificial adjacency at joins. Discarding all windows that straddle gaps does not restore the omitted cross-gap dependence. It is therefore not preferred as the primary method without a specific argument that cross-gap dependence is negligible or a method that retains it.

### Stronger candidate: dependent wild bootstrap on actual timestamps

Shao (2010), *The Dependent Wild Bootstrap*, JASA 105(489), DOI 10.1198/jasa.2009.tm08744, explicitly develops DWB for irregularly spaced time series on a lattice. The method attaches dependent mean-zero, unit-variance multipliers to observed timestamps; multiplier covariance is a kernel function of the actual elapsed-time difference divided by a bandwidth. The paper establishes distribution-approximation results for smooth-function statistics under stated moment, weak-dependence, cumulant, kernel, bandwidth and non-degenerate covariance conditions. It also discusses irregular lattice observations with fixed missing locations. This is materially closer to the present fixed-mask design than resampling the mask or splitting at each gap.

Candidate construction for each partition:

1. Keep the full UTC 4H grid as the time coordinate, but compute the eight-indicator/28-correlation influence vector only at the jointly valid timestamps. Do not insert synthetic candles or impute influence values at the six invalid slots.
2. Retain each valid observation's integer calendar-grid index. For valid timestamps (t_i,t_j), use multiplier covariance (a((t_i-t_j)/ell)), where the difference is elapsed 4H slots, not compressed-row distance.
3. Generate one dependent multiplier (W_{t_i}) per valid timestamp and apply that same multiplier to the complete synchronized influence vector at that timestamp. This preserves cross-indicator and cross-correlation synchronization while the multiplier covariance represents serial dependence over actual time distances.
4. For each correlation (j), form the first-order bootstrap perturbation from the centered empirical influence values, e.g. (n^{-1/2}sum_i W_{t_i}I_{j,t_i}), and recompute the partition's max-absolute-studentized statistic across its 28 correlations. This is an influence-function bootstrap, not a raw finite-sample re-estimation of every phi correlation.
5. Treat training, validation and recent as separate chronological families. Retain the already proposed per-partition alpha allocation of 0.05/3 and the union-bound overall 5% family-wise coverage; no cross-partition independence assumption is needed for that allocation.
6. The DWB bandwidth (ell), positive-definite covariance kernel, multiplier construction, studentizing long-run variance estimator, degeneracy rules and finite-sample diagnostics must be specified before any run. The previously computed Politis–White block length 83 belongs to a stationary-bootstrap proposal and is not automatically a valid DWB bandwidth. Values 48, 83, 96 and 192 may be reported as sensitivity candidates only if the DWB bandwidth interpretation is explicitly justified; do not silently transfer the selector.
7. The 30-slot training run is not an obstacle to DWB in the same way it is for a 48-slot contiguous block: DWB does not require selecting a complete observed block. It does not, however, remove the need for adequate dependence range, weak-dependence/stationarity assumptions or reliable long-run variance estimation.

### Important limitations and unresolved assumptions

- DWB is not assumption-free. Shao's results require stationarity/weak dependence and moment/cumulant conditions; the irregular-lattice smooth-function result also imposes geometric and bandwidth conditions. The eight-indicator influence process may be bounded when all marginal variances are nonzero, but weak dependence, approximate stationarity within each partition, and non-degenerate long-run variances still need assessment.
- The empirical phi-correlation influence function is a first-order linearization. DWB applied to it inherits that approximation; it does not make the influence expansion exact in finite samples.
- A single common multiplier per timestamp is required to preserve the joint 28-dimensional dependence structure. Independent multipliers per indicator or per correlation would destroy the cross-series covariance needed for the max statistic.
- Gaussian DWB multipliers are convenient, but Shao notes that Gaussian multipliers generally do not reproduce nonzero third cumulants and therefore do not generally give second-order correctness. The intended claim here would be first-order distribution approximation only, unless a justified non-Gaussian multiplier construction is separately specified.
- DWB's irregular-time theory supports the fixed observed timestamp configuration; it does not prove that the underlying crypto-market influence process is stationary across the full multi-year partition. The three chronological partitions remain separate, and the recent partition remains previously exposed.
- A stable studentizer is still required. Candidate options include a DWB variance estimate using the same kernel/bandwidth or a timestamp-distance HAC estimator with a documented missing-time treatment. No estimator or kernel has been selected. If any required variance is degenerate/unstable, fail closed rather than switch methods after seeing significance.
- The previous corrected Politis–White selector and 83-bar result were designed for stationary block-length selection. They must not be relabelled as a validated DWB bandwidth rule.

### Method comparison decision

Current methodological ranking for further specification, not approval to execute:

1. **DWB on actual valid timestamps, conditional on the observed missing-time pattern:** preferred candidate because the literature directly treats irregularly spaced lattice observations and dependence through actual time distance without resampling the mask or cutting dependence at each gap.
2. **Calendar-grid mask stationary bootstrap:** reserve as a secondary candidate only if a stochastic missingness model is justified, or if a fixed-mask dependent-bootstrap construction is separately specified and validated.
3. **Within-run block resampling:** not preferred because the run boundaries are not known regeneration points and cross-gap dependence would be omitted or artificial joins introduced.

No method is yet approved or executable. The next specification gate is to select and justify the DWB kernel/bandwidth rule, multiplier generation, long-run-variance studentizer, and finite-sample/degeneracy diagnostics for the 28-dimensional synchronized influence process. Then check whether the existing 0.05/3 simultaneous-coverage construction remains correctly studentized under the chosen DWB. No bootstrap, CI, p-value, model fit, simulation, data change, script change, workflow change or Pine change was made. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.

**Primary source:** Shao, X. (2010), “The Dependent Wild Bootstrap,” *Journal of the American Statistical Association*, 105(489), 218–235. DOI: https://doi.org/10.1198/jasa.2009.tm08744. The paper's irregular-lattice treatment and assumptions are particularly relevant; it is not a blanket guarantee for this application.


### DWB specification refinement: kernel, bandwidth and studentization (proposal only)

A candidate specification was examined after the method comparison. It is deliberately not approved for execution.

**Kernel candidate:** Parzen covariance kernel
\[
a(u)=
\begin{cases}
1-6u^2+6|u|^3,&0\le |u|\le 1/2,\\
2(1-|u|)^3,&1/2<|u|\le1,\\
0,&|u|>1.
\end{cases}
\]
Shao (2010) identifies Parzen as a valid positive-semidefinite DWB covariance kernel; it has compact support and the (q=2) behavior used in the paper's irregular-lattice variance results. This makes it a defensible candidate, not a selected kernel. Bartlett is another valid compact-support candidate but has (q=1); no result-based kernel switching is permitted.

**Multiplier construction:** within each partition, generate a mean-zero, unit-variance Gaussian multiplier vector (W) over the observed jointly valid timestamps, with
\[
\operatorname{Cov}(W_i,W_j)=a((t_i-t_j)/\ell),
\]
where (t_i) are integer UTC 4H-grid indices. Use the same multiplier (W_i) for all 28 correlation influence values at timestamp (t_i). This retains the synchronized multivariate structure. The fixed observed timestamp set is not resampled; invalid timestamps are not imputed. Gaussian multipliers target first-order distribution approximation; Shao notes they do not generally reproduce nonzero third cumulants and therefore do not generally establish second-order correctness.

**Studentization candidate:** for each partition, correlation (j), and bandwidth (ell), use the conditional DWB variance of the influence perturbation as the long-run variance estimate:
\[
\widehat V_{j,\ell}
=\operatorname{Var}^*\left(n^{-1/2}\sum_i W_i I_{j,i}\right)
=n^{-1}\sum_i\sum_k I_{j,i}I_{j,k}a((t_i-t_k)/\ell).
\]
The max statistic would be the maximum absolute perturbation divided by the corresponding fixed observed-sample standard error \(\sqrt{\widehat V_{j,\ell}}\). A bootstrap replicate with a non-finite or degenerate required variance, or an unstable covariance factorization, must trigger fail-closed INCOMPLETE status for that partition/bandwidth; no pair or replicate may be silently dropped. This is a proposed studentizer and needs numerical validation before approval.

**Bandwidth unresolved:** the corrected Politis–White selector was developed for the earlier stationary block-bootstrap proposal and cannot be transferred to DWB by renaming its output. Andrews (1991) gives automatic bandwidth selection for HAC estimators under its own regular-time-series setup; it does not, without further derivation, validate an automatic selector for this irregular fixed-timestamp DWB influence process. A timestamp-distance pilot selector would need its own derivation and validation.

For transparent sensitivity only, the previously discussed 48, 96 and 192 elapsed-4H-bar scales could be evaluated as a frozen DWB sensitivity grid; these are not DWB-optimal bandwidths and 83 is not carried over as an automatic value. A sign-constraint conclusion would be treated as robust only if the same simultaneous interval exclusions and incompatible signed cycle persist at all predeclared bandwidths. If any required bandwidth is numerically incomplete, do not select a favorable subset; the overall result remains INCOMPLETE. Whether these scales are too large for the available partitions remains a concern: Shao's smooth-function theorem imposes asymptotic bandwidth growth restrictions (including \(\ell/n^{1/4}\to0\) in its stated irregular-lattice result). For the present partition sizes, \(n^{1/4}\) is only about 8–9 observations, so 48/96/192 are sensitivity stress scales, not values that can be claimed to satisfy a useful finite-sample approximation. This mismatch must be addressed before any inference is run; it may require a separately justified smaller bandwidth range or a different inferential method, never post-result tuning.

**Multiplicity:** for each bandwidth separately, retain 28 correlations per partition, max-absolute-studentized critical values, and the proposed \(0.05/3\) partition-wise family-wise allocation. The same predeclared union-bound logic can cover all three partition families without assuming independence across eras. Requiring the same edge/cycle conclusion at every predeclared bandwidth is an additional robustness gate, not permission to pick the most favorable run.

**References:** Shao (2010), DOI https://doi.org/10.1198/jasa.2009.tm08744; Andrews (1991), “Heteroskedasticity and Autocorrelation Consistent Covariance Matrix Estimation,” *Econometrica* 59(3), 817–858, https://personal.utdallas.edu/~d.sul/Econo2/andrews91.pdf.

**Status:** Parzen/Gaussian DWB and its variance studentizer are candidates only; bandwidth is unresolved, and the stated asymptotic rate concern is material. No bootstrap, simulation, CI, p-value, fit or code/data/workflow/Pine change was performed. Research progress remains 80%.


## 2026-12-29 — fixed-b missing-data inference comparison and DWB rate clarification (proposal only)

### Correction to the DWB bandwidth discussion

The (l_n/n^{1/4}\to0) condition in Shao (2010), Theorem 4.1, is an asymptotic rate restriction for its irregular-lattice smooth-function variance-bias result; it is **not** a finite-sample hard upper bound (l_n<n^{1/4}). For the training partition, (n=5,746) and (n^{1/4}\approx8.7), which is a useful scale diagnostic only. It does not prove that a numerical bandwidth of 48 is invalid at this sample size. It does mean that 48/96/192 cannot be described as comfortably supported by that asymptotic rate condition at the current (n), and the finite-sample approximation error is unquantified. Shao's theorem also requires its stated smooth-function, moment, cumulant, weak-dependence, lattice-design and (l_n)-dependent multiplier conditions; satisfying a bandwidth rate alone is insufficient.

Shao's Section 4 explicitly handles irregularly observed lattice time points using multiplier covariance (a((t_i-t_j)/l)) based on actual time distances. Its asymptotic design is a growing lattice region generated from a fixed finite-union-of-intervals template. The current six isolated invalid slots are fixed observed exclusions in one finite historical training partition; whether the sequence of observed masks satisfies the theorem's asymptotic design formulation is not established. DWB remains a candidate, not a justified ready-to-run method.

### Fixed-(b) HAC with missing observations: candidate family

Rho and Vogelsang (2014), *Heteroskedasticity Autocorrelation Robust Inference in Time Series Regressions with Missing Data*, derive fixed-(b) HAC inference for stationary weakly dependent time-series regression with missing observations. They distinguish:
- **Amplitude-modulated (AM) series:** retain the full calendar grid and set missing score/residual contributions to zero. This preserves elapsed time. For non-random missing locations, the fixed-(b) limit depends on the exact missing-location configuration; critical values therefore need to reflect that configuration.
- **Equal-spacing (ES) series:** delete missing observations and relabel the retained observations consecutively. Their fixed-(b) result has the standard Kiefer–Vogelsang limit for random or non-random missingness, but it deliberately treats retained observations as equally spaced and changes the effective distances. That is not suitable as a direct replacement for our calendar-time dependence target unless the inferential estimand is explicitly changed to retained-observation time.

The AM approach is conceptually closer to our requirement than ES because the six exclusions remain at their true UTC 4H positions. However, the paper's formal setup is regression Wald/t inference, not the current 28 smooth pairwise-correlation estimates followed by a signed-graph compatibility test. Extending its fixed-(b) limit to a 28-dimensional max-absolute-studentized influence process, then constructing simultaneous intervals and a graph-cycle decision, requires a separate derivation. The paper does not supply that result automatically.

The missing slots here are six common shortened-candle exclusions in training, not six demonstrated random failures. The AM non-random fixed-(b) limit depends on their positions; this is a feature rather than a defect if the correct functional limit and critical values can be derived. But the published non-random missing design assumes a stable limiting missing-location configuration/proportions. The exact asymptotic sequence corresponding to six isolated exclusions in our finite training span must be stated before invoking that theorem. A vanishing missing fraction does not by itself establish the needed approximation.

### Comparison and current ranking

1. **DWB on actual valid timestamps:** still the most directly relevant published smooth-function method for irregular lattice observations and smooth correlation functionals. It retains elapsed time and does not require resampling the mask. But the current mask's asymptotic design, weak-dependence/moment conditions, bandwidth adequacy, studentization and finite-sample approximation remain unresolved.
2. **AM fixed-(b) HAC with mask-specific critical values:** promising alternative for a fixed non-random exclusion pattern and potentially avoids pretending that the six gaps are random. It requires a new vector/max-statistic extension of the regression Wald theory and a precise asymptotic treatment of the six locations.
3. **Calendar-grid mask stationary bootstrap:** still problematic because resampling the mask imposes a stochastic missingness model not established by the data. A fixed-mask bootstrap variant would need a separate validity argument.
4. **Within-run block resampling:** still not preferred because the six gaps are not regeneration points; it omits cross-gap dependence or creates artificial joins.

### Implications for the proposed sign-constraint test

Do not run the sign test yet. The next research step is a theory-first comparison of (a) DWB smooth-function inference on the fixed observed time set and (b) AM fixed-(b) HAC inference conditional on the exact mask. For each, establish the target normalization, studentizer, joint 28-dimensional process limit, max-statistic critical value, per-partition family-wise error allocation, and conditions for a simultaneous interval-to-signed-graph conclusion. The proposed (0.05/3) union-bound allocation remains a possible cross-partition multiplicity device, but it does not establish the within-partition max-statistic distribution.

No bootstrap, simulation, CI, p-value, model fit, data/script/workflow/Pine change was made. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.

**References:**
- Shao (2010), “The Dependent Wild Bootstrap,” JASA 105(489), 218–235, DOI https://doi.org/10.1198/jasa.2009.tm08744.
- Rho and Vogelsang (2014), “Heteroskedasticity Autocorrelation Robust Inference in Time Series Regressions with Missing Data,” working paper, August 2014, PDF: https://files.stlouisfed.org/files/htdocs/conferences/2014-nber-nsf/docs/papers/Rho%2C%20Seunghwa.pdf.
- Datta and Du (2012), “Nonparametric HAC Estimation for Time Series Data with Missing Observations,” Federal Reserve IFDP 1060: https://www.federalreserve.gov/econres/ifdp/nonparametric-hac-estimation-for-time-series-data-with-missing-observations.htm.


## 2026-12-30 — correction and scope audit: irregular-time DWB versus fixed-b missing-data inference

### Why this correction is required

A closer theorem-level reading of the primary papers shows that the previous comparison overstated what the cited DWB and fixed-b results directly establish for this 28-dimensional sign-constraint test. The methodological ranking remains a ranking of candidates only; neither method is approved or ready to execute.

### Shao (2010): distinguish the regular-grid distribution theorem from irregular-lattice variance results

The previous notes grouped Shao's regular-grid distribution-approximation theorem and irregular-lattice variance-estimator results too loosely.

- **Theorem 3.1 (regularly spaced observations)** establishes DWB distribution approximation for a scalar smooth-function statistic H(mean(X)), under its mixing, moment, cumulant, bandwidth and multiplier-dependence conditions. The theorem is not itself an irregular-missing-time theorem.
- **Section 4 (irregularly spaced lattice observations)** allows vector observations X_t in R^p and uses dependent multipliers with covariance based on actual time distance, a((t_i-t_j)/l). But Theorems 4.1 and 4.2 establish bias and variance expansions for the DWB long-run-variance estimator under the specified irregular-lattice design and assumptions. They do not establish the same general distribution-approximation result for an irregularly observed smooth statistic, nor a joint 28-dimensional max-statistic result.
- The Section 4 asymptotic observation set is generated by a dilated lattice region R_n -> lambda_n R_0, where R_0 is a fixed finite-union-of-intervals-type region. The paper says the multiplier construction is implementable for arbitrary time configurations, but its theorem-level asymptotic analysis is more restrictive. The six isolated one-slot exclusions in our finite training sample do not automatically establish that the required sequence of sampling regions is satisfied.
- The eight binary indicators' 28 pairwise correlations can potentially be represented as smooth functions of a finite vector of first and second moments when all required marginal variances are nonzero. That observation makes an influence-function route plausible, but does not supply the missing joint irregular-time distribution theorem. A simultaneous max over 28 correlated influence coordinates also requires a justified joint limit and studentization; applying a scalar theorem 28 times would not by itself justify the max critical value.

**Correction to the bandwidth interpretation:** the l_n/n^(1/4) -> 0 condition quoted from Shao Theorem 4.1 is a condition for its irregular-lattice variance-estimator expansion, not a universal distribution-approximation condition for the proposed sign test. The regular-grid Theorem 3.1 has a different bandwidth restriction, l^(-1) + l/n^(delta/(2+2delta)) -> 0. Neither theorem's rate condition can be transplanted to the present irregular, joint max-statistic problem without proving that its other assumptions and asymptotic design apply. The earlier n^(1/4) scale diagnostic remains descriptive only and must not be presented as a direct pass/fail threshold for the sign-test bootstrap.

### Rho and Vogelsang: fixed-b AM results are regression-Wald results, not a ready-made correlation max test

The cited paper appeared as a 2018 working paper and was published in *Econometric Theory* in 2019, volume 35(3), pages 601–629, DOI 10.1017/S0266466618000117.

- Its non-random-missing AM asymptotics treat missing locations as fixed cutoff proportions on [0,1] as T grows. The resulting fixed-b HAR **Wald statistics in time-series regression** have limits that depend on the missing-location configuration, kernel and bandwidth ratio, but are otherwise pivotal.
- Its fixed-location bootstrap preserves the missing dates: it iid-resamples the observed dependent/regressor pairs, places those draws into the original observed positions, and fills the original missing positions with zeros before recomputing the AM regression-Wald statistic. This is not a generic iid bootstrap of the 28 correlation influence coordinates, and the paper does not derive a simultaneous max-statistic or signed-graph test for them.
- The AM model's zero-filled representation and its exogeneity/identification assumptions must be distinguished from our current estimand, which is conditional on the jointly eligible timestamps after excluding shortened candles. Replacing invalid influence values by zero would change the representation and is not justified merely because the AM paper uses zero filling in its regression model.
- The paper's fixed non-random missing-location framework is built around a finite set of cutoff proportions/intervals. Our six isolated exclusions occupy a vanishing fraction of the 5,752-slot training grid; whether their limiting configuration yields a useful nonstandard fixed-b law is not established. Treating six fixed isolated holes as though they were positive-length missing intervals would be an unjustified asymptotic substitution.
- Therefore the AM fixed-b method is a useful comparator, but its regression-Wald theorem and bootstrap cannot be imported into the current 28-dimensional smooth-correlation max test without a separate derivation.

Datta and Du (2012) likewise provide consistent AM and ES HAC estimators for missing-data time-series inference, with different finite-sample bias/variance trade-offs. Their results concern HAC estimation/inference in the stated setting; they do not, by themselves, provide the required joint 28-coordinate max-statistic critical distribution.

### Updated method comparison

1. **DWB on actual valid timestamps:** remains the leading implementation candidate because it preserves elapsed calendar-time distances without resampling the observed mask, and its smooth-function framework is conceptually relevant. However, the specific irregular-lattice theorem cited here supports variance-estimator expansions, not the complete joint distribution approximation required by this sign test. The fixed-mask geometry, dependence assumptions, joint 28-dimensional limit, studentizer and finite-sample behavior remain unproved for this application.
2. **AM fixed-b HAC with mask-specific critical values:** remains a serious alternative because the fixed-b literature explicitly studies non-random missing locations. Its current theorem and bootstrap are for regression-Wald statistics and a different missing-data representation. The six isolated exclusions and the joint max statistic require a new derivation.
3. **Calendar-grid mask stationary bootstrap:** remains unsuitable as the primary conditional-on-this-mask method unless a stochastic missingness model is justified or a valid fixed-mask construction is derived.
4. **Within-run block resampling:** remains unsuitable as the primary method because the seven valid runs are not established regeneration segments and splitting them loses cross-gap dependence.

### Decision and next gate

- **No inference method is selected.** Do not run the sign-constraint bootstrap, calculate confidence intervals or p-values, fit candidate H, or use the descriptive correlations as proof of a one-factor latent structure.
- The next research task is a formal estimand-and-limit comparison: define the exact 28-vector of correlation influence contributions conditional on the observed eligible timestamps; establish whether a joint Gaussian limit with calendar-time long-run covariance is defensible; then determine whether either (i) an irregular-time DWB approximation or (ii) an AM fixed-b construction can validly studentize the 28-vector maximum under the actual six-hole mask. The derivation must explicitly cover the mask asymptotic sequence, normalization, joint covariance, degeneracy, critical-value construction and the mapping from simultaneous intervals to the signed-graph conclusion.
- If neither published framework can be extended without unsupported assumptions, record the sign test as not currently inferentially executable rather than relaxing the mask rule or choosing a convenient bootstrap.
- The proposed cross-partition alpha allocation of 0.05/3 remains only a possible union-bound device; it does not solve within-partition joint inference.
- No bootstrap, simulation, confidence interval, p-value, model fit, data/script/workflow/Pine change was performed. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.

### Primary references

- Shao, X. (2010). “The Dependent Wild Bootstrap.” *Journal of the American Statistical Association*, 105(489), 218–235. DOI: https://doi.org/10.1198/jasa.2009.tm08744. In particular, distinguish Theorem 3.1 from Section 4, Theorems 4.1–4.2.
- Rho, S.-H. and Vogelsang, T. J. (2019). “Heteroskedasticity Autocorrelation Robust Inference in Time Series Regressions with Missing Data.” *Econometric Theory*, 35(3), 601–629. DOI: https://doi.org/10.1017/S0266466618000117. Working-paper PDF: https://seunghwarho.github.io/docs/rho_vogelsang_missing.pdf.
- Datta, D. D. and Du, W. (2012). “Nonparametric HAC Estimation for Time Series Data with Missing Observations.” Federal Reserve IFDP 1060: https://www.federalreserve.gov/econres/ifdp/nonparametric-hac-estimation-for-time-series-data-with-missing-observations.htm.


## 2026-12-30 — finite-deletion asymptotic route for the six training exclusions (proposal only)

### New candidate asymptotic framing

The six invalid training timestamps are six isolated one-slot exclusions from a 5,752-slot calendar grid, not positive-length missing intervals. A potentially simpler framework is therefore worth examining before extending the non-random missing-interval fixed-b theory:

- Let the full latent 4H-grid process be a stationary, weakly dependent vector process (X_t), with the eight binary wick indicators and the 28 pairwise products among them represented in a finite-dimensional moment vector.
- Let (M_n) be the six excluded grid positions and (E_n={1,ldots,T_n}\setminus M_n) the observed eligible positions, with (|M_n|=q=6) fixed as (T_n\to\infty).
- Define the empirical moments and correlations using only (E_n), as the current data protocol requires. The target is the full-grid stationary population moment/correlation parameter, not a claim that the six shortened candles themselves were valid full-duration observations.
- This is an explicit asymptotic model for a finite number of deterministic omissions. It does not assume the six omissions are random or missing at random. It does assume a well-defined latent full-duration 4H process exists at every grid position, including the excluded positions, and that the six omissions remain a fixed finite count in the asymptotic sequence.

### Finite-deletion equivalence: direct derivation

For a bounded scalar/vector component (Z_t), compare the full-grid mean (ar Z_T=T^{-1}\sum_{t=1}^{T}Z_t) with the eligible-only mean (ar Z_{E}= (T-q)^{-1}\sum_{t\in E_n}Z_t). If (sup_t\|Z_t\|\le C), then uniformly over the locations of the (q) omissions,
[
\|\bar Z_E-\bar Z_T\|=O(q/T).
]
Consequently,
[
\sqrt T\,\|\bar Z_E-\bar Z_T\|=O(q/\sqrt T)\to0
quad\text{for fixed }q.
]
The eight binary indicators and their pairwise products are bounded. If each marginal Bernoulli variance is bounded away from zero, the map from their first/second moments to the 28 Pearson correlations is smooth in a neighborhood of the population moments. The same (O(q/T)) equivalence therefore applies to the 28-vector of correlations by a first-order smooth-function argument.

This means the six exclusions need not create a distinct first-order missing-interval limit under this particular fixed-(q) asymptotic sequence. Their actual calendar positions remain important for correct implementation and for finite-sample sensitivity, but not necessarily for the first-order population limit. This conclusion is conditional on the stated latent-process, boundedness, variance-separation and stationarity assumptions; it is not an empirical finding about the six shortened candles.

### Candidate joint DWB route

Shao (2010), Theorem 3.1, establishes regular-grid DWB distribution approximation for a scalar smooth function of a finite-dimensional sample mean under its mixing, moment, cumulant, kernel and bandwidth conditions. The paper separately says DWB can be implemented at arbitrary irregular time configurations, but its Section 4 lattice results are variance-estimator expansions rather than a general irregular-time distribution theorem. The finite-deletion argument above offers a possible bridge: compare the eligible-only statistic and its DWB perturbation with the corresponding full-grid latent-process versions, then use the regular-grid result.

For the current 28 correlations, a candidate route is:

1. Form a finite-dimensional vector (X_t) of the eight indicators and the 28 pairwise products. The correlation vector is a smooth 28-dimensional function (G(\bar X_T)) wherever all eight marginal variances are positive.
2. Use one common dependent multiplier (W_t) for the entire vector at each UTC 4H timestamp, with the regular-grid DWB covariance (\operatorname{Cov}(W_t,W_s)=a((t-s)/\ell)). The same multiplier must act on all 28 influence coordinates to preserve cross-coordinate dependence.
3. Establish joint conditional convergence of the 28-vector. A possible proof is Cramér–Wold: for every fixed (c\in\mathbb R^{28}), (c'G(\bar X_T)) is a scalar smooth function of the finite moment vector, so the scalar DWB theorem may be applied if its assumptions hold for that function. Because the dimension 28 is fixed, joint convergence plus the continuous mapping theorem would then cover the maximum of the 28 studentized coordinates. This step still requires a careful conditional Cramér–Wold argument; 28 separate marginal bootstrap checks alone are not enough.
4. For the six omitted positions, couple the observed-time multiplier process to the full-grid process by using the same full-grid multiplier realization and omitting the six unavailable score contributions. With bounded influence coordinates and fixed (q), the omitted contribution to a root-(T) multiplier sum is (O_p(q/\sqrt T)). For a compact-support kernel with bandwidth \(\ell=o(T)\), the omitted rows/columns in the conditional covariance sum involve at most (O(q\ell)) grid pairs, giving a normalized difference of order (O(q\ell/T)) under bounded scores. These are proof targets to formalize, not a published theorem already established for this application.
5. Construct the max statistic from the 28 centered bootstrap perturbations, each divided by its own nondegenerate conditional DWB standard error. Use the conditional distribution of the maximum absolute studentized coordinate to obtain one simultaneous critical value per partition. A common multiplier vector is essential; independent bootstrap draws per correlation would lose the joint dependence needed for the max critical value.

### Conditions and failure gates still unresolved

- **Latent full-grid interpretation:** the six source rows are shortened candles, not ordinary missing values. The finite-deletion argument requires a defensible latent full-duration 4H process at those grid positions. The shortened OHLC rows cannot simply be treated as valid observations or imputed. If the target is defined only on actually eligible candles rather than a latent full-grid population, the estimand must be stated differently.
- **Stationarity / weak dependence:** the DWB theorem requires a stationary weakly dependent process and explicit mixing, moment and cumulant conditions. Binary indicators and their products satisfy bounded-moment requirements, but stationarity, mixing rates and the required cumulant summability have not been established for BTC/ETH/BNB/SOL wick geometry. Regime changes may invalidate a single stationary population parameter.
- **Moment-map regularity:** all eight population Bernoulli variances must be bounded away from zero. Sample marginal variance near zero or a degenerate influence variance makes the affected partition INCOMPLETE; no continuity correction, pair deletion, or silent regularization is authorized.
- **Joint covariance:** Cramér–Wold must establish the full 28-dimensional conditional bootstrap law, including possible singular covariance directions. The max mapping is continuous, but coordinate studentizers must be finite and strictly positive. A singular joint covariance is not automatically fatal; zero coordinate variances are.
- **Bandwidth:** the regular-grid Theorem 3.1 condition is (\ell^{-1}+\ell/n^{\delta/(2+2\delta)}\to0), alongside the theorem's other assumptions. This is an asymptotic rate condition, not a finite-sample hard cap. No bandwidth selector or finite-sample value is chosen. The previous 48/96/192 elapsed-bar values remain sensitivity ideas only and are not automatically justified by the regular-grid theorem.
- **Finite-sample bridge:** the (O(q/\sqrt T)) point-estimator bound and the proposed (O(q\ell/T)) covariance bound need a complete proof with the exact estimated influence functions, centering, studentization and multiplier construction. Their finite-sample accuracy at (T=5,752) has not been established.
- **Multiplicity and graph decision:** only after valid within-partition max-statistic coverage is established could simultaneous intervals be used to mark edges whose correlations exclude zero. A cycle with an incompatible product of edge signs would reject the one-factor sign restriction; absence of such a cycle would not prove the one-factor model. The proposed 0.05/3 allocation remains a cross-partition union-bound proposal, not a substitute for within-partition joint validity.

### Updated method ranking and decision

1. **Regular-grid DWB plus a proved fixed-finite-deletion bridge:** now the leading theoretical route to investigate. It uses the regular-grid smooth-function distribution theorem rather than claiming that Shao's irregular-lattice variance expansions prove the required distribution result. Its latent full-grid estimand, stationary/mixing assumptions, finite-deletion bootstrap equivalence, joint 28-vector result, studentization and bandwidth remain unproved.
2. **Irregular-time DWB under Shao Section 4:** still a useful implementation framework for actual timestamp distances, but the cited irregular-lattice theorems do not establish the required joint distribution approximation for this statistic.
3. **AM fixed-b HAC:** remains a comparator, but its published non-random-missing results concern regression-Wald inference and missing-location configurations unlike six isolated finite exclusions. It is no longer the first route to pursue if the finite-deletion bridge can be proved.
4. **Calendar-grid mask stationary bootstrap / within-run resampling:** remain unselected for the reasons recorded above.

**Decision:** no inference method is selected or approved. Do not run a bootstrap, simulation, CI, p-value, fit candidate H, or change data/scripts/workflows/Pine. The next theory task is to formalize the finite-deletion coupling for the exact 28 influence coordinates and the joint max statistic, then assess whether the stationarity and weak-dependence assumptions are defensible for the asset data. If those assumptions cannot be defended, record the sign test as not inferentially executable on the current historical partitions.

**References:**
- Shao (2010), “The Dependent Wild Bootstrap,” JASA 105(489), 218–235, DOI https://doi.org/10.1198/jasa.2009.tm08744. Theorem 3.1 (regular-grid distribution approximation), especially lines discussing the smooth-function model and its assumptions; Section 4 is a separate irregular-lattice variance-estimator treatment.
- Friedrich, Smeekes and Urbain (2020), “Autoregressive wild bootstrap inference for nonparametric trends,” working paper: https://cris.maastrichtuniversity.nl/ws/portalfiles/portal/53572520/Smeekes_2020_Autoregressive_wild_bootstrap_inference.pdf. This is a related dependent wild-bootstrap literature lead, not a direct theorem for the present correlation max test.
- Hounyo (2023), “A Wild Bootstrap for Dependent Data,” Econometric Theory 39(2), 264–289, DOI https://doi.org/10.1017/S0266466621000487. Related smooth-function inference under near-epoch dependence and heterogeneity; not directly a missing-grid 28-coordinate max result.


## 2026-12-30 — dependent wild-bootstrap alternatives and joint-limit conditions (proposal only)

### Shao Theorem 3.1: explicit joint-limit and covariance requirements

A further theorem-level review clarifies what the regular-grid route would need.

- Shao's Theorem 3.1 is stated for a scalar smooth function (H(\bar X_n)) of a stationary (p)-dimensional process. Its assumptions include a strong-mixing summability condition, a finite (2+\delta) moment, summability of fourth-order cumulants, a nonsingular long-run covariance matrix \(\Sigma_\infty\), and an \(\ell\)-dependent multiplier process with the stated kernel and bandwidth conditions.
- The proof first establishes a multivariate Gaussian approximation for the sample-mean vector and its DWB counterpart (Appendix equation A.1), before applying the smooth-function argument. This supports a possible Cramér–Wold route for the fixed 28-dimensional correlation vector, but does not make the vector result assumption-free.
- For any fixed (c\in\mathbb R^{28}), (c'G(\bar X_n)) is a scalar smooth function of the finite-dimensional moment vector. The scalar theorem can cover that direction only when its derivative at the population moment is nonzero and the underlying moment-vector assumptions hold. A complete proof must establish the conditional Cramér–Wold convergence uniformly enough for the intended joint law, not merely report 28 marginal bootstrap diagnostics.
- The max-absolute-studentized mapping is continuous when each of the 28 coordinate standard errors is strictly positive. The full joint Gaussian covariance may be singular without necessarily preventing a max distribution, but Shao's stated theorem assumes the covariance of its underlying moment vector is nonsingular. We cannot silently replace that assumption with a weaker one. A reduced moment representation or a theorem allowing singular covariance would require a separate derivation.
- The underlying moment vector can be formed from the eight wick indicators and their 28 pairwise products. All components are bounded, so finite-moment requirements are straightforward; strong-mixing summability, fourth-order cumulant summability, nonsingular long-run covariance and nonzero coordinate long-run variances are not established by boundedness.

### Finite-deletion coupling: refined proof obligations

The prior order calculations remain useful but are not yet a complete bootstrap theorem.

- For a fixed number (q=6) of omitted positions and bounded moment vector (X_t), the eligible-only and full-grid sample means differ by (O(q/T)), uniformly in omission locations. The root-(T) difference is (O(q/\sqrt T)=o(1)).
- For a compact-support multiplier covariance kernel, each omitted grid position has at most (O(\ell)) nonzero covariance partners. With bounded influence scores, the omitted rows and columns of the normalized conditional covariance sum are therefore of order (O(q\ell/T)), provided \(\ell=o(T)\). This is a deterministic order bound under the stated boundedness and kernel-support conditions, not yet a bound for the complete studentized statistic.
- A rigorous bridge must also account for: estimated rather than population influence functions; sample centering; the difference between eligible and full-grid denominators; the multiplier covariance factorization; studentizer consistency; and the conditional distribution of the maximum. The same multiplier realization must be coupled on common observed positions.
- The latent full-grid interpretation remains an explicit assumption. The shortened source candles are not valid observations of full-duration OHLC geometry. We neither impute nor substitute them. The asymptotic argument concerns a hypothetical underlying full-duration process at those six positions and the eligible-only estimator's first-order equivalence to its population target. If that latent target is not acceptable, this bridge is not available.

### Additional bootstrap literature reviewed

**Autoregressive wild bootstrap (AWB):** Friedrich, Smeekes and Urbain (2020), *Journal of Econometrics* 214(1), 81–109, DOI 10.1016/j.jeconom.2019.05.006, establish pointwise and simultaneous confidence-band validity for a smooth deterministic trend with serial dependence, heteroskedasticity and a general missing-data mechanism. Their formal model includes a smoothly varying missing probability bounded away from zero, a weakly dependent missingness process, and an exogeneity condition relating missingness to the stochastic error process. Their target is a nonparametric trend, with local smoothing and a time-varying missingness design. This is not the current stationary smooth-function correlation estimand, and the six deterministic shortened-candle exclusions do not automatically satisfy their missingness model. AWB is a literature comparator, not a selected method.

**Wild bootstrap for dependent data (WBDD):** Hounyo (2023), *Econometric Theory* 39(2), 264–289, DOI 10.1017/S0266466621000487, establishes first-order distribution approximation for smooth functions of sample means under near-epoch dependence and develops a variance estimator robust to heteroskedasticity and dependence of unknown form. The published result is a promising alternative if stationary strong-mixing assumptions prove too restrictive. However, it does not directly establish a fixed-mask missing-grid bridge, nor a joint 28-dimensional max-statistic with the required simultaneous intervals. It cannot currently replace DWB without a new derivation.

### Updated assessment

1. **Regular-grid DWB plus fixed-finite-deletion bridge:** remains the leading candidate if the latent full-grid estimand and stationary mixing/cumulant assumptions can be defended. The joint Cramér–Wold/max result, nonsingular moment-vector long-run covariance, studentization and finite-sample bridge remain unproved.
2. **WBDD:** potentially relevant if dependence/heterogeneity assumptions motivate near-epoch-dependent theory, but no direct missing-grid or joint max theorem for this application has been established.
3. **AWB:** has strong missing-data and simultaneous-band theory for a different smooth-trend model and missingness mechanism; not directly transferable.
4. **Irregular-lattice DWB variance theory and AM fixed-b HAC:** retain their previously recorded scope limitations.
5. **Mask-resampling stationary bootstrap / within-run block resampling:** remain unselected.

**Decision:** no inference method is selected or approved. No bootstrap, simulation, CI, p-value, fit, data change, script/workflow change or Pine change was made. Next gate: decide whether the latent full-grid target is substantively acceptable; then prove the exact 28-coordinate finite-deletion coupling and joint maximum approximation under explicit dependence and nonsingularity assumptions. If the assumptions cannot be defended, the sign test remains not inferentially executable on the current historical partitions.

**References:**
- Shao (2010), “The Dependent Wild Bootstrap,” JASA 105(489), 218–235, DOI https://doi.org/10.1198/jasa.2009.tm08744. Theorem 3.1 and Appendix proof, especially the multivariate sample-mean approximation.
- Friedrich, Smeekes and Urbain (2020), “Autoregressive wild bootstrap inference for nonparametric trends,” *Journal of Econometrics* 214(1), 81–109, DOI https://doi.org/10.1016/j.jeconom.2019.05.006.
- Hounyo (2023), “A Wild Bootstrap for Dependent Data,” *Econometric Theory* 39(2), 264–289, DOI https://doi.org/10.1017/S0266466621000487.


## 2026-12-30 — estimand choice and finite-block missingness literature (proposal only)

### Estimand distinction

The six shortened-candle exclusions do not force us to choose between imputing those rows and abandoning a population estimand. Three different targets must be kept separate.

1. **Latent full-duration 4H process population (preferred candidate, not approved):** define each (X_t) as the wick-indicator/moment vector that would be generated by aggregating the underlying market path over the fixed UTC 4-hour interval, whether or not the exchange archive supplies a valid candle row. At the six excluded positions, (X_t) is conceptually defined but unobserved. The shortened source rows are not substitutes, are never used, and are not imputed. The eligible-only estimator is a finite-deletion estimator of this full-grid population target.
2. **Eligible-row finite-sample descriptive target:** define the object strictly as the sample correlation matrix calculated over the 5,746 valid rows. This is a well-defined descriptive statistic for those rows and requires no latent values. It does not, by itself, define a stationary population parameter or justify bootstrap confidence statements about future/other market intervals.
3. **“Conditional on eligibility” population target:** because the six exclusions are a fixed deterministic integrity mask rather than a stochastic sampling rule, conditioning on this particular mask does not create a distinct stationary population in any automatic way. Under an expanding calendar grid with a fixed finite mask, its fraction vanishes; under the stationary full-grid model it converges to the same population as target 1. A genuinely different conditional population would require a separately specified stochastic eligibility mechanism and target distribution, neither of which is established here.

### Directly relevant finite-block missingness result

Giraitis and Marotta (2023), “Estimation on Unevenly Spaced Time Series,” *Journal of Time Series Analysis* 44(5–6), 556–577, DOI 10.1111/jtsa.12704, is a useful bridge reference.

- Their model treats observed timestamps as a partially observed stationary linear process. Their Theorem 1 and Corollary 2 allow a broad observation mask independent of the underlying process and establish asymptotic normality for a mean estimator using the observed timestamps.
- Their Theorem 7 adds a low-cluster condition: the number (M) of contiguous observed-data clusters satisfies (M=o(\sqrt n)). Under that condition, the variance normalization and asymptotic behavior of the irregularly observed sample mean agree with the evenly spaced case.
- Their simulation explicitly includes a deterministic mask with a finite number of missing blocks. This is closer to the current six isolated omissions than a recurring or positive-density missingness pattern.
- If the historical calendar grid is extended forward while retaining the same six fixed holes, the number of contiguous eligible runs remains bounded (at most seven), so the paper's low-cluster growth condition is structurally compatible with this mask. This observation is about the mask geometry only; it does not establish the stochastic-process assumptions or prove the result for our statistic.

**Transfer limits are material:** the paper's main estimand is a mean of a stationary linear process. It does not directly prove asymptotic validity for a 36-component vector of wick indicators and pairwise products, the nonlinear 28-correlation map, estimated influence functions, a dependent wild bootstrap, or the max-absolute-studentized statistic. Its independence condition is trivially satisfied for a fixed deterministic mask as a mask/process independence statement, but that does not establish that the source's shortened-candle mechanism is unrelated to market conditions in a broader data-generation sense, nor does it establish stationarity of wick geometry. The paper's result is a theoretical precedent for finite-block deletion, not a ready-made theorem for this application.

### What can and cannot be concluded

- The six rows can remain excluded from every feature and outcome calculation. No shortened OHLC value is to be reconstructed, imputed, or substituted.
- If the scientific question is the population dependence structure of valid fixed-duration 4H wick events, the latent full-duration process is a coherent target: the market path over each fixed interval defines the theoretical bar, while the archive has six unavailable/invalid measurements. This is a modelling interpretation, not a verified property of the source records.
- Under that interpretation, a fixed finite number of missing observations is asymptotically negligible for bounded moment means. The Giraitis–Marotta result strengthens the plausibility of the finite-block argument for means, but the exact 28-correlation DWB bridge still needs a separate proof.
- If the user instead wants only a description of the actual valid rows, report the 28 correlations descriptively and do not attach population/bootstrap claims. Calling this a separate “eligible-only population” would overstate what the deterministic finite mask defines.
- No evidence currently shows that shortened-candle generation is independent of volatility, exchange outages, or market regime. For a fixed deterministic six-point mask, the asymptotic argument conditions on the realized mask; for a causal claim about why those rows were shortened, source-mechanism evidence would be required.

### Provisional recommendation and unresolved gate

For research about the general dependence structure of valid 4H wick geometry, carry the **latent full-duration process population** as the leading estimand candidate, with the six values explicitly unobserved and never imputed. It gives the sign-correlation question a meaningful population interpretation and permits a fixed-finite-deletion proof strategy. Keep the eligible-row correlation matrix as a descriptive sensitivity/reporting object. Do not describe the eligible-row finite-sample statistic as a separate stationary population.

This remains a proposal, not a user-approved estimand decision. Before any inferential execution, still establish stationarity/weak dependence, the moment-vector covariance conditions, the exact 28-dimensional finite-deletion coupling and the joint maximum approximation. No bootstrap, simulation, confidence interval, p-value, fit, data/script/workflow/Pine change or inference was run.

**References:**
- Giraitis, L. and Marotta, F. (2023), “Estimation on Unevenly Spaced Time Series,” *Journal of Time Series Analysis* 44(5–6), 556–577. DOI https://doi.org/10.1111/jtsa.12704. Theorem 1, Corollary 2, Theorem 7 and the finite-missing-block simulation.
- Shao, X. (2010), “The Dependent Wild Bootstrap,” *Journal of the American Statistical Association* 105(489), 218–235. DOI https://doi.org/10.1198/jasa.2009.tm08744. Theorem 3.1 remains a separate smooth-function DWB route with its own assumptions.


## 2026-12-30 — exact finite-deletion coupling for the 28-correlation DWB statistic (proof sketch only)

### Fixed-dimensional statistic and influence representation

Let (J_t=(J_{1t},\ldots,J_{8t})\in\{0,1\}^8) be the eight synchronized wick-presence indicators (upper/lower for BTC, ETH, BNB and SOL). Form the 36-dimensional bounded moment vector
[
X_t=(J_{1t},\ldots,J_{8t},J_{1t}J_{2t},\ldots,J_{7t}J_{8t})\in[0,1]^{36},
]
with one coordinate for each of the 28 unordered pairs. Let (mu=E[X_t]). The 28 Pearson/phi correlations are a smooth map (G(\mu)\in\mathbb R^{28}) wherever all eight Bernoulli variances (p_i(1-p_i)) are strictly positive.

If the eight population variances are bounded below by a fixed (v_0>0), then (G) has bounded first derivatives on a sufficiently small compact neighborhood of (mu). The 28-dimensional influence vector
[
\psi_t=DG(\mu)(X_t-\mu)
]
is therefore bounded. This is the key regularity condition that makes a direct finite-deletion coupling possible. It is not enough that the indicators are binary: the lower variance bound is essential because derivatives of correlation become large as a marginal variance approaches zero.

### Point-estimator coupling

Let (M) be the fixed set of (q=6) omitted timestamps and (E_T=\{1,\ldots,T\}\setminus M). Since every coordinate of (X_t) is bounded, the eligible and full-grid moment means differ by (O(q/T)). Smoothness of (G) then gives
[
\sqrt T\{G(\bar X_{E_T})-G(\bar X_T)\}=O(q/\sqrt T)=o(1).
]
Thus the eligible-only correlation estimator is first-order equivalent to the full-grid estimator under the latent-process interpretation. No value at a deleted timestamp is needed in the eligible estimator.

### Coupling the dependent wild-bootstrap numerator

Use the same multiplier realization (W_1,\ldots,W_T) on the full grid and the eligible grid. Compare the linearized numerators
[
B_T^*=T^{-1/2}\sum_{t=1}^T W_t\hat\psi_{T,t},
\qquad
B_{E_T}^*=(T-q)^{-1/2}\sum_{t\in E_T}W_t\hat\psi_{E_T,t}.
]
Under bounded influence scores, fixed (q), multiplier moments sufficient for the DWB theorem, and consistent smooth-function linearization:

- the deleted full-grid terms contribute (O_p(q/\sqrt T));
- the normalization difference contributes (O_p(q/T)) times the normalized multiplier sum;
- replacing full-grid estimated scores with eligible-grid estimated scores changes each common-time score by (O_p(q/T)). With finite first moments for the multipliers, the absolute sum (\\sum_{t=1}^T|W_t|) is (O_p(T)); the normalized absolute-sum bound therefore gives an aggregate (O_p(q/\\sqrt T)) contribution.

Consequently the two 28-dimensional bootstrap numerators are conditionally close in probability at the first-order scale, provided the stated bounds hold. This is a coupling argument, not yet a theorem citation or a completed proof under Shao's exact multiplier construction.

### Conditional covariance and studentization

For a compact-support kernel with bandwidth \(\ell\), an omitted time index has at most (O(\ell)) nonzero covariance partners. With bounded scores, deleting (q) rows and columns from the normalized multiplier covariance sum changes it by (O(q\ell/T)). The score-estimation and centering changes require a parallel bound; under the same boundedness and smoothness conditions their aggregate order is also (O_p(q\ell/T)), up to the exact centering convention.

This suggests a studentized coupling if, in addition:

1. \(\ell\to\infty\) and \(\ell/T\to0\), with the stronger bandwidth rate required by the chosen DWB theorem;
2. every coordinate long-run variance is finite and bounded away from zero;
3. the full/eligible studentizers are consistent and their ratio converges to one coordinatewise;
4. the conditional joint bootstrap law converges for the complete 28-vector;
5. the max-absolute-studentized limit has a continuous distribution (positive coordinate variances suffice for continuity of the maximum's marginal boundary, even if the joint Gaussian covariance is singular).

The final point does not remove Shao Theorem 3.1's nonsingular long-run covariance assumption on its underlying moment vector. A theorem permitting a singular moment covariance, or a justified reduced-rank representation, would still be needed if that assumption fails.

### Finite-sample scale check — not a performance result

At the current training grid size (T=5,752), (q=6), the generic factors are:
- (q/T\approx0.00104);
- (q/\sqrt T\approx0.0791);
- at the previously discussed sensitivity bandwidth \(\ell=83\), (q\ell/T\approx0.0866).

These are order factors, not error bounds with known constants. They show why asymptotic negligibility alone cannot certify that the six deletions have negligible finite-sample effect. The derivative constants may also be amplified by the high wick-presence rates and relatively small Bernoulli variances. No empirical coupling diagnostic or bootstrap comparison was run.

### Proof gaps that remain

- Establish that the latent full-duration wick-indicator process is stationary/weakly dependent over the population being targeted; the historical crypto sample may contain regimes.
- Establish mixing/cumulant and long-run covariance assumptions for the 36-dimensional bounded moment process, not merely its boundedness.
- Verify the population Bernoulli variances are bounded away from zero and all 28 coordinate long-run variances are positive.
- Derive the exact estimated influence function and studentizer used by the intended DWB implementation, including centering and denominator conventions.
- Prove conditional Cramér–Wold/joint convergence for the 28-vector and the max statistic under the exact theorem assumptions.
- Show finite-sample stability at (T=5,752); asymptotic (o(1)) statements do not do this.

**Assessment:** the fixed-finite-deletion route is now more concrete. The Giraitis–Marotta low-cluster result supports the mask geometry for a mean of a stationary linear process, while the direct bounded-score argument sketches why deleting six terms should also be first-order negligible for a smooth fixed-dimensional correlation map and a compact-support DWB construction. Neither source directly supplies the full joint 28-statistic theorem. Regular-grid DWB remains only a candidate, and the latent full-grid estimand remains unapproved.

**Decision:** theory and documentation only. No bootstrap, simulation, empirical coupling check, confidence interval, p-value, fit, data/script/workflow/Pine change or inference was run. Research progress remains 80%; PRs #2, #3 and #4 remain open/unmerged.


## 2026-12-30 — stationarity challenge and locally stationary alternatives (literature review; proposal only)

### Why this is now the main inferential risk

The fixed-finite-deletion argument addresses six unavailable timestamps. It does not address whether a single stationary wick-dependence population is a sensible model for crypto markets across a multi-year partition.

The existing train, validation and previously exposed recent periods are chronological splits, not evidence that each period is internally stationary. Treating each partition separately avoids pooling across those three eras, but still requires a stationary/weakly dependent approximation within each partition. That assumption has not been established.

If the eight wick-indicator means or their pairwise co-occurrence probabilities vary over calendar time, the pooled 36-moment vector estimates a time-aggregated object. Its Pearson correlations need not equal the average of local correlations: changes in the marginal wick rates and between-regime mean shifts contribute to pooled covariance. Consequently, a pooled 28-edge sign graph could reflect regime composition as well as contemporaneous cross-asset dependence. A one-factor sign-cycle conclusion would then be about the pooled historical mixture, not necessarily a stable market-wide relationship.

### Alternative theory reviewed

**Wild bootstrap for dependent data (WBDD), Hounyo (2023):** the published abstract establishes first-order distribution approximation for smooth functions of sample means under near-epoch dependence and describes variance-estimator robustness to heteroskedasticity and dependence of unknown form. This may relax some strong-mixing restrictions. It does not, from the verified theorem description, establish the required locally stationary triangular-array result, fixed-mask bridge, or 28-dimensional max-statistic for this application. It remains a comparator, not a solution.

**Local blockwise wild bootstrap (LBWB), Lin, Song and van der Sluis (2024 manuscript):** develops bootstrap inference for linear time-varying coefficient models under local stationarity. The authors motivate it partly by the limitations of methods restricted to strict stationarity. Its target is a time-varying coefficient curve in a specified regression model, not a smooth function of the 36 wick moments or a uniform max-statistic for 28 correlations. It is evidence that locally stationary bootstrap theory exists, but it is not directly transferable.

**Piecewise locally stationary DWB, Rho and Shao (2018):** develops dependent-wild-bootstrap inference for unit-root testing with piecewise locally stationary errors. This supports the possibility of DWB methods under a specific form of nonstationarity, but the statistic and null distribution are different. It does not validate the present correlation test.

**Locally stationary frequency-domain bootstrap literature:** methods such as the wild time-frequency toggle bootstrap have been used for time-varying autocorrelation bands. Those are frequency-domain/local-spectral procedures and do not directly yield the present finite-dimensional wick-correlation max test.

### Candidate estimands if strict stationarity is not defensible

1. **Partition-specific pooled descriptive correlations:** retain the existing 28 correlations per partition as descriptive summaries only. No within-partition population inference unless stationarity/weak-dependence assumptions are separately supported.
2. **Local correlation functions:** define (ho_{ij}(u)) for rescaled calendar time (u\in[0,1]), and ask whether the sign-cycle restriction holds pointwise or uniformly over time. This changes the scientific null and requires local smoothing, a time-bandwidth choice, and simultaneous inference over both 28 edges and time. No such choices are approved.
3. **Piecewise-constant/regime-specific correlations:** estimate separate dependence structures within regimes. This requires a predeclared break model or independent regime labels; selecting breakpoints after viewing the same data would add another layer of selection and multiplicity. No break model is approved.
4. **Prospective rolling local summaries:** treat the historical sample as exploratory and collect a new prospective sequence with fixed rolling windows and a frozen update rule. This changes the estimand to a time-local operational monitoring target and requires an approved capture and analysis protocol. No collection or workflow change is approved.

A single average of local correlations is not automatically a suitable substitute: correlation is nonlinear, and the sign of an average can differ from the sign of local dependence over much of the period. Any local alternative must specify whether the intended null is pointwise, uniformly valid, or about a predeclared integrated functional.

### Current assessment

- The six-deletion problem now has a plausible asymptotic route under a latent full-grid interpretation.
- The larger unresolved issue is whether the underlying 36-dimensional wick moment process is stationary within the chosen historical partition at all.
- WBDD and locally stationary bootstrap papers broaden the literature options, but none directly proves the desired 28-dimensional joint max approximation under this dataset's structure.
- Until a defensible temporal model is chosen, a valid six-row deletion bridge would not by itself make the sign test inferentially executable.

**Decision:** retain regular-grid DWB plus finite deletion as a conditional theory candidate only. Add local/piecewise-local methods to the literature comparison, not the selected-method list. Keep current partition correlations descriptive unless stationarity is independently defended. No bootstrap, local smoothing, break detection, simulation, confidence interval, p-value, fit, data/script/workflow/Pine change or inference was run.

**References:**
- Hounyo, U. (2023), “A Wild Bootstrap for Dependent Data,” *Econometric Theory* 39(2), 264–289. DOI https://doi.org/10.1017/S0266466621000487.
- Lin, Y., Song, M. and van der Sluis, B. (2024 manuscript), “Bootstrap Inference for Linear Time-Varying Coefficient Models in Locally Stationary Time Series,” local blockwise wild bootstrap. https://pure.eur.nl/ws/portalfiles/portal/145170043/LSS_LBWB_full_manuscript.pdf.
- Rho, Y. and Shao, X. (2019; published online 2018), “Bootstrap-assisted unit root testing with piecewise locally stationary errors,” *Econometric Theory* 35(1), 142–166. DOI https://doi.org/10.1017/S0266466618000038.
- Kirch et al. (2017), “Moving Fourier Analysis for Locally Stationary Processes with the Bootstrap in View,” *Journal of Time Series Analysis*. DOI https://doi.org/10.1111/jtsa.12241.


## 2026-12-30 — local time-varying wick-correlation estimand and pairwise simultaneous-band route (proposal only)

### A directly relevant result identified

Zhang and Shao (2024), “Time-Varying Correlation for Noncentered Nonstationary Time Series: Simultaneous Inference and Visualization,” *Statistica Sinica* 34(4), 2141–2160, DOI 10.5705/ss.202022.0244, directly studies simultaneous inference for the time-varying correlation between two nonstationary time series when their trend/mean functions are unknown. Their abstract emphasizes that ordinary pre-centering can be problematic when means vary over time and develops a local-centering scheme aligned with the time point at which the local correlation is estimated.

This is substantially closer to our target than the earlier time-varying regression or local-autocorrelation papers: each of our 28 edges is a correlation between two synchronized, potentially nonstationary binary wick-indicator series. The result is still pairwise, not a ready-made 8-dimensional correlation-matrix theorem.

### Natural local estimand

For each of the eight wick indicators (J_{a,t,T}\in\{0,1\}), let the local first and second cross-moments at rescaled time (u\in(0,1)) be
[
p_a(u)=E[J_{a,t,T}\mid t/T\approx u],\qquad
m_{ab}(u)=E[J_{a,t,T}J_{b,t,T}\mid t/T\approx u].
]
Define each local edge by
[
\rho_{ab}(u)=
\frac{m_{ab}(u)-p_a(u)p_b(u)}
{\sqrt{p_a(u)(1-p_a(u))p_b(u)(1-p_b(u))}},
\quad 1\le a<b\le8.
]
This is the time-varying Pearson/phi correlation of wick-presence events, not a return correlation and not a forecast probability. It allows both wick prevalence and dependence to evolve. The denominator must be bounded away from zero uniformly on the inference domain; otherwise a local edge is undefined or unstable.

The moment process can be represented by the same 36 bounded coordinates used in the stationary analysis (eight indicators plus 28 pairwise products), now with time-varying expectations. A common local smoothing scheme for all coordinates would preserve a coherent estimated local moment matrix; local correlation is then a smooth transformation where all local Bernoulli variances are positive.

### A route to simultaneous inference without a 28-dimensional max theorem

A potentially useful conservative construction is:

1. For each of the 28 pairs, apply a valid two-series simultaneous confidence-band procedure over the chosen time domain (u\in\mathcal U\), targeting the local correlation curve \(\rho_{ab}(u)\).
2. Allocate familywise error across the 28 pairs using Bonferroni (nominal per-edge error \(\alpha/28\)). Because each pair's band is already simultaneous over time, this gives simultaneous coverage across all 28 edges and all (u\in\mathcal U\) without assuming independence between edges.
3. At each time, classify an edge as positive only when its entire band is above zero, negative only when its entire band is below zero, and unresolved otherwise.
4. Evaluate the predeclared sign-cycle restriction only from this simultaneous sign information. Any cycle-level claim must be formally specified before testing; pairwise sign labels alone do not define a new confirmatory hypothesis.

This construction may avoid the need to establish one bespoke 28-dimensional Gaussian maximum approximation. It does not avoid the need for valid pairwise local-correlation bands, multiplicity control, or adequate local effective sample size. Bonferroni may be conservative, especially when many edges are strongly dependent.

### Assumptions and limitations

- Zhang–Shao's paper is for two nonstationary time series with unknown trend functions. Applying it to each binary wick-indicator pair is conceptually close, but its exact assumptions must be checked against bounded Bernoulli-valued, serially dependent, jointly generated indicator processes before adoption.
- A locally stationary representation requires the data-generating mechanism to evolve smoothly on rescaled time, with local stationary approximations and adequate dependence decay. Abrupt structural breaks are not automatically covered.
- Uniform positivity of each local Bernoulli variance is essential. If a wick type becomes extremely rare or nearly always present in some local period, its correlation is not reliably estimable there. This is a mathematical estimability condition, not a post-hoc reason to delete inconvenient edges.
- Bandwidth controls a real bias/variance tradeoff: wide windows smooth away genuine changes; narrow windows produce noisy local correlations and weak local effective sample sizes. No bandwidth, boundary rule, or inference domain is selected.
- The 2024 paper's pairwise result does not itself establish a joint 28-edge band. Bonferroni is a possible logical bridge only if each pairwise band has the advertised uniform coverage under the actual binary-process assumptions.
- The local target differs from the earlier constant-within-partition correlation matrix. A time-averaged local correlation is not generally equal to the pooled correlation, because correlation is nonlinear and the marginal wick probabilities may vary.

### Comparison with other local methods

- Zhao (2015), “Inference for Local Autocorrelations in Locally Stationary Models,” *Journal of Business & Economic Statistics* 33(2), 296–306, DOI 10.1080/07350015.2014.948177, establishes local-autocorrelation estimation and simultaneous bands for a locally stationary Gaussian-process setting. Useful precedent for time-uniform dependence inference, but autocorrelation of one process is not the cross-series wick correlation required here.
- Karmakar, Richter and Wu (2022), “Simultaneous Inference for Time-Varying Models,” *Journal of Econometrics* 227(2), 408–428, DOI 10.1016/j.jeconom.2021.03.002, develops simultaneous bands for time-varying regression/ARCH/GARCH parameters. It is broader in model classes but not directly a correlation-curve theorem.
- Jentsch, Leucht, Meyer and Beering (2020), “Empirical Characteristic Functions-Based Estimation and Distance Correlation for Locally Stationary Processes,” *Journal of Time Series Analysis* 41(1), 110–133, DOI 10.1111/jtsa.12497, develops local distance-correlation theory for pairwise dependence. Distance correlation measures broader dependence, not the signed Pearson/phi correlation needed for the existing sign-cycle question; it is a different estimand rather than a drop-in replacement.

### Provisional ranking and decision

1. **Leading local-stationarity candidate:** Zhang–Shao pairwise local-correlation bands, with Bonferroni over the frozen 28 edges, conditional on checking the exact theorem assumptions for binary indicators and serial dependence.
2. **Supporting theory:** Zhao local autocorrelation bands and Karmakar–Richter–Wu simultaneous time-varying parameter bands.
3. **Alternative dependence measure only:** local distance correlation, because it does not preserve the signed correlation estimand.
4. **Piecewise-local alternative:** still unresolved for abrupt breaks. Unknown break detection followed by ordinary within-segment inference would be post-selection unless break selection is separated or inference accounts for it.

**Recommendation:** keep the existing pooled 28 correlations descriptive. Carry local pairwise wick correlations as the leading inferential candidate, because the scientific object is a relationship that may evolve over time and a direct time-varying correlation literature now exists. Do not yet replace the stationary candidate or approve an analysis: first verify Zhang–Shao's full assumptions, establish whether the binary wick series can satisfy them, define the sign-cycle null, and determine whether a smooth-local-stationarity approximation is defensible versus abrupt changes.

No local correlations, bandwidths, change points, bands, p-values, simulations, bootstrap, model fits, data/script/workflow/Pine changes or inference were computed or run. This is a literature and estimand proposal only.

**References:**
- Zhang, T. and Shao, Y. (2024), *Statistica Sinica* 34(4), 2141–2160. https://doi.org/10.5705/ss.202022.0244.
- Zhao, Z. (2015), *Journal of Business & Economic Statistics* 33(2), 296–306. https://doi.org/10.1080/07350015.2014.948177.
- Karmakar, S., Richter, S. and Wu, W.B. (2022), *Journal of Econometrics* 227(2), 408–428. https://doi.org/10.1016/j.jeconom.2021.03.002.
- Jentsch, C., Leucht, A., Meyer, M. and Beering, C. (2020), *Journal of Time Series Analysis* 41(1), 110–133. https://doi.org/10.1111/jtsa.12497.


## 2026-12-30 — Zhang–Shao theorem audit, binary-process compatibility, and abrupt-break challenge (proposal only)

### Full theorem assumptions now checked

The Zhang–Shao (2024) local-correlation result is materially more specific than “arbitrary nonstationary time series.” Its Theorem 2 models each series as
(X_i=G(i/n,F_i)), (Y_i=H(i/n,F_i)), where (F_i) is generated by an iid innovation sequence. It requires:

- The time-varying mean functions, covariance and correlation functions to belong to (C^3).
- Physical-dependence tails (	heta_{k,8}(G)+	heta_{k,8}(H)=O(k^{-2})).
- (G,Hin SLC_4), meaning stochastic Lipschitz continuity in time in the (L^4) norm.
- The long-run variance of the correlation influence process, (arpi_V(t)), and both marginal standard deviations to be Lipschitz and bounded away from zero on the full domain.
- Bandwidth (b_n) satisfying (n^{-2/5}b_n^{-1}(log n)^3+n b_n^7log n	o0).

The result provides a simultaneous band over time for one pairwise correlation curve. The paper's procedure estimates local means and derivatives, applies locally homogenized centering with derivative adjustment, estimates a long-run variance function, and uses a simulation-assisted Gaussian calibration for the time supremum. It is not a generic DWB procedure.

### Binary wick indicators create a nontrivial compatibility problem

Bounded binary observations automatically satisfy all finite-moment requirements, but that is not enough for Theorem 2.

For a Bernoulli series whose marginal probability changes smoothly with rescaled time, the minimum probability that two coupled Bernoulli variables with probabilities (p(u)) and (p(v)) disagree is (|p(u)-p(v)|). Their (L^4) distance is therefore at least (|p(u)-p(v)|^{1/4}). If (p) has a nonzero first derivative, this is generally of order (|u-v|^{1/4}), not (O(|u-v|)). Thus the theorem's (SLC_4) condition is not automatically satisfied by an ordinary smoothly varying Bernoulli marginal. A special data-generating representation or stronger flatness may satisfy it, but that must be demonstrated, not assumed.

The same issue can arise when dependence changes through a time-varying joint Bernoulli law, even if each marginal probability is constant. A common-innovation coupling can change the joint binary state with probability proportional to the change in the joint law, producing an (L^4) change of fourth-root order. This is a compatibility warning, not a proof that every binary construction fails.

The remaining assumptions are also substantive:
- A bounded wick flag does not establish (O(k^{-2})) physical-dependence decay; persistent volatility clustering or regime memory may violate it.
- The eight marginal wick variances and each pair's correlation-influence long-run variance must remain bounded away from zero locally.
- Smooth (C^3) correlation and moment curves rule out genuine jumps and may poorly approximate sharp market transitions.
- The six fixed shortened-candle omissions and DATA-01 hard segment boundaries need a separate irregular-design proof. A local kernel window that crosses a hard boundary would violate the existing segmentation rule. One cannot silently smooth across those boundaries; boundary neighborhoods may need exclusion or one-sided estimation, which changes the inference domain and uniform-band problem.

### What the Bonferroni proposal does and does not solve

If each of 28 pairwise procedures genuinely supplies a (1-\alpha/28) band that is simultaneous over its entire prespecified time domain, the union bound gives at least (1-\alpha) simultaneous coverage over all 28 edges and all times, regardless of dependence between edges. This is a valid multiplicity argument.

It does not repair a misspecified pairwise theorem, binary-process incompatibility, irregular missing-grid effects, invalid long-run variance estimates, or poor finite-sample calibration. The simulation-assisted calibration in Zhang–Shao is based on their theorem's Gaussian approximation and is not automatically reliable at our available sample size. Pairwise bands would also be conservative under strong edge dependence.

### Abrupt and smooth changes may coexist

Ng et al. (2026 preprint), “Inference for Multiple Change-points in Piecewise Locally Stationary Time Series,” explicitly models parameter curves that evolve smoothly within regimes but may have jumps or kinks at unknown dates. It formalizes why neither globally smooth local stationarity nor piecewise stationarity alone is always adequate. Its proposed procedure is likelihood/MDL-based for piecewise time-varying autoregressive models; it is not a ready-made method for binary wick-correlation curves, so it is a conceptual comparator only.

Dette, Wu and Zhou (2019), “Change Point Analysis of Correlation in Non-stationary Time Series,” develops correlation change-point inference under a piecewise locally stationary framework without requiring constant means, marginal variances or fourth-order joint cumulants under the no-correlation-change null. This is a closer target-specific reference for testing whether correlation structure changes, but it is still not an estimator/band for all 28 binary wick correlations or the sign-cycle restriction. It may support a predeclared stability diagnostic before attempting local sign inference.

### Revised ranking

1. **Keep Zhang–Shao (2024) as a promising pairwise local-correlation framework, but downgrade it from leading executable candidate to conditional theory candidate** until the (SLC_4), physical-dependence, smoothness, variance and missing-boundary assumptions are defended for binary wick flags.
2. **Investigate correlation-change testing under piecewise local stationarity** (Dette–Wu–Zhou 2019) as a possible diagnostic/alternative estimand. Do not use it to select breakpoints and then pretend the selected segments were fixed in advance.
3. **Use piecewise locally stationary change-point theory** (Ng et al. 2026 preprint) as a framework reference for simultaneous smooth and abrupt changes, not as an adopted procedure; its tvAR likelihood assumptions do not match our binary correlation problem.
4. **Retain pooled within-partition correlations as descriptive only** until a defensible inferential target and method are identified.

### Decision and next proof task

No local correlation estimator, bandwidth, break date, band, multiplicity procedure, or inferential method is approved. No computation, bootstrap, simulation, p-value, confidence interval, model fit, data/script/workflow/Pine change or inference was run.

The next theory task is to compare the exact target and assumptions of Dette–Wu–Zhou (2019) with the proposed 28-edge sign-cycle question, then determine whether a correlation-stability null is a useful preliminary diagnostic or whether the target must be defined directly as a time-varying sign-cycle functional. Keep all break detection exploratory unless its selection is accounted for in inference.

**References:**
- Zhang, T. and Shao, Y. (2024), “Time-Varying Correlation for Noncentered Nonstationary Time Series: Simultaneous Inference and Visualization,” *Statistica Sinica* 34(4), 2141–2160, Theorem 2. https://doi.org/10.5705/ss.202022.0244.
- Dette, H., Wu, W. and Zhou, Z. (2019), “Change Point Analysis of Correlation in Non-stationary Time Series,” *Statistica Sinica* 29(2), 611–643. https://www3.stat.sinica.edu.tw/sstest/j29n2/j29n25/j29n25.html.
- Ng, W.L., Tang, X., Cheung, M.L., Gao, J., Yau, C.Y. and Dette, H. (2026 preprint), “Inference for Multiple Change-points in Piecewise Locally Stationary Time Series.” https://arxiv.org/abs/2601.07400.


## 2026-12-30 — piecewise-local correlation-change test versus sign-cycle inference (proposal only)

### Exact target of Dette–Wu–Zhou (2019)

Dette, Wu and Zhou (2019), *Statistica Sinica* 29(2), 611–643, formulate a CUSUM test of a constant vector of correlations under a piecewise locally stationary (PLS) process. Their null is that every specified correlation coordinate is constant over time; the alternative is that at least one coordinate differs at some times. The statistic is the maximum over time of the Euclidean norm of a vector CUSUM. A wild bootstrap approximates its nonstandard limiting distribution.

Important scope:
- The paper's main presentation is for a scalar series and a pre-specified vector of lag autocorrelations. The authors state that cross-correlation extensions are possible without further difficulty. A 28-coordinate zero-lag cross-correlation vector from eight synchronized wick series is conceptually close, but its exact multivariate construction and proof still need to be written down.
- Its PLS assumptions allow smooth time variation within regimes and abrupt regime changes. The errors are piecewise stochastically Lipschitz, have uniformly bounded moments of order at least eight, and have exponentially decaying physical dependence. The mean trend is smooth; the variance may have an abrupt change. A positive-definite long-run covariance matrix for the vector process is required.
- The paper's theorem uses a vector Gaussian limit and a multiplier wild-bootstrap CUSUM. This is not Shao's dependent wild bootstrap, nor the Zhang–Shao local-correlation band procedure.
- It tests constancy of the entire correlation vector, not the sign-cycle property. Rejection can be driven by a change in magnitude while every edge retains its sign. Non-rejection does not establish constant correlations or stable signs, particularly with limited power.
- Its “relevant change” extension considers a specified one-break comparison and pre-specified relevance thresholds. That does not automatically solve an unknown multi-break, time-varying 28-edge sign-cycle problem.

### Why constant-correlation testing is not the sign-cycle null

Let (ho_{ab}(u)) be a local correlation edge. The constant-correlation null is
[
H_0^{const}: ho_{ab}(u)=c_{ab}quad
	ext{for every edge }(a,b)	ext{ and every }u.
]
A sign-cycle property instead concerns the sign pattern
[
s_{ab}(u)=\operatorname{sign}\{\rho_{ab}(u)\}
]
and a predeclared graph restriction (\mathcal C(s(u))). The desired stability question is closer to
[
H_0^{cycle}: \mathcal C(s(u))=1
quad\text{for all }u\in\mathcal U,
]
or a separately defined time-averaged/occupation version. These hypotheses are not equivalent.

- Constant correlations imply constant signs only when the correlations are nonzero.
- Constant signs do not imply constant correlations.
- A change in a correlation from 0.10 to 0.70 may reject constancy while leaving its sign unchanged.
- A change from a tiny positive value to a tiny negative value can alter a sign-cycle property while having a small absolute magnitude.
- At (ho_{ab}(u)=0), the sign is not robustly identified; sign classification must be “unresolved” unless a predeclared nonzero margin is supported.

Therefore a global correlation-stability test can be an exploratory diagnostic for broad temporal instability, but it cannot be used as a gate that certifies the sign-cycle null. A failure to reject constant correlation is not evidence of sign-cycle validity.

### Candidate inferential route comparison

**A. Local pairwise bands (Zhang–Shao 2024):** directly estimates each (\rho_{ab}(u)), with a simultaneous-in-time band for one pair. Bonferroni across 28 edges can in principle give familywise coverage over all edges and times. Its key obstacle is the theorem's strong (SLC_4) time-smoothness condition, which may be difficult for binary wick indicators with changing Bernoulli laws; it also does not natively accommodate abrupt jumps or our hard data-integrity boundaries.

**B. PLS correlation-change CUSUM (Dette–Wu–Zhou 2019):** better accommodates smooth changes plus abrupt breaks and supplies a vector omnibus test. It may test whether the full 28-edge correlation vector is constant. It does not directly test signs/cycles and requires a PLS dependence/moment model, exponential physical-dependence decay, positive-definite long-run covariance and an exact multivariate cross-correlation extension. Treat only as a stability diagnostic, not the final sign-cycle inference.

**C. Piecewise locally stationary model (Ng et al. 2026 preprint):** allows parameter curves with jumps and kinks, combining smooth local evolution and abrupt changes. The proposed method is specific to time-varying autoregressive models and likelihood/MDL segmentation. It is not a general binary cross-correlation or graph-sign procedure.

**D. Direct sign-margin bands:** the most faithful target would be simultaneous bands for each local correlation edge, with signs declared only when a band is wholly above/below zero. The bands must cover the full edge × time family. This is conceptually aligned with the sign-cycle property but currently lacks a theorem whose assumptions have been shown to hold for our binary series and segmented/missing design.

### Recommended research design (not approved)

1. Keep the 28 pooled within-partition correlations descriptive.
2. Define the scientific null directly as a time-uniform sign-cycle condition, including an explicit treatment of zero/near-zero edges. Do not substitute constant-correlation null.
3. Use PLS correlation-change testing only as an exploratory stability diagnostic, not to choose segments for confirmatory inference.
4. Continue researching a direct uniform sign-margin confidence procedure that can handle binary bounded series, smooth evolution and abrupt breaks.
5. Preserve all eight wick flags and 28 edges as a fixed family; no edge selection or deletion based on observed results.
6. Any method must respect DATA-01 hard segment boundaries and the six invalid shortened-candle omissions. It must not smooth across a hard boundary or silently impute a missing observation.
7. If a defensible method cannot cover the complete intended time domain, report the uncovered regions and restrict the estimand/domain explicitly rather than extrapolating signs through them.

**Current ranking:** direct sign-margin inference is the target; Zhang–Shao is a candidate method conditional on binary-process compatibility; Dette–Wu–Zhou is a candidate global stability diagnostic; Ng et al. is a framework reference for mixed smooth/abrupt changes. No procedure is selected.

No change-point detection, local-correlation estimation, bandwidth selection, bootstrap, simulation, confidence interval, p-value, fit, or data/script/workflow/Pine modification was performed.

**References:**
- Dette, H., Wu, W. and Zhou, Z. (2019), “Change Point Analysis of Correlation in Non-stationary Time Series,” *Statistica Sinica* 29(2), 611–643. https://doi.org/10.5705/ss.2016.0493.
- Zhang, T. and Shao, Y. (2024), “Time-Varying Correlation for Noncentered Nonstationary Time Series: Simultaneous Inference and Visualization,” *Statistica Sinica* 34(4), 2141–2160. https://doi.org/10.5705/ss.202022.0244.
- Ng, W.L. et al. (2026 preprint), “Inference for Multiple Change-points in Piecewise Locally Stationary Time Series.” https://arxiv.org/abs/2601.07400.


## 2026-12-30 — categorical locally stationary processes as a binary-data alternative (proposal only)

### Why this literature matters

The Zhang–Shao and Dette–Wu–Zhou frameworks impose strong stochastic-Lipschitz conditions directly on the observed series in high (L^q) norms. For a binary process whose Bernoulli law changes smoothly, the (L^q) distance between coupled observations can scale as the (q)-th root of the probability of a state change. This makes their high-order stochastic-Lipschitz assumptions potentially restrictive for smoothly varying binary wick flags.

A more natural theory for categorical observations is Truquet's work on locally stationary, time-inhomogeneous Markov chains and categorical time series:

- Truquet (2019), “Local stationarity and time-inhomogeneous Markov chains,” *Annals of Statistics* 47(4), 2274–230 ಸಮಯ? DOI 10.1214/18-AOS1739. It develops local approximation for time-inhomogeneous Markov chains using contracting Markov kernels, including finite-state chains with time-varying transition matrices.
- Truquet (2020), “A perturbation analysis of Markov chains models with time-varying parameters,” *Bernoulli* 26(4), 2876–2906, DOI 10.3150/20-BEJ1210. It studies regularity/differentiability of invariant distributions for locally stationary Markov models, including categorical examples.
- Truquet (2020), “Coupling and perturbation techniques for categorical time series,” *Bernoulli* 26(4), 3249–3279, DOI 10.3150/20-BEJ1225. It develops dependence, stationarity and ergodicity results for autoregressive categorical series with potentially infinite-order dependence and exogenous covariates.

The accompanying categorical-process framework explicitly covers binary and multinomial series with time-varying transition probabilities. It controls local approximations of expectations and mixing, rather than requiring a continuous-valued derivative process for the observed categorical state. This is a better conceptual match to wick flags.

### A possible finite-state formulation

At each 4H timestamp, the eight synchronized wick indicators form a single categorical vector
[
J_t=(J_{1t},ldots,J_{8t})\in\{0,1\}^{8},
]
with 256 possible joint states. A first-order time-inhomogeneous Markov model would assign a transition matrix (P(u)) to the local time (u=t/T). If the local chain is ergodic with invariant distribution (pi(u)), then all local wick means and pairwise joint probabilities can be derived from (pi(u)), and hence so can the 28 local correlations.

This formulation directly respects the synchronized cross-asset state and permits time-varying Bernoulli marginals and dependence through (P(u)). It avoids treating the binary observation itself as a smooth (L^8) random variable.

### Major limitations

- The 256-state first-order Markov model has up to (256\times256=65,536) transition probabilities at each local time before constraints or structure. The current training sample has only 5,752 grid slots, so a nonparametric transition-matrix estimate would be extremely sparse and practically untenable.
- First-order Markov dependence is an unapproved modelling assumption. Wick indicators may depend on longer volatility regimes, lagged market states, and common latent shocks. A higher-order state augmentation would grow exponentially.
- A structured low-dimensional transition model could reduce parameters, but choosing a factorization, latent state, or conditional-logit form would introduce new methodology requiring explicit rationale and user approval.
- Truquet's categorical Markov results do not themselves provide a ready-made simultaneous confidence band for the 28 local correlations or a test of the graph sign-cycle restriction. That would require an additional delta-method/uniform-in-time/multiplicity argument.
- The categorical presentation's Markov-in-random-environment formulation includes strict or sequential exogeneity conditions for covariates. The eight wick flags are jointly derived from market prices, so there is no obvious exogenous covariate decomposition. Treating seven flags as exogenous predictors of the eighth would be unjustified.
- A finite-state chain with piecewise smooth transition matrices can represent smooth changes within regimes; abrupt regime boundaries still need an explicit piecewise model and inference that accounts for unknown boundaries.
- The six shortened-candle exclusions and DATA-01 hard segment boundaries remain. A transition crossing an invalid timestamp is not observable; the chain must restart or the likelihood/estimator must explicitly accommodate the gap. No transition may be fabricated across a hard boundary.

### Assessment

Categorical local-stationarity theory addresses a real weakness in the continuous-valued local-correlation candidates: it allows the observed state itself to be binary while imposing smoothness on transition probabilities or conditional laws. It is therefore a better theoretical language for the data type.

However, the straightforward 256-state Markov implementation is too parameter-heavy for the available history, and no low-dimensional joint model has been justified. This literature is a **model-class alternative**, not an adopted estimator or inference method. It does not yet solve the sign-cycle confidence-band problem.

### Updated method ranking

1. Direct sign-margin inference remains the target.
2. Categorical locally stationary models are now the most natural model-class literature for binary wick indicators, but the feasible joint dependence representation is unresolved.
3. Zhang–Shao local-correlation bands remain a useful comparator, but their (SLC_4) and dependence conditions may not fit smoothly varying Bernoulli observations.
4. Dette–Wu–Zhou PLS correlation-change CUSUM remains a candidate stability diagnostic, not the sign-cycle test.
5. The 2026 piecewise-locally-stationary tvAR method remains a framework reference, not directly transferable.

No Markov model was fitted, no transition matrix estimated, no state order selected, no local probability/correlation curve computed, and no inference or data/code/workflow/Pine change was performed.

**References:**
- Truquet, L. (2019), “Local stationarity and time-inhomogeneous Markov chains,” *Annals of Statistics* 47(4), 2023–2050 DOI https://doi.org/10.1214/18-AOS1739.
- Truquet, L. (2020), “A perturbation analysis of Markov chains models with time-varying parameters,” *Bernoulli* 26(4), 2876–2906. https://doi.org/10.3150/20-BEJ1210.
- Truquet, L. (2020), “Coupling and perturbation techniques for categorical time series,” *Bernoulli* 26(4), 3249–3279. https://doi.org/10.3150/20-BEJ1225.


## 2026-12-30 — 36-moment local-correlation route and BerVAR parameter audit (proposal only)

### Correction and refinement of the 256-state complexity statement

The eight binary wick flags form a 256-state joint observation, but this does not force estimation of an unrestricted 256-by-256 transition matrix.

An unrestricted first-order transition matrix has 65,536 entries (65,280 free row-stochastic parameters). That is one possible model, not the only categorical model. The BerVAR construction of Euán and Sun (2020) derives a transition mechanism from two latent multivariate Bernoulli vectors and is substantially more structured.

For (m=8):
- A fully unrestricted joint law for one 8-dimensional Bernoulli vector has (2^8-1=255) free probabilities.
- BerVAR uses two such latent laws, (Y_t) and (Z_t), so a fully unrestricted latent specification has 510 free probabilities.
- Its quasi-likelihood approximation parameterizes each latent law using 8 marginal probabilities and 28 pairwise correlations: 36 parameters per latent law, or 72 in total.
- The quasi-likelihood matches first- and second-order moments, not all higher-order joint probabilities. The resulting multivariate Bernoulli distribution must still be valid; not every arbitrary set of margins and correlations is compatible.
- BerVAR's model is stationary. Its theoretical consistency result assumes the observed vector process is an ergodic Markov chain and regularity/identifiability conditions. It is not a ready-made locally stationary model.

Thus BerVAR avoids the full transition-matrix burden but still introduces a structured dynamic model with 72 latent moment parameters in its parsimonious quasi-likelihood form. It is a credible comparator, not a selected model.

### The more direct alternative: estimate only the 36 moments our estimand needs

Let (J_t=(J_{1t},ldots,J_{8t})in{0,1}^8) be the synchronized wick-indicator vector. Define the bounded 36-dimensional observable vector
[
W_t=left(J_{1t},ldots,J_{8t},
{J_{at}J_{bt}:1leq a<bleq8}ight).
]
Its locally varying expectation contains exactly:
- eight marginal probabilities (p_a(u)=E[J_a(u)]);
- 28 pairwise joint probabilities (m_{ab}(u)=E[J_a(u)J_b(u)]).

The local correlation is then the smooth transformation
[
ho_{ab}(u)=
rac{m_{ab}(u)-p_a(u)p_b(u)}
{sqrt{p_a(u)(1-p_a(u))p_b(u)(1-p_b(u))}}.
]
This is the same Pearson/phi correlation target already defined. It is not a model for all 256 joint-state probabilities and it does not require a Markov transition matrix.

Advantages:
- Only 36 local moment curves are needed; higher-order joint interactions are irrelevant to this specific pairwise-correlation estimand.
- The same timestamp and smoothing weights can be used for all components, preserving synchronization.
- A common joint confidence region for the 36 moment curves can be mapped through the correlation transformation. This is more coherent than estimating each pair with unrelated local windows.
- Boundedness of every component is automatic.
- The eight Bernoulli variances must remain uniformly bounded away from zero; otherwise the correlation transformation becomes unstable or undefined.

### What the categorical local-stationarity theory contributes

Truquet's categorical framework does not require a derivative process for the binary state itself. Instead, it establishes local approximation and regularity for expectations of functions of categorical states under time-varying transition kernels, together with dependence conditions. In the cited presentation, the approximation theorem assumes:
- time-varying transition kernels are locally approximated at rate (O(|u-t/n|+1/n)) in an (L^r) norm;
- the parameter/covariate process has polynomially decaying alpha-mixing coefficients with exponent (ho>2);
- suitable moment and function-class conditions.

For our finite binary vector, each coordinate of (W_t) is a bounded function of the joint categorical state. This makes the moment-curve target a natural application of that framework, provided a defensible categorical transition representation and its assumptions can be established.

This does **not** itself supply a simultaneous confidence band for the 36 expectation curves. The missing inferential step is a valid vector-valued local empirical-process/Gaussian approximation under the chosen dependence assumptions, followed by uniform inference over time and the 36 coordinates (or a directly derived 28-correlation family). Existing time-varying regression SCB papers are useful theory comparators but cannot be cited as a turnkey theorem for these moment curves.

### Coherent inference construction to investigate

A possible route, not yet proven or approved:
1. Estimate the 36 local expectation curves jointly using a common local-linear smoothing scheme.
2. Establish a simultaneous confidence region covering all 36 curves over the entire prespecified time domain.
3. Map that region through the smooth correlation transformation, using a uniform lower bound on all eight Bernoulli variances.
4. Obtain simultaneous sign decisions for all 28 correlations and all times. An edge is positive only if its entire transformed interval is above zero, negative only if entirely below zero, otherwise unresolved.
5. Evaluate the predeclared sign-cycle restriction using those simultaneous sign decisions. The exact cycle functional and zero-margin rule still need formal definition.

A common confidence region is not automatically obtained by placing 36 marginal confidence bands side by side. Its joint coverage must be established. Likewise, a delta-method approximation is only valid away from degenerate marginal variances and requires uniform control of the nonlinear transformation.

### Abrupt changes and data boundaries

A globally smooth 36-moment curve would exclude abrupt changes. A piecewise locally stationary model could allow smooth evolution inside regimes and jumps at regime boundaries, but unknown break selection must be accounted for in the final inference. The 43 DATA-01 integrity segments are data-validity segments, not evidence of statistical regime changes; they must not be treated as discovered market regimes.

No smoother or bootstrap may bridge shortened candles, missing slots, invalid rows, or other DATA-01 hard boundaries. The local inference domain and any boundary exclusions must be explicit. If a valid inferential domain cannot be established around a boundary, it must remain uncovered rather than be imputed.

### Updated ranking

1. **36-moment local-curve route:** currently the most direct estimand-aligned candidate. It avoids a full 256-state model and the binary (L^8) stochastic-Lipschitz issue by working with bounded observable moment functions. Its simultaneous-inference theorem remains unestablished.
2. **Categorical locally stationary transition model:** useful to justify local expectation approximation and dependence; the finite-state transition representation must be parsimonious and credible.
3. **BerVAR:** useful stationary multivariate-binary comparator for separating instantaneous from temporal dependence; no local-time-varying extension is established here.
4. **Zhang–Shao and Dette–Wu–Zhou:** remain local-correlation and stability comparators with their previously recorded limitations.

No moments were estimated, no bandwidth selected, no model fitted, no confidence region/band/bootstrap/simulation/p-value computed, and no data, script, workflow or Pine code changed.

**References:**
- Euán, C. and Sun, Y. (2020), “Bernoulli vector autoregressive model,” *Journal of Multivariate Analysis* 177, Article 104599. https://doi.org/10.1016/j.jmva.2020.104599.
- Truquet, L. (2019), “Local stationarity and time-inhomogeneous Markov chains,” *Annals of Statistics* 47(4), 2023–2050. https://doi.org/10.1214/18-AOS1739.
- Truquet, L. (2020), “A perturbation analysis of Markov chains models with time-varying parameters,” *Bernoulli* 26(4), 2876–2906. https://doi.org/10.3150/20-BEJ1210.
- Karmakar, S., Richter, S. and Wu, W.B. (2022), “Simultaneous Inference for Time-Varying Models,” *Journal of Econometrics* 227(2), 408–428. https://doi.org/10.1016/j.jeconom.2021.03.002.
- Zhou, Z. and Wu, W.B. (2010), “Simultaneous Inference of Linear Models with Time Varying Coefficients,” *Journal of the Royal Statistical Society: Series B* 72(4), 513–531. https://doi.org/10.1111/j.1467-9868.2010.00743.x.


## 2026-12-30 — componentwise moment bands and a conservative correlation-image construction (proposal only)

### A possible way to avoid a bespoke 36-dimensional maximum theorem

A common 36-dimensional simultaneous confidence region is attractive but may be unnecessarily demanding. If a valid simultaneous-in-time confidence band can be constructed separately for each of the 36 bounded moment curves, then Bonferroni at level (alpha/36) gives joint coverage of all 36 curves over the full time domain:
[
P{ 	ext{all 36 bands cover their curves for every }uinmathcal U}
geq 1-alpha.
]
This union-bound argument does not require independence between moment coordinates. It does require each component's own time-uniform band to be valid under the actual nonstationary serial-dependence and boundary conditions.

Given the resulting joint rectangular confidence set for
the vector (p_1,...,p_8,m_12,...,m_78), each correlation interval can be defined as the infimum and supremum of the correlation transformation over the feasible set at that time, intersected with valid Bernoulli moment constraints. This set-image construction is conservative but preserves coverage: on the event that the true moment vector lies in the joint set, its true correlation lies in the image.

Important qualifications:
- A plug-in delta-method interval is not the same as the full set image and may fail near zero/one marginals or near zero correlation.
- The image must enforce (0<p_a<1), feasible joint probabilities, and the Bernoulli Fréchet constraints max(0, p_a + p_b - 1) <= m_ab <= min(p_a, p_b).
- Uniformly positive marginal variances are needed for a stable correlation estimand; if this cannot be defended, affected edges are non-estimable or unresolved.
- The 36 component bands must cover the same predeclared time domain. Different pair-specific windows would complicate the common family and should not be silently mixed.
- Bonferroni can be conservative, especially because moments share indicators and timestamps, but conservatism is preferable to invalid nominal coverage.
- This construction handles multiplicity across the 36 moments and time only if the component bands are already simultaneous over all time points u. Pointwise intervals followed by Bonferroni do not give time-uniform coverage.

### Remaining theorem gap

The cited categorical local-stationarity results provide local approximation and mixing tools for functions of categorical states, but they do not themselves prove a time-uniform confidence band for a local mean under the exact market-data design. The remaining task is to establish or identify a suitable scalar local-mean SCB theorem for bounded triangular arrays with:
- deterministic equally spaced time design;
- locally changing categorical transition law or another explicitly justified dependence representation;
- uniform mixing/physical-dependence conditions sufficient for a Gaussian approximation;
- smooth moment expectation curves within each regime;
- explicit treatment of abrupt regime changes, if included;
- hard segmentation at DATA-01 integrity boundaries;
- the actual interior time domain and kernel boundary correction.

Zhou–Wu (2010) and Karmakar–Richter–Wu (2022) supply useful simultaneous-inference machinery for locally stationary time-series models, but their regression/causal-process assumptions must be checked against the categorical transition formulation. They are not yet an established drop-in theorem. The 2026 Matsuoka–Torrent preprint studies uniform kernel-average convergence for heterogeneous dependent fixed-design arrays, but uniform consistency alone is not a Gaussian approximation or confidence-band result; it is a possible starting point for the stochastic-error part, not a completed inferential solution.

### Revised preferred theoretical route

The most economical route now appears to be:
1. Establish local approximation and uniform dependence control for the 36 bounded observable moment series, without imposing a parametric 256-state transition model.
2. Find or prove valid scalar simultaneous-in-time local-mean bands for this categorical triangular-array setting.
3. Bonferroni across the 36 moment curves to obtain a joint all-time region.
4. Map that region through the exact Bernoulli correlation formula to obtain conservative edge sign regions.
5. Test the predeclared sign-cycle restriction only when all relevant edge signs are identified over the target domain.

If step 2 cannot be justified, do not claim inferential sign-cycle results. Retain local-moment estimates as descriptive only or return to a separately validated stationary/PLS approach.

No estimator, bandwidth, bootstrap, confidence band, p-value, simulation, or model fit was computed. No code, data, workflow or Pine change was made.

**Additional reference:**
- Matsuoka, D.H. and da Silva Torrent, H. (2026 preprint), “Uniform convergence of kernel averages under fixed design with heterogeneous dependent data.” https://arxiv.org/abs/2603.04681.


## 2026-12-30 — exact scalar local-mean SCB theorem audit (proposal only)

### Truquet (2019): useful local categorical CLT, but not a simultaneous band

The full paper “Local stationarity and time-inhomogeneous Markov chains” was checked, including its finite-state and general-state results.

What it does establish:
- For finite-state time-inhomogeneous Markov chains, uniform contraction of some fixed iterate of the transition kernel and Lipschitz variation of the kernel imply local approximation in total variation and exponentially decaying uniform mixing.
- For bounded functions of a fixed-length block of states, its Proposition 4 gives a pointwise CLT for the global partial sum and a pointwise CLT for a kernel-localized weighted sum at a fixed time (u).
- The paper gives a local likelihood estimator for the transition matrix/invariant distribution and discusses binary time-varying logistic autoregressions.
- Its local MLE theorem gives pointwise asymptotic normality for the parameter curve. It explicitly checks its assumptions for a binary time-varying autoregressive model.

What it does **not** establish:
- Proposition 4 is pointwise in (u), not a weak approximation for the supremum over a continuum of (u).
- The local MLE theorem is also pointwise. The paper's adapted bootstrap result for transition-matrix elements gives pointwise Gaussian convergence, not a time-uniform band for the 36 moment curves.
- Its finite-state route requires a credible Markov state and uniform contraction/Doeblin conditions. The eight-flag 256-state process cannot be assumed first-order Markov merely because it has finitely many possible values.
- The 256-state transition-matrix approach remains parameter-heavy; the paper itself notes that higher-order finite-state transition counts grow exponentially with order.
- Its binary autoregressive example is a specified time-varying conditional logistic model with a finite lag structure. That is a model assumption, not a generic theorem for arbitrary binary observations.

Therefore Truquet provides a strong categorical local-approximation and pointwise-CLT foundation, but it does not close the simultaneous-in-time inference gap.

### Karmakar–Richter–Wu (2022): binary logistic example is real, but not a generic dependent binary mean theorem

The full paper “Simultaneous Inference for Time-Varying Models” was checked, including Assumption 2.1, Theorems 3.2–3.4 and Proposition 5.3.

Positive result:
- Proposition 5.3 explicitly treats a time-varying logistic regression with a Binomial response generated using fresh iid Uniform innovations, and verifies Assumption 2.1 under conditions on the covariate process.
- The paper's Gaussian approximation theorem supports vector-valued influence processes, and Theorem 3.4 constructs simultaneous bands over the interior time domain (T_n=[b_n,1-b_n]).
- Theorem 3.3 requires, componentwise, bounded (2+\varsigma) moments, Lipschitz continuity in (L^{2+\varsigma}) across rescaled time for the stationary influence process, and polynomially decaying functional-dependence tails.
- Theoretical bandwidth conditions include (n b_n^7\log n\to0) and a further lower-rate condition involving the dependence exponent. The theoretical band has slow logarithmic convergence; the authors propose a bootstrap for practical calibration and a separate argument for the time boundaries.

Critical limitation for this project:
- The logistic example is a correctly specified conditional model with a locally stationary covariate process and independent fresh uniforms generating the binary response conditional on the covariates. It does not automatically cover an arbitrary serially dependent eight-dimensional binary vector with contemporaneous cross-dependence.
- The paper's general stationary-approximation condition requires either an (O(n^{-1})) (L^q) approximation of the response process and (L^q)-Lipschitz stationary approximations, or a special recursive-response condition. For a generic threshold-coupled Bernoulli response with smoothly varying success probability, the natural (L^q) change can be of fourth-root/probability order, not linear in time.
- Proposition 5.3 avoids this generic difficulty by imposing a particular logistic conditional data-generating mechanism and exogenous/causal covariate structure. We have no evidence that the eight wick flags satisfy that model.
- Applying it to each of the 36 moment indicators separately would not make the theorem automatically valid: their responses are overlapping functions of the same eight flags, their contemporaneous dependence is strong by construction, and their conditional data-generating law is not established as the paper's logistic model.
- A vector influence process could in principle preserve cross-component dependence, but only after a valid joint estimating equation and stationary approximation have been derived for this specific binary vector. That has not been done.

### Consequence for the 36-moment strategy

The moment-vector strategy remains attractive because it targets only the eight marginal means and 28 pairwise joint means. The literature audit now distinguishes three separate mathematical layers:

1. **Local expectation approximation:** Truquet's categorical framework can justify local approximation of bounded functions of categorical states under a time-varying Markov/contracting-kernel model, or a suitable categorical causal model.
2. **Pointwise local asymptotics:** Truquet's Proposition 4 supplies a pointwise kernel-weighted CLT under its Markov-chain assumptions.
3. **Uniform-in-time inference:** neither that pointwise CLT nor a collection of pointwise intervals yields simultaneous coverage over all time. Karmakar–Richter–Wu supplies a uniform SCB only under its stronger model/functional-dependence assumptions, which have not been shown to fit our eight-flag process.

The remaining research target is a maximal/Gaussian approximation for the vector of localized sums
[
left{rac{1}{sqrt{nb}}sum_t K\!\left(\frac{u-t/n}{b}\right)
(W_{t,j}-\mathbb E W_{t,j}): u\in\mathcal U,\ j=1,\ldots,36\right},
]
under bounded categorical observations, uniform dependence control, smooth expectation curves, and the actual deterministic missing/segmented design. It must deliver a supremum approximation over both (u) and the 36 coordinates, not merely finite-dimensional convergence at fixed (u).

A high-level mixing CLT or pointwise CLT is insufficient. A valid proof must control the continuum/grid approximation, stochastic equicontinuity, bias uniformly, long-run variance estimation, and the impact of the six fixed omissions and all hard integrity boundaries. Abrupt breaks require a separate piecewise model or an explicitly restricted inference domain.

### Current method status

- **36-moment local estimator:** still the preferred descriptive estimator architecture; no estimator has been implemented or calculated.
- **Truquet categorical framework:** suitable local approximation and pointwise inference foundation under a justified categorical Markov model; not an SCB theorem.
- **Karmakar–Richter–Wu:** valid SCB framework for specified time-varying M-estimation models, including a particular logistic example; not a generic binary-vector SCB.
- **Direct sign-margin inference:** remains the scientific target, but no valid simultaneous-in-time procedure has been established.
- **Fallback:** if no suitable uniform theorem is found or proved, report local moment/correlation curves descriptively only. Do not manufacture nominal confidence bands from pointwise standard errors.

No data-derived local moments, bandwidths, curves, estimates, bootstrap, simulation, p-values, or confidence intervals were computed. No data, script, workflow or Pine code was changed.

**References:**
- Truquet, L. (2019), “Local stationarity and time-inhomogeneous Markov chains,” *Annals of Statistics* 47(4), 2023–2050. https://doi.org/10.1214/18-AOS1739.
- Karmakar, S., Richter, S. and Wu, W.B. (2022), “Simultaneous Inference for Time-Varying Models,” *Journal of Econometrics* 227(2), 408–428. https://doi.org/10.1016/j.jeconom.2021.03.002.
- Zhou, Z. and Wu, W.B. (2010), “Simultaneous Inference of Linear Models with Time Varying Coefficients,” *Journal of the Royal Statistical Society: Series B* 72(4), 513–531. https://doi.org/10.1111/j.1467-9868.2010.00743.x.


## 2026-12-30 — nonstationary scalar local-mean SCB theorem candidate (proposal only)

Audited Bonnerjee, Karmakar and Wu, “Gaussian Approximation for Non-Stationary Time Series with Optimal Rate and Explicit Construction,” including Conditions 2.1–2.2, Theorem 2.4 and Section 4.2 / Theorem 4.1.

**Finding:** This is the strongest scalar simultaneous-confidence-band candidate identified so far. Under a causal independent-innovation representation, uniform polynomially decaying functional dependence, truncated uniform integrability, a sufficiently smooth mean curve, and a regular deterministic observation-time density, the paper obtains a supremum-over-time Gaussian approximation for a local-linear estimator. Its jackknife bias-corrected construction uses the maximum of the approximating Gaussian smoother to form a simultaneous band. The irregular design is of quantile-grid form with a smooth density bounded above and away from zero.

**Potential use:** If each of the 36 bounded moment coordinates independently satisfies the scalar theorem, Bonferroni at alpha/36 yields joint coverage over all coordinates and all times. Dependence between the 36 coordinates does not invalidate the union bound. This avoids requiring a bespoke 36-dimensional maximum theorem, but does not relax the validity requirements for any scalar band.

**Unresolved compatibility:**
- Boundedness makes the tail/truncation requirement straightforward, but does not establish a causal innovation representation or the required uniform dependence-decay rate.
- The eight wick flags are price-derived and overlapping; no qualifying uniform physical-dependence bound has been established.
- The theorem's irregular design is a smooth quantile-type grid, not the actual DATA-01 pattern of deterministic missing slots, shortened candles and 43 hard integrity segments.
- Independent short-segment inference may fail asymptotic sample-size requirements; bridging hard boundaries is prohibited.
- Smooth mean assumptions do not cover unmodelled abrupt changes. Piecewise domains would need predeclared boundaries and separate boundary treatment.
- Practical variance-clock estimation and exact theorem bandwidth/exponent restrictions still need detailed audit.

**Decision status:** Not adopted. Strongest candidate, not a validated method. Continue read-only theorem and design-compatibility research. If assumptions cannot be defended, keep local moments descriptive and do not manufacture nominal bands.

No data-derived estimates, bandwidths, standard errors, confidence bands, bootstrap, simulation or p-values were computed. No code, data, workflow or Pine files changed.

Reference: Bonnerjee, S., Karmakar, S. and Wu, W.B., “Gaussian Approximation for Non-Stationary Time Series with Optimal Rate and Explicit Construction,” forthcoming in *The Annals of Statistics*. https://sayarkarmakar.github.io/publications/aos.pdf


## 2026-12-30 — scalar SCB conditions and thresholded-flag dependence transfer (proposal only)

Rechecked Bonnerjee–Karmakar–Wu Conditions 2.1–2.3, Theorems 2.4 and 4.1, and the simultaneous-band construction.

**Theorem precision:** Theorem 4.1 invokes Theorem 2.4. Theorem 2.4 requires Conditions 2.1 and 2.2 with (A>A_0) as specified in equation (2.7); it does not require Condition 2.3's block-variance nonsingularity condition. Condition 2.2 is automatic for bounded centered 36-moment indicators. Condition 2.1 remains substantive: a causal iid-innovation representation and uniform polynomial decay of the functional-dependence tail. Theorem 4.1 also requires a (C^3) mean and design density bounded above and away from zero, plus its bandwidth/interior-domain conditions. Jackknife bias correction and estimated running variance are part of the practical SCB construction.

**Threshold transfer:** For a generic flag (J_t=1\{h(X_t)>c\}), coupling the underlying feature vector and replacing one innovation gives
[
P(J_t\ne J_t^{(k)})\le P(|h(X_t)-c|\le\eta)+P(L\|X_t-X_t^{(k)}\|>\eta)
]
when (h) is (L)-Lipschitz. A uniform margin bound (P(|h(X_t)-c|\le\eta)\le C\eta^\kappa) and an underlying (q)-moment coupling bound (delta_q(k)) imply, after optimizing (eta), disagreement probability (O(\delta_q(k)^{q\kappa/(q+\kappa)})). The binary flag's (L^p) dependence measure is the (1/p) power of that probability. Thus thresholding can preserve sufficiently fast dependence decay but weakens its exponent and requires uniform anti-concentration near each threshold. Ratio-based wick features may not be uniformly Lipschitz near zero candle range; this needs explicit treatment. Pair-product moments inherit a bound by the sum of the two flag disagreement bounds.

**DATA-01 route:** Treat each of the 43 contiguous integrity segments as its own regular-grid problem. Do not smooth across segment boundaries or re-index missing intervals into a continuous grid. A scalar all-time band per moment coordinate and segment, with Bonferroni over (43\times36=1,548) bands if all are one family, gives a conservative global familywise route without independence assumptions. Each segment still needs sufficient asymptotic length, a defensible smooth mean within that segment, and the same uniform causal dependence assumptions. Short or incompatible segments remain uncovered; no minimum length chosen. Integrity segments are not assumed to be market regimes.

**Decision:** Strongest scalar-SCB candidate remains unadopted. Boundedness solves the tail condition only. The next gate is to inspect the exact fixed wick-feature formulas and determine whether their threshold maps have a defensible uniform margin/Lipschitz bound, then assess whether any causal dependence rate can be justified. No data fitting or inference performed; no code, data, workflow or Pine changes.

Reference: Bonnerjee, Karmakar and Wu, “Gaussian Approximation for Non-Stationary Time Series with Optimal Rate and Explicit Construction,” *Annals of Statistics* (to appear). https://sayarkarmakar.github.io/publications/aos.pdf


## 2026-12-30 — exact eight wick-flag formulas not located

Read-only audit of the current repository's analytical specification, six-bar candlestick protocol, research notes and indexed code search did not locate the exact eight wick-flag formulas or thresholds. The notes establish the synchronized eight-flag family and 36-moment estimand, but not the feature transformations, inequality conventions, denominator/zero-range handling or threshold constants.

This blocks a flag-specific dependence-transfer proof. In particular, without exact formulas it is impossible to assess Lipschitz behavior, ratio singularities or uniform anti-concentration near the thresholds. Do not fill this gap with generic candlestick definitions or guessed formulas.

**Prerequisite:** recover the approved definitions from the original study/source or obtain explicit approval for a new specification; document all OHLC inputs, inequalities, thresholds and degenerate-candle handling; then derive each flag's threshold-margin condition and dependence-rate transfer before assessing Theorem 2.4.

No flag definition was proposed or implemented. No data, script, workflow or Pine change was made.


## 2026-12-30 — published SCB theorem and segment-specific time coordinate

Corrected the Bonnerjee–Karmakar–Wu reference to its published form: *Annals of Statistics* 52(5), 2293–2317 (2024), DOI 10.1214/24-AOS2436.

For each DATA-01 contiguous segment, a regular-grid design can be rescaled to [0,1] with design density f=1. The local-linear SCB theorem still requires a C3 segment mean and the causal dependence/tail conditions. The paper's jackknife correction is (2\hat\mu_h-\hat\mu_{\sqrt2h}). For p=4, its stated asymptotic bandwidth range (ignoring logarithmic factors) is (n_s^{-3/4}\le h_s\le n_s^{-3/16}), including (n_s^{-1/5}), with (h_s\to0) and (n_sh_s\to\infty). The band covers only the segment interior, not its endpoints.

**Estimand clarification:** Each segment's rescaled coordinate is local to that segment. Mapping estimates back to UTC yields separate curves on disjoint intervals, not a single continuous global-time curve. No smoothing, connecting, interpolation or extrapolation across DATA-01 gaps. Equal rescaled coordinates in different segments do not imply equal calendar time or a common market regime.

If all 43 segments and 36 coordinates qualify, Bonferroni over 1,548 scalar bands controls familywise error over their covered interiors without cross-segment or cross-coordinate independence. Eligibility cannot be assumed: every segment needs sufficient asymptotic size, smoothness and dependence conditions; no minimum length selected. The 43 segments are data-integrity units, not detected market regimes.

No segment lengths or estimates were computed, no eligibility decisions or bandwidths selected, and no confidence bands calculated. No market data, scripts, workflows or Pine code changed. The theorem remains conditional and unadopted; exact flag formulas and the causal dependence proof remain missing.

Reference: Bonnerjee, Karmakar and Wu (2024), *Annals of Statistics* 52(5), 2293–2317, DOI 10.1214/24-AOS2436.


## 2026-12-30 — read-only DATA-01 segment-length audit for candidate SCB design

A read-only audit was performed directly against the four current branch CSV blobs. A valid observation was defined exactly as a full-duration 4H row with CloseTime = OpenTime + 14,399,999 ms. Every shortened/zero-duration row terminates the current segment and is excluded; a nonconsecutive next valid OpenTime starts a new segment. No smoothing or re-indexing across a boundary was performed. This is a structural count audit only, not a theorem-eligibility decision.

| Asset | Source rows | Valid full bars | Shortened rows | Zero-duration rows | Contiguous valid segments | Segment lengths (bars; ascending) |
|---|---:|---:|---:|---:|---:|---|
| BTCUSDT | 20,462 | 20,441 | 20 | 1 | 22 | 30, 45, 71, 123, 154, 209, 282, 308, 382, 383, 392, 407, 517, 538, 549, 641, 658, 706, 715, 820, 1,058, 11,453 |
| ETHUSDT | 13,999 | 13,993 | 6 | 0 | 7 | 30, 282, 308, 407, 658, 855, 11,453 |
| SOLUSDT | 13,938 | 13,932 | 6 | 0 | 7 | 30, 282, 308, 407, 658, 794, 11,453 |
| BNBUSDT | 14,000 | 13,994 | 6 | 0 | 7 | 30, 282, 308, 407, 658, 855, 11,454 |
| **Total** | **62,399** | **62,360** | **38** | **1** | **43** | — |

The four assets therefore reproduce the previously documented 43 integrity segments and 62,360 valid full bars. Segment sizes range from 30 to 11,454 bars. Six segments are shorter than 100 bars: BTC 30/45/71 and one 30-bar segment in each of ETH, SOL and BNB. Eight are shorter than 200 bars: the preceding six plus BTC 123/154. These are descriptive counts, not selected inferential cutoffs.

**Inference implications:**
- The theorem's asymptotic requirements cannot be certified by these finite segment lengths alone. In particular, the four 30-bar segments are plainly not a credible basis for a nontrivial asymptotic SCB claim; the other short segments also require careful assessment. No segment is declared eligible or ineligible under a formal predeclared rule because no such rule has been established.
- The longest segments dominate the available contiguous history, but pooling them or treating the four markets as independent replications would require a separate dependence/estimand argument. Equal rescaled coordinates across segments do not identify equal UTC times.
- The segment-wise SCB proposal would create separate UTC-mapped curve pieces. Bands must remain blank at every hard boundary and cover only theorem-supported interior points. No interpolation, extrapolation or smoothing across gaps.
- A familywise Bonferroni count of 43 × 36 = 1,548 is only the multiplicity count if all 43 segments and 36 components are ultimately included. It does not establish theorem validity or make short segments usable.
- The source snapshots are the existing frozen branch files, not updated market data. No feature curves, bandwidths, estimates, confidence bands, standard errors, bootstrap, simulation, p-values or sign-cycle decisions were calculated.

**Next unresolved gate:** recover the exact eight wick-flag formulas from an approved source or obtain explicit approval for a new specification. The current analytical specification and six-bar candlestick protocol do not define those flags. Until the exact transformations, thresholds and degenerate-candle rules are available, no flag-specific threshold-margin or causal-dependence proof can be completed.

No CSV, script, workflow, Pine code or other market-data artifact was modified.


## 2026-12-30 — source-recovery audit and generic threshold-coupling bound (proposal)

The exact eight wick-flag formulas remain unrecovered. A targeted code search of the repository default-branch index for “wick flag”, “upper wick lower wick”, “wick_ratio”, “shadow”, and related candlestick-feature terms returned no matching files. The current research branch's analytical specification and six-bar candlestick protocol were rechecked and likewise do not specify the eight binary flags. Prior conversation retrieval found only a generic, unrelated candle example: `candleRange = max(high-low, syminfo.mintick)`, `closePosition=(close-low)/candleRange`, with bullish/bearish illustrative thresholds 0.60/0.40. That example was not identified as the eight research flags and is not approved as their definition. It must not be repurposed as such. No approved source for the eight definitions has been found.

A useful general result can nevertheless be recorded without assigning any flag formula. Suppose a binary indicator is (J_t=1\{g(X_t)>c\}), and a causal coupled version (X_t^{(k)}) removes innovations older than k. If g is L-Lipschitz on the relevant domain, then for any ε>0:

\[
P(J_t\ne J_t^{(k)})\le P(|g(X_t)-c|\le\varepsilon)+P(|g(X_t)-g(X_t^{(k)})|>\varepsilon)
\]

\[
\le C\varepsilon^\alpha+L^q\varepsilon^{-q}E\|X_t-X_t^{(k)}\|^q,
\]

provided a uniform anti-concentration/margin bound (P(|g(X_t)-c|\le\varepsilon)\le C\varepsilon^\alpha) and the stated q-th moment exists. If (\|X_t-X_t^{(k)}\|_q\le\delta_k), optimizing the right-hand side gives a bound of order (\delta_k^{q\alpha/(q+\alpha)}) (up to constants). Thus thresholding generally weakens the dependence-decay exponent; it does not preserve the underlying process's rate automatically.

This bound is a generic derivation, not a verified condition for our wick flags. Its application requires: (i) the actual underlying causal representation and its coupled approximation rate; (ii) a well-defined Lipschitz feature map on the relevant domain; (iii) a uniform margin/anti-concentration condition near each actual threshold; and (iv) explicit handling of denominators/near-zero candle ranges if any feature is a ratio. If g is discontinuous, unbounded near a denominator boundary, or not Lipschitz without truncation, the displayed bound cannot simply be invoked. Boundedness of J alone does not supply these missing conditions.

**Decision:** retain the exact eight definitions as an unresolved prerequisite. Do not adopt the illustrative close-position thresholds, infer wick definitions from TA-Lib patterns, or design a replacement formula without explicit user approval. The theorem and segment-wise design remain conditional proposals. No data fitting, simulation, inference, code or workflow changes were performed.


## 2026-12-30 — OHLC representation audit for wick-flag dependence assumptions (proposal only)

A bounded, scale-free candle-shape representation can be written algebraically for each valid positive-range OHLC bar. Let (R_t=H_t-L_t>0), (U_t=H_t-\max(O_t,C_t)), (D_t=\min(O_t,C_t)-L_t), (B_t=|C_t-O_t|). Then (u_t=U_t/R_t), (d_t=D_t/R_t), (b_t=B_t/R_t), and (q_t=(C_t-L_t)/R_t) all lie in [0,1], with (u_t+d_t+b_t=1-b_t) and (q_t\in[0,1]). This removes price-level scale and gives bounded inputs for many possible wick thresholds. It is a representation of candle geometry only, not the eight missing research flags. Source descriptions of standard OHLC geometry and normalized candle components are consistent with these identities (see e.g. the candlestick modelling discussion and explicit OHLC anatomy). 

The representation has important edge cases and inferential limits:
- If (R_t=0), ratios are undefined. The row must receive an explicit zero-range/missing-feature state; assigning all ratios zero is a new convention and can create artificial threshold mass. DATA-01 zero-duration/shortened-row rules remain separate from a valid full-duration zero-price-range candle.
- The ratios are bounded but are not globally Lipschitz as functions of raw OHLC near (R_t=0). Any Lipschitz argument needs a positive-range lower bound or a declared truncation/conditioning domain; neither is established.
- If a flag uses a strict threshold (g(X_t)>c), its anti-concentration requirement concerns the distribution near that exact threshold. Boundedness of (g(X_t)) does not bound the probability mass near c. At an atom on the threshold, the margin probability may fail to shrink with epsilon.
- OHLC bars are aggregated summaries of intrabar paths. They do not reveal the order in which high and low occurred, nor do they establish an iid-innovation or causal-filter representation. A causal model for log returns/ranges or intrabar increments would be an additional stochastic assumption, not something proved by the OHLC table.
- Transformations across adjacent bars (e.g. gap-normalized wick features) can add lag dependence and must be analysed as functions of the joint input vector, not as single-bar transforms.

**Generic conditional conclusion:** if the chosen underlying OHLC-derived vector admits a uniform causal physical-dependence approximation, the feature map is Lipschitz on a predeclared domain bounded away from zero-range singularities, and each actual flag threshold has a uniform anti-concentration bound, the earlier threshold-coupling inequality transfers a weakened dependence rate to the binary flag. None of those stochastic conditions has been demonstrated for BTC/ETH/SOL/BNB 4H bars. They cannot be validated merely by fitting an empirical distribution to the same finite history.

**Research decision:** retain bounded normalized candle geometry as a possible mathematical coordinate system only. Do not select it as the actual eight-feature definition, introduce a positive-range cutoff, classify zero-range bars, fit a stochastic OHLC model, or run threshold-margin diagnostics until the exact flags are recovered or a replacement specification is explicitly approved. The SCB theorem remains conditional and unadopted. No data, scripts, workflows, Pine code, fitted models or inferential outputs were changed.


## 2026-12-30 — Direct bounded-vector route for binary moment curves (conditional proposal)

A potentially cleaner route avoids proving that each thresholded wick flag inherits a dependence rate from a continuous OHLC feature. Once the exact eight flags (J_{a,t}\in\{0,1\}) are authoritatively specified, define the 36-dimensional bounded observation vector directly:

\[
W_t=(J_{1,t},\ldots,J_{8,t},\{J_{a,t}J_{b,t}:1\le a<b\le8\})^\top\in\{0,1\}^{36}.
\]

Its mean coordinates are exactly the eight marginal probabilities (p_a(t)=E[J_{a,t}]) and 28 joint probabilities (m_{ab}(t)=E[J_{a,t}J_{b,t}]). This targets the moment curves directly and avoids a continuous-feature Lipschitz argument and threshold anti-concentration condition. Boundedness supplies all finite moments of W, but does not itself supply temporal weak dependence, local stationarity, smoothness, or nondegenerate long-run covariance.

**Relevant theoretical support:** Karmakar, Richter & Wu (2022), *Journal of Econometrics* 227, 408–428, DOI 10.1016/j.jeconom.2021.03.002, formulate functional dependence through a causal innovation representation and coupled replacement of one innovation (their Section 6.1), and construct simultaneous bands for time-varying M-estimators. Their framework requires local stationary approximations, summable lag-dependence weights with polynomial decay, smooth parameter curves, and uniformly nondegenerate information/long-run covariance. Their sandwich covariance accommodates misspecification; this is not an automatic theorem for an arbitrary 36-vector of binary observations. See the paper's causal representation and dependence definition, assumptions, and SCB theorem. Zhang & Wu (2017), *Annals of Statistics* 45, 1895–1919, DOI 10.1214/16-AOS1512, provide a complementary Gaussian-approximation framework for high-dimensional stationary time series under functional-dependence conditions, but do not by themselves provide the needed nonstationary time-varying bands.

**Candidate construction (not adopted):** treat the 36 coordinates as a fixed-dimensional vector of marginal Bernoulli estimating equations. For coordinate r with mean curve \(\mu_r(t)\), the Bernoulli quasi-score is proportional to (W_{r,t}-\mu_r(t)); its expected score is zero at the marginal mean regardless of contemporaneous dependence among coordinates. Stack all 36 scores, retain their full long-run cross-covariance, and seek a joint time-uniform Gaussian approximation/SCB. This avoids assuming the 36 coordinates are independent. It still requires a careful proof that the chosen stacked estimating equations satisfy the relevant weak-Bahadur and Gaussian-approximation conditions, including smoothness, local approximation, dependence decay, boundary handling, bandwidth/bias control, and a uniformly positive covariance eigenvalue on the estimable subspace. Exact linear/algebraic redundancies or rare/constant flags can make that covariance singular; no regularization or dimension reduction is selected here.

After valid simultaneous bands for p_a and m_ab exist, correlation/phi curves remain a nonlinear transformation:
\[
\rho_{ab}(t)=\frac{m_{ab}(t)-p_a(t)p_b(t)}{\sqrt{p_a(t)(1-p_a(t))p_b(t)(1-p_b(t))}}.
\]
A uniformly valid transformation requires marginal variances bounded away from zero on the inference domain and a valid simultaneous joint confidence set; otherwise the correlation is undefined/unstable and must not be reported as an ordinary band. The Fréchet constraints remain necessary for feasible joint moments. Sign claims require the full transformed confidence set to exclude zero.

**Comparison with the threshold-coupling route:** the direct-vector route removes the need to establish anti-concentration at each unknown wick threshold, but it does not remove the need to establish temporal dependence for W itself. It effectively takes the binary vector as the primitive stochastic process. That is a substantive modeling assumption, not something demonstrated by the finite OHLC archive. The 36-dimensional vector also cannot be populated until the exact eight flag definitions and zero-range behavior are recovered or explicitly approved.

**Decision:** retain this as the leading theoretical route to investigate, not as an adopted method. Do not fit local Bernoulli curves, estimate long-run covariance, run a bootstrap/SCB, choose bandwidths or thresholds, define flag replacements, or modify data/code/workflows. The theorem remains conditional. No inference or empirical diagnostics were run.


## 2026-12-30 — Scalar-band plus Bonferroni route for the 36 binary moment curves (conditional proposal)

A refinement of the direct bounded-vector route may avoid requiring a nonsingular 36-by-36 long-run covariance matrix. Karmakar, Richter & Wu (2022), *Journal of Econometrics* 227, 408–428, DOI 10.1016/j.jeconom.2021.03.002, provide (i) a vector Gaussian approximation for score processes (Theorem 3.3) and (ii) simultaneous-in-time bands for parameter contrasts (Theorem 3.4). Theorem 3.4 is stated for a fixed contrast matrix of full column rank and requires the corresponding covariance/information matrices to be uniformly positive definite. The theorem's time domain is the interior (T_n=[b_n,1-b_n]); their practical bootstrap discussion treats boundary extension separately. Its conditions include a local stationary approximation, smoothness of the parameter curve, functional-dependence decay and nondegenerate information/long-run variance. The authors' discrete-response logistic example (Proposition 5.3) is a specific model with locally stationary covariates and fresh iid Uniform variables generating the Bernoulli response; it is not direct evidence that deterministic OHLC-derived flags meet the assumptions.

**Candidate scalar construction:** for each of the 36 binary coordinates (W_{r,t}), estimate its time-varying mean (mu_r(t)=E[W_{r,t}]) using a one-parameter Bernoulli quasi-likelihood / estimating equation. The score is proportional to (W_{r,t}-\mu_r(t)), and the expected score vanishes at the marginal mean without assuming independence across the 36 coordinates. A separate scalar SCB would be built for each coordinate, subject to a valid scalar weak-Bahadur representation and all theorem assumptions. Apply Bonferroni at level (alpha/36) across these 36 already time-uniform bands. The union bound does not require independence or a full-rank joint covariance across coordinates. This is potentially more robust to cross-coordinate singularity than a single joint 36-dimensional SCB, though it may be conservative.

This does **not** remove the need for each coordinate's own long-run variance to be bounded away from zero, nor does it establish the required causal/local-stationary representation or dependence decay. A constant/degenerate coordinate or one with vanishing long-run variance is not covered by an ordinary nondegenerate Gaussian band. The exact eight flags, their 28 products, and zero-range conventions are still unavailable, so even the coordinate series are not yet defined.

**Segment application:** if (and only if) each of the 43 DATA-01 contiguous segments independently satisfies the assumptions and has adequate asymptotic sample size, one could construct scalar time-uniform bands within each segment and allocate familywise error across all segment-coordinate pairs. If all 43×36=1,548 pairs were included, Bonferroni would use (alpha/1548) per band. This is a multiplicity accounting identity, not a proof that any segment qualifies; the six segments below 100 bars, eight below 200 bars, and especially four 30-bar segments are serious practical/theoretical limitations. Segment-wise bands remain separate UTC-mapped pieces with no smoothing or interpolation across integrity boundaries. No segment eligibility rule is selected.

**Important theorem-scope correction:** Theorem 3.3's Gaussian approximation alone is not an SCB for our mean curves. Theorem 3.4 relies on the paper's M-estimator weak-Bahadur representation and assumptions. A proposed Bernoulli quasi-likelihood for dependent flags must be shown to fit that framework; one cannot simply cite Theorem 3.3 and declare the 36 curves covered. Proposition 5.3's fresh-iid-Bernoulli construction is a model-specific example, not an assumption we can import into deterministic OHLC flag construction.

**Decision:** rank scalar-band-plus-Bonferroni as the leading inferential architecture to investigate, ahead of a full joint 36-dimensional SCB. It remains a proposal, not adopted. No flag definitions, thresholds, bandwidths, covariance estimators, bootstrap, bands, data fits, or code/workflow changes are authorized or performed. Exact flag recovery and a segment-appropriate causal/local-stationary dependence justification remain blockers.


## 2026-12-30 — Measurable-transform preservation of strong mixing (important distinction; conditional result)

A fixed measurable transformation does not generally destroy strong-mixing dependence. Let (Y_t) be a process with strong-mixing coefficients (\alpha_Y(k)), and let (X_t=\phi(Y_t,Y_{t-1},\ldots,Y_{t-q})) for a fixed finite q. Since the past sigma-field generated by X is contained in the corresponding past sigma-field of Y, and the future X sigma-field beginning at time k is contained in the Y future sigma-field beginning at k-q, the sigma-field definition of alpha mixing gives

\[
\alpha_X(k)\le \alpha_Y(k-q),\qquad k>q.
\]

For a same-bar deterministic flag (q=0), the bound is simply (\alpha_X(k)\le\alpha_Y(k)). For a fixed finite-lookback flag or the 36-vector W of same-time marginal flags and pairwise products, use the largest lookback q across the definitions. This argument does not require a Lipschitz feature map or anti-concentration near a threshold. A standard reference states the finite-lag transformation result explicitly: Hansen, *Econometrics*, Chapter 14, Theorem 14.12. The same conclusion follows directly from the sigma-field definition of strong mixing.

**Scope limits:** (1) This is conditional on the underlying OHLC/return vector actually being strong mixing with a known or defensible rate; the finite DATA-01 archive does not prove that. (2) A time-varying triangular array needs a suitable uniform/nonstationary mixing condition and a locally stationary approximation; the stationary coefficient statement alone does not establish that. (3) Infinite-memory transformations, adaptive thresholds, or flags depending on future bars require separate treatment. (4) Strong mixing is not interchangeable with the physical/functional-dependence conditions used in Karmakar, Richter & Wu (2022). Their SCB theorem is not automatically unlocked by this preservation result. A different SCB/Gaussian-approximation theorem whose assumptions are genuinely expressed in suitable alpha/beta-mixing conditions would be needed, or a separate proof connecting the process to their causal functional-dependence framework.

**Consequence for the project:** the threshold anti-concentration requirement is not universal. It is needed for the earlier physical-dependence coupling transfer, but not for inheritance of strong mixing under a fixed measurable finite-lag transformation. This creates a potentially simpler dependence route, provided an appropriate nonstationary SCB theorem under uniform mixing can be found and all its remaining moment, smoothness, variance, bandwidth and segment conditions are met.

**Decision:** record measurable-transform preservation as a valid conditional theorem, not as evidence that our OHLC data satisfy strong mixing and not as an adopted SCB method. Continue literature search for nonstationary simultaneous inference under alpha/beta mixing. Exact eight flags and zero-range behavior remain unresolved. No data fitting, diagnostics, simulation, inference, scripts, workflows or Pine changes were performed.


## 2026-12-30 — Literature screen: locally stationary SCBs and dependence-class mismatch

A targeted literature screen identified Zhao (2015), “Inference for Local Autocorrelations in Locally Stationary Models,” *Journal of Business & Economic Statistics* 33(2), 296–306, DOI 10.1080/07350015.2014.948177. It provides a genuine time-uniform SCB (Theorem 2) for local autocorrelation curves under a locally stationary causal representation (X_i=g(t_i,\xi_i)). However, its key dependence assumption is stochastic Lipschitz continuity plus geometric moment contraction (SLC(4)-GMC(8)); its theorem is not stated merely under alpha-mixing. It also targets local autocorrelation of a mean-zero process, not directly the 36 marginal/joint mean curves. The authors note that theoretically accounting for nonparametric pre-centering is nontrivial. Thus it is a useful structural comparator, not a ready-made theorem for our binary vector.

The broader search surfaced Karmakar, Richter & Wu (2022) and related locally stationary SCB literature, but no verified theorem in the screened sources that directly gives the required 36 mean-curve bands under only uniform alpha/beta mixing for a nonstationary triangular array. This is a bounded literature-screen conclusion, not proof that no such theorem exists.

**Implication:** measurable-transform preservation gives a valid route to inherit strong mixing from an underlying process, but the currently strongest SCB candidates require more specific causal functional-dependence/GMC or M-estimation assumptions. Strong mixing alone is therefore not yet a bridge to valid bands. We need either (a) a theorem explicitly supporting nonstationary mean-curve SCBs under suitable uniform alpha/beta mixing, or (b) a defensible causal representation and a proof that the actual binary flag vector satisfies the relevant functional-dependence/GMC condition. The second route may fail for discontinuous flags unless the coupled input change cannot flip the flag except with controlled probability; that returns us to threshold-margin or other boundary-control assumptions.

**Decision:** keep scalar SCB + Bonferroni as the leading architecture only conditionally; do not select Zhao (2015) or Karmakar et al. (2022) as an applicable theorem. Continue searching specifically for nonstationary scalar mean SCBs under uniform strong/absolute regularity mixing, while preserving the distinction between mixing inheritance and physical-dependence inheritance. No data fitting, diagnostics, simulation, inference, code, workflows or Pine changes were performed.


## 2026-12-30 — Li & Liao (2020) uniform series bands: conditional candidate only

**Source:** Jia Li and Zhipeng Liao, “Uniform Nonparametric Inference for Time Series,” *Journal of Econometrics* 219(1), 38–51 (2020), DOI 10.1016/j.jeconom.2019.09.011. The paper develops uniform series inference from a strong Gaussian approximation for growing-dimensional (L_q)-mixingale arrays, including HAC long-run covariance estimation. It is not merely an alpha/beta-mixing SCB theorem.

**Candidate mapping (not adopted):** for each of the eight binary flags and 28 pairwise products, use a deterministic within-segment time coordinate (x_t=t/n_s), target (h(x_t)=E[W_t]), and centered response (u_t=W_t-h(x_t)). A series estimator in the time coordinate could represent a smooth time-varying unconditional mean. Theorem 2 supplies a uniform band only if its series approximation, design/covariance nondegeneracy, strong Gaussian approximation, and covariance-estimation conditions all hold. The Section 3 mixingale extension requires an (L_q)-mixingale array for (q\ge3), summable dependence envelope, bounded scaling and the associated martingale approximation conditions; HAC consistency has additional score-product dependence/bandwidth conditions.

**Critical caveats:** bounded binary responses provide finite moments but do not prove the required mixingale property, summable envelope, positive long-run variance, smooth mean curve or HAC consistency. The paper's primitive strong-mixing example assumes a strictly stationary regressor and martingale-difference residual with conditional variance bounded away from zero; that is not automatically our OHLC flag setting. The deterministic-time-regressor adaptation is plausible but must be formally verified against the paper's setup. Theorem rates are asymptotic and do not certify short DATA-01 segments; no segment eligibility rule exists. Scalar bands followed by Bonferroni across 36 coordinates and eligible segment interiors remains only a possible multiplicity architecture, never a repair for invalid component bands.

**Research status/decision:** rank Li & Liao (2020) as the leading conditional theorem family for further examination of scalar nonstationary mean curves; do not claim it solves the dependence gap or select it for implementation. Zhao (2015) and Karmakar, Richter & Wu (2022) remain comparators with distinct assumptions/targets. Next task: rigorously map the deterministic time design to the theorem and assess whether a defensible mixingale condition can be stated for the centered binary coordinates. Exact eight flag formulas and zero-range conventions remain blockers. No data, fitting, estimates, covariance calculations, simulation, bootstrap, inference, segment selection, code, workflows or Pine changes were performed.


## 2026-12-30 — Correction: Li–Liao feasible HAC theorem does not directly cover deterministic time-indexed means

Closer inspection of Li & Liao (2020), Section 3.2, Assumption 7(i) and Theorem 5 identifies a material limitation. Theorem 4's mixingale strong approximation allows heterogeneous arrays, but the paper's feasible HAC consistency theorem requires (E[X_{n,t}X_{n,t+j}^{\top}]) not to depend on t for fixed n and lag j. In our proposed deterministic-time design, (X_{n,t}=n^{-1/2}P(t/n)u_t); the time-varying basis weights generally make this covariance t-dependent, even if (u_t) were stationary. Thus Theorem 5 does not directly justify the HAC covariance estimator needed for the proposed SCB. Theorem 2's high-level covariance-estimation condition and Theorem 4's Gaussian approximation do not by themselves provide that missing feasible estimator.

**Decision refinement:** Li & Liao (2020) is retained as a candidate for the mixingale strong-approximation component only, not as a complete applicable SCB method. The complete route additionally needs (a) a defensible mixingale condition for the centered binary coordinate/score array, (b) series smoothness/design/nondegeneracy conditions, and (c) a nonstationary HAC or alternative covariance estimator with a theorem matching the deterministic-time score array. No estimator, data fit, covariance calculation, bandwidth, series dimension, segment rule, simulation, bootstrap or inferential output was chosen or computed. No data, scripts, workflows or Pine code changed.


## 2026-12-30 — Zhou & Wu (2010) simultaneous bands for locally stationary mean curves (conditional comparator)

**Source:** Zhou, Z. and Wu, W.B. (2010), “Simultaneous Inference of Linear Models with Time Varying Coefficients,” *JRSS Series B* 72(4), 513–531, DOI 10.1111/j.1467-9868.2010.00743.x.

This paper is structurally close to our target: one time series realization on a regular grid, smooth time-varying coefficients, locally stationary covariates/errors, causal physical-dependence measures, simultaneous confidence tubes, and a time-varying long-run covariance estimator. An intercept-only specialization would make the coefficient function a time-varying mean. Theorem 3 provides the simultaneous tube on an interior domain; Sections 4.3 and Theorems 4–5 address local long-run covariance estimation under additional smoothness, moment and dependence conditions. This avoids the covariance-stationarity requirement that blocks direct use of Li & Liao's stated HAC theorem for the deterministic time-indexed score array.

**Key applicability blocker:** the process itself must be (L^q) stochastic-Lipschitz in time and satisfy the causal physical-dependence assumptions. For a binary threshold (J_t=1\{g(X_t)>c\}), smoothness of the underlying (X) does not imply this. Under a regular threshold density, (P(J_t\ne J_s)) may be order (|t-s|), so (|J_t-J_s|_2) is order (|t-s|^{1/2}), not (O(|t-s|)). This can violate the paper's (L^2) stochastic-Lipschitz requirement. A stronger flag-specific margin argument or another theorem is needed. Pairwise-product coordinates inherit the same concern. The exact flag formulas are unavailable, and OHLC data alone do not establish the required causal innovation representation.

**Decision:** retain Zhou & Wu (2010) as the strongest end-to-end structural comparator, not an adopted or proven applicable method. It does not yet solve the binary-threshold regularity problem, local covariance assumptions, or short-segment eligibility. No curves, covariance estimates, bandwidths, bootstrap or inference were calculated; no data/code/workflows/Pine were changed. Continue the search for valid inference specifically for thresholded binary nonstationary processes.


## 2026-12-30 — Truquet (2019) total-variation local stationarity for binary flags; finite-grid SCB proposal

**Source:** Lionel Truquet (2019), “Local stationarity and time-inhomogeneous Markov chains,” *The Annals of Statistics* 47(4), 2023–2050, DOI 10.1214/18-AOS1739.

This paper provides a different route from SLC/GMC: finite-state time-inhomogeneous Markov chains with a uniform multi-step Dobrushin contraction (A1) and transition kernels Lipschitz in time in total variation (A2) are locally stationary in total variation (Theorem 1) and uniformly geometrically φ-mixing (Proposition 1). Corollary 1 covers finite-state transition matrices with irreducibility, aperiodicity and Lipschitz time-varying entries. The paper explicitly develops time-varying binary time-series models through logistic transition probabilities. Because total variation controls expectations of bounded measurable functions, it can transfer local approximation to binary indicators and their products without requiring those indicators to be L2-stochastic-Lipschitz functions of an underlying continuous OHLC input.

Proposition 4 gives pointwise Gaussian limits for localized weighted sums of bounded functions of a geometrically beta-mixing locally stationary Markov chain. Theorem 4 gives pointwise asymptotic normality for local MLE under additional conditions; Proposition 5 gives pointwise bootstrap validity for a transition-matrix entry. None is a continuum-wide simultaneous band for our 36 curves.

**Conditional finite-grid construction (proposal only):** if each target moment curve (g_r(u)=E[f_r(X_0(u))]) has a justified uniform Lipschitz constant (L_r), one could predeclare a fixed grid, construct valid pointwise intervals at all grid points, apply Bonferroni across grid × coordinates × eligible segments, then widen each interval by (L_r) times distance to the nearest grid point. This gives a continuum envelope if all pointwise intervals and Lipschitz constants are valid. Missing pieces: valid pointwise variance/bootstrapping for each of the 36 targets, a defensible known or upper-confidence-bound Lipschitz constant, grid-resolution rule, and coverage calibration. The paper does not provide this complete construction. Estimating L from the same sample without a valid upper bound is not sufficient.

**Model risk:** the joint eight-flag state has 256 values; an unrestricted first-order transition matrix has 65,536 entries / 65,280 free row-stochastic parameters. This large parameter count is not necessary to calculate moments, but the full finite-state Markov assumption is the straightforward way to model their joint temporal dependence. Separate 2-state flag or 4-state pair models are not automatically Markov and may not form a coherent joint process. No Markov assumption is adopted. The exact eight flags and zero-range rule are still missing, and the DATA-01 segments remain distinct; short segments are not certified for asymptotics.

**Decision:** rank Truquet (2019) as the leading alternative dependence framework for further investigation, because total-variation local stationarity handles finite-state binary observations without the SLC threshold-flip obstacle. Retain the finite-grid/Lipschitz-envelope idea as a conditional proposal, not a selected SCB. Lin, Song & van der Sluijs (2025) simultaneous bootstrap extension remains simulation-supported only; the authors defer its formal simultaneous-band proof. No data, model, grid, constants, estimates, standard errors, bandwidths, bootstrap, inference, segment eligibility, scripts, workflows or Pine code were changed.


## 2026-12-30 — Finite-grid coverage lemma and a conditional Lipschitz bound from Truquet's contraction assumptions

This entry formalizes the finite-grid idea without treating it as an established SCB method.

**1. Target and assumptions.** Let (Z_{n,t}\in\{0,1\}^8) be the joint flag state and let (f_r:\{0,1\}^8\to\{0,1\}) be one of the 8 coordinate maps or 28 pair-product maps. For a frozen-time Markov kernel (Q_u), let \(\pi_u\) be its invariant distribution and define
\[
g_r(u)=\sum_z f_r(z)\pi_u(z).
\]
Assume the finite-state frozen kernels satisfy Truquet's uniform (m\)-step Dobrushin contraction
\[
\sup_u\delta(Q_u^m)\le\rho<1
\]
and the one-step total-variation Lipschitz condition
\[
\sup_x\|Q_u(x,\cdot)-Q_v(x,\cdot)\|_{TV}\le K|u-v|.
\]
Here total variation uses the event-supremum convention. By telescoping the (m) transition steps,
\[
\sup_x\|Q_u^m(x,\cdot)-Q_v^m(x,\cdot)\|_{TV}\le mK|u-v|.
\]
Invariance and contraction then give
\[
\begin{aligned}
\|\pi_u-\pi_v\|_{TV}
&\le \|\pi_u Q_u^m-\pi_v Q_u^m\|_{TV}
   +\|\pi_v Q_u^m-\pi_v Q_v^m\|_{TV}\\
&\le \rho\|\pi_u-\pi_v\|_{TV}+mK|u-v|,
\end{aligned}
\]
hence
\[
\|\pi_u-\pi_v\|_{TV}\le \frac{mK}{1-\rho}|u-v|.
\]
Since each (f_r\) is bounded in [0,1], this implies the common conditional bound
\[
|g_r(u)-g_r(v)|\le L|u-v|,\qquad L=\frac{mK}{1-\rho},
\]
for all 36 coordinates. This is a useful improvement over treating (L_r) as an unrelated arbitrary constant: under the *assumed* finite-state Markov model, A1/A2 imply a shared explicit bound. It is not numerically available unless defensible values/bounds for (m,\rho,K) are supplied, and estimating them from the same finite sample does not automatically produce a valid upper confidence bound.

**2. Include the triangular-array local approximation.** Let \(\mu_{n,t,r}=E[f_r(Z_{n,t})]\) be the finite-sample time-varying mean, distinct from the frozen stationary curve (g_r(t/n)). If the local-stationarity result supplies a uniform one-time marginal bound
\[
\|\mathcal L(Z_{n,t})-\pi_{t/n}\|_{TV}\le C_{loc}/n
\]
for all relevant t in a segment, then
\[
|\mu_{n,t,r}-g_r(t/n)|\le C_{loc}/n.
\]
For a predeclared grid with maximum gap \(\delta\), assign each t/n to a nearest grid point u_j (distance at most \(\delta/2\)). Combining the two bounds gives
\[
|\mu_{n,t,r}-g_r(u_j)|\le C_{loc}/n+L\delta/2.
\]
The local approximation constant (C_{loc}) must be taken from a precise theorem bound applicable to the chosen array; an asymptotic big-O statement without a known uniform constant is not by itself a finite-sample numerical margin.

**3. Conditional continuum coverage argument.** Suppose, for every eligible segment s, coordinate r, and predeclared grid point j, an interval \(I_{s,r,j}=[A_{s,r,j},B_{s,r,j}]\) has pointwise coverage at least (1-\alpha_0) for the frozen target (g_{s,r}(u_j)), uniformly over the model class. Let there be S eligible segments, R=36 coordinates, and M grid points per segment. Choose \(\alpha_0=\alpha/(SRM)\). The union bound gives probability at least (1-\alpha) that all grid intervals cover all their grid targets; no independence across coordinates, grid points or segments is required. On that event, for every t assigned to j,
\[
\mu_{n,t,r}\in
[A_{s,r,j}-w_{s,j},\ B_{s,r,j}+w_{s,j}],
\quad
w_{s,j}=C_{loc,s}/n_s+L_s\delta_s/2.
\]
This is a simultaneous envelope over all observed t in all included segments. It is a continuum envelope for the frozen curve (g_{s,r}(u)) as well if the local-array term is omitted and the target is only (g). The result is conditional on valid grid intervals, known/valid upper bounds for (C_{loc,s}) and (L_s), and the stated model assumptions. If intervals are only asymptotically valid, the coverage statement is asymptotic and needs uniformity over the grid/segments; it must not be described as exact finite-sample coverage.

**4. What this does and does not resolve.**
- Truquet's A1/A2 can supply a theoretical Lipschitz constant for invariant expectations of bounded functions on the joint 256-state space, with the bound above. It does not establish that the eight deterministic OHLC flags form this time-inhomogeneous Markov chain, nor that the actual transition kernels satisfy A1/A2.
- Proposition 4's pointwise Gaussian limit for localized weighted sums is a possible ingredient, not yet a ready-made confidence interval for each (g_r(u_j)). A concrete estimator, bias control/undersmoothing or bias correction, long-run variance estimator, and uniform-in-j pointwise validity still need a theorem-level mapping. The pointwise local-MLE and transition-entry results do not automatically estimate all 36 moment curves.
- The 36 functions can be evaluated from the 256-state invariant law without fitting all 65,280 free transition parameters only if a lower-dimensional transition model or another valid estimator of the required stationary expectations is justified. No such reduction is established. Directly estimating 36 means does not remove temporal dependence from their standard errors; cross-coordinate covariance is unnecessary for Bonferroni, but each coordinate's own long-run variance remains necessary.
- Grid spacing trades interval width against multiplicity: smaller \(\delta\) reduces (L\delta/2) but increases M and the Bonferroni critical value. No grid, (m,\rho,K,C_{loc}), variance estimator, pointwise interval method or segment eligibility rule is selected.
- The exact eight flag definitions and zero-range convention remain unresolved. The 43 integrity segments remain separate; no short segment is certified for asymptotics.

**Decision:** the Lipschitz-envelope step is now a formal conditional lemma, and Truquet A1/A2 imply a common bound (L=mK/(1-\rho)) for all bounded binary moments. This strengthens the mathematical proposal but does not close the inference gate. The finite-grid SCB remains unselected and non-operational until the Markov model, local approximation constants, valid pointwise intervals/variance estimator, and segment conditions are justified. No data, model, grid, constants, estimates, standard errors, bootstrap, inference, segment eligibility, scripts, workflows or Pine code were changed.


## 2026-12-30 — Direct local-moment estimation under Truquet's finite-state result; Hölder correction

This continuation identifies a more direct estimator in Truquet (2019), while keeping the Markov route conditional and unselected.

**1. Direct estimator already covered by the finite-state theory.** In Section 2.3, Truquet defines kernel-weighted estimates of the frozen-time invariant state probabilities,
\[
\widehat\pi_u(z)=\sum_{i=1}^{n} e_i(u)\,\mathbf 1\{Z_{n,i}=z\},
\qquad \sum_i e_i(u)=1,
\]
and Theorem 2 gives a pointwise Gaussian limit for the finite-dimensional vector of centered state-frequency estimates (with a covariance expressed through the frozen chain's lagged state-indicator covariances). For each target function \(f_r(z)\in\{0,1\}\), define the fixed linear map
\[
\widehat g_r(u)=\sum_z f_r(z)\widehat\pi_u(z)
=\sum_i e_i(u)f_r(Z_{n,i}).
\]
Thus the 8 marginal and 28 pair-product moment estimates are linear projections of the state-frequency estimator. By the multivariate CLT and the continuous mapping theorem, their 36-vector has a pointwise Gaussian limit under the same finite-state model and theorem conditions. This avoids fitting the 65,280 free parameters of an unrestricted 256-state transition matrix merely to estimate these 36 moments. The state-space dimension is fixed at 256 in this asymptotic argument; it is not a claim that the finite sample contains adequate observations in every state.

**2. Dependence and covariance.** For the 36-dimensional score vector \(F(Z_t)=(f_1(Z_t),\ldots,f_{36}(Z_t))'\), the frozen-chain long-run covariance is
\[
\Omega(u)=\sum_{h=-\infty}^{\infty}
\operatorname{Cov}\{F(Z_0(u)),F(Z_h(u))\}.
\]
For normalized kernel weights, the pointwise asymptotic covariance has the usual kernel factor multiplying this long-run covariance (the exact normalization follows the chosen kernel and weight convention). The 36-dimensional covariance can be formed as a linear projection of the 256-state covariance; it is not necessary to estimate or store a 256-by-256 transition matrix if a valid direct estimator of the 36 score-vector long-run covariance is available. However, Truquet's pointwise theorem supplies a population covariance formula, not a complete validated finite-sample HAC estimator for our application. A local HAC estimator, lag truncation, boundary treatment and consistency proof remain separate requirements. Cross-coordinate covariance is required for a joint 36-vector interval, but not for Bonferroni if each coordinate interval is separately valid.

**3. Bias is a distinct gate.** Theorem 2's Gaussian limit is for the estimator centered at its expectation. Its displayed bias control is order \(O(b^\kappa)\), where \(b\) is the localization bandwidth and \(\kappa\) is the transition-kernel Hölder exponent. Without an explicit bias correction, a conventional centered-at-target pointwise interval needs an undersmoothing condition such as
\[
\sqrt{nb}\,b^\kappa\to0,
\]
in addition to the theorem's bandwidth requirement \(b\to0\) and \(nb^{1+\epsilon}\to\infty\) for some \(\epsilon>0\). These conditions can be compatible for a suitable small \(\epsilon<2\kappa\), but this is only an asymptotic feasibility observation; it does not select a bandwidth or establish uniform validity over grid points and segments. Bias correction would require its own theory and is not selected.

**4. Correct the smoothness exponent in the envelope.** Truquet's A2 is stated with a Hölder exponent \(\kappa\in(0,1)\), not necessarily exponent one. If
\[
\sup_x\|Q_u(x,\cdot)-Q_v(x,\cdot)\|_{TV}
\le K|u-v|^\kappa
\]
and \(\sup_u\delta(Q_u^m)\le\rho<1\), the same telescoping and invariant-measure argument yields
\[
\|\pi_u-\pi_v\|_{TV}
\le \frac{mK}{1-\rho}|u-v|^\kappa.
\]
Hence all bounded binary moment curves are conditionally Hölder with the same exponent and constant. The earlier Lipschitz expression is only the stronger special case \(\kappa=1\), not the general statement of Truquet's assumption. The corresponding local approximation rate in Theorem 1 is of order
\[
C\left(|u-t/n|^\kappa+n^{-\kappa}\right),
\]
so the grid envelope for the finite-array mean must use
\[
w_{s,j}=C_s n_s^{-\kappa_s}
+L_s(\delta_s/2)^{\kappa_s},
\qquad L_s=\frac{m_sK_s}{1-\rho_s},
\]
rather than assuming an \(O(1/n)\) term and a linear grid-width term in the general Hölder case. Constants and exponents must be justified uniformly; asymptotic big-O alone is not a numerical finite-sample margin.

**5. Applicability and remaining gaps.** This is the strongest direct pointwise route found so far for the 36 moments: local weighted empirical averages of the 36 bounded functions can be estimated without fitting a 256-state transition matrix, and Truquet's finite-state theorem gives a pointwise Gaussian limit under its Markov and smoothness assumptions. It still requires the actual eight OHLC-derived flags to form a finite-state first-order Markov process with the stated contraction and slowly varying transition conditions. This is a substantial, unverified modeling assumption; the deterministic construction of the flags from price history does not establish it. The exact eight flags and zero-range convention are still missing. Pointwise CLT validity does not by itself provide a continuum-wide SCB, a uniformly valid grid family, a consistent practical long-run covariance estimator, finite-sample coverage, or eligibility of short DATA-01 segments.

**Decision:** promote direct kernel estimation of the 36 moments under Truquet's finite-state Markov framework to the leading *conditional pointwise-inference candidate*. Retain the finite-grid/Hölder-envelope SCB as a conditional extension only. Do not adopt the Markov model, estimator, bandwidth, HAC method, grid, segment eligibility or inference procedure. No data, models, estimates, standard errors, bootstrap, inference, scripts, workflows or Pine code were changed.


## 2026-12-30 — Correction to Truquet finite-state smoothness; direct 36-score local HAC candidate

This entry explicitly supersedes the immediately preceding note's statement that Truquet's finite-state A2 generally uses a Hölder exponent \(\kappa\in(0,1)\). That statement conflated the finite-state total-variation section with smoothness conditions used in other parts/results of the paper.

**1. Verified finite-state assumptions and local approximation.** In Section 2.1, Truquet's A1 assumes a uniform multi-step Dobrushin contraction, and A2 is explicitly
\[
\sup_x\|\delta_x Q_u-\delta_x Q_v\|_{TV}\le L|u-v|.
\]
Theorem 1 then gives, for every fixed block length j,
\[
\|\pi^{(n)}_{k,j}-\pi_{u,j}\|_{TV}
\le C_j\left(|u-k/n|+1/n\right).
\]
Proposition 1 gives uniform geometric \(\phi\)-mixing. Corollary 1 states that finite-state transition matrices with irreducibility, aperiodicity and Lipschitz time-varying entries satisfy this framework. Therefore, for the finite-state route specifically, the invariant-moment curve is Lipschitz and the finite-array marginal approximation has a linear local-time term plus \(O(1/n)\). The earlier Hölder-envelope formula is not the applicable general statement for this section; it is superseded here. The previous conditional invariant-measure Lipschitz bound \(L_{\pi}=mL/(1-r)\) remains consistent with A1/A2, subject to the convention for the Dobrushin coefficient.

**2. Direct local long-run covariance target.** Let
\[
F_t=(f_1(Z_t),\ldots,f_{36}(Z_t))',
\qquad g(u)=E_u[F_0],
\]
where the coordinates are the eight binary flags and 28 pairwise products. Under the frozen stationary Markov chain at u, define
\[
\Gamma_h(u)=\operatorname{Cov}_u(F_0,F_h),\qquad
\Omega(u)=\Gamma_0(u)+\sum_{h=1}^{\infty}
[\Gamma_h(u)+\Gamma_h(u)'].
\]
Truquet's Theorem 2 gives a pointwise Gaussian limit for the localized invariant-state-frequency estimator, with covariance equal to the kernel factor \(R(K)=\int K^2\) times the corresponding frozen-chain long-run covariance of state indicators. Since F is a fixed 36-dimensional linear transformation of the 256 state indicators, its asymptotic covariance is the same linear projection of that 256-state covariance. Equivalently, it is \(R(K)\Omega(u)\) for the 36-score vector. This is a population covariance identity, not yet a practical covariance-estimation theorem.

**3. Parsimonious HAC construction (candidate, not selected).** A direct local HAC estimator can be formed from the observed 36-vector without fitting \(Q_u\). Let \(w_i(u)\) be normalized time-kernel weights supported on a local window of width b, and let \(\widehat g(u)=\sum_iw_i(u)F_i\). For lags h up to a truncation \(\ell\), estimate local lag covariance from weighted centered products of \(F_i-\widehat g(u)\) and \(F_{i+h}-\widehat g(u)\), using a symmetric time weight supported where both observations lie in the local window. Apply a lag window such as Bartlett:
\[
\widehat\Omega(u)=\widehat\Gamma_0(u)+
\sum_{h=1}^{\ell}k(h/\ell)
[\widehat\Gamma_h(u)+\widehat\Gamma_h(u)'].
\]
The asymptotic covariance of \(\widehat g(u)\) is then estimated by
\[
\widehat V(u)=\frac{R(K)}{nb}\widehat\Omega(u),
\]
up to the exact normalization induced by the chosen boundary and local-weight convention. This uses a 36×36 covariance matrix and avoids estimating 65,280 free transition parameters. It retains all cross-coordinate dependence needed for a joint 36-vector interval; if the final grid method uses Bonferroni over individually valid coordinate intervals, only the corresponding marginal long-run variances are needed.

**4. Conditions that would need proof.** Uniform geometric \(\phi\)-mixing from Truquet's Proposition 1 makes summability of the frozen-chain lag covariances plausible and controls long-lag truncation. A natural *candidate* asymptotic regime is b→0, nb→∞, \(\ell\to\infty\), and \(\ell/(nb)\to0\), with additional restrictions for local-time variation, kernel boundaries, centering error and uniformity over grid points. These are not quoted as a theorem from Truquet and are not yet established sufficient conditions for this exact estimator. A proof must bound: (i) truncation bias from h>ℓ, (ii) stochastic error in the estimated lag covariance sums, (iii) variation of the frozen covariance over the local window, (iv) effects of estimating g(u), and (v) boundary/segment truncation. Exponential mixing helps with (i), but does not by itself settle (ii)–(v). A Bartlett lag window is a reasonable positive-semidefinite design candidate, but the exact weighted construction must be checked rather than assumed to preserve positive semidefiniteness.

**5. Important model caveat.** This estimator does not solve the principal structural issue: the actual eight flags must form the stipulated first-order finite-state Markov process, or a justified higher-order state augmentation, with uniform contraction and Lipschitz time-varying transition probabilities. Candle-derived flags may depend on longer price histories and overlapping lookbacks; no evidence currently establishes the Markov property or contraction. Truquet notes that higher-order augmentation increases the state space rapidly. The exact eight flag definitions and zero-range convention remain prerequisites.

**Decision:** correct the finite-state smoothness record to Lipschitz A2 and linear local approximation. Promote direct 36-score local HAC as a *conditional covariance-estimation candidate* because it avoids full transition-matrix estimation. Do not claim its consistency theorem is established, and do not adopt any bandwidth, lag truncation, kernel, Markov model, segment eligibility or inference procedure. No data, models, estimates, covariance values, bootstrap, inference, scripts, workflows or Pine code were changed.


## 2026-12-30 — Local 36-score HAC: endpoint weighting and proof obligations

This continuation makes the proposed local HAC construction more precise. It is a proof plan, not a theorem claimed from Truquet (2019), Zhou and Wu (2010), or another source.

**1. Exact local estimator candidate.** For one integrity segment of length n, let
\[
F_i=(f_1(Z_i),\ldots,f_{36}(Z_i))',\qquad t_i=i/n,
\]
and let K be a bounded, compactly supported kernel. At an interior target u, define normalized local weights
\[
q_i(u)=\frac{K((t_i-u)/b)}
{\sum_{r}K((t_r-u)/b)},\qquad
\widehat g(u)=\sum_iq_i(u)F_i.
\]
For each lag h, retain only pairs for which both endpoints are in the same segment and in the local window. One explicit symmetric pair weight is
\[
a_{i,h}(u)=
\frac{K((t_i-u)/b)K((t_{i+h}-u)/b)}
{\sum_r K((t_r-u)/b)K((t_{r+h}-u)/b)}.
\]
Then define
\[
\widehat\Gamma_h(u)=
\sum_i a_{i,h}(u)
(F_i-\widehat g(u))(F_{i+h}-\widehat g(u))',
\]
and
\[
\widehat\Omega_\ell(u)=\widehat\Gamma_0(u)+
\sum_{h=1}^{\ell}k(h/\ell)
[\widehat\Gamma_h(u)+\widehat\Gamma_h(u)'].
\]
The pair weight is deliberately based on both endpoints. It avoids treating a pair as local merely because its first observation is local. The exact lag-zero normalization and boundary correction must be aligned with the variance normalization; the expression above is a covariance-curve estimator candidate, not yet a finished implementation specification. For a symmetric kernel and an interior point, the target variance factor is \(R(K)=\int K^2\), so the local-mean covariance target is
\[
\operatorname{Var}(\widehat g(u))\sim
\frac{R(K)}{nb}\Omega(u).
\]
At boundaries, use a separately derived one-sided normalization or restrict inference to an interior domain; do not silently reuse the interior factor.

**2. Candidate joint bandwidth/lag regime.** Write \(N=nb\) for the effective local sample size. The basic necessary design direction is
\[
b\to0,\quad N\to\infty,\quad
\ell\to\infty,\quad \ell/N\to0.
\]
The last condition makes the lag span small relative to the number of observations in the local window. For a conservative proof route using only a crude Lipschitz bound on each local lag covariance, one would additionally seek
\[
\ell b\to0,\qquad \ell^2/n\to0.
\]
These latter restrictions control the accumulated local-time approximation error when summing up to \ell lags; they may be stronger than necessary if one proves that the lag-specific Lipschitz constants are themselves summable under contraction. They are proposed proof conditions, not published necessary conditions and not yet established sufficient conditions for this estimator.

With bounded 36-dimensional scores and uniform geometric \phi-mixing, the expected proof decomposition is: (a) lag-tail error, controlled by geometric decay; (b) stochastic error of the truncated covariance sum, expected to shrink when the lag window grows slowly relative to N; (c) local-time drift of the covariance curve across the window and across paired endpoints; (d) error from replacing the frozen mean by \widehat g(u); and (e) edge/segment truncation. A valid proof must quantify all five terms for the exact pair-weighted estimator. It must not infer consistency merely from summability of the population autocovariances.

**3. What geometric mixing does and does not supply.** Truquet's finite-state A1–A2 imply uniform geometric \phi-mixing for the stipulated time-inhomogeneous Markov array. For bounded coordinates this supplies summable dependence bounds and makes the population long-run covariance well-defined. It does not, by itself, prove the stochastic rate of this locally weighted, estimated-centered, truncated HAC sum, nor does it prove uniformity over a growing time grid. In particular, the 36 coordinates are fixed-dimensional, so no growing-coordinate argument is needed; but a grid-wide result still requires a maximal inequality and explicit control of grid cardinality and boundary windows.

A stronger route may be available if the frozen-chain lag covariance functions \Gamma_h(u) have Lipschitz constants whose sum over h is finite. Under a uniform contraction and Lipschitz transition kernels this is plausible because perturbing a lag-h transition product produces a sum of h terms, while contraction damps dependence geometrically. This perturbation bound must be written and verified before replacing the conservative \ell b restriction with a sharper condition. No such bound has yet been proved here.

**4. Pointwise versus grid-uniform and segment-wise claims.** A pointwise statement fixes one interior u in one segment. A simultaneous statement over grid \mathcal G_s additionally needs a uniform stochastic bound, uniform covariance eigenvalue/variance control for the coordinates used, and a grid approximation or modulus-of-continuity argument. If a union-bound route is used, the stochastic rate must dominate the relevant \log|\mathcal G_s| factor; this cannot be assumed from the pointwise CLT. A continuum-wide SCB needs still more than a finite grid.

The DATA-01 history contains 43 integrity segments. Each segment must be treated with its own length n_s and local effective size N_s=n_sb_s; no window or lag may cross a missing-slot or invalid-row boundary. The asymptotic conditions require segment lengths to grow in the relevant asymptotic sequence. A count of 43 segments says nothing about whether any particular segment is long enough. No segment lengths, minimum eligible length, bandwidths, lag cutoffs, or eligibility rule are selected here. Short segments may be non-estimable rather than rescued by pooling across integrity boundaries.

**5. Literature boundary.** Zhou and Wu (2010) provide a useful comparator for simultaneous inference with time-varying long-run covariance, but their causal locally stationary representation and stochastic-Lipschitz conditions are additional structure, not consequences of finite-state \phi-mixing alone. Their procedure therefore does not close our direct-HAC proof gap or establish validity for deterministic OHLC-derived flags. Truquet's Theorem 2 remains the closest pointwise finite-state result; it supplies the population covariance expression and a Gaussian limit, not the proposed HAC estimator's consistency theorem.

**Decision:** retain the endpoint-paired local HAC as the leading *unselected* covariance-estimation candidate. Carry forward the basic \(b,N,\ell\) regime and the conservative accumulated-drift restrictions as proof targets only. The next theoretical gate is to prove a summable-in-lag Lipschitz bound for \Gamma_h(u), then establish the stochastic HAC error under the triangular-array mixing conditions and separately formulate a grid-uniform result. Do not select numerical bandwidths/lags, declare any of the 43 segments eligible, compute covariance estimates, run bootstrap/inference, or alter scripts, workflows, data, or Pine code.


## 2026-12-30 — Summable lag-covariance smoothness under finite-state contraction

This entry derives a conditional population bound for the frozen-chain covariance curve. It is a mathematical consequence of Truquet's finite-state A1–A2 framework, not evidence that the OHLC-derived flags satisfy that framework.

**1. Setup and notation.** Let \(Q_u\) be the frozen transition kernel and \(\pi_u\) its invariant distribution. Assume A1: for some integer m and r<1, \(c(Q_u^m)\le r\) uniformly in u; and A2: \(\sup_x\|Q_u(x,\cdot)-Q_v(x,\cdot)\|_{TV}\le L|u-v|\). Let f and g be bounded scalar state functions, and define their centered versions \(f_u=f-\pi_u f\), \(g_u=g-\pi_u g\). Their lag-h covariance is
\[
\Gamma_{f,g,h}(u)=\pi_u\{f_u Q_u^h g_u\}.
\]
The 36-vector covariance entries are this same expression for the corresponding bounded coordinate functions.

**2. Contraction bounds.** By Dobrushin contraction and the semigroup property,
\[
c(Q_u^j)\le r^{\lfloor j/m\rfloor}.
\]
For every zero-mass signed measure \nu and bounded function a,
\[
\|\nu Q_u^j\|_{TV}\le r^{\lfloor j/m\rfloor}\|\nu\|_{TV},
\qquad
\operatorname{osc}(Q_u^j a)
\le r^{\lfloor j/m\rfloor}\operatorname{osc}(a).
\]
The invariant distributions are Lipschitz under A1–A2. One direct comparison gives
\[
\|\pi_u-\pi_v\|_{TV}
\le \frac{mL}{1-r}|u-v|,
\]
up to the paper's total-variation convention (the factor is retained consistently with the earlier project derivation). Consequently the centered functions change in sup norm by at most a constant times \(|u-v|\).

**3. Lag covariance perturbation.** Use the telescoping identity
\[
Q_u^h-Q_v^h
=\sum_{j=0}^{h-1}Q_u^j(Q_u-Q_v)Q_v^{h-1-j}.
\]
For any bounded a, A2 and the fact that each row difference has total mass zero imply
\[
\|(Q_u-Q_v)a\|_\infty
\le L|u-v|\operatorname{osc}(a)
\]
under the stated TV convention. In the j-th telescoping term, the zero-mass signed measure on the left contracts at rate \(r^{\lfloor j/m\rfloor}\); the oscillation of the function on the right contracts at rate \(r^{\lfloor(h-1-j)/m\rfloor}\). Their product is bounded by a constant times \(r^{\lfloor(h-1)/m\rfloor}\), uniformly in j. Summing h terms gives an \(h r^{\lfloor(h-1)/m\rfloor}|u-v|\) contribution. The changes in \pi_u, f_u and g_u contribute only a constant times \(r^{\lfloor h/m\rfloor}|u-v|\), plus a harmless bounded adjustment for small h.

Thus, for a finite constant C depending only on the uniform contraction, L and score bounds, one obtains the conditional envelope
\[
|\Gamma_{f,g,h}(u)-\Gamma_{f,g,h}(v)|
\le C(h+1)r^{\lfloor(h-1)_+/m\rfloor}|u-v|.
\]
The same bound applies entrywise to the fixed 36×36 covariance matrix, with a common C after taking the maximum over its finite set of coordinate pairs. In particular,
\[
\sum_{h=0}^{\infty}
\sup_{u\ne v}
\frac{|\Gamma_{ab,h}(u)-\Gamma_{ab,h}(v)|}{|u-v|}
<\infty.
\]
The population long-run covariance \Omega(u) is therefore Lipschitz, and its lag-truncation tail is geometrically bounded. This is the main theoretical gain: local-time variation of the *population sum* can be bounded by O(b) without accumulating a factor of \ell, provided the bound is valid uniformly.

**4. Consequence for local HAC proof plan.** For a pair-weighted local HAC estimator whose two endpoints both lie within O(b) of u, the deterministic drift between the local frozen covariance sum and \Omega(u) is O(b), plus the geometric lag tail O(\ell r^{\lfloor(\ell-1)/m\rfloor}). Thus the earlier conservative \ell b and \ell^2/n restrictions are not intrinsically required for this population-drift component; they were safeguards against an unproved per-lag bound. The refined candidate proof target becomes
\[
b\to0,\quad N=nb\to\infty,\quad
\ell\to\infty,\quad \ell/N\to0,
\]
with the additional requirement that the exact endpoint-weighted finite-array approximation error be controlled. Truquet's fixed-block local approximation theorem alone does not automatically give a bound uniform in a growing lag \ell; that step still needs a separate triangular-array argument.

**5. What remains unproved.** This derivation does not establish the stochastic error rate of the HAC sum, the effect of estimated centering uniformly over h≤\ell, or a grid-uniform maximal inequality. The heuristic stochastic target is that the covariance-sum estimation error vanish when \ell grows sufficiently slowly relative to N, but no exact rate is adopted here. A pointwise result and a simultaneous-grid result remain distinct. Boundary windows need separate normalization. The 43 DATA-01 integrity segments still require independent length and eligibility assessment; no calculation may bridge their boundaries. Most importantly, the eight observed flags must genuinely admit the finite-state Markov representation with uniform contraction and Lipschitz transition probabilities. Deterministic OHLC construction and overlapping lookbacks do not establish that property.

**Decision:** record the summable-in-lag Lipschitz envelope as a conditional theoretical derivation. It removes the need to retain \ell b and \ell^2/n as mandatory population-drift restrictions if its assumptions and proof details are accepted; keep them as conservative fallbacks until the finite-array endpoint-pair approximation is proved. Retain \ell/N\to0 only as a candidate stochastic regime, not a validated sufficient condition. Do not select numerical bandwidths/lags, declare segments eligible, estimate covariance, run inference/bootstrap, or change data, scripts, workflows or Pine code.


## 2026-12-30 — Stochastic HAC error benchmark from cumulant summability

This entry develops a conditional stochastic-rate argument for the endpoint-weighted local HAC candidate. It does not claim that a published stationary HAC theorem directly proves the locally weighted nonstationary estimator.

**1. Stationary HAC benchmark.** Andrews (1991), Proposition 1, establishes for kernel HAC estimators under absolute covariance summability and absolute fourth-order cumulant summability that the estimator's variance is of order \(S_T/T\) when \(S_T\to\infty\) and \(S_T/T\to0\). The paper's mixing lemma shows that sufficiently fast alpha-mixing plus a uniform fourth-moment bound implies the needed cumulant summability. The finite-state Truquet assumptions give uniform geometric phi-mixing; for bounded score coordinates, this is stronger than the polynomial mixing decay needed by that lemma. Therefore the dependence component of the Andrews benchmark is compatible with the stipulated finite-state model.

**2. Local effective-sample translation (candidate).** In a localization window of width b, the effective sample size is \(N=nb\). If the endpoint-paired local covariance products satisfy a uniform fourth-order cumulant summability bound, and their normalized pair weights have maximum order \(1/N\), squared-weight sum order \(1/N\), and uniformly controlled overlap across lags, the stationary HAC variance calculation suggests
\[
\operatorname{Var}\{\widehat\Omega_\ell(u)
-E\widehat\Omega_\ell(u)\}
=O(\ell/N),
\qquad
\widehat\Omega_\ell(u)-E\widehat\Omega_\ell(u)
=O_p(\sqrt{\ell/N}).
\]
The 36-dimensional vector is fixed, so entrywise bounds extend to any fixed matrix norm by finite-dimensional equivalence. This is a *candidate local-array rate*, not a theorem already supplied by Andrews: the local kernel weights, two-endpoint overlap and time-varying array must be included in a separate proof.

**3. Candidate total error decomposition.** Under uniform geometric mixing, bounded scores, the summable-in-lag Lipschitz covariance envelope already derived, and a valid local-array cumulant bound, the target decomposition is
\[
\widehat\Omega_\ell(u)-\Omega(u)
=O_p(\sqrt{\ell/N})
+O(1/\ell)
+O(b)
+O(\text{finite-array approximation})
+O(\text{estimated-centering error}).
\]
The \(O(1/\ell)\) term is the Bartlett taper bias when \(\sum_h h\|\Gamma_h(u)\|<\infty\); geometric covariance decay supplies this weighted summability. The omitted geometric tail is smaller still. The \(O(b)\) term is local-time drift from the summable Lipschitz covariance envelope. The final two terms are deliberately left explicit: neither is yet proved uniformly for a growing lag cutoff and the exact endpoint-paired construction.

If those final terms are shown to be o_p(1), the natural sufficient stochastic/bias regime is
\[
b\to0,\quad N=nb\to\infty,\quad
\ell\to\infty,\quad \ell/N\to0.
\]
No numerical sequence is selected. This regime is a conditional proof target, not yet a certified consistency theorem for our estimator.

**4. Centering is not a cosmetic detail.** The estimator centers every lag product using \(\widehat g(u)\), not the unknown frozen mean. A crude bound that multiplies the local-mean error by \ell would be too weak and could impose an unnecessary restriction. The proof should expand
\[
(F_i-\widehat g)(F_{i+h}-\widehat g)'
-(F_i-g)(F_{i+h}-g)'
\]
into the two linear centering-error terms and the quadratic term. It must then exploit the weighted local sums and dependence bounds rather than simply summing absolute errors over h. The local mean has stochastic error of order \(N^{-1/2}\) under the same mixing assumptions, plus local-time bias O(b), but the effect of these errors on the whole HAC sum still requires a uniform-in-h argument. Until then, the centering term is an open proof obligation.

**5. Positive semidefiniteness and pair weights.** Andrews explains that a lag kernel whose spectral window is nonnegative yields a positive-semidefinite HAC matrix for the standard common-weight construction; Bartlett is in this class. However, the earlier pair-specific normalization
\[
a_{i,h}(u)\propto K((t_i-u)/b)K((t_{i+h}-u)/b)
\]
changes normalization with h. The standard spectral-window argument therefore does not automatically establish positive semidefiniteness for that estimator. A safer design candidate is to derive the local HAC as a quadratic form from a single weighted residual sequence and a positive-semidefinite lag kernel, with one common normalization across lags. That design must still reproduce the target \(R(K)\Omega(u)/(nb)\) and retain the intended boundary behavior. Do not assume Bartlett alone cures arbitrary pairwise normalization.

**6. Scope boundary.** Andrews' stationary result and its nonstationary extension concern HAC estimands formed from a different weighting structure; they are a benchmark, not a plug-in theorem for this local Markov estimator. The uniform geometric mixing/cumulant argument is conditional on the finite-state model. It does not establish the Markov property of the eight OHLC flags, a grid-uniform SCB, or eligibility of any of the 43 integrity segments. No numerical bandwidth, lag cutoff, boundary correction, estimator variant, or segment eligibility rule is selected.

**Decision:** record \(O_p(\sqrt{\ell/N})\) as the stochastic-rate target motivated by classical HAC cumulant theory, and \(\ell/N\to0\) as the matching candidate regime. Keep the centering and endpoint-weight/PSD proof obligations open. The next task is to construct a common-normalization, PSD local HAC form and prove its equivalence to the desired local covariance target, or retain the endpoint-pair form with an explicit PSD proof. No data, estimates, bootstrap/inference, scripts, workflows or Pine code were changed.
