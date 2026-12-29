# AI Trading Edge — Research Master Reference

**Purpose:** This is the central working reference for continuing AI Trading Edge research across conversations. Read this file before proposing or running a new experiment. It summarizes essential methods, findings, decisions, unresolved questions, and pointers to primary evidence. It is not a substitute for the original protocols, scripts, datasets, or workflow artifacts.

**Last consolidated:** 2026-12-28  
**Research status:** Ongoing. No final Pine implementation is authorized by this document.  
**Governing foundation:** The user's uploaded study-case PDF, *How to Use AI to Win at Trading*. The PDF governs research discipline. Any formula or methodology not specified by the PDF must be identified as a proposal, with rationale and trade-offs, and approved by the user before implementation.

## 1. How to use this reference

At the start of each research continuation:

1. Read this file and `RESEARCH_DECISION_LOG.md`.
2. Read the specific experiment protocol and source script before interpreting or repeating that experiment.
3. Verify the latest GitHub Actions run and artifact if the result is time-sensitive or an artifact is available.
4. Check the status of any prospective validation separately; never treat a historical validation partition as an untouched holdout.
5. Update this reference and the decision log after every completed experiment or material correction.
6. Preserve negative, null, inconclusive, and superseded results. Do not silently delete history.
7. Do not change Pine code, source market data, or unrelated repository files without explicit user authorization. Research scripts/workflows should be isolated and documented.

**Evidence hierarchy:** original dataset and executable code → approved protocol → workflow run and raw artifact → committed result report → this summary → conversation recollection. If sources disagree, investigate and correct the record rather than choosing the most favorable result.

## 2. Project constraints and intended product

- Platform: TradingView Free; one all-in-one indicator; Pine Script v6.
- Typical review: 4H execution/context chart and 1D wider overview.
- Markets emphasized: BTC, ETH, BNB; SOL may be included as a volatility/diversity check.
- Spot-long scope only. No futures, leverage, or short-selling logic.
- UP means a bullish continuation hypothesis. DOWN means bearish structural weakness and, only if independently validated, a possible contrarian spot-long reversal hypothesis. DOWN is never a short signal.
- The indicator is for forecasts/projections and context. The user personally decides entries and exits. Do not invent an automated entry/exit engine.
- Desired analytical outputs include directional UP/DOWN/WAIT context, ATR-based projections, invalidation reference, consolidated support/resistance, Bollinger Bands, and a compact information panel. Manual position/average-cost context may be optional.
- Keep the chart uncluttered: avoid dozens of duplicate lines, labels, and overlapping zones. Consolidate overlapping support/resistance rather than counting duplicate levels as separate evidence.
- Visual customization is a presentation requirement, not predictive evidence.
- V1.1/V1.2 are audit/reference history, not the design blueprint. Do not merge old V1.2 into a new engine merely because it exists.
- No automated entries/exits, shorting, position sizing, or portfolio allocation rules are approved.
- No Pine implementation until the final research-backed specification and implementation-critical formulas are explicitly approved.

## 3. Research standards

Use the governing PDF's principles:
- Form measurable hypotheses before testing.
- Use completed candles and avoid lookahead/future leakage.
- Preserve chronological train/validation boundaries and purge leakage around split edges.
- Compare against simple baselines and suitable randomized benchmarks.
- Include realistic costs: default spot fee assumption used in most later research is 0.10% per side; slippage is tested in basis-point scenarios, commonly 1 bp primary and 5 bp stress.
- Report sample sizes, asset-level results, uncertainty, costs, and limitations.
- Control multiple comparisons; do not promote isolated winners.
- Treat previously exposed recent historical partitions as descriptive, not as fresh holdouts.
- Prefer the smallest feature set that demonstrates incremental predictive value. A familiar indicator or attractive chart pattern is not evidence by itself.
- Correlated features must not be counted as independent votes without evidence of incremental value.
- Do not turn raw historical return into a forecast probability or confidence score without calibration and out-of-sample validation.

For each experiment record: question/hypothesis; approval status; assets/timeframe; dataset version; event definition; features and exact settings; entry/exit convention; fee/slippage; split/purge; benchmark; sample counts; results per asset and aggregate; uncertainty/multiple-testing treatment; limitations; decision; code/protocol/run/artifact links.

## 4. Data and baseline context

- Main research data: Binance Spot 4H OHLCV CSVs for BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT.
- OHLC price data was considered usable for price-only research after integrity checks; unresolved volume archive discrepancies mean questionable volume records should not be used to make claims.
- Missing 4H intervals require rolling calculations and event windows to reset. Do not bridge gaps as if candles were continuous.
- Spot fee assumption: 0.10% per side. No slippage is not a safe default; 1 bp primary and 5 bp stress are commonly used in later studies. Earlier baseline tests also examined 0/1/5/10 bp per side.
- Baseline structural event family includes first completed close beyond prior Donchian high/low at lookbacks 20/40/55/80; these are research settings, not a selected production parameter.
- Entry for historical event tests commonly occurs at next 4H open. Fixed 24/48-candle horizons are research comparators, not approved live exit rules.
- UP continuation-long and DOWN contrarian reversal-long are separate hypotheses. Never pool their results to claim one has edge.
- Some early benchmark designs were unconditional random timing; later designs matched broad trend/volatility regime sequences. Read the relevant protocol to know which null was used. A benchmark from one experiment must not be described as if it applied to another.

### Data-integrity findings (DATA-01 and related checks)

**Independent full-CSV read-only audit completed 2026-12-27 against the four files on `main`.** The complete CSV contents were fetched and checked directly; no repository data or scripts were changed. This independently reproduces the previously recorded row/volume/gap/shortened-candle counts, even though the original full-audit script/report remains unlocated.

| File | Rows | Missing 4H slots | Shortened candles | Zero-volume candles |
|---|---:|---:|---:|---:|
| BTCUSDT | 20,462 | 16 across 8 gaps | 20 | 1 (zero-duration) |
| ETHUSDT | 13,999 | 0 | 6 | 0 |
| SOLUSDT | 13,938 | 0 | 6 | 0 |
| BNBUSDT | 14,000 | 0 | 6 | 0 |

- **Dataset identity / Git blob SHAs:** BTC `794d015f034d7a49ac23437322a5a3bbe0dc9683`; ETH `a578079ce8035401bf231336651956e260020e87`; SOL `9dd7e07bc8de9228acdfbb35079c874c1f9dd171`; BNB `9e98df11c3bef5bf27a4b7572c24bc13679be01c`. The checked snapshots end at BTC/ETH/SOL 2026-12-21 00:00 UTC and BNB 2026-12-21 04:00 UTC; do not treat them as current market data.
- **Row/schema checks:** all rows had the expected 9 columns and no blank cells; timestamps parsed, were unique, strictly increasing, and aligned to the 4H UTC grid. No duplicate timestamps, malformed row widths, or out-of-order timestamps were found.
- **OHLC checks:** zero non-finite or non-positive OHLC values and zero candle-shape violations across all 52,399 rows. Each row satisfied `high >= max(open, close)`, `low <= min(open, close)`, and `high >= low`.
- **Volume checks:** zero blank/non-finite or negative base-volume values; zero blank/non-finite or negative quote-volume values. One BTC candle at 2017-09-06 16:00 UTC had zero base volume and zero trades. No other zero-trade candles were found.
- **Shortened intervals:** a candle was counted as shortened when its recorded close time was not exactly open time + 4 hours - 1 millisecond. Counts were BTC 20 shortened plus one separate zero-duration row, ETH 6, SOL 6, BNB 6. These rows are not full-duration 4H candles even though their OHLC shape is valid.
- The same six shortened timestamps appear in ETH, SOL and BNB, and also appear in BTC; BTC has 14 additional shortened rows. The shared timestamps are 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. This is a cross-market data feature; its cause is not established by the CSV audit.
- **Missing intervals:** BTC has 16 missing 4H slots across 8 gaps; ETH, SOL and BNB have none in these snapshots. Preserve the exact gap boundaries in any future ledger; do not fill missing candles synthetically.
- **Conservative first-touch data gate (proposed, not yet protocol-approved):** treat shortened candles as incomplete intervals, not ordinary full 4H bars. Candidate handling: exclude the shortened row from ATR and Donchian inputs; reset ATR and breakout/re-arm continuity at that point; require fresh contiguous warm-up/lookback history afterward; and mark any target horizon crossing a shortened row as invalid/censored. This is deliberately conservative and may discard valid intraperiod price information, but avoids treating a partial interval as a full 4H observation. The existing baseline parser does not enforce candle-shape checks or shortened-close-time checks.
- **Source provenance remains separate:** this direct audit establishes internal CSV consistency, not that every historical record matches Binance's authoritative source. The selected-timestamp workflow run `51936708607` / artifact `17907802160` is **Verify Historical Binance 4H Candles**, not the full-CSV audit. Its row-level artifact has now been re-inspected: at 2021-01-21 08:00 UTC, BTC and ETH each match the Binance daily archive and current REST across all eight compared fields (OHLC, base volume, close time, quote volume, trades), while the checksum-verified monthly archive differs only in base volume, quote volume and trade count. BTC project/daily/REST base volume is 32,172.086072 versus monthly 28,971.192340; quote volume 1,061,862,863.49853981 versus 956,299,850.92974418; trades 653,835 versus 593,082. ETH project/daily/REST base volume is 541,006.145410 versus monthly 484,962.376080; quote volume 680,579,131.62414970 versus 610,302,740.82798730; trades 392,286 versus 351,124. OHLC and close time agree. Across the workflow's full selected sample, all 94 daily-archive row comparisons matched; all four current-REST special-timestamp comparisons matched; and the four monthly-archive special-timestamp comparisons comprised two matches (BTC/ETH on 2021-04-23) plus the two January flow discrepancies described above. This isolates the observed conflict to monthly-archive flow fields for those two sampled January rows; it does not establish why the monthly archive differs or prove which historical version is original truth. Do not use these disputed monthly values as evidence of price-data differences.
- The original full-CSV audit script/report has not been recovered. The counts above are now independently reproduced from the exact main-branch file blobs, but the original report's provenance is still unknown.
## 5. Completed research — consolidated findings

The summaries below are decision-level notes. For exact definitions and per-configuration output, follow the linked repository source or retrieve the corresponding workflow artifact. Where a primary source path/run is not known in this record, that uncertainty is explicitly stated rather than inventing a link.

### 5.1 Structural breakout and baseline/random-entry research

- Donchian lookbacks 20/40/55/80 were examined with fixed 24/48-bar holding horizons.
- Both UP continuation-long and DOWN contrarian reversal-long hypotheses were studied separately.
- Baseline comparisons included buy-and-hold and unconditional random timing; later tests added regime-matched random schedules.
- General conclusion: a bare structural breakout does not by itself establish a universal, robust predictive edge across assets and horizons. The actual timing often failed to outperform appropriate random schedules.
- Do not treat any tested Donchian lookback as selected for the indicator solely because it appears in the earlier V1.2 or baseline simulator.
- Repository starting point: root `README.md`, `scripts/run-baseline-spot-breakout-simulator.mjs`, `scripts/run-random-entry-benchmark.mjs`, `scripts/run-regime-matched-random-benchmark.mjs`, and related workflows. Inspect exact current paths before rerunning.

### 5.2 Swing/structure validation

- Pivot swing parameters k=3,5,8 and ATR zigzag multipliers 1.0,1.5,2.0 were evaluated with 24/48-bar horizons, 48-bar de-clustering, and matched random schedules.
- Only 2 of 48 observed 48-bar directional hit-rate metrics exceeded the random 95th percentile: ETH pivot-3 bullish (73.1% vs 69.2%) and BTC ATR-1.5 bearish (56.3% vs 55.1%).
- These were isolated results, not repeatable across markets and directions.
- Decision: no swing method promoted as a predictive entry filter. Structural swings may remain descriptive context only.

### 5.3 Warning and recovery behaviour

Historical partition (2023-03-27 to 2025-02-06):
- UP: no-warning 84.3%; unresolved 14.5%; recovered 68.8%.
- DOWN: no-warning 78.6%; unresolved 15.2%; recovered 70.0%.
- Recovered vs unresolved showed about +54 percentage points, but recovered vs no-warning was not consistently favorable.

Previously exposed recent partition (2025-02-06 to 2026-12-21; descriptive only):
- UP: no-warning 87.9%; unresolved 14.0%; recovered 61%.
- DOWN: no-warning 90.3%; unresolved 12%; recovered 79.5%.
- False re-cross after recovery: UP 48.1%, DOWN 26%.
- Structural reclaim and RSI did not show reliable incremental value.
- Decision: no recovery warning/reclaim rule promoted into core. Do not interpret the percentages as live probabilities.

### 5.4 Target projection and first-touch research

- Compared statistical price-path targets, direct target-reach probabilities, and structure-adjusted targets.
- Distances: 0.5, 1.0, 1.5, 2.0 ATR; horizons 24/48 bars.
- 1 ATR reach within 24/48 bars:
  - BTC UP 79.1%/85.1%; DOWN 75.4%/77.6%.
  - ETH UP 70.5%/77.3%; DOWN 70.4%/77.4%.
  - BNB UP 72.6%/76.2%; DOWN 73.0%/76.6%.
  - SOL UP 76.5%/84.2%; DOWN 77.6%/81.4%.
- Structural breakout alone did not consistently improve 1 ATR reach versus ordinary periods; matched differences were mostly negative, with 0/64 intervals positive.
- Unconditional first-touch at 1 ATR within 24 bars was close to even between favourable and adverse first touch (roughly 48–50%).
- Training first-touch estimates were numerically stable out of time in 61/64 validation and 64/64 recent comparisons; median absolute differences about 1.5pp and 1.2pp. This is not evidence of condition-specific predictive power; it is a broadly stable unconditional estimate.
- Relative-ATR grouping worsened macro Brier score.
- Structure-adjusted target caps worsened error in all four markets/directions; support/resistance proximity predictor produced 0/32 clear improvements.
- Decision: projections may be shown as measured reference levels only after formula approval; do not label them calibrated hit probabilities or claim structural target adjustment improves prediction. No universal asymmetric target/invalidation pair justified.

### 5.5 Feature ablation

- Compared incremental feature groups including price/volatility, structure, support/resistance, pattern/daily context.
- 96 configurations; validation comparisons used a paired moving-block bootstrap with 48 consecutive 4H bars (8 days), 1,000 replicates, as implemented in `scripts/run-evidence-ablation.mjs`. The same sampled block indices are applied to baseline and filtered trade-return samples. Blocks are anchored at the split's first candle, not UTC-calendar-aligned. Lower pinball loss is better for the forecast-loss comparison; do not confuse this bootstrap description with the separate 28-day UTC blocks used in portfolio schedule randomization.
- Incremental loss differences (negative favours the added feature):
  - Price + volatility: -0.000225 (95% CI -0.000710 to +0.000269).
  - Add structure after volatility: -0.000009 (-0.000510 to +0.000498).
  - Add S/R after structure: +0.000771 (+0.000344 to +0.001210), worse.
  - Add S/R without structure: +0.000335.
  - Pattern + daily context: +0.001405 (+0.000538 to +0.002283), worse.
- No clear confidence interval established incremental benefit for price+volatility or structure. S/R and pattern+daily context worsened results in tested design.
- Caveat: the ablation's pattern+daily group is not identical to the later TA-Lib six-bar experiment; do not conflate them.
- Decision: no feature is promoted from ablation alone; structure may remain event/context definition, not evidence of predictive increment. Avoid adding S/R or pattern/daily context as predictive filters on these results.

### 5.6 Volume research

- Four assets; Donchian 20/40/55/80; horizons 24/48; 96 configurations; fee 0.10% per side; 1 bp primary slippage.
- Base-volume comparisons: 13/32 improved; zero intervals wholly positive; 2 negative.
- Quote-volume comparisons: 16/32 improved; zero intervals wholly positive; 3 negative.
- Trade-count comparisons: 16/32 improved; only 2 positive intervals, both SOL.
- BNB had lower average trade returns across all 24 configurations.
- Decision: no volume feature promoted. Data archive discrepancy also remains a provenance caveat. Treat volume as optional descriptive context only unless new, independent evidence emerges.

### 5.7 Relative volatility / ATR research

- Relative ATR was explored as a candidate contextual feature.
- It showed some market-specific historical behavior but failed to provide a stable universal improvement; SOL validation did not reproduce its training advantage.
- Relative-ATR grouping worsened macro Brier in target/first-touch research.
- Decision: no universal relative-ATR threshold/filter approved. ATR remains useful as a volatility-normalization/projection measurement candidate, not a validated directional signal or stop formula.

### 5.8 DOWN breakdown/reversal and reclaim research

- DOWN was tested as a separate contrarian spot-long hypothesis, not a short.
- Immediate breakdown entry did not establish a reliable edge.
- Reclaim variants using 1/3/6 completed candles back above the frozen breakdown boundary were studied; no reliable return improvement was established.
- One-candle reclaim improved drawdown in some configurations but beat immediate entry in compounded return in only 14/32 and exceeded regime-matched random 95th percentile in only 1/32; no bootstrap interval established positive improvement.
- Decision: no automatic DOWN BUY and no mandatory reclaim condition. DOWN remains an unresolved separate research hypothesis.

### 5.9 Trailing ATR exit research — rejected

- Chandelier-style ATR(14) trailing exit multipliers 2.5, 3.0, 3.5, 4.0 were tested against fixed 24/48-bar exits.
- Across 256 configurations: 218 reduced max drawdown; 91 improved compounded return; only 1 bootstrap interval was clearly positive; 235 crossed zero; 20 were negative; median stop-out rate about 79.7%.
- No configuration survived multiple-comparison correction against unconditional or regime-matched random benchmarks.
- Decision: trailing ATR exit rejected from core. Do not continue parameter tuning as if a winner exists.

### 5.10 Protective stop / MAE-MFE research

Historical 48-bar median adverse excursion:
- BTC -4.08% all trades; -1.73% among eventual winners.
- ETH -4.87%; -2.01% among eventual winners.
- SOL -5.43%; -3.01% among eventual winners.
- BNB -4.26%; -1.77% among eventual winners.

A 2.5×ATR(14) stop-out study found median stop-out rates around 42.1%–60.8%; some stopped trades later revisited entry before the 48-bar horizon, but this does not prove eventual profitability.
- Decision: no universal 2.5×ATR or other stop distance approved. Structural invalidation, execution stop, and ATR projection must remain distinct concepts.

### 5.11 Shared-capital portfolio cap research

- Corrected joint benchmark completed; full report: [shared-capital portfolio results](research-results/shared-capital-portfolio/README.md).
- Run 50991512213; artifact 17519777990; code commit 5a6b1f8c0c60f19d4925ceb7977f7870918c6e97.
- Four markets, UP only; 28-day UTC blocks; regime sequence preserved per asset; 5,000 randomized joint schedules per lookback/horizon; 40,000 total draws across eight configurations.
- Zero duplicates and zero exact copies of actual schedule.
- At 1 bp and 5 bps slippage, zero of 32 lookback × horizon × cap configurations beat randomized 95th percentile. Only two exceeded randomized median at either cost.
- 25% cap showed relatively better drawdown in some comparisons, but no timing edge; higher caps generally increased drawdown.
- Decision: no 25/50/75/100% shared-capital cap or 10/15/20% drawdown throttle approved.

### 5.12 Candlestick six-bar prior-pattern experiment — completed 2026-12-27

- User-approved six-candle window: six completed 4H candles before the UP breakout; breakout candle excluded.
- Seven grouped families: Harami, Hikkake, Engulfing, Hammer, Hanging Man, Doji Star, Inverted Hammer. Bullish/bearish polarity retained; Hikkake setup/confirmation phases tracked separately.
- Actual TA-Lib implementation; TA-Lib 0.6.8; trend qualification preserved; gap resets; 48-bar de-clustering.
- Markets BTC/ETH/SOL/BNB; Donchian 20/40/55/80; horizons 24/48; next 4H open entry; fee 0.10% per side; 1 bp primary and 5 bp stress.
- Validation primary tests: 32 market/lookback/horizon matched-random comparisons; 5,000 matched schedules intended per config; Holm correction across 32 tests; 48-bar purge at both partition edges; 1,000 paired 48-bar block bootstrap replicates.
- Important correction: bootstrap positive share is descriptive only, not a calibrated p-value. Holm applies to matched-random p-values. Missing/unavailable planned tests are conservatively included as p=1 in the 32-test family.
- Results at primary 1 bp: 1,417 baseline breakout trades across 32 configurations; 429 flagged (30.3% retention). 19/32 flagged mean returns higher; zero configurations had positive 95% bootstrap intervals; two had negative intervals; two raw random tests below 5%; zero Holm-adjusted below 5%.
- Average flagged-minus-baseline difference about +0.40 percentage points/trade, inconsistent by asset. BTC 5/8 improved (+1.33pp average), ETH 6/8 (+0.12pp), SOL 8/8 (+1.97pp), BNB 0/8 (-1.83pp). Recent descriptive partition improved 16/32 and showed market disagreement.
- Two primary configurations produced fewer than 2,500 valid random schedules (one only 75), weakening those comparisons.
- Decision: do not add a six-bar candlestick filter to the indicator. It discards about 70% of baseline opportunities without reliable incremental value.
- Repository PR #1 merged into main. Merge commit `e3296982506c9b912dff6c1316123a7098d59c04`; workflow run `52076730765`; artifact ID `17964340452`.
- Files: `research-protocols/candlestick-six-bar-breakout-test-v1.md`, `scripts/run-candlestick-six-bar-breakout-test.py`, `.github/workflows/run-candlestick-six-bar-breakout-test.yml`.



### 5.13 SOL UP trade-contribution / concentration audit — exploratory, not an edge test

- Existing workflow run: [50853002286](https://github.com/edchidna/Trading-Edge-Research/actions/runs/50853002286); artifact ID 17460796844; generated 2026-12-21.
- Single-market SOLUSDT 4H analysis over the already-examined validation period 2023-03-27 20:00 UTC to 2025-02-06 16:00 UTC. Eight combinations: Donchian 20/40/55/80 × 24/48-bar fixed horizons; next 4H open entry; 0.10% fee per side; 1 bp slippage per side.
- 28–73 trades per configuration. Reported compounded returns were highly positive in this historical slice, but the analysis is not a matched-random benchmark, inferential test, or independent holdout; it must not be interpreted as evidence of a deployable edge.
- Concentration diagnostic: top trade accounted for about 9.1%–16.1% of positive log-growth contribution; top five accounted for about 36.9%–48.1%. Removing the best three trades still left positive compounded return in most combinations, but turned it negative for Donchian-55/24 and Donchian-80/24. The strongest half-year bucket was often 2023-H2; the 2025-H1 bucket had only 2–3 trades and is not a meaningful stability estimate.
- Purpose/decision: characterize concentration and fragility of an already-examined SOL validation result, not select parameters or filters. It adds no predictive feature and does not change the core decision that breakout timing has not established a universal edge. Preserve as descriptive context only.



### 5.14 Binance order-book execution-cost sampling — preliminary only

- Two-hour public REST snapshot collection: [workflow run 50810395428](https://github.com/edchidna/Trading-Edge-Research/actions/runs/50810395428), artifact 17452242318. Collected 2026-12-21 13:24–15:24 UTC; 5,760 total snapshots, 1,440 per symbol (BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT), approximately 5-second spacing, 100 visible levels per side.
- Independent raw-file audit: 1,440 records per market; no duplicate sample timestamps; median sample interval 5.0 seconds and maximum 5.003 seconds. Median / 95th-percentile quoted spread: BTC 0.0022 / 0.0022 bps; ETH 0.0674 / 0.0678 bps; SOL 1.7348 / 1.7408 bps; BNB 2.2792 / 2.2860 bps.
- Hypothetical sweep through the visible book at USD 25,000 notional: median / 95th-percentile spread-plus-impact round-trip estimate was BTC 0.0031 / 1.2718 bps; ETH 0.2306 / 1.3868 bps; SOL 1.8757 / 3.1359 bps; BNB 3.5995 / 4.5559 bps. Simulated visible-book full-fill rate was 100% at tested notional tiers, but this is not an actual execution/fill rate.
- Separate WebSocket reconstruction validation: [run 50810713625](https://github.com/edchidna/Trading-Edge-Research/actions/runs/50810713625), artifact 17440474267; 48 samples total (12 per market) over roughly 56 seconds. Sequence synchronization succeeded; snapshot age median ranged 10–31 ms and 95th percentile 13–420 ms. This is a connectivity/data-integrity check, not a representative cost sample.
- Limitations: one two-hour period cannot represent different volatility, liquidity, or news regimes. Static visible-book sweeps omit actual queue position, order arrival latency, adverse selection, partial-fill behavior, price movement during execution, and fees. The order-book estimates are not actual fills and should not be treated as a durable slippage model.
- Decision: retain 1 bp primary and 5 bp stress as research sensitivity assumptions for now; do not replace them with these short-sample estimates or infer a universal market-specific cost. Further sampling across independent sessions/regimes would be needed before recalibrating costs.



### 5.15 Regime-matched random-entry benchmark — key validation result

- Primary source: [workflow run 50848079184](https://github.com/edchidna/Trading-Edge-Research/actions/runs/50848079184), regime-matched artifact 17459115020. The artifact contains 5,000 deterministic randomized schedules per configuration. It preserves the actual chronological sequence of broad regime labels, exact trade count, holding horizon, non-overlap rule, and missing-candle exclusions. Regime labels use ADX(14)/DI and relative ATR(14); the high-volatility threshold 1.03032 was calibrated on BTC training data and fixed across markets.
- Validation at 1 bp slippage: 64 configurations (4 assets × 4 Donchian lookbacks × 2 horizons × UP/DOWN). Only 3/64 actual schedules exceeded the random 95th percentile: BNB DOWN Donchian-20 at 24 bars (nominal upper-tail p=0.0006), BNB DOWN Donchian-20 at 48 bars (p=0.0010), and SOL UP Donchian-20 at 48 bars (p=0.0246). No BTC or ETH configuration beat the random 95th percentile; SOL UP at 24 bars had 0/4 lookbacks beat it.
- These are nominal, unadjusted comparisons across a multiple-testing family; they are not three independently confirmed edges. The three isolated winners do not establish a universal Donchian timing advantage. The same broad conclusion held across 0/1/5/10 bp cost scenarios because costs were applied consistently to actual and random schedules.
- UP is continuation spot-long; DOWN is a separate contrarian spot-long hypothesis, never a short. The recent historical split was previously exposed and is not an untouched holdout. Matching broad regime buckets does not match exact ADX/relative-ATR values within each bucket.
- Decision: no universal Donchian lookback or UP/DOWN timing rule is promoted from this benchmark. Preserve the three nominal winners as hypotheses only; do not select them without a new pre-registered test and independent prospective evidence.



### 5.16 Post-hoc Holm audit of regime-matched benchmark — provisional finding, Monte Carlo precision insufficient

- Source artifact: workflow run 50848079184, artifact 17459115020; 5,000 randomized schedules per configuration. Re-read the original JSON and independently applied Holm step-down correction to the 64 validation configurations at the pre-existing primary 1 bp slippage assumption (4 assets × 4 lookbacks × 2 horizons × 2 directions).
- The three smallest empirical upper-tail p-values were BNB DOWN Donchian-20/24 bars: 0.0006; BNB DOWN Donchian-20/48: 0.0010; SOL UP Donchian-20/48: 0.0246. Holm adjusted values are 0.0384, 0.0630 and 1.0000 respectively. Thus only BNB DOWN Donchian-20/24 nominally crosses 0.05 under the plug-in 64-test Holm calculation.
- The leading result used 63 trades; actual compounded return 70.21%, random median -30.06%, random 95th percentile 11.37%. These are historical validation-period compounding outputs, not forward expectations or deployable system returns. DOWN is a contrarian spot-long hypothesis, not a short.
- Monte Carlo precision is weak at this tail: p=0.0006 corresponds to only 2 of 5,000 random schedules matching/exceeding the actual result (add-one estimate 3/5,001). The exact 95% binomial interval for the underlying schedule exceedance probability is approximately 0.000048–0.001444. Multiplying its upper endpoint by 64 gives a conservative family-wise bound of about 0.092, above 0.05. The nominal Holm survivor is therefore not robustly established given simulation error.
- The second BNB DOWN/48 result has 4 exceedances (p=0.0010) and Holm adjusted p=0.063; it does not pass the 64-test family. SOL UP/48 does not survive correction.
- Decision: do not promote any Donchian configuration from this audit. Mark BNB DOWN Donchian-20/24 as a provisional, post-hoc research lead only. Before drawing any conclusion, rerun a predeclared high-replication Monte Carlo check (suggest 100,000 random schedules per primary configuration or a statistically justified sequential precision rule), preserving the exact existing regime-sequence matching algorithm and the 64-test family. This is a precision audit of an existing test, not a new parameter search; any future use as evidence still requires independent prospective validation and a complete risk plan.



### 5.17 Direct comparison: unconditional vs regime-sequence-matched random timing

- Reconciled both original artifacts from run 50848079184: unconditional random artifact 17459060114 and regime-sequence-matched artifact 17459115020. Compared the same 64 validation configurations at 1 bp slippage (all four assets, four lookbacks, two horizons, UP/DOWN). Actual trade counts and actual compounded returns matched exactly between the two benchmark methods for every configuration.
- Unconditional random timing: 5/64 configurations exceeded random p95 and had nominal p<0.05; none survived Holm correction across 64 tests. The smallest p-values were BNB DOWN Donchian-20/48 = 0.0040, SOL UP Donchian-20/48 = 0.0154, BNB UP Donchian-20/48 = 0.03039, BTC DOWN Donchian-80/48 = 0.04619 and SOL UP Donchian-80/48 = 0.04719.
- Regime-sequence matching: 3/64 exceeded random p95 and had nominal p<0.05; one nominally survived plug-in Holm (BNB DOWN Donchian-20/24, adjusted p=0.0384), subject to the severe 5,000-draw Monte Carlo precision caveat in section 5.16.
- The largest change is BNB DOWN Donchian-20/24: actual return +70.21% with 63 trades in both comparisons; unconditional random median +8.53%, p95 +90.50%, p=0.09198; regime-matched random median -30.06%, p95 +11.37%, p=0.0006. This demonstrates why the null model materially changes the inference. It does not establish that the regime model is correct or that the apparent edge is stable.
- BNB DOWN Donchian-20/48 is more consistent across both nulls: actual +223.42% over 47 trades; unconditional p=0.0040, regime-matched p=0.0010, but its 64-test Holm adjusted regime p=0.063 and it does not survive the full family.
- SOL UP Donchian-20/48 remains nominal under both nulls (unconditional p=0.0154; regime p=0.0246) but does not survive Holm. Its actual historical compounded return is +1,130.29% over 48 trades, an exposed validation slice and not a prospective expectation.
- Interpretation: conditioning on broad regime sequence materially changes the random baseline for some hypotheses. This is a model-sensitivity finding, not a reason to choose whichever null makes a candidate look strongest. Keep the more conservative regime-matched benchmark as the primary conditional timing comparison and retain unconditional random as a secondary baseline. No parameter promoted pending higher-replication precision audit and independent prospective evidence.

## 5.18 Higher-replication regime-matched null precision audit (100,000 schedules)

- Source: GitHub Actions run 52090745806, artifact 17968552999; generated 2026-12-27 09:57 UTC. All 64 validation configurations completed with exactly 100,000 random schedules each, 1 bp slippage, same four markets, four Donchian lookbacks, two horizons, two directions, and same broad regime-sequence matching method.
- BNB DOWN Donchian-20/24: 63 actual trades; actual compounded return +70.21%; random median -30.77%; random p95 +11.35%; empirical upper-tail p=0.00132 (131 random schedules at least as strong, using add-one p=(131+1)/(100000+1)).
- BNB DOWN Donchian-20/48: 47 actual trades; actual compounded return +223.42%; random median +34.35%; random p95 +115.80%; empirical upper-tail p=0.00098 (97 exceedances under the same add-one calculation).
- SOL UP Donchian-20/48: actual compounded return +1,130.29%; random median +368.61%; random p95 +951.60%; empirical upper-tail p=0.02396.
- Across the complete 64-test family, 3/64 raw p-values are below .05; none survive Holm correction. Independently recalculated Holm adjusted p-values: BNB DOWN-20/48 .06272; BNB DOWN-20/24 .08316; SOL UP-20/48 1.00000. The lowest raw p is therefore not family-wise significant at .05.
- Monte Carlo precision is improved materially: BNB DOWN-20/48's 97 exceedances have an exact two-sided 95% binomial interval of approximately .000787–.001183; BNB DOWN-20/24's 131 exceedances approximately .001095–.001554. A conservative 64× upper bound for the first remains approximately .0757, still above .05. This is not a multiplicity-adjusted confidence procedure, but it reinforces that the current evidence does not justify promotion.
- Comparison with the earlier 5,000-schedule audit: BNB DOWN-20/24 moved from p=.0006 to .00132; BNB DOWN-20/48 moved from .0010 to .00098; SOL UP-20/48 moved from .0246 to .02396. The higher-replication results are broadly consistent in identifying the same three nominal candidates, but the full-family Holm test rejects all three.
- Decision: no feature or parameter promoted. Retain BNB DOWN-20/48 as the strongest historical research lead, not a validated trading rule. Both BNB candidates and SOL UP-20/48 still require independent prospective evidence; the existing locked SOL prospective sample must remain untouched. Do not tune or choose a candidate based on this validation result.
- Audit note: the generated artifact's method description incorrectly said "5,000 deterministic seeded schedules" even though every configuration recorded 100,000 simulations. The reporting string has been corrected in the separate research-only PR #3 branch to derive the count from REPS; the original artifact retains its stale description, but the simulation loop itself used REPS and the 100,000 result rows independently confirm the executed replication count. This did not affect the simulation or numeric results.

## 6. Current feature disposition

| Feature / concept | Current disposition | Reason |
|---|---|---|
| Donchian structural event | Research/context candidate | Bare breakout not proven universally superior to matched random |
| Swing pivots / ATR zigzag | Descriptive only | Isolated, non-repeatable results |
| Body strength | Not promoted | No robust incremental evidence |
| Breakout distance | Not promoted | No robust incremental evidence |
| Volume / quote volume / trade count | Not promoted | Inconsistent, asset-dependent, weak intervals; volume provenance caveat |
| Relative ATR regime filter | Not promoted | Market-dependent and not stable OOT |
| Support/resistance target cap | Rejected for prediction | Worsened target error in tested design |
| Candlestick six-bar filter | Rejected | Large opportunity reduction, no corrected statistical support |
| Daily context / pattern combo | Rejected in tested ablation | Worse pinball loss |
| RSI recovery / reclaim | Not promoted | No reliable incremental return benefit |
| DOWN reclaim | Not a core requirement | No robust edge vs immediate or random |
| ATR trailing exit | Rejected from core | No corrected evidence of reliable improvement |
| Universal ATR stop | Not approved | Material stop-out and no validated setting |
| Fixed 24/48-bar exit | Research comparator only | Not a live exit recommendation |
| Shared-capital cap / drawdown throttle | Not approved | No timing advantage vs joint random benchmark |
| Bollinger Bands | Visual/context candidate only | No incremental predictive proof in this record |
| ATR projections | Measurement candidate | Reach rates are not calibrated conditional probabilities |
| Manual average-cost/position context | Optional UI requirement | User retains control; not an automated decision rule |

## 7. Outstanding work and current queue

### A. Pooled asset-stratified candlestick family isolation — awaiting user approval

A proposed follow-up would study 13 pattern variants separately (bullish/bearish variants; Hikkake setup and confirmation distinct), pool evidence across four assets while calculating each market's contribution separately, and equal-weight the four markets so SOL cannot dominate by volatility or event count. It would retain the six-bar window, completed candles only, breakout candle excluded, next-open entry, 24/48 horizons, same costs, and matched random schedules preserving per-market event counts, 28-day block, prior trend and 48-bar spacing. Holm correction would cover the pre-registered 13-hypothesis family per primary comparison family, with all asset effects reported.

**Status: NOT APPROVED. Do not implement or run until user explicitly approves this methodology.** Equal-market weighting and pooled matching are proposed methods not specified by the governing PDF. Explain power-versus-market-masking trade-offs and obtain explicit approval.

### B. Other remaining research

- Audit whether any material research topic from earlier conversations is absent from this master record before declaring research coverage complete.
- Verify original scripts/protocols and raw artifacts for each summary where exact values or implementation details are needed.
- Refresh the SOL UP prospective forward-validation workflow and inspect its current untouched sample before making any current-status claim. Do not tune against this prospective sample.
- Continue investigating only questions with a clear incremental-value hypothesis and adequate expected sample size. Avoid broad 416-comparison sweeps with sparse events.
- Complete the final evidence-backed architecture and identify which calculations are measurements/context rather than predictive filters.
- Before implementation, propose each missing formula explicitly, with source, rationale, trade-offs and user approval.

## 8. Prospective validation caution

The repository root README describes a locked SOLUSDT 4H UP prospective candidate: Donchian 20, next-open entry, 48-candle exit, 0.10% fee per side, 1/5 bp slippage, historical baseline boundary at 2026-12-21 00:00 UTC. This is an isolated research experiment, not approval of an indicator entry or exit rule. Latest verified snapshot (run 52065209521, artifact 17957394924; 2026-12-27 05:52 UTC) contained 36 prospective 4H candles through the candle opening 2026-12-27 00:00 UTC, zero qualifying signals and zero completed trades. Status remains collecting forward data; no conclusion can be drawn. Refresh the latest workflow and ledger before making a newer status claim. Do not tune parameters or filters using this forward sample.

## 9. Primary repository references

- Repository root README: `README.md` (market data, baseline simulator, random benchmarks, regime-matched benchmark, prospective validation).
- Consolidated analytical specification: `research-protocols/ai-trading-edge-analytical-specification-v1.md`.
- Corrected shared-capital report: `research-results/shared-capital-portfolio/README.md`.
- Candlestick six-bar protocol: `research-protocols/candlestick-six-bar-breakout-test-v1.md`.
- Candlestick script: `scripts/run-candlestick-six-bar-breakout-test.py`.
- Candlestick workflow: `.github/workflows/run-candlestick-six-bar-breakout-test.yml`.
- Selected-timestamp Binance archive/REST verification: run `51936708607`; artifact `17907802160`. The full-CSV DATA-01 audit source/artifact remains to be recovered; do not cite this run as that audit.
- Candlestick run: `52076730765`; artifact `17964340452`.
- Shared-capital run: `50991512213`; artifact `17519777990`.

For any experiment not linked to a committed report above, search the repository and GitHub Actions history before reconstructing it from memory. Never fabricate a path, run ID, artifact, exact date, or sample count.

## 10. Non-negotiable implementation gate

This reference does not authorize Pine changes. Before implementation:
1. Research record is reconciled against original protocols, scripts, artifacts, and the governing PDF.
2. All unresolved research questions are either closed or explicitly accepted as limitations.
3. Predictive features are supported by incremental, cost-aware, out-of-sample evidence.
4. Forecast/projection, structural invalidation, execution risk, and user trade decisions remain separate.
5. Every formula and parameter not specified by the PDF is proposed transparently and approved by the user.
6. Final behavior is frozen before prospective validation.
7. The indicator remains compatible with TradingView Free and avoids chart clutter.

**Core principle:** Keep only what the evidence supports. Preserve everything else as documented research, not as hidden indicator logic.


### 5.14 Unconditional random-entry 100,000-schedule precision audit — completed 2026-12-27

- Source: GitHub Actions run 52092347891; artifact 17969382418 (unconditional-random-benchmark-100k). Artifact integrity: 64/64 expected validation configurations; each row records exactly 100,000 schedules; no missing symbols. Same 1 bp primary slippage, 0.10% fee per side, same actual event definitions/trade counts/horizons/non-overlap and missing-candle exclusions as the earlier unconditional benchmark.
- Method: unconditional random timing across eligible timestamps; exact trade count and holding horizon; uniformly sampled feasible non-overlapping schedules using deterministic seeded PRNG and dynamic programming. Unlike the primary regime-matched null, this does not match trend/volatility regimes.
- Across the 64-test family, 5/64 raw p-values were below .05; 0/64 survived Holm correction.
- Strongest raw result: BNB DOWN Donchian-20/48; 47 trades; actual compounded return +223.42%; random median +28.04%; random p95 +132.29%; raw p=.00440; Holm-adjusted p=.28160. This is a historical research lead only, not a validated rule.
- Other top raw results: SOL UP Donchian-20/48 p=.01489 (actual +1,130.29%, random median +230.31%, p95 +799.97%; Holm p=.93807); BNB UP Donchian-20/48 p=.03386 (Holm p=1); BTC DOWN Donchian-80/48 p=.04861 (Holm p=1); BNB DOWN Donchian-55/48 p=.04998 (Holm p=1).
- Key null-sensitivity comparison for the shared candidate configurations:
  - BNB DOWN-20/24: actual +70.21%, 63 trades. Unconditional 100k median +8.03%, p95 +88.33%, p=.08933; regime-matched 100k median -30.77%, p95 +11.35%, p=.00132. Same actual schedule, sharply different null inference.
  - BNB DOWN-20/48: actual +223.42%, 47 trades. Unconditional 100k median +28.04%, p95 +132.29%, p=.00440; regime-matched 100k median +34.35%, p95 +115.80%, p=.00098. Both nulls show nominal tail rarity, but neither survives the complete 64-test Holm family.
  - SOL UP-20/48: actual +1,130.29%, 48 trades. Unconditional 100k median +230.31%, p95 +799.97%, p=.01489; regime-matched 100k median +368.61%, p95 +951.60%, p=.02396. Neither survives Holm.
- Interpretation: the 100k unconditional audit confirms the same broad pattern of null-model sensitivity seen in the 5k comparison. In particular, BNB DOWN-20/24 is not rare under unconditional timing, while it is nominally rare under regime-sequence matching. Do not choose the null that gives the preferred result. Retain regime-matched timing as the primary conditional null and unconditional timing as a secondary baseline.
- Decision: no feature or parameter promoted. BNB DOWN-20/48 remains the strongest historical lead across both nulls, but it fails Holm correction in both 100k families and still requires independent prospective evidence. Do not tune or select using the already exposed validation split. The SOL prospective sample remains separately locked and untouched.
- Workflow: https://github.com/edchidna/Trading-Edge-Research/actions/runs/52092347891 ; artifact ID 17969382418 ; PR #4 remains open/unmerged: https://github.com/edchidna/Trading-Edge-Research/pull/4.


### 5.15 Full-family comparison of the two 100k null models

- Independently joined the 64 unconditional and 64 regime-matched configuration rows by market, lookback, horizon and direction. Both artifacts contain exactly 64 rows, each with 100,000 schedules and no missing symbols. Actual trade counts and actual compounded returns agree exactly across the two artifacts for all 64 configurations.
- Rank-order agreement of raw upper-tail p-values is high but not perfect: Spearman rho = 0.800 across 64 configurations (descriptive only; no claim that the null-model p-values are independent).
- Unconditional p-values were smaller in 40/64 configurations; regime-matched p-values were smaller in 24/64. Raw p<.05 counts were 5/64 unconditional and 3/64 regime-matched. The complete-family Holm result remains 0/64 for both.
- Across the 64 configurations, median (unconditional minus regime-matched) random compounded-return median was -5.17 percentage points; median p95 difference was +3.78 percentage points. This indicates a modest typical shift but substantial configuration-level variation; it does not justify replacing either null.
- By direction/horizon, regime-matched p was smaller in 12/16 DOWN-24 configurations and 2/16 DOWN-48; unconditional p was smaller in 13/16 UP-24 and 9/16 UP-48. These are descriptive counts from the same fixed family, not new independent tests.
- Interpretation: null choice materially affects inference for some settings, but the two models are broadly rank-correlated. Preserve both views: regime-sequence matching is the predesignated primary conditional null; unconditional random timing is the secondary broad baseline. No parameter passes the multiple-testing standard in either high-replication family.


### 5.16 Random-schedule sampler logic audit — static review and toy exhaustive check

- Reviewed the main-branch unconditional and regime-sequence-matched sampler implementations used as the basis for the two 100k audits. Both use dynamic-programming completion counts in log space, then choose take/skip branches in proportion to the number of feasible completions. The unconditional sampler selects uniformly from all feasible exact-count non-overlapping schedules; the regime sampler selects uniformly from schedules matching the actual chronological regime-label sequence.
- Independently reproduced each recurrence on small toy candidate sets and enumerated the full feasible schedule space. Unconditional toy case: 10 valid schedules; 200,000 draws covered all 10 with frequencies 19,810–20,430. Regime-sequence toy case: 3 valid schedules; 200,000 draws covered all 3 with frequencies 66,376–66,917. Frequencies are consistent with uniform sampling at this toy scale.
- This is a mathematical/static audit of the algorithm and an independent toy translation, not a formal unit test executing the repository JavaScript functions. It does not prove absence of all implementation bugs or validate the broader research design.
- Code review confirmed the interval convention is internally consistent: signal candle index i enters at next candle open i+1 and exits at close i+horizon; a next non-overlapping signal at i+horizon is allowed because its entry is after the prior trade's exit. Candidate schedules apply the same horizon/non-overlap convention.
- No sampler defect was identified in this review. Preserve this as a limited implementation audit, not as additional evidence of predictive edge.


### 5.17 BNB DOWN trade-contribution / concentration audit — exploratory, not an edge test

- Reused the already documented SOL UP contribution-audit method on the strongest shared 100k-null historical lead: BNBUSDT 4H DOWN, Donchian-20, 48-bar horizon. Read-only analysis of the existing repository CSV; no data or code changed. Validation period 2023-03-27 20:00 UTC through 2025-02-06 16:00 UTC (4,092 candles); fee 0.10% per side, 1 bp slippage; next 4H open entry, close of 48th entry candle exit, sequential full-equity compounding.
- BNB DOWN-20/48: 47 trades; win rate 65.96%; median net trade +0.8643%; compounded net return +223.4236%. Top trade contributed 23.47% of positive log growth; top 3 43.82%; top 5 56.11%. Removing the best trade leaves +104.51%; removing the best 3 leaves +37.47%. Best trade +58.14%; worst -13.35%.
- Half-year decomposition: 2023-H1 7 trades, -12.43%; 2023-H2 13 trades, +9.67%; 2024-H1 12 trades, +162.88%; 2024-H2 13 trades, +32.72%; 2025-H1 2 trades, -3.49%. The 2024-H1 interval is the largest concentration of gains; the final bucket is too small for meaningful inference.
- Neighboring parameter checks are not a new selection exercise: Donchian-20/24 produced 63 trades and +70.21%, but removing the best 3 trades changed compounded return to -3.25%; Donchian-40/48 produced +68.19% on 31 trades but removing best 3 changed it to -15.43%; Donchian-55/48 +89.29% on 22 trades, remove best 3 -6.57%; Donchian-80/48 -5.62% on 15 trades.
- Interpretation: the 20/48 result is not solely one lucky trade, because it remains positive after removing the top three, but its growth is still concentrated in a historical 2024-H1 cluster and the sample is small. This is a descriptive fragility audit, not a matched-random test, not a holdout, and not evidence of future profitability.
- Decision: no parameter promoted. Maintain BNB DOWN-20/48 as a historical research lead only. Independent prospective validation remains necessary; do not tune on the exposed validation interval.


## 2026-12-27 — V1.2 re-anchoring / invalidation logic audit (static)

- **Existing rule recalled from the supplied V1.2 Pine v6 source:** re-anchor when `abs(close - referencePrice) >= referenceATR * 0.50`, then set `referencePrice := close` and `referenceATR := atr`. Invalidation distance is 1.00 ATR: UP invalidates at `close <= referencePrice - referenceATR * 1.00`; DOWN invalidates at `close >= referencePrice + referenceATR * 1.00`.
- **Finding:** because the re-anchor trigger uses absolute distance, it can fire on adverse movement. For an UP state, a close 0.50 ATR below the reference can reset the reference downward before the old 1.00-ATR invalidation boundary is reached. For a DOWN state, a close 0.50 ATR above the reference can reset the reference upward. This can move the invalidation boundary away from price and prolong a directional state while price moves against it.
- This is a static mathematical audit of the recorded formulas, not a replay of the full Pine execution order or a new historical performance test. Large-gap behavior may also depend on statement order; the ordinary 0.50-to-1.00 ATR adverse-move weakness follows directly from the thresholds.
- **Decision:** treat V1.2 re-anchoring as unvalidated and unsuitable for automatic inheritance into the new engine. No replacement formula is proposed or approved here. Any replacement must be direction-aware and must not loosen invalidation in response to adverse price movement; its exact rule requires a disclosed proposal and user approval before implementation.


## 2026-12-27 — V1.2 score, confirmation and Bollinger components audit (static evidence reconciliation)

- **Recorded V1.2 score/confirmation rule:** breakout contributes 2 points; momentum, candle strength and volume contribute 1 point each; candidate score must reach 3 and exceed the opposing score; direction requires two consecutive confirmed candidate bars. These are legacy settings, not approved new-engine formulas.
- **Evidence reconciliation:** prior body-strength, volume, candlestick-pattern and broader feature-ablation studies did not establish reliable incremental predictive value for these components as a combined weighted score. Those experiments do not validate the exact V1.2 weights, threshold, opposing-score comparison, or two-consecutive-bar timing rule. No controlled study isolated the complete V1.2 score/confirmation mechanism against a simpler event baseline.
- **Recorded V1.2 Bollinger context:** selectable moving-average basis, 20-period length, 2.0 standard-deviation multiplier, band width percentage, 20-period width average, contraction/expansion and price-location descriptions. The completed research record does not establish that these Bollinger outputs add directional predictive value. They may be treated as descriptive chart context only, not independent votes or confidence inputs.
- **Decision:** do not inherit the V1.2 score, weights, two-bar confirmation or Bollinger-derived signal weighting into the new engine. Bollinger display may be considered separately as optional descriptive context. No new scoring/confirmation/Bollinger formula is proposed or approved by this audit.


## 2026-12-27 — DOWN reversal-long script / protocol audit (static)

- Reviewed `research-protocols/down-reversal-long-v1.md` against `scripts/run-down-reversal-long-research.mjs` on main. No script or market data was changed.
- The script implements the intended DOWN-as-contrarian-spot-long framing, frozen breakdown boundary, 1/3/6 completed-candle reclaim windows, next-open entry, 24/48-bar fixed horizons, 0.10% per-side fee, 1/5 bp slippage, immediate-entry comparator, unconditional and regime-sequence-matched random schedules, and a paired 48-bar-block bootstrap of mean net trade-return differences.
- **Inferential limitation:** the script reports empirical upper-tail rates for each individual configuration but contains no family-wide Holm (or other) multiplicity adjustment. The validation family includes 4 markets × 4 lookbacks × 2 horizons × 3 reclaim windows = 96 reclaim configurations, in addition to immediate-entry baselines. Therefore raw per-configuration random upper-tail rates are exploratory, not confirmatory discoveries. The previous conservative decision not to promote reclaim remains unchanged; do not select a reclaim window from the smallest raw p-value.
- The bootstrap estimates a difference in mean net trade return, not compounded portfolio return, probability of profitability, or live performance. It should not be described as a confidence interval for the complete strategy.
- Static code review did not identify a clear future-data leak in the reclaim trigger: the boundary is frozen from the breakdown signal candle, reclaim is confirmed on a later completed close, and entry is at the following candle open. The fixed-horizon exit follows the configured number of entry candles. This is not an independent execution of the script or a complete statistical reanalysis.
- **Decision:** retain DOWN reclaim as unpromoted. If this study is ever revisited, predeclare a single primary comparison family and apply multiplicity correction to the random-benchmark tests; do not rerun or tune against the exposed recent partition. No new reclaim rule is approved.


## 2026-12-27 — UP evidence-ablation script / protocol audit (static)

- Reviewed `research-protocols/evidence-ablation-v1.md` against `scripts/run-evidence-ablation.mjs` on main. No code or data was changed.
- The script implements the four individual measurements (body, breakout distance/ATR, relative ATR, volume ratio), training-only per-market/per-lookback 67th-percentile thresholds, frozen application across partitions, M0–M8 models, 24/48-bar outcomes, 0.10% fee per side, 1/5 bp slippage, unconditional and exact-regime-sequence random schedules (5,000 each), and a 1,000-replicate 48-bar-block bootstrap of mean net trade-return differences versus M0.
- **Multiplicity boundary:** the script outputs per-configuration empirical upper-tail rates but does not calculate Holm-adjusted values. The family spans markets, lookbacks, horizons and multiple feature models. Any Holm-adjusted inference in a separate analysis must be tied to its exact predeclared family and raw results; it cannot be inferred from this script's JSON output alone. Treat raw script p-values as exploratory.
- The bootstrap interval estimates a difference in mean net trade return, not compounded return, maximum drawdown, or probability of future profitability. The code's 48-bar blocks are sequential blocks anchored at each split's first candle; they are not explicitly aligned to UTC calendar boundaries despite the protocol's "calendar-block" wording. This is a reproducibility/description discrepancy, not proof that the result is invalid.
- Static review found that features are computed from completed signal-candle data, structural lookbacks exclude the signal candle, ATR and rolling features reset across gaps, and entries use the next candle open. This was not an independent execution or complete statistical reanalysis.
- **Decision:** prior no-promotion conclusion remains. Do not use raw script p-values to select a feature. If rerunning, either align bootstrap blocks to the predeclared UTC calendar convention or revise the protocol and document the change before execution; preserve the exact multiplicity family and adjusted results.


### 5.18 Target-projection and protective-risk source reconciliation — unresolved provenance

- Read-only tree audit of the current `main` branch (commit `e3296982506c9b912dff6c1316123a7098d59c04`) found no dedicated first-touch/ATR-target research script, target-projection protocol, first-touch event ledger, or saved target-projection result artifact. The existing baseline and random-entry scripts evaluate fixed-horizon trade returns; they are not substitutes for a first-touch target study. The existing S/R and evidence-ablation records likewise do not reconstruct target-first versus adverse-first ordering.
- Prior conversation records contain a descriptive 378-event ledger (BTC/ETH/SOL/BNB = 92/98/91/97) and a later rebuilt 376-event ledger (100/99/91/86). They are not interchangeable. No source ledger or executable generator was located in the current repository tree to reconcile the 2-event total difference or the per-market shifts. Previously reported first-touch rates (including 1 ATR within 24 bars: UP 55.6%, DOWN 57.8% on the 378-event version) therefore remain conversation-recorded exploratory results, not independently reproducible repository results. Same-candle dual touches must remain separately classified; they must not be silently assigned a favourable-first outcome.
- **Decision:** do not approve 0.5/1/1.5/2 ATR as T1/T2/T3 levels, do not call the recorded reach rates calibrated probabilities, and do not introduce structural target caps. Recovering/rebuilding the original event definition and timestamp ledger is a prerequisite to any new target study. Any replacement protocol must be disclosed before execution and must preserve UP/DOWN separation, horizon, first-touch ordering, same-candle ambiguity, costs where return outcomes are involved, uncertainty, and a predeclared random/control comparison. No formula or parameter is approved by this audit.

### 5.19 Protective-stop / MAE-MFE source reconciliation — partial implementation trace only

- Static review of `scripts/run-trailing-exit-research.mjs` confirms a trade-anchored ratcheted Chandelier-style stop: Wilder ATR(14) resets across 4H gaps; initial stop uses completed signal-candle ATR; the stop is updated after each completed candle and becomes active on the next candle; gap-through exits use the next open, otherwise a low touching the prior active stop fills at the stop; fees and adverse slippage are applied. Current-candle high is not used to raise the stop until after that candle's stop-touch check, avoiding same-candle high/low look-ahead in the stop update.
- The script's `oneTrade` helper computes MAE/MFE from entry-bar onward, but these fields are not retained in the main result rows or event ledger. The stored event ledger records return/exit reason/holding bars, not the MAE/MFE observations. The current main tree also contains no standalone fixed 2.5×ATR stop-only study script or raw MAE/MFE ledger that reproduces the analytical specification's quoted stop-out range (42.1%–60.8%) and market-level median adverse excursions. Those figures remain documented findings whose original executable provenance is not present in the current tree.
- **Code-scope caveat:** trailing-exit candidate eligibility requires a contiguous 48-candle window even for 24-candle horizon rows. This is conservative and consistent across the compared horizons, but it excludes some late 24-bar opportunities that could otherwise be evaluated. Any reproduction must preserve this rule or explicitly version a corrected 24-bar eligibility rule; results must not be mixed silently.
- The trailing-exit benchmark fixes the original baseline signal schedule for paired/random exit comparisons; dynamic trailing portfolio results can accept later signals after early stop-outs. Thus the fixed-schedule comparison isolates exit effects but does not validate the benefit of capital recycling/re-entry. This limitation is already reflected in the research protocol and remains important when interpreting the output.
- **Decision:** retain the prior rejection of trailing ATR exit from the core. Do not treat the historical 2.5×ATR stop-out summary or MAE/MFE figures as fully reproducible until their original data, event ledger and script/protocol are recovered. No protective stop, structural invalidation rule, or replacement risk formula is approved.


### 5.20 Baseline breakout event-generation audit for first-touch reconstruction

- Read-only review of `scripts/run-baseline-spot-breakout-simulator.mjs` on main establishes the repository's historical baseline event rule: for each lookback (20/40/55/80), UP is the first completed close strictly above the highest high of the previous lookback candles; DOWN is the first completed close strictly below the lowest low of the previous lookback candles. The signal candle is excluded from the boundary calculation.
- Each direction has its own armed state. UP rearms when a later close is at or below that candle's prior-lookback upper boundary; DOWN rearms when a later close is at or above its prior-lookback lower boundary. On a missing 4H interval or non-contiguous lookback, both directions reset to armed and the current bar is skipped. A qualifying event freezes that candle's boundary. The baseline detector may emit both directions on one candle if the two strict conditions are both true; the detector itself does not impose a direction tie-break.
- The downstream baseline simulator then enters at the next candle open, skips signals while a position is open, exits at the close of the 24th or 48th entry candle, and rejects non-contiguous holding windows. These are fixed-horizon trade rules, not first-touch target rules.
- **Critical provenance boundary:** this baseline event detector is now source-verifiable, but there is no evidence that the missing 378- or 376-event first-touch ledgers used this detector, a single lookback, these re-arming rules, or the same data/split/gap filters. Therefore it cannot be retroactively declared their source. The historical baseline also evaluates each lookback independently; pooling lookbacks would create duplicate/correlated events unless an explicit de-duplication rule were specified.
- **Next reproducibility gate:** before any new script or workflow, write and approve a versioned first-touch protocol specifying market set, lookback(s), event/re-arm definition, event timestamp convention, direction semantics, split/window eligibility, ATR(14) initialization and gap reset, target distances, 24/48-bar horizon, favourable/adverse first-touch ordering, same-candle dual-touch handling, no-touch censoring, overlapping-event policy, and the random/control family. Then generate a timestamp-level event ledger and reconcile per-market counts before calculating outcomes. This is a proposed research method, not a PDF-prescribed formula, and has not been executed or approved.


### 5.21 Proposed first-touch target-projection protocol v1 — awaiting user approval

**Supersession note (2026-12-27):** The original random-control subsection below proposed a non-overlapping actual-event schedule as the inferential sample. That restriction conflicts with the later-corrected primary per-signal estimand. Retain this section as historical proposal context only; do not use its non-overlap restriction for the primary per-signal analysis. See sections 5.26–5.27.

**Status: proposal only. Not approved for script creation or execution.** This protocol is a proposed research method because the governing study-case PDF establishes evidence standards but does not prescribe ATR target formulas, event filters, or first-touch calculations.

**Research question:** after a completed structural breakout event, how often does price reach a favourable ATR-distance threshold before an equally distant adverse threshold, and does the result exceed matched random-event controls?

**Event source candidate**
- Reuse the source-verifiable detector in `scripts/run-baseline-spot-breakout-simulator.mjs`, with each lookback (20/40/55/80) treated as a separate configuration. Do not pool lookbacks.
- UP event: first completed close strictly above the highest high of the preceding N candles. DOWN event: first completed close strictly below the lowest low of the preceding N candles. Exclude the signal candle from the boundary.
- Preserve separate directional armed states, current-prior-boundary rearming, and gap/non-contiguous-lookback reset behaviour. Freeze signal timestamp and boundary.
- The source detector can theoretically emit both directions on one candle; do not invent a tie-break. Record such cases as dual-direction signal events and report them separately or exclude them from directional inference under a predeclared rule.
- This is a new candidate event source. It is not asserted to reproduce the undocumented historical 378/376 event ledgers.

**Measurement**
- Proposed volatility measure: Wilder ATR(14), calculated on completed 4H candles, reset at every missing 4H interval. Use the existing implementation in `scripts/run-trailing-exit-research.mjs` as the code reference, subject to a line-by-line implementation check before reuse.
- Freeze ATR at the completed signal candle. Reference price is the next candle's open; no future candle may alter ATR or the reference price.
- For each event, independently test distances 0.5, 1.0, 1.5 and 2.0 × frozen signal ATR, with 24- and 48-entry-candle horizons.
- UP favourable/adverse thresholds are entry + distance / entry - distance. DOWN favourable/adverse thresholds are entry - distance / entry + distance.
- This is a price-path study. It does not model fees/slippage or claim executable returns. A separate return simulation would need its own cost model.

**Outcome classification**
- For each distance and event, record favourable-first, adverse-first, same-candle dual-touch, no-touch, or invalid/censored.
- Touch is detected from candle high/low; if the next candle opens beyond a threshold, count it as touched at the open.
- If both thresholds are inside the same candle's range, classify as ambiguous. OHLC cannot establish intrabar order; never assign favourable-first or adverse-first.
- No-touch means neither threshold is reached by the horizon close. Invalid/censored means the ATR/reference is unavailable, the full horizon is incomplete, or the required 4H sequence contains a gap.
- Report all categories and denominators. Primary statistic proposed: favourable-first rate minus adverse-first rate over all valid events; ambiguous and no-touch remain separately reported and do not get silently removed from the denominator. Conditional favourable-first among unambiguous directional first touches is secondary.

**Overlap and controls**
- Descriptive event ledger: retain all valid detector events, including overlapping observation windows; report overlap and use time-block uncertainty estimates.
- Random-control comparison: for each horizon, separately construct a non-overlapping actual-event schedule and compare it with random schedules subject to the same non-overlap, exact event count, valid-window rules, market, direction, lookback, and chronological sequence of broad regime labels.
- Primary null: regime-sequence-matched random timestamps. Secondary null: unconditional random timestamps.
- Proposed 100,000 schedules per configuration to align with the latest null-audit standard. Do not choose whichever null produces the more favourable conclusion.
- The non-overlap control subset is a separate estimand; do not conflate its result with the full descriptive event study.

**Partitions and reporting**
- Use the repository's fixed train/validation/previously-exposed-recent boundaries. The recent partition is not an untouched holdout.
- Publish a timestamp-level event ledger before outcome summaries. Report raw events, exclusions by reason, per-market/per-direction/per-lookback counts, duplicate/overlap diagnostics, all outcome categories, and exact data boundary.
- Proposed uncertainty: time-block bootstrap, with block convention and block length declared before execution. Proposed multiplicity family: all market × lookback × direction × horizon × distance comparisons, with Holm correction. Show raw and adjusted inference.
- Report per-configuration sample size and confidence interval. A raw p-value or isolated favourable market is not sufficient for promotion.

**Reconciliation and approval gate**
- First attempt to reconstruct historical 378/376 ledgers only if original timestamp/source evidence is recovered. Otherwise mark both unreconciled and create a new versioned ledger from this proposal only after approval.
- Before implementation, perform a static ATR implementation check; validate full OHLC candle-shape invariants and document invalid-row handling; and freeze the exact bootstrap block convention, regime-label source, dual-direction same-candle treatment, and treatment of signals at split boundaries.
- No T1/T2/T3 level, target probability, structural cap, stop, invalidation formula, or Pine behaviour is approved by this proposal.
- **Decision status: awaiting user approval. No new script, workflow, data collection, or target calculation has been run.**

### 5.22 First-touch protocol static audit clarifications — 2026-12-27

**Supersession note (2026-12-27):** The older statement below that the inferential sample must use a non-overlapping event schedule is superseded by section 5.26. Horizon spacing is permitted only for a separately labelled schedule-level secondary analysis; it must not filter the primary per-signal population.
- **Bootstrap research candidate (not approved):** represent each 4H candle in a configuration's non-overlapping inferential schedule with a paired contribution vector: event count (n_t) and directional contrast (y_t=+1) for forecast-direction-first, (-1) for opposing-direction-first, and (0) for ambiguous/no-touch. The primary rate-difference statistic is the ratio `sum(y_t) / sum(n_t)`; a ratio influence series is proportional to `y_t - theta*n_t`. A calendar-time moving-block bootstrap would resample contiguous 4H blocks of these paired contributions together, preserving both event clustering and the denominator. Politis–White (2004) provides a data-dependent block-length method for dependent stationary series, but its weak-dependence/stationarity assumptions cannot simply be presumed for sparse breakout-event contributions or a changing market regime. Therefore, any use must be treated as a candidate, report diagnostics and block-length sensitivity, and avoid selecting a block length by whichever gives the narrowest interval. Primary reference: https://doi.org/10.1081/ETC-120028836. This proposal requires protocol approval and does not authorize calculations.
- **Bootstrap precedent audit:** the separate `scripts/run-evidence-ablation.mjs` experiment uses 48-bar blocks (8 days) anchored at the validation split's first row, resampling the same block indices for baseline and filtered samples. The paired statistic is a difference in mean net trade return. It is not the target-projection outcome statistic and is not UTC-calendar-aligned. A previous summary incorrectly called this a 28-day paired bootstrap; source code is authoritative. The separate 28-day UTC blocks elsewhere in the repository refer to portfolio random-schedule construction, not this bootstrap. Do not silently borrow either convention; choose and justify first-touch uncertainty estimation independently before approval.

Read-only source review of `scripts/run-baseline-spot-breakout-simulator.mjs`, `scripts/run-regime-matched-random-benchmark.mjs`, and `scripts/run-trailing-exit-research.mjs` produced the following protocol clarifications. No script, workflow, data, or Pine code was changed.

- **Split boundaries:** the baseline detector generates its event state over the full chronological dataset, then filters events by signal-candle timestamp for each split. It does not reset the detector at the split start. A signal is eligible only if its signal candle is in the split and its next-open entry plus full 24/48-candle outcome window remain within that split and are contiguous. The first validation events may therefore use legitimate pre-validation lookback/re-arm context. Preserve this continuous causal state unless a different split-local detector is explicitly proposed and approved.
- **ATR seed/reset:** the existing Wilder ATR(14) helper skips the first candle after the start of a contiguous segment, seeds from the next 14 true-range observations, then applies Wilder recurrence `(previousATR * 13 + currentTR) / 14`. It resets after every missing 4H interval. This is the source-grounded candidate for frozen signal-candle ATR; document the exact seed convention in any implementation.
- **Regime label source:** the existing matched-null implementation uses Wilder ADX(14)/DI; ADX >= 25 is a trend, otherwise sideways. Trend direction is +DI greater than -DI or vice versa, with an exact tie labelled trend_flat. Volatility is current Wilder ATR(14) divided by the mean of the preceding 20 ATR values (excluding current); high volatility is >= 1.03032. Labels are calculated from information available at the completed signal candle and reset at gaps. The 1.03032 threshold was calibrated on BTC training data and fixed across markets; it is a historical research convention, not a PDF-prescribed formula.
- **Signal dual-direction edge case:** for valid OHLC and a single lookback, a close cannot simultaneously be strictly above the prior-window high and strictly below the prior-window low. The same-candle dual-direction *signal* exception in the initial proposal is therefore unnecessary for valid rows. Different lookbacks can still produce events on the same timestamp; keep lookbacks separate and never pool/deduplicate them implicitly. Same-candle dual-threshold *price touches* remain ambiguous when the candle opens between the thresholds and its high/low spans both.
- **Outcome terminology:** use “forecast-direction first” and “opposing-direction first”, not “favourable first” and “adverse first”. A DOWN forecast is a downward price-path hypothesis; a downward move is not favourable to a spot-long position. DOWN reversal-long performance remains a separate hypothesis and must not be conflated with directional projection accuracy.
- **Critical estimand alignment:** retain all eligible events in a descriptive event ledger, including overlapping windows. However, the inferential actual-event sample must use the same non-overlapping event schedule rule as its random controls. The initial proposal compared a full overlapping descriptive ledger with non-overlapping random schedules; that would mismatch the estimand. Report the full ledger descriptively, and use the actual non-overlapping subset for primary random-control comparisons. State the exact busy-until convention; existing fixed-horizon code allows a next signal at the prior exit candle index because its entry occurs on the following candle.
- **Touch classification:** use inclusive high/low threshold touches. If a subsequent candle opens beyond one threshold, that threshold is first at the open. If the open is between thresholds and both are crossed within the same candle range, intrabar order is unknowable from OHLC and must be classified ambiguous. A full horizon crossing the split boundary is excluded as incomplete, not classified no-touch; a missing 4H interval inside the required window is invalid/censored, not no-touch.
- **Non-overlap schedule convention (source-grounded candidate):** apply separately per market × lookback × direction × horizon. For a signal at candle index `i` and horizon `H`, entry is at `i+1` open and exit is at `i+H` close. Accept the next signal only when its index is `>= previous_accepted_signal_index + H`; thus the next entry is after the previous exit candle has closed. This exactly matches the existing simulator's `busy = signalIndex + H` rule and random samplers' next-candidate lower-bound at `i+H`. Events from different configurations are not pooled or cross-excluded. Use the same rule and exact count for actual and random schedules. This is a source-grounded candidate for protocol approval, not a target-test execution.
- **Still unresolved before execution:** exact time-block bootstrap convention/length for first-touch categorical outcomes; whether a data-driven block-length selector is suitable for the sparse event/outcome series; and final frozen protocol wording. The 48-bar paired return bootstrap and separate 28-day UTC portfolio randomization are not automatically transferable. These remain proposals, not approvals.



## 2026-12-27 — ATR and breakout parser audit: shortened-candle handling gap

- Read-only static review of `scripts/run-trailing-exit-research.mjs` and `scripts/run-baseline-spot-breakout-simulator.mjs` against the independent full-CSV integrity audit.
- The trailing-exit script's Wilder ATR(14) helper is consistent with the documented gap-reset convention: it skips the first candle after a segment boundary, seeds from the next 14 true-range observations, then applies Wilder recurrence. The baseline Donchian detector resets its UP/DOWN armed states on missing 4H timestamps and requires a contiguous lookback.
- **New limitation:** both scripts' CSV parsers read open timestamp and OHLCV but discard the CSV close-time field. Neither parser checks whether a candle spans the complete 4H interval. Therefore, the six shared shortened timestamps and BTC's additional shortened rows are currently treated as ordinary full 4H candles by these implementations. The existing gap-reset logic does not protect against shortened-but-adjacent bars.
- **Research consequence:** if the conservative shortened-candle candidate is approved, it must be implemented as a separate, explicit data-quality boundary across ATR, Donchian event detection/re-arming, and outcome-window eligibility. It is insufficient to rely on the current timestamp-contiguity checks. A shortened interval should interrupt continuity under that candidate rule, with post-boundary warm-up/lookback requirements applied consistently. Do not retroactively describe prior experiments as having excluded shortened bars.
- This was a static source audit only. No ATR series, event counts, outcomes, scripts, workflows, market data, or Pine code were changed. The first-touch protocol and shortened-candle treatment remain unapproved.


## 2026-12-27 — Historical research-script shortened-candle impact audit

- Read-only static review covered the historical 4H OHLCV parsers and continuity logic in: `run-baseline-spot-breakout-simulator.mjs`, `run-random-entry-benchmark.mjs`, `run-regime-matched-random-benchmark.mjs`, `run-evidence-ablation.mjs`, `run-trailing-exit-research.mjs`, `run-shared-capital-portfolio-research.mjs`, `run-down-reversal-long-research.mjs`, `run-candlestick-six-bar-breakout-test.py`, and `analyze-sol-up-contributions.mjs`. These parsers use open timestamp plus OHLCV and discard or ignore CSV CloseTime. Their continuity checks detect missing 4H open timestamps but do not detect shortened-but-adjacent candles. The candle-pattern script also uses timestamp continuity for lookbacks/outcomes and does not inspect CloseTime. The separate Binance verification script reads CloseTime to compare source rows; that is not a filter applied by the historical research parsers.
- Independently re-read the exact four main-branch CSV blobs and classified every shortened row by the project's chronological splits. BTC has 21 shortened rows, all in train; ETH, SOL and BNB each have 6, all in train. **There are zero shortened rows in validation and zero in previously_exposed_recent for all four markets.** BTC's 15 additional rows are also training-period rows. The six shared cross-market timestamps are all in train.
- **Direct validation impact:** no validation or recent signal/outcome window contains a shortened candle, because none exists in those partitions. Therefore, direct shortened-row contamination of those partitions' OHLC outcome windows is not present in these snapshots. This does not establish that every aspect of every validation result is unaffected: continuous detector state, recursively calculated features/regime labels, and training-fitted thresholds can carry effects from earlier training data. Wilder ATR/ADX influence decays with subsequent observations, but scripts do not explicitly reset on shortened rows.
- **Training impact:** training-period event counts, ATR/ADX features, candlestick/trend context, and training performance can include incomplete-duration bars as if they were full 4H bars. Most importantly, any feature threshold or model setting fitted from training events may be affected; the evidence-ablation script explicitly fits feature thresholds on training UP events before freezing them for later splits. That makes its validation comparisons potentially indirectly dependent on shortened training rows even though validation candles themselves are full-duration.
- **Affected historical source families:** baseline breakout and random benchmarks; regime-matched null/regime labels; feature ablation; trailing ATR exits; shared-capital portfolio schedules; DOWN breakdown/reclaim; candlestick-before-breakout; and SOL contribution decomposition. These are not all equally affected. Direct training statistics are exposed; validation outcome candles are not directly shortened; training-derived threshold/state dependencies need separate sensitivity assessment before claiming complete immunity.
- **Not implicated as a historical parser:** `update-sol-up-forward-validation.mjs` retains Binance API CloseTime in its forward rows, but its current continuity check is based on open-time spacing and does not itself reject a shortened CloseTime. Its forward snapshot is a separate prospective dataset and must be checked by duration if/when such a row appears.
- **Reproduction decision:** do not rerun every prior experiment blindly. First classify each reported result by whether it uses training performance, a training-fitted threshold/feature, or validation-only price outcomes. The highest-priority sensitivity check is training-fitted feature-threshold dependence (especially evidence ablation), followed by training-period summaries. Validation-only comparisons without training-fitted parameters are lower priority; any ATR/regime carryover should be tested only if material to the exact result. No such recalculation was performed in this audit.
- The conservative treatment of shortened rows remains a proposal, not an approved methodology. No data, scripts, workflows, results, or Pine code were changed. First-touch protocol and shortened-candle treatment remain pending user approval.


## 2026-12-27 — Refined dependency map: shortened training rows versus validation

- **Pure price-path baseline and unconditional random comparison:** these use fixed OHLCV and timestamp-contiguity eligibility; no training-fitted feature threshold selects validation events. The checked validation and recent partitions contain no shortened rows. Their validation outcome comparison has no direct shortened-row exposure in the validation windows. Training-period descriptive results and pooled all-split summaries remain exposed.
- **Regime-matched nulls and regime-stratified analyses:** scripts calculate Wilder ADX/DI and relative ATR over the chronological series, with a fixed 1.03032 high-relative-ATR boundary. The threshold is documented as calibrated on BTC training data and fixed across markets, but its exact original calibration artifact/source was not located in this pass. Training regime labels can be affected. Validation labels are recursively downstream of prior state; however, the last shared shortened timestamp is in 2021 and validation begins in 2023, so any direct Wilder-state carryover would have had a long decay period. No numeric state-difference test was run; describe this as a low-likelihood residual dependency, not proven zero.
- **Evidence ablation:** per-market/per-lookback/per-feature 67th-percentile thresholds are calculated from training UP events and frozen for all splits. Training event membership and feature values can be affected by shortened rows. This is the clearest route for training contamination to alter validation event selection. Filtered-model validation conclusions are conditional on original training-derived thresholds; M0 baseline validation has no feature-threshold selection dependency.
- **Trailing ATR exit:** ATR(14) is calculated recursively from each contiguous timestamp segment, then frozen at signal time for initial stop distance and updated during the trade for trailing distance. Training ATR/trade results are directly exposed. Validation ATR state follows the 2021 anomalies for a long interval; theoretical Wilder influence decays, but no before/after corrected-data ATR comparison was calculated. The trailing-exit conclusion was already negative/inconclusive; do not claim exact values were revalidated.
- **DOWN reversal/reclaim and shared-capital portfolio:** regime-matched comparisons consume the fixed broad regime labels, so the same possible training-label dependency applies. Validation price-path event/trade windows themselves have no shortened rows. Training metrics and event/schedule counts are exposed.
- **Candlestick and SOL contribution analyses:** training pattern/event context and training-only summaries are exposed. Their validation candle windows have no shortened rows in the checked snapshots; pooled train-plus-later metrics remain exposed where used.
- **Prospective SOL forward updater:** it stores Binance CloseTime, but only tests open-time spacing and accepts returned candles whose close time is earlier than the current clock. It does not assert that close time equals open time plus four hours minus one millisecond. The checked forward snapshot had no reported shortened candle, but the data gate is incomplete for future collection. A duration check would require a separately approved code change.

### Reproduction priority refined

1. Recover provenance of the BTC-training 1.03032 threshold and determine whether it was estimated from data containing shortened rows. If the exact source cannot be recovered, preserve that uncertainty; do not recalibrate by guess.
2. For evidence ablation, a corrected-training threshold sensitivity is the most informative targeted reproduction. Compare original and shortened-row-excluded training event/feature distributions and resulting frozen thresholds, then quantify whether validation selections/conclusions change. This requires approval of the shortened-row policy before execution.
3. For ATR/ADX validation carryover, compare original-versus-corrected state values after the final shortened row and at the validation boundary. Do this only if the regime/trailing result remains decision-relevant; do not assume exact zero.
4. Keep pure validation price-path results lower priority because their validation windows contain no shortened rows and do not depend on fitted training feature thresholds.
5. Do not rerun entire 64-configuration benchmark families solely because training contains shortened rows. Preserve original results with this limitation until targeted sensitivity establishes materiality.

No numerical sensitivity, recalculation, new experiment, data change, script change, workflow run, or Pine implementation was performed. Conservative shortened-candle treatment remains unapproved.


## 2026-12-27 — Prospective SOL forward-duration snapshot check

- Read-only inspection of `market-data/forward-validation/SOLUSDT_4H_forward.csv` found 36 rows from 2026-12-21 04:00 UTC through 2026-12-27 00:00 UTC. All 36 rows have `CloseTime = OpenTime + 4 hours - 1 millisecond`; no shortened or wrong-duration candle was present in this checked snapshot.
- This confirms only the currently stored rows. The collector still does not enforce that duration when appending future rows, so it is not a permanent integrity guarantee. No prospective data was changed and no new workflow was run.
- Repository search across main scripts, research protocols and interim notes did not recover the original calculation artifact for the 1.03032 BTC-training relative-ATR threshold. The documented provenance is limited to the statement that it was calibrated on BTC training data and fixed across markets. Keep this source gap explicit; do not infer a percentile or recreate the threshold without a separately justified, approved method.


### Relative-ATR threshold provenance — source-history recovery (2026-12-27)

- Recovered the original implementation commit `3d1f27c3a6014bd329e26f7b9e662db787e90338` and its documentation commit `678e97a18d7fb8548e00099f6d07cd7b58b4b425`. The original script defines relative ATR as current Wilder ATR(14) divided by the arithmetic mean of the **previous 20 ATR(14) values**, excluding the current value. It hard-codes `HIGH_REL_ATR_THRESHOLD = 1.03032`.
- The original script contains no derivation, percentile, objective function, candidate-threshold sweep, or calibration output for 1.03032. The report and README only state that it was calibrated on BTC training data and fixed across markets. Commit-history search found no matching calibration commit or separate calculation artifact.
- **Provenance status:** feature formula recovered; threshold derivation not recovered. Treat 1.03032 as an unresolved legacy hard-coded parameter, not a reproducibly calibrated threshold and not a PDF-prescribed formula. Do not infer its percentile or recreate it by guess.
- Consequence: any result conditioned on high/low relative-ATR regime inherits this unresolved parameter provenance. Shortened-candle handling may also have affected the unknown original BTC-training calibration; this cannot be established from surviving evidence.
- No research calculation, workflow, data, Pine code, or main-branch file was changed. Documentation only.


### First-touch uncertainty method — block-bootstrap suitability audit (2026-12-27)

- Reviewed Politis & White (2004), *Automatic Block-Length Selection for the Dependent Bootstrap*, DOI 10.1081/ETC-120028836. The paper develops automatic block-length selection for dependent stationary time series and its stated framework focuses on inference for a sample mean under moment and weak-dependence/mixing conditions. It does not directly prescribe a block length for this project's sparse event-level directional-contrast ratio.
- The first-touch primary estimand is a ratio: total directional contrast (forecast-first +1, opposing-first -1, ambiguous/no-touch 0) divided by the count of valid events. The paired calendar contributions are therefore (y_t, n_t) and the ratio must be recomputed inside each resample; independently bootstrapping event rows or resampling only y_t would break the numerator/denominator pairing.
- A calendar-time moving-block bootstrap of paired (y_t,n_t) contributions is a defensible candidate to preserve local clustering and keep zero-event periods represented. It remains a proposal, not an approved protocol. The ratio's sparse denominator, long quiet periods, regime changes, and gaps/shortened-candle boundaries mean generic automatic block-length selection cannot be accepted without diagnostics.
- Candidate robustness requirements before any approval: report event count and nonzero-block coverage by candidate block length; examine dependence/autocorrelation of both n_t and the ratio influence series y_t - theta*n_t; compare a predeclared block-length sensitivity grid; prevent blocks crossing invalid-data boundaries; and verify that bootstrap intervals are not dominated by a few event clusters. A data-driven selector may be a diagnostic input, not the sole authority.
- The 48-bar paired moving-block bootstrap used in evidence ablation is not automatically transferable: it estimates a different paired mean-return contrast, on a different sample structure. The 28-day UTC blocks used in shared-capital randomization are also not automatically transferable.
- Status: static literature/method audit only. No first-touch target calculation, block-length calculation, script, workflow, data, or Pine code was run/changed. User approval remains required for the complete protocol and shortened-candle policy.


### First-touch inference layers — observed-rate uncertainty vs random-timing test (2026-12-27)

- Keep two inferential questions separate. (1) What is the uncertainty around the observed actual-schedule directional contrast theta_actual? (2) Is the actual schedule unusually high relative to the predeclared random-schedule null that preserves count, non-overlap, horizon, valid windows and regime-label sequence? A moving-block bootstrap of the actual calendar contributions addresses the first question; the 100,000-schedule conditional randomization distribution addresses the second.
- A confidence interval for theta_actual alone is not a confidence interval for theta_actual minus the random-null expectation/median. Do not label it as such. Report actual theta, its separately estimated interval, the random-null distribution (median and predeclared upper quantile), the Monte Carlo p-value, and the actual-minus-null descriptive effect size as distinct quantities.
- If a confidence interval for an actual-minus-null effect is later required, its resampling design must jointly represent uncertainty in both the observed event process and the conditional null distribution; that is a separate method decision and must not be smuggled into the current protocol. The randomization p-value remains the primary test of schedule timing under the specified conditional null.
- This is a static estimand audit only; no outcome calculations or protocol execution authorized.


### First-touch bootstrap segmentation, split-edge, denominator and multiplicity audit (2026-12-27)

- **Calendar continuity:** bootstrap blocks must be formed only from consecutive valid 4H contributions. A missing timestamp, excluded shortened candle, invalid OHLC row, or train/validation/recent split boundary terminates a segment. Never bridge such a boundary when forming a moving block. This follows the basic block-bootstrap requirement that observations inside a block remain consecutive; see Kunsch-style moving-block descriptions and the time-series resampling discussion in *The Effect* (https://www.theeffectbook.net/ch-Simulation.html) and Politis & White (2004), DOI 10.1081/ETC-120028836.
- **Segmented implementation proposal:** identify contiguous valid segments separately within each market × configuration × chronological partition. Draw candidate blocks only from within one segment, with no circular wrap-around. Preserve each segment's contribution to the bootstrap sample (resample within segment and aggregate its paired numerator/denominator contributions); do not concatenate segment tails/heads and then treat the artificial join as observed time. If a segment is shorter than a candidate block length, it cannot supply a full block; this must be surfaced in diagnostics and handled by a predeclared rule rather than silently shortening or wrapping blocks. Candidate block lengths therefore need to be feasible for the segment structure, not chosen solely from total sample length.
- **Zero-event periods vs invalid periods:** valid calendar slots with no eligible event remain in the paired series as (y_t=0,n_t=0), preserving quiet periods and the calendar exposure. Missing/invalid slots are not zero-event observations; they split segments and cannot be sampled as ordinary zeros. The same applies to shortened candles if the conservative incomplete-interval policy is ultimately approved.
- **Split-edge events:** calculate signal eligibility using only the event's permitted historical inputs, but require the complete entry-plus-horizon outcome window to lie inside the same evaluated partition. A signal in the last H bars whose outcome window crosses a split boundary is censored/excluded, never coded as no-touch. A signal before a partition whose entry occurs inside it is also excluded from that partition's event sample unless the final protocol explicitly defines a different event-origin rule. No bootstrap block may cross a split boundary. Rolling feature warm-up may use earlier chronological history only if that rule is frozen and no post-boundary information enters the signal; outcome candles must remain partition-contained.
- **Outcome denominator:** for the proposed primary directional-contrast statistic, include every fully observed, otherwise valid event in the denominator: forecast-first, opposing-first, same-candle ambiguous, and completed-horizon no-touch. Numerator contribution is +1, -1, 0, 0 respectively. Invalid/censored events (missing ATR/reference, incomplete horizon, data-quality break, shortened interval under the adopted policy, or split-edge crossing) are excluded from both numerator and denominator and reported separately by reason. This keeps the estimand as net directional-first incidence per valid event, rather than silently conditioning on a touch. The conditional forecast-first share among unambiguous directional-first touches remains secondary and must state its narrower denominator.
- **Holm family:** if the confirmatory family is all 4 markets × 4 lookbacks × 2 directions × 2 horizons × 4 distances, it contains 256 hypotheses. Compute each configuration's raw conditional-randomization p-value under the same predeclared primary null, then apply Holm once across the complete 256-member family—not separately by asset, distance, direction, or horizon. Holm controls family-wise error under arbitrary dependence among the p-values; dependence among these overlapping configurations is not a reason to shrink the family. Reference: https://pmc.ncbi.nlm.nih.gov/articles/PMC6054729/.
- **Monte Carlo precision warning:** 100,000 schedules give p-value resolution of about 1e-5 with a plus-one Monte Carlo estimate. The first Holm threshold at family-wise alpha .05 is .05/256 = 0.0001953. At that probability, 100,000 schedules yield only about 19.5 expected exceedances; Monte Carlo uncertainty is material relative to the threshold. Thus 100,000 is a minimum replication convention, not automatic precision assurance. The final protocol should predeclare either (a) a larger schedule count for very small p-values, or (b) a sequential/precision rule using a binomial Monte Carlo interval, with enough simulations to resolve whether a raw p-value can pass the relevant Holm step. Do not stop simulations opportunistically based on whether a result becomes significant.
- **Important distinction:** Holm adjusts the family of valid raw p-values; it does not repair invalid event construction, a mismatched null, or Monte Carlo estimation uncertainty. Report raw p, Holm-adjusted p, schedule count, exceedance count, and Monte Carlo uncertainty. A bootstrap CI for the observed theta is separate and is not part of Holm unless a separate family of interval-based claims is explicitly defined.
- **Status:** static protocol/methodology audit only. No first-touch outcomes, block lengths, p-values, scripts, workflows, data, or Pine code were calculated or changed. Event-source, shortened-candle, and complete first-touch protocol remain unapproved.


### First-touch Monte Carlo p-value validity and precision audit (2026-12-27)

- For a one-sided predeclared alternative that the actual directional-contrast statistic is greater than the conditional random-schedule statistic, count simulated schedules with statistic **greater than or equal to** the observed statistic. With B independent draws from the exact predeclared conditional schedule generator and b upper-tail exceedances, use the finite-simulation randomization p-value **(b+1)/(B+1)**, not b/B and never zero. This correction treats the observed schedule as the additional reference draw and gives a valid conservative Monte Carlo test under exchangeability of the observed and simulated schedules. Reference: Phipson & Smyth's plus-one principle is summarized at https://learn.oryontechnology.com/en/m05-estadistica/14-tests-de-permutacion/ and Monte Carlo permutation guidance at https://users.stat.umn.edu/~helwig/notes/nptest-notes.html.
- This validity depends on the random schedule generator matching the actual conditional null exactly: same event count, configuration, valid eligible timestamps, non-overlap, outcome horizon, and regime-sequence constraints. A biased sampler, post-hoc choice of one-sided direction, or different eligibility rule invalidates the nominal p-value. The prior sampler-integrity toy audit is useful but does not by itself validate a future first-touch sampler or the first-touch null.
- The upper-tail direction must be fixed before results are seen. If the research question instead concerns any departure from the null, a two-sided statistic and its tail rule must be specified before simulation; do not switch between one- and two-sided tests after inspecting results.
- Conditional on the observed data and schedule generator, the exceedance count b is binomial under independent Monte Carlo draws. Report b and B and a binomial confidence interval for the underlying exact conditional tail probability, in addition to the corrected Monte Carlo p-value. At b=0, the Monte Carlo p-value is 1/(B+1), not evidence that the exact tail probability is zero; use an exact binomial upper confidence bound or increase B.
- If using sequential simulation, do not repeatedly inspect ordinary fixed-sample confidence intervals and stop when a result crosses a Holm threshold. That creates optional-stopping risk. Either predeclare a fixed B sufficiently large, or use a formally valid sequential confidence sequence / sequential Monte Carlo test with a stated error guarantee. See Stoepker & Castro (2024), https://arxiv.org/abs/2409.18908. A simpler fixed-B design with exact binomial intervals is easier to audit.
- **Multiplicity interaction:** first compute one valid raw Monte Carlo p-value for each of the 256 predeclared hypotheses, then apply Holm to those raw p-values. Monte Carlo confidence intervals are a precision diagnostic, not a substitute for the p-values and not an automatic second multiplicity correction. If a raw p-value's Monte Carlo uncertainty overlaps its relevant Holm step-down threshold, the result is computationally unresolved; predeclare a larger fixed simulation count or a valid sequential procedure rather than calling it significant/non-significant from a noisy point estimate.
- No first-touch p-values or simulations were calculated. This was a static methodological audit only.


### First-touch event identity, overlap scope and split-state audit (2026-12-27)

- Static inspection of the existing baseline and regime-matched benchmark scripts confirms that lookbacks are evaluated independently and UP/DOWN schedules are evaluated independently. The regime-matched implementation builds one actual schedule per market × lookback × horizon × direction × split, then samples random schedules with the same event count, chronological regime-label sequence and non-overlap spacing.
- Existing non-overlap convention: for a signal at candle index i and horizon H, the next accepted signal must have index >= i+H. Entry is at i+1 open and the Hth entry candle exits at i+H close; a signal at i+H therefore enters only after the previous position has closed. The actual schedule and dynamic-programming random sampler both implement this convention. This is a useful precedent, not an executed first-touch protocol.
- **Identity rule:** retain separate event IDs for each market × lookback × direction × signal timestamp. Do not deduplicate simultaneous timestamps across different lookbacks; they are separate hypotheses with different prior-N boundaries. Do not globally exclude one direction because another configuration has an event. UP and DOWN remain separate samples. A single lookback's close cannot simultaneously be strictly above its prior-N high and strictly below its prior-N low, but that should be asserted in a future ledger rather than assumed silently.
- **Distance handling:** for a fixed market × lookback × direction × horizon, the accepted actual event schedule is identical across all four target distances because distance changes outcome thresholds, not signal eligibility or horizon. Use the same event IDs and, preferably, common random schedule draws across all four distances. This preserves paired comparisons and avoids injecting extra Monte Carlo noise from independently sampled null schedules. Different horizons need separate eligibility/non-overlap schedules; do not assume a 24-bar schedule is interchangeable with a 48-bar schedule.
- **Overlap scope:** de-cluster separately within market × lookback × direction × horizon (distance does not alter the schedule). No cross-exclusion between lookbacks, directions, assets, or distance tests. Random schedules must apply the identical within-configuration spacing rule. Report raw signal count, accepted non-overlap count, and excluded-overlap count separately.
- **Invalid-window handling:** retain every raw detector signal in the audit ledger, even when ATR/reference or the complete outcome window is invalid; record the exclusion reason. The event detector's armed/re-arm state should be driven by the frozen price-event rule and data-continuity rule, not retroactively altered because a later outcome window was censored. A gap or adopted shortened-candle break resets detector state as specified; a signal with unavailable ATR should be logged as invalid measurement, not silently deleted. Whether such an ATR-invalid signal consumes the armed state must be frozen explicitly before implementation.
- **Split-state distinction:** existing benchmark code generates signals over the full chronological series, then assigns eligible events to split bounds. The split boundaries are adjacent 4H candle opens in the data (train last 16:00 → validation first 20:00 UTC; validation last 16:00 → recent first 20:00 UTC), so detector armed state is not automatically reset by a timestamp gap. Candidate first-touch default: retain this causal continuous detector state across chronological split boundaries (a live indicator does not know the research split), while requiring each evaluated event's full entry/horizon window to remain inside its assigned split. Reinitialize the non-overlap acceptance cursor per split. This allows prior history to establish re-arming without allowing an outcome to leak across a split. This is a methodological proposal; if partition-local state reset is preferred, event counts at split starts will differ and must be reported as a separate protocol.
- **Random candidates:** construct eligible candidate timestamps separately for each market × lookback × direction × horizon × split, using the same valid-history, ATR/reference availability, complete-horizon and data-continuity gates as actual events. The random schedule is a timing null, not a synthetic Donchian detector: it need not satisfy the breakout re-arm rule, but it must preserve the actual schedule's count, ordered regime-label sequence and non-overlap constraint. Random controls must not include timestamps with invalid target windows.
- Code limitation: existing parsers ignore CSV CloseTime, so their continuity checks cannot enforce the proposed shortened-candle gate. The first-touch candidate schedule must use the approved duration policy consistently for both actual and random candidate windows.
- Static source-code/method audit only. No target outcomes, schedule counts, block lengths, randomization p-values, scripts, workflows, data, or Pine code were calculated or changed. First-touch event-source and shortened-candle policies remain unapproved.


### First-touch null audit — exchangeability and calendar-time limitations (2026-12-27)

- Static source review of `scripts/run-regime-matched-random-benchmark.mjs` confirms that its broad regime labels are computed at each completed candle using only information available at that close: Wilder ADX/DI(14), current Wilder ATR(14), and current ATR divided by the mean of the prior 20 ATR values; the high-relative-ATR threshold is fixed at 1.03032. The classifier resets after missing 4H intervals. This is causal at the timestamp, although its threshold provenance and broad bucket definitions remain model assumptions rather than PDF-prescribed formulas.
- The existing actual-schedule and candidate-pool builders apply closely aligned eligibility gates: same split, lookback history, available regime label, full contiguous entry/outcome window, and horizon. The DP sampler preserves exact event count, non-overlap and the exact chronological regime-label sequence. For the proposed first-touch test, the same pool must additionally require positive finite signal ATR and a valid next-open reference; each random timestamp must use its own signal-time ATR for its distance thresholds. Shortened-candle duration must be applied identically to actual and random windows if that policy is approved.
- **Important inferential qualification:** uniform sampling from eligible timestamps does not, by itself, make the observed Donchian breakout timestamps exchangeable with those random timestamps. Actual signal times are deterministically selected by the price-path breakout rule; they were not assigned by a randomized mechanism. The DP sampler can be uniform over its hypothetical eligible schedule space while the observed schedule still fails the exchangeability assumption needed for an exact conditional randomization-test p-value. Literature on randomization tests makes validity conditional on a specified assignment/exchangeability mechanism; observational comparisons require that assumption to be justified, not inferred from the sampler alone (see *Conditional Monte Carlo Randomization Tests for Regression Models*, https://pmc.ncbi.nlm.nih.gov/articles/PMC4109830/; *What is a Randomization Test?*, https://doi.org/10.1080/01621459.2023.2199814).
- Therefore, unless a defensible conditional-exchangeability argument is supplied, report this design as a **regime-sequence-matched random-timing benchmark**: actual statistic, random distribution, empirical tail frequency/percentile and effect versus benchmark. Do not present its tail frequency as a confirmatory statistical p-value or claim formal type-I error control. The plus-one Monte Carlo calculation corrects finite simulation only; it cannot repair a misspecified or unjustified schedule-exchangeability assumption.
- Exact ordered regime labels control broad trend/volatility state but do not preserve absolute calendar placement, within-bucket ADX/relative-ATR values, local price-path dependence, or longer macro/market epochs. ATR normalization does not necessarily remove secular drift or changing market microstructure. Thus regime-sequence matching is a useful conditional placebo, but its adequacy as the sole primary null for first-touch outcomes is not established.
- **Proposed sensitivity, not approved:** assess a predeclared calendar-time-stratified schedule benchmark that also preserves actual event counts within fixed calendar blocks, while retaining regime-label order and non-overlap within each block. Compare feasibility, candidate-pool support and sampler diagnostics before outcomes are examined. A small predeclared block-size sensitivity grid may be preferable to selecting one block size after seeing results. This should be treated as a design proposal only; no calendar-stratified schedules or outcomes were generated.
- **ATR-unavailable event handling:** the breakout is a price-defined event. If the frozen Donchian rule and required data continuity are valid, record the signal and consume its direction-specific armed state even when ATR, next-open reference or later outcome eligibility is unavailable; mark measurement as invalid/censored with a specific reason. Do not let measurement failure leave the detector armed, which could duplicate the same unrearmed breakout. By contrast, a missing interval or an adopted shortened-candle boundary breaks detector continuity: reset the relevant state and require fresh contiguous lookback history before another signal. With a 20-bar minimum lookback and 14-bar ATR computed over the same contiguous segment, ATR-unavailable valid signals should normally be rare; this is a defensive rule, not an expected source of many exclusions.
- **Status:** static source/method audit only. No first-touch outcomes, candidate schedules, p-values, bootstrap intervals, scripts, workflows, market data or Pine code were run or changed. The first-touch protocol, shortened-candle treatment and any calendar-stratified null remain unapproved.


### First-touch calendar-time matching audit (2026-12-27)

- Repository review found an approved precedent for a separate shared-capital portfolio experiment: `research-protocols/joint-cross-market-block-random-benchmark-v1.md` (approved 2026-12-22). It uses fixed 28-day UTC blocks aligned to Unix epoch boundaries, preserves exact actual event counts per market/configuration/block and the chronological regime-label sequence within each block, then randomizes timestamps among eligible same-block/same-regime candles. It requires non-overlap, full horizon/gap eligibility, candidate/schedule feasibility and diversity diagnostics; infeasible constraints are not relaxed.
- This is a useful design precedent, **not automatic approval** to apply that null to the new first-touch study. The portfolio protocol evaluated shared-capital returns, not first-touch path outcomes.
- Proposed first-touch adaptation: assign each accepted actual event a composite stratum key `(28-day UTC block ID, regime label)`; require each random schedule to reproduce the exact chronological sequence of composite keys. This preserves event count and regime order within each block. Use one global non-overlap constraint per market × lookback × direction × horizon, including across block boundaries. Keep each candidate's own timestamp ATR and next-open reference for its first-touch distances. Candidate windows must meet identical lookback, data continuity, split containment and shortened-candle rules.
- A candidate event may occur near a block end and its outcome horizon may extend into the next block, provided the full horizon remains within the same assigned split and has valid continuous candles. Block membership is determined by signal timestamp; the horizon is not artificially truncated at a block boundary. This avoids treating block boundaries as market-data gaps.
- Feasibility is a key risk: a 28-day block is 7 times the 24-bar horizon (4 days), but only 3.5 times the 48-bar horizon (8 days). The longer-horizon case is therefore tighter relative to block length. Sparse event strata, long horizons and non-overlap may leave few or no feasible schedules. Report per-block/per-regime actual counts, candidate counts, feasible schedule log-count, unique schedules, duplicate rate, exact-actual schedule frequency and timestamp displacement. Do not merge blocks, change block length or drop a regime to make a schedule feasible after observing outcomes.
- Trade-off: block matching controls broad calendar epoch and regime composition more tightly than global regime-sequence matching, but it leaves less timestamp freedom and can make the random distribution narrow or infeasible. It still does not preserve within-stratum regime intensity, local path dependence, cross-market synchrony, or guarantee exchangeability of deterministic breakout events.
- Interpretation remains descriptive unless conditional exchangeability is separately justified. A block-conditioned random-timing benchmark can test robustness to moving events within predeclared calendar/regime strata; it is not automatically a formal randomization test or a causal estimate.
- Static audit only. No candidate schedule was generated, no feasibility counts or outcomes calculated, and no code/data/workflow/Pine was changed. The 28-day adaptation, first-touch event protocol and shortened-candle policy remain unapproved.


### First-touch calendar-block scale and sensitivity audit (2026-12-27)

- Corrected the horizon-to-block arithmetic for the proposed 28-day UTC calendar strata: 24 four-hour entry bars = 4 days, so 28 days is 7 × that horizon; 48 bars = 8 days, so 28 days is 3.5 × that horizon. The 48-bar design is the tighter case relative to block length. An earlier note saying 4/8 times had the ratios wrong; this correction supersedes it.
- The 28-day blocks are inherited from a separate approved shared-capital portfolio experiment. They are not optimized or validated for first-touch outcomes. The approval does not transfer.
- A predeclared sensitivity grid such as 14/28/56 UTC days could reveal whether the random benchmark is highly dependent on calendar granularity. Ratios would be 3.5/7/14 blocks per 24-bar horizon and 1.75/3.5/7 per 48-bar horizon. This grid is only a proposal; it must not be selected or narrowed after seeing first-touch outcomes.
- The comparison must be treated as a set of descriptive robustness benchmarks, not a search for the most favourable null. Report feasibility and schedule diversity separately at each block size; do not average incompatible null distributions or select the block length producing the strongest apparent edge.
- Keep the non-overlap constraint global across adjacent calendar blocks. Block boundaries define event-time strata, not market-data gaps. An event's outcome horizon may cross a calendar-block boundary if it remains fully inside its chronological split and valid continuous data segment. Candidate timestamps and actual timestamps must use identical ATR/reference/full-horizon eligibility.
- Even with exact block counts and regime order, within-block candidate times are not exchangeable with deterministic breakout times by construction. Calendar stratification reduces epoch mismatch but does not condition on all price-path state or establish a formal randomization mechanism. Unless a separate conditional-exchangeability argument is justified, report empirical benchmark percentiles/tail frequencies descriptively, not as confirmatory p-values.
- Static arithmetic/source-design audit only. No candidate schedules, feasibility counts, target outcomes, bootstrap intervals, p-values, scripts, workflows, market data or Pine code were generated or changed. First-touch event protocol and shortened-candle policy remain unapproved.


### First-touch matched-schedule feasibility invariant (2026-12-27)

- Static comparison of the existing regime-matched source confirms that the actual schedule is selected from timestamps satisfying the same basic candidate-pool gates: split bounds, valid lookback history, regime availability, complete continuous outcome horizon, and non-overlap. The random candidate pool is built from those eligible timestamps and does not exclude actual signal timestamps.
- For a future first-touch calendar/regime-matched design, preserve this invariant: after applying the exact same ATR/reference, data-duration, continuity, split-containment and horizon gates to actual and random timestamps, the accepted actual schedule must itself be a member of the candidate schedule space. It has the exact actual count, its own chronological `(block ID, regime label)` sequence, and already satisfies non-overlap.
- Therefore, a correctly aligned sampler should have at least one feasible schedule: the actual schedule. A zero-feasible-schedule result is a diagnostic failure indicating inconsistent eligibility, block assignment, label sequence, or spacing logic; it is not an ordinary outcome to explain away by relaxing constraints.
- The meaningful concern is schedule support and diversity beyond the actual schedule. If the feasible schedule count is one, or Monte Carlo draws overwhelmingly reproduce a tiny set of schedules, the benchmark has no useful randomization resolution and must be reported inconclusive. Report log-count/support, unique schedules, duplicate rate, exact-actual frequency and timestamp displacement.
- This invariant depends on not excluding actual breakout timestamps from the candidate pool. If a design deliberately excludes them, it changes the null and must be specified and justified before any outcome calculation; it is not the current source precedent.
- Static source/logic audit only. No candidate schedules, feasibility counts, target outcomes, p-values, scripts, workflows, market data or Pine code were generated or changed. First-touch protocol remains unapproved.


### Regime-matching timing audit — signal-candle contamination (2026-12-27)

Static source review found an additional limitation in the existing regime-matched benchmark. The Donchian event is timestamped at candle i when its completed close breaks the prior n-bar high/low. However, calculateRegimes(rows) also calculates the regime at index i using that same candle's high, low and close: current true range, directional movement, Wilder ATR/DI/ADX, and current relative ATR are incorporated before actualStarts() and candidatesFor() read regimes[i].

This is causal but not strictly pre-signal. It uses no future information, yet the breakout candle itself can change its ADX/DI/volatility bucket. Matching actual and random timestamps on a feature partly affected by the event can condition on a consequence or component of the event, potentially attenuating or distorting the incremental value attributed to the breakout trigger. The same issue applies to any proposed finer matching of signal-candle ADX, relative ATR, DI strength or breakout-candle range.

**Proposed correction for a future first-touch / incremental-trigger benchmark (not approved or implemented):** classify each candidate timestamp i using the last fully completed candle strictly before the candidate signal candle, i.e. regime state at i-1. Apply this identical lag to actual and random candidate timestamps. Keep the existing event definition and all candidate eligibility gates otherwise unchanged. If a different research question intentionally asks for performance conditional on the completed breakout candle's observed characteristics, label that as a separate post-event-conditional benchmark rather than pre-signal regime control.

Implications for additional matching covariates:
- Pre-signal ADX level/strength and pre-signal relative ATR are plausible context controls, but should first be examined as continuous diagnostics; they are not automatically required matching dimensions.
- Pre-signal directional trend state (e.g. DI relationship at i-1) may be considered as a small number of predeclared strata, but it is correlated with ADX/trend labels and can sharply reduce schedule support.
- Breakout-candle return, range, true range, current DI/ADX/ATR and any feature computed using candle i are post-event or event-affected for this question; do not add them as pre-signal matching controls.
- Recent returns or price displacement ending at i-1 are temporally pre-signal, but may be very close proxies for the Donchian setup. They risk overmatching away the structural condition being tested; keep them diagnostic unless a separate estimand and rationale are specified.

This is a static audit only. No schedule generation, outcome calculation, script/workflow/data/Pine change, or protocol approval occurred. The current regime-matched results must not be retroactively described as strictly pre-signal regime-conditioned evidence.


### Scope extension — shared-capital block/regime benchmark (2026-12-27)

The same event-candle timing issue also applies to the approved joint cross-market 28-day block/regime benchmark. Static review of scripts/run-shared-capital-portfolio-research.mjs confirms calculateRegimes() updates TR, directional movement, Wilder ATR/DI/ADX and the relative-ATR bucket using candle i; actual trade targets attach x.regimes[t.signalIndex], and randomModel() labels candidate timestamp i with labels[i]. Thus its calendar-block constraint remains intact, but its regime component is event-candle-conditioned rather than strictly pre-signal. The historical portfolio benchmark remains a valid description of the exact design that was run, including its 28-day block matching, but it must not be characterized as conditioning solely on pre-entry market regime. A future comparison intended to isolate incremental signal timing should use the same strictly lagged regime convention at i-1 for both actual and randomized timestamps, subject to a separately reviewed protocol and explicit approval before rerunning. No existing portfolio result is recalculated or invalidated as a record of its original design; the interpretation is narrowed.


### First-touch ATR timing and event-source audit (2026-12-27)

- **Repository/source boundary:** the recursive repository tree on main and on the documentation branch contains no dedicated first-touch/ATR-target script, target event ledger or first-touch result artifact. The first-touch protocol remains a proposal; no first-touch experiment has been run from a reproducible repository implementation in this branch.
- **Baseline event gate:** static comparison of the source-verifiable baseline detector and the regime-matched candidate builder confirms aligned core timestamp eligibility for the proposed fixed-horizon schedule: signal timestamp in split; required Donchian lookback contiguous; entry at i+1 open; full horizon through i+H within split; continuous 4H timestamps; positive parsed OHLC prices; and per-configuration non-overlap accepting the next signal at i+H or later. Actual signal events are not removed from the random candidate pool. The actual schedule should therefore be feasible under a correctly matched candidate builder; zero feasible schedules would indicate a mismatch.
- **Regime timing remains separate:** existing regime-matched code uses the regime label at i, whose Wilder TR/DI/ATR/ADX calculations include the signal/candidate candle's high/low. For a pre-signal-conditioned benchmark, use the label at i-1 for both actual and random candidates. This avoids matching on a state affected by the breakout candle. The existing historical outputs remain records of their original event-candle-conditioned design.
- **ATR implementation source check:** scripts/run-trailing-exit-research.mjs defines Wilder ATR(14) by skipping the first row after a segment start/gap, seeding from the next 14 true-range observations, then applying (previousATR*13 + currentTR)/14. State resets on a missing 4H interval. With the minimum Donchian lookback of 20 on the same continuous segment, ATR should already be initialized by the earliest eligible signal after a gap. This is a source-grounded candidate formula, not an approved first-touch rule.
- **ATR timing estimand:** the current proposed first-touch protocol freezes ATR at signal candle i and anchors price levels to next-open entry at i+1. ATR[i] is observable at signal close and is operationally plausible, but its range component includes the breakout/candidate candle; it therefore lets the event candle influence the scale of the barrier being tested. A pre-signal scale ATR[i-1] would better isolate incremental breakout information. These answer different questions and must not be blended.
- **Recommendation, proposal only:** use ATR[i-1] as the primary scale for a study asking whether the breakout adds predictive information beyond prior context; if useful, evaluate ATR[i] as a separately labelled operational-projection sensitivity. Predeclare one primary definition before outcomes, report both only if the secondary sensitivity is explicitly included in the multiplicity/reporting plan, and do not select the preferred version after observing results. The same ATR timing must be used for actual and random candidates within each comparison.
- **No changes to experiment code/data/workflows/Pine; no event ledger, candidate schedules or target outcomes generated.** This is a static audit and methodology recommendation only. First-touch protocol, regime-lag correction, ATR timing and shortened-candle policy remain unapproved.


## 2026-12-27 — First-touch bootstrap precedent audit (read-only)

- Re-read `scripts/run-evidence-ablation.mjs` and `research-protocols/evidence-ablation-v1.md` to assess whether the existing 48-bar moving-block bootstrap can support the proposed first-touch statistic. It cannot be transferred as-is.
- **Different estimand:** the ablation bootstrap resamples trade-return observations by 48-row blocks and calculates a difference between two trade-weighted means. The proposed first-touch primary statistic is a ratio, θ = Σy_t / Σn_t, from paired calendar-time contributions. Its bootstrap must resample each paired (y_t, n_t) contribution together and recompute the ratio in every replicate. The ablation interval is not a precedent for a first-touch ratio interval.
- **Sparse-sample replicate selection:** the ablation implementation discards a replicate whenever either resampled trade list is empty. In a sparse first-touch series, conditioning inference on replicates that happen to contain events can distort uncertainty. A first-touch bootstrap must retain valid zero-event periods as (0,0); it must not discard a replicate merely because a resampled block contains no event. If a replicate has a zero total denominator, that is a defined degeneracy to report/handle under a predeclared rule, not silently remove.
- **Calendar continuity:** the ablation bootstrap defines 48-bar blocks by row offsets from the split's first row. It does not build explicit contiguous timestamp segments for bootstrap sampling. Existing trade eligibility excludes individual event windows crossing missing intervals, but that does not make the bootstrap's resampled blocks gap-aware. A first-touch calendar bootstrap must not join observations across missing/invalid intervals or split boundaries.
- **Event sparsity and zero blocks:** the first-touch contribution series must retain every valid calendar slot, including long stretches with no eligible event. Diagnostics should show event counts, nonzero blocks, zero-event blocks, valid segment lengths, and how many effective blocks contribute at each candidate block length. An event-only list is insufficient because it removes the temporal spacing and zero-event structure needed by a calendar-time bootstrap.
- **Block length:** neither the ablation's 48 bars (8 days, split-row anchored) nor the portfolio randomization's 28 UTC days provides a justified first-touch block length. These methods estimate different quantities and preserve different dependence structures. A first-touch block-length grid and selection/sensitivity rule must be justified and frozen before examining first-touch outcomes; report dependence diagnostics for both event-count series n_t and the influence series y_t - θ n_t. A data-driven selector may be a diagnostic, but should not be treated as automatic authority for a sparse ratio statistic.
- **No first-touch bootstrap has been implemented or run.** No first-touch event ledger, paired contribution series, block-length grid, or bootstrap result was found in the repository tree reviewed for this project. This remains protocol design, not a completed experiment.
- **Status:** static source/protocol audit only. No scripts, workflows, market data, experiment outputs, or Pine code were changed. No bootstrap method or block length is approved by this note.


### Literature qualification — automatic block-length selectors

- Read Politis & White (2004), *Automatic Block-Length Selection for the Dependent Bootstrap* (Econometric Reviews 23(1), pp. 53–70; https://public.econ.duke.edu/~ap172/Politis_White_2004.pdf). Their framework treats a strictly stationary weakly dependent real-valued time series and develops block-length selection for dependent-bootstrap variance/distribution approximation, with assumptions on moments and mixing.
- This is useful methodological background, but it does **not** by itself validate applying the selector to a sparse first-touch ratio series with structural zero-event periods, invalid/missing-time segment breaks, and a denominator that can be zero in bootstrap replicates. Any use would require checking whether the selector's assumptions and target quantity match the proposed paired-ratio estimator; otherwise use it only as a diagnostic alongside a predeclared sensitivity grid.
- This reinforces the existing decision: do not automatically import Politis–White or the ablation's 48-bar length as the first-touch block length.


## 2026-12-27 — Sparse-event block bootstrap and discontinuity audit (read-only)

- **Dependence diagnostics under sparse events:** retain the complete valid calendar-time contribution series, including zero-event slots. Examine the event-count series n_t and paired-ratio influence series z_t = y_t - theta_hat*n_t together. Report total eligible events, event rate, inter-event gap distribution, event-cluster sizes, nonzero-block occupancy, zero-event block share, and the number of distinct event-bearing blocks at every candidate block length. These are descriptive support diagnostics, not a formula for selecting a block length.
- **Autocorrelation limitation:** sample ACFs for n_t and z_t can be reported as diagnostics, but when nonzero observations are rare they are dominated by zeros and have few event pairs at most lags. Wide/unstable estimates, undefined ACFs (zero variance), and sensitivity to one or two clusters should be treated as evidence that dependence is not estimable with useful precision—not as evidence of independence. Do not select a block length from a noisy first ACF cutoff.
- **Effective support:** the number of nominal calendar blocks is not the number of informative blocks. A candidate length with only a handful of event-bearing blocks, or where nearly all events fall into one/few blocks, cannot support a stable empirical dependence estimate. In that case bootstrap intervals may be mechanically computable but should be labelled unreliable/inconclusive; do not shrink blocks merely to manufacture more apparent replication.
- **MBB vs stationary bootstrap:** ordinary moving-block bootstrap samples fixed-length contiguous blocks without wrapping the end of the observed series to its beginning. It avoids artificial end-to-start adjacency but has edge under-sampling. The canonical stationary bootstrap uses geometrically distributed block lengths and circular continuation/wrap-around, under a stationary weak-dependence framework. Its random block lengths do not solve nonstationarity or data discontinuities.
- **Discontinuity handling:** neither method may join blocks across missing/invalid 4H intervals, excluded shortened candles, or train/validation/recent split boundaries. A segment-aware MBB can draw only blocks wholly contained within one valid contiguous segment, without circular wrap. A segment-restarted geometric-block variant can likewise truncate a block at its segment end and restart from a valid segment; this is a modified segmented procedure, not the unmodified canonical stationary bootstrap, and its edge/segment weighting must be specified. Do not wrap the final timestamp of a segment to its first timestamp.
- **Nonstationarity:** market regimes and volatility epochs can change within an otherwise continuous segment. Segmenting only at data gaps prevents false temporal joins but does not establish stationarity within segments. If material drift/regime change is present, a global stationary bootstrap may still be inappropriate; report this as a limitation rather than treating segmentation as a cure.
- **Current methodological conclusion:** use calendar-time, segment-aware resampling as the design family under consideration; do not yet choose MBB versus a segmented geometric-block variant, numerical block lengths, segment weighting, or zero-denominator replicate rule. These require a predeclared protocol and explicit user approval before implementation/calculation. If event-bearing block support and dependence diagnostics are too sparse, report bootstrap uncertainty as insufficiently identified rather than forcing a recommendation.
- **Literature basis:** Politis & Romano (1994) define the stationary bootstrap for weakly dependent stationary observations and use geometrically distributed block lengths with circular continuation. This supports the distinction above; it does not justify circularly joining this project's separate data segments or nonstationary epochs. The arch time-series bootstrap documentation also distinguishes moving blocks (no wrap, edge under-sampling) from circular and stationary bootstrap implementations.
- **Status:** literature/source review only. No first-touch data, ACF, event clusters, block occupancy, bootstrap replicates, scripts, workflows or Pine code were generated or changed. No method or block length approved.


## 2026-12-27 — First-touch ratio inference and zero-denominator audit (read-only)

- **Ratio-specific issue:** the primary estimand is theta = E[y_t]/E[n_t], estimated by sum(y_t)/sum(n_t) over valid calendar slots. The paired numerator/denominator structure must be retained. A conventional standard-error interval applied directly to the ratio is not automatically reliable; ratio inference can become unbounded when the denominator is not estimated clearly away from zero (Fieller-type behaviour). NIST's ratio-of-means reference explicitly identifies the denominator-near-zero case and the possibility of unbounded Fieller intervals.
- **Zero-denominator bootstrap replicates:** if a resampled calendar series has sum(n_t)=0, its replicate ratio is undefined. Silently dropping these replicates conditions the bootstrap distribution on observing at least one event and can understate uncertainty. Replacing the denominator with an arbitrary epsilon or assigning an arbitrary ratio is not acceptable.
- **Important distinction:** zero-denominator replicates are not merely a numerical nuisance. They indicate that, under the chosen resampling design, some pseudo-samples contain no information about the per-event estimand. Their frequency is itself a support diagnostic and should be reported, alongside the event-bearing block count and event-cluster concentration.
- **Potential alternative for review, not approved:** formulate inference by test inversion on the estimating equation sum_t(y_t - theta*n_t)=0. For each hypothesized theta_0, resample the paired calendar series and evaluate a properly studentized centered sum, then invert the tests to obtain a confidence set. This avoids calculating a ratio in every replicate. However, all-zero-event replicates produce a degenerate zero contribution and do not magically supply information; their handling and the validity of the studentization under sparse, clustered events require a dedicated derivation and simulation/calibration plan. This is a research candidate, not a selected method.
- **Fieller qualification:** classical Fieller intervals address ratios of paired means under a bivariate-normal approximation; time dependence and calendar-block resampling change the covariance estimation problem. Do not directly transplant an iid Fieller formula. Its key warning remains relevant: when denominator uncertainty includes zero, a finite bounded ratio interval may be unjustified.
- **Bootstrap family remains unresolved:** no selection between direct ratio bootstrap with explicit degeneracy reporting, estimating-equation test inversion, or another robust ratio method. No arbitrary replicate deletion, denominator floor, event-only resampling, or finite interval forced by convenience.
- **Sources:** NIST Dataplot, Ratio of Means Confidence Interval (paired samples; Fieller interval becomes unbounded when denominator is insufficiently separated from zero), https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/ratimean.htm; Politis & Romano (1994), The Stationary Bootstrap, https://doi.org/10.1080/01621459.1994.10476870.
- **Status:** literature/methodology audit only. No event contributions, bootstrap replicates, confidence intervals, code, workflows, data or Pine code generated or changed. No inferential method approved.


## 2026-12-27 — Test-inversion research: sparse-event calibration limits

- Read-only literature review examined whether inverting tests of the estimating equation \(\sum_t(y_t-\theta_0 n_t)=0\) could avoid the zero-denominator problem of direct ratio bootstrap intervals.
- **Key distinction:** test inversion avoids calculating \(\sum y_t^*/\sum n_t^*\) in each resample, but it does not create information in an all-zero-event resample. If every resampled \(n_t^*=0\), then the paired score contributions \(y_t^*-\theta_0 n_t^*\) are also all zero. A studentized statistic may be undefined because its estimated variance is zero; assigning a statistic, deleting the replicate, or conditioning on nonzero resamples would require a separately justified calibration rule.
- A dependent-data studentized test would need a long-run variance estimate for the influence/score series \(z_t(\theta_0)=y_t-\theta_0 n_t\), respecting valid calendar segments. Sparse nonzero support can make both the score variance and its block estimate unstable. Test inversion is therefore a framework, not a demonstrated solution.
- Hounyo (2023; first published online 2021) establishes a wild bootstrap for dependent heterogeneous data under near-epoch-dependence conditions for smooth functions of sample means. That general result does not by itself cover this sparse ratio problem: the ratio's smooth-function approximation requires the denominator to be sufficiently separated from zero, and the project's zero-event resamples explicitly challenge that condition. Source: https://doi.org/10.1017/S0266466621000487.
- Xue et al. (2017), studying correlated rare longitudinal events, report that conventional bootstrap confidence intervals can be unreliable under rare-event discreteness. Their paper proposes a subject-level permutation test for its own study design; that permutation scheme is not transferable to this market time series. Use the paper as a warning about rare-event bootstrap failure, not as an adopted method. Source: https://doi.org/10.1177/0962280215581112.
- MacKinnon, Nielsen & Webb (2021), in their cluster-robust inference guide, emphasize that finite-sample inference can be unreliable when effective independent-cluster support is weak or a few clusters are highly influential. This supports reporting event-bearing block/cluster concentration, but their cluster methods are not a ready-made calendar-time ratio procedure. Source: https://www.econstor.eu/bitstream/10419/247198/1/qed-wp-1456.pdf.
- **Current assessment:** no evidence yet establishes valid finite-sample coverage for test inversion under this project's combination of rare events, serial clustering, calendar gaps, shortened-candle exclusions and split boundaries. All-zero resamples are a substantive support/calibration problem, not merely a numerical nuisance.
- Event-level conditional share among unambiguous directional first touches remains a different secondary estimand, not a repair for the primary unconditional per-signal estimand. It removes no-touch/ambiguous signals from its denominator and must not replace the primary measure without explicit approval; dependence among events still requires treatment.
- Required before any adoption: a written null/studentization derivation; explicit treatment of zero-score/zero-variance resamples without silent deletion or arbitrary values; a segmented dependence-preserving resampling or justified model; simulation-based coverage/type-I-error calibration across plausible event rates, cluster sizes, gaps and nonstationarity; and a predeclared support threshold that can return “inconclusive”.
- **No method selected or approved.** No simulations, confidence intervals, event contributions, bootstrap replicates, code, workflows, data or Pine changes were run or created. This was literature/source review only.


## 2026-12-27 — Model-based first-touch uncertainty: candidate family audit

- Reviewed rare-event hierarchical binomial/multinomial and clustered categorical-data literature as a possible alternative to direct ratio bootstrap or estimating-equation inversion.
- **Candidate representation:** retain the four mutually exclusive first-touch outcomes per valid signal (favourable first, adverse first, same-candle ambiguous, completed-horizon no-touch). The primary estimand remains the per-signal contrast \(\theta=P(F)-P(A)\); ambiguous and no-touch remain in the denominator and contribute zero to the numerator. This is equivalent to the existing \(\sum y_t/\sum n_t\) target, not a replacement estimand.
- **Candidate model family, unapproved:** a hierarchical multinomial model or a Dirichlet-multinomial model for outcome counts grouped by predeclared calendar segments/blocks. These can represent categorical outcomes and extra-multinomial variation; beta-binomial models are a simpler two-category analogue but would discard the explicit ambiguous/no-touch breakdown unless categories are collapsed (not recommended for primary diagnostics).
- The Dirichlet-multinomial and related overdispersed multinomial models explicitly allow within-cluster positive association/overdispersion beyond independent multinomial trials. They do not automatically model serial dependence between adjacent calendar blocks. A block random effect alone is not proof that the time series dependence has been captured. Sources: Morris, Raim & Sellers (2020), https://doi.org/10.1016/j.jmva.2020.104651; de Feitas et al. (2023), https://doi.org/10.28951/bjb.v40i4.647.
- Rare-event meta-analysis simulations show model performance depends on heterogeneity: a 2025 comparison found beta-binomial and some Bayesian hierarchical models performed comparatively well in several settings, but none performed well under large heterogeneity. These are meta-analysis studies, not direct validation for market event sequences. Source: Yao et al. (2025), https://doi.org/10.1186/s12874-025-02664-5.
- Bayesian partial pooling can stabilize estimates when groups are sparse, but it introduces shrinkage toward a shared population and makes inference prior/model dependent. Stan's repeated-binary-trials case study explicitly notes that with very little data sharp inference is unavailable without informative prior information, and recommends simulation/calibration of pooling behaviour. Source: https://mc-stan.org/learn-stan/case-studies/pool-binary-trials.html.
- **Weighting issue:** the target is per eligible signal, not per calendar block. With unequal block event counts, a simple unweighted average of block-specific probabilities estimates a block-average quantity, not necessarily the required event-weighted per-signal contrast. Any hierarchical model must standardize posterior category probabilities to the observed eligible-signal distribution (or derive the equivalent likelihood-weighted marginal estimand) and explicitly show the weighting.
- **Pooling caution:** do not automatically pool BTC, ETH, BNB, SOL, lookbacks, directions or horizons. Shared hyperparameters can create apparent precision by borrowing across heterogeneous markets/configurations. Start with asset/configuration-specific descriptive estimates; any partial pooling must be separately justified, sensitivity-tested, and must not hide adverse asset-level results.
- **Hawkes/self-exciting point-process models** describe event-arrival intensity that depends on prior event history. They may be relevant to signal-arrival clustering, but they do not directly solve the marked four-category first-touch outcome problem; the signal schedule is also generated by a deterministic breakout rule. Do not treat Hawkes as a primary estimator for \(\theta\). Background: https://bookdown.org/rdpeng/timeseriesbook/conditional-intensity-models.html.
- **Current assessment:** hierarchical multinomial/Dirichlet-multinomial is a candidate model family for investigation, not an approved method. It trades resampling degeneracy for likelihood, exchangeability, dependence, heterogeneity and prior assumptions. Posterior intervals are conditional on those assumptions and do not become robust frequentist coverage merely by being Bayesian.
- Required before adoption: predeclare calendar grouping without outcome-based block selection; derive the event-weighted marginal estimand; model/diagnose serial dependence between groups or justify its absence; assess heterogeneity and prior sensitivity; perform prior- and posterior-predictive checks; and simulate coverage/calibration across rare rates, event clustering, zero-event blocks, gaps, shortened-candle boundaries and market/configuration heterogeneity. Preserve an explicit “insufficient support / model not credible” outcome.
- No model selected or approved. No data, outcomes, simulations, model fits, scripts, workflows or Pine code were run or changed. Literature/source review only.


### Hierarchical model follow-up — independent groups, temporal dependence, and sparse categories

- **Independent support is the limiting quantity, not raw event count.** A large number of signals concentrated in a few adjacent market episodes does not provide a large number of independent calendar groups. The available number of genuinely independent time groups has not yet been counted, and no numerical minimum is declared here. Do not apply a generic “30 groups” rule or any other unsupported cutoff.
- A Dirichlet-multinomial (DM) model gives each group a probability vector drawn from a common Dirichlet distribution, then models that group's category counts as multinomial. This represents extra within-group variation/association, but the standard construction does not itself connect neighbouring groups through time. PyMC's worked example explicitly generates each group's latent probability vector independently; its posterior predictive checks also expose how a plain multinomial can understate between-group variation. Source: https://www.pymc.io/projects/examples/en/stable/mixture_models/dirichlet_mixture_of_multinomials.html.
- Therefore, a DM likelihood across successive calendar blocks is not sufficient evidence that serial dependence has been handled. It may accommodate within-block overdispersion while still treating adjacent blocks as independent. The 28-day block choice used in a separate shared-capital randomization protocol is not automatically suitable for this model.
- Categorical time-series literature provides dynamic multinomial-logit/state-space approaches in which category probabilities evolve over time. These are legitimate model families, but they introduce latent states and dependence parameters requiring substantially more temporal information and calibration. Sources: Cargnoni, Müller & West (1997), https://doi.org/10.1080/01621459.1997.10474015; Moysiadis & Fokianos (2014), https://doi.org/10.1016/j.jmva.2014.07.004.
- **Do not add an autoregressive latent-logit layer by default.** With few independent time groups and sparse outcome categories, persistence and innovation variance can be weakly identified and strongly prior-dependent. A more complex time-series model is not automatically safer than a simpler DM model. It must demonstrate improved calibration and predictive adequacy on chronological held-out periods, not merely better in-sample fit.
- **Market-specific estimates must remain visible.** BTC, ETH, BNB, SOL, direction, lookback and horizon are not presumed exchangeable. Begin with separate descriptive four-category counts and per-signal contrasts. Partial pooling is only a secondary sensitivity analysis after heterogeneity is quantified; it must not conceal an asset/configuration result that differs materially or has insufficient support.
- **Few-group implication:** when only a handful of independent time groups exist, between-group variance and pooling strength are largely informed by priors rather than data. A current Bayesian multilevel tutorial explicitly warns that with two or three groups the group-level scale parameter is essentially prior-determined; this is a caution, not a universal numerical threshold. Source: https://donnie98.quarto.pub/bayesian-statistics-and-inference/chapters/models/hierarchical-and-multilevel-models.html. A review/simulation of few-cluster methods also reports that Bayesian prior choice can affect performance: https://doi.org/10.1080/00273171.2016.1167008.
- **Prior sensitivity must be substantive, not cosmetic.** For any future fit, vary defensible priors on the category base rates, between-group dispersion and any temporal persistence/innovation parameters. Report whether the sign, magnitude and uncertainty of the event-weighted theta change. If the conclusion is driven by the prior, report prior-sensitive/inconclusive rather than a stable edge.
- **Prior predictive checks:** verify that prior draws imply plausible category frequencies, rare-category rates, group-to-group variation and event-weighted theta before looking at observed outcomes. Avoid priors that silently rule out rare categories or impose excessive pooling.
- **Posterior predictive checks:** compare observed and replicated (i) four-category totals, (ii) per-group category counts and zero-category groups, (iii) number and concentration of event-bearing groups, (iv) runs/clustering of favourable/adverse outcomes over chronological time, (v) between-group dispersion, and (vi) asset/configuration heterogeneity. A model that reproduces total category counts but misses temporal clustering is inadequate for uncertainty estimation.
- Preserve zero-event calendar groups as no-information observations; do not convert them into evidence for a particular category. Distinguish a group with eligible signals but no favourable outcomes from a group with no eligible signals at all.
- **Current methodological position:** no model selected. DM is a candidate for overdispersion only if its independent-group assumption is defensible; dynamic multinomial models are candidates only if the temporal support can identify and validate their extra structure. Neither replaces the event-weighted target (\theta=P(F)-P(A)\).
- Required before any model fit: enumerate independent and event-bearing calendar groups per asset/configuration; inspect chronological dependence and group occupancy; predeclare model/prior variants; derive event-weighted marginal theta; and establish prior/posterior predictive and chronological holdout checks. If group support is too weak, retain descriptive estimates and label inferential uncertainty unresolved.
- Read-only literature/source review only. No event counts, ACFs, model fits, prior predictive simulations, posterior predictive simulations, calibration runs, code, workflow, market-data or Pine changes were performed.


### Calendar-group support and block-length qualification

- There is no universal minimum number of independent groups that guarantees reliable inference. Few-cluster guidance depends on cluster balance, leverage/influence and the inferential design; generic 20/30/50 cutoffs from cluster-robust regression should not be transplanted as a first-touch pass/fail rule.
- Report the full group-size distribution, event-bearing group count, zero-eligible-event group count, share of events in the largest groups, and concentration/influence diagnostics. Nominal calendar-block count can materially overstate independent evidence when events are concentrated in a small subset.
- Block length is a bias/variance trade-off: short blocks can break serial dependence; long blocks leave too few distinct blocks and can make resamples overly similar. Automatic block-length selectors are statistic- and assumption-dependent; selectors developed for stationary sample means are diagnostics only here, not a validated choice for the sparse paired first-touch ratio.
- Do not equate the number of fixed calendar bins with the number of independent observations. Adjacent bins may remain dependent, while an episode can straddle an arbitrary UTC boundary. Group definitions and any sensitivity grid must be predeclared without reference to favorable outcomes.
- The approved 28-day UTC blocks in the shared-capital random-schedule protocol serve a separate conditional-randomization design. They are not approved as hierarchical-model groups or first-touch bootstrap blocks.
- This qualification strengthens the existing requirement to count event-bearing groups and assess concentration before model selection. No universal group-count threshold or block length is selected.
- References: Cameron & Miller (2015), https://doi.org/10.3368/jhr.50.2.317; MacKinnon, Nielsen & Webb (2021), https://www.econstor.eu/bitstream/10419/247198/1/qed-wp-1456.pdf; Hall, Horowitz & Jing (1995), https://doi.org/10.1111/j.1467-937X.1995.tb00063.x; Politis & White (2004), https://public.econ.duke.edu/~ap172/Politis_White_2004.pdf.


### Cross-market dependence qualification

- BTC, ETH, BNB and SOL are not automatically independent replications. Shared crypto-market shocks can create contemporaneous dependence across assets, while each asset's event outcomes can also be serially dependent over time.
- Pooling asset-by-period observations as if independent can overstate effective support. In a panel framing, asset dependence over time and common time shocks across assets are distinct dependence dimensions; finance-panel literature discusses two-way clustering for precisely this structure.
- Conventional two-way cluster inference relies on adequate cluster support in both dimensions (in relevant asymptotics, the smaller cluster dimension is limiting). With only four assets, treating the asset dimension as four independent clusters is not a credible default for conventional cluster-robust inference.
- Keep asset-specific four-category counts and theta estimates visible. Do not describe four assets as four independent confirmations or let a pooled estimate conceal heterogeneous/contradictory asset results.
- A shared time effect, factor structure or other joint dependence model is a possible research direction, not an approved solution. It would need enough independent time support, predeclared structure, prior sensitivity and chronological predictive/calibration checks. A simple independent-asset hierarchical model is not sufficient merely because it has asset labels.
- The first-touch estimand remains event-weighted within each declared market/configuration; any pooled estimand would need an explicit target weighting rule and dependence-aware uncertainty method. No pooled target or model is approved.
- References: Thompson (2011), https://doi.org/10.1016/j.jfineco.2010.08.016; Petersen-style finance-panel inference review, https://onlinelibrary.wiley.com/doi/10.1111/1475-679X.12219; Cameron & Miller (2011), https://www.econstor.eu/bitstream/10419/58373/1/635883198.pdf; Menzel (2021), https://doi.org/10.3982/ECTA15383.


### Joint time-vector dependence: candidate, not selected

- A possible way to preserve contemporaneous cross-market dependence without pretending four assets are four independent clusters is to treat each timestamp as a joint vector of all available asset/configuration contributions, then resample contiguous time blocks using the same sampled timestamps for every asset. This retains the observed cross-asset alignment inside each sampled block and can retain serial clustering within blocks.
- This is a **candidate design concept only**, not an approved first-touch interval method. It does not create more independent assets, prove stationarity, solve sparse-event denominator degeneracy, or establish that the chosen block length is adequate. It also cannot preserve dependence beyond the observed historical joint paths.
- Data continuity must be joint and explicit. Never bridge a missing/invalid timestamp, shortened candle, or chronological split boundary. Because BTC has missing 4H slots and all four datasets contain shared shortened-candle timestamps, any common-vector resampling design must define valid joint segments and account for the information lost by restricting to jointly valid periods. Asset-specific estimates must still use each asset's own eligible sample; a joint pooled uncertainty exercise must not silently change the estimand or sample population.
- A key distinction from panel-factor bootstrap literature: resampling time rows/vectors can preserve observed cross-sectional co-movement in some multivariate resampling tasks, but it is **not universally valid**. De Vos & Stauskas (2024) show that a common time-only vector bootstrap can fail for inference on estimated common-correlated-effects factor regressions because it omits factor-estimation uncertainty. That result does not directly invalidate a bootstrap of already-constructed first-touch contribution vectors, but it prevents treating vector resampling as a universal solution.
- ECB Working Paper 3314 (Hipp, November 2026) illustrates resampling entire multivariate residual vectors to retain empirical cross-variable dependence and asymmetric joint behaviour. It is a stress-scenario framework on filtered residuals, not a validated confidence-interval method for this project's sparse first-touch ratio.
- **No joint bootstrap method approved.** Before any implementation, specify the exact target (asset-specific or pooled), common-time eligibility rule, handling of asynchronous/missing rows, segmented block construction, block-length sensitivity, event-window overlap, zero-denominator behaviour, and simulation calibration under cross-asset and serial dependence. Preserve per-asset theta and report pooled results only as a separately defined secondary target.
- References: Karabiyik, Palm & Urbain (2019), https://doi.org/10.1146/annurev-economics-063016-104338; De Vos & Stauskas (2024), https://doi.org/10.1016/j.jeconom.2023.105648; Hipp (2026), ECB Working Paper 3314, https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp3314~d53b357635.en.pdf.


### 5.16 Sparse temporal support and descriptive-only reporting

- Clarke & Tapia-Schythe's applied panel-event-study review (first published 2022) emphasizes that cluster-robust inference depends on the number of independent clusters, that few clusters where events actually occur make inference more difficult, and that cluster-size imbalance also matters. Its roughly 42/50-cluster rules concern particular panel-regression settings; they are **not** a universal threshold for this market first-touch ratio and must not be transplanted as a pass/fail rule.
- The relevant support is not the raw number of eligible signals alone. For each asset/configuration and any predeclared calendar grouping, distinguish: total observed groups; groups containing eligible signals; event-bearing groups; eligible-signal counts by group; and the largest group's share of all eligible signals. A large signal count concentrated in a few market episodes is not equivalent to broad independent temporal support.
- A non-event-bearing group with valid observation time but no eligible signal contributes exposure/context to an arrival-rate description, but it contributes no first-touch category outcome to the per-signal theta. A group with eligible signals and zero favourable outcomes is different and must remain in the outcome denominator.
- If event-bearing temporal support is too sparse or concentrated to justify calibrated uncertainty, the defensible fallback is **descriptive-only**, not a forced model or nominal confidence interval. Report the four outcome counts (favourable-first, adverse-first, same-candle ambiguous, completed-horizon no-touch), total eligible signals, descriptive theta = (favourable-first - adverse-first)/eligible signals, eligible-signal counts by chronological group, event-bearing-group count, largest-group share, and exclusions/censoring by reason. Show asset/configuration results separately and chronological variation; do not imply pooled certainty.
- Label descriptive theta as a historical sample statistic, not a calibrated probability, confidence score, or inferential claim. If support is inadequate, mark the result **inconclusive for predictive edge** while retaining the descriptive counts. Do not omit zero-event groups from exposure summaries, but do not add them to the per-signal outcome denominator.
- Calendar grouping must be selected before inspecting outcomes and is a diagnostic of concentration, not proof that adjacent groups are independent. No universal minimum event-bearing-group count is adopted. No CI/model method is approved by this fallback.
- Literature is adjacent rather than a direct validation for the project's ratio estimand: Clarke & Tapia-Schythe (2022), *Implementing the panel event study*, https://doi.org/10.1177/1536867X211063144, especially its inference discussion on few clusters and few event-bearing clusters. It reinforces caution; it does not supply a first-touch estimator.
- Read-only literature review only. No first-touch counts, grouping, ACFs, models, bootstrap, simulations, market data, scripts, workflows or Pine changes.


### 5.17 Signal declustering and overlapping information windows

- Reviewed Nolde & Zhou (2021), *Extreme Value Analysis for Financial Risk Management*. For stationary serially dependent extreme-value processes, the extremal index and runs/block declustering quantify clustering of threshold exceedances; the run gap is part of the method, and the authors note that distinguishing serial clustering from changes in the underlying distribution remains difficult. This is useful methodological context, but the first-touch signal process is not automatically a stationary high-threshold exceedance process. Do not import an extremal-index estimate or run-length rule as if it proved independence for Donchian signals.
- Ferro & Segers (2003), *Inference for Clusters of Extreme Values*, likewise show that declustering-scheme choice can materially affect estimated cluster characteristics. Their automatic scheme is justified for a specific extreme-value exceedance setting; it is not a plug-in solution for the project's signal-conditioned four-category outcome ratio.
- Preserve all valid signals in the primary per-eligible-signal estimand. Declustering signals into one representative per episode would change the estimand and could discard real forecast opportunities. A runs/episode grouping can be used only as a separately labelled dependence/concentration diagnostic unless a new episode-level estimand is explicitly proposed and approved.
- Keep three concepts separate in the first-touch protocol: (1) signal timestamps; (2) entry-to-horizon outcome candles; and (3) broader market episodes that may create dependence between multiple signals. Non-overlap of outcome windows does not establish independence of their outcomes or remove common regime shocks.
- **Boundary arithmetic requiring explicit protocol wording:** with signal at candle index i, entry at next candle open i+1, and H outcome candles i+1 through i+H inclusive, a subsequent signal at j=i+H has a signal candle that is also the final candle in the prior event's outcome window. The entry-to-horizon outcome candle sets remain disjoint because the next event enters at j+1, but the signal-plus-outcome information windows are not disjoint. Requiring j>=i+H+1 would make those combined windows disjoint, but would also change eligible schedule support and event counts. This is a design distinction, not a discovered bug in an implemented first-touch script: no dedicated first-touch script/results exist. Do not change the proposed rule without user approval and a documented estimand/benchmark impact review.
- Recommended future diagnostics, before any inference choice: preserve raw signals and outcomes; separately tabulate overlapping signal/outcome information windows, outcome-window separation, signal-gap distribution, episode-size concentration under predeclared diagnostic gap definitions, and chronological stability. Any candidate gap grid must be specified before inspecting outcome labels; do not select a gap that maximizes apparent independence or edge. Report sensitivity rather than asserting a unique natural episode boundary.
- The existing trailing-exit simulator is a different experiment: its trade scheduler uses realised exit indices and is not a first-touch event sampler. Do not treat its busy-index logic as validation of the proposed first-touch schedule eligibility.
- References: Nolde & Zhou (2021), https://doi.org/10.1146/annurev-statistics-042720-015705; Ferro & Segers (2003), https://doi.org/10.1111/1467-9868.00401.
- Read-only source/literature audit. No first-touch counts, clustering diagnostics, ATR calculations, bootstrap, simulations, data, scripts, workflows or Pine changes.


### 5.18 Direct dependence diagnostics: event arrivals versus outcome marks

- Reviewed Cebrián & Asín (2021), *Analyzing Dependence between Point Processes in Time Using IndTestPP*. The framework distinguishes event occurrence times, count-in-interval representations, time-varying marginal intensities and dependence remaining after conditioning on those intensities. It also distinguishes common-shock, shifted-event and dependent-mark mechanisms. This supports separating the project's signal-arrival process from the outcomes attached to those signals; it does not supply a ready-made first-touch estimator.
- **Arrival-process diagnostics (not outcome inference):** represent each asset/direction/configuration's signal sequence as a 4H binary event indicator or timestamp process. Report inter-arrival-time distribution and run lengths; counts over multiple predeclared interval widths; variance-to-mean count ratio; and event-indicator autocorrelation at predeclared lags. Use valid contiguous timestamp segments only. These describe whether signals arrive in bursts, are inhibited by the existing detector/re-arm rule, or vary with market activity. Because the Donchian detector has a stateful re-arm rule, observed short-gap inhibition may partly be mechanical and must not be interpreted as absence of market dependence.
- Raw arrival clustering can be caused by changing signal intensity (market regime/volatility) rather than self-excitation. A conditional-intensity comparison may use only pre-signal covariates and must be evaluated chronologically. Residual dependence after intensity adjustment is a separate question; fitting a Hawkes/self-exciting model is not the default and would require adequate event support, model diagnostics and out-of-sample validation. Finance literature demonstrates self-exciting point-process models for multivariate extreme events, but those models target threshold-exceedance processes and do not validate their use for this Donchian signal process.
- **Outcome-mark dependence (the inference-relevant series):** for every eligible signal retain the four-category mark and the paired primary contribution (y_t,n_t), where y_t is +1 for favourable-first, -1 for adverse-first, 0 for same-candle ambiguous/no-touch, and n_t=1 for each valid eligible signal. Construct the calendar-indexed influence series z_t(theta)=y_t-theta*n_t, preserving zero-event timestamps within valid segments. Dependence in signal arrivals alone does not establish dependence in outcome marks; conversely, marks can cluster even if signal arrivals appear dispersed. Inspect both separately.
- For cross-lag mark diagnostics, use the four-category mark indicators and/or the signed y contribution at actual event times, while preserving chronological order. For inference on theta, the relevant dependence object is z_t(theta) (or an equivalent paired-ratio score), not merely the ACF of raw signal timestamps. Since theta is unknown, any diagnostic plug-in theta must be explicitly labelled exploratory; selecting lags, groups or a model based on the most favourable result is prohibited.
- The extremogram is an analogue of an ACF for extremal dependence in a strictly stationary time series, and its financial application requires tail thresholds and large samples. It is not a direct replacement for the signal-arrival/marked-outcome diagnostics here: Donchian events are rule-generated and not automatically stationary tail exceedances. Standard HAC/LRV methods also have small-sample problems under strong persistence; a generic HAC standard error must not be treated as a solution to sparse-event uncertainty.
- **Cross-market dependence:** align timestamp-level event indicators and outcome contributions across BTC, ETH, BNB and SOL to describe simultaneous arrivals and same-period outcome co-movement. Four assets do not provide four independent market clusters. Joint-time dependence diagnostics complement, but do not replace, asset-specific reporting.
- Proposed diagnostic hierarchy, not approved calculation: (1) event-arrival counts/gaps/autocorrelation; (2) four-category outcome-mark concentration and chronological runs; (3) dependence of paired score/influence series; (4) cross-asset synchrony; (5) only if support and diagnostics justify it, candidate conditional-intensity or dependence models. No single metric is an independence certificate.
- References: Cebrián & Asín (2021), https://journal.r-project.org/articles/RJ-2021-049/; Grothe, Korniichuk & Manner (2014), https://doi.org/10.1016/j.jeconom.2014.03.011; Davis, Mikosch & Cribben (2012), https://doi.org/10.1016/j.jeconom.2012.04.003; Müller (2014), https://doi.org/10.1080/07350015.2014.931238.
- Read-only literature/source review only. No event counts, inter-arrival calculations, ACFs, mark diagnostics, model fits, bootstrap, simulations, data, scripts, workflows or Pine changes.


### 5.19 Detector-state conditioning and discrete-time event modelling

- Further review distinguishes continuous-time point-process theory from this project's actual observation design. Signals are emitted on completed 4H candle closes, so each asset/configuration is naturally represented first as a discrete-time event indicator or conditional hazard over candle intervals, not as an exact continuous-time arrival process.
- A discrete-time event model would ask: among candles on which the detector is genuinely armed and eligible, what is the conditional probability of an UP or DOWN signal on this completed candle, given information available before the candle? The risk set must be reconstructed from the detector's actual state machine. Counting every candle as an eligible non-event would bias the denominator if the detector is disarmed, waiting for re-arm, inside a cooldown, or otherwise ineligible.
- The detector's re-arm rule is a mechanical source of serial dependence in observed signal gaps. Therefore report the detector-state/eligibility process separately from market-driven event clustering. Candidate diagnostics should include time spent armed versus disarmed, transitions/re-arm delays, event rate conditional on eligibility, and signal-gap distributions both overall and conditional on the state rules. These are distinct from outcome-mark dependence.
- UP and DOWN signals should be represented as distinct competing event types or a mutually exclusive categorical candle outcome only if the implementation guarantees mutual exclusivity. If simultaneous direction signals are possible, preserve that state explicitly rather than forcing a category. Do not assume detector implementation details without inspecting its source.
- Time-rescaling theorem diagnostics transform event times using an integrated fitted continuous-time conditional intensity. That is not a direct fit/diagnostic for candle-close events on a fixed 4H grid. Applying it would require a justified continuous-time observation model; the default research representation should respect the discrete candle intervals. Point-process theory remains useful conceptually for conditional intensity and event history, but not as an automatic model choice.
- A discrete-time conditional hazard/logistic model is only a candidate descriptive/predictive model, not approved. It would require pre-signal covariates, explicit armed-state risk set, chronological train/validation/recent splits, calibration and residual checks, adequate events, and comparison against simple baseline intensity models. Any model should distinguish time-varying background signal propensity from additional dependence on previous signals; a self-excitation term is not evidence of causal contagion.
- For first-touch outcome inference, do not conflate the signal-generation hazard with the conditional distribution of the four outcome marks. The former uses eligible candle intervals as its risk set; the latter uses valid emitted signals as its per-event denominator. Neither replaces the other.
- Reference: Torkar & Mladenic (2021), *Characterizing financial markets from the event driven perspective*, https://doi.org/10.1007/s41109-021-00417-z; time-rescaling theorem overview in *A common goodness-of-fit framework for neural population models using marked point process time-rescaling*, https://doi.org/10.1007/s10827-018-0698-4. The latter is used for the mathematical diagnostic concept only, not as a financial-market application.
- No detector-state reconstruction, event counts, armed-risk-set calculations, conditional hazard fits, time-rescaling, outcome-mark diagnostics, bootstrap, simulations, data, scripts, workflows or Pine changes were performed. Read-only literature/method review and documentation only.


### 5.20 Read-only audit of the actual Donchian detector state machine

- Audited scripts/run-baseline-spot-breakout-simulator.mjs on main (detectSignals, source blob SHA d7d9950e3087cb84daf185a3caf2465c2425bdae) and scripts/run-trailing-exit-research.mjs (detect, source blob SHA 95f8d9210401cf40d960b0ca89edf075ff978f8b). Also checked scripts/run-random-entry-benchmark.mjs signal generation.
- **Normal re-arm rule:** UP and DOWN have separate Boolean armed states, initially true. For each eligible candle, the Donchian upper/lower boundaries are calculated from the preceding N candles, excluding the current candle. UP re-arms whenever current close is at or below the current upper boundary; otherwise an UP event is emitted only if UP is armed, then UP becomes disarmed. DOWN re-arms whenever current close is at or above the current lower boundary; otherwise a DOWN event is emitted only if DOWN is armed, then DOWN becomes disarmed. This is not a fixed cooldown. It is a stateful return-inside-current-rolling-boundary rule.
- **Direction interaction:** UP and DOWN states are maintained independently. Given valid OHLC and a correctly ordered Donchian channel (upper >= lower), the strict UP condition (close > upper) and strict DOWN condition (close < lower) cannot both hold on the same candle. A candle can, however, re-arm the opposite direction while emitting an event in one direction. Preserve separate directional state in any future risk-set reconstruction.
- **Gap/continuity reset:** when the immediately previous timestamp is not exactly four hours earlier, or the full N-bar signal lookback is not contiguous, the baseline detector resets both states to armed and skips signal evaluation on that candle. The trailing-exit detector similarly resets its single direction's state and skips the candle whenever the full lookback window is not contiguous. This reset is mechanical. After a gap, the detector resets armed and skips the discontinuity candle. Once a complete contiguous lookback is restored, the first eligible close may emit if it crosses that evaluation's current prior-channel boundary. For valid OHLC geometry, this is necessarily a close-to-close cross because the immediately preceding candle is included in the channel. However, the preceding close may not itself have been processed as a detector evaluation after the boundary; the source does not require a separately recorded post-gap in-channel evaluation before that first emission. Treat this initialization state separately from ordinary in-segment re-arming.
- **No fixed cooldown / no realised-exit busy rule in signal detection:** the detector functions themselves do not suppress events based on a fixed number of bars or trade exit. Separate trade-construction functions later impose position-overlap rules (busyUntilSignalIndex / busy) for portfolio/trade simulation. Do not mistake those execution-schedule filters for detector re-arm behaviour or use their event counts as the raw signal process.
- **Split handling:** detection is run across the full chronological row series before events are filtered into train/validation/recent split bounds. Detector state is therefore not reset at split boundaries; pre-split history can determine armed state for a signal inside a later split. This is causally plausible for a continuously operating detector, but it must be retained or explicitly changed in any future replication; do not accidentally reset at splits.
- **Input filtering caveat:** the baseline CSV parser silently skips rows with too few fields or invalid timestamp/OHLCV values, then sorts retained rows. A dropped timestamped candle will normally surface as a timestamp discontinuity and trigger the detector reset, but the parser does not preserve a row-level exclusion ledger. Source audit cannot guarantee every malformed source-row condition is represented in downstream diagnostics. Future data-integrity work must preserve invalid-row boundaries and reasons rather than treating silently dropped rows as ordinary absence.
- **Risk-set implication:** an armed/disarmed event model must reconstruct state candle by candle, separately for UP and DOWN, include only valid detector-eligible candles in its risk set, and explicitly mark warm-up, gap-reset, lookback-rebuild and post-gap reinitialization intervals. A generic all-candle denominator or simple inter-arrival analysis is insufficient. The event process should be stratified/described by detector state and by whether eligibility follows a data gap.
- **Interpretation:** short signal gaps are mechanically inhibited after a same-direction event until a return-inside condition; post-gap resets mechanically restore eligibility. Thus observed gap distribution is partly shaped by state logic at both ends. It is not a clean measure of exogenous market clustering or independence.
- Read-only source audit only. No detector execution, data parsing, event counts, state reconstruction, armed-risk-set calculations, ACFs, models, bootstrap, simulations, data, scripts, workflows or Pine changes were performed.


### 5.21 Raw detector events versus first-touch measurement eligibility

- Read-only cross-check of baseline breakout, trailing-exit and random-entry research scripts confirms that detector events, trade-schedule acceptance and a future first-touch measurement sample are different populations. Existing trade builders apply position-overlap/busy rules; those are portfolio execution filters, not detector-state eligibility and must not be copied into the per-signal first-touch estimand.
- No dedicated first-touch script, event ledger or saved first-touch results exist in the repository tree. Therefore this is a protocol clarification, not a claim that an implemented first-touch pipeline currently behaves this way.
- Preserve a staged event ledger: (1) raw detector event emitted at completed signal candle i; (2) detector-state metadata (direction, lookback, armed state, normal re-arm versus gap-reset/post-gap reinitialization, continuity status); (3) split membership; (4) next-candle entry availability/validity at i+1; (5) selected reference availability (e.g. ATR timing remains unresolved); (6) complete valid outcome window; (7) outcome classification only after all gates pass. Each stage should retain pass/fail and a specific exclusion/censoring reason.
- A signal can be a genuine detector event but fail first-touch measurement eligibility because the next candle is absent/invalid, the full H-candle horizon is incomplete, a timestamp gap or invalid OHLC occurs inside the window, or the outcome window crosses the predeclared chronological split boundary. These failures must not erase the raw signal from the audit ledger.
- Split gate: the signal timestamp must belong to the target split; entry is the next candle open; all H outcome candles must be within the same split and form the required continuous 4H sequence. A signal near the split end is therefore recorded but censored/excluded from that split's outcome denominator, not silently carried into the next split. Existing simulators' 48-bar purge/eligibility conventions are study-specific; do not assume they automatically define the first-touch protocol.
- Data gate: valid positive OHLC and exact 4H continuity are required for the full measurement path. Current parsers silently discard malformed rows, so an absent row cannot always be distinguished from a malformed source row after parsing. A future first-touch implementation must preserve original row/timestamp exclusions and reason codes; invalid rows should create boundaries, not be converted into ordinary zero-event candles or bridged by sorting.
- State transition rule: a completed breakout that meets detector conditions should update/consume the directional armed state even if later outcome measurement fails, otherwise the same sustained outside-channel condition could be repeatedly emitted as a new raw event simply because its previous event lacked a usable outcome window. This is a protocol recommendation already identified in the first-touch design notes, not an implemented or approved code change. A genuine data discontinuity resets state under the existing detector source rules.
- Do not collapse the raw event ledger to the accepted trade schedule. Do not apply realized-exit busy filters or portfolio non-overlap to the primary per-signal first-touch sample. If overlapping event outcome windows are excluded or constrained, that is a separate predeclared schedule rule whose estimand/support impact must be assessed; preserve raw events regardless.
- ATR/reference availability is an additional measurement gate, not a reason to delete the raw event. ATR[i-1] versus ATR[i] remains an unresolved design choice and requires approval before first-touch calculations.
- No event rows were generated or counted, no CSV was parsed, no first-touch code/data/results were created, and no detector, trade schedule, workflow or Pine implementation was changed. Read-only source/protocol audit and documentation only.


### 5.22 First-touch event-window boundary: disjoint outcomes versus disjoint signal-plus-outcome windows

- Re-audited scripts/run-regime-matched-random-benchmark.mjs on main (blob SHA dcf0e37d3367df236977f43b23f0237782b20b38). actualStarts accepts a next event when i >= busy, then sets busy = prior_i + horizon; buildScheduleModel uses lowerBound(candidate_index + horizon). Thus the implemented benchmark's non-overlap convention is exactly j >= i+H, for both actual and randomized schedules.
- With signal at i, entry at next candle open i+1, and H outcome candles i+1 ... i+H inclusive, j=i+H means the next signal candle is the final candle of the prior event's outcome path. The next event's outcome path begins at j+1, so the two entry-to-horizon outcome candle sets are disjoint. But the second signal's predictor/selection candle is included in the first event's measured outcome path.
- Therefore distinguish: (a) disjoint outcome paths (j >= i+H); (b) disjoint combined signal-plus-outcome windows (j >= i+H+1). Neither condition establishes statistical independence; even disjoint windows can share broader market-state dependence.
- Estimand trade-off: retaining j=i+H preserves the established one-outcome-path-at-a-time convention and more signal opportunities, but allows a subsequent event to be selected on the prior event's final outcome candle. Requiring j>=i+H+1 removes this direct boundary reuse but changes eligible event count, schedule support, and the target sample toward events with an extra candle of separation. It is not automatically more valid for the per-signal forecast estimand.
- Benchmark consistency: whichever rule is chosen for a future first-touch study must be applied identically to actual events and random candidate schedules, and feasibility/unique-schedule diagnostics must be recomputed. Do not compare actual schedules under one boundary rule with random schedules under another. Existing regime-matched results retain their original j>=i+H rule and interpretation; do not retroactively relabel them.
- Recommendation, not yet approved: preserve j>=i+H as the primary continuity convention if the research question is per-signal forecast quality with non-overlapping outcome paths; add j>=i+H+1 as a separately predeclared boundary sensitivity if approved. Report event retention and schedule support for both, without selecting whichever gives the stronger edge. Also report how often a later signal lands exactly on a previous outcome window's final candle.
- The candlestick six-bar pattern protocol's 48-bar declustering and minimum spacing are feature-specific and change its event population; they are not evidence that first-touch should use a 48-bar or H+1 rule.
- No first-touch signals, counts, outcome paths, schedule feasibility, randomization or calculations were generated. This was a read-only source/protocol audit; no code, data, workflow or Pine changes.


### 5.23 Full source-path audit: detector-generated actual schedules versus random-timing candidates

- Completed a read-only cross-script audit of main:
  - baseline detector/simulator blob SHA `d7d9950e3087cb84daf185a3caf2465c2425bdae`;
  - regime-matched random benchmark blob SHA `dcf0e37d3367df236977f43b23f0237782b20b38`;
  - trailing-exit research blob SHA `95f8d9210401cf40d960b0ca89edf075ff978f8b`;
  - shared-capital portfolio research blob SHA `483c046df1b57f08d438d985a48806308f0aaf92`;
  - analytical specification blob SHA `582d98e5bb8abfecfb3cd5ce54630157b98be316`.
- Existing actual events are generated by a stateful Donchian detector. Baseline/regime/random-entry detector uses independent UP and DOWN armed states. For UP, close at/below current prior-N-bar upper boundary re-arms; otherwise an armed state emits UP and disarms. For DOWN, close at/above prior-N-bar lower boundary re-arms; otherwise an armed state emits DOWN and disarms. Shared-capital and trailing scripts implement the UP or direction-specific equivalent. This is a rolling-boundary return-inside re-arm, not a fixed cooldown.
- Gap behaviour: if immediate 4H continuity or the complete N-bar lookback fails, the historical source resets detector state to armed and skips the current candle. Once a complete contiguous lookback is rebuilt, the first eligible close can emit only if it crosses the current prior-channel boundary. This is a close-to-close crossing under valid OHLC geometry, although the detector need not have processed a separate post-gap in-channel evaluation beforehand. Treat first-evaluation initialization separately from ordinary re-arming.
- Detector generation is run across the full chronological rows before split-specific actual events are filtered. Thus detector state can carry causally from pre-split history into a later split. Random candidate timestamps are restricted to the split but their lookback can use contiguous pre-split rows, consistent with an indicator already running continuously. Future first-touch protocol must state whether it preserves this existing continuous-state convention.
- Critical distinction: actual schedules are generated from detector events; random schedules in regime-matched/random-entry/trailing/shared-capital benchmarks are generated from all eligible candidate candle timestamps. Random candidates are not required to be actual Donchian signals and do not simulate the detector's armed/disarmed state. This is intentional for a random-timing null asking whether the detector's chosen timestamps outperform alternative eligible timestamps. It is not a null for a randomized detector or a test of the detector's event-generation mechanism. Do not describe the benchmark as preserving detector-state eligibility.
- In regime-matched benchmark, actualStarts and candidatesFor apply matching structural gates: split membership, full N-bar lookback continuity, full signal-plus-H path continuity, and regime availability at i. Actual schedule also filters direction-specific detector events and uses one schedule per direction. The candidate pool includes the actual eligible timestamps. Both actualStarts and DP schedule model use next index j >= i+H; actualStarts sets busy=i+H and DP next-candidate lower bound uses candidate index + H. Thus, under identical gates and labels, the actual accepted schedule itself is a feasible DP schedule. A no-feasible-schedule error indicates implementation/eligibility mismatch, not naturally impossible actual data. Future first-touch ATR/reference eligibility must be identical on actual and random sides or this invariant can fail.
- At j=i+H, outcome candle sets remain disjoint, but the later signal candle is the earlier event's final outcome candle. j>=i+H+1 is the stricter combined information-window disjointness condition, with the estimand/support trade-off already documented in 5.22. Both actual and random schedules must use the same selected rule.
- Regime matching is based on the signal-candle label regimes[i], not a pre-signal regime label. The regime classifier uses completed candle i's OHLC-derived true range/directional movement/ATR/ADX. It is causal at signal close, but post-event-conditioned as a benchmark matching variable. Random and actual candidates are treated symmetrically; interpretation remains conditional on event-candle regime and does not isolate purely pre-signal market context. A pre-signal label at i-1 would be a different estimand and requires separate approval.
- Shared-capital random benchmark additionally matches each asset's exact sequence of 28-day UTC block IDs and regime labels, with the same j>=i+H spacing; its random timestamps are sampled independently across assets, not preserving exact cross-asset intrablock synchrony. The 28-day rule is approved precedent for that shared-capital study only, not automatically a first-touch resampling or matching rule.
- Trailing-exit random candidates have their own eligibility: ATR at signal candle and 48-bar continuous path are required, then schedules use the selected H spacing. Its realised-exit busy logic is a different experiment and is not a first-touch sampler.
- Parser caveat remains: source parsers silently discard malformed rows before sorting. Timestamp discontinuities usually expose missing candles, but invalid source rows and reasons are not retained in a row-level exclusion ledger. A future first-touch pipeline must preserve invalid-row boundaries/reasons and must not bridge them.
- First-touch design implication: keep three populations separate: (1) all raw detector events and state transitions; (2) events passing split/entry/reference/full-outcome measurement gates; (3) accepted non-overlapping schedule if a schedule-level benchmark is used. A failed measurement event must remain in the raw ledger and must not reverse its detector state transition. Portfolio busy filters are not raw detector eligibility.
- Random-timing null must be named accurately. It may compare detector-selected signal times with alternative eligible timestamps under matched count, chronology/regime sequence, outcome continuity and spacing. If a future question instead asks whether detector events beat alternative detector-generated events under the same armed-state process, that requires a separately designed randomization of the detector/event-generation process; current scripts do not do this.
- Static proof of schedule support: because actual accepted events pass the same timestamp, continuity, split and regime gates as candidates, and the candidate list includes every such timestamp, the actual ordered label sequence with j>=i+H is itself a valid DP path. Future added gates (ATR availability, first-touch measurement reference, invalid-row ledger) must be applied identically and audited before assuming this property.
- No market data were loaded, no detector or schedule was executed, no event counts/feasibility counts were calculated, and no first-touch outcomes were measured. Read-only source audit and documentation only; no code, data, workflow or Pine changes.


### 5.24 Regime-matched schedule sampler: diversity diagnostics are not emitted

- Static source review of regime-matched benchmark `scripts/run-regime-matched-random-benchmark.mjs` (main blob SHA `dcf0e37d3367df236977f43b23f0237782b20b38`) confirms the DP recurrence stores log schedule counts in `ways` and the draw step uses the take/skip probability ratio. This is consistent with uniform sampling over feasible schedules matching the target chronological regime-label sequence and minimum spacing, assuming the recurrence and candidate list are correct.
- However, `sampleSchedules` returns only the 5,000 log-gross values. The model's `ways[0][0]` (log feasible-schedule count) is not reported, and the code does not retain schedule identities or calculate unique schedules, duplicate rate, exact-actual schedule frequency, mean absolute timestamp displacement, or per-stratum candidate support.
- Consequently, the existing regime-matched benchmark's 5,000 replications do not by themselves establish adequate randomization diversity. A narrow support or high duplication rate cannot be ruled out from its current output schema. This is a diagnostics/reporting limitation, not evidence that the sampler is biased or that prior historical outputs are invalid.
- Contrast: shared-capital portfolio research reports per-asset candidate count/log feasible schedules and, across 5,000 joint draws, unique/duplicate joint schedules, exact-actual schedule count and mean absolute signal displacement. Those diagnostics are specific to that script and are not evidence that regime-matched benchmark reports them.
- Future first-touch random-schedule protocol should require, before interpreting a tail comparison: per-asset/configuration candidate count; actual schedule count and target label sequence; log feasible schedule count; unique schedule count and duplicate rate; exact-actual schedule frequency; timestamp displacement distribution; infeasibility reason; and per-regime/per-calendar-stratum actual versus candidate support. Report Monte Carlo precision separately from schedule-space diversity. Do not silently relax constraints if support is weak; label the comparison inconclusive.
- These are proposed required diagnostics, not authorization to modify or rerun the existing benchmark. No data, schedules, random draws, event counts, code, workflows or Pine were executed/changed.


### 5.25 Input-row validation boundary for first-touch OHLC paths

- Static parser comparison found different CSV row-width handling across scripts: baseline breakout parser explicitly skips rows with fewer than nine columns; regime-matched/random-entry parsers read the first six fields without an explicit column-count gate; trailing/shared-capital parsers likewise parse required fields directly. All these parsers silently omit rows failing their numeric/positive-value checks and then sort retained rows.
- The inspected event/backtest parsers generally require finite timestamps/OHLCV and positive OHLC, but do not consistently validate OHLC geometry (for example, high >= low, high >= max(open, close), low <= min(open, close)), duplicate open timestamps, or retain original source-row numbers and rejection reasons.
- A malformed row with a valid timestamp that is silently dropped normally creates a later 4H discontinuity and therefore a continuity failure, but the exact bad source row/reason is lost. A positive-valued but internally inconsistent OHLC row may remain in the series and contaminate high/low first-touch classification without creating a timestamp gap.
- The separate read-only candle-verification script uses timestamp-keyed Maps for selected daily archive corrections and special timestamps; this is useful source comparison but does not itself provide a complete row-level invalid-OHLC ledger for every candle consumed by a future first-touch study. No validator was executed in this audit.
- Future first-touch ingestion should preserve raw row number, raw timestamp text, parse status, duplicate status, numeric validity, OHLC geometry validity, volume validity (if volume is used), and exclusion reason. Invalid timestamped rows must create explicit continuity boundaries; do not silently bridge or treat them as ordinary zero-event candles. Duplicate timestamps should be surfaced rather than resolved by sort order/overwrite.
- This is a source-contract requirement for a future implementation, not authorization to build or execute it. No CSV data were loaded or modified; no validator, calculation, script, workflow or Pine code was run/changed.



### 5.26 First-touch eligibility contract: preserve the per-signal population

- **Important estimand correction:** the proposed primary first-touch estimand is per valid eligible detector signal, with every such signal retained in the denominator. The existing regime-matched benchmark is a one-position-at-a-time schedule comparison: `actualStarts()` skips an actual signal when `i < busy`, then sets `busy = i + horizon`; its DP random sampler imposes the same `next index >= previous index + horizon` spacing. Applying that spacing to the primary first-touch event ledger would discard otherwise valid signals and change the estimand to a non-overlapping schedule subset. Therefore, do not use `j >= i + H` as a primary per-signal eligibility gate. It may be used only in a separately labelled schedule-level sensitivity/benchmark whose target population is explicitly the non-overlapping subset.
- With signal at `i`, entry at `i+1`, and H outcome candles `i+1 ... i+H`, allowing every eligible signal means outcome paths may overlap. That does not invalidate the per-signal descriptive estimand, but it creates dependence that must be addressed in uncertainty/benchmark design. The prior boundary distinction still holds for schedule-level work: `j >= i+H` gives disjoint outcome paths but reuses the final prior outcome candle as the later signal candle; `j >= i+H+1` makes combined signal-plus-outcome windows disjoint. Neither spacing rule is a proof of independence.
- **ATR source audit:** the existing trailing-exit script's Wilder ATR(14) is seeded from 14 true-range observations after a continuity reset, then updated recursively as `(13 * previousATR + currentTR) / 14`. It resets on a missing 4H interval, but its parser does not identify shortened candles. The trailing-exit initial reference is `ATR[i]`, so the signal candle's own range contributes. This is precedent for an operational post-close reference in that rejected exit experiment, not an approved first-touch formula.
- **ATR timing proposal, not approved:** use `ATR[i-1]` as the primary first-touch barrier-scale candidate if the research question is the incremental information in the completed signal candle; it is pre-signal and prevents that candle's range from setting its own barrier distance. Evaluate `ATR[i]` only as a separately labelled operational sensitivity if predeclared. Both actual signals and random candidate timestamps must use the same selected timing. `ATR[i]` is known at signal close and operationally usable, but is event-candle-conditioned. The two timings answer different questions; do not mix them or choose after seeing outcomes. ATR remains a measurement reference, not an approved stop formula or live target rule.
- Wilder ATR is recursive: if a shortened candle is to be excluded under the conservative first-touch data policy, merely checking the immediately preceding 14 rows is insufficient. The ATR state must reset at every shortened/invalid interval and warm up again from valid full-duration candles; otherwise earlier partial-candle information persists through the recurrence. The current trailing-exit and regime parsers do not enforce the proposed shortened-candle exclusion. The strict first-touch ingestion contract must align detector continuity, ATR continuity, regime availability and outcome-path validity around those boundaries.
- **Censoring and detector state:** source detector functions update/disarm their direction-specific armed state when the breakout event is emitted, before any later trade-measurement gates. Preserve that ordering. If next-open entry, ATR reference, split-contained horizon, or outcome-path validation fails, retain the raw detector event with its exclusion/censoring reason; do not undo the detector state transition or re-emit the same sustained breakout. Only a genuine data-continuity reset (including any approved shortened/invalid-candle boundary) resets detector state. This preserves the distinction between raw detector events and measurement-eligible outcomes.
- **Actual versus random eligibility:** the existing regime-matched random candidate pool is all structurally eligible timestamps, not only armed Donchian events; it is a random-timing null, not a randomized detector. It currently requires a regime at `i`, contiguous Donchian lookback `i-N ... i`, and continuity from `i-1` through `i+H`, with split containment. Its actual side additionally applies detector direction and the non-overlap scheduler. For a first-touch random-timing comparison, every new measurement gate (ATR reference, shortened-candle policy, OHLC geometry, entry validity, full horizon and split) must be identical on actual and candidate timestamps. Keep the null's interpretation explicit: alternative eligible timing, not a simulated armed-state detector.
- **Critical benchmark incompatibility:** the existing DP schedule model encodes horizon spacing and returns no schedule identities/diversity diagnostics. It cannot be reused unchanged to benchmark the full per-signal sample. A future per-signal null needs a separately specified sampling design that retains the actual event count and any predeclared label/stratum sequence without silently imposing outcome-window non-overlap. Its candidate support, feasible schedule space, unique draws, duplicate rate, exact-actual frequency and displacement must be reported. If a separate non-overlapping schedule benchmark is retained, report its reduced event population and support separately; do not present it as the primary per-signal result.
- **Protocol completeness:** no dedicated first-touch protocol file, implementation, event ledger or saved result exists. The source review now identifies a coherent staged ledger contract (raw event/state transition; split membership; next-open entry; ATR reference; full path/data validation; four-category outcome), but the primary randomization design and uncertainty method remain unresolved. In particular, overlapping per-signal outcome paths require dependence-aware inference; no bootstrap/model method has been approved or calibrated. Thus the measurement ledger is specifiable, but the complete inferential protocol is not yet ready to implement without either changing the per-signal estimand or leaving uncertainty unresolved.
- Source blobs reviewed on `main`: baseline detector `d7d9950e3087cb84daf185a3caf2465c2425bdae`; regime-matched benchmark `dcf0e37d3367df236977f43b23f0237782b20b38`; trailing ATR/detector `95f8d9210401cf40d960b0ca89edf075ff978f8b`. No data, events, ATR arrays, outcomes, schedules, schedule counts, bootstrap, simulations, scripts, workflows or Pine were executed or changed. Read-only source/protocol audit and documentation only.



### 5.27 Per-signal random-timing null: no horizon spacing and candidate contract (read-only, 2026-12-27)

- **Primary population:** retain every raw detector event that passes the predeclared measurement gates, regardless of whether its H-candle outcome window overlaps another event's window. Do not use `j >= i+H` or `j >= i+H+1` as a primary eligibility/sampling constraint. Overlapping outcomes are a dependence/inference issue, not grounds for silently changing the per-signal estimand.
- **Candidate timestamp population:** for a random-timing comparison, construct one timestamp-level candidate pool per asset × lookback × direction × horizon × split. Candidate timestamps are alternative eligible times, not necessarily detector events and not a simulated detector risk set. Apply the same measurement gates to actual and candidate timestamps: split-contained signal and entry/horizon; valid next-open entry; required prior Donchian lookback continuity; full outcome-path continuity; valid positive and geometrically consistent OHLC; approved shortened-candle treatment; selected ATR reference availability; and any predeclared matching-label availability. Preserve actual eligible signal timestamps in the candidate pool. If any actual eligible signal is absent, the schedule-feasibility invariant fails and the discrepancy must be explained rather than relaxed.
- **Detector-state distinction:** actual events still come from the full-history, direction-specific armed/re-arm state machine, including its documented gap reset and post-gap reinitialization behaviour. Random timestamps do not inherit the actual detector's armed state under this alternative-timing null. This tests whether detector-selected timestamps outperform alternative eligible timestamps; it does not test a randomized detector or establish causal exchangeability.
- **No-spacing schedule requirement:** a per-signal random schedule must retain the exact actual eligible-event count and any predeclared chronological label/stratum sequence, but it must not impose horizon spacing. Candidate timestamps must be selected without replacement and in chronological order; their resulting outcome windows may overlap just as actual per-signal windows may. The existing regime-matched DP is incompatible because its recurrence jumps to the first candidate at or after the previous index plus H. A no-spacing sampler would need a separately specified recurrence/sampling design over the next candidate position (conceptually, skip/take from the next timestamp), with exhaustive small-case verification against enumerated feasible schedules before any production use. This is a design candidate, not an approved algorithm or evidence of exchangeability.
- **Matching labels:** the existing regime benchmark uses `regimes[i]`, which includes the completed signal/candidate candle. It is symmetric between actual and random timestamps but event-candle-conditioned. A strictly pre-signal label `regimes[i-1]` would answer a different incremental-information question. The label timing, strata, calendar matching and null interpretation must be frozen before outcome inspection; no lagged-regime change is approved here.
- **Schedule support diagnostics:** report candidate count by predeclared stratum, actual count and target label sequence, exact feasible schedule count (or log count), unique schedules, duplicate rate, exact-actual schedule frequency, timestamp-displacement distribution, and infeasibility reason. Monte Carlo replication count measures simulation precision, not the size or diversity of the feasible schedule space. Low diversity/support means inconclusive; never loosen eligibility or spacing after seeing a result.
- **Inference remains unresolved:** even a correctly sampled no-spacing null does not by itself solve overlapping-outcome dependence, serial dependence, nonstationarity, or conditional exchangeability. The primary descriptive statistic and four outcome categories remain per eligible signal; confidence intervals and the randomization test require separately justified, calibrated procedures. No bootstrap/model method is approved.
- **Protocol status:** the staged measurement ledger is specifiable, but the complete first-touch inferential protocol is not ready for implementation. ATR timing (`ATR[i-1]` primary candidate versus `ATR[i]` operational sensitivity), shortened-candle handling, regime-label timing, randomization validity, and dependence-aware uncertainty remain unapproved. No first-touch script, event ledger, outcome calculation, schedule generation, feasibility count, bootstrap, simulation, data change, workflow change or Pine change was performed in this audit.



### 5.28 ATR[i-1] warm-up versus detector lookback: availability invariant (read-only, 2026-12-27)

- Static arithmetic against the existing Wilder ATR(14) source confirms the seed convention: the first candle after a continuity reset is skipped; the next 14 valid true-range observations seed ATR; later values use the Wilder recurrence. The first ATR value therefore appears after 14 contiguous true-range observations from the segment start.
- The detector requires a contiguous prior-N-bar lookback plus the completed signal candle. For the smallest tested Donchian lookback N=20, the earliest eligible signal occurs only after at least 20 contiguous prior bars have rebuilt. Under one shared continuity policy for ATR, detector and data validity, ATR[i-1] has already seeded before that earliest eligible signal. Larger N values provide still more warm-up.
- **Implication:** under the proposed conservative policy, if every shortened/invalid candle resets both detector continuity and ATR state, and only full valid 4H candles count toward both, an otherwise valid N>=20 detector signal should normally have an available ATR[i-1]. An unavailable ATR[i-1] on such a signal is therefore a diagnostic of inconsistent reset/warm-up boundaries, invalid-row handling, or implementation mismatch—not a reason to silently drop the signal without investigation. Keep the reference-availability gate and reason code as a safeguard, but report any failures separately.
- This does not settle which ATR timing to use. ATR[i-1] remains the proposed pre-signal scale for incremental breakout research; ATR[i] remains a distinct post-close operational scale that includes the signal candle's range. Neither is approved, and any sensitivity must be predeclared and applied symmetrically to actual and random candidate timestamps.
- The invariant depends on the exact seed convention and shared segment boundaries. It must be rechecked if the ATR formula, Donchian warm-up, shortened-candle policy or invalid-row policy changes. This is source arithmetic only; no ATR values or events were calculated.


### Shortened-candle source audit (read-only, 2026-12-27)

- Inspected current main source for run-baseline-spot-breakout-simulator.mjs (blob d7d9950e3087cb84daf185a3caf2465c2425bdae), run-trailing-exit-research.mjs (blob 95f8d9210401cf40d960b0ca89edf075ff978f8b), run-regime-matched-random-benchmark.mjs, and run-random-entry-benchmark.mjs. Confirmed the nine-column source CSV schema includes CloseTime, but all four parsers read only open timestamp, OHLC and volume; they ignore the close-time field entirely.
- Consequently, current scripts do not identify or exclude shortened 4H candles. Their continuity functions check only that adjacent OpenTime values differ by exactly four hours. A shortened row remains on the 4H open-time grid and is treated as an ordinary full candle.
- Donchian detector: the baseline and random-entry detectors include shortened-row highs/lows in rolling prior-N boundaries and use its close for breakout/re-arm decisions. The trailing detector has the same timestamp-only continuity logic. No reset occurs because of shortened CloseTime.
- ATR: trailing-exit Wilder ATR(14) resets only at the first row or an open-time gap. A shortened row contributes one complete true-range observation to its seed or recursive update. The seed therefore counts candles, not verified full-duration intervals.
- Regime labels: regime ATR/DI/ADX state similarly resets only on open-time gaps. A shortened row contributes to true range, directional movement, ADX and relative-ATR history and can affect its own completed-candle label.
- Candidate timestamps: regime-matched and unconditional random candidate gates check timestamp continuity and positive entry/exit prices, not close-time duration. They can include shortened signal/candidate rows and horizons containing shortened rows. Actual and candidate gates are symmetric in this respect, but symmetry does not make the resulting observation a full 4H candle.
- Entry/outcome paths: existing checks from signal/entry through horizon verify open-time spacing only. A shortened entry or outcome candle can be counted as one complete horizon bar; elapsed market-observation duration is therefore not guaranteed to equal H full 4H intervals. The same limitation applies when the shortened row is the signal candle.
- Split handling: split bounds are selected using row OpenTime; there is no CloseTime duration validation at split edges. A shortened row is not independently marked invalid/censored. Existing purge and horizon bounds do not repair this omission.
- This is a source-behaviour finding, not a newly executed data audit or a recalculation of historical results. Previously reproduced CSV audit counts remain separate evidence. Existing result artifacts must retain their original method label; do not retroactively describe them as excluding shortened candles.
- Proposed first-touch policy remains unapproved: parse and retain CloseTime; require exact expected full-candle duration (CloseTime = OpenTime + 4h - 1 ms) for any candle used in strict 4H calculations; treat a shortened row as a continuity boundary for Donchian state and Wilder ATR/regime state; rebuild required lookback and indicator warm-up on subsequent full candles; and mark any entry/outcome path containing a shortened row invalid/censored with an explicit reason. Do not silently delete the row and bridge across it. Apply identical measurement eligibility to actual events and random candidate timestamps. This conservative policy discards partial-interval OHLC information and may reduce sample support; alternative treatment would be a separately defined study, not an implicit exception.
- At a shortened signal candle, do not emit a full-4H breakout event under this proposed policy. Reset detector state at the interval boundary; after fresh contiguous full-candle lookback rebuild, apply the documented post-gap reinitialization rule. At a shortened candle after a valid raw signal, retain the raw event and detector-state transition, but censor its measurement path with the shortened-candle reason. These are proposed protocol rules, not implemented behaviour.
- Source review only. No CSV rows were loaded or counted, no ATR/regime values or signals/outcomes were calculated, and no scripts, data, workflows, or Pine code were changed.


### Extended shortened-candle audit across additional research paths (read-only, 2026-12-27)

- Extended the source review to run-down-reversal-long-research.mjs (blob 93108a720a5fb52fcd7fc5d31d0e1f31477861c1), run-evidence-ablation.mjs (blob 287e2bfbfec991833dd3bd3a34103ab559735644), run-candlestick-six-bar-breakout-test.py (blob 9fd301591a9c356e191f56eeea260548d14bed08), update-sol-up-forward-validation.mjs (blob 99e5c61626f839dc396e659fb8331bd5e4d1e6a3), and analyze-sol-up-contributions.mjs (blob 62453b585071ae7aecf4cfb4fc06527d829a410c).
- The DOWN breakdown/reclaim study, evidence-ablation study, candlestick six-bar study and SOL contribution analysis also use open-time-only continuity and do not apply CloseTime duration validation. The candlestick Python reader uses named CSV columns but retains only OpenTime/OHLCV in its row objects; its continuity segments are based on OpenTime spacing.
- The SOL forward-validation updater is a useful nuance: it parses and preserves CloseTime when reading/writing its CSV, but its contiguous() and signal-generation gates still check only OpenTime spacing. Parsing the field is not equivalent to enforcing full candle duration.
- verify-binance-4h-candles.mjs compares CloseTime as one of eight fields for selected correction dates and special timestamps. That is a selected-source consistency check, not a complete shortened-candle policy: it does not classify every row by expected 4H duration, and its results are not consumed by the research scripts as a filter. The separate validate-binance-market-data.mjs checks public depth-source connectivity and does not validate OHLCV candle duration.
- Therefore the shortened-candle omission is broader than the four initial benchmark/detector scripts. Across the inspected price-research paths, no study-level parser/continuity gate was found that systematically excludes shortened rows or resets state because of CloseTime. This conclusion is limited to the inspected main-branch scripts listed in the README and does not assert that every possible historical artifact or uninspected external tool shares the same behaviour.
- Consequence: any prior study whose inputs or horizons cross shortened rows may be affected in principle, but magnitude and direction are unknown. Do not claim a numerical bias or invalidate every result without a predeclared re-audit. Preserve old outputs as historical results under their original code; any corrected rerun must be separately versioned and compared against the original, with sample retention and result differences reported.
- Source-only review. No CSV rows or result artifacts were loaded, no shortened-row exposure counts or result differences were calculated, and no code/data/workflow/Pine changes were made.


### Historical result-to-source provenance and shortened-candle exposure (read-only, 2026-12-27)

This audit matched recorded GitHub Actions runs to the exact generating commit, then inspected the source file at that commit rather than assuming current main code generated historical outputs.

| Experiment / evidence | Recorded successful run | Exact source checked at run commit | Shortened-candle treatment |
|---|---:|---|---|
| Baseline UP spot breakout + unconditional random benchmark + regime-matched random benchmark | 50848079184 | baseline d7d9950…; random-entry f0350f4…; regime-matched dcf0e37… | CloseTime ignored; open-time continuity only |
| Evidence ablation | 50957165301 | run-evidence-ablation.mjs, 287e2bfb… | CloseTime ignored; open-time continuity only |
| DOWN reversal / reclaim-long | 50957763362 | run-down-reversal-long-research.mjs, 93108a72… | CloseTime ignored; open-time continuity only |
| Shared-capital deterministic portfolio + first-pass random screen | 50959383484 | historical run-shared-capital-portfolio-research.mjs, 1edacfaa… | CloseTime ignored; open-time continuity only |
| Trailing-exit study | 50960172989 | historical run-trailing-exit-research.mjs, 80e7e1de… | CloseTime ignored; open-time continuity only |
| SOL UP contribution analysis | 50853002286 | analyze-sol-up-contributions.mjs, 62453b58… | CloseTime ignored; open-time continuity only |
| Six-bar candlestick context before UP breakout | 52076730765 | run-candlestick-six-bar-breakout-test.py, 9fd30159… | reader retains OpenTime/OHLCV only; open-time continuity only |
| SOL UP prospective forward validation | 52129714932 | update-sol-up-forward-validation.mjs, 99e5c616… | parses/stores CloseTime, but does not validate duration; continuity and signal gates use OpenTime only |

- The historical shared-capital and trailing-exit source blobs differ from their current-main versions. The exact historical versions were inspected and independently confirmed to ignore CloseTime; the conclusion is therefore not based solely on later source.
- The SOL prospective updater is a special case: it fetches only closed Binance klines, retains the exchange CloseTime in its forward CSV, and checks four-hour OpenTime increments. It does not verify CloseTime = OpenTime + 4h - 1 ms; a closed but shortened candle would pass the current checks and could enter signal, detector and 48-bar measurement paths. The prospective stream is therefore not protected by full-duration validation.
- The SOL contribution workflow has a separate artifact (sol-up-contribution-analysis, run 50853002286). The six-bar study has a current-main artifact (run 52076730765). The core historical experiment artifacts are present in GitHub Actions metadata. This audit verified run IDs, commit hashes, artifact names/availability metadata, and exact source files; it did not download or inspect ZIP artifact payloads. Do not imply that artifact contents were reanalysed.
- The 100k unconditional/regime-matched benchmark artifacts are separate sampler-precision audits, not new indicator-performance experiments. Their Monte Carlo precision work does not cure shortened-candle treatment in the underlying market-data eligibility or make the benchmark a full-4H-only study.
- Exposure classification: all listed OHLC-driven result families are potentially exposed, but the mechanism differs: detector/event universe (baseline, DOWN, candlestick, contribution, forward validation), feature/indicator state (ablation, trailing exit, regime labels), trade eligibility and outcome horizon (all), and portfolio path/equity (shared capital). The random benchmarks inherit the same underlying candle representation and candidate eligibility. Exact bias direction and magnitude are unknown.
- Revalidation priority (proposed research ordering, not an approved run plan): (1) locked SOL prospective stream, because each newly appended candle can affect future prospective evidence; (2) structural baseline plus its unconditional/regime-matched random comparators, because downstream studies inherit its signal universe; (3) evidence ablation and trailing-exit, because ATR/feature state is affected; (4) DOWN reversal, shared-capital portfolio, candlestick context and SOL contribution analyses. This is a dependency/impact ordering, not a claim that later items are less scientifically important.
- Preserve original artifacts and notes as historical outputs under their exact generating commits. Any corrected full-duration study must be a separately versioned run, report its source commit, exact data snapshot, retained/excluded observations, event/trade counts, and changes in conclusions. Do not overwrite original outputs or selectively correct only favourable configurations.
- No artifact payloads were downloaded; no CSV rows, counts, indicators, signals, outcomes or performance metrics were recalculated. No scripts, data, workflows or Pine code were changed.


### 100k random-benchmark precision branches: exact source cross-check (read-only, 2026-12-27)

- Regime-matched 100k artifact run 52092233806 used commit e8beb8bc967bac0d41ec4e81d43c1488f87aabdc; exact script blob 4245cbb3aec752a0c29482a20ec809de902d828e. Unconditional 100k artifact run 52092347891 used commit 155e41742a05ed800306f7a0ea903d5350f6edc0; exact script blob dba4a3ebd4475357e2a0f7ba5ca425cce16e1ebb.
- Both exact branch scripts continue to ignore CloseTime and use open-time-only four-hour continuity. The regime-matched script calculates the regime label at signal/candidate index i using that candle's OHLC-derived ATR/DI/ADX state; actual events and random candidates use regimes[i]. This remains event-candle-conditioned, not a strictly pre-signal regime match.
- Both random benchmark scripts retain the existing horizon-spacing/non-overlap schedule rule. The 100k repetition count improves Monte Carlo tail resolution conditional on that schedule design; it does not change the candidate population, cure event-candle-conditioned matching, remove overlap dependence, validate exchangeability, or fix shortened-candle inclusion.
- These artifacts are benchmark precision/source-audit evidence, not new independent tests of predictive edge and not first-touch results. No artifact payload was downloaded or reanalysed.


## 2026-12-27 — Binance 4H close-time semantics and ingestion/parser audit

- **Authoritative timestamp convention:** Binance Spot REST documentation states that kline timestamps are milliseconds by default, that the kline interval timezone defaults to UTC (timeZone=0), and that kline rows expose open time and close time. The documented one-minute response example illustrates an inclusive final millisecond. Binance's Spot WebSocket kline example likewise shows a one-minute candle from 1672515780000 through 1672515839999 and exposes an explicit x flag for whether the kline is closed. For the repository's UTC 4H convention, the expected full-candle close timestamp is therefore OpenTime + 14,400,000 - 1 ms; this matches the exact-duration test used in the earlier CSV audit. Sources: Binance Spot REST API, Kline/Candlestick data; Binance Spot WebSocket Streams, Kline/Candlestick Streams.
- The REST documentation does not explain why the historical CSVs contain shortened intervals or establish whether any are associated with exchange maintenance, listing/delisting boundaries, or archive corrections. Do not assign a cause without row-level source investigation. UTC alignment is confirmed by the API default and repository timestamps; a timezone offset is not a valid explanation for rows whose open times remain on the 4H UTC grid but whose close times are earlier.
- **Historical downloader provenance:** the current repository tree contains the four historical CSVs and scripts/verify-binance-4h-candles.mjs, but no dedicated historical OHLCV downloader/collector. The verification script reads the already-present project CSVs and compares selected rows with Binance daily/monthly archives and REST; it is not the script that created the CSVs. Therefore the original download/import path and its handling of shortened rows cannot currently be established from repository source.
- **Historical research parser behaviour:** the baseline, unconditional-random and regime-matched scripts parse the OpenTime/OHLCV fields and ignore CloseTime. Their row parsers omit rows with invalid required numeric fields rather than preserving a row-level rejection record. The baseline parser also skips rows with fewer than nine CSV cells; random/regime parsers do not have a structured validation/error ledger. After sorting retained rows, continuity is inferred from adjacent OpenTime increments only. A dropped malformed row may consequently appear as a time gap if its timestamp is absent, but the parser does not preserve the original row number/content or an explicit malformed-row reason. No parser validates exact 4H duration or full candle shape before using a row.
- **Prospective SOL collector:** scripts/update-sol-up-forward-validation.mjs fetches Binance REST klines without specifying timeZone, so the documented UTC default applies. It accepts payload entries with at least nine fields, a finite OpenTime, and CloseTime < now; that only establishes that the reported close time is in the past. It does not require CloseTime = OpenTime + 4h - 1 ms, validate OHLC/volume/trade fields before appending, or record a per-row rejection reason. It then enforces continuity using OpenTime differences only. Its saved-file parser silently filters rows with invalid timestamps or non-positive/non-finite OHLC, again without a reason ledger. The checked-in forward CSV sample contains standard full-duration close times, but that does not protect future collection or prove every stored row is valid.
- **Read-only conclusion:** the shortened-candle risk is not limited to historical research consumption. The prospective collector's closed-candle test is weaker than a full-duration test. The current repository does not provide enough provenance to determine whether shortened historical records entered during original downloading or were introduced by a later transformation. No source files, data, workflow, or forward ledger were changed in this audit.
- **Proposed future ingestion/ledger safeguards (not approved or implemented):** validate the complete nine-field schema; retain every source row with source index/raw payload and a deterministic rejection reason; validate timestamp units and UTC 4H grid; require the expected inclusive closeTime for a full-duration candle; validate finite positive OHLC and candle geometry; preserve invalid rows as explicit continuity boundaries rather than dropping and bridging; check duplicate/out-of-order timestamps; and apply identical eligibility rules to historical and prospective inputs. If partial intervals are ever to be retained, define and test a separate policy rather than silently treating them as full 4H bars.
- **Scope note:** the previous direct full-CSV audit found no malformed widths, blank fields, duplicate/out-of-order timestamps, or OHLC-shape violations in the four checked historical snapshots. That dataset-level finding does not remove the parser design weakness: future malformed records would not receive a durable row-level audit trail. The 52,399-row audit counts and shortened-candle counts remain as previously recorded; no new event, indicator, target, or return calculations were run.


### Follow-up provenance check — historical upload and current SOL forward file

- Git path history shows all four historical CSVs first entered the repository together in commit 1fd0fe50bfd081bcac6bf2cc14fcac747ad27c6e (message: “Add files via upload”, 2026-12-21 08:28:45 UTC), then were moved without content changes into market-data/ in commit de4727c098acefd10801ebbb9a85d639d11cc002. This confirms repository upload provenance, not the pre-upload source/download method or whether files were edited before upload.
- Read-only validation of the current SOL forward CSV blob (38 data rows) found all rows have nine columns, parseable open/close timestamps, full 4H inclusive close duration, and valid OHLC geometry. This is a snapshot check only; it does not remove the collector's future-ingestion weakness or certify the underlying API source independently.


## 2026-12-27 — Historical shortened-candle source attribution: exchange interruptions

- **Major source-level match:** all 21 shortened BTCUSDT 4H rows in the audited CSV align with the end of a BTCUSDT 1-second kline data-availability interval listed in the public Binance binance-public-data issue #365. The issue lists the previous available timestamp and next available timestamp for the BTC 1-second series; for every shortened BTC 4H row, the reported previous timestamp matches its recorded CloseTime to the second/millisecond precision shown by the CSV, and the subsequent missing interval begins immediately after it. This includes the 2017-09-06 zero-duration/zero-volume row and the 2018–2021 shortened records. Issue #365 is a community-reported issue in Binance's public-data repository, not an official Binance incident report, so it supports a strong temporal association with gaps in the published BTC 1-second data, not a definitive cause for every gap.
- **Six cross-market shortened timestamps are strongly linked to documented Binance Spot interruptions:** 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. The audited CSVs show these same six open times shortened in BTC, ETH, SOL and BNB. Binance's official notices say spot trading was suspended for temporary maintenance on 2020-12-21 and 2021-02-11, and for scheduled system upgrades on 2021-04-20, 2021-04-25, 2021-08-13 and 2021-09-29. The published start times align with the associated partial-candle boundaries: 02:00 UTC on Apr 20, 04:00 UTC on Apr 25, 02:00 UTC on Aug 13 and 07:00 UTC on Sep 29. For Dec 21 and Feb 11, notices were published after temporary maintenance had already begun; the partial 4H candle's CloseTime is consistent with the final observed trade before the interruption. This is strong corroboration that these six shared shortened records are outage-interrupted intervals, not timezone or CSV-format errors.
- **BTC-only shortened rows:** the remaining 15 BTC shortened timestamps also align with BTC 1-second data gaps in issue #365, but this audit did not find official Binance notices that establish the cause of each older gap. Do not label all of them scheduled maintenance without further evidence.
- **Important interpretation correction:** CloseTime in these historical partial rows records the last observed kline/trade time before the interruption, rather than the nominal end of the 4H bucket. The CSV retains a 4H-grid OpenTime, and the next recorded 4H row can therefore appear exactly four hours later even though trading/data were interrupted within the prior bucket. OpenTime-only continuity falsely treats such adjacent rows as uninterrupted full 4H observations. This explains why simple 4H timestamp spacing is insufficient.
- **Research treatment remains conservative and unapproved:** these are not ordinary full-duration 4H candles. A future approved pipeline should treat a shortened candle as an explicit partial-interval boundary, reset rolling/armed state as specified in the eventual protocol, and censor any entry/outcome path that depends on unobserved portions. Do not synthesize the missing prices or stretch the partial candle to a full interval. Preserve the partial candle's OHLC as source evidence for a separately defined partial-interval analysis if ever needed; do not silently mix it into full-4H studies.
- **Archive caveat:** a separate public Binance issue #475 reports that some monthly Spot kline archives disagree with daily archives and current API/uiKlines for selected symbols/intervals/dates, including 2020-12-21 and 2021-09-29 (its detailed sample concerns 1m/5m/15m/1h, not the repository's 4H rows). It supports the already recorded caution about monthly archive flow discrepancies but does not itself verify our 4H partial candles. Use checksum-verified daily archives and current API as the preferred comparison pair for future exact 4H verification; the existing repo verifier already uses that pattern for selected timestamps.
- Public source references: Binance public-data issue #365 https://github.com/binance/binance-public-data/issues/365 ; issue #368 https://github.com/binance/binance-public-data/issues/368 ; issue #475 https://github.com/binance/binance-public-data/issues/475 ; official notices: 2020-12-21 https://www.binance.com/en/support/announcement/detail/b05b72a7608943b186b981b4cc733e4e ; 2021-02-11 https://www.binance.com/en/support/announcement/detail/7eee583e3d2346d5ac78682ac8ec9a48 ; 2021-04-20 https://www.binance.com/en-PH/support/announcement/detail/69e82a64b2c442b18eb1cf11934b27eb ; 2021-04-25 https://www.binance.com/en/support/announcement/detail/849160fe70214641baa6385619595aa1 ; 2021-08-13 https://www.binance.com/en/support/announcement/detail/92a9a5bc0129427f8e9928c9b7b09836 ; 2021-09-29 https://www.binance.com/en/support/announcement/detail/e2f674fc961d48af9b28edd82896607 .
- No repository source, data, workflow, or Pine code was changed. No market-data calculations or backtests were run.


## 2026-12-27 — Historical shortened-interval propagation through research pipelines

- **Audit scope:** read-only source inspection of current-main versions of baseline simulator (d7d9950), unconditional random benchmark (f0350f4), regime-matched random benchmark (dcf0e37), evidence ablation (287e2bf), DOWN reversal/reclaim (93108a7), trailing-exit research (95f8d92), shared-capital portfolio (483c046), and SOL forward collector (99e5c61). No scripts or datasets executed/changed.
- **Common root cause:** the historical parsers retain OpenTime and OHLCV but discard CloseTime. Their continuity helpers test only adjacent OpenTime increments of exactly 14,400,000 ms. Since shortened exchange-interrupted candles retain their normal 4H-grid OpenTime, these helpers treat the partial candle as a complete 4H bar and do not reset state.
- **Detector and Donchian contamination:** baseline, random, regime-matched, evidence-ablation, DOWN and shared-capital detectors calculate prior-window highs/lows using every retained candle, including shortened partial rows. A shortened row can therefore change Donchian boundaries and/or its own close can generate a breakout/breakdown event. The armed-state reset only occurs when OpenTime spacing fails or the lookback continuity test fails; neither occurs solely because CloseTime is early.
- **ATR and regime contamination:** evidence-ablation ATR/relative-ATR and ADX/DI regime calculations, regime-matched benchmark ADX/DI/ATR labels, trailing-exit ATR(14) and regime labels, and DOWN regime labels reset only on OpenTime gaps. They process shortened OHLC as a full candle's TR/DM input. Partial OHLC can understate/alter full-interval range and directional movement; the sign and magnitude of downstream bias are not established. Partial volume can also enter the ablation's rolling prior-volume mean and volume ratio.
- **Outcome/benchmark contamination:** baseline, unconditional random, regime-matched random, ablation, DOWN reclaim and trailing pipelines use OpenTime-only continuity for signal-to-entry and outcome windows. A shortened row within a nominally contiguous path is accepted as a full 4H observation; its partial high/low/close can influence exit price, MAE/MFE, stop-touch decisions, reclaim confirmation and benchmark candidate returns. Random candidates are exposed to the same flawed duration gate, so symmetric application of the same parser does not remove the measurement defect.
- **Portfolio contamination:** shared-capital portfolio signal schedules and marks likewise use partial OHLC as full bars when the OpenTime grid remains intact. The portfolio timeline is built from those timestamps; no CloseTime duration validation exists.
- **Prospective SOL path:** previously audited collector accepts a row when CloseTime is merely earlier than current time, then checks only OpenTime spacing. Its forward parser retains CloseTime but does not validate duration; detector and 48-bar path use OpenTime continuity. A future shortened candle can therefore be appended and enter the forward signal/measurement path. Current 38-row forward snapshot passed full-duration and OHLC checks, but future ingestion remains unprotected.
- **What is and is not established:** this source audit establishes that all listed research families can consume known partial intervals as full bars. It does not quantify how many signals, trades, labels, or reported metrics change; no rerun, event recount, or result comparison was performed. Existing historical results should retain their original method provenance and must not be described as corrected. A corrected version needs a separately versioned, symmetric eligibility policy and explicit before/after retention and result-delta reporting.
- **Boundary treatment remains unapproved:** a shortened 4H row should be an explicit observation boundary for full-duration 4H analysis, even if the next OpenTime is exactly four hours later. Exact rules for preserving raw detector events, resetting armed state, ATR warm-up, and censoring outcome windows remain protocol decisions; do not silently drop and bridge partial rows or synthesize missing prices.
- **Priority for eventual revalidation:** (1) secure prospective SOL ingestion first; (2) build one shared row-level validation/continuity layer and verify it against all four historical CSVs; (3) rerun core baseline plus unconditional and regime-matched comparators together; (4) rerun feature ablation, DOWN, trailing and shared-capital studies under the same corrected data policy. This is a proposed order, not an approved execution plan.


## 2026-12-27 — Shared 4H data-validation architecture audit

### Existing implementations inspected (read-only)
- Current-main baseline simulator, source SHA d7d9950e3087cb84daf185a3caf2465c2425bdae: parses only OpenTime/OHLCV, filters malformed/non-positive-price rows without recording rejection reasons, sorts accepted rows, and checks continuity only by adjacent OpenTime. It does not parse CloseTime.
- Current-main evidence ablation, source SHA 287e2bfbfec991833dd3bd3a34103ab559735644: same basic filter/sort pattern; CloseTime is not parsed. The volume feature is calculated from the prior 20 accepted rows, so malformed rows filtered before feature calculation have no explicit audit record; partial volume is accepted.
- Current-main shared-capital portfolio, source SHA 483c046df1b57f08d438d985a48806308f0aaf92: parses/filter/sorts OpenTime/OHLCV and uses OpenTime-only continuity. Its multi-asset timeline is assembled from accepted timestamps, without a row-duration gate.
- Current-main archive verifier, source SHA 2f48c4d4d88c45988f780221204e436bf5711ee6: reads selected rows into Maps keyed by OpenTime (duplicate keys overwrite); compares selected correction/special dates to daily/monthly archives and four REST timestamps. It does not validate every row's duration, OHLC geometry, monotonic ordering, duplicate count or full-series continuity. It is a source-comparison utility, not a canonical row validator.
- Current-main SOL forward collector, source SHA 99e5c61626f839dc396e659fb8331bd5e4d1e6a3: parses CloseTime but filters malformed timestamp/price rows without retaining rejection reasons; does not check exact 4H duration, UTC grid alignment, OHLC geometry, volume validity or duplicate timestamps. API ingestion accepts any closed row with at least nine fields and finite OpenTime; its append guard checks OpenTime spacing only. The in-memory forward rows can therefore include malformed numeric fields before later reads filter them. Existing forward snapshot passed the previously recorded check; future collection remains unprotected.
- Current workflow sol-up-forward-validation.yml runs on a four-hour schedule and can persist newly collected rows to main. This audit did not trigger it or modify its workflow.

### Architectural conclusion
- Validation is currently duplicated across research scripts with subtly different parsers and continuity helpers. A one-off CloseTime condition in each strategy would leave parser, duplicate, ordering, geometry, audit-trail and prospective-ingestion behavior inconsistent.
- The archive verifier and the data-ingestion validator have different jobs: one compares selected project records with external Binance references; the other decides whether each project/API row is a valid full-duration observation for a particular analysis. Neither should silently substitute for the other.
- Sorting after parsing can conceal original input ordering. Map insertion can conceal duplicate timestamps. Filtering malformed rows can conceal why a row was removed. A shared validator must preserve these source-level defects in an audit ledger before producing any analysis-ready sequence.

### Candidate shared validation design — proposal only, not approved or implemented
1. **Raw-row preservation:** parse each source row with source filename, line number or API response index, raw timestamp/fields, and parse result. Never silently discard a malformed row.
2. **Schema and timestamp checks:** require the expected columns; parse UTC millisecond timestamps; detect invalid, duplicate, non-monotonic and off-grid OpenTimes before any sorting or Map deduplication.
3. **Full-duration rule:** for a Binance UTC 4H candle, candidate full-duration predicate is CloseTime equals OpenTime plus 14,400,000 minus 1 ms (Binance closeTime is inclusive). Classify a shorter closed interval as partial_interval, not a normal full 4H bar. Reject future/unclosed rows from prospective evaluation. This exact predicate and timezone assumptions must be checked against current Binance documentation and approved before implementation.
4. **OHLC validation:** require finite positive O/H/L/C and geometry High >= max(Open, Close), Low <= min(Open, Close), High >= Low. Preserve invalid row and reason. Do not infer missing prices.
5. **Volume separation:** keep volume/quote-volume/trade-count validation distinct from price-row validity. A price-only OHLC study should not automatically lose an otherwise valid price candle solely because flow fields are unavailable; volume-feature studies must have explicit flow-quality eligibility. This separation is a proposal, not a current decision.
6. **Continuity segments:** assign explicit segment IDs in source order. Missing timestamps, partial intervals, malformed rows, duplicates, out-of-order records and invalid OHLC create boundaries under the proposed conservative full-duration policy. A later valid candle may start a new segment, but rolling lookback/ATR/ADX warm-up must rebuild within that segment.
7. **Downstream contract:** strategy code receives validated rows plus segment IDs and cannot independently redefine continuity. A lookback, signal candle, next-open entry and outcome horizon must satisfy the same approved full-duration/segment policy. Raw event retention versus outcome censoring, and detector armed-state reset behavior, remain separate protocol decisions.
8. **Audit manifest:** report per-file source hash, rows read, valid full-duration rows, partial rows, malformed rows by reason, duplicates, ordering violations, geometry failures, volume-quality failures, segment counts/lengths and first/last timestamps. Counts must reconcile to rows read.
9. **Fixtures and parity tests:** before historical use, test normal rows, shortened rows, gaps, duplicates, out-of-order rows, malformed timestamps, invalid OHLC geometry, unclosed rows and flow-field defects. Verify identical validation decisions when the same input is consumed by baseline, benchmark, ablation, portfolio and forward workflows.
10. **Fail-closed ingestion:** prospective collector should validate the entire incoming batch before writing anything; on a rejected row, preserve a diagnostic artifact and do not append a partially validated batch. This requires explicit policy for whether one bad API row blocks the entire batch or only its segment; proposed default is to block the batch pending review.

### Trade-offs and unresolved approvals
- Conservative full-duration boundaries protect full-4H interpretation but discard partial-interval price information and can reduce historical sample support. A separate partial-interval study would need its own explicitly defined estimand; it must not mix partial and full bars.
- Whether missing volume should invalidate only volume-based features or the whole candle must be decided per study. Do not let a generic parser silently decide.
- Duplicate and out-of-order records should be reported, not auto-corrected by sorting/deduplication before the audit. Whether any safe canonicalization is permitted after the report is unresolved.
- A shared module, manifest schema, rejection policy and segment contract are architecture proposals only. No implementation, tests, data modifications, workflow changes or Actions runs were authorized or performed.
- Recommended eventual order: approve the row-validity contract; implement and test the shared validator; validate all four historical files and the SOL forward file; only then authorize corrected research reruns. Do not tune research rules while the data contract is unsettled.


## 2026-12-27 — Proposed shared-validator test matrix

### Binance timestamp semantics checked against current official documentation
- Spot REST kline documentation states that kline rows are uniquely identified by OpenTime, timestamps are milliseconds, timeZone defaults to 0 (UTC), and a response includes OpenTime and CloseTime. The example uses an inclusive final millisecond for CloseTime. If timeZone is supplied, interval interpretation changes; startTime/endTime remain UTC.
- Therefore the candidate UTC 4H full-duration predicate is CloseTime = OpenTime + 14,400,000 - 1 ms. This is grounded in the documented response convention and the project's UTC data assumption, but still requires explicit project approval before implementation. Do not apply it unchanged to non-UTC-aligned bars.
- Official source: Binance Spot REST API, Kline/Candlestick data: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md

### Candidate synthetic fixture matrix — expected classifications are proposals
| Fixture | Row-level result | Sequence/analysis result | Expected audit evidence |
|---|---|---|---|
| Complete UTC 4H candle; valid OHLC | Valid price row; full interval | Eligible to join a segment if neighbours are valid and contiguous | Full-duration pass |
| Shortened closed candle on normal 4H OpenTime grid | Valid price row; partial interval | Boundary; not a full-4H observation | Partial duration and exact CloseTime |
| Missing 4H timestamp between valid rows | Both rows may be individually valid | Break segment; never bridge | Missing interval and new segment ID |
| Duplicate OpenTime | Both source rows retained and flagged | Boundary/ambiguous sequence; no silent Map overwrite or deduplication | Duplicate group and source positions |
| Out-of-order source rows | Individual row fields may be valid | Preserve source order for audit; flag sequence and do not silently sort before validation | Original positions and timestamp ordering |
| OpenTime not aligned to UTC 4H grid | Fields may be valid | Ineligible for the UTC 4H segment | Grid-offset diagnostic |
| Unparseable timestamp or wrong field count | Malformed row | Boundary; cannot be analysis input | Raw row, source position, parse reason |
| Non-finite or non-positive O/H/L/C | Invalid price row | Boundary; no indicator/outcome use | Exact offending field(s) |
| OHLC geometry violation (H below O/C, L above O/C, or H below L) | Invalid price row | Boundary; no indicator/outcome use | Geometry failure flags |
| Valid OHLC but invalid/missing volume fields | Price row may remain valid | Price-only study may use it; volume feature eligibility fails pending study-specific policy | Separate flow-quality flags |
| Candle CloseTime at or beyond current server time | Not yet proven closed for prospective ingestion | Exclude from forward evaluation until closure is established | Unclosed/future-row status and observed server time |
| Valid row after any boundary | Valid price row; full interval | Starts a new segment; rolling lookback and ATR/ADX warm-up must rebuild | New segment ID and warm-up status |
| Multiple defects on one row | Preserve all defect flags; define one primary disposition without erasing secondary defects | Boundary or ineligible according to the most restrictive applicable rule | All flags plus one deterministic primary reason |

### Required test invariants
1. **No silent loss:** raw input row count equals the sum of classified rows; every row has a disposition and source position.
2. **No silent repair:** tests must fail if the validator sorts, deduplicates, fills prices, stretches partial bars or bridges a boundary before emitting the audit record.
3. **Deterministic classification:** same bytes and same declared configuration produce identical row flags, segment IDs and manifest.
4. **Order sensitivity is explicit:** reordering source rows changes the ordering diagnostics; it must not be hidden by sorting.
5. **Segment isolation:** no rolling lookback, ATR/ADX warm-up, signal-to-entry transition or outcome horizon may borrow observations across a segment boundary under the proposed full-duration policy.
6. **Feature isolation:** invalid flow fields cannot silently invalidate or contaminate price-only features; volume-based features must explicitly require their own flow-quality gate.
7. **Parity:** identical source rows and configuration must produce identical validator output when consumed by baseline, random benchmark, ablation, portfolio and forward-validation paths.
8. **Batch atomicity:** prospective collection must not append a partly validated batch. Whether one invalid row blocks the entire batch or only its affected segment remains an approval decision.
9. **Reconciliation:** every raw row is counted once in the row-level primary disposition; secondary flags may overlap and are reported separately.
10. **Reproducibility:** manifest records source hash, validator version/configuration, interval/timezone, row totals, defect counts, segment lengths and validation timestamp.

### Deliberately unresolved protocol decisions
- Whether a malformed/duplicate/out-of-order row blocks an entire prospective batch or only its affected segment.
- Whether valid rows after an out-of-order record can start a new segment without reordering.
- Whether invalid volume is merely a feature-level exclusion or a broader source-quality failure.
- Exact treatment of detector armed-state on a partial signal candle: retain a raw event and censor measurement, or reset without event. This must be decided per detector protocol, not inferred from generic row validation.
- Exact closed-candle rule and clock-skew allowance for prospective API ingestion.
- Whether non-UTC 4H intervals will ever be supported; current historical data and candidate predicate assume UTC.

### Scope and status
- This is a proposed specification/test matrix, not an implemented validator or approved data policy.
- No fixture files were created, no tests were run, and no datasets, scripts, workflows or Pine code were changed.
- Next read-only audit should inspect existing SOL forward workflow write semantics and repository CI conventions to identify how a future atomic validation gate could be introduced. Implementation remains unauthorized.


## 2026-12-27 — SOL prospective collector and CI write-path audit

### Workflow behaviour (read-only inspection)
- .github/workflows/sol-up-forward-validation.yml runs on a four-hour cron (minute 17), manual dispatch, and pushes to main affecting the collector/workflow. It grants contents: write, uses a non-cancelling concurrency group, executes the collector, then stages and commits the forward CSV and pushes to main if changed.
- This means the collector is an active data-writing path, not a read-only report job. A future validation defect can become a committed main-branch data defect without a human reviewing each candle.
- The historical baseline workflow is manual/push-triggered, grants contents: read and uploads result artifacts. The historical candle verifier is manual-only, grants contents: read and uploads its report with if: always(). Neither writes repository data.
- No root package.json or central test command was found in the repository tree inspected. The workflows invoke individual Node scripts directly. No existing shared test harness or validator CI gate was identified in the inspected paths.

### Collector write-path findings
- Collector source inspected at 99e5c61626f839dc396e659fb8331bd5e4d1e6a3. It parses the baseline and forward CSV, filtering rows with invalid timestamps or non-positive/non-finite OHLC but does not retain rejection reasons. CloseTime is parsed but not validated for exact 4H duration.
- Incoming API rows are admitted when array length is at least nine, OpenTime is finite and CloseTime is earlier than the local machine clock. It does not validate OHLC geometry, volume/quote-volume/trade-count quality, UTC 4H grid alignment, or exact duration. The request relies on the endpoint default timezone rather than explicitly sending timeZone=0.
- New rows are sorted by OpenTime before append. This makes the append loop's sequence check unable to report the API payload's original ordering. Duplicate newly collected timestamps generally cause the subsequent 4H-spacing check to throw before the forward CSV write, but duplicates are not surfaced as a dedicated row-level diagnostic.
- The script builds the in-memory forward array and writes the full CSV only after the incoming loop passes. This avoids writing a partial batch when a gap check throws, but it is not a fully atomic filesystem replacement (no validated temp file + rename), and the entire batch has no row-level validation gate.
- Existing forward rows that fail the parser are silently filtered from the in-memory array. If new rows are collected, the script rewrites the forward CSV from that filtered array, potentially removing previously present malformed rows without preserving their original raw evidence.
- After the forward CSV write, signal detection and outcome evaluation continue using OpenTime-only continuity. Partial rows already present in baseline/forward data can influence Donchian state, signal events and 48-candle outcome windows.
- The workflow commits only the forward CSV; JSON/CSV evaluation ledgers are uploaded as artifacts. A successful workflow run can therefore persist raw candle additions to main even though there is no human review or full-duration/geometry manifest gate.

### Proposed future safeguards — not approved or implemented
1. Separate collection from persistence: fetch a batch, preserve raw payload and source order, validate every row, validate cross-batch continuity, then write a temporary file and atomically replace only after all checks pass.
2. Explicitly request UTC timeZone=0 and record endpoint, symbol, interval, retrieval time and source payload hash.
3. Validate full inclusive 4H duration, closed status with a documented clock reference/skew rule, grid alignment, OHLC geometry and distinct flow-field quality before append.
4. Reject or quarantine duplicates/out-of-order/malformed rows with row-level diagnostics; never sort away the source ordering before recording it.
5. Keep a rejected-batch artifact and do not mutate the committed forward CSV unless the entire batch passes the approved policy.
6. Add a read-only validator CI workflow and synthetic fixture tests before enabling a write-capable collector gate.
7. Preserve existing raw forward-file rows; never silently rewrite away rejected historical records during an append operation.

### Operational caution and scope
- The scheduled workflow may run independently; this audit did not dispatch, disable, pause or modify it. Its current code remains capable of committing a future shortened candle if that candle is reported as closed and its OpenTime is on the expected grid.
- No changes to workflow permissions, cron, collector, data or CI were made. No Actions run or data collection was triggered.
- The candidate safeguards require explicit policy approval and implementation authorization. This audit does not recommend silently disabling an existing workflow or modifying main.


## 2026-12-27 — Repository CI and test-harness convention audit

### Existing patterns inspected on main
- The repository uses standalone Node.js scripts invoked directly by GitHub Actions; inspected workflows select Node 22 and do not run an npm install/build step.
- No root package.json, package-lock, or dedicated tests directory was found in the inspected repository tree. No common unit-test command or shared test harness was identified.
- Existing validation workflows are mostly live integration/smoke checks:
  - validate-market-data-sources.mjs requests live Binance depth and Tardis historical feed endpoints.
  - test-tardis-orderbook-reconstruction.mjs retrieves live historical order-book messages and validates reconstructed books.
  - validate-collected-orderbook-snapshots.mjs validates actual collected NDJSON and writes a summary.
  - verify-binance-4h-candles.mjs performs selected remote archive/REST comparisons and writes reports; it is not a deterministic synthetic fixture suite.
- These are useful integration/source checks, but they are unsuitable as the sole unit-test layer for a shared 4H row validator: network availability, remote source changes and sample coverage can affect results, while synthetic edge cases need fixed expected outcomes.
- Existing read-only validation workflows use contents: read and generally upload or print results. The SOL prospective workflow is materially different: contents: write plus a commit/push step to persist forward CSV updates.

### Candidate future test architecture — proposal only
1. Keep the validator and fixture tests dependency-free under the existing Node 22 runtime unless a concrete need for dependencies is demonstrated.
2. Use Node's built-in test/assert facilities for deterministic local fixtures covering every row and sequence case in the matrix above. No live network access in unit tests.
3. Make the validator a pure transformation over raw rows plus explicit configuration: return per-row flags/disposition, segment IDs and a reconciled manifest; do not read/write files or fetch data inside the core validation function.
4. Add separate file-adapter tests for CSV parsing/source-line retention and API-adapter tests for Binance response shape. Keep source retrieval tests separate from row-classification tests.
5. First add a manual/push-triggered, contents: read-only CI workflow that runs fixtures against the validator and uploads a deterministic report. Do not connect it to the scheduled SOL writer yet.
6. Require fixture tests and parity tests to pass before any approved integration into the forward collector. The collector must validate its full incoming batch and existing file before persistence; rejected input must not rewrite or partially append.
7. Keep the existing live endpoint smoke tests as a separate optional integration layer. A live-source pass must not substitute for deterministic fixture coverage.

### Scope and confidence
- Audited current-main source files: validate-binance-market-data.mjs (36196ed), test-tardis-orderbook-reconstruction.mjs (9c913b9), validate-collected-orderbook-snapshots.mjs (4ca7704), verify-binance-4h-candles.mjs (2f48c4d), and their inspected workflows.
- This is a repository-convention audit and architecture proposal. No test harness, fixtures, package files, workflow or scripts were created or modified; no Actions were run.
- Before implementation, the row-validation contract and unresolved policy decisions still require approval. A read-only test workflow is a candidate first implementation step only after authorization.


## 2026-12-27 — Additional historical pipeline audit: candlestick context and SOL contribution

### Sources inspected on current main
- `scripts/run-candlestick-six-bar-breakout-test.py`, SHA `9fd301591a9c356e191f56eeea260548d14bed08`.
- `scripts/analyze-sol-up-contributions.mjs`, SHA `62453b585071ae7aecf4cfb4fc06527d829a410c).

### Six-bar candlestick-context study
- Reads all four market CSVs with Python DictReader and retains OpenTime plus OHLCV; CloseTime is not read or checked.
- Accepts rows with finite OHLCV, positive OHLC and nonnegative volume, but does not enforce OHLC geometry or full 4H duration.
- Sorts accepted rows by OpenTime before building contiguous segments. Thus source ordering is not preserved as an audit diagnostic; duplicate timestamps remain possible and are not explicitly classified.
- Trend SMA, TA-Lib candlestick-pattern detection, six-bar context windows, Donchian breakout detection, trade eligibility and matched-random candidate eligibility all rely on OpenTime-based 4H continuity. A shortened row on the normal grid can therefore enter pattern inputs, rolling context, Donchian boundaries and outcome windows.
- Pattern detections are calculated across each OpenTime-contiguous segment. No duration-based segment boundary is applied.
- The study's own 48-bar pattern spacing and partition purge are research design choices, not data-quality controls; they do not protect against partial candles that remain on-grid.

### SOL UP contribution analysis
- Reads SOL CSV rows using a simple comma split, keeps OpenTime and the first five OHLCV fields, filters non-finite/non-positive prices, then sorts by OpenTime. It does not parse CloseTime, validate OHLC geometry or retain rejected-row reasons.
- Its signal detector, lookback, entry/exit path and continuity gate use only adjacent OpenTime differences of exactly four hours. A shortened row can influence the Donchian upper boundary, signal close, entry/exit prices and reported trade-contribution diagnostics.
- It is explicitly exploratory and re-examines a previously examined validation period; it is not an independent holdout. Correcting its input data would be a separate versioned descriptive rerun, not new confirmation.

### Combined implication
- The shortened-interval defect propagates beyond baseline, random benchmarks, regime labels, trailing exits, DOWN research, shared-capital portfolio and SOL prospective validation. It also reaches candlestick pattern/context features and SOL contribution analysis.
- The full set of affected research families should be included in a future revalidation inventory. The same approved validator and segment policy should feed each family; feature-specific eligibility (especially volume) remains separate.
- This source audit establishes exposure paths, not the number of affected signals/trades or the direction/magnitude of result changes. No scripts were executed and no output metrics were recalculated.

### Revalidation inventory update — proposal
1. Data layer: four historical CSVs plus SOL forward CSV; raw-row manifest, exact duration, geometry, ordering, duplicate and flow diagnostics.
2. Core timing: baseline, unconditional random and regime-matched random.
3. Feature evidence: evidence ablation and six-bar candlestick-context.
4. Directional/management variants: DOWN reversal/reclaim and trailing-exit.
5. Portfolio: shared-capital portfolio.
6. Descriptive/forward: SOL contribution decomposition and prospective SOL UP validation.
7. For every rerun, retain original artifacts and provenance; publish a separately named corrected version, retention/censor counts, per-family result deltas and changed interpretations.

### Scope
- Read-only source inspection only. No calculations, event recounts, test runs, data changes, workflow changes or Pine changes.
- The proposed common validator and corrected rerun inventory remain unapproved and unimplemented.


## 2026-12-27 — Volume-research provenance and implementation audit

### Repository inventory and reproducibility boundary
- Inspected the recursive current-main repository tree and all paths containing volume/flow/ablation-related names. The only dedicated volume-related research implementation located is `scripts/run-evidence-ablation.mjs`, with protocol `research-protocols/evidence-ablation-v1.md` and interim interpretation `research-notes/evidence-ablation-interim-interpretation-v1.md`.
- No separate current-main script or protocol was located for the broader volume comparison summarized in section 5.6 (base volume, quote volume and trade count, with 13/32, 16/32 and 16/32 improved comparisons). Its original run/source/artifact provenance is therefore not independently established by this repository-tree audit.
- This is a provenance/reproducibility gap, not evidence that the reported comparison is false. Preserve the recorded result as historical evidence with an explicit source-recovery caveat; do not claim it has been reproduced by the current evidence-ablation implementation.

### What the current evidence-ablation implementation actually tests
- Protocol `research-protocols/evidence-ablation-v1.md`, SHA `2f09a3ead3aa7f37caa69d03a279907e4fc88c58`, defines volume ratio as signal-candle volume divided by the arithmetic mean of the preceding 20 completed candle volumes, excluding the signal candle. Its threshold is the 67th percentile of eligible training UP events for each market/lookback, frozen for later partitions.
- Current implementation `scripts/run-evidence-ablation.mjs`, SHA `287e2bfbfec991833dd3bd3a34103ab559735644`, reads CSV column 6 as a single volume field and uses it as base volume. It calculates the signal volume divided by the mean of the preceding 20 parsed rows. It does not calculate quote-volume or trade-count filters. Therefore M4 and M8 are base-volume-ratio tests only.
- The parser requires the volume field to be finite but does not explicitly require it to be nonnegative. The independent historical CSV audit recorded no negative base-volume values, so this parser omission is not evidence of a negative-volume defect in the four audited snapshots. It remains a prospective validation requirement.
- The parser retains OpenTime and OHLCV, discards CloseTime, filters invalid rows and sorts accepted rows. As documented in the shortened-candle audit, partial intervals on the normal 4H grid can enter both signal-volume and prior-20-volume calculations. The structural event continuity gate checks OpenTime spacing, not full candle duration.
- The evidence-ablation protocol says missing/invalid feature values exclude an event from the relevant feature model without silently changing the baseline event count. Its output ledger records the volume ratio and threshold. The interim interpretation records no stable incremental improvement for M4 volume and does not promote volume as a mandatory filter.

### Primary references inspected
- Protocol: `research-protocols/evidence-ablation-v1.md`, SHA `2f09a3ead3aa7f37caa69d03a279907e4fc88c58`.
- Implementation: `scripts/run-evidence-ablation.mjs`, SHA `287e2bfbfec991833dd3bd3a34103ab559735644`.
- Interim interpretation: `research-notes/evidence-ablation-interim-interpretation-v1.md`, SHA `b5200f1445b7c3954800085fab0d1198add4cddf`.
- Workflow: `.github/workflows/run-evidence-ablation.yml`, SHA `80320b301bf5c469cc48dd502642cb654801627b`; it runs the evidence-ablation script and uploads its result directory, with contents read-only permissions.
- Recorded final cost-aware run: 50957165301, source commit `66bbdce90a9db3d283c87e89d95f6b72b5d42a9e`.

### Required follow-up before relying on the broader volume comparison
1. Recover the original script/protocol or exact workflow run and artifact for the base/quote/trade-count comparison.
2. Verify the source columns, transformations, event universe, thresholds, split/purge, costs, random benchmarks, uncertainty and multiple-comparison handling against its reported summary.
3. If the original implementation cannot be recovered, retain the result as an unverified historical summary; do not reconstruct a substitute and present it as the original experiment.
4. Any new volume study must be separately named/versioned, use the approved row/flow validation contract, and be explicitly authorized before execution.

### Scope
- Read-only repository-tree, protocol, script, interim-report and workflow inspection.
- No experiment was executed; no historical volume metrics were recalculated.
- No scripts, data, workflows, Actions, or Pine code were changed. This documentation records a provenance gap and does not approve a new volume experiment.


### 2026-12-27 — Extended Actions and artifact recovery search for volume comparison
- Inspected the first page of the repository's GitHub Actions run catalogue (109 total runs reported) and first page of its artifact catalogue (86 total artifacts reported).
- No workflow run is named for volume research, quote-volume research, trade-count research or a comparable three-measure volume experiment. No artifact in the available catalogue is named for that experiment.
- The identifiable `evidence-ablation-results` artifact for final run 50957165301 is artifact 17504023535. Its run is pinned to source commit `66bbdce90a9db3d283c87e89d95f6b72b5d42a9e`; the corresponding script and protocol test base-volume ratio only. This artifact is evidence for the base-volume ablation, not the separate three-measure volume summary.
- Searched the current repository tree/code index for `baseVolume`, `quoteVolume`, `tradeCount`, `takerBuyQuoteAssetVolume` and `numberOfTrades`; no matching implementation was located. Checked current branch inventory; no separate volume research branch is present.
- The Actions/artifact catalogue is a bounded, currently available inventory, not proof that an old run/artifact never existed. Artifacts may have expired or been deleted; earlier runs may no longer be represented in the first page. Therefore the correct finding is: **not recoverable from the currently accessible repository code, branches, run catalogue and artifact catalogue inspected**, rather than proof of nonexistence.
- No further defensible reconstruction can be made from the three summary counts alone. The 13/32, 16/32 and 16/32 figures remain historical claims with unrecovered methodology/provenance. Preserve them with this qualification; do not use them to approve a volume feature.
- Read-only search only. No artifact was downloaded, no experiment was run, and no code, workflow, data or Pine changes were made.


## 2026-12-27 — Target-projection and first-touch provenance audit

### Repository inventory
- Inspected the recursive current-main file tree and searched the available code index for first-touch, target projection, price-path, ATR target, target-reach and favourable-first terminology. No dedicated first-touch/target-projection protocol, simulator, event ledger, result directory or workflow was found.
- Inspected `research-protocols/ai-trading-edge-analytical-specification-v1.md` (SHA `582d98e5bb8abfecfb3cd5ce54630157b98be316`). It explicitly says no target or projection formula is approved, and that no predictive entry filter, confirmation count, stop, target, sizing or confidence score is approved.
- Inspected `research-protocols/trailing-exit-proposal-v1.md` (SHA `c5e0cab5bb2a7eda7a67fe8e5fb5f97cddeb70e6`), `research-notes/trailing-exit-interim-v1.md` (SHA `ad724ba813e025a419e65c3fa3a7a7708c7660ce`), and the current baseline/trailing simulator sources. They contain ATR(14) for exit experiments and fixed 24/48-bar research horizons, but neither is a target-reach or first-touch projection study.
- Baseline fixed horizons are comparator exit windows, not target prices or calibrated forecast horizons. The rejected Chandelier-style trailing exit is an exit experiment, not a target projection methodology.
- The current SOL prospective forward protocol is entry-timing-only and explicitly does not establish stop-loss, target, sizing or complete portfolio risk rules.

### Reproducibility conclusion
- There are no first-touch numerical results to reproduce from the current repository tree. The first-touch outcome framework discussed in the research continuity notes remains a proposed methodology, not a completed experiment.
- No target-reach probability, ATR-multiple target, expected price path, target 1/2/3, invalidation distance, or calibrated forecast probability can be claimed as empirically established by the current repository.
- ATR(14) is implemented and used in historical feature/regime/trailing-exit studies, but that does not validate ATR as a target-distance multiplier. Reusing the trailing-exit multipliers (2.5–4.0) as projection distances would be an unsupported transfer between different estimands.
- The earlier proposed first-touch design (next-open entry, ATR reference, favourable/adverse first-touch outcomes, same-candle dual-touch ambiguity, fixed horizon, censoring and random-timing comparison) has not been implemented or approved. Its candidate choices remain methodology proposals and require explicit approval before implementation or calculation.

### Consequences for the final indicator specification
1. Keep target/projection levels out of the evidence-backed core until a dedicated protocol and study exist.
2. Do not label a descriptive ATR distance as a forecast target or probability.
3. Keep structural invalidation, volatility context and target projection as separate concepts; none should be silently derived from the rejected trailing-stop study.
4. The first-touch research needs a frozen event/measurement eligibility contract, a defensible uncertainty method for sparse dependent ratio outcomes, a valid no-spacing random-timing sampler, and a corrected full-duration 4H data validator before results can be interpreted.
5. Any proposed formulas not specified by the governing study-case PDF must be disclosed with rationale/trade-offs and approved before implementation/calculation.

### Scope and status
- Read-only audit of repository tree, analytical specification, trailing-exit protocol/interim note, baseline/trailing source and forward-test scope.
- No target/first-touch calculations, event recounts, scripts, data, workflows, Actions, or Pine code were changed or run.
- This audit establishes a research gap, not a negative finding about any unlocated local or historical work. If an original target study exists outside the currently accessible repository, its exact file/run/artifact is needed for provenance.


### No-spacing random-schedule sampler — recurrence derivation (candidate only, 2026-12-28)

- Re-read the current regime-matched sampler source on main, `scripts/run-regime-matched-random-benchmark.mjs` (blob SHA `dcf0e37d3367df236977f43b23f0237782b20b38`). Its current DP uses `next[i] = lowerBound(candidateIndex + horizon)`, so selecting a candidate jumps forward by H and enforces the existing non-overlap schedule. It must not be reused unchanged for the primary overlapping per-signal first-touch estimand.
- A distinct no-spacing exact-count sampler can be expressed as a skip/take dynamic program. Let candidates be sorted unique eligible timestamps c_0,...,c_(N-1), each with a predeclared matching label g_i. Let the actual schedule's ordered label sequence be a_0,...,a_(M-1). Define F(k,i) as the number of valid completions that select the remaining labels a_k,...,a_(M-1) using candidates i,...,N-1:
  - F(M,i)=1 for all i (all required labels have been selected).
  - F(k,N)=0 for k<M.
  - F(k,i)=F(k,i+1)+1[g_i=a_k]F(k+1,i+1).
- The two terms count disjoint schedule sets: schedules that skip candidate i, and schedules that select i as the next timestamp. Advancing to i+1 after a selection enforces strictly increasing, unique timestamps but imposes no horizon spacing; outcome windows may overlap. If counts are represented exactly, choosing the take branch with probability F(k+1,i+1)/F(k,i) (when labels match) samples uniformly over all valid schedules. A log-count/log-sum-exp implementation can avoid overflow, but finite-precision probability accuracy and underflow still need testing.
- The actual schedule feasibility invariant remains: if every actual timestamp is present in the candidate pool and actual/random gates and labels are identical, selecting those actual timestamps in order is one valid schedule. A zero total count therefore signals a candidate/label/gate mismatch. A total count of one or very low unique schedule support makes the null uninformative and must be reported inconclusive, not relaxed.
- This recurrence is a mathematical design derivation, not an implementation or validation. Before any future use, exhaustively enumerate all subsets for small candidate sets and compare exact counts, support, and draw probabilities; test repeated labels, rare labels, impossible sequences, actual-schedule inclusion, candidate ordering, duplicate timestamps, M=0, M>N, and large-count numerical stability. Then verify uniformity by exact enumeration or a predeclared simulation diagnostic.
- The no-spacing sampler still does not establish exchangeability, solve outcome dependence, or provide a confidence interval for actual theta. It only defines one possible conditional random-timing distribution under a frozen candidate pool and ordered-label constraint. It is not a randomized-detector null.
- Status: read-only source inspection and mathematical derivation. No sampler, tests, schedules, counts, first-touch outcomes, bootstrap or simulation was run. No method approved.


## 2026-12-28 — First-touch uncertainty simulation-calibration design (proposal only)

### Purpose and decision boundary
- The previous audits identified three unresolved inferential candidates: (1) a direct calendar-time paired-ratio block bootstrap with explicit zero-denominator reporting; (2) test inversion for the paired estimating equation; and (3) a hierarchical categorical model, including Dirichlet-multinomial or dynamic extensions. None is selected.
- This note specifies how those candidates should be stress-tested before any first-touch estimate or interval is trusted. It is a design document only: no data-generating process was fitted to market data, no parameter values were estimated, and no simulation or calculation was run.
- Calibration must answer whether nominal confidence sets attain their advertised coverage, whether null tests control type-I error, how often methods become undefined or falsely overconfident, and how often a method appropriately declares insufficient support. A method that returns an interval for every sparse sample is not automatically superior.

### Target and generated observation structure
- Preserve the proposed primary event-weighted estimand: theta = E[y_t]/E[n_t], with paired calendar-slot contributions; n_t counts eligible first-touch events and y_t is the signed favourable-first minus adverse-first contribution. Ambiguous dual-touch and completed-horizon no-touch events remain in the eligible-event denominator and contribute zero to y_t. Calendar slots with no eligible event remain (y_t,n_t)=(0,0).
- Generate event arrivals and outcome marks as separate processes. The arrival process determines n_t; conditional on an event, a four-category mark determines favourable-first, adverse-first, same-candle ambiguous, or completed-horizon no-touch. This separation is necessary because clustering of detector events and dependence in their outcome categories are distinct failure mechanisms.
- Each synthetic replication must retain the full calendar sequence, including zero-event slots, valid-segment identifiers, gaps, shortened/invalid interval boundaries, and split boundaries. Never compress to an event-only list before applying a calendar-time method.
- Define the truth for each scenario from the generating process itself: theta_true = E[y_t]/E[n_t] over the stated eligible-time population. For nonstationary scenarios, distinguish the finite-window target for the generated evaluation period from any stationary long-run parameter; do not score an estimator against the wrong target.

### Data-generating scenario families
1. **Independent reference cases:** rare and less-rare event arrivals with independent four-category marks. Include theta=0 null cases and positive/negative alternatives. These are sanity checks, not the only or dominant calibration environment.
2. **Arrival clustering:** clustered event bursts separated by long zero-event stretches. Vary cluster frequency, within-cluster event concentration, and cluster persistence independently of the overall event rate. Include both isolated events and cases where most events occupy only a few episodes.
3. **Mark dependence:** conditional outcome categories that persist or co-move within an event cluster, including cases where arrivals are independent but marks are dependent and vice versa. This isolates whether a method handles mark dependence rather than merely event-count clustering.
4. **Overdispersion and heterogeneous groups:** calendar groups with differing latent event rates and/or category probabilities. Include both independent group heterogeneity and temporally correlated latent group effects; a standard Dirichlet-multinomial scenario alone is insufficient to represent serial dependence between adjacent groups.
5. **Zero-event and weak-support cases:** long all-zero segments, sparse event-bearing groups, and replications in which a resampled pseudo-series contains no eligible events. These directly stress denominator-zero and zero-score handling.
6. **Nonstationarity:** abrupt and gradual changes in event rate, mark probabilities, or both. Include a regime change that reverses the sign of theta, plus changes that affect event frequency but leave the conditional mark contrast unchanged. Score against the finite evaluation-window estimand and separately record whether a single constant-parameter interpretation is inappropriate.
7. **Data discontinuities and censoring:** inject missing 4H slots, shortened-candle boundaries, invalid-row boundaries and train/validation/recent split edges. Verify that no resampled block, simulated detector state, or outcome window bridges a boundary. Vary segment lengths and the placement of event clusters relative to boundaries.
8. **Cross-market dependence:** generate BTC/ETH/BNB/SOL-like parallel series with independent, partially correlated and strongly shared event/mark shocks. Include common market-wide regime shifts alongside asset-specific shocks. Evaluate per-market coverage first; any pooled or joint method must additionally demonstrate correct marginal and joint coverage without hiding market heterogeneity.
9. **Overlap and event density:** allow first-touch outcome windows to overlap while preserving per-signal event contributions. Include cases where adjacent signals share outcome candles or market episodes. This tests uncertainty methods against dependence induced by overlapping measurement windows, not only dependence in the event-arrival process.

### Calibration stages and candidate comparisons
- **Stage A — implementation-independent truth checks:** verify that generated event counts, four-category frequencies, paired contributions and the known theta reconcile exactly. Test zero-event populations and boundary/censoring bookkeeping before evaluating inference.
- **Stage B — candidate-method comparison:** evaluate direct paired-ratio block bootstrap, estimating-equation test inversion, and any predeclared hierarchical categorical model on identical generated replications. For each, record interval coverage, interval width, test size/power where applicable, undefined/degenerate rate, zero-denominator or zero-score frequency, numerical failure rate, and rate of an explicit inconclusive result.
- **Stage C — misspecification stress:** evaluate methods under scenarios outside their simplifying assumptions—for example, a stationary method under a regime shift, independent-group DM under serially correlated groups, or a block method whose candidate block length is too short or too long. Report failure rather than tuning the method to each scenario after seeing the result.
- **Stage D — robustness and sensitivity:** vary event rarity, cluster concentration, segment count/length, gap placement, overlap, mark persistence, market correlation and nonstationarity one factor at a time, then selected interactions. Preserve a predeclared scenario matrix and report the complete matrix; do not select only favorable cases.
- **Stage E — empirical-support mapping:** only after a valid, approved event ledger exists, use its descriptive support diagnostics (event rate, cluster sizes, event-bearing blocks, zero-block share, segment lengths, overlap and cross-market dependence) to identify which simulated scenarios are relevant. Do not estimate a DGP from unrecoverable historical first-touch figures or use observed outcomes to tune the method until it passes.

### Metrics and failure criteria to predeclare
- Confidence-set coverage at each nominal level, with Monte Carlo uncertainty around the estimated coverage; type-I error under theta=0; power under predeclared alternatives; interval/set width; and lower/upper unboundedness or disconnectedness where the method permits it.
- Frequencies of zero-denominator bootstrap samples, zero-score/zero-variance resamples, insufficient event-bearing blocks, numerical failures, and explicit inconclusive outcomes. These must be reported separately; do not silently discard failed replications or degenerate resamples.
- Coverage conditional on support strata (for example, few versus many event-bearing groups) as well as unconditional coverage. A method can appear calibrated on average while failing precisely in the sparse cases relevant to this project.
- Monte Carlo standard errors or confidence bounds for each reported calibration rate. Replication counts should be chosen from a predeclared precision target for those rates, not selected after observing a favorable result. A large number of simulated replications cannot compensate for a misspecified DGP.
- A method fails if it achieves nominal coverage only by returning uninformative sets in nearly all cases; therefore report informativeness jointly with coverage and the inconclusive rate. Conversely, a narrow interval with undercoverage is not acceptable.
- Do not invent a universal minimum event count, independent-group count, cluster count or coverage tolerance in this design note. Those decision thresholds require a stated loss/precision rationale, a frozen calibration protocol and explicit approval.

### Candidate-specific cautions
- **Direct ratio bootstrap:** resample paired (y_t,n_t) calendar contributions within valid contiguous segments; never resample event rows alone. Report zero-denominator replicates. Any proposed rule for these replicates must be part of the method under test and cannot be silent deletion, epsilon substitution or arbitrary imputation.
- **Estimating-equation inversion:** calibrate the studentized score z_t(theta_0)=y_t-theta_0 n_t, including all-zero and zero-variance cases. Inversion is not a solution unless its test has demonstrated size control and a defensible degeneracy rule under sparse dependence.
- **Hierarchical multinomial / Dirichlet-multinomial:** test event-weighted marginal coverage, not an unweighted average of calendar-group probabilities. Include independent and serially dependent group effects, prior sensitivity, heterogeneous assets and sparse categories. A model that assumes independent groups must be tested against dependent-group scenarios.
- **Dynamic categorical models:** include parameter-identification and prior-sensitivity stress. Complexity must not be rewarded merely for fitting the generated scenarios used to design it; retain held-out DGP families for misspecification checks.
- **Block-length selection:** treat fixed and data-driven block lengths as candidate design choices. Test short/long misspecification and segment edge effects. The 48-bar ablation blocks and 28-day portfolio randomization blocks are not defaults for this estimand.

### Governance and exit condition
- Freeze the estimand, scenario matrix, candidate methods, calibration metrics, Monte Carlo precision targets, support/inconclusive rules and method-selection rule before running any simulation.
- Keep method development, simulation calibration and eventual empirical first-touch evaluation as separate stages. Do not use the same empirical outcomes both to tune a method and to claim independent validation.
- A candidate advances only if it has defensible calibration across the predeclared relevant scenario families and an explicit operating region in which it returns informative intervals. Otherwise retain “uncertainty not reliably identified” as the conclusion.
- This design does not authorize simulations, event-ledger generation, code/tests, data access beyond read-only inspection, workflow/Actions runs, or Pine work. It selects no inferential method and no first-touch formula.


## 2026-12-28 — Synthetic first-touch DGP mathematical specification (proposal only)

### Scope and notation
- This is a formal specification for calibrating uncertainty methods on synthetic calendar contributions. It is not a market simulator, a Donchian detector implementation, an OHLC generator, or a claim that any parameter values describe BTC/ETH/BNB/SOL.
- Let t index the complete 4H calendar slots in one market/configuration/chronological partition. Let A_t be the number of eligible synthetic events in slot t, and let C_{t,j} be the four-category mark for event j in that slot: F=favourable first, A=adverse first, U=same-candle ambiguous, N=completed-horizon no-touch.
- Define X_{t,j}=+1 for F, -1 for A, and 0 for U or N. Then n_t=A_t and y_t=Σ_j X_{t,j}. The finite-window event-weighted truth for a generated evaluation set T is theta_T = [Σ_{t∈T} E(y_t)]/[Σ_{t∈T} E(n_t)], provided the denominator is positive. For a stationary homogeneous case this reduces to p_F-p_A. For a realized finite synthetic population, also record the realized ratio Σy_t/Σn_t when its denominator is positive; do not confuse this realization with the DGP truth.
- Keep the full time index. A_t=0 means (y_t,n_t)=(0,0), not a missing row. Missing/invalid intervals and split edges are represented separately by a validity mask and segment IDs; they are not zero-event observations.

### Arrival-process specifications
1. **Independent Bernoulli reference:** A_t ~ Bernoulli(λ_t), with constant λ_t=λ in the stationary reference. This is the minimal discrete-time event-arrival baseline; λ is a per-slot probability, not a market-estimated value.
2. **Markov-modulated Bernoulli:** introduce latent state S_t in {1,...,K}, with a predeclared transition matrix P and state-specific arrival probabilities λ_s. Conditional on S_t, A_t ~ Bernoulli(λ_{S_t}). This creates clustered high/low event-rate periods while retaining at most one event per slot. It is the simplest cluster-arrival stress case.
3. **Multi-event slot extension:** if multiple eligible signals can occur in one 4H slot under the eventual event definition, use a state-modulated count model such as A_t|S_t ~ Poisson(λ_{S_t}) or an explicitly overdispersed count distribution. This is a separate stress case; do not assume multiple same-slot events if the actual ledger contract permits at most one.
4. **Self-exciting arrival stress:** optionally define λ_t through a bounded link of baseline state and recent arrivals, e.g. logit(q_t)=α_{S_t}+Σ_{ℓ=1}^L β_ℓ A_{t-ℓ}, with q_t in (0,1). This tests stronger local burst dependence. It is not a claim that a Hawkes model describes deterministic breakout signals and must not be used as the default DGP.
5. **Zero-event and sparse support:** choose arrival parameters that create long quiet runs and few event-bearing groups. Parameter selection must be based on later descriptive support mapping or clearly labelled abstract stress levels; no arbitrary “realistic” numerical event rates are fixed here.

### Outcome-mark specifications
- Conditional on an event, define category probabilities p_{t}=(p_{F,t},p_{A,t},p_{U,t},p_{N,t}), all nonnegative and summing to one. In the stationary independent reference, p_t=p is constant and category marks are independent conditional on arrivals.
- The stationary truth is theta=p_F-p_A. Ambiguous and no-touch categories remain in the denominator; they are not discarded or renormalized away.
- **Heterogeneous group marks:** let group g have a latent category-probability vector p_g. One candidate is p_g ~ Dirichlet(κ m), followed by C_{t,j}|g ~ Categorical(p_g). Here m is a four-category mean vector and κ controls concentration. This creates within-group mark dependence/overdispersion; independent p_g across groups does not create serial dependence between groups.
- **Serially dependent marks:** use a latent vector process η_t with a declared transition law and map it to category probabilities by softmax: p_{t,c}=exp(η_{t,c})/Σ_d exp(η_{t,d}). A simple candidate is η_t=μ+Φ(η_{t-1}-μ)+ε_t, with a constrained stable transition matrix Φ and declared innovation covariance. This is a model family for stress testing, not a selected estimator or evidence-backed market model.
- **Cluster-persistent marks:** alternatively assign an episode-level latent probability vector shared by events in the same generated episode, with optional within-episode evolution. This isolates dependence of outcomes within event clusters from dependence in the arrival count itself.
- The four-category mark is a reduced-form synthetic outcome. It does not generate candle paths or validate the proposed first-touch classification, same-candle ambiguity rule, horizon or ATR anchor. Those belong to the separate outcome-protocol and OHLC-validity stages.

### Nonstationarity and finite-window truth
- **Arrival-only change:** allow λ_t or the arrival-state transition law to change while p_t remains constant. This tests whether event-weighting is implemented correctly when event frequency shifts but conditional mark quality does not.
- **Mark-only change:** allow p_t to change while the arrival rate remains fixed. Include shifts in favourable/adverse balance and shifts among ambiguous/no-touch categories.
- **Joint change:** allow both arrival intensity and mark probabilities to change, including a sign reversal in p_F,t-p_A,t.
- **Gradual drift:** define deterministic or stochastic time-varying latent parameters with a declared transition/slope. The finite-window truth is theta_T = Σ_t E[A_t]·(p_F,t-p_A,t) / Σ_t E[A_t], adjusted for the stated validity mask. It is not the unweighted time-average of p_F,t-p_A,t unless arrival intensity is constant.
- If an evaluation window contains multiple regimes, report the finite-window event-weighted target and regime-specific targets as separate quantities. A constant-parameter interval may be answering an inappropriate question; record this model-adequacy failure rather than relabeling the target after seeing results.

### Gaps, shortened rows, censoring and split boundaries
- Generate a calendar validity mask V_t and segment ID G_t independently of event and mark draws in baseline boundary tests. Additional stress cases may make missingness depend on latent regime, but label these as informative-missingness scenarios.
- A slot with V_t=0 is unavailable and contributes neither event nor zero-event evidence. A contiguous segment ends at every invalid/missing/shortened boundary and at each chronological partition boundary. No block resampling, state transition, or outcome-window construction may bridge segments.
- For boundary-only inference calibration, generate valid contributions directly and mask slots. For detector/measurement-pipeline tests, a separate raw-event ledger must distinguish event detection from downstream censoring; do not conflate an invalid outcome window with absence of a raw event.
- Split membership is fixed before generation/evaluation. An event whose required outcome window crosses the split boundary is censored from that split's outcome denominator under the proposed first-touch protocol, while its raw event record remains auditable. This is a candidate contract pending explicit approval.

### Cross-market joint generation
- For markets m in {BTC, ETH, BNB, SOL}, define market-specific arrival and mark latent processes plus optional common latent factors. One candidate factor structure is η_{m,t}=μ_m+B_m f_t+u_{m,t}, where f_t is a shared market factor and u_{m,t} is asset-specific. A parallel latent factor can drive arrival probabilities.
- Independent, partially shared and strongly shared factors form distinct scenarios. Correlation must be applied to latent shocks or explicitly defined copula variables, not imposed by copying event labels or outcome marks across assets.
- Preserve each market's marginal truth and report per-market coverage. Joint procedures must additionally report joint coverage and the distribution of cross-market error dependence. A pooled estimate is a separate estimand and cannot replace asset-specific reporting.
- SOL may be included as an optional volatility/dependence stress series; its inclusion does not authorize pooling it with BTC/ETH/BNB.

### Parameterization, ranges and calibration order
- Keep parameters symbolic at this stage: arrival rates/probabilities, state persistence, mark probabilities, Dirichlet concentration, latent persistence, innovation covariance, common-factor loadings, gap rate/placement and segment lengths.
- Do not assign numeric ranges by intuition. First obtain a validated event ledger and data-quality/segment manifest under an approved shortened-candle and detector-state policy. Then derive empirical descriptive support ranges without using outcome performance to tune the inferential method. Add wider out-of-support stress values explicitly labelled as adversarial robustness cases.
- Separate parameters governing event frequency from parameters governing category contrast; otherwise a method may appear calibrated only because the same parameter controls both sparsity and the target.
- Use a staged matrix: (i) one-factor baselines and nulls; (ii) arrival-only and mark-only dependence; (iii) their interactions; (iv) gaps/short segments and nonstationarity; (v) cross-market factors; (vi) overlapping-window dependence. Freeze the matrix before simulation.
- A synthetic replication should record its complete parameter vector, random seed, validity mask/segments, generated arrival sequence, category marks, exact DGP truth, realized truth, method output and all failure/inconclusive flags. This is a future reproducibility requirement, not an implementation request.

### Explicit limitations and approval gates
- The DGPs above calibrate uncertainty procedures conditional on an abstract event/mark process. They do not validate the real detector's event schedule, OHLC first-touch labels, exchange data integrity, ATR reference, random-candidate eligibility or exchangeability.
- The reduced-form four-category generator must not be used to infer target distances, target probabilities from ATR multiples, or T1/T2/T3.
- Before numerical parameter ranges or executable code: approve the first-touch estimand and event eligibility; resolve shortened/invalid candle and detector-state policies; establish a reproducible event ledger and support manifest; review the DGP families and parameter-mapping rules; freeze calibration metrics and decision thresholds.
- Status: symbolic mathematical specification only. No numerical DGP parameters selected, no market outcomes fitted, no simulations/calculations run, no code/workflow/data/Pine changes, and no inferential method approved.


## 2026-12-28 — Overlapping-window and shared-path dependence specification (proposal only)

### Why the reduced-form mark generator is not enough
- The prior four-category categorical generator can test arbitrary serial dependence in event marks, but it does not mechanically create the dependence caused when two signals observe overlapping future market candles.
- A separate path-driven DGP is therefore required. It must share the same underlying candle innovations across all events whose entry-to-horizon windows overlap. Generating each event's four-category mark independently—even if marks are later assigned to the same episode—would fail to reproduce this mechanical dependence.
- Keep two complementary DGP layers: (A) reduced-form event/mark processes for isolating arrival and mark dependence; (B) shared-path first-passage processes for mechanically inducing outcome-window overlap. Do not treat them as interchangeable.

### Shared latent market path
- For market m and calendar candle t, define a latent directional log-price increment r_{m,t}. A candidate factor decomposition is r_{m,t}=μ_{m,t}+b_m f_t+u_{m,t}, where f_t is a common market shock and u_{m,t} is market-specific. The common factor may itself be serially dependent; asset-specific shocks may also be serially dependent. This is a symbolic DGP family, not an estimated return model.
- Define a synthetic candle path from the shared increments and a separate within-candle excursion component. For each candle, retain enough information to decide whether a favourable barrier, adverse barrier, both barriers, or neither barrier was reached. A close-only return series is insufficient to reproduce same-candle dual-touch ambiguity.
- For an event e in market m with signal slot s_e and forecast direction d_e∈{+1,-1}, define entry at the next candle's open, and evaluate the same subsequent H candle slots for every event according to the proposed first-touch convention. Transform price movement by d_e so positive movement is favourable regardless of UP/DOWN direction.
- Let the favourable and adverse barriers be symbolic positive distances τ_F and τ_A from entry. Scan candles in chronological order. If only the favourable barrier is touched in the first touched candle, mark F; if only adverse is touched, mark A; if both are touched in the same candle and intrabar ordering is unavailable, mark U; if neither is touched by the end of H, mark N. These barrier distances and OHLC-generation rules are not selected or calibrated here.
- All events use the same market candle path. Therefore events with overlapping outcome windows share one or more exact candle innovations and excursions. This creates dependence even if their event-arrival times were generated independently and even if no latent mark-persistence process was added.
- This path-driven construction is still synthetic. It does not establish realistic OHLC dynamics, exchange execution, intrabar ordering, gaps, spread, fees or slippage; those require separate data and protocol validation.

### Four mechanisms that must remain separable
1. **Mechanical overlap dependence:** two event outcome windows share future candle innovations/excursions. Isolate by using independent event times and no persistent latent regime, then compare overlapping versus non-overlapping windows on the identical generated path.
2. **Repeated signals within an episode:** event arrivals cluster in calendar time, potentially around one latent episode or trigger. Isolate by changing the arrival process while holding the shared path law fixed. Preserve each signal in the per-signal estimand; episode grouping remains a diagnostic, not an automatic event collapse.
3. **Persistent market/outcome regime:** the drift, volatility, barrier-hit tendency or category probabilities persist through a latent state. Isolate by adding serially persistent latent path parameters or mark probabilities while holding event arrivals fixed. This dependence can remain even after outcome windows cease to overlap.
4. **Cross-market common shocks:** BTC/ETH/BNB/SOL paths share a common factor, causing correlated outcomes across assets even when their event times and idiosyncratic shocks differ. Isolate by varying common-factor loadings while keeping each asset's marginal path specification fixed.
- These four mechanisms may interact in combined stress cases, but first calibrate them separately. Do not attribute all observed dependence to one “cluster” parameter.

### Event schedule and direction generation
- The event schedule must be an independent input to the path-driven mark engine. Candidate schedules can be (i) independent sparse events, (ii) Markov-modulated clustered events, or (iii) fixed schedules designed to create controlled overlap patterns. This isolates path-induced mark dependence from arrival dependence.
- UP/DOWN direction labels can be assigned by a predeclared balanced/random design for pure dependence tests, or supplied by a separately validated detector schedule in a later end-to-end test. Do not claim that exogenous event times/directions reproduce the deterministic Donchian detector.
- If the same path both generates detector events and determines outcomes, the detector-selection mechanism may condition on recent path history. That end-to-end selection effect is a distinct scenario and cannot be represented by independent exogenous event arrivals. It requires an explicit detector-state simulator and a separate approval gate.
- For DOWN, transform returns by d_e=-1 so favourable/adverse barriers retain the same semantic meaning. The synthetic DOWN label is not a short-position or leveraged trading simulation.

### Dependence diagnostics the future calibration should record
- For each pair of events, record signal-time separation, overlap length of entry-to-horizon candle sets, overlap fraction, and whether signal candles themselves fall inside another event's outcome window. Distinguish overlap of outcome sets from overlap of the broader signal-plus-outcome information sets.
- Record event-cluster membership under a predeclared arrival diagnostic separately from actual shared-candle overlap. Two events may be in one arrival episode without overlapping outcome windows, or overlap windows without belonging to the same arrival cluster.
- Record per-market and cross-market dependence of the paired contributions, event counts and four-category marks; report dependence conditional on common latent state and unconditional dependence.
- Compare (a) independent event-level marks, (b) serially dependent reduced-form marks, and (c) shared-path marks on matched event schedules. This reveals whether a method is robust to mechanical overlap beyond generic mark autocorrelation.
- In shared-path tests, changing one event's timestamp changes which candles its outcome window consumes; all event marks must be regenerated from the same unchanged path rather than independently redrawn. This is necessary for the overlap mechanism to be coherent.

### Estimand and inferential implications
- The primary per-eligible-signal estimand remains event-weighted: every valid event contributes once, including overlapping events. Do not discard overlapping events merely to simplify an uncertainty method; that would change the target population.
- Overlap affects dependence and effective information, not the arithmetic denominator. A calendar-time paired-contribution series naturally places multiple event marks into the same slot only if multiple eligible events per slot are permitted; otherwise event marks are assigned to their signal slots and the resulting series retains shared-path dependence across nearby slots.
- A block method must preserve enough calendar context to capture dependence induced by overlapping windows. Its block length cannot be justified solely from event-arrival clustering; it must be stress-tested against the outcome horizon and longer persistent regimes, while respecting gaps and segment boundaries.
- A hierarchical model that treats event marks as conditionally independent given coarse groups can miss exact shared-candle dependence. It needs either path/latent dependence structure or a calibration demonstration that its marginal uncertainty remains valid despite this misspecification.
- The conditional random-schedule benchmark is a separate question: moving event times over a fixed path changes which path segments each event samples. Its null interpretation requires a justified conditional exchangeability argument; matching regime labels alone does not provide that argument.

### Required synthetic test contrasts
- Same event schedule and same generated path: overlapping windows allowed versus a predeclared non-overlap subset, used only as a dependence diagnostic—not as a replacement primary estimand.
- Same event schedule: independent four-category marks versus shared-path marks.
- Same path law: independent versus clustered event schedules.
- Same marginal market paths: zero versus partial versus strong common-factor loadings.
- Same stationary baseline: no regime persistence versus persistent volatility/drift/barrier-hit tendency.
- Each contrast must report the event-weighted truth, realized event ratio, pairwise overlap diagnostics, dependence diagnostics, interval coverage, interval width and inconclusive/failure rate. Do not compare methods on different event populations without explicitly labelling the estimand change.

### Limitations and status
- This is a symbolic design extension. No numerical return process, OHLC excursion law, barrier distance, event schedule, dependence parameter, or realistic market calibration is selected.
- The shared-path DGP can create mechanical overlap dependence, but does not by itself reproduce Donchian detector selection, actual Binance candle construction, partial intervals, execution costs or exchange microstructure.
- Before implementation, approve the outcome convention and barrier definitions, establish the valid historical candle/segment contract, and decide whether an end-to-end detector-conditioned synthetic generator is required. No simulation or code is authorized by this note.
- Status: read-only conceptual derivation and documentation only; no parameter fitting, calculations, simulations, scripts, workflows, data or Pine changes; no inferential method approved.


## 2026-12-28 — Synthetic OHLC generation and intrabar-identifiability specification (proposal only)

### Candle construction from symbolic components
- Separate the candle's opening gap, open-to-close body, and within-candle excursions. In log-price coordinates, let prior close be c_{t-1}, opening gap g_t, open o_t=c_{t-1}+g_t, close c_t=o_t+r_t, and nonnegative upper/lower excursions u_t,d_t. Define h_t=max(o_t,c_t)+u_t and l_t=min(o_t,c_t)-d_t. Mapping all four coordinates through the exponential produces positive prices and guarantees h>=max(o,c), l<=min(o,c), and h>=l by construction.
- Treat g_t, r_t, and the joint pair (u_t,d_t) as distinct components. Do not assume independent upper/lower excursions: their joint law may depend on body direction, latent volatility/regime, prior state and common market shocks. This is a model family, not a selected distribution.
- A volatility scale/state may govern the joint distribution of body and excursions, but no ATR multiplier, distribution family, tail shape, leverage coefficient or parameter value is selected. Empirical calibration requires the approved full-duration candle dataset and valid segment manifest; adversarial tails remain separately labelled stress cases.
- The OHLC construction is a support/geometry guarantee, not evidence that the generated candles resemble Binance returns, gaps, wick/body ratios or volatility clustering.

### Intrabar path versus observable OHLC
- Distinguish (A) a latent intrabar path used by the synthetic generator from (B) the OHLC tuple available to the first-touch classifier. A latent path may be represented as ordered sub-candle price states constrained to start at open, end at close, attain the generated high and low, and remain within the candle range. Its construction law remains unspecified.
- The observed classifier must receive only OHLC and the approved event/entry/barrier information. It must not receive the latent high/low ordering or hidden sub-candle states.
- If both favourable and adverse barriers lie within the same candle's observed high-low range and neither was reached in an earlier candle, classify that candle as same-candle ambiguous (U). Do not infer which barrier was first from candle colour, body direction, wick size, or a fabricated path.
- If only one barrier is touched in the candle, the observed OHLC identifies which barrier was touched in that candle, although it does not identify the exact touch time or fill price. If neither is touched, continue to the next candle.
- The latent path can optionally provide an oracle ordering label for a separately reported information-limit diagnostic. That oracle result must never replace the OHLC-observable label in the primary research result; report the gap between oracle and observable classification rather than pretending OHLC contains the missing order.

### Opening gaps and barrier checks
- Evaluate the next-open entry convention and subsequent candle opens explicitly. If a subsequent open is already beyond one barrier in forecast-adjusted coordinates, record that barrier as reached at the open before using that candle's high/low. Do not assume execution at the barrier price: gap-through fill/slippage is a separate execution model and is not part of the first-touch label unless explicitly approved.
- Since the favourable and adverse barriers are on opposite sides of entry, a single scalar open cannot be beyond both positive-distance barriers simultaneously. Keep this invariant explicit in generator and classifier fixtures.
- The entry candle is the next candle after the signal; the outcome horizon and barrier anchor must follow the separately approved event protocol. Do not silently count the signal candle or shift H by one.
- A candle with invalid/shortened duration, malformed OHLC, or a continuity boundary cannot be treated as an ordinary full observation. The data-validity and segment policy remains an upstream gate; the synthetic candle model does not resolve that policy.

### Dependence and market structure
- Generate one shared candle path per asset and let all eligible events read from that same OHLC sequence. This preserves exact shared-candle overlap. Generate cross-asset paths from separately specified idiosyncratic and common latent factors; do not copy candles or labels between assets.
- To isolate dependence mechanisms, first hold the candle path fixed while varying event schedules; then hold schedules fixed while varying path persistence/common shocks. Only after those contrasts should combined stress scenarios be specified.
- If detector events are generated from the same synthetic path, use a separately specified detector-state process. Exogenous event schedules remain appropriate only for isolating path/overlap dependence and must not be described as Donchian detector simulations.

### Required correctness and information-limit fixtures
- Geometry invariants: positive prices after exponentiation; open/close inside [low,high]; high>=low; finite values; deterministic reproducibility for a fixed seed and parameter vector.
- Path consistency: latent sub-candle states begin at open, end at close, attain both extrema, and never leave [low,high]. A separate path-generation diagnostic should verify these properties without exposing path order to the observed classifier.
- Barrier fixtures: favourable-only touch; adverse-only touch; neither touch; both touch in one candle; one barrier touched in an earlier candle and the other later; opening gap through a barrier; boundary at exactly the barrier; and a gap/invalid candle splitting the horizon.
- Identifiability fixtures: construct two different latent intrabar paths with identical OHLC but opposite high/low ordering. The OHLC classifier must return the same ambiguous category for both when both barriers are inside the range. This directly tests that hidden ordering cannot leak into the primary label.
- Direction symmetry: transform price movement by forecast direction d in {+1,-1}; mirrored UP/DOWN fixtures should produce equivalent favourable/adverse classifications under the same transformed geometry.
- Keep equality-at-barrier, tick precision, price rounding, gap-through handling, and any execution fill convention explicit in a future approved protocol; none is selected here.

### Limits and approval gates
- OHLC generation with symbolic body/excursion components can guarantee valid candle geometry but cannot, without empirical calibration, claim realistic market dynamics. A latent path is a simulation device, not observable historical evidence.
- OHLC first-touch labels intentionally lose intrabar ordering information. The ambiguous category is a measurement limitation, not a defect to be “fixed” with assumed candle direction.
- Before executable generation: approve the event/entry/horizon and equality conventions; approve full-duration/segment handling; define whether the DGP is OHLC-only or includes a latent-path oracle diagnostic; select and justify symbolic distribution families; map numeric support from a validated ledger; and freeze diagnostics/calibration criteria.
- Status: symbolic specification and identifiability design only. No distributions, numeric parameters, empirical fit, OHLC generation, tests, calculations, simulations, scripts, workflows, data or Pine changes. No first-touch or uncertainty methodology approved.


## 2026-12-28 — First-touch OHLC classification contract and unresolved censoring policy (proposal only)

### Event clock and horizon indexing
- Retain the candidate event clock already specified: signal is detected on completed candle i; entry reference is the open of the immediately following candle i+1; the H outcome candles are i+1 through i+H inclusive. The entry candle is therefore outcome candle 1, not an extra candle before the horizon. This is a consistent indexing proposal, not an approved protocol.
- Require the entry candle to be the immediate next 4H grid candle within the same valid full-duration segment and evaluation split. Missing next candle, invalid/partial next candle, split crossing, or segment break before entry means no valid next-open entry and the raw event is retained with a specific censor/exclusion reason.
- Evaluate each outcome candle in chronological order. Within a candle, inspect its open first, then its range. Stop at the first candle that produces a unique or ambiguous first-touch result. A later candle cannot override an earlier touch or ambiguity.
- The horizon endpoint is candle i+H inclusive. A touch on that candle counts. A touch after that endpoint is outside the event's defined horizon and does not change its completed-horizon no-touch result.

### Direction-normalized barrier contract
- Let E be the next-candle open entry reference, d=+1 for UP and d=-1 for DOWN, and let x(P)=d·(P-E). Define favourable barrier distance τ_F>0 and adverse barrier distance τ_A>0. The corresponding normalized thresholds are x>=τ_F and x<=-τ_A. This is notation only; no ATR anchor, distance formula, multiplier, tick rounding or numeric value is approved.
- For each candle, normalize its open and extremes using the same d. If the open is already at or beyond one threshold, count that barrier as touched at the open before examining the range. Inclusive equality is the candidate convention: x_open>=τ_F is favourable touch; x_open<=-τ_A is adverse touch. Equality policy remains pending approval.
- If the open is not beyond either barrier, define the candle's normalized maximum and minimum from OHLC: for UP, max uses High and min uses Low; for DOWN, max uses -Low relative to E and min uses -High relative to E. Equivalently, compute max/min of d·(P-E) over the candle's High and Low.
- Favourable-only range touch: max(x_high,x_low)>=τ_F while min(x_high,x_low)>-τ_A. Adverse-only range touch: min<=-τ_A while max<τ_F. Neither: max<τ_F and min>-τ_A. Both: max>=τ_F and min<=-τ_A; classify U because OHLC does not identify intrabar order.
- Since the open is checked first and the barriers are on opposite sides, an open can trigger at most one barrier. If it triggers one, do not label the candle ambiguous merely because the later range also spans the other barrier; the open establishes the first observed touch. Intrabar ordering after that first touch is irrelevant.
- A same-candle dual-range touch with neither barrier reached at the open is ambiguous even if the close lies on one side, or the candle body/wick visually suggests an order. The close is not a reliable ordering witness.

### Four-category ledger mapping
- Favourable first touch maps to mark +1; adverse first touch maps to -1; same-candle dual touch maps to 0 with category U; completed H-candle observation with no touch maps to 0 with category N.
- U and N remain distinct audit categories despite sharing zero contribution. Both remain in the eligible-event denominator for the event-weighted first-touch contrast. Do not discard them or renormalize the directional-first share into the primary estimand.
- A raw event that fails entry, ATR/barrier availability, candle validity, split containment or required horizon observation is not category N. It is censored/excluded from the outcome denominator with a stage-specific reason, while remaining in the raw-event audit ledger.
- Preserve separate fields for raw event, forecast direction, signal timestamp, entry timestamp/reference, barrier specification/version, each candle's open/range touch flags, first-touch candle, first-touch mode (open versus range), final category, censor reason, segment/split identity and source-data version.

### Censoring after an early touch: unresolved policy
- There is a genuine protocol choice when a first touch is observed before a later gap, invalid candle or split boundary but the full H-candle path is not available.
- Candidate A — full-horizon eligibility: require all H outcome candles to be valid and inside the same segment/split before admitting the event to the outcome denominator, even if a barrier was touched earlier. This is simple and matches the currently documented complete-horizon eligibility gate, but discards already-observed first-touch outcomes and may create avoidable selection if later data availability is informative.
- Candidate B — stopping-time eligibility: once a unique or ambiguous first touch is observed, the event outcome is fully determined and later missing candles do not censor it; if no touch has occurred before a gap/invalid/split boundary, censor the event. This uses the observed first-touch stopping time, but changes the previously documented full-horizon gate and requires careful split-boundary treatment.
- Do not silently mix A and B or choose after seeing outcome performance. Compare their eligible populations and missingness implications only after the data/segment policy is approved. User approval is required before either becomes the primary contract.
- Under either candidate, a missing/invalid candle before any observed touch prevents declaring completed-horizon no-touch. A partial observation is not N.

### Boundary and data-quality precedence
- The upstream validator/segment contract has precedence over barrier arithmetic. A partial-duration candle, malformed OHLC row, duplicate/ambiguous timestamp, off-grid row or missing interval cannot be silently used as a full candle.
- If a segment or split boundary occurs before entry, entry is invalid. If it occurs during the outcome path, apply the explicitly selected censoring policy above; never bridge the boundary or count unobserved candles as no-touch.
- For each event, preserve the earliest failure stage and all subsequent not-evaluated stages separately. Do not relabel detector-state suppression, raw-event absence or measurement censoring as an outcome.
- A first touch exactly at a barrier is a touch under the inclusive candidate convention. Tick-size normalization, floating-point tolerance, rounding and source precision are still unresolved; do not introduce an arbitrary epsilon.

### Required deterministic fixture matrix
- UP and DOWN mirrored tests for open touch, high/low range touch, dual range touch, neither touch, and exact equality.
- Open-gap tests where the outcome candle opens beyond favourable or adverse barrier; verify open takes precedence over the rest of that candle's range.
- A candle whose open is between barriers and whose range touches both must be U under both possible hidden intrabar orderings.
- Earlier unique touch followed by a later opposite touch must retain the earlier category.
- Touch on candle i+H must count; no touch through i+H must map to N only if all required observations are valid under the chosen eligibility policy.
- Missing/partial/invalid candle before any touch must censor, not N. Add paired fixtures for an early observed touch followed by a later invalid boundary to distinguish Candidate A and B.
- Split boundary before entry, inside the horizon, and exactly after the Hth outcome candle; no event may borrow candles from another split.
- Duplicate timestamps, off-grid timestamps, non-monotonic rows, invalid OHLC geometry and shortened duration must fail upstream validation, not enter the classifier.
- Every fixture must assert the complete audit record and contribution pair (y,n), not only the displayed category.

### Status and approval gates
- This contract makes the candidate candle scan and category mapping explicit but does not approve equality, tick precision, barrier formula, ATR reference, full-horizon versus stopping-time censoring, or the data validator policy.
- Before implementation or empirical calculation, approve: (1) entry/horizon indexing; (2) inclusive equality and precision handling; (3) open-gap touch semantics versus execution fills; (4) Candidate A or B censoring; (5) valid full-duration segment/split contract; and (6) barrier formula/anchor.
- Status: proposal-only classification specification. No event labels were generated, no data recounted, no calculations/tests/simulations/code/workflows/Pine changes performed, and no first-touch method approved.


## 2026-12-28 — Censoring, chronological split and event-denominator implications (proposal only)

### The estimand must be separated from observed follow-up
- The intended fixed-horizon target is the event-weighted contrast over a predeclared population of eligible raw signals: each event is classified by what happens over the complete H-candle horizon. A full-horizon category is known only if the required observations are available through the horizon, unless an absorbing first-touch outcome has already been established and the inferential treatment of remaining censored events is explicitly defined.
- Distinguish three quantities: (1) the target fixed-horizon estimand in the intended event population; (2) the complete-case ratio among events whose full required observation is available; (3) a time-to-first-touch cumulative-incidence estimand under right censoring. These are not interchangeable.
- For paired contributions, a completed event contributes (y,n)=(+1,1), (-1,1), (0,1) for U or N. A censored event with no established touch has no observed fixed-horizon category; it must not be assigned (0,1). Excluding it changes the denominator to an observed subset unless a valid censoring adjustment is used.
- A raw event count, fully observed event count, early-determined touch count and right-censored-before-touch count must be reported separately. A single eligible-events count conceals the distinction.

### Candidate A — complete-horizon / complete-case analysis
- Candidate A requires every outcome candle through i+H to be valid and within the same data segment and chronological split, even if a touch occurred earlier.
- Its advantage is a uniform fixed observation window and straightforward four-category event ledger; no event receives a shorter follow-up period.
- Its limitation is selection: events near gaps, segment ends or split boundaries are removed. If missingness/segment termination is related to market state, volatility, exchange activity or event timing, the complete-case event population may differ systematically from the intended signal population.
- Candidate A therefore estimates the fixed-horizon contrast among events with complete observable horizons unless a defensible argument establishes that complete-horizon availability does not distort the target population. It does not automatically recover the target over all raw eligible events.
- Report complete-case inclusion and exclusion by asset, direction, split, time, regime, signal cluster, event-window overlap and censor reason. These are diagnostics, not proof that missingness is ignorable.

### Candidate B — stopping-time / right-censoring analysis
- Under Candidate B, a first-touch result observed before a later boundary is absorbing and remains known: F, A or U is recorded. If no touch has occurred before a boundary, the event is right-censored; it is not N.
- The tempting shortcut—include all early observed touches in the denominator and drop all events censored before touch—does not generally estimate the fixed-H event-weighted contrast. Events with early touches have a greater chance of becoming classifiable than events that remain unresolved; this creates outcome-dependent ascertainment even when the calendar boundary itself is externally fixed.
- Candidate B therefore needs an explicit time-to-event/competing-risks estimand and an estimator that handles right censoring, or a justified censoring-adjustment model for the fixed-H target. Favourable and adverse first touches are competing events; same-candle dual touch U is an observed classification state whose treatment in a time-to-event formulation must be predeclared. No survival/competing-risk estimator is selected.
- Independent/non-informative censoring cannot simply be assumed. Gaps and shortened intervals may be related to exchange maintenance, trading activity, volatility or calendar period; split boundaries are deterministic by design. Any adjustment requires its assumptions, positivity/support requirements, diagnostics and sensitivity analysis to be stated.
- If a touch is observed before a split boundary, the event's category may be known without reading future-split candles. However, using that early touch while censoring unresolved events at the boundary still creates unequal follow-up. It is not equivalent to a complete fixed-H outcome for every event in the split.

### Chronological split containment
- Keep the signal assigned to exactly one split by its signal timestamp. Do not move an event into another split because its entry or outcome occurs later.
- For a conventional fixed-horizon train/validation/recent comparison, the cleanest leakage-control rule is to require entry and the entire H-candle outcome horizon to remain inside the signal's split and valid segment. An event crossing the split edge is retained in the raw ledger but excluded from that split's fixed-horizon outcome analysis with reason split_horizon_crossing.
- This rule prevents labels from borrowing future candles assigned to a later split. It also creates deterministic edge censoring, so split-specific complete-case estimates refer to the interior events with full horizons, not necessarily all signals in each split.
- A stopping-time analysis could observe an absorbing touch before the split edge without using later-split candles, but that changes the observation design and requires right-censoring methodology. It must be reported separately and must not silently replace the fixed-horizon split analysis.
- Purging/embargo rules from other studies (including the existing 48-bar evidence-ablation design) are not automatically transferable. Any additional purge must be tied to the first-touch horizon, feature lookback, shared outcome windows and the specific train/test leakage question; do not apply a generic buffer by convention.
- Overlapping event windows may span multiple events within one split. Retain all eligible signals for the primary per-signal estimand; account for their dependence in uncertainty calibration. Do not delete overlapping events to simplify split accounting.

### Gaps and shortened candles
- A gap/invalid/shortened candle before any first touch terminates observable follow-up. It cannot be bridged, treated as a zero-event slot, or converted to completed-horizon N.
- Under Candidate A, any such boundary within the H-candle horizon excludes the event from the complete-case outcome denominator, even after an earlier touch.
- Under Candidate B, an already observed first touch remains an absorbing observed outcome; otherwise the event is right-censored at the last valid observation. The event contributes to a fixed-H estimate only through a separately justified censoring adjustment, not by naive complete-case ratio arithmetic.
- Missingness diagnostics should distinguish scheduled split edge, exchange-maintenance/partial interval, unexplained data gap, malformed row and other validator rejection. Do not combine them into one generic censored label for analysis.

### Consequences for uncertainty and benchmarking
- Bootstrap or other uncertainty procedures must reproduce the actual sampling/observation design: preserve valid segments, split edges, event clusters, overlapping outcome windows and paired contributions. A bootstrap of only observed completed event rows does not repair selection caused by censoring.
- A future censoring-adjusted estimator would need its own simulation scenarios: independent censoring, censoring associated with observed covariates, latent/informative censoring, positivity failures, split-edge censoring, and dependence between events through shared paths. Compare calibration and bias against known synthetic fixed-H truth.
- The conditional random-schedule benchmark must apply identical timestamp-specific measurement gates and split/segment constraints to actual and candidate schedules. If outcome completeness differs with timestamp, matching candidate eligibility alone does not justify exchangeability or remove censoring bias.
- Report the intended population, observed population, event denominator, censoring fraction/reasons and estimand for every split and asset. Never compare two ratios if their denominators target different populations without explicitly identifying that change.

### Current methodological position
- No candidate is approved. Candidate A is simpler but may estimate a selected complete-case population. Candidate B preserves known early touches but requires right-censoring/competing-risk treatment; naive inclusion of early touches and deletion of unresolved events is not acceptable as a fixed-H estimator.
- The most defensible next step is to keep the fixed-horizon complete-case contract as a clearly labelled baseline candidate, quantify its selection/support implications only after a validated event ledger exists, and evaluate a separate stopping-time/competing-risk candidate in synthetic calibration before any approval. This is a research sequencing proposal, not a user-approved decision.
- No numerical censoring adjustment, survival estimator, weighting scheme, split purge, event recount, calculation, test, simulation, code, workflow, data or Pine change has been selected or performed.


## 2026-12-28 — Raw-signal, measurement-eligibility and outcome-denominator contract (proposal only)

### Distinct populations and denominators
- Do not use "signals", "eligible events", "trades" and "outcomes" interchangeably. Maintain separate populations:
  1. Source rows received, including rejected rows.
  2. Valid full-duration price candles assigned to explicit continuous segments.
  3. Detector evaluation opportunities: candles with valid prior lookback and valid detector state.
  4. Raw detector emissions: every UP/DOWN event actually emitted by the predeclared detector state machine, before outcome-measurement gates.
  5. Measurement-eligible events: raw emissions passing the predeclared signal/entry/ATR/barrier and fixed-horizon observation gates for the chosen estimand.
  6. Classified outcomes: eligible events with F/A/U/N categories.
  7. Strategy-executable trades: a separate downstream subset subject to portfolio/position constraints, fees, fills and execution rules.
- The primary first-touch per-signal denominator is the number of measurement-eligible raw detector events under the approved outcome contract, not the number of executed trades and not the number of detector evaluation candles.
- A raw detector event remains in the raw ledger even if entry, ATR/barrier reference, horizon, data quality or split containment fails. Such failure does not erase the signal and does not convert it to N.
- No-spacing primary per-signal analysis retains all measurement-eligible events, including overlapping outcome windows. Do not apply a busy-position rule, trade cooldown or horizon-spacing filter to this estimand. Those define a different executable-trade/episode population.
- If a separate detector hazard/risk-set analysis is later proposed, its denominator is eligible armed detector opportunities, not all candles and not raw emitted signals. Reconstruct detector armed/rearmed state and continuity explicitly.

### Stage-by-stage ledger contract
- Preserve a source-row audit before any sorting, deduplication or filtering: source file/version/hash, original row number or API response index, raw timestamp and fields, parse status and every validation reason. A rejected row must remain visible.
- After validation, assign each valid candle a segment ID. Gaps, shortened intervals, malformed rows, duplicate/ambiguous timestamps, off-grid timestamps and invalid OHLC geometry must create explicit boundary/rejection records; never bridge or silently drop them.
- For every detector configuration, preserve the detector version, lookback, market, direction/state, signal index/time, prior channel boundary, armed state before/after, rearm/emission/suppression reason and continuity segment. Record evaluation opportunities as well as emitted events so disarmed state is not mistaken for missing data.
- For every raw event, record independent stage outcomes with status pass, fail or not_evaluated, plus reason code. Preserve the earliest terminal failure as the primary exclusion reason and all later stages as not evaluated; do not invent cascading failures for stages that were never reached.
- Candidate ordered stages:
  A. source/price-row validity and segment membership;
  B. detector lookback and detector-state eligibility;
  C. raw detector emission and signal timestamp;
  D. chronological split assignment by signal timestamp;
  E. next-candle entry existence, full validity and segment continuity;
  F. approved ATR reference availability and barrier construction;
  G. fixed-H outcome path validity, full-duration candles and same-split containment;
  H. OHLC first-touch classification F/A/U/N.
- Keep stage outcomes separate from execution-only filters: position busy/overlap, capital availability, order/fill model, fee/slippage assumptions and portfolio constraints. Those must not change the primary per-signal outcome denominator.
- Use deterministic event identity derived from immutable source version, asset, detector specification/version, lookback, signal timestamp and direction. If source content or detector specification changes, the identity/version must make the changed research population traceable; do not rely on row index alone across revisions.

### Count reconciliation and reporting
- For each asset, detector version/lookback, direction and split, report:
  - source rows received, valid rows, rejected rows by reason, duplicate/off-grid/partial counts;
  - valid segment count and segment-length distribution;
  - detector evaluation opportunities, warm-up/continuity exclusions, armed and disarmed opportunities, rearm events, raw UP and DOWN emissions;
  - raw events assigned to each split, outside-split events, and events crossing a split/segment boundary;
  - next-open failures, ATR/barrier failures, full-horizon/split-containment failures and outcome-classification counts F/A/U/N;
  - final measurement denominator and all excluded raw events by primary reason.
- Reconciliation invariant: every raw detector emission must appear exactly once in a split/out-of-split bucket and exactly once in the measurement ledger. It must end as either a classified outcome or a single primary measurement-exclusion reason. No raw event may disappear, be counted twice or be relabelled as no-touch.
- Stage counts are nested only where the stage contract says they are. Do not add overlapping failure flags and call their sum the number excluded; later-stage not-evaluated records are not additional exclusions.
- Preserve both event-weighted denominator and calendar-time paired contribution series. A timestamp with no eligible event is (y_t,n_t)=(0,0); a censored raw event is not a zero-event timestamp and is not an N outcome.
- Report the four outcome categories separately even though U and N both contribute zero in y. The primary ratio denominator includes both only when the selected eligibility policy admits the event.

### Source-code audit and interpretation boundary
- Read-only audit of scripts/run-baseline-spot-breakout-simulator.mjs at main SHA d7d9950e3087cb84daf185a3caf2465c2425bdae:
  - CSV parsing silently skips rows with fewer than nine fields or invalid/non-positive OHLC/invalid timestamp-volume fields, then sorts accepted rows. It does not preserve rejected-row audit records or validate CloseTime/full interval duration/OHLC geometry.
  - The detector emits raw UP/DOWN events using separate armed states and resets both states on a 4H continuity break. It evaluates the full accepted chronology before split assignment.
  - The downstream simulator then filters by split, direction, busy-position overlap, next entry, split-end horizon and continuity. Each failed event is skipped without a per-stage ledger.
  - The busy-position rule advances after an admitted trade and excludes later same-direction events while the position is active. This is an execution/trade-population rule, not valid for the primary overlapping per-signal first-touch estimand.
- Read-only audit of scripts/run-regime-matched-random-benchmark.mjs at main SHA dcf0e37d3367df236977f43b23f0237782b20b38:
  - Its parser also filters invalid rows and sorts without retaining source-row rejection audit or validating full candle duration/CloseTime.
  - actualStarts applies direction, split-end horizon, busy-position overlap, regime availability and continuity gates; candidates apply their own regime/lookback/horizon/entry/exit gates. The output does not provide a raw-event-to-final-actual-schedule stage reconciliation.
  - Actual schedules are explicitly non-overlapping. They are not the proposed all-eligible-event first-touch population.
- Existing historical trade counts/results therefore cannot be reused as first-touch eligible-event counts or denominators. They represent downstream strategy-specific subsets under their original parser, split, overlap and execution assumptions.
- This audit does not retroactively invalidate or recalculate historical outputs; it narrows their interpretation and identifies missing provenance needed for a new first-touch ledger.

### Open protocol decisions
- Still unapproved: exact full-duration candle validator and handling of rejected source rows; detector behavior at partial/invalid boundaries; whether raw detector state resets or preserves/requires fresh crossing after a boundary; ATR reference/barrier formula; Candidate A versus a properly adjusted Candidate B; exact split boundaries and fixed-H containment; numerical precision/equality; event identity schema.
- The raw-signal/measurement/execution separation and no-silent-drop reconciliation are proposed architecture, not an implementation authorization.
- No counts were recomputed, no event ledger was generated, and no tests, simulations, calculations, code, workflow, data or Pine changes were made.


## 2026-12-28 — Detector re-arming policy at data boundaries (proposal only)

### Why this is a separate decision
- Outcome censoring determines whether an already-emitted raw signal can be measured. Detector reset/re-arming determines which future raw signals are emitted after a data-quality or continuity boundary. These are different state machines and must not be conflated.
- A boundary can censor an earlier event's outcome and independently reset the detector for later candles. A single boundary record may therefore affect two event populations in different ways.
- Partial-duration candles are especially important: they can retain an on-grid OpenTime, so OpenTime-only continuity does not detect the boundary. Under a future full-duration validator they must be excluded from full-candle indicator/detector calculations and treated as a boundary, subject to approved policy.

### Existing source behavior observed
- In baseline simulator main SHA d7d9950e3087cb84daf185a3caf2465c2425bdae, a 4H timestamp discontinuity resets both UP and DOWN armed flags to true and skips the discontinuous candle.
- After a fresh contiguous lookback is available, the first eligible close can emit if it crosses beyond that evaluation's current prior-channel boundary. Under valid OHLC geometry this is a close-to-close cross, since the preceding candle is included in the channel. What is absent is a separately processed post-gap in-channel detector evaluation before that first emission.
- The two directional armed states are independent. UP re-arms when close is at/below the current upper channel; DOWN re-arms when close is at/above the current lower channel. A valid candle can therefore re-arm one direction while the other direction emits.
- This is a specific post-gap emission policy, not proof that the same policy is appropriate for the future first-touch research population. The existing parser also cannot identify shortened on-grid candles from CloseTime.

### Candidate post-boundary policies
- D0 — reset armed, current-source behavior: after a valid fresh lookback, the first eligible close can emit on a close-to-close cross of its current prior-channel boundary. Advantage: preserves historical reset semantics and does not require a separately processed post-gap in-channel evaluation. Cost: the first event can occur before the detector has recorded an ordinary in-segment re-arm transition.
- D1 — reset disarmed until an evaluated in-channel re-arm: after a boundary and fresh lookback, require at least one valid evaluation whose close is inside/on the relevant current channel; only a later outside-channel close can emit. Advantage: ensures the detector records an in-segment re-arm evaluation. Cost: can suppress the first valid close-to-close breakout after warm-up, even though that close crosses its current channel.
- D2 — explicit close-to-close crossing invariant: require UP C[t-1] <= U[t] < C[t] and DOWN C[t] < L[t] <= C[t-1], with a separately specified armed/re-arm policy. For valid OHLC geometry and this prior-N window, these inequalities are already implied by an outside close; by themselves they do not define a different detector. Any distinct D2 must state what additional state/segment condition it imposes. Advantage: makes the crossing property auditable. Cost: risks duplicating the source condition unless paired with a separately approved post-boundary policy.
- D3 — carry prior armed state across boundary: preserve pre-boundary flags and resume after lookback rebuild. This is not equivalent to observing state through the gap; unseen re-arm conditions may have occurred. Treat as a sensitivity candidate only if a defensible state-reconstruction rule exists, not as a default.
- Do not select a policy based on which creates more signals or better outcome performance. Detector policy must be frozen before measuring first-touch outcomes.

### Required state-transition fixtures and audit fields
- Test UP and DOWN independently and together across: ordinary in-segment re-arm; ordinary breakout emission; repeated outside closes while disarmed; gap then first valid close inside; gap then first valid close outside; consecutive outside-channel closes after gap (each valid outside close is a close-to-close crossing, but emissions may be suppressed while disarmed); partial-duration boundary on an otherwise regular OpenTime grid; invalid OHLC boundary; and a second gap during warm-up.
- For each candle record segment ID, lookback-valid flag, channel values, close/channel relation, armed state before and after, transition (remain-disarmed/re-arm/emit/reset/warm-up), emitted event ID if any, and exact boundary reason.
- Assert no indicator lookback or detector state bridges a rejected/partial candle. Assert that the selected policy produces the documented post-boundary behavior for both directions.
- Preserve raw emissions under the frozen detector policy before split, ATR, entry or outcome gates. Later measurement censoring must not retroactively change detector armed state or erase the raw event.

### Status
- D0 is observed in the historical source, not approved for the new first-touch protocol. D1 and D2 are alternatives; D3 is weakly identified across missing intervals.
- The data-boundary detector policy, equality behavior, partial-candle handling and detector specification/version remain unresolved. No event counts, tests, simulations, code, workflow, data or Pine changes were made.


## 2026-12-28 — Detector opportunity and state-transition accounting (proposal only)

### Exact state-machine interpretation of the audited source
- For a valid directional evaluation candle t, let U_t be the maximum high and L_t the minimum low over the preceding N valid contiguous candles; C_t is the completed close. These are prior-channel boundaries; the signal candle is excluded from the channel calculation.
- Let A^U_t and A^D_t be the UP and DOWN armed flags immediately before evaluating candle t.
- UP re-arm-side indicator: R^U_t = 1[C_t <= U_t]. UP outside-channel condition: B^U_t = 1[C_t > U_t].
- DOWN re-arm-side indicator: R^D_t = 1[C_t >= L_t]. DOWN outside-channel condition: B^D_t = 1[C_t < L_t].
- On a valid evaluation, the source emits S^U_t = A^U_t * B^U_t and S^D_t = A^D_t * B^D_t. After evaluation, A^U_(t+1) = R^U_t and A^D_(t+1) = R^D_t. This captures the source's independent directional armed flags exactly for valid evaluations.
- On a continuity break or invalid evaluation, the audited source resets both flags to armed and skips the candle. A proposed full-duration validator would extend boundary detection to shortened/invalid rows; that extension is not implemented or approved.
- The state update is driven by close relative to the channel on each valid evaluation. Because the channel itself moves, an outside close after an armed close is not necessarily a crossing of one fixed price level. It is a detector-state re-arm followed by an outside-channel condition under the current prior channel.
- With valid OHLC and U_t >= L_t, UP and DOWN outside conditions cannot both hold on the same candle. Their state transitions remain independent: one direction can re-arm on a candle where the other direction emits.

### Four-way transition partition and count identities
- For each direction and each valid detector evaluation, exactly one mutually exclusive transition occurs:
  1. Armed + re-arm-side close: no emission; remains armed.
  2. Armed + outside-channel close: emits one raw directional signal; becomes disarmed.
  3. Disarmed + re-arm-side close: no emission; re-arms.
  4. Disarmed + outside-channel close: no emission; remains disarmed (suppressed outside condition).
- For direction d and split/asset/configuration, the directional evaluation count must reconcile exactly:
  N_eval,d = N_armed_inside,d + N_emitted,d + N_rearmed,d + N_suppressed_outside,d.
- Outside-condition count must reconcile as N_outside,d = N_emitted,d + N_suppressed_outside,d. Emission count is therefore not the count of all outside-channel closes; it is the count of outside closes occurring while armed.
- Armed-state opportunity count is N_armed,d = N_armed_inside,d + N_emitted,d. Disarmed-state opportunity count is N_disarmed,d = N_rearmed,d + N_suppressed_outside,d. These sum to N_eval,d.
- Every valid evaluation candle creates one UP and one DOWN directional evaluation record. Do not sum directional evaluation counts and report them as unique candle count; unique valid evaluation candles are counted once, directional evaluations twice.
- Every raw emission has exactly one direction and one signal timestamp. With valid channel geometry, same-candle dual directional emissions should be impossible; treat any occurrence as a data/implementation invariant failure, not as an ordinary market event.

### No-opportunity states are not zero-signal states
- A candle with no valid contiguous lookback is not a detector evaluation opportunity. Distinguish initial warm-up, post-boundary warm-up, current boundary candle skipped, invalid source row, and detector evaluation.
- The first valid evaluation after a boundary requires the full preceding N-candle channel plus the current candle to be valid and contiguous under the chosen data contract. Do not treat all post-gap candles as eligible or allow a partial window.
- A valid evaluation with no emitted signal is still an evaluated state transition. It can be armed-inside, disarmed-rearm, or disarmed-suppressed. In particular, disarmed-suppressed is not missing data.
- Detector opportunity counts are not the first-touch outcome denominator. Raw emissions are the starting population for outcome measurement; later entry/ATR/horizon gates determine measurement eligibility. A detector hazard estimand, if separately approved, would use a predeclared at-risk state/opportunity definition.

### Required reconciliation tables
- Per asset, lookback, detector version, segment and split, report unique source rows, valid full-duration rows, skipped boundary rows, warm-up rows, valid evaluation candles, UP/DOWN directional evaluations, and all four transition counts by direction.
- Separately report raw UP/DOWN emissions, split assignment, and subsequent measurement-stage classifications/exclusions. Detector counts must reconcile before outcome gates are applied.
- Reconcile the state sequence itself: each valid evaluation's armed-before value must equal the previous valid evaluation's armed-after value within a segment; the first evaluation after an approved reset uses the approved reset state. No state may be carried across a boundary unless the selected policy explicitly says so.
- Preserve event-level records for emitted signals and candle-level records for non-emission transitions. An event-only table cannot explain why a detector did not emit.
- Add invariants: no emission while disarmed; every armed outside condition emits; every valid evaluation has exactly one transition per direction; no evaluation on invalid/warm-up rows; no channel uses the signal candle; no same-candle UP/DOWN dual emission with valid U>=L; every boundary and reset is explicit.
- These are source-derived accounting identities and proposed audit requirements, not evidence that the new first-touch protocol has adopted the historical detector.

### Interpretation limits and open choices
- The current source's exact transition identity is clear. The distinct post-boundary policy choice is D0 versus D1; D2's crossing inequalities are an audit invariant already implied by valid OHLC geometry, not a separate event policy. Other unresolved choices include full-duration candle validation, channel equality/precision, malformed/duplicate/off-grid row handling and detector version/lookback set.
- If D1 is selected, the transition partition remains usable but reset/warm-up initialization must be versioned. D2 alone adds no new transition rule. Do not retrofit any future policy into historical outputs.
- No detector state was reconstructed over the dataset; no counts, event ledger, tests, simulations, calculations, code, workflow, data or Pine changes were performed. No detector policy approved.


## 2026-12-28 — Moving Donchian boundary and fresh-crossing audit (proposal only)

- Re-examined the exact baseline detector after raising the possibility that a moving Donchian boundary could move around an already-outside close and thereby create a later UP/DOWN emission without a fresh price crossing.
- The source constructs the upper/lower channel for evaluation candle (t) from the preceding (N) candles, indices (t-N,…,t-1); the signal candle (t) is excluded. On a valid contiguous evaluation, the immediately preceding candle (t-1) is included.
- Therefore, for a valid OHLC candle:
  - (U_t=\max(H_{t-N},\ldots,H_{t-1})\ge H_{t-1}\ge C_{t-1}).
  - (L_t=\min(L_{t-N},\ldots,L_{t-1})\le L_{t-1}\le C_{t-1}).
  - An UP emission requires (C_t>U_t), which necessarily implies (C_{t-1}\le U_t<C_t).
  - A DOWN emission requires (C_t<L_t), which necessarily implies (C_{t-1}\ge L_t>C_t).
- **Key correction:** on a valid contiguous evaluation, the moving channel cannot itself create an outside-close emission while the prior close is already outside the *current* boundary. The prior candle's high/low is in the current lookback, so the prior close is necessarily inside or on the current channel. Every raw emission is consequently a close-to-close cross of that evaluation candle's own prior-(N)-bar boundary. This conclusion depends on valid OHLC geometry and the immediately preceding candle being included; it does not validate the source parser's handling of malformed or shortened rows.
- A narrower moving-boundary effect remains real: **re-arming** can occur without price retracing through the previous candle's boundary. Example for UP: prior channel upper (U_{t-1}=100), prior close (C_{t-1}=105) (outside/disarmed); the next channel expands to (U_t=110) because of the rolling prior highs, while (C_t=108). Since (C_t\le U_t), the source re-arms even though (C_t>U_{t-1}). A later UP emission still requires a new close above that later candle's own upper boundary, with its preceding close necessarily at/below that boundary. Mirror the inequalities for DOWN.
- Thus the state machine's semantic distinction is: it re-arms on an in-channel close relative to the **current** rolling channel, not necessarily on a pullback through the **previous** channel boundary; after re-arming, it emits only on a subsequent close-to-close crossing of the then-current prior channel. It is not a fixed-level re-cross detector, but neither is it a boundary-only false breakout emitter under the stated valid-candle conditions.
- The existing four transition classes remain valid. Refine interpretation of the disarmed-to-armed transition: it can be caused by price moving back inside, by channel expansion enclosing price, or by both; source code does not distinguish those causes.
- Boundary/segment resets remain a separate exception: the source resets armed flags and skips the discontinuity candle; the first later valid post-warmup evaluation begins armed and can emit on its own genuine close-to-close channel cross. Partial-duration candles are not detected by the source's OpenTime-only continuity check.
- Candidate audit diagnostics (not approved or implemented): retain (C_{t-1}), (U_{t-1}), (U_t) (and DOWN equivalents), re-arm reason decomposition (price movement vs boundary movement, if a defensible attribution is specified), and verify the crossing inequalities on every emitted event. The exact source detector should satisfy (C_{t-1}\le U_t<C_t) for UP and (C_t<L_t\le C_{t-1}) for DOWN; violations indicate invalid OHLC, non-contiguous inputs, or an implementation/data-contract defect.
- No event reconstruction, counts, calculations on market data, tests, simulations, code, workflow, data or Pine changes. Proposal only; no detector policy or methodology approved.


## 2026-12-28 — Exact D0/D1 post-boundary population difference (proposal only)

### State proof

- Scope: compare D0 and D1 at a data boundary after a full valid contiguous lookback has been rebuilt. This does not choose the full-duration validator, boundary definition, or initial dataset-origin policy.
- Let (t_0) be the first valid detector evaluation in the rebuilt segment. For one direction, let (B_{t_0}=1) when the close is outside that evaluation's current prior-channel boundary and (R_{t_0}=1-B_{t_0}) when it is inside/on the re-arm side.
- D0 enters (t_0) armed: (A^{D0}_{t_0}=1). D1 enters (t_0) disarmed: (A^{D1}_{t_0}=0).
- At the first evaluation, D0 emits (S^{D0}_{t_0}=B_{t_0}); D1 emits (S^{D1}_{t_0}=0). Both policies then use the same source transition update, armed-after (=R_{t_0}). Therefore (A^{D0}_{t_0+1}=A^{D1}_{t_0+1}=R_{t_0}), whether the first close is inside or outside.
- From the next valid evaluation onward, both policies have identical state and identical inputs. Their future emissions are therefore identical within that segment, assuming the same data, channel, equality and boundary rules.
- If the first eligible close is inside/on the channel, (B_{t_0}=0): D0 and D1 emit nothing and converge immediately.
- If it is outside, D0 emits one signal and becomes disarmed; D1 suppresses that first signal and remains disarmed. Both are disarmed after the evaluation and remain identical until the same later in-channel evaluation re-arms them. Any subsequent breakout emission is shared by both policies.

### Exact population implication

- For each direction, D0 minus D1 raw emissions in a segment is exactly (B_{t_0}), either zero or one. It is not a continuing difference in the event stream.
- With valid channel geometry (U_{t_0}\ge L_{t_0}), UP and DOWN outside conditions cannot both hold on the same first evaluation. Thus D0 can add at most **one raw event total per rebuilt segment per asset/lookback**, not one UP plus one DOWN.
- D1 therefore removes at most the first post-boundary crossing event from the raw-event population for each segment. It does not suppress later ordinary crossings once the first evaluation has updated the state. The timing/count difference can still matter to first-touch denominators, split allocation and outcome mix; magnitude must be measured only after a separately approved, validated event-ledger run.
- This bound applies only when D1 means “start disarmed through warm-up, then process the first valid evaluation using the ordinary re-arm update.” A different D1 implementation (for example, waiting for a later in-channel close but not updating state on the first valid evaluation) would not be equivalent and must not be conflated with this definition.
- D0 and D1 must be compared with the same segment boundaries, lookback-validity rule, prior-channel construction, equality/precision convention and source rows. A shortened candle can define a boundary only after the proposed full-duration validator is approved.
- D2 remains an invariant, not an independent event policy: the close-to-close crossing inequalities follow from valid OHLC geometry and inclusion of the preceding candle in the prior-N channel. Any D2 that changes the event population must specify an additional state or segment rule.
- D3 state carry across a boundary remains unsupported as a default because the missing interval hides potential re-arm transitions.

### Decision status and audit requirements

- This is a source-derived logical comparison, not a market-data count or performance result. No D0/D1 event populations have been reconstructed or compared empirically.
- If the user later authorizes a D0/D1 comparison, report first-evaluation inside/outside status and the exact D0-only event IDs by segment, then verify that all later state and emissions converge. Reconcile per segment and direction before applying split, ATR, entry or outcome gates.
- No policy selected or approved. No counts, event ledger, calculations on market data, tests, simulations, code, workflow, data or Pine changes.


## 2026-12-28 — Initial dataset-origin state is distinct from an internal boundary (proposal only)

- The baseline source initializes UP and DOWN armed flags to true before its first detector loop. The first possible evaluation is after a complete N-row prior channel exists; the signal candle is excluded and the immediately preceding candle is included.
- Therefore, under valid OHLC geometry, an outside close at the first eligible dataset evaluation is also a close-to-close crossing of that evaluation's current prior-channel boundary. The missing information is not the prior candle/channel crossing; it is detector state before the dataset begins.
- Treat the dataset's left edge as a **left-truncated state origin**, not automatically as an observed market re-entry and not as identical to an internal gap/partial-candle boundary. No pre-dataset armed/re-armed history is available from the file.
- Candidate I0 — initialize armed (historical source): permits a first-evaluation crossing to emit. It is transparent and reproducible, but assumes the detector starts eligible at the observed dataset origin.
- Candidate I1 — initialize disarmed: suppresses a first-evaluation outside close until an in-channel evaluation occurs; after that first evaluation, the state update is the ordinary re-arm-side indicator. Like D0/D1, I0 and I1 states converge immediately after the first valid evaluation, so their only possible difference is one raw emission per asset/lookback at the left edge.
- I0/I1 is a separate startup choice from D0/D1 at internal boundaries. A protocol could choose different policies, but doing so creates different first-segment versus later-segment treatment and must be explicit. Do not silently apply a post-gap rule to dataset start or infer prehistory.
- Under valid channel geometry, UP and DOWN cannot both be outside at the first evaluation. Thus I0 can add at most one initial raw event total per asset/lookback; it cannot add one event in each direction.
- A source loader that silently filters malformed leading rows and sorts accepted candles can shift the effective left edge. The proposed source-row audit must preserve rejected rows and define the first valid segment origin before assigning detector initialization.
- No initial-origin policy selected. No market-data state reconstruction/counts, calculations, tests, simulations, code, workflow, data or Pine changes.

## 2026-12-28 — Source-row and 4H-series boundary taxonomy (proposal only)

### Why the taxonomy must be layered

A source-row defect and a price-series segment boundary are different concepts. A record can be rejected for one feature family while remaining usable for another; a source-order defect can be repaired by chronological ordering without implying a market-time gap; and an incomplete candle can have valid OHLC geometry while still not representing a complete 4H observation.

The audit therefore separates:
1. **Source-row audit:** preserve every original record, source file/version, original row number, raw fields and parse/validation results before sorting, deduplication or filtering.
2. **Feature-family eligibility:** determine whether the row is valid for price, volume/flow or other fields independently.
3. **Chronological series construction:** establish unique UTC 4H slots and explicit continuous-segment IDs only after the source audit.
4. **Detector/indicator state:** apply the separately approved reset, warm-up and initialization rules to those segments.
5. **Outcome follow-up:** apply the separately approved censoring rule to an existing event whose entry or horizon encounters a boundary.

These layers must not be collapsed into one generic valid/invalid flag.

### Boundary and defect classes

| Class | Source/series meaning | Candidate price-series treatment | Volume/flow treatment |
|---|---|---|---|
| Missing expected 4H slot | No row exists for a grid slot | Segment boundary; do not bridge | Missing observation |
| Malformed row with parseable OpenTime | A source record exists but required fields/schema cannot be parsed or validated | Treat its expected slot as unavailable and start a new segment around it; preserve exact rejection reason | Independently mark unavailable |
| Malformed/unparseable timestamp | Row cannot be reliably assigned to a 4H slot | Source-integrity failure; do not silently infer where it belongs or bridge an unknown span | Unavailable |
| Invalid OHLC values or geometry | Price observation is unusable (non-finite/non-positive prices, or impossible candle geometry) | Reject the price candle and create a boundary at its known slot | Also unusable for candle-derived flow studies unless a separate field-only use is justified |
| Volume-only defect | OHLC and duration are valid, but base/quote volume or trade count is invalid | Candidate: retain the price candle in price-only series | Exclude that row from the affected volume/flow feature; do not impute |
| Shortened/partial interval | Valid-looking OHLC but CloseTime ends before the scheduled 4H interval ends | Candidate: do not treat as a full 4H bar; create a boundary before and after it for full-bar studies | Do not treat partial volume as full-interval volume |
| Missing/invalid CloseTime or duration metadata | Full interval cannot be established | Duration is unknown, not presumed full; candidate exclusion/boundary for full-4H research | Full-interval flow is also unknown |
| Overlong/impossible duration | CloseTime exceeds the expected interval or is otherwise inconsistent | Reject/quarantine pending source explanation; do not merge it into a full 4H segment | Same |
| Duplicate OpenTime | More than one source row claims the same interval | Preserve all duplicates; do not silently choose first/last or let a Map overwrite one. Candidate: quarantine that slot and make it a boundary unless authoritative deduplication evidence is approved | Same ambiguity |
| Off-grid OpenTime | Timestamp is not aligned to the UTC 4H grid, even if adjacent rows are exactly four hours apart | Candidate: reject/quarantine the off-grid slot and split the segment; a uniformly shifted file must fail the grid audit rather than pass on spacing alone | Same |
| Out-of-order source rows | File order differs from timestamp order, while timestamps may still be unique and valid | This is a source-order defect, not automatically a market-time boundary. Preserve original order; only sort after audit if all timestamps are unique and otherwise valid. Strict file rejection remains an alternative | Same |

The full-duration candidate for a Binance 4H kline is CloseTime = OpenTime + 14,400,000 - 1 ms, using the documented inclusive close-time convention. A row with valid OHLC but an earlier CloseTime is partial, not a full 4H candle. A missing or unparsable CloseTime is unknown duration, not evidence of a full interval. This duration rule remains a candidate contract pending approval.

A parseable invalid row and the missing slot it creates must be separately visible in the audit, but reconciliation must not double-count them as two independent rejected source rows. Report source-row counts and expected-grid-slot counts as different measures.

### Consequences for indicators, detector and outcomes

- A missing slot, invalid price candle, partial interval, unresolved duplicate, or off-grid candle is a candidate price-series boundary. ATR, Donchian, moving averages, regime features and any rolling feature must rebuild from valid observations inside the next segment; no lookback may bridge the boundary.
- The first valid detector evaluation after such a boundary requires a complete approved lookback inside the new segment. The D0/D1 post-boundary armed-state choice remains unresolved and must be applied only after the segment boundary is defined.
- The initial dataset left edge remains a separate left-truncated state-origin question, not an internal gap.
- An out-of-order file can potentially be restored to chronological order after recording the defect and proving timestamps are unique; it does not, by itself, prove missing market time.
- A volume-only defect should not break price-only continuity if the OHLC and full-duration checks pass. Volume/flow studies must exclude it. This is a proposed separation of eligibility, not a decision to accept questionable volume data.
- For an already-emitted event, a later boundary affects outcome follow-up/censoring under the still-unresolved first-touch Candidate A versus B. It must not retroactively erase the raw event or be confused with detector reset for future emissions.

### Source-specific audit confirmed

- scripts/run-baseline-spot-breakout-simulator.mjs (main blob d7d9950e3087cb84daf185a3caf2465c2425bdae) parses OpenTime and OHLCV, silently skips rows with fewer than nine fields or failed finite/positive checks, sorts accepted rows, and never reads CloseTime. Its finite-value gate includes volume, so a volume-only parse defect can remove a price row. Its detector resets on non-4H adjacent timestamps or a non-contiguous lookback, then skips that evaluation.
- scripts/run-regime-matched-random-benchmark.mjs (main blob dcf0e37d3367df236977f43b23f0237782b20b38) has the same essential parser limitation: accepted rows are sorted; CloseTime, full duration, OHLC geometry, duplicate identity and UTC-grid alignment are not validated. Its continuity rule is adjacent OpenTime spacing.
- The DOWN, trailing-exit, shared-capital and evidence-ablation historical parsers also use OpenTime-based continuity and do not enforce full-duration CloseTime. Their existing outputs remain records of their original data contract, not corrected full-candle results.
- scripts/run-candlestick-six-bar-breakout-test.py uses CSV DictReader, filters positive OHLC and non-negative volume, sorts by OpenTime and builds continuity from 4H spacing. It does not validate CloseTime/full duration or OHLC geometry.
- scripts/update-sol-up-forward-validation.mjs (main blob 99e5c61626f839dc396e659fb8331bd5e4d1e6a3) retains CloseTime but accepts rows based on parseable OpenTime and positive finite OHLC; it does not enforce expected CloseTime, OHLC geometry, duplicate source identity or a complete raw-row audit. It sorts incoming rows and checks 4H spacing from the last known OpenTime, which does not establish full duration. Its scheduled workflow remains unchanged.
- scripts/validate-binance-market-data.mjs (main blob 36196edcfc4ff3c8d6b205324df3dd5ec3f4a854) checks availability/shape of public depth-data sources; it is not a historical OHLCV candle validator.
- scripts/verify-binance-4h-candles.mjs is a selected-record source comparison, not a complete source-row/series validator. Its OpenTime-keyed Maps can overwrite duplicate keys and it does not establish full-file order, geometry, duration or continuity.

### Open policy choices — no selection made

1. Whether invalid/malformed price rows, partial candles, duplicates and off-grid timestamps all create hard segment boundaries, or whether any class has a separately justified recovery rule.
2. Whether duplicate timestamps are always quarantined as ambiguous, or can be reconciled only when independent source evidence proves equivalence.
3. Whether out-of-order but otherwise valid unique rows are sorted after audit or cause strict file rejection.
4. Whether volume-only defects preserve the row for price-only research while excluding it from volume/flow studies.
5. Whether unknown CloseTime is a hard exclusion for every 4H price study or whether any source can establish full duration independently.
6. How to treat a row whose OpenTime is parseable but whose other fields are malformed, including exact slot accounting and segment boundaries.
7. The D0/D1 detector reset policy after the resulting segments are frozen, and Candidate A/B censoring for existing event horizons.

No validator, parser, collector, workflow, data, event ledger, test, simulation, calculation or Pine code was changed or run. This taxonomy is a read-only source audit and proposal only; no data or detector policy is approved.

### DATA-01 volume/zero-duration clarification (2026-12-28)

- The single BTC zero-volume/zero-trade record in the audited snapshot is OpenTime 2017-09-06T16:00:00 UTC. Its OHLC fields are all 4619.43000000; its CloseTime is also 2017-09-06T16:00:00 UTC; base volume, quote volume and trade count are all zero.
- This record is not a clean volume-only defect. Its CloseTime equals OpenTime, so it has zero recorded duration and belongs to the partial/invalid-duration class before any volume-only classification. The volume-only candidate policy applies only after full-duration and OHLC validity have passed.
- The baseline and evidence-ablation parsers accept zero volume as finite; their OpenTime-only continuity checks see the expected 4H spacing around this row and do not detect its zero duration. Consequently, historical processing can treat it as a full price candle as well as a zero-volume observation. The risk is not confined to the volume feature.
- For corrected full-4H research, this row is a candidate invalid-duration boundary: exclude it from full-bar price and flow inputs, split the series around it, and rebuild rolling warm-up. This remains a proposed treatment, not an approved data-policy change.
- Do not describe the audited zero-volume count as one valid full-duration zero-volume 4H observation. The known record fails the duration check. No source data, historical result or workflow was changed or recalculated.

### Cross-script volume-field eligibility audit (2026-12-28)

- The historical JavaScript parser family (baseline, regime-matched, DOWN, trailing-exit, shared-capital and evidence-ablation) requires volume to be finite as part of row acceptance, but does not require it to be non-negative. A non-finite volume can therefore discard an otherwise price-valid row and interrupt price continuity; a negative finite volume would pass those parsers.
- The Python six-bar reader requires volume to be finite and non-negative. A negative or non-finite volume also removes the whole row from its price series.
- The SOL forward collector's parser retains volume fields but its acceptance filter checks only parseable OpenTime and positive finite OHLC; it does not enforce finite/non-negative base volume, quote volume or trade count. The current forward signal logic does not use volume as a feature.
- All these parsers accept zero volume (the JavaScript parsers because zero is finite; Python because zero satisfies its non-negative check; SOL because volume is not an acceptance condition). None validates full duration before acceptance, so the known BTC zero-volume/zero-duration row passes each relevant price parser.
- The independent snapshot audit found no negative, blank or non-finite base/quote volume rows; one zero-volume/zero-trade BTC row was found, and that row is the zero-duration record documented above. Thus the parser-policy differences are real code-contract differences, but no negative/non-finite volume row was found in this snapshot to quantify their historical effect.
- Corrected architecture should validate price eligibility and volume/flow eligibility independently after duration and row integrity are established. Do not infer that historical volume results used a consistent volume-quality policy across all scripts. No results were recalculated.

### Zero-duration BTC row — downstream feature pathways (source audit only)

The 2017-09-06 16:00 UTC row is accepted by the historical parsers and is not isolated to the volume feature:

- Baseline breakout detector: its high/low can enter subsequent prior-N Donchian channels; its close is also available as a detector evaluation close. The parser does not read CloseTime.
- Regime-matched benchmark: the row enters the Wilder true-range, directional-movement, ATR, DI/ADX and relative-ATR calculations. Regime labels are read at the signal index, so the same-candle conditioning caveat remains separate and unchanged.
- Evidence ablation: the row enters ATR/relative-ATR and Donchian calculations; its zero range affects candle-body/range feature handling; its zero volume can enter the preceding-20-volume mean for later events, and it can be the current signal candle's volume numerator.
- Trailing-exit research: the row enters ATR(14) and Donchian calculations; ATR at a signal index is used by the historical initial-stop calculation.
- DOWN reversal and shared-capital studies: their parsers retain the row; it can enter the lower/upper Donchian and regime/ATR-derived context used by those studies.
- Python six-bar study: its parser retains the zero-volume row (zero is non-negative) and the OHLC series can feed candle-pattern and trend calculations; it does not validate duration.
- These are source-path consequences only. No event was identified as affected, no rolling values or trades were recalculated, and no result delta is known. Do not infer the magnitude or direction of historical bias from this source inspection.

## 2026-12-28 — Shortened/invalid-duration candles and first-touch population pathways (read-only; policy open)

### Scope and implementation boundary

A recursive main-branch source-tree inspection found no dedicated first-touch, ATR-target, target-reach or barrier-outcome implementation. The historical baseline and ablation studies use fixed-horizon close-to-close/entry-open trade returns; they are not first-touch outcome ledgers. Historical first-touch figures (378-event and rebuilt 376-event versions) remain exploratory and unreproducible from a recovered event ledger/generator. The analysis below therefore maps the documented proposed first-touch contract onto the verified source/data behavior; it does not claim that a first-touch implementation currently exists.

### Why OpenTime continuity is insufficient

All 21 BTC shortened records and the six shared ETH/SOL/BNB shortened timestamps identified in the prior DATA-01 audit retain normal 4H OpenTime grid positions. Historical parsers ignore CloseTime and sort by OpenTime. Historical continuity tests compare only adjacent OpenTime differences with four hours. Consequently, a shortened row can pass both parser acceptance and continuity checks as if it were a complete 4H bar.

The consequence is not confined to the candle's own outcome range. A partial row may affect every downstream role that consumes its OHLC:
- prior-N Donchian high/low and therefore the breakout boundary for later signals;
- the partial row's own close as a detector evaluation close, potentially creating or suppressing a raw event;
- ATR true range and subsequent Wilder-smoothed ATR values;
- ATR/relative-ATR, DI/ADX and regime features;
- entry and outcome-candle OHLC if the row falls after a signal;
- any candle-pattern, wick, body, MAE/MFE or stop logic using its incomplete range.

No affected signal, entry or outcome was reconstructed or counted. The magnitude and direction of any historical effect are unknown.

### First-touch stage-by-stage implications

| First-touch stage | How a partial/invalid-duration row can enter under historical OpenTime-only parsing | Corrected research implication (candidate, not approved) |
|---|---|---|
| Source/price-row validity | Row passes finite positive OHLC tests; CloseTime is ignored | Validate full duration before it is eligible as a completed 4H price candle |
| Segment membership | Adjacent OpenTimes are exactly 4h, so continuity remains true | A partial/invalid-duration row must not be silently bridged; segment treatment needs approval |
| Detector lookback | Partial high/low can enter the previous-N channel | No Donchian lookback may include an unapproved partial bar |
| Signal candle | Partial candle's last observed close can be treated as a completed 4H close | A partial bar cannot be treated as a completed-close detector evaluation |
| Raw event ledger | A breakout emitted from or influenced by the partial bar may be counted as an ordinary raw event | Preserve source evidence and rejection reason; do not promote the partial-bar evaluation to an eligible completed-bar event |
| Split assignment | Split bounds use candle OpenTime; they do not test whether the interval is complete within the split | Signal timestamp can assign the event, but full entry/outcome interval containment must be independently validated |
| Next-open entry | A row at i+1 supplies its open even if its interval is partial | The open is an observed price, but the associated outcome candle is incomplete; entry-price availability and outcome-path validity must be separate flags |
| ATR reference | Historical ATR code resets only on OpenTime gaps; a partial bar can contribute its abbreviated true range and alter later smoothed ATR | ATR must be rebuilt from approved full-duration bars within a segment. Proposed ATR[i-1] is still contaminated if any contributing prior bar is partial |
| Outcome horizon | Partial row can pass isContiguous/contiguous because its OpenTime is on-grid | A fixed-H complete-case path must require every outcome candle to be full-duration and valid |
| First-touch label | A partial candle's observed high/low may show a touch, while absence of a touch says nothing about the unobserved remainder | Apply the approved censoring estimand; never label an incomplete no-touch candle as N |
| Random schedule eligibility | Existing random benchmark gates also use OpenTime spacing and may admit the same partial rows | Actual and random candidates must share the corrected, timestamp-specific full-duration and segment gates |

### Entry candle versus full-duration outcome validity

The candidate entry reference is the open of candle i+1. That opening print may be observed even when the candle later ends early. It is therefore important not to conflate:
1. whether the next-open entry price is observed and usable as a reference;
2. whether the entry candle's complete high/low path is observed;
3. whether the entire H-candle fixed outcome window is complete.

Under a fixed-H complete-case policy (Candidate A), the entry candle and all H outcome candles must be valid full-duration observations; otherwise the event is excluded from the fixed-H outcome denominator with a specific reason. This remains the simple uniform-window candidate.

Under a stopping-time policy (Candidate B), a unique first touch already observed before a later interruption may remain classifiable; an interruption before any touch right-censors the unresolved event. If the partial candle itself contains exactly one barrier touch in its observed range, that touch is known to have occurred before the recorded interruption. If neither barrier is observed, follow-up is censored at the partial interval's end, not N. If both barriers are inside the same observed candle range without a previously resolved touch, retain U ambiguity under the OHLC-only classifier. This candidate still requires an explicit time-to-event/competing-risk or censoring-adjusted estimand; it is not a fixed-H four-category result by simply dropping unresolved events.

A partial signal candle is different: because the proposed signal requires a completed 4H close, its detector evaluation itself is not valid. A later partial outcome candle affects follow-up/censoring for an already-valid raw event; it must not retroactively rewrite the event.

### Split-boundary and random-candidate consequences

- The signal timestamp assigns the event to a chronological split, but timestamp membership alone does not prove that the signal, next-open entry and complete outcome window are inside that split.
- A partial candle near a split boundary can have an OpenTime inside the split while its scheduled interval extends beyond the split or its actual observation ends early. Full-duration and same-split checks are separate gates.
- Under Candidate A, every entry/outcome candle must be full-duration, continuous and contained in the event's split. Split-crossing events remain raw detector events but are not classified in that split's fixed-H denominator.
- Under Candidate B, split edges are censoring boundaries for unresolved follow-up; an already-observed unique touch before the edge is a known event time, but cannot be mixed naively with full-H complete cases.
- Random schedule candidates must use the same per-timestamp full-duration, segment, ATR, entry, horizon and split gates as actual events. Applying identical but flawed OpenTime-only gates to both schedules does not repair the underlying validity defect.
- Existing random schedules that enforce non-overlap answer a different population question from the proposed overlapping per-signal first-touch population. The full-duration correction does not resolve that separate sampler/estimand mismatch.

### ATR contamination details

The historical trailing-exit ATR(14) computes true range from each accepted row and resets only when adjacent OpenTimes are not four hours apart. The evidence-ablation and regime calculations likewise use OpenTime-based continuity. A partial candle therefore contributes an abbreviated high-low/previous-close range as though it were a full 4H true range; Wilder smoothing carries that contribution into later ATR values. A proposed pre-signal ATR[i-1] anchor avoids using the signal candle itself but does not remove contamination from earlier partial bars in the ATR seed/smoothing history. Full-duration segment validation must precede ATR initialization, and ATR warm-up must restart within each approved segment.

### Required event-ledger reconciliation fields

For every raw event, preserve:
- source file/hash, original row provenance, source-row validation status and exact rejection reason;
- segment ID and the exact boundary reason preceding each feature/outcome row;
- signal row full-duration/geometry status and detector-evaluation eligibility;
- lookback rows' full-duration/geometry status and ATR seed/history validity;
- next-open reference availability separately from entry-candle full-range validity;
- each horizon candle's duration, OHLC and segment status;
- split containment of signal, entry and each outcome interval;
- first-touch state before/inside/after a partial or invalid interval, censor timestamp/reason, and Candidate A/B disposition;
- random-candidate eligibility under the identical timestamp-specific gates.

Reconciliation must retain raw detector events even when measurement eligibility fails. It must distinguish: invalid signal candle, invalid lookback, missing/invalid next-open row, invalid ATR reference, partial/invalid horizon row, split crossing, observed F/A/U, completed no-touch N, and right-censored unresolved follow-up. None of the invalid/censored cases may be relabelled N.

### Open choices — still no selection

1. Confirm the full-duration CloseTime contract and whether all six shared and 21 BTC shortened rows are hard price-series boundaries.
2. Decide treatment of a partial row's observed open and any observed pre-interruption touch under the first-touch estimand.
3. Approve Candidate A complete-H eligibility or Candidate B stopping-time/censoring estimand before any labels are rebuilt.
4. Approve the rule for partial intervals at split boundaries and same-split full-window containment.
5. Freeze the segment policy before choosing D0/D1 detector re-arming and ATR warm-up.
6. Define whether next-open entry availability is recorded even when the entry candle's range is incomplete.
7. Apply identical full-duration and split gates to actual events and random candidates; do not assume this establishes exchangeability.

No first-touch labels, raw-event counts, ATR values, affected-event lists, backtests, simulations, calculations, scripts, validators, workflows, market data or Pine code were created or changed. This is a source-path and estimand audit only; all corrected treatment remains proposal-only.

### Source-boundary position and raw-event retention precedence (proposal refinement)

A partial/invalid row's position relative to an event determines which population it affects. This prevents the phrase "retain every raw event" from being misapplied to detector evaluations that were never valid.

| Defect location | Detector opportunity / raw event | Measurement eligibility for an otherwise valid earlier event |
|---|---|---|
| Partial/invalid row in the detector signal candle | No valid completed-4H detector evaluation under the proposed full-bar contract; do not create a raw event from its partial close | Not applicable to an event generated on that row |
| Partial/invalid row inside the detector's prior-N lookback | No valid detector opportunity until a complete lookback is rebuilt inside the next approved segment; do not create a raw event using that row | Not applicable unless it also lies in an earlier event's entry/outcome path |
| Partial/invalid row outside Donchian lookback but inside ATR reference history | A Donchian raw event may still be valid only if the shared price-segment policy permits independent feature-family segments; if partial rows are hard price boundaries, the detector also requires fresh lookback | ATR target scaling is unavailable until ATR is validly rebuilt; preserve the raw event and record ATR-stage failure if ATR is not part of the detector |
| Valid raw event followed by invalid/missing next-open entry row | Raw event remains in the raw ledger | Entry-reference stage fails; do not classify as N |
| Valid raw event with observed next open but partial entry candle | Raw event remains; open-price availability and full entry-candle range validity are separate | Candidate A excludes the incomplete outcome path; Candidate B can only retain a known unique touch observed before interruption, otherwise censor |
| Valid raw event with partial/invalid row later in H window | Raw event remains | Candidate A excludes if any required H row is incomplete; Candidate B retains an earlier known unique touch, otherwise right-censors at the boundary |
| Valid raw event with boundary only after its Hth outcome candle | Raw event remains | No effect on that event's already-complete H-window, provided all H rows were valid and within split |

The shared price-series boundary policy is upstream of both Donchian and ATR. The third row in the table is therefore conditional: independent feature-family segments could preserve detector validity while ATR is unavailable, but a hard price-series boundary invalidates both feature histories until their respective warm-ups are rebuilt. This dependency must be explicit in the approved validator/feature contract.

The raw-event population must therefore be defined as emissions from valid detector opportunities, not every hypothetical close crossing visible in an unvalidated file. Source rows rejected before detector evaluation remain in the source audit and opportunity-exclusion ledger; they are not raw emissions. Once a valid detector emission exists, later split, entry, ATR or outcome failures must not erase it.

### Primary exclusion/censor reason precedence

For each valid raw event, record all relevant stage flags, but assign one primary terminal measurement disposition using the first failed required stage in the frozen protocol. Candidate ordered sequence:
1. split membership / signal-time assignment;
2. next-open entry row and entry reference;
3. approved ATR reference availability and validity;
4. entry/outcome segment and full-duration path validity;
5. same-split H-window containment;
6. outcome classification or right-censoring under the selected estimand.

This is a proposed reporting order, not a final choice of whether split is checked before entry or ATR. The implementation must not double-count one event as several independent exclusions; secondary diagnostics may retain multiple failure flags. Under Candidate B, a known F/A/U touch before a later boundary is not overridden by that later boundary; unresolved follow-up is censored at the first boundary. Under Candidate A, any required incomplete row makes the fixed-H path incomplete even if a barrier was touched earlier.

No event-level dispositions were reconstructed. This refinement changes only the proposed population/ledger specification, not historical results or code.


## 2026-12-28 — Price-series boundary versus feature-family readiness (architecture proposal; not approved)

- Audited the exact baseline Donchian detector, regime-matched Wilder ATR/+DI/-DI/ADX/relative-ATR calculation, evidence-ablation ATR and relative-ATR feature code, and the six-bar parser/segmentation path. The source implementations currently use OpenTime continuity as their principal series boundary and do not validate full candle duration; the historical parsers also silently filter rows before sorting. This section describes a corrected design candidate, not current source behavior.
- **Candidate architecture: one validated price-series segment for all OHLC-derived features, with independent feature readiness inside that segment.** A price-integrity defect (missing 4H slot, invalid/partial/unknown-duration OHLC row, invalid geometry, unresolved duplicate or off-grid timestamp) terminates the shared price segment. No OHLC-derived feature may bridge that boundary. The exact validation policy and boundary classes remain proposals and require approval.
- Donchian readiness is finite-window: an evaluation requires a completed valid signal candle and the full preceding N valid, contiguous candles within the same price segment. After a boundary, it becomes eligible when that local lookback is rebuilt. This does not imply ATR is ready at the same index.
- Standalone Wilder ATR readiness has its own seed requirement (the audited code seeds from 14 true-range observations). Its recursive smoothed state must restart at every price boundary; it cannot skip a defective OHLC observation and retain the old state as if the sequence were intact. A pre-signal ATR reference must be available from this restarted in-segment state. ATR[i-1] avoids using the signal candle's own TR but does not cure contamination from earlier rows in the same invalid segment.
- Regime features have additional readiness beyond ATR: the audited regime implementation also seeds/smooths directional movement and ADX, then requires a prior history of 20 ATR observations for relative ATR. These are separate feature-readiness gates, not separate price-series segment identities. Do not assume the first valid Donchian evaluation also has valid ADX/relative ATR.
- **Volume/flow is a separate quality stream, not a separate OHLC price stream.** A row with valid full-duration OHLC but defective volume may remain eligible for price-only Donchian/ATR calculations while being unavailable to volume/flow features. Volume-derived rolling features must independently establish their required valid observations and must not silently treat a missing/invalid volume value as zero or bridge it without a declared rule. A zero-duration or partial row is a price-integrity defect first, not a volume-only defect.
- This design avoids two opposite errors: (1) invalidating all price features for a volume-only defect; and (2) allowing one OHLC-derived feature to bridge a price defect while another resets, without an explicit dependency rationale. It also avoids forcing every feature to share one warm-up length: segment identity is shared, readiness is feature-specific.
- Alternative considered: fully independent Donchian and ATR price segments. This could preserve a finite-window Donchian after an ATR-specific computational failure, but the audited data defects are properties of the underlying OHLC observation, not of ATR alone. Letting Donchian include or bridge a partial/invalid OHLC row while ATR rejects it would create inconsistent price histories and complicate event/ATR eligibility. A genuinely feature-specific calculation failure may be recorded as a feature-unavailable state without redefining source price validity; no such exception is currently established.
- Dependency implications: a Donchian raw event can exist when the Donchian lookback and signal candle are valid, even if a downstream ATR projection/barrier is not yet ready, provided the event detector itself does not depend on ATR. Preserve that raw emission and mark the ATR-dependent measurement unavailable; do not delete or relabel the raw event. If a price-integrity boundary lies inside the Donchian lookback, no valid detector opportunity exists until the full lookback rebuilds. If it lies in ATR history, the shared price segment restarts both price feature histories, with their distinct readiness clocks.
- This architecture is a candidate dependency contract only. Open decisions include exact invalid-row/duplicate/off-grid policy; whether unknown CloseTime means invalid duration; detector armed-state reset policy (D0/D1); initial dataset-origin state; equality/precision; ATR seed convention and minimum readiness; and whether any additional stabilization period beyond the exact seed is justified. Do not invent a finite “forgetting” period for Wilder smoothing: after reseeding, the chosen initialization convention and its readiness rule must be explicit.
- No feature values, event populations, first-touch labels, ATR values, counts, simulations, tests, scripts, validators, workflows, market data or Pine code were created or changed. No architecture or formula is approved.

## 2026-12-28 — Exact post-boundary feature warm-up clocks (source-derived; policy open)

- Derived symbolic first-ready indices from the audited loop order; this is source arithmetic, not a market-data calculation or an approved ATR convention. Let a new validated price segment begin at row index s, and let N be the Donchian lookback.
- **Donchian:** the first valid evaluation is at i = s + N. Its prior-N channel uses rows s through s+N-1; row s+N is the completed signal candle. Thus it requires N full in-segment prior candles plus the current full signal candle. The signal candle is excluded from the channel.
- **Wilder ATR(14):** the segment's first row s has no in-segment previous close, so the loop skips TR at s. The first TR observation is at s+1; the 14th is at s+14. In the audited seed implementation, the first ATR output is therefore at s+14. A pre-signal ATR[i-1] reference is first available to a signal at i = s+15. Using ATR[i] instead first becomes possible at i = s+14, but it includes the signal candle's TR and is a different anchor convention; neither is approved for first-touch barriers.
- **Regime ADX and relative ATR:** the audited regime code's first 14-period smoothed TR/+DM/-DM state is available at s+14. It then needs 14 DX observations, at s+14 through s+27, for its first ADX output at s+27. Relative ATR requires 20 prior ATR outputs: indices s+14 through s+33. Its first value is at s+34. Since both ADX and relative ATR are required for a regime label, the first regime label in this implementation is s+34. If regime conditioning is required to be strictly pre-signal and uses regimes[i-1], the first eligible signal index is s+35. Using regimes[i] is available at s+34 but conditions on the completed signal candle and is not the same estimand.
- **Volume ratio:** the ablation source uses current signal-candle volume divided by the mean of the previous 20 row volumes. A valid ratio requires all 20 prior volume observations and current volume to be flow-valid under a future approved contract. The current source checks finiteness but not non-negativity in its JavaScript parser; the volume-only quality gate is not implemented. Donchian N>=20 plus price continuity does not prove the 21 volume values are valid.
- These clocks show why one shared readiness flag is insufficient. A detector opportunity may be Donchian-ready while ATR or regime context is not; the raw Donchian event should remain separately recorded if emitted, with downstream ATR/regime fields marked unavailable. If the target/barrier definition requires ATR, measurement eligibility must separately fail or wait under an explicitly selected protocol; it must not silently substitute another ATR anchor.
- No extra ATR stabilization/settling bars are inferred from the source. Wilder smoothing's seed and subsequent recursion are exact source semantics; any additional burn-in is a separate proposed methodology requiring rationale and approval.
- No data rows, event indices, labels, ATR values, counts, tests, simulations, scripts, validators, workflows, market data or Pine code were created or changed. First-touch ATR anchor and all readiness policies remain unapproved.


## 2026-12-28 — ATR reference and actual/random eligibility symmetry audit (read-only; choices open)

### What the current regime-matched source actually conditions on

- Re-read `scripts/run-regime-matched-random-benchmark.mjs` at source blob `dcf0e37d3367df236977f43b23f0237782b20b38`. Its `calculateRegimes(rows)` calculates true range, +DM/-DM, Wilder-smoothed ATR/DI/ADX, and relative ATR using the current row `i` against row `i-1`; it writes `result[i]` only after processing row `i`. Thus `regimes[i]` includes the completed signal candle's OHLC, including its true range and directional movement.
- Both `actualStarts` and `candidatesFor` use `regimes[i]`. The actual signal and its random alternatives are therefore classified with the same current-row convention. This avoids an actual-versus-random code-path mismatch, but it makes the conditioning variable contemporaneous with the signal candle rather than strictly known before the signal candle began.
- This is not future leakage: the signal candle is complete when the breakout close is known. It is nevertheless a post-signal/at-signal conditioning choice for the question “does the trigger add information beyond the pre-existing market state?” Signal-candle range, close and directional movement contribute to both the trigger and the regime label. Matching on that label can condition on part of the trigger candle itself and alter the estimand. The source's own report describes the regime as available at the completed signal close; that wording is accurate, but should not be mistaken for pre-signal conditioning.
- A strictly pre-signal alternative would use `regimes[i-1]` for both actual and random timestamps. Source-derived readiness then moves the first usable signal index one row later than the current-row convention (s+35 rather than s+34 after a clean segment start s). This is a different benchmark definition and must be run as a separately named sensitivity only after authorization; do not rewrite historical results as if they used it.

### ATR anchor is a separate decision from regime timing

- The regime benchmark's `atr14` is calculated at row i and used in the relative-ATR regime label at i. Its current-row relative ATR is `ATR[i] / mean(ATR[i-20..i-1])`; it is not a first-touch barrier implementation.
- For a future first-touch barrier attached to a completed signal at i and next-open entry at i+1, the audited Wilder ATR implementation first offers a pre-signal reference as `ATR[i-1]`; `ATR[i]` includes the signal candle's TR. These are distinct anchor estimands, not interchangeable implementation details. `ATR[i-1]` also remains contaminated if an earlier partial/invalid candle was accepted into the recursive history; the validated-segment contract must precede ATR initialization.
- No formula in the governing PDF selects either anchor. No anchor, barrier distance, ATR seed policy, or regime-conditioning convention is approved. Do not calculate or rebuild first-touch outcomes until the user approves the missing methodology.

### Actual-versus-random gate comparison in the existing regime benchmark

The audited source applies the following shared timestamp-level gates:

1. regime label exists at timestamp i;
2. the prior-N Donchian window plus signal row is contiguous (`i-N..i`);
3. the signal/entry/outcome path is contiguous (`i-1..i+horizon`);
4. the timestamp lies inside the split's usable bounds and has enough remaining horizon;
5. entry open at i+1 and exit close at i+horizon are positive (already implied by the parser's positive-OHLC filter in the current code).

- `actualStarts` adds the direction-specific raw detector-event condition and enforces the one-position-at-a-time schedule. `candidatesFor` deliberately does not require a Donchian event or direction: it forms the alternative-timing pool from otherwise eligible timestamps. This is the intended conditional timing comparison, not a claim that every random candidate is a detector event.
- Every accepted actual timestamp satisfies the generic candidate timestamp gates, so it is present in the random candidate pool under the current implementation. The actual schedule and candidate pool use the same `regimes[i]` label. The DP sampler preserves the actual chronological label sequence and uses the same non-overlap spacing rule; its next-candidate index is the first candidate with index at least current index + horizon. `actualStarts` uses `i < busy` as the rejection test and sets `busy = acceptedIndex + horizon`, so the two paths permit the same boundary spacing (next start at i+horizon).
- This establishes code-level gate symmetry for the current non-overlapping fixed-horizon benchmark, not exchangeability, and not eligibility symmetry for a future first-touch protocol. Parser filtering/sorting, OpenTime-only continuity, and absent CloseTime/full-duration checks remain common upstream defects; applying the same flawed gate to both sides does not repair them.
- The existing non-overlap rule is integral to this benchmark's one-position-at-a-time estimand. It must not be carried into the primary per-signal first-touch population by default. For overlapping first-touch events, the actual event ledger and random schedule must instead use the same full event population and exact per-event measurement gates without the portfolio busy/cooldown restriction, unless a separately approved execution-population question is being tested.

### Audit conclusion and unresolved choices

- Existing benchmark: actual and random timestamps share the same current-row regime convention and generic continuity/horizon/price gates; actual events are a direction-specific subset of the candidate timestamps; schedule spacing is matched.
- Limitation: `regimes[i]` includes signal-candle information. This answers a contemporaneous-regime-conditioned timing question, not the cleaner pre-signal-state incremental-trigger question. Preserve historical outputs under their original definition.
- First-touch: no implementation exists in the inspected source. Its ATR anchor, full-duration segment policy, Candidate A versus Candidate B censoring estimand, overlap policy, and pre-signal versus contemporaneous regime conditioning remain unapproved. Actual and random eligibility must be specified at the same timestamp and event level once those choices are approved.
- No market-data values, event populations, labels, ATR values, counts, benchmark runs, calculations, tests, simulations, scripts, validators, workflows, market data or Pine code were created or changed. This was a source-only audit and documentation update.

## 2026-12-28 — First-touch actual/random eligibility contract audit (design specification; not approved)

### Eligibility must be defined before outcomes are inspected

- The random comparison is a conditional timing benchmark: actual raw detector events are compared with alternative timestamps that could have served as measurement opportunities under the same source-data, feature-readiness, entry-reference and follow-up rules. Random candidates are not required to be Donchian breakouts; requiring that would compare breakouts with other breakouts and remove the trigger contrast. They are assigned the actual event's direction and matched context as part of the schedule label.
- Keep three populations separate: (1) all valid detector raw emissions, including those later unavailable for measurement; (2) measurement-eligible actual events after applying the chosen outcome-observation contract; (3) random candidate timestamp slots that satisfy the identical outcome-independent measurement gates. Do not silently drop a raw event from the event ledger because a later gate fails.
- For a direction-specific event, the candidate timestamp must have a completed, valid signal candle and valid prior Donchian history, a valid next-open entry reference, the approved ATR reference if the barrier uses ATR, the approved pre-signal regime context if matching on regime, and the required split membership. These are source/feature gates, not outcome labels. Actual and random candidates must use the same selected ATR anchor, regime index, and readiness definitions.
- Actual event timestamps must be members of the random candidate pool under the generic gates. If an actual event fails a required gate, it remains in the raw-emission ledger with the precise failure stage but cannot be represented as a measurement-eligible actual observation. A mismatch is a protocol/data-integrity failure, not permission to relax the random pool or replace the actual event silently.

### Direction, chronology and overlap

- Preserve the actual chronological event sequence. A random schedule should match the actual sequence's event count and the ordered direction/context labels (for example, direction plus approved regime label), while choosing alternative eligible timestamps. Do not independently sample UP and DOWN schedules if that can allow two hypothetical events at the same timestamp when the actual combined event stream has at most one event per valid candle.
- A candidate slot is a timestamp that can be assigned the direction required by the corresponding sequence position and has all generic gates for that direction. The sampled schedule must use strictly increasing, unique timestamps. A timestamp cannot be selected twice in one combined schedule. The actual sequence's direction and regime labels are fixed; random timestamps supply alternative times, not new labels.
- The current DP benchmark's horizon spacing (next index at least selected index plus horizon) models one-position-at-a-time fixed-horizon trades. It must be removed from the primary per-signal first-touch schedule if the target estimand includes every measurement-eligible raw event, including overlapping outcome windows. The no-spacing exact-count/exact-label chronological schedule recurrence already documented is the relevant candidate design. Do not implement it without approval and feasibility/numerical diagnostics.
- If the research question instead concerns executable positions, create a separate execution population with an explicit position-availability/cooldown rule. Do not mix that constraint into the primary signal-quality population. Overlap does not mean same timestamp duplicates; it means distinct chronological events may have intersecting future outcome windows.

### Candidate A versus Candidate B changes eligibility fundamentally

- **Candidate A (fixed-H complete-case):** require the entry reference and every one of the H outcome candles to be valid, full-duration, same-segment and within the signal's assigned split before an event or random timestamp enters the measured comparison. This gate can be assessed from data availability/validity without using whether F/A/U/N occurred. Any incomplete path is excluded from the fixed-H measured denominator with an explicit censor/incomplete reason; it is not N. This defines a complete-case estimand and may select a non-representative subset if path completeness is associated with market conditions or event type. Actual and random candidates must use the same completeness gate.
- **Candidate B (stopping-time/right-censored):** do not require the full H window in advance. Include an otherwise eligible signal/entry opportunity, observe the path until a unique F or A touch, an ambiguous U, the H boundary, or the first invalid/missing/partial/split boundary. A known unique touch before a later boundary remains observed; unresolved follow-up is right-censored at the boundary and is not N. Both actual and random schedules require the same follow-up observation rules. The analysis must use a declared time-to-event/competing-risk or justified censoring-adjusted estimator; it cannot simply discard censored cases or code them as no-touch. No independent-censoring assumption is established. Candidate B therefore remains unimplementable until the censoring estimand and estimator are selected.
- Neither Candidate A nor B is universally correct. A answers a complete-path conditional question; B targets a time-to-first-touch process but requires stronger event-time and censoring machinery. The PDF does not settle this choice.

### Split, segment and look-ahead boundaries

- Assign the split by signal timestamp, but require the entry and every outcome observation used by the selected candidate to remain in that same split. A signal near the split end is not eligible for Candidate A if its full H path crosses the boundary. Candidate B may retain observed pre-boundary unique touches and censor unresolved follow-up at the boundary, if that is the selected estimand. Do not use post-split candles to complete a prior-split outcome.
- A valid completed signal candle is required for the raw detector emission. A partial/invalid signal candle cannot generate a valid raw event. A partial/invalid prior lookback row means no valid Donchian opportunity until the full lookback rebuilds. A later partial row affects follow-up according to Candidate A/B but does not retroactively invalidate an already valid raw emission unless the approved shared price-segment architecture defines a prior boundary.
- A next-open price reference is a separate gate from full validity of the entry candle's subsequent high/low range. The open may be observed even when the entry candle is later shortened. Candidate A requires a complete valid entry/outcome path; Candidate B can only use a touch if the barrier was uniquely observed before interruption under the chosen open-first/OHLC rule, otherwise censor.
- ATR and regime readiness must be determined without looking into future outcome bars. If ATR anchor is pre-signal ATR[i-1], it must be calculated only from validated in-segment history ending before signal candle i. If regime matching is pre-signal, use regimes[i-1]. If either contemporaneous convention is selected instead, it must be explicitly named and applied identically to actual and random timestamps; do not describe it as pre-signal.

### Feasibility, diagnostics and estimand safeguards

- Before drawing schedules, verify every actual measured event is in the generic candidate pool with the same timestamp, direction slot and context label. Verify timestamps are unique and strictly increasing, the sampled event count and ordered labels exactly match the actual sequence, and all selected candidate slots satisfy the same source/feature/split/follow-up gates.
- A zero-feasible schedule is a protocol inconsistency. Very small feasible support or severe concentration of candidates in a few segments/regimes makes the benchmark inconclusive; do not loosen gates, change the actual event sequence, or reclassify outcomes to manufacture support. Report feasible schedule support, candidate counts by context/segment/split, and draw/numerical diagnostics before interpreting a benchmark.
- The candidate pool must not be filtered by future return, barrier touch, favourable/adverse outcome, MAE/MFE, or any other result being tested. For Candidate A, full-path validity may be a gate, but the future price direction/label may not. For Candidate B, incomplete follow-up is handled as censoring, not a reason to remove the timestamp.
- A matched random schedule is not proof of exchangeability. Matching only on regime labels controls only the declared context dimensions; residual differences in calendar clustering, segment availability, volatility, market-wide shocks, and serial dependence remain. Preserve segment and chronological structure in the sampling/uncertainty design. Random timing benchmarks are not causal identification by themselves.
- No ATR anchor, regime timing, Candidate A/B choice, split policy, schedule sampler, or estimator is approved. This is a protocol audit and design specification only. No market data, event populations, outcomes, calculations, counts, schedules, simulations, tests, scripts, validators, workflows or Pine code were created or changed.


### 5.10 First-touch Candidate B: censoring and competing-risk requirements (read-only audit; no estimator selected)

- Candidate B is a discrete-candle time-to-first-event problem, not a fixed-H binary classification with missing rows silently discarded. Follow-up begins at the declared next-open entry reference; outcome intervals are the subsequent eligible 4H candles through H. Within each candle, the protocol's open-first then OHLC-range rule determines whether a unique event is observed. OHLC does not identify the exact intrabar event time.
- Favourable (F) and adverse (A) first touches are mutually exclusive competing event types. A unique F removes the opportunity from the risk set for later A, and vice versa. Estimating favourable-touch probability while treating A as ordinary independent right-censoring would overstate or otherwise distort the cumulative probability of F. A discrete-time competing-risk cumulative-incidence estimator is a natural candidate family; cause-specific hazards answer a different question and do not by themselves equal cumulative incidence.
- Same-candle dual-barrier ambiguity (U) is a distinct unresolved outcome: OHLC cannot establish which barrier occurred first. It must be terminal at that candle; later candles cannot resolve or overwrite it. One defensible reporting candidate is to preserve U as a separately reported third terminal cause alongside F and A. Other treatments (bounds or sensitivity allocations) would be separate proposals. U must not be silently assigned to F/A or treated as ordinary independent censoring.
- A full H path with no F/A/U is an observed no-touch-by-H result (N), i.e. administrative end of follow-up at H. An invalid/missing/partial/split boundary before H is right-censoring only when no terminal F/A/U has already been observed. A unique F/A touch before a later boundary remains known. A U touch remains ambiguous and terminal. Censored unresolved paths are not N.
- Candidate estimators include discrete-time Aalen–Johansen/cumulative-incidence methods for competing risks, cause-specific discrete hazards, and censoring-adjusted approaches such as inverse-probability-of-censoring weighting. They answer different estimands and require explicit assumptions. IPCW requires a defensible censoring model using information available before censoring, conditional independent censoring given those covariates, and positivity; weighting cannot repair unmeasured informative censoring. No estimator is selected or approved.
- Non-informative censoring is not established here. Data gaps, shortened exchange candles, split boundaries and source interruptions may be associated with calendar periods, exchange conditions, volatility or market stress. If censoring depends on unobserved path/outcome after conditioning, the desired event probability is not point-identified from the observed paths alone. A future protocol may need censoring diagnostics, sensitivity analysis or bounds; simply labelling the observations right-censored does not solve the problem.
- Actual and random schedules must use identical censoring definitions and estimator inputs. Candidate timestamps must be selected without conditioning on future follow-up completeness, barrier outcomes or future market behaviour. If censoring rates/context differ between actual and random timestamps, pre-signal matching and/or a justified conditional censoring model must address that difference; future censor status must not be used to cherry-pick random candidates.
- Overlapping event windows and common market shocks make event rows dependent. Uncertainty for actual-versus-random comparisons must preserve the paired schedule construction and relevant calendar/segment clustering; treating every event as independent will generally understate uncertainty. The resampling unit and block design remain unselected and require separate justification.
- Time origin, candle-indexed event time, entry-candle treatment, U handling, horizon N, split-boundary censoring, censoring covariates/model, estimator, uncertainty method and sensitivity/bounds are all open protocol decisions. This audit does not approve Candidate B or any formula.


### 5.11 First-touch uncertainty: schedule-null variation versus historical-sample uncertainty (read-only audit)

- Two different uncertainty questions must not be conflated. **Schedule-null variation** asks how the chosen statistic behaves across alternative eligible timestamp schedules, conditional on the observed market history, actual event sequence and candidate-pool rules. **Historical-sample uncertainty** asks how the estimated first-touch quantity or actual-versus-null contrast would vary across comparable market histories. A large random-schedule distribution is not a confidence interval for historical generalization; a bootstrap interval is not a substitute for a correctly specified conditional schedule null.
- The existing 5,000-schedule regime-matched benchmark samples uniformly from its feasible non-overlapping schedules using dynamic-programming counts. Its tail area is conditional on that candidate universe, label sequence, spacing rule and observed price paths. For first-touch, any sampled-schedule tail probability would likewise be conditional on the actual ordered direction/context sequence and eligible timestamp pool. It is a descriptive benchmark unless the schedule-generation mechanism and exchangeability assumptions justify formal randomization-test language. Deterministic detector timestamps are not automatically randomized assignments.
- Monte Carlo error in a sampled schedule tail area is a third, narrower quantity. If schedules are sampled rather than exhaustively enumerated, report draw count, exceedance count, seed, feasible support (or whether support is only partially characterized), and Monte Carlo uncertainty for the estimated tail area. Increasing draws reduces simulation error only; it does not fix selection, dependence, nonstationarity, informative censoring or an invalid null.
- The evidence-ablation 48-row bootstrap was inspected directly. It resamples split-relative 48-row index blocks, maps only observed baseline/filtered trade net returns into those blocks, draws the same block indices for both groups, and computes a difference in mean trade return. It is not a calendar-slot paired (y_t,n_t) first-touch bootstrap: zero-event slots are absent, the estimand differs, zero-trade replicates are dropped, and the bootstrap blocks do not explicitly stop at missing/invalid timestamp segments. Its paired block reuse is a useful design feature, but its implementation and 48-row length are not transferable.
- The shared-capital 28-day UTC blocks are part of a separate conditional schedule-randomization design. They preserve per-block trade counts and regime-label sequences while randomizing eligible timestamps inside those blocks; they are not a bootstrap confidence-interval design and do not model exact cross-asset synchrony. The block size and purpose cannot be borrowed as first-touch uncertainty settings.
- For a future historical-sample uncertainty candidate, preserve the full calendar-time paired contribution representation, including zero-event slots within valid segments, and retain the same calendar blocks for every paired component (actual and comparator, and multiple markets if a joint target is explicitly defined). Resample only contiguous blocks wholly contained in a valid segment and split; never bridge missing/invalid/shortened candles or split edges, never circularly wrap segment ends, and never resample completed event rows alone. The ratio or paired contrast must be recomputed from the resampled calendar contributions under a fully specified target.
- Overlapping outcome windows induce dependence across nearby signal slots even when event timestamps differ. Block adequacy must therefore be stress-tested against the maximum outcome horizon, longer persistence/regime scales, event-arrival and outcome-mark clustering, and the paired score/influence process—not chosen solely from H, a noisy ACF cutoff, or a precedent. Short blocks can break shared-path dependence; long blocks can leave too few independent event-bearing blocks. If only a few blocks carry events, report insufficient support rather than shortening blocks to manufacture replication.
- A paired design must resample the same calendar blocks for actual and comparator contributions so common market shocks are not mistaken for independent variation. If the comparator is generated by schedule sampling, the complete schedule-generation/statistic procedure may need to be rerun within each resampled history; simply bootstrapping a precomputed random-schedule percentile or treating thousands of schedules as independent historical replications is invalid. The exact nested procedure and estimand remain open.
- First-touch uncertainty must separately report: (a) schedule Monte Carlo error, (b) historical-sample uncertainty if a defensible procedure is calibrated, (c) censoring/identification sensitivity, and (d) support diagnostics such as event-bearing block count and concentration. Do not collapse these into one interval or one p-value.
- No bootstrap, randomization test, block length, schedule statistic, nested resampling method or uncertainty interval is approved. No calculations, schedule draws, ACFs, simulations, tests, scripts, data or Pine changes were performed.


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


## 2026-12-29 — Joint first-touch schedule construction audit (read-only; design remains open)

### Existing schedule generators are not interchangeable

- Re-inspected `scripts/run-regime-matched-random-benchmark.mjs` (blob `dcf0e37d3367df236977f43b23f0237782b20b38`). Its dynamic-programming recurrence selects an increasing candidate sequence whose next timestamp is at least the current timestamp plus the fixed holding horizon. This is correct for that experiment's one-position-at-a-time fixed-horizon trade estimand, but it excludes overlapping outcome windows and therefore cannot represent the intended primary per-signal first-touch population without changing the estimand.
- That generator matches only the chronological regime-label sequence within each separately evaluated asset/lookback/horizon/direction configuration. It does not jointly draw one shared schedule across all distances, horizons, directions, lookbacks and markets. Deterministic seeding per configuration does not create cross-configuration pairing.
- The approved 28-day cross-market portfolio benchmark is also a different estimand. It preserves per-asset block counts and ordered regime labels but explicitly randomizes assets independently within blocks, removing exact cross-asset timestamp synchrony. It must not be presented as a joint synchronous market-time null for per-signal outcomes.
- The evidence-ablation bootstrap is not a substitute: it resamples 48-bar blocks of already generated trade-return samples, drops replicates with an empty sample, and does not regenerate first-touch event schedules or preserve a first-touch category vector.

### Candidate joint construction for the per-signal family

- The primary signal-quality population should retain all distinct eligible event slots in chronological order, even when their H-bar outcome windows overlap. No horizon-based busy/cooldown spacing belongs in that population. A separate execution/portfolio population may impose position availability, but it answers a different question.
- Each actual slot has a fixed event identity, timestamp, direction, and any approved pre-signal context label. A candidate random schedule assigns one alternative eligible timestamp to each ordered slot while preserving the exact slot count and ordered direction/context sequence. The selected timestamps must be unique and strictly increasing; no timestamp may be reused within a schedule. The sampler must not independently reshuffle directions or context labels.
- The actual timestamp must be in the candidate support for its own slot under the generic, outcome-independent gates. The actual schedule itself must be feasible. A failure is a data/protocol mismatch, not permission to drop or replace the actual slot.
- Candidate timestamps are alternative measurement times; they do not need to be Donchian emissions. Requiring them to trigger the detector would remove the trigger-versus-timing contrast. Candidate eligibility must not depend on future barrier outcomes, future returns, MAE/MFE, or future follow-up completeness.
- One joint schedule draw should be evaluated against every compatible distance on the same event identity and observed price path. This gives paired threshold comparisons and retains the deterministic nesting of barrier touches. It is not enough to generate a separate schedule for each distance and later match replicate numbers.
- For horizons, exact common pairing depends on the observation contract. Under a Candidate-B-style pre-outcome eligibility definition, the timestamp/event population can potentially be common across H; each draw is then evaluated on the same path with horizon-specific administrative censoring. Under Candidate A complete-case eligibility, the eligible event set can differ by H. Restricting every horizon to the longest-H complete-case intersection would change shorter-horizon estimands and may select a non-representative subset. Independently generated H-specific schedules preserve within-H comparisons but do not provide a paired cross-H joint null. This conflict remains unresolved until the censoring/denominator estimand is chosen.
- The joint draw must preserve common event identities and shared price paths across distances/horizons wherever the selected eligibility contract permits. If a configuration cannot share the same slots, the protocol must explicitly define the family as separate strata or define a principled joint construction; it cannot claim a global max-T family from unrelated schedules.
- A one-to-one assignment of distinct candidate timestamps to ordered event slots is required. If exact count/label matching has no feasible schedule, report infeasibility. Do not relax direction/context matching, allow timestamp reuse, reorder slots, or add arbitrary spacing to force a result. Candidate support, feasible-schedule count, unique draw count, duplicate rate, actual-schedule frequency, displacement and numerical stability would be required diagnostics.

### Market and calendar dependence

- The existing four-asset portfolio protocol samples each asset independently within its own block/regime constraints and explicitly does not preserve exact cross-asset timestamp synchrony. It therefore cannot establish a cross-asset joint null for a statistic whose target includes common market shocks or simultaneous signal timing.
- A synchronized cross-market construction would need a declared joint estimand and a common calendar-time candidate universe, plus explicit handling of different listing start dates, missing/partial bars, segment boundaries and asset-specific feature readiness. Forcing every asset to share the same timestamp could create an unnecessarily restrictive or infeasible pool and would change the population being compared.
- A defensible staged design candidate is to define the primary joint family within one asset (jointly across its directions/configurations, subject to common event-slot eligibility), then treat markets as separate strata for descriptive replication until a cross-market estimand is justified. This is a candidate architecture, not an approved choice. If cross-market dependence is later part of the inferential target, it needs a separately specified synchronized construction rather than independent asset schedules.
- Calendar/segment clustering remains relevant even within one asset. Exact ordered-label matching alone does not preserve all local dependence or prove exchangeability. A common randomization framework can preserve pairing; it cannot establish that deterministic detector times are exchangeable with random alternatives.

### Current audit conclusion

- The most promising architecture is a no-spacing, exact-count, ordered-slot assignment with a single joint schedule draw reused across all compatible distance configurations and, where pre-outcome eligibility permits, horizons. It is not yet a complete sampler specification: candidate support across slots, horizon-dependent eligibility, context labels, calendar/segment constraints, and cross-market scope still require decisions.
- Do not adopt the prior DP's horizon spacing. Do not assume common random seeds imply joint pairing. Do not use the prior independently randomized cross-market portfolio schedules as evidence of synchronous cross-asset dependence.
- No event populations, candidate pools, schedules, feasible counts, outcome categories, simulations, p-values, confidence intervals, scripts, workflows, market data or Pine code were created or changed. This was a static source and methodology audit only. No sampler or statistical method is approved.


## 2026-12-29 — Ordered-slot sampler feasibility and configuration-pairing audit (read-only; unresolved)

### No-spacing ordered-slot recurrence

- For a single fixed event-slot sequence and a common ordered candidate list, a no-overlap-window-restriction sampler can enforce unique chronological timestamps by allowing the next selected candidate at index i+1 rather than i+horizon. This prevents timestamp reuse while allowing future outcome windows to overlap.
- For slot k and candidate index i, a log-space dynamic-programming count can be expressed as the sum of (a) schedules that skip candidate i and (b) schedules that take candidate i when its direction/context label matches slot k, then continue from candidate i+1 for slot k+1. This is a conceptual recurrence only; it has not been implemented, validated or approved.
- This recurrence counts ordered, one-to-one assignments. It does not by itself solve different candidate-support sets by slot, calendar-block restrictions, event-specific covariate matching, or joint pairing across different detector configurations. Those constraints would need to be explicit in the state/transition definition.
- Sampling uniformly over feasible schedules is not automatically the only defensible randomization target. Uniformity, candidate weighting, temporal/block constraints and schedule support are methodology choices; the old benchmark's uniform feasible-schedule sampler cannot be transferred without reviewing the new estimand.

### Configuration identity is the harder dependency

- Within one fixed event definition/lookback, changing barrier distance does not change the underlying event identities or timestamps. This is the clearest family for a shared schedule draw: retain the same event slots and evaluate every distance against each selected timestamp's same price path.
- Under a pre-outcome eligibility contract, changing H may leave the event-slot population common while changing only how long follow-up is observed. Under complete-case eligibility, H changes which slots are measurable. The two cases cannot be treated as interchangeable.
- Different Donchian lookbacks generally create different detector-event sequences and therefore different event identities, counts, directions and context sequences. A schedule for lookback 20 cannot simply be paired slot-for-slot with lookback 55 while claiming the same events. Taking the intersection of actual detector events would alter the event definitions; forcing a common candidate-time universe could also change each lookback's conditional benchmark.
- UP and DOWN are distinct hypotheses but may be represented in one chronological slot sequence within a fixed event definition if the raw detector rule makes the combined event stream unambiguous. Separate direction-only schedules do not automatically preserve the dependence between direction populations or prevent timestamp collisions. Whether to combine directions in one family or keep them as separate strata remains an estimand decision.
- A global max-statistic across lookbacks/directions therefore needs more than a no-spacing sampler. It needs a defined joint randomization over the shared calendar/price process that yields valid configuration-specific schedules while retaining their actual dependence. Independently sampling each configuration and reusing replicate numbers is not sufficient. A common candidate intersection may be feasible but can be restrictive and change the target; no such intersection has been evaluated.

### Candidate staged family boundaries

- The most defensible first technical specification to investigate is one fixed asset and one fixed event definition/lookback, with a joint family across distances and (if Candidate B is selected) horizons, using the same event slots and shared schedule draw.
- Other lookbacks and markets could initially remain separate descriptive strata rather than being pooled into a single max-T family. This avoids claiming a global joint null before a valid cross-configuration coupling exists, but it leaves multiplicity across those strata unresolved and must not be described as full family-wise control.
- A direction-combined or direction-stratified family should be decided explicitly. If direction is combined, preserve the actual chronological UP/DOWN slot sequence; if stratified, disclose that cross-direction dependence is not preserved by independent draws.
- These are candidate boundaries for further design review, not approvals. Before a sampler can be specified, the event-slot population, Candidate A/B, horizon treatment, direction family, context labels, candidate support, temporal constraints and inferential scope must be fixed.

### Audit boundary

- No recurrence was coded or tested; no candidate supports, schedule counts, event identities, outcomes or simulations were calculated. No statistical method, schedule distribution, event-family boundary or configuration family is approved.


## 2026-12-29 — Pattern-to-projection research coverage clarification (read-only; no new method approved)

### What the existing pattern evidence does and does not establish

- The completed six-candle prior-pattern experiment is a specific filter test: seven grouped TA-Lib families in the six completed 4H candles immediately before an UP Donchian breakout, with the breakout candle excluded. Its 32 primary market/lookback/horizon comparisons retained 30.3% of baseline trades on average; none had a positive 95% paired-block bootstrap interval and none survived Holm correction. The documented decision is to reject that combined six-bar filter from the indicator.
- This is not evidence that every individual pattern is useless. The proposed 13-variant follow-up remains explicitly NOT APPROVED. It must not be implemented or run until its proposed pooling, equal-market weighting, pattern definitions, comparator, costs, spacing, and multiplicity choices are presented for approval.
- The six-bar study's 48-bar pattern de-clustering and non-overlapping trade schedule are experiment-specific population rules. They are not automatically appropriate for first-touch per-signal projection research. Nor does a pattern flag's association with fixed-horizon mean return establish a conditional target-touch probability.
- The existing study's patterns were detected in a pre-breakout window and used to flag UP breakout events. It does not establish pattern-conditioned projections for DOWN events, stand-alone pattern forecasts, or a validated pattern-to-target distance mapping.

### Required bridge from pattern evidence to projections

- The first-touch target-projection research currently specifies a price-path outcome framework but has not approved pattern features as conditioning variables or demonstrated their incremental value. A future pattern-to-projection comparison must evaluate the same first-touch outcome definition and horizon for:
  1. a predeclared technical baseline without the candidate pattern;
  2. the same baseline plus one predeclared pattern/phase feature;
  3. where justified, a predeclared combination of non-redundant pattern features.
- Pattern definitions must be causal and completed at the forecast timestamp. The pattern window, direction/polarity, setup versus confirmation phase, trend/context rules, overlap/de-clustering and event attribution must be frozen before examining target outcomes. Do not let a pattern's later confirmation candle leak into an earlier forecast.
- Test incremental information, not merely whether a pattern subset has a higher raw success rate. Compare against the same eligible event population and outcome-observation contract, account for event-frequency loss and uncertainty, and preserve all unfavourable, ambiguous, no-touch and censored outcomes. Pattern-specific candidate schedules must not be selected using future outcomes or future path completeness.
- Because pattern variants, distances and horizons create a large dependent family, the pattern family and its interaction with the projection family must be declared before calculation. A pattern's apparent benefit must survive the same appropriate multiplicity and out-of-sample safeguards as the technical baseline. Correlated patterns should not be counted as independent evidence or stacked into an arbitrary score.
- Only patterns with reproducible incremental predictive value should become optional forecast context. Their role may be to alter a calibrated conditional outcome distribution or confidence estimate; no formula mapping a named pattern directly to T1/T2/T3 has been established. The target distances themselves must be validated from price-path evidence, not selected from conventional pattern lore.

### Scope statement

- The complete research programme is intended to connect technical measurements, selected pattern evidence and validated price projections. Current first-touch schedule/multiplicity audits cover the projection-outcome and benchmark architecture, not the complete pattern library or final projection model.
- Technical-only versus technical-plus-pattern comparisons, pattern-specific direction coverage (including DOWN), and incremental conditional target calibration remain outstanding. No pattern is newly accepted, no target distance/probability is approved, and no indicator implementation is authorized by this clarification.


## 2026-12-29 — Candidate support and temporal-constraint audit (read-only; calendar design unresolved)

### What matching dimensions can and cannot preserve

- Matching the exact ordered direction/context sequence preserves the declared composition and order, but it does not preserve absolute calendar placement, local event clustering, within-regime intensity, or longer market epochs. It is not enough to claim local temporal dependence has been controlled.
- Adding calendar-time strata can preserve the actual event count and ordered context sequence within each predeclared block, reducing the ability of a schedule to move events between distant market epochs. It still does not make deterministic detector emissions exchangeable with alternative timestamps inside a block, nor does it preserve every local price-path dependency.
- The 28-day UTC block design belongs to the separate shared-capital portfolio experiment. The previously proposed 14/28/56-day first-touch sensitivity grid remains a proposal, not an approved design. Those block sizes must not be selected by which produces the most favourable benchmark or the greatest schedule feasibility.
- Calendar strata are event-time matching constraints, not market-data segment boundaries. A valid event's outcome path may cross a calendar-block edge if the chosen horizon and data contract permit it; a block edge must not truncate follow-up or reset indicator state. Conversely, a data gap, partial/invalid candle or split boundary is governed by the source/observation contract and cannot be ignored because it falls inside a calendar block.

### Candidate-support risks and diagnostics

- Exact block × context matching may leave sparse candidate strata, especially for long horizons, rare direction/context sequences and later data segments. If any actual slot lacks eligible alternative support, or the ordered assignment has no feasible schedule, the design is infeasible for that configuration. Do not merge blocks, drop context labels, widen strata or reduce event count after seeing results to force feasibility.
- Candidate support must be reported before outcome analysis: counts by asset, segment, split, calendar stratum, direction/context label and configuration; number of actual slots with at least one alternative; feasible-schedule count or defensible support estimate; unique schedules; duplicate rate; exact-actual schedule frequency; timestamp displacement; and concentration by calendar epoch. Nominal candidate count alone is not effective support.
- A very large pool can still have poor effective support if most feasible schedules reuse the same small set of timestamps or if a few blocks dominate. Conversely, a low schedule count may make Monte Carlo tails imprecise even when the actual schedule is technically feasible. Infeasible and low-support outcomes must remain explicit “inconclusive” states.
- Candidate pool construction must be outcome-independent. Do not require a candidate's future H candles to be complete as a selection filter for a stopping-time/censoring estimand; handle later interruption under the selected censoring contract. If a fixed-H complete-case estimand is eventually chosen, explicitly disclose that future path completeness defines a selected complete-case population and assess its selection implications. Neither contract is approved.
- All candidate timestamps must satisfy the same pre-outcome data/feature gates as the corresponding actual slot. The actual timestamp must remain in its own support. A candidate timestamp must not be rejected merely because its future outcome is unfavourable, ambiguous, censored or missing.

### Temporal constraints versus estimand

- Contiguous validated data segments are hard integrity boundaries: no indicator warm-up, pattern window, entry reference or outcome path may bridge them. Calendar blocks are optional statistical strata, not substitutes for segment validation.
- Regime/context matching should use only features available by the declared forecast timestamp. A label derived from the completed signal candle is causal at signal close but is not strictly pre-signal context. Do not mix the two timing definitions in one candidate pool.
- Adding more matching variables can reduce residual imbalance but also shrink support and condition on variables that may be part of the detector event itself. Exact matching is not automatically better; each variable must be justified against the intended incremental-trigger estimand and available support.
- A staged comparison of global ordered-context matching versus predeclared calendar-stratified ordered-context matching is a candidate robustness design. It should compare support and diagnostics before outcomes are opened, and any sensitivity family must be fixed in advance. This is not approval to run either design.
- Current conclusion: direction/context order alone is insufficient to claim temporal dependence is preserved. Calendar-stratified matching may reduce epoch mismatch but can become infeasible and cannot establish exchangeability. No block length, matching covariate set, segment rule, candidate support threshold or schedule distribution is approved.
- No candidate pools, counts, schedules, outcomes, dependence statistics, simulations, scripts, workflows, market data or Pine code were generated or changed. Static design audit only.



## 2026-12-29 — Static pattern-library and projection-role inventory (read-only; no method approved)

### Source inventory inspected

- Re-read `research-protocols/candlestick-six-bar-breakout-test-v1.md`, `scripts/run-candlestick-six-bar-breakout-test.py`, `research-protocols/evidence-ablation-v1.md` and `research-protocols/ai-trading-edge-analytical-specification-v1.md` on the research branch. This was a source/protocol inspection only; no script was executed and no event counts or new statistics were calculated.
- The only explicit named candlestick-pattern experiment currently documented in the repository is the approved six-candle pre-UP-breakout study. Its seven TA-Lib detector families are Harami (bullish/bearish), Hikkake (bullish/bearish, setup and confirmation phases), Engulfing (bullish/bearish), Hammer (bullish), Hanging Man (bearish), Doji Star (bullish/bearish), and Inverted Hammer (bullish).
- The protocol preserves the earlier screen's pattern-specific trend qualification: 36-bar SMA on 4H data and six consecutive SMA slope changes ending before the pattern candle; bullish reversal detections require the preceding downtrend and bearish reversal detections require the preceding uptrend. Detection windows reset across missing 4H intervals. Pattern identity/polarity and Hikkake phase are retained in the ledger, while the primary experiment pools them into one binary “any qualifying pattern in the prior six candles” flag.
- The script implements the named TA-Lib functions with their library defaults, applies 48-bar de-clustering by family/polarity (and Hikkake phase), excludes the UP breakout candle from the six-candle lookback, and de-clusters the flagged breakout subset at 48 bars. The exact detector version/output codes are intended to be recorded in the run artifact; this audit did not independently verify an artifact or package version.
- This is not a broad pattern library. No documented dedicated continuation-pattern family, standalone pattern forecast study, pattern-on-breakout-candle confirmation study, or DOWN-pattern projection study was found in the inspected protocol/script/specification set.

### Conceptual role map — not a validation result

- **Potential reversal evidence:** Harami, Engulfing, Doji Star, Hammer, Hanging Man and Inverted Hammer are reversal-style candle families in the existing protocol's trend-qualified screen. Their inclusion in that experiment does not validate their reversal predictive value or prove they should be used in the indicator.
- **Potential failed-breakout/trap evidence:** Hikkake has setup and confirmed phases in the existing ledger. It is a candidate for a failed-move/trap role, but the current experiment only asks whether a prior Hikkake occurrence flags a later UP breakout subset; it does not test a Hikkake event as a stand-alone forecast or establish how it should affect projection distances.
- **Continuation evidence:** no dedicated continuation-pattern family is specified in the inspected pattern protocol. A structural UP breakout is the event being conditioned on, not a candlestick continuation pattern. It would be inaccurate to claim continuation-pattern coverage from this study.
- **Breakout confirmation:** the breakout candle itself is deliberately excluded. Therefore the experiment does not test patterns that confirm or qualify the breakout candle at its close.
- **DOWN coverage:** bearish polarity exists for some listed families, but all structural events in the experiment are UP breakouts. This is not a test of bearish breakdown patterns or DOWN contrarian spot-long projections.

These labels are only a conceptual inventory of possible research roles. They are not approved classifications, trade interpretations, indicator features, weights, or target adjustments.

### Evidence-state separation

- **Tested and rejected as a combined filter:** the pooled “any qualifying pattern in prior six candles” filter. The previously documented result remains about 30.3% average opportunity retention, with none of 32 primary comparisons surviving Holm correction and no positive 95% paired-block bootstrap interval. Keep this combined filter out of the indicator.
- **Tested only in a limited design:** individual family/polarity/phase detections were retained for audit/descriptive breakdown, but the primary inferential test was the pooled flag. The available result does not establish a reliable independent effect for each named pattern.
- **Untested in the current projection framework:** standalone patterns, continuation patterns, breakout-candle confirmations, pattern-specific DOWN events, first-touch target outcomes, conditional target calibration, and direct pattern-to-T1/T2/T3 mappings.
- **Not approved:** the proposed 13-variant follow-up and any new pattern definitions, window lengths, weighting, scoring, pooling, direction-specific filters, or pattern-conditioned target formula. Do not run or implement them without presenting the design and obtaining explicit user approval.

### Projection bridge and study-case foundation

- The study-case PDF remains the governing research foundation. The repository's analytical specification explicitly distinguishes PDF principles from formulas not prescribed by the PDF; such formulas remain proposals requiring rationale, trade-offs and user approval before implementation.
- Pattern research must therefore be treated as an incremental-evidence question, not as a reason to add familiar chart labels. Any future candidate must be defined using information available by the forecast close, with setup/confirmation timing frozen and no later-candle lookahead.
- A valid bridge must compare the same technical-only baseline against that same baseline plus a predeclared pattern feature on the same eligible event population and first-touch outcome contract. It must report retention, F/A/U/N and censoring outcomes, uncertainty, multiplicity and out-of-sample behaviour. A fixed-horizon return subset comparison is not a substitute for this target-touch comparison.
- Even if a pattern later adds conditional information, its contribution should be assessed through a validated conditional outcome distribution or forecast context. No evidence currently supports translating a named pattern directly into a fixed ATR multiplier, target distance, probability or invalidation level.

### Audit boundary and next gap

- No new pattern test was run, no new pattern feature or projection formula was approved, and no script, workflow, dataset or Pine code was changed by this audit.
- The next research task is to complete the static cross-check of all prior pattern-related result references and their artifacts, confirming exactly which individual family/polarity breakdowns are available and whether any were inferentially tested beyond the pooled flag. After that, the remaining pattern-to-first-touch design questions can be presented as proposals rather than silently filled in.



## 2026-12-29 — Historical candlestick artifact and inferential-scope cross-check (read-only)

### Artifact provenance verified

- Located the successful GitHub Actions run for the six-bar pattern study: run `52076730765`, run number 6, workflow “Run Six-Bar Candlestick Before UP Breakout Research”, on main commit `e3296982506c9b912dff6c1316123a7098d59c04`.
- Retrieved the unexpired artifact `candlestick-six-bar-breakout-results` (artifact ID `17964340452`, created 2026-12-27). Its metadata records TA-Lib 0.6.8 and the frozen six-candle, 4H, UP-breakout protocol.
- Inspected all three artifact files: `candlestick-six-bar-results.json`, `candlestick-six-bar-summary.csv`, and `candlestick-pattern-event-ledger.json`. No workflow was rerun and no market data or outcomes were recalculated.

### What was actually measured per pattern

- The results JSON contains 192 aggregate rows (four markets × four Donchian lookbacks × three partitions × two horizons × two slippage settings). Each row reports the baseline and pooled pattern-flagged subset, opportunity retention, and a dictionary of family hit counts.
- The 32 validation primary comparisons at 1 bp slippage are the pooled six-candle flag versus baseline/matched-random benchmark, not seven separate pattern-family tests. The CSV contains no per-family or per-polarity return, first-touch outcome, benchmark tail, bootstrap interval, or adjusted inferential result.
- The event ledger preserves individual pattern hits attached to flagged UP breakout events, including family, polarity, Hikkake phase, timestamp and TA-Lib output code. The separate detector-count summary gives family/polarity/phase detection counts by market. These allow descriptive attribution and auditing of which detections appeared in the pooled window, but do not provide a controlled family-specific outcome comparison.
- Consequently, no individual family, polarity or Hikkake phase was inferentially tested for incremental predictive value in this experiment. Descriptive counts must not be presented as evidence that one pattern predicts better than another.

### Verified inferential result boundary

- The 32 validation rows at 1 bp include two unadjusted matched-random upper-tail values below 0.05, but all 32 Holm-adjusted values in the artifact are 1.0. None of the 32 paired 48-bar bootstrap intervals has a lower bound above zero; 30 cross zero and two have upper bounds at or below zero.
- Average validation opportunity retention for the pooled flagged subset is approximately 30.8% across the 32 configurations. This is a severe sample reduction, not a free improvement.
- These checks are consistent with the existing disposition: reject the pooled filter from the indicator. They do not establish that every family is ineffective; individual family effects were not separately tested.

### Research conclusion and next gap

- Historical pattern research is now provenance-checked through its actual saved artifact. The exact gap is confirmed: individual-family attribution exists descriptively, but no family-specific inferential comparison exists; and no pattern family has been evaluated against the first-touch F/A/U/N projection outcome.
- The 13-variant follow-up remains NOT APPROVED. Do not split the existing artifact into post-hoc family winners or treat its descriptive event ledger as a substitute for a predeclared inferential design.
- Next step: conduct a static source audit of the original study-case PDF against the current research inventory, identifying which pattern/technical/projection principles are explicitly required by the PDF and which research formulas remain proposed. This is a traceability audit only; it must not invent PDF rules or authorize a new experiment.
- No new experiment, calculation on market data, code change, workflow run, data change or Pine change was made in this audit.



## 2026-12-29 — Governing study-case PDF traceability audit (source re-read; no new method approved)

### Source verified

- Re-opened the exact Library source `study case.pdf`, seven pages, titled **How to Use AI to Win at Trading** by @koeet-eth. All seven pages were inspected as page images because the PDF text layer is not extractable.
- This PDF is the governing foundation for Trading Edge. It is a system-building and evaluation framework, not a ready-made trading strategy or technical-indicator specification.
- The source provides no named candlestick-pattern catalogue, no Donchian/ATR/ADX/RSI/Bollinger/support-resistance formula, no breakout confirmation rule, no target-distance formula, no T1/T2/T3 levels, no invalidation formula, and no indicator score. These must never be described as PDF-prescribed methods.

### Twenty-section principle-to-research traceability

1. **Give the model a job:** define the full chain (data → signal → risk → order) and test each link. Trading Edge keeps structural event, evidence, tradeability and risk separate; indicator forecasts do not themselves authorize an order.
2. **Pick the right tool:** choose a method suited to the task and data. Any technical indicator or pattern detector is a candidate tool to justify, not a rule inherited from the PDF.
3. **Turn text into numbers:** subjective descriptions must become measurable variables. Pattern definitions, support/resistance zones and projection outcomes therefore need objective, reproducible definitions before testing.
4. **Find your break even:** include fees, spread and slippage. Historical research must evaluate net outcomes and cost sensitivity, not gross price movement alone.
5. **The model has read the future:** guard against leakage; train/test chronology and information availability matter. Signals and pattern confirmations must use only data available at forecast time; later candles cannot confirm an earlier forecast.
6. **Ten answers are not ten opinions:** correlated models/outputs do not count as independent evidence. Overlapping patterns, correlated indicators and multiple versions cannot be stacked as independent votes.
7. **Do not trust its confidence:** confidence language needs empirical frequency and sufficient observations. No arbitrary confidence percentage or pattern-strength label is permitted without calibration and adequate sample support.
8. **Split by time, never at random:** preserve chronology and avoid leakage across partitions. Trading Edge uses chronological partitions; purge and boundary rules must be justified by the specific research estimand.
9. **More inputs, more illusions:** extra features can add noise and overfit. Keep only features with demonstrated incremental value; avoid large unplanned pattern/parameter searches.
10. **Beat a dumb baseline:** compare complex methods with a simple baseline. Pattern-enhanced projections must be compared with the same technical-only baseline on the same eligible population.
11. **Small edge, many bets:** sample size and independent opportunities govern reliability. Report event counts, dependence, uncertainty and effective sample support; do not promote a thin-sample winner.
12. **Speed is expensive:** execution delay and trading costs matter. Forecast horizon and executable entry timing must be distinguished; next-open assumptions and slippage must be explicit in simulations.
13. **Size by volatility:** the PDF gives the principle/formula `position = target volatility / asset volatility`. This is a position-sizing concept, not a target-price or ATR-multiple formula. Trading Edge has not adopted a position-sizing rule.
14. **Put brakes outside the model:** risk controls should not depend solely on the predictive model. Structural invalidation, execution stops, position risk and order controls must remain distinct; no live stop/exit formula is approved.
15. **Errors multiply:** errors across a chain compound. Audit data integrity, signal validity, execution assumptions and risk handling separately; a strong-looking signal cannot compensate for a broken upstream link.
16. **Every edge fades:** monitor performance deterioration and changing market conditions. Research needs ongoing edge-monitoring and prospective revalidation, not permanent acceptance from one historical period.
17. **Worked case — a news agent:** evaluate an end-to-end model after costs and compare its actual net edge with break-even. This supports full-pipeline and cost-aware evaluation, not a news feature or a candlestick rule.
18. **Good bots look broken:** losing streaks and drawdowns must be expected and evaluated. Report drawdown, loss sequences, adverse excursions and risk of ruin; do not judge by win rate alone.
19. **The whole system on one page:** the system should be explainable as a coherent pipeline with explicit checks. The eventual indicator specification should clearly separate data, signal, risk, management and user action.
20. **Four stages before real size:** progress through backtest, after-cost validation, paper trading and small real-money testing. No historical result alone authorizes deployment or larger size.

### Explicit PDF requirements versus proposed technical methods

**Directly grounded in the PDF:** measurable inputs; end-to-end system decomposition; realistic transaction costs and break-even analysis; no future leakage; chronological validation; correlation awareness; confidence/sample-size discipline; simple baselines; volatility-aware sizing as a concept; risk controls outside the model; monitoring for edge decay; drawdown/loss-sequence awareness; staged validation before meaningful capital.

**Not specified by the PDF; research proposals requiring explicit disclosure and user approval before implementation:** Donchian event definitions/lookbacks; ATR/ADX/DI calculations and regime labels; Bollinger Bands; volume ratios; candlestick families and their trend filters/windows; support/resistance construction and consolidation; first-touch barrier/censoring definitions; random-schedule samplers; statistical estimators and multiplicity procedures; T1/T2/T3 distances/probabilities; invalidation levels; confirmation bars; scores/weights; exits and position sizing parameters.

These proposed methods may be investigated only where they operationalize a PDF principle, with rationale and trade-offs stated. A research approval for one experiment is not blanket approval for a different formula or indicator implementation.

### Consequence for the project

- Pattern research is not required by the PDF as a named feature set. It is one possible measurable input family that must prove incremental value under the PDF's baseline, leakage, costs, sample-size, correlation and staged-validation principles.
- The six-bar pooled pattern study is an approved experiment, not a PDF mandate. Its combined filter remains rejected from the indicator; no individual pattern has been validated.
- Projection research is likewise an operational extension: the PDF supports measurable, testable, cost-aware forecasts but does not tell us how to calculate price targets. Any proposed first-touch framework, ATR anchor or target calibration must be presented as a proposal with trade-offs and approval before implementation.
- The project must preserve the PDF as the highest-level foundation while clearly labelling all technical formulas as proposed research methods unless the PDF explicitly states them.
- No code, data, workflow or Pine implementation was changed by this traceability audit. No new method is approved.



## 2026-12-29 — PDF-principle implementation coverage audit (static; open gaps retained)

This audit compares the governing PDF principles with the current documented research controls. “Covered” means a control or study exists; it does not mean the final indicator or deployment gate has passed.

### Principle coverage and unresolved gaps

- **System chain / tool fit / measurable inputs (sections 1–3): PARTIALLY COVERED.** The analytical specification separates data integrity, structural event, evidence, context, tradeability/risk and management. Candidate features are numerically defined in existing protocols. However, the final forecast-to-projection system is not yet validated end-to-end, and several feature/target definitions remain proposals.
- **Break-even and costs (section 4): COVERED IN EXECUTION STUDIES; NOT YET CLOSED FOR THE FULL PROJECTION PIPELINE.** Historical execution experiments include the 0.10% per-side Spot fee and slippage scenarios. First-touch projection outcomes are price-path classifications, not realized fills or net trade returns; a later execution/feasibility layer must not confuse target touch with profitable executable realization.
- **No future leakage (section 5): PARTIALLY COVERED; DATA-INTEGRITY BLOCKER REMAINS.** Protocols use completed signal candles and next-open entry assumptions, and pattern definitions require confirmation by the forecast close. However, the source audit found shortened Binance candles whose OpenTime appears regular while CloseTime is early; historical parsers ignore CloseTime. Until the integrity contract is applied consistently, partial candles can contaminate features, event eligibility and outcomes.
- **Correlation / confidence discipline (sections 6–7): DESIGN CONTROLS DOCUMENTED; FINAL CALIBRATION NOT COMPLETE.** Correlated indicators and patterns cannot be counted as independent votes; sample counts and uncertainty are required. No confidence percentage or score is approved. First-touch censoring, dependence and valid joint inference remain unresolved.
- **Chronological validation (section 8): PARTIALLY COVERED.** Train/validation/recent partitions and purge rules exist in prior experiments, but the recent historical partition is exposed and cannot serve as a fresh holdout. A genuinely prospective, untouched validation stage remains necessary.
- **Feature/overfit control and simple baseline (sections 9–10): COVERED AS RESEARCH RULES; PROJECTION COMPARISON NOT COMPLETE.** The project rejects large post-hoc searches and requires incremental comparison to a simpler baseline. The pooled six-bar pattern filter was tested and rejected. A technical-only versus technical-plus-pattern first-touch comparison has not been run or approved.
- **Sample size / dependence (section 11): PARTIALLY COVERED.** Prior studies report counts, bootstrap uncertainty and multiplicity; the first-touch candidate schedule, censoring estimator, temporal dependence treatment and effective-support requirements are still design questions, not approved methods.
- **Execution speed and timing (section 12): PARTIALLY COVERED.** Prior trade studies distinguish signal from next-open entry and model slippage. The final projection horizon and executable realization contract are not yet selected.
- **Volatility sizing (section 13): PRINCIPLE IDENTIFIED; OUTSIDE CURRENT INDICATOR SCOPE.** The PDF's position-size relation is not a projection formula. The user's current indicator goal is forecast/projection with personal entry/exit decisions; no position sizing is to be inferred or silently added.
- **Independent risk controls (section 14): ARCHITECTURE DEFINED; LIVE RULES UNAPPROVED.** The specification separates structural invalidation, execution stop and risk gate. No stop distance, exit rule or position-risk formula is approved.
- **Error-chain controls (section 15): PARTIALLY COVERED; SOURCE VALIDATION OPEN.** Data integrity, signal causality, execution assumptions and risk are separate audit layers. The partial-candle finding remains an upstream issue that must be resolved before affected research is trusted.
- **Edge decay / ongoing monitoring (section 16): NOT COMPLETE.** Prior-period validation and a locked prospective baseline exist, but there is not yet a mature monitoring rule, drift trigger or independently validated refresh cadence.
- **End-to-end net edge (section 17): PARTIALLY COVERED.** Execution studies calculate after-cost outcomes. The projection system has not yet been shown to produce an executable net edge end-to-end.
- **Drawdowns / losing streaks / risk of ruin (section 18): PARTIALLY COVERED.** Prior trade and portfolio studies examine drawdown and adverse excursion. The current projection-first scope does not yet have an approved position-sizing/risk-of-ruin model; do not invent one.
- **Explainable system pipeline (section 19): DOCUMENTED, NOT FINAL.** The analytical specification describes the intended layers and boundaries, but remains a research specification, not an approved implementation blueprint.
- **Staged validation before size (section 20): NOT COMPLETE.** Historical backtests and after-cost studies exist; prospective validation is early and not a basis for deployment. Paper trading and small-real-size stages have not been passed or authorized.

### Priority consequence

The PDF is not a checklist that can be marked complete because research notes exist. The critical blockers are (1) source-candle integrity, (2) a defensible first-touch observation/estimation protocol, (3) validated technical-only projections, (4) any incremental pattern contribution, and (5) untouched prospective plus staged validation. No technical formula, indicator feature or deployment stage is newly approved by this audit.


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


## 2026-12-29 — DATA-01 artifact traceability and row-disposition plan (static; proposal only)

- Inspected the complete tracked `main` tree and the research branch's current continuity documents. The tracked tree contains the four source CSVs under `market-data/`, the selected-timestamp verifier `scripts/verify-binance-4h-candles.mjs`, and its workflow `.github/workflows/verify-binance-4h-candles.yml`. It does not contain a dedicated committed full-CSV DATA-01 audit report, row-level shortened-candle ledger, or machine-readable exclusion manifest. The previous full-CSV counts are documented in the master reference, but the original audit script/report remains unrecovered.
- The verifier's documented purpose is selected-timestamp source comparison, not a full-file duration audit. Its existing sampled January 2021 flow-field discrepancy is provenance evidence for those sampled rows only; it cannot serve as a row-disposition record for all shortened candles.
- **Traceable row inventory currently available from the continuity record:** BTC 21 shortened rows; ETH 6; SOL 6; BNB 6. The six shared cross-market timestamps are 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. BTC has 15 additional shortened rows, but their individual timestamps are not preserved in the current continuity documents. The exact 21-row BTC inventory therefore remains incomplete at the documentation level; no timestamp should be guessed.
- Other known source anomalies: BTC has 16 missing 4H slots across eight gaps and one zero-duration, zero-volume, zero-trade row at 2017-09-06 16:00 UTC (OHLC all 4619.43; CloseTime equals OpenTime). The zero-duration row is not one of the 21 ordinary shortened-duration rows and must have its own disposition category. The prior audit found no negative/non-finite volume and only that one zero-volume candle, but these checks are not a substitute for a versioned row ledger.
- **Required future ledger fields (proposal):** asset; source file/blob SHA; row index; OpenTime; recorded CloseTime; expected CloseTime; duration delta; OHLC validity; base/quote volume validity; trade count; preceding/following OpenTime; anomaly class; proposed disposition; downstream feature/outcome consumers; split/segment identifier; and explicit exclusion reason. Keep source row immutable and separate proposed eligibility from raw source facts.
- **Proposed row classes (not approved):** (A) valid full-duration 4H row; (B) shortened-duration row; (C) zero-duration/degenerate timestamp row; (D) missing 4H slot/gap boundary (not a source row); (E) invalid price/schema row; (F) volume-only invalid row. A zero-volume but otherwise full-duration row remains distinct from a negative/non-finite volume row and from a shortened row. This preserves the possibility of price-only use without silently accepting invalid volume evidence.
- **Disposition plan (not approved):** preserve every raw row; do not rewrite or delete partial candles. Exclude shortened and zero-duration rows from ordinary full-bar rolling calculations and execution/outcome paths unless a separately approved limited-use case exists. Treat each such row and each missing slot as a candidate continuity boundary; restart rolling indicators/pattern windows only after their declared warm-up is satisfied. Require signal, next-open reference and the full required outcome path to meet the same valid-segment and chronological-split contract. Distinguish invalid observation, right-censoring, ambiguous same-candle first touch and valid full-horizon no-touch; never collapse these into one no-touch label.
- **Sample-impact reporting plan (no calculations performed):** once authorized, report row counts by asset/anomaly/disposition; valid segment count and lengths; indicator first-ready counts after warm-up; signal/event eligibility by direction and configuration; entry-reference exclusions; outcome complete/censored/ambiguous counts by horizon; and actual/random candidate support and infeasible slots. Report deltas against the original permissive parser population without overwriting historical outputs. This is a plan only; no counts beyond previously audited totals were calculated here.
- **Unresolved policy choices for user approval:** (1) whether a shortened row invalidates only itself or also forces a hard segment reset; (2) whether the zero-duration BTC row is treated identically to shortened rows or as a stronger source anomaly; (3) whether any partial-row data may be used for limited descriptive price-only analysis; (4) whether volume validity is a separate feature gate, with zero volume retained and negative/non-finite volume excluded; (5) exact warm-up restart rules per feature; (6) same-segment requirements for signal, entry and outcome; and (7) how interruptions after entry are split between invalid observation and right-censoring under the still-unapproved first-touch protocol.
- **No sample-impact estimate is available.** Reconstructing the exact 15 BTC-only timestamps and a complete row ledger requires a separately authorized read-only full-CSV audit or recovery of its original artifact. This continuation did not parse CSVs, run scripts, calculate counts, start workflows, edit market data, or alter research code/Pine.
- Next: resolve the row-disposition policy with the user; after explicit authorization, create a reproducible read-only row ledger and quantify sample impact before any historical rerun. Keep all methodology proposals clearly separate from PDF requirements.


## 2026-12-29 — DATA-01 full row audit, integrity disposition and sample impact (read-only calculation; no code/data change)

- The user authorized continuation through the six immediate DATA-01/projection tasks. The four exact main-branch CSV blobs were read directly by SHA and parsed in memory; no local script, GitHub Action, test, repository data edit or Pine change was performed. Source identities: BTC 794d015f034d7a49ac23437322a5a3bbe0dc9683; ETH a578079ce8035401bf231336651956e260020e87; SOL 9dd7e07bc8de9228acdfbb35079c874c1f9dd171; BNB 9e98df11c3bef5bf27a4b7572c24bc13679be01c.
- Correction to prior DATA-01 wording: BTC has 20 shortened-duration rows plus one separate zero-duration row, not 21 ordinary shortened rows. The prior count of 21 counted every row whose CloseTime differed from expected, including the zero-duration record. Total shortened rows across all assets = 38; one additional zero-duration BTC row = 39 anomalous rows in total.
- Exact anomaly inventory (UTC OpenTime; CSV line number in parentheses):
  - BTC-only shortened rows: 2018-01-04 00:00 (841); 2018-02-08 00:00 (1051); 2018-06-26 00:00 (1872); 2018-07-04 00:00 (1918); 2018-10-19 04:00 (2560); 2018-11-14 00:00 (2715); 2019-03-12 00:00 (3422); 2019-05-15 00:00 (3805); 2019-08-15 00:00 (4355); 2019-11-13 00:00 (4894); 2019-11-25 00:00 (4966); 2020-02-19 08:00 (5484); 2020-04-25 00:00 (5877); 2020-06-28 00:00 (6261).
  - Six shared shortened timestamps: 2020-12-21 12:00; 2021-02-11 00:00; 2021-04-20 00:00; 2021-04-25 04:00; 2021-08-13 00:00; 2021-09-29 04:00 UTC. CSV line numbers respectively: BTC 7320, 7629, 8037, 8068, 8727, 9010; ETH 857, 1166, 1574, 1605, 2264, 2547; SOL 796, 1105, 1513, 1544, 2203, 2486; BNB 857, 1166, 1574, 1605, 2264, 2547.
  - Separate BTC zero-duration row: line 125, 2017-09-06 16:00 UTC; CloseTime equals OpenTime, OHLC all 4619.43, base/quote volume zero and trades zero.
- Disposition selected for this research pass (operational research policy, not prescribed verbatim by the PDF): preserve raw rows unchanged; only exact full-duration rows (CloseTime = OpenTime + 14,399,999 ms) qualify as full 4H bars; exclude shortened and zero-duration rows from all full-bar features, signals, entries and outcomes; treat each such row and every missing 4H slot as a hard segment boundary; never bridge or fill; restart rolling features/patterns within the new valid segment. No limited partial-row use is admitted in the projection research. Full-duration zero-volume rows remain valid for price-only work; volume-dependent features must mark a zero/undefined denominator as unavailable and reject negative/non-finite volume. Signal, next-open entry and outcome path must remain inside the same valid segment and chronological split. If an outcome has already touched a barrier before a later boundary, retain that first event; otherwise classify interruption as right-censored/invalid observation, never as completed-horizon no-touch. Same-candle dual barrier touch remains ambiguous. This policy is a conservative proposal selected to complete DATA-01; the study-case PDF establishes integrity/leakage discipline but does not state these exact rules.
- Row and segment counts after this policy:

  | Asset | Source rows | Shortened | Zero-duration | Valid full bars | Valid segments | Missing 4H slots |
  |---|---:|---:|---:|---:|---:|---:|
  | BTC | 20,462 | 20 | 1 | 20,441 | 22 | 16 |
  | ETH | 13,999 | 6 | 0 | 13,993 | 7 | 0 |
  | SOL | 13,938 | 6 | 0 | 13,932 | 7 | 0 |
  | BNB | 14,000 | 6 | 0 | 13,994 | 7 | 0 |
  | Total | 62,399 | 38 | 1 | 62,360 | 43 | 16 |

- No invalid OHLC shape, negative/non-finite base/quote volume or invalid trade count was found in this pass. One zero-volume row is the separate BTC zero-duration row above. This is an internal consistency audit against the identified CSV blobs, not a full independent re-verification against Binance's authoritative archive.
- Warm-up and feature eligibility: Donchian lookback N requires N prior complete contiguous bars plus a valid completed signal bar. Six-bar pattern context requires six prior valid bars in the same segment; the breakout candle is excluded, consistent with the existing pattern protocol. Wilder ATR(14), DI/ADX and relative ATR state must restart at every segment boundary; their individual initialization/readiness requirements remain feature-specific. No old state may be carried across a partial row or missing interval.
- Event-population impact, exact existing baseline detector reimplemented in-memory: the baseline's separate UP/DOWN armed-state Donchian close-breakout detector was compared under original OpenTime-gap-only continuity versus the new exact-duration segment contract. Counts are all four markets pooled; UP and DOWN are kept separate. These are detector event counts, not trades, first-touch outcomes, probabilities or validated forecasts.

  | Donchian lookback | Permissive UP / DOWN | Integrity-gated UP / DOWN | Complete 24-bar outcomes | Complete 48-bar outcomes |
  |---|---:|---:|---:|---:|
  | 20 | 2,368 / 1,826 | 2,324 / 1,814 | 4,070 | 3,991 |
  | 40 | 1,636 / 1,160 | 1,569 / 1,145 | 2,662 | 2,600 |
  | 55 | 1,440 / 926 | 1,348 / 906 | 2,209 | 2,154 |
  | 80 | 1,193 / 727 | 1,089 / 705 | 1,758 | 1,712 |

- Combined detector events fall from 4,194 to 4,138 at lookback 20; 2,796 to 2,714 at 40; 2,366 to 2,254 at 55; and 1,920 to 1,794 at 80. Complete 24-bar path availability falls from 4,170 to 4,070; 2,776 to 2,662; 2,350 to 2,209; and 1,909 to 1,758 respectively. Complete 48-bar path availability falls from 4,147 to 3,991; 2,758 to 2,600; 2,337 to 2,154; and 1,901 to 1,712. Counts include overlapping per-signal events and are not subject to one-position-at-a-time portfolio spacing. A complete path count is only an eligibility count; it does not assign F/A/U/N first-touch outcomes.
- Task 5 — technical/projection reassessment: completed at the eligibility/architecture level only. Donchian, ATR, DI/ADX, relative ATR and six-bar patterns are all exposed to the parser gap; they must be recomputed on the integrity-gated segments before any historical feature-performance claim is reused. Existing technical ablation M0 is a fixed-horizon Donchian execution-return baseline, not a first-touch projection baseline. No implemented first-touch T1/T2/T3 engine exists in the repository. ATR anchor timing, barrier distances, horizons, censoring estimator and random schedule are not approved by the PDF and are not selected by this audit. Consequently, no first-touch outcomes, target probabilities or projection formula were calculated.
- Task 6 — pattern contribution: not yet testable as a projection claim. The existing six-bar TA-Lib experiment is an UP-breakout fixed-horizon filter, not a first-touch target-projection test; it also used the permissive source parser. It must be rerun on integrity-gated segments only after the first-touch baseline and matched comparison protocol are approved. No pattern family is promoted or mapped to T1/T2/T3.
- Approval gate for the remaining projection work: proposed first-touch design for user review: signal at completed candle i; entry at open i+1; ATR(14) Wilder calculated only inside the valid segment and anchored at signal close i; symmetric favourable/adverse barriers at 0.5, 1.0, 1.5 and 2.0 × ATR(i) from entry; H=24 and 48 entry candles; inspect each candle open before high/low; a same-candle touch of both barriers is U; first unique touch is F or A; a completed horizon with no touch is N; an interruption before resolution is right-censored. UP and DOWN are separate, overlapping per-signal events are retained, and patterns are tested only as incremental features against the same technical-only event population and outcome definition. This is a proposed methodology, not a PDF formula. It still needs explicit user approval before implementation or outcome calculation. The 0.5–2.0 ATR grid and 24/48 horizons are prior research comparators, not validated live settings.
- Task status: 1–4 completed for DATA-01 under the stated operational policy; 5 completed as a static/eligibility reassessment but first-touch calculations are gated; 6 design/eligibility audit completed, projection-level pattern comparison gated. No script, test, workflow, market-data file, research code or Pine file was changed. No previous result was overwritten or relabeled integrity-clean.
- Next: approve or amend the proposed first-touch contract above. After approval, run the integrity-gated technical-only first-touch baseline, then the paired incremental pattern comparison, preserving UP/DOWN separately and reporting censoring, ambiguity, sample support, uncertainty and multiplicity.


## 2026-12-29 — User-approved first-touch protocol and integrity-gated technical baseline (descriptive calculation)

- **User approval:** The user explicitly approved the proposed first-touch methodology presented immediately before this calculation. Approval covers this research protocol, not a PDF-prescribed formula, a live indicator setting, a probability calibration, or Pine implementation.
- **Frozen observation contract:** signal at completed candle i; entry at open i+1; Wilder ATR(14) calculated only within the exact-duration valid segment and anchored at signal close i; symmetric favourable/adverse barriers at 0.5, 1.0, 1.5 and 2.0 × ATR(i) from entry; H=24 and 48 entry candles; inspect each candle open before its high/low; a unique first barrier touch is F or A; same-candle dual range touch is U; a complete horizon with no touch is N; interruption before resolution is C (right-censored); UP and DOWN remain separate; overlapping per-signal events are retained.
- **Implementation detail:** ATR uses true ranges beginning at the second candle of each valid segment, seeds with the first 14 available true ranges (first ATR at segment index 14), then applies Wilder recursion. Donchian event candidates reuse the existing baseline's armed-state close-breakout detector at lookbacks 20/40/55/80. These lookbacks are comparison configurations, not selected settings. The signal detector and ATR state are reset at every integrity segment. Event signal timestamp, entry, and entire observed path are constrained to the same chronological partition; if a boundary interrupts the path after no prior touch, the outcome is C. No synthetic fills are assumed at a barrier.
- **Data:** exact four CSV Git blobs already audited: BTC `794d015f034d7a49ac23437322a5a3bbe0dc9683`; ETH `a578079ce8035401bf231336651956e260020e87`; SOL `9dd7e07bc8de9228acdfbb35079c874c1f9dd171`; BNB `9e98df11c3bef5bf27a4b7572c24bc13679be01c`. Exact-duration full bars only; 43 valid segments across four assets; shortened and zero-duration rows remain excluded. No market data or code was changed.
- **Chronological partitions:** train through 2023-03-27 16:00 UTC; validation 2023-03-27 20:00 UTC through 2025-02-06 19:59:59 UTC; previously exposed recent thereafter. Events are counted when their signal candle is in the partition. Entry and observed outcome must remain within the same partition. The recent partition is descriptive and is not an untouched holdout.
- **Pooled first-touch counts at 1.0 ATR** (all four assets and all four lookbacks combined; lookback populations overlap and are not independent; these are event counts, not trade returns or probabilities):

| Partition | Direction | Events | H24 F | H24 A | H24 U | H24 N | H24 C | H48 F | H48 A | H48 U | H48 N | H48 C |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Train | UP | 3,146 | 1,535 | 1,521 | 80 | 0 | 10 | 1,535 | 1,521 | 80 | 0 | 10 |
| Train | DOWN | 2,144 | 1,086 | 1,009 | 31 | 5 | 13 | 1,091 | 1,009 | 31 | 0 | 13 |
| Validation | UP | 1,704 | 884 | 805 | 15 | 0 | 0 | 884 | 805 | 15 | 0 | 0 |
| Validation | DOWN | 1,039 | 537 | 467 | 34 | 1 | 0 | 538 | 467 | 34 | 0 | 0 |
| Previously exposed recent | UP | 1,480 | 734 | 715 | 29 | 2 | 0 | 736 | 715 | 29 | 0 | 0 |
| Previously exposed recent | DOWN | 1,387 | 714 | 635 | 38 | 0 | 0 | 714 | 635 | 38 | 0 | 0 |

- **Ambiguity sensitivity:** at 0.5 ATR, same-candle dual touches are common: train UP 484/3,146 and DOWN 368/2,144; validation UP 226/1,704 and DOWN 231/1,039; previously exposed recent UP 192/1,480 and DOWN 214/1,387. This is why U is kept separate rather than assigned to F or A. The 0.5 ATR H24 and H48 counts are identical in these pooled event groups because all observed outcomes resolve or become ambiguous before the 24-candle horizon.
- **Interpretation boundary:** the counts describe first-touch outcomes conditional on the historical Donchian event population. They do not establish that Donchian events outperform ordinary timing, that the observed proportions are calibrated future probabilities, or that one barrier distance is best. Repeated signals, overlapping paths, repeated lookbacks, and common market periods induce dependence. No confidence intervals, p-values, matched-random comparison, or calibrated model were calculated in this pass. Do not select a target multiplier from these raw counts.
- **Pattern bridge remains separately gated:** the existing approved TA-Lib protocol covers six completed candles before UP Donchian breakouts, its seven screened families, its trend qualification and 48-bar pattern de-clustering. It does not approve applying the same pattern pool to DOWN events, changing its de-clustering/flag rules, or replacing fixed-horizon returns with first-touch outcomes. The prior pattern experiment's pooled binary filter was rejected and its family/polarity counts were descriptive only. A first-touch incremental pattern test therefore still needs a frozen, explicit design (including direction scope, pattern/event attribution, comparison estimand, uncertainty and multiplicity) before running. No pattern was tested or promoted in this pass.
- **No implementation:** no research script, workflow, market-data file, Pine code or indicator formula was changed. This was a read-only in-memory calculation from the identified source blobs. The old fixed-horizon pattern results remain separate and are not reclassified as first-touch evidence.
- **Next:** specify and obtain approval for the first-touch pattern comparison design; separately design an outcome-independent benchmark/inference protocol before making claims of predictive edge. Keep progress at 75%: the baseline outcome calculation is a material research step, but pattern increment, inference, target calibration and prospective validation remain open.


## 2026-12-29 — User approval: first-touch incremental pattern comparison design

- **Approval recorded:** user explicitly approved the proposed first-touch pattern-comparison design. Scope: retain the existing seven screened TA-Lib pattern families and their frozen detector/trend definitions; inspect only the six completed candles immediately preceding each Donchian breakout; exclude the breakout candle; preserve 48-bar pattern de-clustering; test UP and DOWN separately; keep every eligible technical event in the population; compare pattern-present with pattern-absent events using the same event identities, entry timing, first-touch barriers, horizons and F/A/U/N/C definitions; keep family-level counts descriptive unless separately authorized.
- The prior approved pattern specification is UP-only. Applying its seven pattern families and same detector/trend definitions to DOWN structural breakouts is the approved research extension here; it must be labelled as such and must not be presented as a result from the earlier UP-only experiment.
- **Primary comparison estimand:** for each asset × lookback × direction × ATR distance × horizon × chronological partition, compare the first-touch outcome distribution between pattern-present and pattern-absent eligible Donchian events. Report event counts and F/A/U/N/C separately; do not remove pattern-absent events from the technical baseline. A pattern flag is determined only from qualifying pattern events timestamped within the six prior completed candles. If an event has no qualifying pattern, it remains in the absent group.
- **No target selection:** do not choose a pattern family, ATR distance, horizon, asset or lookback by its raw best result. The seven-family pooled flag is the sole confirmatory pattern feature for this pass; family/polarity breakdowns are descriptive only.
- **Uncertainty and multiplicity limitation:** the user-approved design requires uncertainty and multiplicity to be reported, but it does not specify a dependence-aware estimator, resampling unit, confirmatory test family or correction method. Those are not supplied by the study-case PDF. Do not invent them or publish significance claims. First produce the paired descriptive ledger and configuration-level F/A/U/N/C tables. Before inferential claims, present a separate estimator/multiplicity proposal for approval.
- **Execution constraint encountered:** this session's local Python environment does not have TA-Lib installed, and the connected GitHub actions tools exposed read/list/log/artifact operations but no workflow-dispatch operation. The exact TA-Lib definitions/default candle settings are part of the frozen prior protocol; a hand-coded approximation would not be an acceptable substitute. No TA-Lib pattern detections or first-touch pattern comparison were run in this pass. No code, workflow, data or Pine files were changed.
- **Next execution step:** run the frozen detector using the actual TA-Lib package/version in a controlled GitHub Actions research runner, with integrity-gated segments and full event ledger. Then publish descriptive comparison outputs. Keep progress at 75% until those outputs and subsequent inferential/validation work exist.


## 2026-12-29 — Existing TA-Lib workflow recovered; not safe to reuse for approved first-touch extension

- Repository tree inspection found an existing active manually-triggered workflow: `.github/workflows/run-candlestick-six-bar-breakout-test.yml` (workflow ID 470017618). It installs `TA-Lib==0.6.8` and runs `scripts/run-candlestick-six-bar-breakout-test.py`. Correction to the previous status note: the workflow itself exists and is configured for `workflow_dispatch`; what is unavailable in the connected GitHub action toolset is a workflow-dispatch operation. It can be manually launched through the GitHub Actions UI.
- Exact frozen TA-Lib detector implementation was recovered from the main-branch script and its protocol. Seven functions: `CDLHARAMI`, `CDLHIKKAKE`, `CDLENGULFING`, `CDLHAMMER`, `CDLHANGINGMAN`, `CDLDOJISTAR`, `CDLINVERTEDHAMMER`; library defaults, no custom candle settings; source pins TA-Lib 0.6.8 in the workflow. Trend gate uses 36-bar SMA and six consecutive slope changes; bullish reversal patterns require downtrend and bearish require uptrend; family/polarity/phase detector de-clustering is 48 bars.
- **Do not run this existing workflow for the newly approved first-touch extension.** The script's `read_rows` reads OpenTime and OHLCV but ignores CloseTime, so shortened-duration rows can pass. Its continuity check only tests 4H OpenTime spacing. It only detects UP breakouts. It evaluates fixed-horizon returns and one-position non-overlapping trades, not the approved first-touch event population with overlapping signals, separate UP/DOWN, and F/A/U/N/C outcomes. Its original pattern protocol also de-clusters the flagged breakout subset, which would drop eligible technical events and conflict with the newly approved all-event present/absent comparison if carried over literally.
- Safe reuse boundary: the actual TA-Lib pattern functions, default settings, family/polarity filters, trend gate and detector-level 48-bar de-clustering can be preserved. The data loader must instead enforce exact full-duration CloseTime and segment resets; the structural event set must be the integrity-gated UP and DOWN event identities; pattern flag must be assigned without dropping pattern-absent or pattern-present technical events; first-touch outcomes must use the approved ATR/barrier/horizon protocol. The six-candle lookback is causal and excludes the breakout candle.
- No workflow was launched, no source code/workflow/data changed, and no approximation was used. The old workflow is not a valid execution route until a separate integrity-gated first-touch runner is prepared. Creating or modifying that runner is a code/workflow change and has not been authorized by the user's standing read-only continuation rule.
- Research progress remains 75%. Next safe action: present the exact execution artifact/change scope for explicit authorization, or continue protocol-level audits without running the stale workflow.


## 2026-12-29 — Detailed static audit of the legacy TA-Lib runner against the approved first-touch contract

The exact source `scripts/run-candlestick-six-bar-breakout-test.py` (main SHA `9fd301591a9c356e191f56eeea260548d14bed08`) and its legacy protocol were read in full. Additional incompatibilities confirmed:

1. **Data segmentation:** the loader reads OpenTime and OHLCV only. `contiguous_segments` uses 4H OpenTime adjacency, so it cannot split at shortened/zero-duration rows. The new runner must consume the already agreed exact-duration row eligibility and hard segment boundaries.
2. **Structural event population:** the legacy runner has its own UP-only Donchian detector. The approved experiment must use the same integrity-gated baseline event identities for both UP and DOWN, preserving the existing armed/re-arm semantics and lookbacks 20/40/55/80. It must not invent a second subtly different trigger.
3. **Pattern trend gate:** the existing implementation computes a 36-bar SMA within its OpenTime-only segments, then requires six consecutive SMA slope changes ending before each pattern candle. This exact source-equivalent gate and the pattern-specific polarity restrictions are candidates to preserve, but must reset on the new exact-duration segments.
4. **TA-Lib phase and spacing:** Hikkake setup and confirmation are represented as separate phases; spacing key is family × polarity × phase. Other families use family × polarity. Preserve these source semantics and TA-Lib signed output codes in the event ledger.
5. **Six-candle lookback:** legacy flagging scans the six immediately preceding completed candles and excludes the breakout candle, consistent with the approved window. The new implementation must also ensure the full six-candle window lies inside one valid segment and the same chronological partition.
6. **Population contamination by old simulator:** legacy `trades_for_split` imposes one active event per horizon and uses fixed-horizon close returns. Its `spaced_subset` applies another 48-bar spacing to pattern-positive breakout events. Both conflict with the approved first-touch population, which retains all eligible event identities and overlapping signal paths. Neither restriction is to be carried into the new comparison.
7. **Legacy inferential machinery:** its 48-bar paired bootstrap compares flagged subset against the full baseline despite subset selection and its matched-random schedule matches a different event-count/spacing estimand. These outputs cannot be repurposed as uncertainty or benchmark evidence for the new first-touch experiment.

Implementation invariant for any future authorized runner: first construct one canonical eligible technical-event ledger (asset, lookback, direction, signal index/time, boundary, segment, partition, signal-close ATR); attach the pooled binary pattern flag and full pattern-hit metadata without dropping any event; then evaluate the same event IDs and first-touch paths for both flag groups. Pattern detection must never determine whether the underlying technical event exists.

No new calculations were performed. No source, workflow, market data, Pine code, or indicator setting changed. Read-only continuation only; progress remains 75%.


## 2026-12-29 — External source and provenance audit before pattern-runner execution

### Authoritative external references checked

- TA-Lib's official GitHub organization and official Python wrapper repository: https://github.com/TA-Lib/ta-lib-python
- TA-Lib Python wrapper release v0.6.8: https://github.com/TA-Lib/ta-lib-python/releases/tag/v0.6.8 (release shown by the official repository; release commit short SHA `cbd8921`). The existing research workflow pins `TA-Lib==0.6.8`; retain that version for parity with the already frozen detector study unless a separately approved change is made.
- PyPI release record for TA-Lib 0.6.8: https://pypi.org/project/TA-Lib/0.6.8/. PyPI currently reports **no provenance attestation** for files in this release. This is a supply-chain transparency limitation; do not describe the wheel as provenance-attested. The release remains traceable to the official TA-Lib project, but the workflow should record the installed package version and artifact hashes if obtainable.
- Binance official public historical market-data repository: https://github.com/binance/binance-public-data. It documents 4h kline archive files and SHA-256 `.CHECKSUM` files. It also documents the SPOT timestamp-unit change from milliseconds to microseconds beginning 2025-01-01.
- Binance official Spot REST API documentation: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data. It defines the kline fields, including open time, OHLC, base volume, close time, quote volume and trade count; klines are identified by open time.
- Binance official public market-data-only endpoint documentation: https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md.

### What the repository already verifies

- `scripts/verify-binance-4h-candles.mjs` downloads official Binance daily/monthly archive files, verifies their supplied SHA-256 checksums, and compares selected project rows. It also compares four selected historical timestamps against the current Binance REST kline endpoint.
- Its current coverage is targeted: 90 rows across correction-date checks plus four special timestamps, with monthly archive and current REST checks for those special timestamps. It is **not** a full-history validation of all 62,399 project CSV rows.
- Therefore the existing local CSVs have strong selected-row corroboration, but must not yet be described as fully archive-verified. The DATA-01 row-integrity audit validates internal duration/continuity/price/volume consistency; it does not independently authenticate every historical row against Binance.
- The new first-touch pattern workflow must not silently upgrade this provenance claim. Before interpreting its results as fully source-verified, add a full-history archive/checksum comparison or explicitly label the source limitation in every result report.

### Implementation consequence

- Preserve the exact seven TA-Lib functions, defaults and existing detector/trend/de-clustering semantics from the frozen 0.6.8 experiment.
- Add full-history Binance archive verification as a hard pre-analysis gate for the new runner, or keep the output explicitly marked as using repository CSVs with only selected-row Binance corroboration. No archive mismatch may be silently normalized away; report missing rows, extra rows, field differences, archive URL and checksum.
- Do not substitute an unofficial market-data mirror, third-party pattern library, blog formula or a hand-coded candlestick approximation.
- The study-case PDF remains the governing research foundation. External references authenticate library/API/data semantics; they do not override the PDF or authorize new indicator formulas.
- No new market calculations or workflow execution occurred in this source audit. No source/data/Pine change was made. Research progress remains 75%.


## 2026-12-29 — First-touch pattern runner and source-verification gate added

- Added research-only runner: `scripts/run-first-touch-pattern-comparison.py`.
- Added manually triggered GitHub Actions workflow: `.github/workflows/run-first-touch-pattern-comparison.yml`, workflow ID 472614707. It is restricted to read-only repository permissions, pins checkout/setup-python/upload-artifact actions by commit SHA, uses Python 3.12, pins NumPy 2.2.6 and TA-Lib 0.6.8, and uploads output artifacts. Existing legacy workflow is unchanged.
- The runner first downloads every official Binance Spot 4h monthly archive spanning each of the four project CSV date ranges, verifies each supplied SHA-256 checksum, and compares every eligible full-duration project row on OHLC, base volume, close time, quote volume and trade count. Any eligible-row mismatch, missing archive row, checksum error or archive retrieval failure blocks all pattern/first-touch calculations. Official rows absent from the project files are counted and listed but never inserted; this preserves the frozen no-fill/gap-boundary policy. Shortened/zero-duration/otherwise invalid project rows are excluded from feature calculations.
- The runner records project CSV SHA-256, monthly archive URLs and hashes, TA-Lib wrapper/C runtime versions, NumPy version and per-asset verification results in `provenance.json`.
- After source verification passes, it uses the actual TA-Lib 0.6.8 functions and frozen seven-family detector rules, the existing 36-SMA/six-slope trend gate and 48-bar family/polarity/phase de-clustering. It calculates TA-Lib ATR(14) inside exact-duration segments, preserves armed-state Donchian UP/DOWN event identities, attaches the pooled pattern flag from the six prior completed candles, and retains all structural events. Events without an evaluable six-candle window remain in the structural ledger as `not_evaluable`, not mislabelled pattern-absent.
- Outputs are structural-event ledger, pattern-detection ledger, event × distance × horizon first-touch ledger, grouped F/A/U/N/C summary, provenance and report. No inference estimator, p-values, confidence intervals, matched-random test or calibrated probabilities are introduced.
- The existing archive verifier only corroborates a selected 90 correction-date rows and four special timestamps. The new runner's full-history monthly archive gate is designed to close that gap before producing results.
- **Execution status:** files were committed to the research branch; no successful workflow run or research artifact has yet been observed. The connected GitHub actions interface does not expose workflow dispatch. The workflow is available for manual launch in GitHub Actions. Do not claim the analysis has run until an artifact and successful run logs are retrieved and inspected.
- TA-Lib 0.6.8 is pinned to the official project's release, but PyPI reports no provenance attestation for its release files. The run manifest records installed versions; the absence of a PyPI attestation remains a disclosed package supply-chain limitation.
- No market data, existing workflow, Pine code, live indicator formula or PR merge was changed. Research progress remains 75%.


## 2026-12-29 — First workflow attempts and Binance archive retrieval correction

- Workflow run 1: `52469355711`. Python 3.12 setup, pinned NumPy/TA-Lib installation, TA-Lib wrapper check and `py_compile` all passed. Research step stopped at the Binance source gate on HTTP 404. No analysis or output artifact was produced.
- Workflow run 2: `52469495945`. It reached provenance serialization, but failed because the TA-Lib C runtime version is returned as bytes and was inserted into JSON without decoding. This exposed a reporting bug, not a pattern or first-touch calculation.
- The successful runtime check identified wrapper `TA-Lib 0.6.8` and underlying C runtime `0.6.4 (Oct 20 2025)`. These are distinct version identifiers and both are retained in the manifest.
- Corrected runtime-version serialization to decode the C version and improved source-gate error reporting. Added a fallback for months whose monthly archive is not yet available: retrieve the relevant daily 4h archives and verify each daily .CHECKSUM. Binance's official public-data documentation says daily files become available the next day and monthly files on the first Monday; daily fallback is therefore an official-source route, not a mirror or substitute.
- The source gate now prints per-asset verification diagnostics into the workflow log and records monthly/daily archive URLs, hashes and row counts. If a daily file or checksum is unavailable, it still fails closed.
- Latest script change SHA: `a16623dfbf041d77396993f04f08eb48b6109aa8`. The latest fallback/diagnostic code has not yet been observed in a successful workflow run. No pattern/first-touch results exist.
- Research remains 75%. No market data, legacy workflow, Pine code or indicator settings changed; PR #2 remains open/unmerged.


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


## 2026-12-29 — First successful workflow execution reached the Binance source gate; data discrepancies block analysis

- Checked GitHub Actions run #13, run ID `52473768050`, on branch `research/master-notes-and-decision-log`, head commit `d49165dcb1040ebdaa70d71a09f544fee13dc5bc`. Python setup, pinned package installation, TA-Lib runtime verification, runner compilation and artifact upload all succeeded. The Binance full-history verification step failed, so the runner stopped before any pattern or first-touch calculations. This is the first execution of the corrected runner; it confirms the prior TA-Lib bytes/JSON issue and archive-404 path did not stop this run, but it does not validate the research calculations.
- The uploaded diagnostic artifact `first-touch-pattern-comparison` (artifact ID `18124487126`, SHA-256 `b953bf6353938d9f7ed187cb8b2a1b6202581c37b331c1838856ba7867e9da8f`) was retained. The job log contains the full source-verification report. All four symbols failed the strict row-comparison gate: BNBUSDT 5 mismatched rows; BTCUSDT 13; ETHUSDT 5; SOLUSDT 5 (28 mismatch records total). There were no missing official references. Eligible project rows that matched: BNB 13,989/13,994; BTC 20,428/20,441; ETH 13,988/13,993; SOL 13,927/13,932.
- The mismatches are not safely dismissible as volume-only. Many compare Volume, QuoteVolume and Trades; however, the report also identifies price/time-field discrepancies, including BTC 2017-09-06 CloseTime (project 1504713599999 vs Binance 1504713600000), ETH 2020-10-27 04:00 UTC Low (project 1049.01 vs Binance 1063), and BTC 2026-12-21 00:00 UTC Low/Close (project 45775/45906.5 vs Binance 45510.72/45580.63). The common timestamps in the mismatch inventory include 2020-10-27 04:00 UTC, 2021-01-11 08:00 UTC, 2021-01-21 08:00 UTC, 2021-12-24 00:00 UTC and 2021-12-27 04:00 UTC. The BTC report additionally contains older isolated records and the 2026-12-21 record. The source gate's strictness is doing its job: no unverified price/volume rows were allowed into the comparison.
- Important distinction: the existing DATA-01 audit's internal CSV-shape counts did not establish agreement with official Binance archives. This run provides direct checksum-backed archive comparison and reveals mismatches that must be reconciled at row level before any calculation. Do not infer that every mismatch is a real market-data error until the exact archive files, project CSV row and source-generation history are reconciled. Do not silently overwrite or exclude mismatched rows, and do not relax the gate.
- Next read-only task: inspect all 28 mismatch records from the retained report, group exact timestamp/field discrepancies across assets, and compare them with the original Binance archive rows and the project CSV provenance. Classify each as source revision, timestamp convention, project-file corruption/merge, parser issue, or unresolved only when evidence supports that classification. Any correction to market data or runner behavior requires a separately justified proposal and approval before implementation.
- No first-touch or pattern results exist from this run. No market data, runner, workflow, Pine or indicator code was changed. Research progress remains 75%; PR #2 remains open and unmerged.


## 2026-12-29 — Mismatch provenance investigation: Binance's 2022 archive correction is a strong lead, but row-level attribution remains open

- Downloaded and inspected the retained workflow artifact `first-touch-pattern-comparison.zip` (artifact ID `18124487126`), including its complete `provenance.json`. The artifact's project CSV SHA-256 values are BTC `bbe805e6c69cf1bc32009d414e509575b3b4a83600c29fb8c86186eb5185459c`, ETH `0d6c9b06dc991bb3e65d5efd73ce5c4cc33af7e7dbb01a39bca6540c3ca6c583`, SOL `d16856b312175644d032bc20e425e15415576c85998677e52bfe8ada07483761`, BNB `a65e796c972dbcec02fad5b4a963428ab204f7d602ef492fcc31d9031cec8512`. The artifact records TA-Lib Python 0.6.8, C runtime 0.6.4 and NumPy 2.2.6. It confirms the workflow's official monthly archives were individually checksum-verified before row comparisons.
- Grouped the 28 mismatch records: 20 are the same five timestamps across all four assets (2020-10-27 04:00, 2021-01-11 08:00, 2021-01-21 08:00, 2021-12-24 00:00, 2021-12-27 04:00 UTC). Every one of those 20 rows has Volume, QuoteVolume and Trades differences. Six additional BTC rows in 2018-11, 2019-05, 2018-12, 2019-10 and two 2019-12 bars also differ only in Volume, QuoteVolume and Trades. The remaining two records are a BTC 2017 CloseTime one-millisecond discrepancy and a BTC 2026-12-21 row with Low, Close and volume/trade-field differences. The ETH 2021-01-11 row additionally has a Low discrepancy (1049.01 local vs 1063 official).
- Found a relevant primary-source archive history. Binance's public-data README explicitly says archived files may be updated for recently discovered issues and lists `updates/2022-08-08_kline_updates.zip` as "Fixed inconsistent data". The official merged PR #174 is titled "Kline data update" and its body says "Data update for archived klines"; merged 2022-08-09. This is a strong plausible explanation for the 26 pre-2022 rows with volume/trade discrepancies, but it is not yet proof that each of these exact rows is contained in that correction bundle. The update ZIP's per-file old/new checksum manifest and row payload still need to be matched to the 28 mismatches before assigning that cause.
- Inspected project CSV Git history: all four CSVs were first added together by `1fd0fe50bfd081bcac6bf2cc14fcac747ad27c6e` on 2026-12-21 08:28:45 UTC (message "Add files via upload"), then moved without content change by `de4727c098acefd10801ebbb9a85d639d11cc002` at 08:31:05 UTC. There is no earlier file-level Git history to establish when the CSVs were originally downloaded, from which exact archive snapshot, or whether the Binance 2022 correction bundle had been applied. Therefore local-file provenance is currently insufficient to decide whether the 26 older discrepancies are stale pre-correction data or another source mismatch.
- BTC's 2026-12-21 00:00 UTC mismatch cannot be explained by the 2022 correction. It is a separate unresolved recent-row discrepancy. The 2017 BTC CloseTime mismatch is also a separate timestamp-convention/representation issue until confirmed from the exact archive payload; do not silently normalize a one-millisecond difference as harmless.
- The runner's strict verifier compares eligible project rows to the currently checksummed official archive snapshot, but the research corpus itself has no recorded download timestamp/source commit. This is now a distinct DATA-01 provenance gap. Keep all 28 rows gated. No auto-repair, row exclusion, source-gate relaxation, or recalculation is approved or performed.
- Next read-only investigation: obtain the exact Binance 2022-08-08 correction bundle/manifest and map old/new checksums to the affected symbol-month archives; separately resolve the BTC 2017 CloseTime conversion and BTC 2026 row. Then document a deterministic source refresh/reconciliation plan for approval before changing the dataset. Do not advance to pattern/first-touch calculations until the gate passes.
- No code, workflow, market data, Pine or indicator changes were made. Research progress remains 75%; PR #2 remains open/unmerged.


## 2026-12-29 — DATA-01 follow-up: Binance correction bundle confirmed, row attribution still open

- Verified the official Binance public-data PR #174 metadata through the GitHub API. It is titled `Kline data update`, was merged on 2022-08-09 (merge commit `d246b9785575078d02730d02240bf99d9f36feec`), and its body links `2022-08-08_kline_updates.zip`. The PR added that ZIP to the official repository (Git blob `90631298cf50ac2e1ee8372a087767b010d78a21`; repository API reports 6,653,240 bytes) and added the README update table. The current official README states archived files may be updated after recently discovered issues and that the update index provides checksums for replaced and replacement files. This confirms a genuine official Kline-correction bundle exists; it does NOT establish that any of our 26 older mismatch rows were included.
- Exact mapping remains pending: the ZIP's internal member list and old/new checksum manifest have not yet been inspected, so no affected symbol/month can yet be tied to the local rows. Keep the 2022 correction explanation as a hypothesis only. The 20 cross-asset records at five shared timestamps and six additional BTC volume/trade-only records remain unresolved at row level; the ETH 2021-01-11 08:00 row also has a material Low difference (1049.01 local vs 1063 official), so this group is not safely described as volume-only.
- Reconfirmed the separate BTC 2026-12-21 00:00 UTC local row at CSV line 20463: Open 46442.96 and High 46472.66 agree with the archive, while Low 45775 vs 45510.72, Close 45906.5 vs 45580.63, Volume 1430.19296 vs 3233.01714, QuoteVolume 65895885.598515 vs 148505056.0191275, and Trades 324507 vs 768429 disagree. This is a single-row, post-2022 discrepancy and cannot be attributed to the 2022 correction bundle. Preserve as unresolved; do not overwrite it or infer the cause.
- BTC 2017-09-06 12:00 UTC line 124 has local CloseTime 1504713599999 (the expected inclusive 4-hour close under the project's duration rule) while the currently checksummed archive row is reported as 1504713600000 (the next interval boundary). This may be a historical timestamp convention/data anomaly, but it is still an exact-source mismatch. Do not silently normalize or special-case it without examining the original archive row and Binance API convention for that historical period.
- The official README independently documents Spot Kline field order and the timestamp-unit change to microseconds from 2025-01-01. The runner's archive parser normalizes microseconds to milliseconds based on magnitude; the affected 2017 row predates that unit change, so the 1 ms issue is not explained by the 2025 unit transition.
- Read-only limitation in this pass: the GitHub connector exposes the correction ZIP's blob metadata but not its binary payload; the archive has therefore not been unpacked or checksum manifest parsed. No claim is made that the bundle was examined. Next task is to obtain the bundle payload through a supported file path and map its old/new checksums to the exact monthly archives. In parallel, obtain an independent authoritative row for the BTC 2017 and 2026 discrepancies (official archive/API) and reconcile with the local CSV provenance.
- No data, code, workflow, Pine or indicator settings changed. No first-touch/pattern calculations were run. Progress remains 75%; PR #2 remains open/unmerged and its description still incorrectly says documentation-only.


## 2026-12-29 — DATA-01: inspected Binance 2022 correction manifest; candidate does not map to our mismatches

- Retrieved the official `updates/2022-08-08_kline_updates.zip` from the Binance repository using GitHub's base64 file-content endpoint and inspected its ZIP central directory and decompressed the manifest `2022-08-08_kline_updates.csv`. ZIP SHA/blob identity: `90631298cf50ac2e1ee8372a087767b010d78a21`; decoded archive size 6,653,240 bytes. The manifest has 73,234 data records and columns `File Path, Original File Checksum, New File Checksum`.
- Filtered the complete manifest for the four research symbols (BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT) at 4h Spot Klines. It contains 15 records in total, all for **daily** archives (no monthly 4h archive records). Their dates are BNB 2021-10-23, 2021-11-01, 2021-11-09, 2022-01-26, 2022-03-10, 2022-03-28, 2022-04-08; BTC 2021-08-02, 2022-03-10, 2022-03-14, 2022-03-22; ETH 2021-06-28, 2021-12-17, 2022-03-10; SOL 2022-03-10.
- None of those daily archive dates contains the 28 mismatched candle timestamps identified by DATA-01 (the five shared dates in 2020-10, 2021-01 and 2021-12; BTC-only 2018/2019 dates; ETH 2021-01-11). In particular, the ETH 2021-12-17 daily file is not the 2021-12-24 or 2021-12-27 file. There are no matching symbol/date 4h records for the discrepancy timestamps and no monthly 4h records for these four symbols in the manifest.
- Therefore the 2022-08-08 correction bundle is now ruled out as a direct row/archive explanation for the 28 observed mismatches. The earlier hypothesis that it may explain the 26 pre-2022 mismatch rows must be retired. This does not explain the mismatches; it narrows the search. Do not apply any of these manifest replacements to the research corpus.
- The two independent BTC discrepancies remain: 2017 CloseTime one-millisecond difference and 2026-12-21 OHLC/volume/trade mismatch. No source correction has been identified for either.
- Next: investigate whether local CSV rows came from a different Binance endpoint/snapshot or were modified during initial acquisition; compare monthly-vs-daily official archive rows for representative mismatches if obtainable, and seek independent official API/archive confirmation for the BTC 2017 and 2026 rows. Preserve all mismatches behind the strict gate.
- No data, code, workflow, Pine or indicator settings changed. No first-touch/pattern calculations were run. Progress remains 75%; PR #2 remains open/unmerged.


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


## 2026-12-29 — outcome-independent benchmark interpretation audit (literature and estimand review)

### Question

Does the completed first-touch/pattern analysis establish that detector timing or pattern-conditioned projections outperform ordinary eligible market times? If not, what benchmark can be interpreted without overstating the evidence?

### Findings

- The completed conditional first-touch inference estimates the difference in favourable-first-touch share between pooled-pattern-present and pooled-pattern-absent observations **within the observed Donchian event population**. It does not compare Donchian event times with an outcome-independent opportunity population and does not test whether the detector adds predictive information over a baseline available at the same decision time.
- A schedule generator that preserves the observed event count, chronological order, direction labels and selected context labels can create a useful *constructed timing reference*. Those constraints alone do not establish that the observed deterministic Donchian event schedule is exchangeable with the generated schedules under a null hypothesis. The detector is a deterministic function of the same historical price path whose subsequent outcomes are being measured. Therefore a schedule-tail proportion must not be described as a confirmatory randomization p-value, causal effect, or family-wise error-controlled result unless a defensible assignment/exchangeability model is supplied.
- The existing regime-matched fixed-horizon benchmark answers a narrower, historical timing-comparison question. Its regime uses the completed signal candle (regimes[i]), and its one-position-at-a-time spacing is integral to that fixed-horizon portfolio estimand. Neither feature should be silently transferred to the approved overlapping per-signal first-touch population. The source-level actual/random eligibility and ordered-slot audits remain design reviews, not an approved first-touch randomization protocol.
- The 2026-12-29 influence-function inference is also a different question: it quantifies conditional pattern-present versus pattern-absent F-share differences across the frozen 768-cell family. Its stationary-bootstrap and Romano–Wolf calculations do not supply the missing detector-versus-opportunity benchmark or repair the exchangeability problem of a separate schedule generator.
- The current F-share estimand counts F divided by all eligible events, with A/U/N/C retained in the denominator. This is the approved conditional association estimand for that analysis. It must not be relabelled as a calibrated probability of favourable touch among fully observed paths. In particular, C denotes right-censored/unresolved follow-up, not a market outcome equivalent to N. Any future probability forecast for F/A/U/N at a fixed horizon needs an explicit censoring/observation contract and an estimator/scoring rule that respects it.
- The previous target study already compared statistical price-path references, direct reach frequencies and structure-adjusted target variants at 0.5/1/1.5/2 ATR and 24/48 bars. Its reported result remains: unconditional reach frequencies were broadly stable, first-touch at 1 ATR/24 bars was close to even F versus A, structural breakout conditioning did not consistently improve reach, relative-ATR grouping worsened macro Brier score, and S/R caps/proximity did not improve the tested error measures. These are descriptive historical findings, not a calibrated forecast model or a selected live target formula.

### Literature cross-check

- White (2000), *A Reality Check for Data Snooping*, provides a bootstrap framework for testing whether the best model in a searched family has predictive superiority over a specified benchmark. It addresses data reuse/model search; it does not make an arbitrary synthetic timestamp schedule exchangeable with deterministic signal times.
- Hansen (2005), *A Test for Superior Predictive Ability*, improves the model-family comparison with studentization and a sample-dependent null. It likewise presupposes a meaningful, consistently evaluated candidate-model/benchmark loss family.
- Diebold & Mariano (1995), *Comparing Predictive Accuracy*, formalizes paired forecast-loss comparisons and allows serially correlated forecast errors under its conditions. This is a forecast-evaluation framework, not a test of a detector's causal effect from a schedule generator.
- Giacomini & White (2006), *Tests of Conditional Predictive Ability*, provides an out-of-sample framework for testing whether relative forecast performance varies with conditioning information. It is relevant if the project develops forecasts available at each eligible decision time, but does not validate retrospective outcome-conditioned grouping.
- Politis & Romano (1994), *The Stationary Bootstrap*, develops inference for weakly dependent stationary observations. Its assumptions and target statistic still matter; use of a stationary bootstrap does not itself validate a nonstationary crypto application or an invalid schedule-null interpretation.

Primary references:
- White, H. (2000), “A Reality Check for Data Snooping,” *Econometrica*, 68(5), 1097–1126. DOI: https://doi.org/10.1111/1468-0262.00152.
- Hansen, P. R. (2005), “A Test for Superior Predictive Ability,” *Journal of Business & Economic Statistics*, 23(4), 365–380. DOI: https://doi.org/10.1198/073500105000000063.
- Diebold, F. X. & Mariano, R. S. (1995), “Comparing Predictive Accuracy,” *Journal of Business & Economic Statistics*, 13(3), 253–263. DOI: https://doi.org/10.1080/07350015.1995.10524599.
- Giacomini, R. & White, H. (2006), “Tests of Conditional Predictive Ability,” *Econometrica*, 74(6), 1545–1578. DOI: https://doi.org/10.1111/j.1468-0262.2006.00718.x.
- Politis, D. N. & Romano, J. P. (1994), “The Stationary Bootstrap,” *Journal of the American Statistical Association*, 89(428), 1303–1313. DOI: https://doi.org/10.1080/01621459.1994.10476870.

### Research sequencing recommendation — proposal only, not approved

1. Keep the existing first-touch ledger and accepted inference frozen. Do not reinterpret its pattern result as detector timing edge.
2. Separate two future questions: (a) descriptive location of the actual detector schedule within a fully disclosed constructed timing reference; and (b) genuine out-of-sample forecast improvement over a simple baseline. Do not combine them into one p-value.
3. For (b), first define a forecast issued at every eligible timestamp using only information available by the completed signal close, with an unconditional or simple historical baseline trained only on earlier data. Compare candidate and baseline forecasts on the same chronological future opportunities using a predeclared, outcome-appropriate loss. If estimating conditional predictive value, use a predeclared conditioning set and an out-of-sample framework such as Giacomini–White; if comparing a searched family, use a suitable data-snooping/model-family procedure such as Reality Check or SPA. Dependence, overlapping horizons, multiple assets and model estimation must be represented in the chosen inference design.
4. Before scoring any fixed-horizon first-touch probability, resolve how right-censored C observations enter the target and loss. Do not score C as N or silently discard it. UP/DOWN and BTC/ETH/BNB remain separate primary strata; SOL remains optional context.
5. Freeze the benchmark, forecast target, eligible timestamp population, features/readiness, training/update schedule, loss, uncertainty/multiplicity procedure and prospective holdout before calculations. Any formula or estimator not specified by the governing study-case PDF must be presented for explicit user approval before implementation or market-data calculation.

### Status and boundary

- This is a source/literature and estimand-interpretation audit only. No event schedules, new outcomes, forecasts, p-values, confidence intervals, simulations or market-data calculations were generated.
- No approved first-touch outcome definition, DATA-01 rule, event ledger, inference result, target distance or indicator formula was changed.
- No research script, workflow, market-data CSV, Pine code or live indicator setting was changed.
- Research progress remains **80%**. The benchmark interpretation is now clarified; the next work is to draft the prospective forecast-versus-baseline protocol and resolve its censoring target before asking for approval. Projection calibration/robustness and untouched prospective validation remain open.
- The research branch is currently divergent from main in the repository comparison (354 commits ahead, 5 behind at the time of this audit). Do not merge, rebase or retarget PR #2 as part of this work; preserve the branch and resolve branch divergence separately before any integration decision.


### Additional source review — scoring forecasts when first-touch paths are censored

- In the approved first-touch labels, F and A are distinct first-touch causes; U is a same-candle ambiguous double touch; N is an observed no-touch through the full H horizon; C is unresolved follow-up interrupted by an invalid/missing boundary. These states are not interchangeable.
- A fixed-H forecast of favourable first touch is naturally a cumulative-incidence question when adverse first touch can occur first. Treating A as ordinary censoring would overstate the favourable event probability; A is a competing event. U also needs an explicit policy (separate ambiguous cause or sensitivity bounds); it cannot be silently assigned to F or A.
- C is right-censoring, not a negative observation. Prediction-error methods for right-censored outcomes use censoring-aware weighting or related estimators. Gerds & Schumacher (2006) establish a modified Brier-score estimator under conditional independence of censoring and event time given covariates. Schoop et al. (2011) specifically study predictive accuracy for competing-risk time-to-event models. Those are methodological foundations, not evidence that the required censoring assumptions hold for this crypto dataset.
- The observed C mechanism is tied to data-integrity boundaries (missing/partial/invalid candles or split/segment interruption). Its independence from the latent first-touch process, conditional on a pre-signal information set, has not been established. IPCW would require a credible censoring model, adequate positivity/support, and diagnostics for extreme/unstable weights; it must not be adopted by default.
- A complete-case fixed-H Brier score would instead estimate performance among paths with complete follow-up and can be selected if path completeness relates to market era, regime or event features. It is not automatically unbiased for all eligible opportunities. Both approaches therefore need a declared estimand and a censoring-selection audit before approval.

Additional primary sources:
- Graf, E., Schmoor, C., Sauerbrei, W. & Schumacher, M. (1999), “Assessment and comparison of prognostic classification schemes for survival data,” *Statistics in Medicine*, 18(17–18), 2529–2545. DOI: https://doi.org/10.1002/(SICI)1097-0258(19990915/30)18:17/18<2529::AID-SIM274>3.0.CO;2-5.
- Gerds, T. A. & Schumacher, M. (2006), “Consistent Estimation of the Expected Brier Score in General Survival Models with Right-Censored Event Times,” *Biometrical Journal*, 48(6), 1029–1040. DOI: https://doi.org/10.1002/bimj.200610301.
- Schoop, R., Beyersmann, J., Schumacher, M. & Binder, H. (2011), “Quantifying the predictive accuracy of time-to-event models in the presence of competing risks,” *Biometrical Journal*, 53(1), 88–112. DOI: https://doi.org/10.1002/bimj.201000073.


## 2026-12-29 — forecast evaluation and censoring protocol design (proposal; no calculations authorized)

### Source-code audit of C

- Inspected `scripts/run-first-touch-pattern-comparison.py` at the current research branch. Its `touch()` loop returns C when the requested horizon ends before H observations have been accumulated.
- The loop stops when the next row is beyond the available data, belongs to a different integrity segment, or lies after the current chronological partition's `split_end`. The segmentation function starts a new segment after an invalid row or whenever consecutive valid candle open times are not exactly one 4H interval apart.
- Therefore C is a right-censored observation caused by a follow-up boundary in this dataset design. Candidate boundary classes are: invalid/shortened-row boundary, missing 4H slot, chronological partition end, and dataset end. The source ledger stores outcome and `observed_bars`, but no explicit censoring-reason or censor-time field. The exact counts by cause have not been computed and must not be guessed.
- The partition-end mechanism is administrative and deterministic. It should be separated from actual market-data interruptions. A future audit must classify each C using the first boundary reached and record its timestamp, observed follow-up length, segment, partition, and reason. Do not alter the frozen event ledger while performing this audit.

### Forecast target and outcome contract — proposed, not approved

- Define a point-in-time forecast origin at a completed 4H close. All predictor inputs must be available by that close; the forecast is timestamped before the next candle opens. No later candle, pattern completion, or future segment status may enter the forecast features.
- For a specified direction, ATR distance and horizon H, define the binary target as: 1 if the favourable barrier is first touched by H before the adverse barrier; 0 if the adverse barrier is first touched first or neither barrier is touched by H. This is a direction-specific first-touch cumulative-incidence target; adverse first touch is a competing event, not ordinary censoring.
- F = known target 1; A = known target 0; N = known target 0 after full H follow-up; U = unknown binary label because both barriers were touched in one candle range and OHLC cannot identify their intrabar order; C = unknown binary label because follow-up was interrupted before H.
- U and C must not be silently assigned to F or A, and C must not be recoded as N. UP and DOWN remain separate. For DOWN, F denotes a first move in the defined downward direction; it is not a profitable spot-long outcome and must not be described as a win rate.
- Keep existing distances 0.5/1.0/1.5/2.0 ATR and horizons 24/48 as research comparators only. Do not select live T1/T2/T3 values from them.

### Censoring treatment candidates

1. **Primary assumption-light candidate: bounded paired Brier-loss comparison.** For each same forecast origin, compare candidate and baseline probabilities using the binary Brier loss, but leave U/C labels unknown. For a known F/A/N label, calculate the ordinary paired loss difference. For U/C, calculate the minimum and maximum possible paired loss difference over the two possible binary labels (0 or 1). Aggregate these per-origin lower and upper bounds. If the upper bound for candidate-minus-baseline loss is below zero, the candidate beats the baseline under every assignment of unknown labels; if the interval crosses zero, the comparison is inconclusive; if the lower bound is above zero, the candidate is worse under every assignment. This is a worst-case partial-identification proposal, not an established result. It avoids an independence assumption for censoring but may be wide and conservative.
2. **Secondary descriptive sensitivity: fully observed paths only.** Report the complete-follow-up subset separately, explicitly naming its estimand as performance conditional on complete follow-up. Because completeness is determined using future data and may vary by era/regime, do not present this subset as an unbiased estimate for all forecast origins.
3. **Not selected: inverse-probability-of-censoring weighting (IPCW).** It may be considered only after the boundary-cause audit and a pre-origin censoring model are specified, with evidence supporting conditional independent censoring, adequate positivity, stable weights, and diagnostics. The data-boundary mechanism may depend on era or other conditions; these assumptions are not established.
4. **No scoring of C as N.** No outcome imputation, complete-case-only primary claim, or fitted censoring model is approved at this stage.

### Forecast-versus-baseline design — proposal only

- Forecasts must be generated at the same eligible origins, with only information available at each completed close. Use a simple baseline estimated exclusively from earlier chronological training data. Freeze the training/update schedule before validation.
- Compare candidate forecast families separately: (a) statistical price-path reference; (b) direct first-touch probability forecast; and (c) structure-adjusted probability/target variant. The prior historical target study remains descriptive and does not establish that any of these is calibrated.
- Evaluate BTC, ETH and BNB as separate primary assets; SOL is optional context. Evaluate UP and DOWN separately. Do not pool directions or assets to manufacture a universal result.
- Predeclare distance, horizon, target, forecast origins, feature set, baseline, loss, training schedule, chronological splits, dependence-aware uncertainty and multiplicity family. Overlapping 24/48-bar outcomes create serial dependence; the existing 768-cell influence-function bootstrap is not automatically approved for this new forecast-loss estimand.
- Use paired forecast-loss comparison only after the target and unknown-label treatment are frozen. Diebold–Mariano (1995) supports comparison of paired forecast losses under its conditions; Giacomini–White (2006) addresses out-of-sample conditional predictive ability and estimation uncertainty. Neither paper validates this project's censoring assumptions or arbitrary timestamp randomization.
- Any new estimator, formula, scoring rule or market-data calculation not specified by the governing study-case PDF remains a proposal requiring explicit user approval before implementation or calculation.

### Primary references checked

- Gerds, T. A. & Schumacher, M. (2006), “Consistent Estimation of the Expected Brier Score in General Survival Models with Right-Censored Event Times,” *Biometrical Journal*, 48(6), 1029–1040. DOI: https://doi.org/10.1002/bimj.200610301. The estimator relies on censoring assumptions, including conditional independence given covariates for the modified estimator.
- Schoop, R., Beyersmann, J., Schumacher, M. & Binder, H. (2011), “Quantifying the predictive accuracy of time-to-event models in the presence of competing risks,” *Biometrical Journal*, 53(1), 88–112. DOI: https://doi.org/10.1002/bimj.201000073. Supports treating competing event types explicitly in predictive-accuracy assessment.
- Diebold, F. X. & Mariano, R. S. (1995), “Comparing Predictive Accuracy,” *Journal of Business & Economic Statistics*, 13(3), 253–263. DOI: https://doi.org/10.1080/07350015.1995.10524599.
- Giacomini, R. & White, H. (2006), “Tests of Conditional Predictive Ability,” *Econometrica*, 74(6), 1545–1578. DOI: https://doi.org/10.1111/j.1468-0262.2006.00718.x.

### Status and next gate

- Completed: source-code inspection of the C-generation mechanism and literature/estimand review for censoring-aware prediction assessment.
- Not completed: row-level C cause classification; forecast generation; target scoring; calibration; confidence intervals or hypothesis tests.
- No source data, event ledger, scripts, workflows, Pine code or indicator settings changed.
- No new estimator or scoring rule approved. The bounded paired Brier-loss approach is a proposal for user review, not an adopted method.
- Research progress remains **80%**. The next safe task is a read-only C-cause audit against the frozen event ledger and original verified candle rows. Only after its results are inspected should a final censoring/scoring protocol be selected and submitted for approval.
- PR #2 remains open and unmerged. No merge/rebase or branch integration action occurred.


## 2026-12-29 — read-only C-boundary audit completed against frozen run #70

### Reproducibility gate

- Audited the frozen run #70 artifact (artifact ID `18133008061`), not a regenerated or edited event ledger.
- Recomputed SHA-256 from the current research-branch market-data CSV bytes and matched every hash recorded in run #70 `provenance.json` exactly:
  - BTCUSDT: `830207da0769acc63eaef5e4408e32654b145fcb4144120172bb947c5c1c4185`
  - ETHUSDT: `0d6c9b06dc991bb3e65d5efd73ce5c4cc33af7e7dbb01a39bca6540c3ca6c583`
  - SOLUSDT: `d16856b312175644d032bc20e425e15415576c85998677e52bfe8ada07483761`
  - BNBUSDT: `a65e796c972dbcec02fad5b4a963428ab204f7d602ef492fcc31d9031cec8512`
- The artifact's frozen `first-touch-event-ledger.csv` contains 231 C rows. Reconstructed the first stopping boundary for each distinct symbol/entry-time/observed-length context using the exact matching project CSV bytes and the source-code stopping order. No source rows or ledger rows were edited.

### C classification

| First stopping boundary | C ledger rows | Share of C |
|---|---:|---:|
| Invalid shortened 4H candle row | 157 | 68.0% |
| Chronological partition end | 50 | 21.6% |
| Dataset end | 24 | 10.4% |
| **Total** | **231** | **100.0%** |

- The 157 shortened-row C observations arise from 19 distinct boundary contexts: 14 BTC, 1 ETH and 4 SOL. Each next source row was at the next 4H open but had a CloseTime earlier than the required full-bar CloseTime. No BNB C record was caused by an invalid-row boundary.
- The 50 partition-end C observations arise from six boundary contexts: BTC 6 ledger rows, ETH 6, SOL 32 and BNB 6. The first next candle is after the frozen training partition end (2023-03-27 16:00 UTC).
- The 24 dataset-end C observations arise from five contexts: BTC 4 ledger rows, ETH 8, SOL 8 and BNB 4. The requested horizon runs beyond the final candle available in the frozen project CSV snapshot (data ends on 2026-12-21).
- No C observation's first stopping boundary was a standalone missing-4H-slot boundary. For the shortened-row cases, the first next source row was itself the shortened/invalid row; later history after that row is outside the same integrity segment.
- Counts are ledger rows, not independent events. Multiple rows share a signal origin across direction/distance/horizon configurations; do not treat 231 as 231 independent censoring incidents.

### Interpretation and decision implications

- C is not a single homogeneous censoring mechanism. 68.0% of C ledger rows are caused by the existing fail-closed integrity rule at a shortened source candle; 32.0% are administrative cutoffs (partition end or data snapshot end).
- The shortened-row boundary is observable and deterministic from the source data, but that does not establish that its occurrence is independent of market conditions or future outcomes. Do not assume conditional independent censoring or fit IPCW from this audit alone.
- The partition-end and dataset-end cases are administrative truncation, not evidence of market non-movement. Preserve them as C in the frozen ledger; do not recode them as N.
- The audit supports a stratified descriptive treatment of C by cause. It does not, by itself, establish that the proposed worst-case paired Brier-loss bounds are the best forecast metric. Those bounds remain a proposal requiring review and approval.
- No new market calculations, forecasts, Brier scores, statistical tests, confidence intervals, or probability calibration were run. The only computation was a read-only classification of existing C rows and verification of source-file hashes.

### Next gate

- C-cause classification is complete for frozen run #70.
- Next: inspect the study-case PDF's exact projection/forecast requirements alongside the existing analytical specification and decide which forecast target and benchmark can be evaluated without introducing unsupported assumptions. Then submit the final forecast-scoring protocol for explicit approval before generating forecasts or scores.
- The bounded paired Brier-loss approach remains unapproved; IPCW remains unselected; C remains unknown and is never scored as N.
- No source data, event ledger, research scripts, workflows, or Pine code changed. PR #2 remains open and unmerged; no merge or rebase occurred.
- Research progress remains **80%** because this audit resolves a data-accounting question but does not yet establish forecast calibration, projection robustness, or prospective validation.


## 2026-12-29 — governing PDF and analytical-specification cross-check

The image-only seven-page `study case.pdf` was inspected page by page and compared with `research-protocols/ai-trading-edge-analytical-specification-v1.md` (228 lines; current blob SHA `582d98e5bb8abfecfb3cd5ce54630157b98be316`). The PDF remains the governing discipline source; the analytical specification is the project's consolidated implementation boundary, not a replacement for the PDF.

### PDF requirements mapped to this research

1. **Model role (PDF pp. 1, 7):** the model workflow is data → signal → risk → order. The PDF cautions against asking a model what to buy and instead calls for reading, sorting, comparing and testing whether a score predicts anything. For this project, the indicator remains a transparent measurement/projection tool; the user retains all entry and exit decisions. No order execution or autonomous trade selection is authorized.
2. **Break-even and three baselines (PDF p. 2):** before claiming an economic trading edge, calculate the break-even hit rate using the PDF's cost-aware payoff relation (P_{BE}=(L+C)/(W+L)), with W/L and C defined net of the relevant fees, spread and slippage. Compare against at least three baselines: coin flip, buy-and-hold, and the simplest viable rule. Report the candidate's improvement over the best *metric-compatible* baseline, not its raw score; if the gap is zero, prefer the baseline. These baselines are not interchangeable: coin-flip and a simple rule can be evaluated on a common directional/forecast target; buy-and-hold is an opportunity-cost strategy benchmark evaluated on net returns, not directly on Brier loss. The exact simple rule and the forecast loss remain to be predeclared. The project's existing 0.10% per-side fee assumption and 1/5 bp slippage sensitivities must be stated where economic returns are evaluated.
3. **Chronological validation (PDF p. 3):** never randomly split time series. Train only on earlier data, test only after the cutoff, and leave a gap at least as long as the maximum holding horizon. For any 48-bar forecast/outcome horizon, a future model-validation design must therefore use at least a 48-bar embargo between training outcomes and the validation/test period. The existing first-touch ledger is a descriptive conditional event study, not a fitted forecast model; its near-adjacent train/validation boundary is not permission to reuse that boundary for a future fitted model. The previously exposed recent partition is not an untouched holdout.
4. **Uncertainty and overfitting (PDF pp. 3–4, 6):** repeated runs/uncertainty checks are required; do not trust one confidence value or a single favorable slice. Keep feature sets, scale/definitions and model version frozen during each evaluation. Additional inputs must demonstrate incremental value rather than merely increase complexity.
5. **Risk and deployment stages (PDF pp. 5, 7):** keep risk controls separate from the model's predictive claim. The PDF describes volatility-aware sizing and limits on model authority, but no position-size formula or execution control is adopted here because the current indicator scope is projection-only and no risk budget/entry/exit strategy has been approved. Before any real-size use, the PDF's sequence is backtest → post-cutoff test → paper trading → small real-money stage, with measured costs and results checked at each gate.

### Implications for the proposed forecast protocol

- The earlier proposal that mentioned only a simple historical baseline was incomplete against PDF p. 2. It is superseded by the three-baseline requirement above.
- Do not collapse incompatible metrics into one "best baseline." Forecast accuracy must be compared on the same target and origins; buy-and-hold must be compared as a net-return opportunity-cost benchmark. Any final protocol must explicitly state which baseline is valid for each metric.
- The existing target study already compared statistical price-path references, direct target-reach rates and structure-adjusted variants. It found that unconditional 1 ATR reach frequencies were not equivalent to favourable-first-touch probabilities; first-touch at 1 ATR/24 bars was close to even F versus A; relative-ATR grouping worsened macro Brier; and structure-adjusted caps/SR proximity did not improve tested errors. Those are descriptive historical findings, not calibrated probabilities or a reason to revive rejected structural adjustments.
- The next forecast study must not re-label reach frequency as hit probability. It must define whether it predicts (a) reaching a price level at all, (b) favourable versus adverse first touch, or (c) an economic trade outcome. These are different targets. The study-case PDF does not prescribe the statistical price-path, direct-probability or structure-adjustment formula; any new formula remains a proposal requiring approval before calculation.
- The PDF break-even equation cannot be populated honestly until W, L and C correspond to a defined, approved trade/payoff model. Because the indicator is projection-only and the user decides entries/exits, do not invent a hypothetical strategy merely to manufacture a break-even number. Forecast skill and economic strategy edge must remain separate claims.

### Current decision boundary

- Retain the completed C-boundary audit and all existing event/inference decisions.
- Retain prior rejection of structural target caps and support/resistance proximity as predictive improvements.
- No forecast estimator, target probability, simple-rule baseline, or Brier-bound method is approved.
- No new forecast or score calculations were run in this cross-check.
- Next: draft a revised, PDF-compliant forecast protocol that separates reach, first-touch and economic outcomes; specifies all three baselines with metric compatibility; includes a 48-bar embargo for any 48-bar horizon; and resolves unknown U/C labels. Present it for explicit approval before any new calculation.


## 2026-12-29 — draft forecast protocol for user review (not approved; no calculations)

This draft incorporates the governing PDF cross-check, the existing target-study findings, the frozen C-cause audit and the consolidated analytical specification. It is a proposal only. It does not authorize forecasts, scoring calculations, script/workflow changes, or Pine implementation.

### A. Keep three target questions separate

**Target 1 — level reach (descriptive/probabilistic forecast).**
- Question: did a specified favourable price level get touched at least once within H bars after the forecast origin?
- A same-candle touch of both favourable and adverse barriers is not ambiguous for this question: the favourable level was reached. The ordering of touches is irrelevant to a pure reach target.
- If the favourable level was not reached before an interruption, the label is unknown (C); do not call it a miss. If it was reached before interruption, the positive event is already observed.
- A level-reach probability is not the probability of favourable-first-touch, a win rate, or an economic return.

**Target 2 — favourable first touch (competing-risk forecast).**
- Question: did the favourable barrier occur before the adverse barrier within H?
- Retain the existing F/A/U/N/C definitions. F is positive; A and fully observed N are negative for this binary target; U and C remain unknown. A and F are competing first-touch outcomes; U is intrabar order ambiguity; C is interrupted follow-up.
- UP and DOWN remain separate. DOWN F means the downward barrier was touched first; it is not a profitable spot-long trade or a short-sale win rate.

**Target 3 — economic trade outcome.**
- Not in scope for the current projection-only indicator because no entry, exit, stop, payoff, position size or execution strategy is approved. Do not manufacture a hypothetical trade merely to create a hit rate or break-even number.
- If an economic strategy is defined later, include fees, spread and slippage, compute the PDF break-even hit rate using its actual W/L/cost inputs, and compare net returns with buy-and-hold and the simplest viable strategy baseline.

### B. Candidate projection families

1. **Statistical price-path reference:** report a measured path/price-distance reference. Unless a forecast distribution and its calibration are validated, label it a historical reference, not a probability.
2. **Direct level-reach probability:** estimate the probability of Target 1 using only earlier training data. Any frequency/model estimator, conditioning variables and update schedule are new methodology and require approval.
3. **Direct favourable-first-touch probability:** estimate Target 2 with explicit competing outcomes and unknown U/C treatment. Do not substitute raw target-reach frequency for this probability.
4. **Structure-adjusted target:** retain prior rejection of structural target caps and support/resistance proximity as predictive improvements. Do not revive them in the primary candidate family absent a new, predeclared hypothesis and user approval.

### C. PDF-required baseline set and metric compatibility

The PDF requires coin-flip, buy-and-hold and simplest-rule baselines and says to report the gap over the best baseline, not raw score. These must be implemented as separate, metric-compatible comparisons:

- **Coin flip:** a chance benchmark for a predeclared binary directional/first-touch target. A 50% forecast is a reference only where the binary target is defined symmetrically; report class balance and do not assume it is calibrated.
- **Simplest rule:** one transparent, frozen, price-only rule that forecasts the same target on the same origins. Its exact definition is deliberately left open for review; it must not be selected after inspecting validation results. A training-only unconditional base-rate forecast should also be retained as a minimum statistical calibration reference, but it does not replace the PDF's simplest-rule baseline.
- **Buy-and-hold:** an opportunity-cost benchmark for net strategy returns, with the same market interval and realistic costs. It is not directly comparable to a probability model's Brier or pinball loss. Because no strategy is currently approved, this comparison is deferred until an economic trade definition exists.
- Use Brier/log loss for binary probability forecasts and a suitable quantile score for quantile/path forecasts; compare only outputs on the same target and evaluation origins. Net return metrics belong to the separate economic-strategy layer.
- For each metric, show candidate-minus-best-compatible-baseline improvement and uncertainty. If the gap is zero or not reliably positive, retain the simpler baseline and do not promote the more complex model.

### D. Chronology, embargo and prospective validation

- Use time-ordered training and validation/test periods only; never randomize timestamps.
- For any H=48 forecast, leave at least 48 complete 4H bars between the last training outcome window and the first validation/test forecast origin, following the PDF's "gap at least as long as the holding period" rule. For H=24, use at least 24 bars. If one model evaluates both horizons, use the maximum 48-bar embargo.
- Fit all training-only base rates, thresholds and forecast parameters before the validation period. Freeze features, scales, model version, target definitions and update schedule before test.
- The current historical validation and previously-exposed-recent partitions have already been examined. They are not untouched holdouts. A fresh prospective test must begin only after the final protocol/model is frozen; the separately locked SOL prospective experiment must not be repurposed or tuned against.
- The old first-touch descriptive ledger and its near-adjacent split boundary are not a fitted-model validation design. Its C records remain as previously classified; this proposal does not retroactively alter them.

### E. Unknown labels and censoring

- Keep the exact audited cause strata for C: 157 shortened-row, 50 partition-end, 24 dataset-end ledger rows. Counts are ledger rows, not independent events.
- For Target 1, a favourable level touch observed before interruption is a known positive; no touch before interruption remains unknown. A same-candle favourable/adverse touch is still a known level reach.
- For Target 2, U and C remain unknown. Do not score them as N or silently discard them from the primary all-origin claim.
- **Proposed sensitivity only:** calculate worst-case lower/upper bounds for candidate-minus-baseline Brier-loss differences by evaluating both possible binary labels for each U/C origin. This avoids assuming independent censoring but can be conservative. It is not an accepted estimator and requires explicit approval before calculation.
- Complete-follow-up-only results may be secondary and must be described as conditional on complete follow-up, not unbiased for all origins.
- IPCW remains unselected. The C audit does not establish conditional independent censoring, positivity or stable weights.

### F. Uncertainty, costs and decision gates

- Freeze the evaluation family and uncertainty procedure before validation. Overlapping 24/48-bar outcomes and multi-asset timestamps are dependent; the existing 768-cell influence-function bootstrap is not automatically transferable to this new forecast-loss target.
- Repeat the evaluation/uncertainty checks as required by the PDF; do not rely on one favorable run, one confidence figure or the best raw cell.
- For forecast-only outputs, report forecast loss/calibration and the gap to compatible forecast baselines; do not call it profitability.
- For an economic strategy only, use the project's fee assumption (0.10% per side) plus predeclared spread/slippage sensitivities, compute break-even from the actual payoff/cost definition, and compare with buy-and-hold and the simplest viable strategy rule.
- Progression remains backtest → post-cutoff test → paper trading → small real-money stage. No stage can be skipped; real-money use is outside the current authorization.

### Approval requested before execution

Please review this protocol as a whole. No forecast or score calculation should begin until the target(s), simplest-rule baseline, metric mapping, 48-bar embargo, U/C treatment and uncertainty/multiplicity design are explicitly approved. The study-case PDF does not prescribe the new estimators or formulas above; all such choices remain proposals.


## 2026-12-29 — forecast evaluation protocol approved

- The user explicitly approved the complete draft forecast evaluation protocol in this continuation. It is now the governing design for the next forecast research stage, subject to the remaining pre-calculation definition gate below.
- Approved scope: keep level reach, favourable first touch, and economic trade outcome separate; maintain UP/DOWN separation; use coin-flip, simplest-rule, and buy-and-hold baselines only with metric-compatible comparisons; include a training-only unconditional base-rate reference; use chronological evaluation and at least 48 complete 4H bars of embargo for H=48 (24 for H=24); retain U/C as unknown rather than N; keep complete-follow-up results secondary; do not use IPCW without validated assumptions; freeze uncertainty/multiplicity before validation; keep forecast skill separate from economic performance; and follow backtest → post-cutoff test → paper trading → small real-money stages.
- The audited C-cause strata remain 157 shortened-row, 50 partition-end and 24 dataset-end ledger rows. No recoding or event-ledger modification is authorized.
- The worst-case paired Brier-loss sensitivity for unknown U/C labels is accepted as a proposed assumption-light sensitivity design, not as a completed score or guarantee of identification. Its implementation details, aggregation and uncertainty family must be frozen before scoring. Complete-follow-up-only scoring remains secondary; IPCW remains unselected.
- **Remaining pre-calculation gate:** the PDF-required simplest-rule baseline is not yet operationally defined. The approved protocol deliberately left its exact price-only rule open. A candidate must be specified and justified before looking at validation outcomes, then frozen alongside forecast origins, target, probability estimator, update schedule, loss, aggregation and multiplicity family. No validation-driven selection is allowed.
- The statistical price-path reference, direct level-reach probability and direct favourable-first-touch probability remain distinct candidate families. The old structural caps/SR proximity remain rejected; no structure-adjusted candidate is revived.
- No new forecasts, outcome labels, Brier scores, calibration metrics, hypothesis tests, confidence intervals, scripts, workflows, market-data files or Pine code were produced or changed by recording this approval. Existing historical validation/recent partitions remain exposed, not untouched holdouts. The separately locked SOL prospective experiment remains separate and must not be tuned against.
- Next: define the simplest-rule baseline and finalize the forecast estimator/score specification using training-only information and primary literature; then freeze a prospective protocol before any validation/test calculation. PR #2 remains open/unmerged; no merge/rebase.


## 2026-12-29 — simplest-rule baseline research (proposal; awaiting exact-rule approval)

- Reviewed forecast-evaluation literature before defining the PDF-required simplest-rule benchmark. Hewamalage, Ackermann & Bergmeir (2023), *Forecast evaluation for data scientists: common pitfalls and best practices*, Data Mining and Knowledge Discovery 37, 788–832, DOI 10.1007/s10618-022-00894-5, describes the naïve/persistence/no-change forecast as a standard simple benchmark for financial price series and emphasizes benchmark compatibility, rolling-origin evaluation and non-stationarity. Its no-change forecast is a price-level forecast, not a binary favourable-first-touch probability; do not use it as if it were the same estimand.
- Crypto technical-rule literature is mixed and warns against choosing a parameterized rule because it looked best historically: Grobys, Ahmed & Sapkota (2020), DOI 10.1016/j.frl.2019.101396, reports a variable moving-average rule result in a limited 2016–2018 sample; Fang, Jacobsen & Qin (2014), DOI 10.1016/j.rfe.2013.05.004, reports that previously successful simple technical rules failed in a fresh out-of-sample equity test; Hudson & Urquhart (2021), DOI 10.1007/s10479-019-03357-1, reports crypto technical-rule results with no Bitcoin predictability in its out-of-sample period. These studies do not validate a specific one-bar rule for this project.
- **Candidate simplest rule for binary level-reach / favourable-first-touch forecasts (not yet approved):** at each eligible completed 4H close, inspect only the immediately preceding completed candle's close-to-close return. For a given UP or DOWN favourable direction, forecast p=1 when the last return sign agrees with that favourable direction, p=0 when it opposes it, and p=0.5 when the return is exactly zero. No lookback search, threshold tuning, pattern, volume, ATR or structural input. It is a deliberately minimal one-bar directional-persistence rule, not a claim that momentum exists. Apply it on the same forecast origins and same binary target as each candidate. Preserve unknown U/C labels and use the approved worst-case paired Brier-loss sensitivity; do not silently convert them to misses.
- **Separate price-path naïve benchmark:** for a price-level point forecast, use the no-change/random-walk benchmark, \(\hat P_{t+h}=P_t\), at each horizon. Score it only with a compatible price-path loss; it is not the PDF's binary forecast simple rule and not directly comparable with Brier loss.
- Keep the training-only unconditional base-rate forecast as a separate statistical calibration reference; keep the PDF's coin-flip reference p=0.5 separate. Buy-and-hold remains a net-return opportunity-cost benchmark only and is deferred until an economic strategy exists.
- Trade-off: the one-bar persistence rule is transparent, parameter-free and available at every eligible origin, but may be noisy and may be a weak/overconfident comparator. That is acceptable for a deliberately simple falsification baseline; it must not be tuned or replaced after seeing validation. If the user rejects it, define a different rule before any validation scoring.
- Sources: Hewamalage et al. (2023), DOI 10.1007/s10618-022-00894-5; Grobys et al. (2020), DOI 10.1016/j.frl.2019.101396; Fang et al. (2014), DOI 10.1016/j.rfe.2013.05.004; Hudson & Urquhart (2021), DOI 10.1007/s10479-019-03357-1.
- No forecast, labels, score, tests, confidence intervals or data calculations were run. The exact binary simple-rule definition above is a proposal requiring explicit user approval. No scripts/workflows/data/Pine changed.


## 2026-12-29 — simplest-rule baseline explicitly approved

- User explicitly approved the proposed one-candle directional-persistence rule as the binary simplest-rule baseline.
- Frozen rule: at each eligible completed 4H forecast origin, use only the immediately preceding completed candle's close-to-close return. For each UP/DOWN favourable direction, issue p=1 if the last return sign agrees with that direction, p=0 if it opposes, and p=0.5 if exactly zero. No tuned lookback, threshold, pattern, volume, ATR or structural input.
- Apply the same origins and exact binary target as the candidate forecast. Keep UP/DOWN separate. Preserve unknown U/C handling and the approved worst-case paired Brier-loss sensitivity; do not relabel unknown outcomes.
- The separate no-change price-path benchmark remains \(\hat P_{t+h}=P_t\), scored only using a compatible price-path loss. It is not the binary simplest-rule forecast. The training-only unconditional base-rate reference, coin-flip p=0.5 and buy-and-hold economic benchmark also remain distinct.
- The rule is a deliberately minimal and potentially noisy/overconfident comparator. It is frozen; do not tune or replace it based on validation/test performance.
- This approval resolves the exact simplest-rule baseline gate, but does not by itself approve a particular candidate probability estimator, probability calibration method, update schedule, aggregation, or uncertainty/multiplicity implementation. Those must be fully specified and frozen before forecast scoring.
- No forecast or scoring calculations were run in recording the approval. No labels, market data, scripts, workflows or Pine code were changed. Existing historical validation/recent periods remain exposed; the locked SOL prospective experiment remains separate.


## 2026-12-29 — probability-estimation and scoring literature review (no calculations)

- Reviewed proper scoring and calibration literature:
  - Brier (1950), *Verification of Forecasts Expressed in Terms of Probability*, DOI 10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2; Murphy (1973), *A New Vector Partition of the Probability Score*, DOI 10.1175/1520-0450(1973)012<0595:ANVPOT>2.0.CO;2. Binary Brier loss is \((p-y)^2\), strictly proper; its reliability/calibration, resolution and outcome-uncertainty components must not be conflated. A lower Brier score alone does not prove better calibration.
  - Gneiting & Raftery (2007), *Strictly Proper Scoring Rules, Prediction, and Estimation*, DOI 10.1198/016214506000001437, supports using proper scores for honest probabilistic forecasts.
  - Gneiting & Katzfuss (2014), *Probabilistic Forecasting*, DOI 10.1002/wics.1364, reviews proper scoring, calibration and sharpness.
  - Primo & Gneiting (2009), *Calibration of Probabilistic Forecasts of Binary Events*, DOI 10.1175/2008MWR2579.1, discusses beta-binomial/Bayesian calibration and logistic recalibration. These are possible tools in suitable settings, not evidence that post-hoc calibration is safe with this project's sparse/dependent/censored training data.
  - Ferro & Fricker (2012), *A Bias-Corrected Decomposition of the Brier Score*, DOI 10.1175/WAF-D-11-00044.1, and related forecast-verification literature caution that finite-sample decomposition/reliability estimates require care.
- **Scoring proposal:** primary binary loss is the per-origin Brier loss \((p_i-y_i)^2\), computed on identical forecast origins for candidate and baseline. Report raw Brier score only alongside (i) uncertainty bounds from unknown U/C outcomes, (ii) calibration/reliability and resolution diagnostics with sample counts, and (iii) paired candidate-minus-baseline loss. Log loss is not primary because p=0/1 forecasts from the frozen simplest rule can incur infinite loss; any clipped-log-loss sensitivity would require a predeclared clipping constant and separate approval. Do not use accuracy/precision/recall as substitutes for probability quality.
- **Unknown-label scoring:** for each U/C validation origin, evaluate both y=0 and y=1 for the paired candidate-minus-baseline Brier-loss difference. Aggregate lower and upper bounds without assuming independent censoring. For an individual forecast p, Brier loss is bounded by \([\min(p^2,(1-p)^2),\max(p^2,(1-p)^2)]\); for paired loss difference, preserve same-origin label assignment for both forecasts. This bounds outcome-label uncertainty but does not fix selection bias in the training estimator.
- **Estimator issue discovered:** a scalar direct empirical frequency fitted only to complete F/A/N training cases would be a complete-follow-up conditional estimate. Because C is not shown to be independent of the event process, that scalar cannot automatically be interpreted as an all-origin probability. Conversely, treating every U/C training label as 0 or 1 gives extreme sensitivity endpoints, not one justified point estimate. No estimator should be chosen by pretending this issue does not exist.
- **Candidate estimator paths for review (none approved yet):**
  1. Complete-follow-up training frequency (training-only, per frozen asset × lookback × direction × distance × horizon cell), with explicit selected-population interpretation and separate training-label sensitivity bounds. This is simple but potentially selection-biased and sparse.
  2. Partial-identification probability interval from all training origins: lower bound = observed F count / all eligible origins; upper bound = (F + U + C) / all eligible origins, with A and fully observed N treated as 0. This preserves unknowns but yields an interval, not a single calibrated point forecast; the downstream score must respect interval uncertainty.
  3. A parametric censoring-aware estimator such as IPCW/survival competing-risk regression is not recommended now: censoring independence, positivity and stable weights are not established, and model complexity would add assumptions not supported by the audit.
- **Forecast-origin restriction proposal:** retain the already frozen technical event universe (completed Donchian breakout events) for this first forecast-stage comparison, rather than silently changing to every 4H candle. That keeps the estimand aligned with the audited event ledger and prior target research. Any all-candle forecast is a separate study requiring a new origin definition and multiplicity plan.
- **No candidate probability estimator is yet selected.** User approval of the broad protocol and simplest-rule baseline does not resolve the scalar-probability versus interval-probability choice, nor the training treatment of U/C. No validation/test forecasts, labels, Brier scores, calibration metrics, tests, confidence intervals or market-data calculations were run.
- Sources: Brier (1950), DOI 10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2; Murphy (1973), DOI 10.1175/1520-0450(1973)012<0595:ANVPOT>2.0.CO;2; Gneiting & Raftery (2007), DOI 10.1198/016214506000001437; Gneiting & Katzfuss (2014), DOI 10.1002/wics.1364; Primo & Gneiting (2009), DOI 10.1175/2008MWR2579.1; Ferro & Fricker (2012), DOI 10.1175/WAF-D-11-00044.1.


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

### Frozen event-ledger identity

- Static audit of `scripts/run-first-touch-pattern-comparison.py` (branch blob `1c28ace121dde6d465acae8fb58b08485492c3bd`) confirms structural `event_id` is `symbol|lookback|direction|signal_time`. Each structural event expands into eight outcome rows (four ATR distances × two horizons). Thus the eight rows are not eight independent forecast origins.
- The outcome target identity is the structural `event_id` plus `atr_distance` plus `horizon_bars`. Different distance/horizon rows are distinct target definitions, and their F/A/U/N/C outcomes must not be collapsed into one label.
- The same structural event is repeated across all eight target cells; its pattern status/hits are event-level attributes and must remain identical across those rows. For inference across cells, retain the structural event as the common origin cluster and the composite event-distance-horizon key as the unique outcome record.
- The same symbol/time can also appear as distinct structural events under different lookbacks and/or directions. Do not merge those event IDs merely because timestamps match; preserve them as distinct detector hypotheses while recognizing shared market-time dependence.
- Recommended integrity assertions before any future calculation: one row per (event_id, atr_distance, horizon_bars); exactly eight target rows for each eligible event under the frozen grid; stable event-level symbol/lookback/direction/split/signal_time/pattern_status/pattern_hits; no duplicate composite key; event identity must be reconstructed from its source fields and checked against the stored ID. These are proposed checks, not executed calculations.

### Inference implications and literature audit

- The existing influence-function inference script uses one chronological 4H score series per cell and synchronized timestamp resampling across all cells within each partition. That is materially better than independently resampling cell rows because it preserves common market-time shocks, but its first-order influence-function result for a difference of F-share ratios is not automatically valid for the new partial-identification paired-loss endpoints.
- The proposed paired-loss lower/upper endpoints involve optimization over a common candidate probability p and unresolved binary labels. The resulting endpoint functional can be non-smooth when the optimizing p/label assignment changes. A routine reuse of the existing influence-function bootstrap or an ordinary plug-in bootstrap is therefore not justified without a theorem/coverage argument for this exact statistic.
- Literature reviewed: Andrews & Guggenberger (2009), *Validity of Subsampling and “Plug-in Asymptotic” Inference for Parameters Defined by Moment Inequalities*, Econometric Theory 25, 669–709, DOI 10.1017/S0266466608090257; Andrews & Soares (2010), *Inference for Parameters Defined by Moment Inequalities Using Generalized Moment Selection*, Econometrica 78(1), 119–157, DOI 10.3982/ECTA7502; Romano & Shaikh (2010), *Inference for the Identified Set in Partially Identified Econometric Models*, Econometrica 78(1), 169–211, DOI 10.3982/ECTA6706; Politis & Romano (1994), *The Stationary Bootstrap*, JASA 89(428), 1303–1313, DOI 10.1080/01621459.1994.10476870; Politis, Romano & Wolf (1997), *Subsampling for Heteroskedastic Time Series*, Journal of Econometrics 81(2), 281–317, DOI 10.1016/S0304-4076(97)86569-4.
- These sources establish that dependent-data and partially identified inference need methods tailored to the statistic and dependence assumptions; they do not directly validate a chosen block-subsampling algorithm for this project’s bounded paired Brier-loss statistic. Method selection remains open.

### Still unresolved; no calculations authorized

- Cell eligibility/sparse-cell policy, cross-cell aggregation/weighting, joint versus cellwise worst-case assignments, sampling uncertainty for the bound endpoints, and multiplicity across the frozen family remain open.
- No event ledger, outcomes, forecasts, loss bounds, tests, confidence intervals, bootstrap/subsampling runs, or market-data calculations were generated. No scripts, workflows, CSVs, or Pine code changed. PR #2 remains open/unmerged. Progress remains 80%.


## Approved decision — shared forecast-origin identity (2026-12-29)

User approved the event/outcome identity rule:

- Structural event identity remains `symbol|lookback|direction|signal_time` and is the shared origin cluster.
- Unique outcome identity is `event_id|atr_distance|horizon_bars`.
- The four ATR-distance × two-horizon rows remain eight distinct target/outcome definitions, not eight independent forecast origins. Preserve their dependence through the structural-event cluster and synchronized chronological time structure.
- Same symbol/time under different lookbacks and/or directions remains distinct structural detector hypotheses; do not merge these event IDs. Shared market-time dependence must still be represented in inference.
- Before future calculations, enforce unique composite outcome keys, expected eight-row expansion per eligible event, stable event-level attributes across the eight rows, reconstruction of event IDs from source fields, and reconciliation against the frozen ledger.

This approval freezes identity only. It does not approve calculations or resolve sparse-cell eligibility, aggregation/weighting, joint versus cellwise worst-case assignments, dependence-aware inference for bounded endpoints, or multiplicity. No data or code changes authorized.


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



### 5.25 Dependence-aware inference for bounded paired-loss endpoints (research; proposal only)

**Question.** Can sampling uncertainty for the approved lower/upper robust paired Brier-loss endpoints be estimated without assuming a smooth influence function, while preserving 4H serial dependence, overlapping horizons, cross-asset common-time dependence, and the training/validation split?

**Relevant literature reviewed**
- Andrews & Guggenberger (2009), “Validity of Subsampling and ‘Plug-in Asymptotic’ Inference for Parameters Defined by Moment Inequalities,” *Econometric Theory* 25(3):669–709, DOI 10.1017/S0266466608090257. Their results establish uniform asymptotic validity for specified classes of subsampling and m-out-of-n procedures for partially identified/moment-inequality parameters, including dependent observations. The result is not a blanket theorem for every bounded statistic; the project statistic and dependence assumptions must be shown to fall within the paper's conditions.
- Politis, Romano & Wolf (1997), “Subsampling for Heteroskedastic Time Series,” *Journal of Econometrics* 81(2):281–317, DOI 10.1016/S0304-4076(97)86569-4. This develops subsampling confidence procedures for heteroskedastic-dependent time series and contrasts its general justification with the more statistic-specific justification usually needed for moving-block bootstrap.
- Politis, Romano & Wolf (1999), “Weak Convergence of Dependent Empirical Measures with Application to Subsampling in Function Spaces,” *Journal of Statistical Planning and Inference* 79(2):179–190, DOI 10.1016/S0378-3758(98)00174-8. This provides dependent-time-series subsampling theory for estimators taking values in metric/function spaces, under its stated stationarity/dependence conditions.
- Bugni (2010), “Bootstrap Inference in Partially Identified Models Defined by Moment Inequalities: Coverage of the Identified Set,” *Econometrica* 78(2):735–753, DOI 10.3982/ECTA8056. It studies a specialized bootstrap for identified-set coverage and compares coverage-error rates with subsampling under its conditions. It does not establish that the project's earlier influence-function bootstrap or a generic stationary bootstrap is valid for these endpoints.
- Tamer (2010), “Partial Identification in Econometrics,” *Annual Review of Economics* 2:167–195, DOI 10.1146/annurev.economics.050708.143401, reinforces that identification bounds and sampling confidence sets are distinct objects and that stronger inferential conclusions require explicit assumptions.

**Why the current statistic is non-smooth**
For a cell, the approved training-only candidate range is [L,U]. On validation origins, each paired loss difference is
`d_i(p,y)=(p-y)^2-(b_i-y)^2`,
where `b_i` is the frozen one-candle baseline, observed `y_i` is used for resolved F/A/N outcomes, and an unresolved U/C label may be either 0 or 1. The approved lower and upper endpoints optimize the mean paired difference over one common `p∈[L,U]` and all admissible unresolved labels. The optimizing label can switch with `p`, and the optimizing `p` can move to an interval boundary or a kink. Thus the endpoint is a piecewise-defined extremum functional, not the already-audited smooth influence-function F-share statistic. Reusing the 2026-12-29 influence-function bootstrap without a new derivation is unjustified.

**Research conclusion / leading candidate**
- Time-series **block subsampling** is the leading candidate for further design work because published theory addresses dependent observations and, in specified settings, non-smooth/partially identified statistics without requiring the same first-order influence-function approximation used by the earlier pattern comparison.
- A candidate implementation would resample contiguous time blocks, recompute the complete training identification interval and validation robust paired-loss endpoints within each subsample, and use the resulting subsampling distribution for endpoint uncertainty. The same time-block selections must be synchronized across BTC, ETH, SOL and BNB and across every cell, preserving same-timestamp dependence and the approved event/outcome identities.
- Blocks must not cross chronological partitions, invalid-data/integrity boundaries, or missing 4H slots. The resampling unit is the common 4H timestamp vector, not individual event rows; all event/cell records associated with selected timestamps travel together. This avoids treating the eight target rows per structural event or simultaneous market observations as independent.
- A separate within-partition subsample must reproduce both the training-derived `[L,U]` and validation loss endpoint if the target is unconditional sampling uncertainty. Holding `[L,U]` fixed would instead give a conditional-on-training uncertainty statement and must be labelled as such.
- A 48-bar outcome embargo prevents direct horizon overlap across a future fitted-model split, but does **not** by itself prove stochastic independence across the split. A dependence argument for the training/validation boundary is still required.
- Standard subsampling requires a defensible asymptotic dependence/stability framework and a block-length sequence that grows while remaining small relative to the sample. A fixed 48/83/96/192-bar menu, or reusing the earlier Politis–White expected block length of 83, is not automatically a valid subsampling design. Those values belong to a different influence-series bootstrap experiment.
- Crypto regime changes and the distinct chronological train/validation periods make stationarity or local-stationarity assumptions a material risk. If no credible weak-dependence/stability conditions can be defended, subsampling cannot manufacture valid out-of-sample confidence coverage. This may require a prospective rolling evaluation and careful scope limitation rather than a historical confidence claim.

**Not selected / not authorized**
- Do not transfer the prior 10,000-replicate stationary-bootstrap/IF procedure, Romano–Wolf stepdown output, or its 48/83/96/192 sensitivity scenarios to the new endpoints.
- Do not claim Andrews–Guggenberger's theorem applies until the exact endpoint statistic, nuisance/optimization structure, time-series dependence conditions, and required moment/tightness assumptions are mapped to the paper.
- Do not choose a block length, multiplicity method, studentization rule, confidence-set construction, or non-estimable-cell treatment yet.
- No forecasts, endpoint values, paired-loss bounds, bootstrap/subsampling runs, confidence intervals, tests, market-data calculations, scripts, workflows, CSVs or Pine code were generated or changed. This is literature/protocol research only. Sparse-cell eligibility, aggregation weights, joint-vs-cellwise summary, and multiplicity remain unapproved/open. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.



### 5.26 Important qualification: do not use a naïve subsampling distribution of endpoint estimates

A deeper literature cross-check materially narrows the preceding 5.25 proposal.

- Andrews & Han (2009), “Invalidity of the Bootstrap and the m out of n Bootstrap for Confidence Interval Endpoints Defined by Moment Inequalities,” *The Econometrics Journal* 12(s1):S172–S199, DOI 10.1111/j.1368-423X.2008.00265.x, show that directly adding resampling quantiles of estimated lower/upper identified-set endpoints to the original endpoints can fail finite-sample and uniform asymptotic coverage. The validity of resampling depends on how it is used, not simply on choosing subsampling rather than bootstrap.
- Andrews & Guggenberger (2010), “Asymptotic Size and a Problem with Subsampling and with the m out of n Bootstrap,” *Econometric Theory* 26(2):426–468, DOI 10.1017/S0266466609100051, show that even subsampling/m-out-of-n tests can be oversized for some statistics with discontinuous limit distributions; other cases are valid. A generic “subsampling handles non-smoothness” claim is therefore false.
- Chernozhukov, Hong & Tamer (2007), “Estimation and Confidence Regions for Parameter Sets in Econometric Models,” *Econometrica* 75(5):1243–1284, DOI 10.1111/j.1468-0262.2007.00794.x, provide a criterion-function/set-inference framework with confidence regions for identified parameter sets. Tamer's 2010 review describes subsampling critical values for this set-level approach, while emphasizing that conditions on the objective function are required.

**Superseding qualification to 5.25:** synchronized time-series subsampling remains a research avenue, but **direct block-subsampling percentiles of the project's lower/upper endpoint estimates are not recommended and are not approved**. The leading research direction is now to determine whether the paired-loss identified set can be represented as a valid finite-dimensional criterion/moment-inequality problem and use an inversion-based confidence region for the set or its endpoints. Only after that mapping can an appropriate dependence-aware critical-value method be selected. Andrews–Guggenberger (2009) does not by itself establish validity for this project's exact statistic, and Andrews–Guggenberger (2010) requires explicit checks for size distortions.

No endpoint confidence intervals, tests or resampling runs were produced. All prior safeguards and the 80% progress estimate remain unchanged.



### 5.27 Finite-dimensional representation of the paired-loss identified set (research; proposal only)

**New mathematical reduction.** The robust paired-loss interval can be written as an exact low-dimensional extremum over the candidate probability and unresolved outcomes. For one frozen cell, let (p\in[L,U]) be the common training-derived candidate probability and (b_i\in\{0,0.5,1\}) the frozen one-candle baseline. For a resolved validation label (y_i\in\{0,1\}), define
`d_i(p,y_i)=(p-y_i)^2-(b_i-y_i)^2`.
For an unresolved U/C origin, the admissible label set is `{0,1}`. Define
`g_i(p)=min_{y∈{0,1}} d_i(p,y)` and `h_i(p)=max_{y∈{0,1}} d_i(p,y)`.
Then the approved robust paired-loss endpoints are exactly
`Δ_lower = min_{p∈[L,U]} (1/n) Σ_i [d_i(p,y_i) for resolved i; g_i(p) for unresolved i]`
and
`Δ_upper = max_{p∈[L,U]} (1/n) Σ_i [d_i(p,y_i) for resolved i; h_i(p) for unresolved i]`.
The same p is used for every origin in a cell; unresolved labels are allowed to vary independently only within the cellwise robust envelope already approved.

For unresolved observations,
`d_i(p,1)-d_i(p,0)=2(b_i-p)`.
Therefore the minimizing/maximizing unresolved label switches only at `p=b_i`. Since the frozen baseline has only three values (0, 0.5, 1), the objective is piecewise quadratic with at most those three internal breakpoints. The extrema can be obtained exactly by checking the interval endpoints, the breakpoints inside [L,U], and the stationary point of each quadratic segment where applicable. This is a mathematical characterization of the already-approved bound, not a change to the estimator and not a new score calculation.

**Finite-dimensional sufficient moment representation.**
- Within each train/validation partition and cell, the necessary empirical information can be represented by counts/proportions of event origins cross-classified by baseline value `b∈{0,0.5,1}` and outcome status/label (resolved positive F, resolved negative A/N, unresolved U/C), together with the eligible-origin denominator.
- The training partition's resolved-positive and unresolved counts determine `[L,U]`. The validation partition's cross-classified proportions determine the piecewise-quadratic robust-loss objective. Thus the endpoint mapping is a deterministic function of a finite vector of bounded sample moments/ratios, rather than an arbitrary black-box non-smooth statistic.
- The origin denominator is part of the moment vector. Any ratio representation requires positive eligible-origin probability; zero or extremely sparse cells remain a separate unresolved eligibility/inference issue. Do not impose a minimum count or pool cells without approval.
- At timestamp t, all asset/cell event contributions should be represented as one synchronized vector. This preserves cross-asset and cross-configuration dependence; never treat event rows or the eight distance/horizon outcomes per structural event as independent observations.

**Literature connection and a more concrete confidence-set route**
- Romano & Shaikh (2010), “Inference for the Identified Set in Partially Identified Econometric Models,” *Econometrica* 78(1):169–211, DOI 10.3982/ECTA6706, construct confidence regions for an identified set and for the image of an identified set under a known function. Their paper explicitly gives a time-series extension of its subsampling critical-value construction for consecutive observations under an alpha-mixing condition (see the time-series extension in Section 2.1.4). This is more directly relevant than merely taking percentiles of resampled endpoint estimates.
- Chernozhukov, Hong & Tamer (2007), DOI 10.1111/j.1468-0262.2007.00794.x, provide criterion-function inversion for confidence regions of identified sets. The finite-moment reduction above suggests a possible way to define the parameter vector and map its confidence region into the paired-loss endpoint image.
- Andrews & Soares (2010), “Inference for Parameters Defined by Moment Inequalities Using Generalized Moment Selection,” *Econometrica* 78(1):119–157, DOI 10.3982/ECTA7502, provides a GMS alternative for moment-inequality models. Its published abstract establishes uniform size for its stated setup; it is not selected here as a dependent-time-series method without checking the relevant assumptions and long-run covariance treatment.
- Andrews & Han (2009) and Andrews & Guggenberger (2010), recorded in 5.26, remain essential warnings: no direct resampled endpoint percentiles, and no blanket assumption that any subsampling test is valid.

**Important adaptation gaps**
1. The project has separate chronological training and validation distributions/segments. A valid confidence region must jointly account for uncertainty in training-derived `[L,U]` and validation loss moments, or explicitly define a narrower conditional-on-training estimand. Treating `[L,U]` as fixed omits training uncertainty.
2. Romano–Shaikh's time-series extension assumes a suitable alpha-mixing sequence and otherwise retains its theorem conditions. Crypto nonstationarity, structural breaks, and changing event rates may violate stationarity/stability. The project must justify a suitable process class; resampling does not fix regime change.
3. The per-origin outcome is a forward-looking 24/48-bar path functional. It is a bounded, finite-window transform of the underlying OHLC series, so overlap induces dependence even when signal origins differ. The timestamp-vector process must include this induced dependence and any cross-asset synchrony.
4. Chronological split boundaries, invalid candles, missing slots, and the frozen event eligibility rules must be retained. A block method must not silently bridge invalid-data segments or alter which origins are eligible.
5. A joint confidence region for the full 768-cell family would require a simultaneous test/inversion construction. Romano–Shaikh's set-coverage/FWER framework is conceptually relevant, but dimensionality, continuum of candidate p values, non-estimable cells, and computation remain unresolved. The earlier 768-cell Romano–Wolf procedure for a different smooth statistic is not transferable.
6. This method would quantify sampling uncertainty around an identified set/image. It would not resolve U/C labels, turn the range into a point forecast, establish economic profitability, or justify calibration.

**Current conclusion.** The project statistic has a tractable finite-dimensional representation, making criterion/set inversion a credible next candidate. This is stronger than the prior generic subsampling idea, but it is not yet a validated project procedure. Next research must formalize the population parameter set and sample criterion, map the endpoint pair as an image of that set, then verify the time-series and simultaneous-coverage conditions against Romano–Shaikh (2010) and the underlying Politis–Romano–Wolf results. No block length, critical value, GMS/subsampling implementation, studentization, multiplicity rule, or sparse-cell treatment is selected.

No market data, forecasts, endpoint values, paired-loss bounds, tests, confidence intervals or resampling runs were generated. No scripts, workflows, CSVs or Pine code changed. The 80% progress estimate and open/unmerged PR #2 status remain unchanged.


### 5.28 Population moment representation and the train/validation distribution gap (research; proposal only)

**Purpose.** Formalize the population object behind the already-approved training-only probability interval and validation robust paired-loss interval, then check whether the cited identified-set inference literature actually covers this project design.

**1. Population moment representation.** For each frozen cell and each partition (s\in\{T,V\}), define a timestamp-level vector of counts of eligible structural-event origins cross-classified by the frozen baseline value (b\in\{0,0.5,1\}) and outcome category (k\in\{F,A/N,U,C\}), together with the eligible-origin denominator. The timestamp is the sampling unit; all assets and cells at that timestamp remain one synchronized vector. The event identity and unique outcome identity rules already approved remain unchanged.

Let the population category proportions in training be (q_{T,b,k}), with denominator normalized so that their sum over (b,k) is one. The training candidate interval is
- (L_T=\sum_b q_{T,b,F}\);
- (U_T=\sum_b(q_{T,b,F}+q_{T,b,U}+q_{T,b,C})\).

For validation, let (q_{V,b,k}) denote the corresponding category proportions. For a common candidate value (p\in[L_T,U_T]), define the population lower and upper robust paired-loss criteria by summing the resolved loss (d(p,y)=(p-y)^2-(b-y)^2) for (F) (where (y=1)) and (A/N) (where (y=0)), and the minimum/maximum of (d(p,y)) over (y\in\{0,1\}) for U/C. The target pair is the minimum of the lower criterion and maximum of the upper criterion over the same interval ([L_T,U_T]). This is the population analogue of the already-approved finite-sample endpoint definition; it does not change the estimator or assign unknown labels.

The vector must retain U and C separately for diagnostics even though both enter the current robust endpoint as unresolved. The denominator must be explicit. If a cell has zero population eligible-origin probability, its ratio-based target is not defined; sparse/zero-cell treatment remains unapproved.

**2. A possible inference architecture, not yet selected.** One possible route is to construct a simultaneous confidence region for the joint vector of training and validation category moments and denominators, then map every admissible moment vector through the deterministic interval-and-extremum function above. The resulting image/outer set could cover the paired-loss endpoint pair if the moment confidence region has the required joint coverage and the mapping/denominator conditions are handled correctly. This is conceptually different from taking percentiles of resampled endpoint estimates, which remains rejected.

This architecture has not been proved or implemented. It still needs a valid dependent-time-series approximation for the joint moment vector, a justified treatment of the different train/validation periods, and simultaneous coverage over the frozen cell family. A confidence region for observed moments alone does not eliminate the latent U/C assignment uncertainty; the image must retain the already-approved worst-case completion set.

**3. Exact scope of Romano–Shaikh (2010).** The paper explicitly defines confidence regions for identified sets and their images under known functions (pp. 170–172). Its basic construction connects set coverage to familywise-error-controlled tests over candidate parameter values (Section 2.1). However, the paper states that its main results assume i.i.d. observations. Its Section 2.1.4 time-series extension replaces arbitrary subsets with consecutive blocks and assumes one sequence generated from a distribution (P) whose alpha-mixing coefficients tend to zero, while retaining the other theorem assumptions (pp. 176–177). This does **not** directly establish validity for our joint train-derived/validation-evaluated target when the two chronological periods have different distributions or when the data-generating process changes regime. The paper is a methodological reference, not a plug-in solution for this project.

**4. Nonstationarity is a first-order design issue.** Dahlhaus (2012), “Locally Stationary Processes,” *Handbook of Statistics* 30:351–413, DOI 10.1016/B978-0-444-53858-1.00013-2, explains that locally stationary asymptotics require an explicit model in which process characteristics evolve sufficiently smoothly over rescaled time; it also emphasizes that general nonstationarity has no single automatic asymptotic framework. This gives a possible theoretical family only if its smooth-evolution assumptions are defensible. It does not justify treating abrupt crypto regime changes as smooth. Zhao (2015), “Inference for Local Autocorrelations in Locally Stationary Models,” *Journal of Business & Economic Statistics* 33(2):296–306, DOI 10.1080/07350015.2014.948177, illustrates inference for time-varying dependence under a specified locally stationary Gaussian framework; it is not a general result for our event/outcome statistic.

**5. Dependence structure that any future method must preserve.**
- The underlying observation at time (t) is the synchronized four-asset OHLC vector, with all cell/event contributions attached to that timestamp.
- A 24/48-bar outcome is a forward finite-window function of the OHLC path. Even if the underlying vector process is alpha-mixing, the derived event/category sequence inherits dependence and overlapping outcomes; a proof must account for the finite look-ahead window (the dependence bound is shifted by at most the window length under the corresponding process assumptions).
- Structural events can share timestamps and price paths. The eight distance/horizon rows per event remain distinct outcomes but not independent sampling units.
- The train and validation moment vectors are computed over non-overlapping chronological periods. Non-overlap and the 48-bar model embargo prevent particular forms of direct outcome-window leakage, but neither proves stochastic independence nor equality of the two period distributions.
- Invalid candles, missing 4H slots, and chronological partitions remain hard boundaries. No inferential block may bridge them or change event eligibility.

**6. Current methodological assessment.**
- A joint moment-vector confidence-region/image approach is now a more explicit candidate than a generic endpoint bootstrap, because the target is a deterministic function of a finite vector of category moments plus a latent U/C completion set.
- Romano–Shaikh set inversion may still be useful if the project can express the target as an appropriate criterion-defined identified set and verify the theorem's dependence conditions. Its published alpha-mixing extension alone does not solve the two-period/nonstationary problem.
- A locally stationary framework is only a conditional research avenue. It would require a defensible smooth time-varying process model and a corresponding asymptotic design; it must not be invoked merely because crypto data are nonstationary.
- A genuinely abrupt-regime model, prospective rolling evaluation, or a narrower conditional estimand may ultimately be more defensible than a single historical unconditional confidence claim. No option is selected.
- The 768-cell simultaneous region remains open. The joint vector is high-dimensional, category denominators may be sparse, and the old Romano–Wolf stepdown results apply to a different statistic. No multiplicity method is transferred.
- Identification/assignment bounds and sampling confidence regions remain distinct. Neither layer produces a calibrated point probability or establishes profitability.

**Status and next research step.** This is a population formalization and literature-scope correction only. It does not approve a confidence procedure, local-stationarity assumption, change-point model, conditional estimand, block length, multiplicity rule, sparse-cell policy, or aggregation. Next, compare (a) a joint two-period moment-vector confidence region under an explicitly stated dependence/stability model, (b) a locally stationary or piecewise-regime formulation, and (c) a deliberately narrower conditional-on-training validation estimand. For each, identify what population claim it supports and which assumptions are realistically testable. No market data, forecasts, endpoint values, paired-loss bounds, tests, confidence intervals or resampling runs were generated. No scripts, workflows, CSVs or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


### 5.29 Comparing historical joint inference, regime-aware inference, and conditional/prospective evaluation (research; proposal only)

**Research question.** Given the train/validation distribution gap and uncertain stability of crypto returns, which inferential target is actually defensible for the approved robust paired-loss statistic?

#### Option A — joint two-period moment inference

**Target claim:** a confidence region for the pair of training and validation population moment vectors, and therefore for the mapped robust paired-loss endpoint pair.

**Strength:** retains uncertainty in both the training-derived candidate interval and validation loss moments. It most closely matches the originally intended unconditional historical population claim.

**Main obstacle:** the train and validation windows are different chronological eras. A conventional stationary alpha-mixing theorem for one common distribution is insufficient if the distribution changes between periods. A joint CLT for two sample averages from one weakly dependent stationary process is not a valid shortcut unless common stationarity/stability is justified. A nonstationary triangular-array or locally stationary theorem would need to be specified and checked for the timestamp-level vector, including forward 24/48-bar outcome transforms, event-rate changes, denominator positivity and 768-cell simultaneous coverage.

**Assessment:** conceptually complete but currently too assumption-heavy. No ready-made paper reviewed so far supplies the project's exact two-period, high-dimensional, partially identified endpoint procedure.

#### Option B — locally stationary or piecewise-regime inference

**Target claim:** a time-varying or regime-specific distribution of the event/category moment vector, rather than one unconditional distribution for all years.

**Evidence and trade-offs:**
- Pesaran & Timmermann (2004), “How Costly is it to Ignore Breaks when Forecasting the Direction of a Time Series?”, *International Journal of Forecasting* 20(3):411–425, DOI 10.1016/S0169-2070(03)00068-2, show theoretically that ignoring sufficiently large structural breaks can materially harm directional forecasting and that conditioning on the most recent break can help. This does not mean every detected break should be modelled or that break-conditioned estimation is always superior.
- Boot & Pick (2020), “Does Modeling a Structural Break Improve Forecast Accuracy?”, *Journal of Econometrics* 215(1):35–59, DOI 10.1016/j.jeconom.2019.07.007, explicitly address the bias–variance trade-off and develop a test for whether modelling a break improves forecast accuracy. Their result cautions against automatically modelling small breaks.
- Giraitis, Kapetanios & Price (2013), “Adaptive Forecasting in the Presence of Recent and Ongoing Structural Change,” *Journal of Econometrics* 177(2):153–170, DOI 10.1016/j.jeconom.2013.04.003, study downweighting older observations under ongoing change; the degree of downweighting must itself be selected rather than guessed.
- Dahlhaus (2012), DOI 10.1016/B978-0-444-53858-1.00013-2, supplies a locally stationary framework only under a specified smooth-evolution model. Abrupt breaks and smooth local evolution are different assumptions.

**Main obstacle:** selecting break dates, regime count, local bandwidth or rolling-window length from the same history creates additional selection uncertainty. A regime-specific confidence claim also needs enough observations per regime and a multiplicity plan. No regime detector, break test, window, bandwidth or regime model has been approved.

**Assessment:** scientifically relevant as a sensitivity/design family, but not a default solution. It risks adding unapproved complexity and selection bias before the project has established a candidate forecast with incremental value.

#### Option C — conditional-on-training historical validation

**Target claim:** conditional on the realized training sample and its fixed candidate interval [L,U], quantify the robust paired-loss endpoint over the specified historical validation origins.

**Strength:** avoids pretending the training interval was freshly sampled or estimating its uncertainty. It cleanly narrows the claim to “how this frozen training-derived candidate range compares on this named validation period.” It is the most direct way to isolate the validation-period comparison.

**Limitations:** it does not support an unconditional population claim about both training and validation; it does not account for training-estimation uncertainty; and conditionality does not make the validation process stationary. If the full validation period is treated as the finite historical population, the endpoint is a deterministic descriptive quantity for those observed eligible origins, not a sampling confidence interval. If inference to future validation-like observations is desired, an explicit within-validation stability/dependence assumption is still required.

**Assessment:** the cleanest historical analysis if we deliberately label it descriptive/conditional and do not attach an unjustified confidence interval. It should not be sold as proof of future generalization.

#### Option D — prospective rolling-origin evaluation after protocol freeze

**Target claim:** performance of a frozen forecasting procedure as it would have operated through a genuinely future sequence of forecast origins, under a predeclared update/retraining policy.

**Design principles:** forecast origins advance chronologically; only information available at each origin may be used; each 24/48-bar outcome is scored only after it matures; all training-derived quantities are recalculated according to a frozen schedule; the 48-bar embargo is respected whenever a fitted model is trained/validated; and the one-candle baseline uses the same origins and target. The update schedule, expanding-versus-rolling training window, candidate probability estimator and missing-outcome policy must all be fixed before evaluation. Multiple separated evaluation periods are preferable to relying on one market phase.

Tashman (2000), “Out-of-Sample Tests of Forecasting Accuracy: An Analysis and Review,” *International Journal of Forecasting* 16(4):437–450, DOI 10.1016/S0169-2070(00)00065-0, reviews fixed versus rolling origins, recalibration, rolling windows and multiple test periods; it recommends rolling-origin evaluation and multiple test periods to reduce sensitivity to one phase. Hewamalage, Ackermann & Bergmeir (2023), “Forecast Evaluation for Data Scientists: Common Pitfalls and Best Practices,” *Data Mining and Knowledge Discovery*, DOI 10.1007/s10618-022-00894-5, stress that the right evaluation design depends on the type of nonstationarity and that even rolling-origin evaluation cannot anticipate a future structural break absent from the observed sample.

**Assessment:** the strongest eventual test of generalization, but it requires a frozen candidate forecast procedure and prospective data. The current project has not approved the probability estimator's update schedule, and the existing historical partitions have already been exposed; therefore this is a future gate, not something to simulate retrospectively and call prospective.

#### Comparative conclusion / recommended sequence

1. Do not claim one unconditional historical confidence region across the existing train and validation periods until a defensible two-period nonstationary sampling model is established.
2. If historical paired-loss calculations are later authorized, the most defensible first report is the finite-period, conditional-on-training descriptive result: hold the realized training interval fixed, report the validation robust identification bounds and full U/C diagnostics, and do not call them sampling confidence intervals or future probabilities.
3. Keep regime-aware inference as a separate sensitivity/research track. Do not select break dates, windows, bandwidths or regime-specific cells after seeing which produces the best result.
4. Treat prospective rolling-origin evaluation after a complete protocol freeze as the eventual generalization gate. It must be genuinely post-freeze and must not reuse the already-exposed validation/recent periods as if untouched.
5. None of these options changes the approved estimator or robust paired-loss identification bounds. No option is approved for implementation or calculation yet; the user must approve the intended inferential claim and scope first.

**Status.** Literature comparison only. No break detection, regime segmentation, rolling-window selection, forecasts, endpoint values, paired-loss bounds, tests, confidence intervals, resampling, market-data calculations, scripts, workflows, CSVs or Pine code were run or changed. Sparse-cell policy, aggregation, joint-vs-cellwise summaries and multiplicity remain open. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — prospective rolling-origin protocol and outcome-maturity controls (research; proposal only)

### Purpose and scope

This section turns the previously approved forecast definitions into a prospective evaluation design. It does not select a production forecasting model, a recalibration schedule, a probability point estimate, or a sampling-inference method. The objective is to define what a genuinely future test would need to record so that no forecast uses information that was unavailable at its origin.

### Proposed primary design: frozen-candidate rolling-origin evaluation

1. **Freeze date and historical fit snapshot.** At a documented UTC freeze time, construct the already-approved training-only all-origin interval for each frozen cell using only eligible structural-event origins whose 24/48-bar outcomes are fully mature by the freeze time. For a 48-bar maximum horizon, exclude any training origin whose outcome window has not fully elapsed by the freeze time. Preserve the approved F/A/U/N/C treatment; unresolved U/C remain unresolved and widen the interval as already specified. Record the exact input-data hashes, protocol version, cell definitions, event ledger identity, and freeze timestamp.
2. **Freeze the candidate interval during the primary prospective block.** Keep each cell's candidate interval [L,U] fixed for the whole primary prospective evaluation period. This avoids introducing an unapproved rolling recalibration/update schedule and makes the prospective claim interpretable as performance of one frozen training-derived candidate range. Do not collapse [L,U] to a midpoint or choose either endpoint as a point probability.
3. **Advance origins chronologically.** At each eligible completed 4H origin, construct the same frozen event/cell definitions using only information available at that close. The one-candle persistence baseline is evaluated at the same origin using the immediately preceding completed candle's close-to-close return and the already-approved p=1/0/0.5 rule. Candidate and baseline must share identical eligible origins and target definitions.
4. **Preserve the eight outcome definitions.** Each structural event retains the approved event identity and eight distinct outcome records keyed by event ID, ATR distance, and horizon. Those rows are not eight independent origins. Keep assets and cells synchronized by timestamp for any later dependence analysis.
5. **Mature outcomes only when observable.** A 24-bar outcome cannot be finalized until 24 subsequent valid 4H bars have elapsed; a 48-bar outcome cannot be finalized until 48 subsequent valid 4H bars have elapsed. A prospective origin may be issued while earlier outcomes are still pending, but those pending outcomes cannot enter any later training snapshot until their outcome windows mature. An invalid shortened candle or missing-slot boundary that interrupts a path remains a data-integrity censoring cause, not a no-touch negative. A same-candle favourable/adverse touch remains U for first-touch, while level-reach is known positive if the favourable level was touched.
6. **Separate forecast issuance from scoring.** Persist an immutable forecast-origin record at issuance, then append outcome resolution only after maturity. Never rewrite the original forecast with later information. Record pending, resolved F/A/N, ambiguous U, and integrity-censored C states separately, with the exact resolution timestamp and reason.
7. **No model/feature tuning during the primary test.** No feature, pattern family, lookback, distance, horizon, threshold, asset weighting, window, or score definition may be selected from prospective results. If the protocol is changed, close the current evaluation version and start a new prospective version; do not pool versions as though one frozen procedure had been tested.
8. **Multiple chronological periods.** Report results by predeclared calendar evaluation blocks as well as overall, without choosing the most favourable period. Multiple periods help expose phase sensitivity but do not guarantee performance through a future structural break.

### Why freeze first rather than silently recalibrate

Tashman (2000), “Out-of-Sample Tests of Forecasting Accuracy: An Analysis and Review,” *International Journal of Forecasting* 16(4):437–450, DOI 10.1016/S0169-2070(00)00065-0, distinguishes fixed versus rolling origins, updating versus recalibration, fixed versus rolling windows, and single versus multiple test periods. Rolling-origin evaluation is useful for exposing sensitivity to individual origins and market phases, but the update/recalibration rule itself is part of the tested forecasting procedure and must be specified.

Hewamalage, Ackermann & Bergmeir (2023), “Forecast Evaluation for Data Scientists: Common Pitfalls and Best Practices,” *Data Mining and Knowledge Discovery*, DOI 10.1007/s10618-022-00894-5, discuss rolling-origin evaluation, periodic retraining, preprocessing leakage, and the dependence between successive forecast errors. Their review supports reproducing the actual intended information/update flow; it does not prescribe this project's candidate estimator or solve its nonstationarity.

The frozen-candidate design is the cleanest first prospective test because no rolling estimator update schedule has been approved. A later expanding-window or rolling-window recalibration experiment may be proposed as a separate, versioned procedure, with its schedule and training-window rule frozen before that experiment begins. It must not be blended into the frozen-candidate result.

### Outcome overlap, embargo, and inference limits

- The approved 48-bar embargo applies when fitting or recalibrating from past outcomes: a training outcome must be fully mature before it is available to the next fit. It is not a claim that forecast origins or outcome paths are independent.
- Consecutive 24/48-bar outcomes overlap heavily. The rolling-origin records are therefore repeated, dependent forecasts, not independent samples. Eight target rows per structural event and same-time multi-asset cells add further dependence.
- Tashman's discussion and the forecasting-evaluation review caution that rolling-origin errors are not independent. Any future uncertainty procedure must be designed for the synchronized timestamp-level outcome vector and the overlapping path functionals; ordinary independent-row standard errors or a naive binomial interval are not justified.
- This section does not select block lengths, an alpha-mixing/local-stationarity assumption, a confidence procedure, multiple-testing correction, aggregation, or sparse-cell policy. The previous influence-function/768-cell bootstrap is not automatically transferable.
- The primary prospective output should first be a fully auditable descriptive record: forecast counts, pending/matured counts, F/A/U/N/C counts, resolved fraction, training interval width, paired robust-loss identification bounds, and per-period/per-asset/per-direction breakdowns. These quantities are not yet authorized for calculation; this list describes what a future approved evaluation would report.
- The prospective period must begin after the complete procedure and data snapshot are frozen. The already exposed historical validation and recent partitions cannot be relabelled as prospective.

### Recommended next decision

Keep the first prospective design frozen-candidate, rolling-origin, with no recalibration inside the evaluation block. Before any prospective collection or calculation, separately approve the operational freeze date/data snapshot, origin cadence, evaluation-block boundaries, and whether the same prospective protocol should be run for all four assets or only the three core assets with SOL supplemental. The approved estimator, one-candle baseline, outcome identity, and robust paired-loss definition remain unchanged.

**Status:** protocol research only; proposal not approved. No prospective forecasts, labels, endpoint values, paired-loss bounds, scores, tests, confidence intervals, or market-data calculations were generated. No scripts, workflows, CSVs, or Pine code changed. Sparse-cell policy, aggregation, joint-vs-cellwise summaries, multiplicity, and sampling inference remain open. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — event-triggered forecast cadence, timestamp alignment, and reporting blocks (research; proposal only)

### Forecast-origin cadence: event-triggered, not every 4H candle

The approved candidate estimator and first-touch ledger are conditioned on structural breakout events. Therefore the prospective candidate should not emit a forecast on every 4H candle. Its origin population is the set of eligible, completed Donchian breakout events under the frozen 20/40/55/80 lookback and UP/DOWN definitions.

- Create one structural forecast-origin record for each unique eligible event identity: symbol, lookback, direction, and signal-candle time.
- A simultaneous event under another lookback and/or direction remains a distinct detector hypothesis, consistent with the approved event-identity decision.
- Do not create eight forecast-origin records for the four ATR distances and two horizons. Preserve those as eight separate outcome definitions under the one structural event.
- Non-event candles create no candidate forecast origin. This prevents the prospective population from silently changing to all bars.
- Preserve all predeclared eligible events, including DOWN. Do not suppress an event because a later outcome is ambiguous or censored.
- BTC, ETH and BNB remain the core assets; SOL is reported separately as supplemental volatility/diversity evidence, not silently pooled into the core result.

This cadence follows the event-conditioned estimand already approved. It is not a new detector or signal rule.

### Timestamp alignment: signal close versus next-open measurement

The approved historical outcome convention confirms the breakout on completed signal candle i and measures the path from the open of candle i+1. A live prospective record must not use the next open before it exists.

Proposed sequence:

1. At the close of candle i, confirm and persist the structural event using only completed data through i. Record the signal time and all detector fields.
2. At the first observable open of the immediately following valid 4H candle i+1, record that open and issue/finalize the event forecast record using the frozen candidate interval and frozen one-candle baseline. The preceding candle's return is already known at this point.
3. If the next candle is missing, is not the immediately following 4H interval, or fails the full-duration integrity rule, mark the event as ineligible for the primary prospective outcome population with a reason. Do not shift the entry anchor forward to a later candle.
4. Record both signal-candle close time and forecast/measurement timestamp. This makes it auditable that no future open was used at the earlier close.
5. Start the 24/48-bar outcome maturity clock from the approved next-open entry convention. Do not finalize before the required subsequent valid bars have elapsed.

This preserves the existing signal-at-close / next-open outcome convention while making the actual prospective information-availability time explicit. It does not introduce an order, entry recommendation, or execution system.

### Reporting periods and prospective stop rule

- Use fixed UTC calendar quarters as descriptive reporting strata, with the overall prospective block also reported. Quarter boundaries are simple, reproducible calendar partitions; they are not claimed to be statistically optimal crypto regimes.
- Do not select, merge, split, or rename quarters after inspecting results. Do not use quarter-by-quarter best-result selection.
- Do not treat quarterly rows as independent samples. They are consecutive portions of the same dependent market process.
- Set the prospective start timestamp and final forecast-issuance timestamp before collection begins. After the final issuance, continue observing for up to the maximum 48-bar outcome maturity window so all possible outcomes can be resolved or assigned the approved censoring status. The maturity tail is not a new forecast period.
- Do not invent a universal minimum event count or stop early when a favourable count is reached. Tashman (2000) explains that test length must provide enough forecasts at the relevant horizon and discusses a minimum forecast-count design, but its formula is for regular rolling-origin forecast tracks; it does not directly determine sample adequacy for this event-triggered, multi-cell population. The separate sparse-cell policy and inference plan remain unapproved.
- Consequently, exact prospective duration and any minimum-information/stopping rule remain open. A fixed calendar duration is reproducible but may leave rare cells sparse; an event-count stopping rule can create variable calendar exposure and requires predeclared cell/coverage rules. Neither is selected here.

### Literature and interpretation

Tashman (2000), “Out-of-Sample Tests of Forecasting Accuracy: An Analysis and Review,” *International Journal of Forecasting* 16(4):437–450, DOI 10.1016/S0169-2070(00)00065-0, recommends rolling origins and multiple test periods to reduce sensitivity to one phase. It also discusses the need for enough forecasts at each horizon and distinguishes fixed/rolling origins and test-period design. Its regular time-series sample-size formula should not be transplanted mechanically to an event-triggered population.

Hewamalage, Ackermann & Bergmeir (2023), “Forecast Evaluation for Data Scientists: Common Pitfalls and Best Practices,” *Data Mining and Knowledge Discovery*, DOI 10.1007/s10618-022-00894-5, describe rolling-origin/time-series cross-validation/prequential setups and note that origin updates can skip time steps. They also warn that evaluation design must reflect the intended information flow and dependence of forecast errors. These sources support the cadence and reporting principles, not a particular quarter length, minimum event count, or inference method.

### Current recommendation and unresolved approval items

Recommended first prospective specification:
- event-triggered origin at every eligible unique structural breakout event;
- signal confirmed at candle i close, next-open anchor/forecast record only once candle i+1 open is observable;
- BTC/ETH/BNB core, SOL supplemental;
- fixed UTC calendar-quarter descriptive reporting plus full-period result;
- fixed predeclared forecast-issuance start/end, followed by a 48-bar maturity tail;
- no arbitrary minimum-count stopping rule until sparse-cell and inference policies are approved.

Still requires explicit approval before prospective collection: exact freeze/start timestamp, exact forecast-issuance end/duration, whether quarterly reporting is accepted, and the operational source/monitoring process for future completed Binance Spot 4H candles. No prospective collection or calculation is authorized by this proposal.

**Status:** design refinement only; proposal not approved. No forecasts, labels, scores, endpoint values, paired-loss bounds, tests, confidence intervals, or market-data calculations were generated. No scripts, workflows, CSVs, or Pine code changed. Sparse-cell policy, aggregation, joint-vs-cellwise summaries, multiplicity, and sampling inference remain open. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — prospective Binance Spot candle capture, provenance, and revision controls (research; proposal only)

### Official source findings

Reviewed Binance's maintained Spot API documentation and the Binance-maintained Spot API documentation repository:

- REST `GET /api/v3/klines`: candles are uniquely identified by open time; the endpoint supports the `4h` interval; timestamps are milliseconds; response fields include open time, OHLC, base volume, close time, quote volume, trade count, taker-buy volumes and an unused field. The documented data source is the database. The `timeZone` parameter changes interval interpretation, while start/end timestamps remain UTC. For this project, the request must explicitly retain UTC alignment (default `timeZone=0`, or omit it and record that omission).
  - https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data
- Binance's public market-data-only documentation identifies `https://data-api.binance.vision` as a public REST host supporting `GET /api/v3/klines`, without an API key.
  - https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md
- UTC WebSocket `<symbol>@kline_4h` streams send repeated updates to the current candle. Payload field `k.x` indicates whether the candle is closed; `k.t` and `k.T` are its open and close timestamps. For intervals other than 1 second, the documented update speed is 2 seconds. A WebSocket connection is limited to 24 hours and must be expected to disconnect/reconnect.
  - https://github.com/binance/binance-spot-api-docs/blob/master/web-socket-streams.md
- Binance documents HTTP 429 rate-limit responses, the need to back off, HTTP 418 automatic IP bans after repeated violations, and the `Retry-After` header. Limits are IP-based.
  - https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#limits

The WebSocket `x=true` flag is the documented closed-candle indicator; it is not a documented guarantee that the record can never subsequently be corrected. The REST endpoint's database source and unique open-time key likewise do not establish a public immutability guarantee. Therefore, do not silently assume a first-seen closed candle is permanently final.

### Proposed capture architecture (not approved; no collection started)

1. **REST as the recorded candle snapshot; WebSocket as optional prompt/monitoring channel.** The simplest auditable design is to retrieve the completed 4H candle through public Spot REST after its UTC close. A WebSocket closed event may prompt the REST read, but should not itself be the sole stored research record. If WebSocket is unavailable, REST polling/backfill can still recover the candle. This avoids making successful capture depend on a continuously connected stream.
2. **No current-candle leakage.** Never accept an in-progress candle. Require the requested symbol and `4h` interval, UTC open-time grid, expected close time, and full duration: `closeTime = openTime + 14,399,999 ms`. Require Binance server time to be later than the candle close before accepting the REST row. A WebSocket event is eligible only when `k.x=true`; still verify its timestamps and later reconcile it with REST.
3. **Immutable raw evidence.** Preserve the exact raw REST response bytes (and, if used, exact WebSocket message bytes) before parsing. Record SHA-256 of each raw payload and a separate canonical parsed-row hash. Store source host, endpoint/path, HTTP status, request parameters, response headers relevant to provenance/rate limiting, local UTC request-start and receipt timestamps, Binance server-time observation, symbol, interval, open/close timestamps, collector/version identifier, and parse/validation result. For WebSocket, additionally store connection/session identity, stream name, event time `E`, message receipt time, and `x`.
4. **Idempotent identity with append-only revisions.** Primary candle key: `symbol|interval|openTime`. Identical repeated snapshots are duplicate observations, not new candles. If a later REST snapshot for that key differs in any raw market field, retain both versions and their hashes/timestamps; flag a revision, quarantine that candle and any dependent event/outcome segment pending review, and never overwrite the earlier evidence. Record the reconciliation decision explicitly.
5. **Independent confirmation and gap recovery.** Re-query completed candles through REST on a predeclared later pass, compare all market fields, and retain the confirmation payload/provenance. The exact recheck delay/cadence is not selected. Missing expected open times must be recorded as missing; do not synthesize bars or shift event anchors. Backfill by exact open-time range and run the existing DATA-01 integrity checks before admitting a segment.
6. **Failure handling.** Preserve failed request metadata/status and retry history. Respect `Retry-After`; exponential/backoff details and maximum retry count must be predeclared. Do not hammer the endpoint after 429/418. A disconnect or missed WebSocket message triggers REST reconciliation/backfill, not an inferred candle.
7. **No automatic admission.** A candle is not research-eligible until raw evidence is retained, hashes verify, REST reconciliation is complete under the approved schedule, the full-duration/UTC/OHLC checks pass, and any discrepancy is resolved. Unresolved changes or missing bars remain quarantined/integrity boundaries.

### Source-role decision proposal

- Checksum-verified Binance daily archive remains the canonical reproducible historical source under the already-approved DATA-01 policy.
- For genuinely prospective records, REST is the primary captured snapshot and WebSocket is optional event notification/diagnostic evidence. REST is not retroactively treated as a frozen archive.
- A later independent REST read is a reconciliation check, not proof of permanent immutability. The append-only version history is the protection against silent revisions.
- Monthly archives remain secondary integrity checks; they do not replace daily archive authority.

### Important limits and unresolved design choices

Binance documentation specifies the endpoint fields, UTC/timezone behavior, stream closed flag, connection lifecycle and rate-limit handling. It does not specify a project-ready delay after close, a required number of matching REST reads, a guaranteed revision-free finality window, or an immutable historical snapshot contract. Those are project controls and must be explicitly selected rather than attributed to Binance.

Before collection, still require approval for: REST-only versus REST plus WebSocket; exact post-close polling/recheck schedule; retry/backoff ceiling; raw payload retention location and access; whether to retain response headers/body for every attempt; exact quarantine/release authority; and prospective freeze/start/end dates. No live collection, API polling, credentials, scripts, workflows, datasets, CSVs or Pine code were changed or started.

**Status:** official documentation review and capture-control proposal only; no prospective data collection or calculations authorized. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — capture-record schema and clock/hash interpretation (research; proposal only)

### Additional source checks

- Binance Spot `GET /api/v3/time` returns `serverTime` in milliseconds and is documented as a server-time check. Record this value with local UTC request-start/receipt times; do not rely only on the collector machine clock. The endpoint is documented as a lightweight in-memory source, so treat it as a clock cross-check, not a cryptographic timestamp or proof of exact request execution time.
  - https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#check-server-time
- NIST FIPS 180-4 defines SHA-256 and explains that a digest can detect changes to a message with very high probability. A digest verifies byte integrity against the recorded digest; it does not independently authenticate the source, prove the exchange data is correct, or establish that a candle will never be revised.
  - https://csrc.nist.gov/pubs/fips/180-4/upd1/final

### Proposed logical record separation

1. **Capture attempt record** (one per HTTP attempt / WebSocket session event): unique attempt or message ID; source host; method/path/stream; exact request parameters; symbol/interval; request-start and response-receipt UTC timestamps; HTTP status; relevant response headers; error body/status for failures; Binance `serverTime` sample(s) and local times bracketing the request; collector and parser version; raw payload location and SHA-256. For WebSocket, add connection/session ID, stream name, event time `E`, receive time, and `k.x`.
2. **Candle observation record** (one per successfully parsed source observation): `symbol|interval|openTime`; close time; OHLC and all available volume/trade fields retained as exact decimal strings/integers from source; source attempt ID; raw payload hash; canonical parsed-row hash; observed-at UTC time; validation flags. Do not round decimal strings before hashing or comparison.
3. **Reconciliation/revision record** (append-only): candle key; compared observation IDs/hashes; field-level differences; first/last observed times; disposition (identical duplicate, confirmed unchanged, changed/revision, missing, invalid, unresolved); reviewer/decision timestamp; quarantine/release reason. Never mutate an earlier observation to make it match a later response.

This separation prevents an HTTP retry from masquerading as a new market candle and preserves the distinction between source evidence, parsed content, and the decision to admit/reject a record.

### Proposed acceptance sequence

- Capture server-time sample and local request-start time; request the exact closed 4H candle; record receipt time and a second server-time sample. Require the server-time evidence to be later than the candle's expected close before accepting it as a completed record. Keep the raw time responses and request metadata. This is a proposed control, not a Binance-mandated sequence.
- Validate `symbol`, `interval=4h`, UTC open-time grid, exact close time `openTime + 14,399,999 ms`, OHLC shape, field parsing, and source key.
- Hash exact raw response bytes with SHA-256 before parsing; separately hash a documented canonical serialization of the parsed row. Store the canonicalization specification/version so future hashes are reproducible.
- Compare later REST observations by the immutable candle key and every market field. If any field changes, retain both versions and quarantine the key and dependent integrity segment. A second matching read is corroboration only, not a finality guarantee.
- Keep missing/failed attempts as provenance records; never infer or fill an absent candle.

### Scope limits

No database, file format, object-storage provider, retention duration, access-control scheme, canonical serialization, clock-skew tolerance, post-close delay, recheck cadence, retry ceiling, or human release authority is selected. These are implementation choices requiring a later proposal and approval. No live requests, data collection, scripts, workflows, market data, CSVs, forecasts or Pine code were run or changed.

**Status:** schema and validation proposal only; no prospective collection authorized. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — GitHub Actions artifact retention as prospective-data storage (research; proposal only)

### Official GitHub behavior

- GitHub Actions artifacts are intended to store workflow outputs and pass files between jobs. `actions/upload-artifact` returns a SHA-256 digest; downloads are re-hashed and checked against that digest. GitHub describes artifacts produced with `upload-artifact@v4` as immutable after upload, meaning a later upload cannot overwrite the existing artifact under the same artifact identity.
  - https://docs.github.com/en/actions/tutorials/store-and-share-data
- Artifact retention is not permanent. GitHub's current repository settings documentation states a default of 90 days and configurable retention from 1 to 90 days for public repositories, and 1 to 400 days for private repositories, subject to organization/enterprise caps. Individual artifacts can have a shorter custom retention.
  - https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository
- Artifacts can be deleted, and deleting a workflow run also deletes associated artifacts.
  - https://docs.github.com/en/actions/how-tos/manage-workflow-runs/remove-workflow-artifacts

### Assessment for this project

- GitHub Actions remains a reasonable execution environment for an approved collector, consistent with the preference to avoid local collection scripts.
- Workflow artifacts can serve as short-term transfer/staging and provide a useful upload/download digest check.
- They are **not sufficient as the only long-term evidence archive** for a multi-month prospective study: retention expires, public repositories are capped at 90 days, and artifacts/workflow runs can be deleted. Artifact immutability within the v4 upload lifecycle is not the same as durable retention or protection from deletion.
- The artifact digest validates the downloaded artifact against the upload digest; it does not authenticate the original Binance response or prove market-data correctness. Retain the raw-response and parsed-row hashes in the manifest as well.
- If Actions is used, every completed capture batch should produce a manifest containing workflow run ID, commit SHA, artifact ID/name, artifact digest, exact retention/expiry date, source-response hashes and row-level reconciliation status. A durable archive independent of expiring workflow artifacts is still required before prospective capture is approved.
- No storage provider, repository-based archive, release-asset scheme, retention period, backup policy or access-control model is selected. Do not assume the existing artifact workflow already provides a permanent archive.

**Status:** GitHub Actions storage suitability review only. No repository visibility/settings were changed, no artifact or workflow was created, and no collection was started. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — durable archive provider comparison and retention-control assessment (research; proposal only)

### Provider capabilities verified from current official documentation

| Option | Retention / immutability controls | Cost / operational profile | Main limitation for this project |
|---|---|---|---|
| **Cloudflare R2** | Bucket-lock rules prevent object overwrite/deletion for a configured duration or indefinitely. Rules apply to existing and new objects, and locked objects are not removed by lifecycle rules. Rules can themselves be changed/removed by an identity with bucket-configuration permission. | Standard storage currently $0.015/GB-month through 2026-12-31; new subscriptions from 2027-01-01 pay $0.0185/GB-month. 10 GB-month free tier, 1M Class A and 10M Class B operations/month, no egress charge. S3-compatible API. | Low cost and practical, but bucket-lock administration must be isolated from the collector identity. This is not equivalent to a compliance-mode lock that even a root/admin cannot shorten. |
| **Backblaze B2** | Object Lock supports governance and compliance modes, default bucket retention and legal hold. In compliance mode, retention cannot be removed by any user; retention may be extended. Object Lock cannot be disabled after enabled on a bucket. | Published starting price $6.95/TB/month, no minimum file-size or storage-duration fees, free egress up to 3× average monthly storage; S3-compatible API. | Strong WORM option, but introduces a separate provider/account and retention configuration. Confirm the exact API path/SDK behavior for Object Lock before implementation. |
| **Amazon S3** | Versioning plus Object Lock; governance or compliance mode; retention period and legal hold. In compliance mode, a protected object version cannot be overwritten/deleted by any user, including root, during retention. | Pay-as-you-go storage, requests, retrieval and transfer costs; many storage classes and configuration options. | Strongest documented control here, but more configuration and billing complexity than the expected small dataset needs. |
| **GitHub immutable Releases** | When enabled, published release assets and associated tags cannot be modified/deleted while the immutable release exists; release attestation is generated. The release itself can still be deleted, after which its tag can be deleted (tag name cannot be reused). | Uses existing GitHub repository and release workflow; suitable for periodic frozen bundles. | Not a substitute for a continuously writable object archive; repository/release deletion remains a recovery risk. Use as a secondary frozen-bundle mirror, not the sole archive. |
| **GitHub Actions artifacts** | v4 artifacts are immutable after upload and have SHA-256 digest verification, but retention expires and run deletion deletes associated artifacts. | Already part of the workflow; easy staging/transfer. | Already rejected as sole long-term archive. |

### Official sources

- Cloudflare R2 bucket locks: https://developers.cloudflare.com/r2/buckets/bucket-locks/
  - Locks prevent overwrites/deletes for a duration or indefinitely; rules can be added/removed through dashboard, CLI or API. Rules protect existing and future objects; lifecycle deletion does not bypass a lock.
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
  - Current published pricing and the announced 2027 Standard storage rate change; free monthly allowance and no egress fees.
- Backblaze B2 Object Lock: https://www.backblaze.com/docs/cloud-storage-object-lock
  - Compliance mode cannot be removed by any user; governance mode can be changed by appropriately capable app keys; default retention and legal hold supported.
- Backblaze B2 pricing: https://www.backblaze.com/cloud-storage/pricing
  - Published $6.95/TB/month starting rate, no minimum file-size or storage-duration fee, free egress up to 3× monthly average storage.
- Amazon S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
  - Versioning prerequisite; retention and legal holds; compliance mode blocks deletion/overwrite by all users including root.
- GitHub immutable releases: https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases
  - Release assets and tags protected after publication; deleting the release permits tag deletion, so release immutability is not a complete independent backup guarantee.

### Assessment for the expected archive

The project stores four assets at 4H cadence, with small JSON/CSV records and occasional raw-response batches. Storage volume should be modest relative to multi-terabyte archival workloads, although actual byte volume must be measured during a separately approved pilot. The important design property is not raw capacity; it is append-only evidence, recoverability, and separation between upload and retention administration.

**Candidate A — R2 with bucket locks:** likely the simplest low-cost operational candidate. Configure a lock rule on the prospective-data prefix, give the GitHub Actions collector only the minimum object-write permissions, and keep bucket-lock configuration/admin credentials outside the workflow. The workflow should not be able to remove locks, delete objects, or change lifecycle rules. This reduces accidental or compromised-workflow deletion risk. However, an account-level administrator who can alter bucket-lock rules remains a higher-trust authority. This is a guardrail, not the same threat model as compliance-mode WORM.

**Candidate B — B2 Compliance Object Lock:** stronger fit if the requirement is that even a privileged operator cannot shorten retention for protected versions. Configure a dedicated bucket with Object Lock enabled and default compliance retention; ensure every upload inherits the intended retention. A separate app key should be used by the collector with only required upload/list permissions and no bucket-retention, lock-management, or delete capability. Confirm integration compatibility in a non-production test before relying on it.

**Candidate C — S3 Compliance Object Lock:** strongest documented administrative resistance, including protection against root deletion during the retention period. It is technically robust but may be unnecessary complexity for this research scale. Use only if the project explicitly values this threat model enough to justify the additional setup and cost administration.

**GitHub immutable Releases:** useful as a secondary monthly or milestone snapshot after the period is frozen, accompanied by a signed/verified manifest and checksums. Not primary live storage because each immutable release is a fixed bundle and the release can still be deleted. Keep Actions artifacts for transient workflow transfer only.

### Proposed archive layout and recovery controls (provider-neutral)

- Store immutable capture batches under deterministic keys, e.g. `raw/YYYY/MM/DD/<symbol>/<interval>/<openTime>/<capture-id>.json`; never update a prior object key. Revision observations receive a new capture ID/key.
- Store a manifest alongside each batch, containing raw payload SHA-256, parsed-row hashes, candle keys, request metadata, workflow run ID/commit, upload timestamp, archive object version/ID, retention-until date and validation/reconciliation state.
- Keep a signed or separately hashed top-level manifest/index so a missing object can be detected. The index itself must be versioned and backed up; do not rely on one mutable pointer file as the sole evidence.
- Separate credentials: collector may upload new unique objects and read back/verify its own uploads; it may not delete objects, overwrite existing keys, alter retention rules, or change bucket configuration. Archive administrator credentials must not be stored as GitHub Actions secrets.
- Verify each upload by downloading it through a separate read path and recomputing SHA-256. Periodically perform a full inventory/hash audit and a restore test to a clean location. Preserve a second independent copy or frozen milestone bundle in a different administrative boundary; provider durability alone does not protect against account closure, credential compromise, mistaken deletion after retention expires, or loss of the only manifest.
- Preserve the raw source evidence, parsed row and reconciliation history. A corrected/revised candle is a new observation; never rewrite the prior one.
- Retention duration must cover the entire prospective period, outcome-maturity tail, analysis, review and reproducibility window. Do not set a duration until the planned study duration and post-study retention are approved.

### Recommendation and approval boundary

Recommend taking **R2 bucket locks** and **B2 Compliance Object Lock** forward as the two practical finalists: R2 for lower complexity/cost with separated bucket administration; B2 for stronger compliance-mode WORM protection. S3 Compliance remains the stronger but more complex alternative. Do not select a provider or create an account/bucket yet.

Before any implementation, approve the provider, retention duration, independent-copy policy, identity/credential boundaries, upload/read-back test, deletion/restore test, and whether a GitHub immutable Release should be used for periodic frozen snapshots. No account, bucket, credentials, workflow, archive, API call or data collection was created or changed.

**Status:** official documentation comparison and recommendation only. No storage provider selected, no settings or repository visibility changed, no scripts/workflows/artifacts/data/CSVs/Pine changed, and no collection started. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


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


## 2026-12-29 — archive verification automation and independent restore testing (proposal only)

### Four separate acceptance claims

Archive acceptance must not collapse distinct checks into a single green status:

1. **Authenticity / authorization:** the detached signature verifies over the exact canonical manifest bytes; the signing key ID and algorithm are allow-listed; signer authorization, key lifecycle, trusted-time evidence and checkpoint history are valid. A valid signature establishes integrity relative to that key, not that Binance data is true or that the parser is correct.
2. **Completeness:** every manifest-listed object is present at its pinned provider version/file ID; no unexpected omissions, duplicate logical paths, sequence gaps, missing predecessor hashes, unexplained revision gaps or coverage gaps remain. A provider inventory is a discovery/reconciliation input, not proof that the bytes are readable.
3. **Integrity / semantic validity:** downloaded bytes match manifest SHA-256 and byte length; archive structure, schemas, counts, keys, provenance and DATA-01 rules pass independent validation. Hash agreement proves byte identity against the signed manifest, not market-data correctness.
4. **Recoverability:** a clean restore from the secondary provider succeeds using only the recovery kit and secondary-provider read credentials, without the primary account, primary credentials, original GitHub workflow, or original collector environment.

The archive is not research-ready unless all four claims pass. Record separate statuses and evidence for each; do not let one aggregate status conceal which claim failed.

### Verification automation design

Use a small, deterministic, read-only verifier with pinned and recorded versions. The verifier should produce a machine-readable report and human-readable summary, and fail closed on missing, malformed, ambiguous or unexpected evidence.

**A. Trust and manifest checks**
- Load the offline trust kit, allow-listed algorithms, public-key fingerprints, signer authorization records, key-transition records, revocation/compromise evidence, timestamp/TSA trust material and last independently retained checkpoint.
- Verify the exact signed manifest bytes. Do not parse and reserialize before signature verification.
- Separately validate the declared canonicalization version and recompute the canonical manifest digest. Reject unsupported canonicalization, duplicate JSON keys, invalid encodings, ambiguous paths, duplicate entries and path traversal.
- Verify sequence number, predecessor manifest digest, bundle identity, coverage, schema/parser version and checkpoint witness. Reject rollback behind the last trusted checkpoint, forks, unexplained sequence gaps and unknown signing keys.
- Verify trusted-time/transparency evidence and the signer/key validity assessment at the evidenced time. A manifest's self-declared timestamp is metadata, not trusted time proof.

**B. Object and provider inventory checks**
- Compare the signed manifest's expected logical inventory with a separately obtained provider inventory for each copy. Record missing, extra, duplicate and mismatched objects.
- Pin exact provider identities: S3 bucket/key/version ID and retention state; B2 bucket/file name/file ID and retention state. Never resolve an object by “latest” when a pinned version/file ID is available.
- Confirm object size, downloadability and retention metadata. Inventory reports may lag; query the exact object version for current retention information where required.
- Download each expected object and compute SHA-256 and byte length locally. Compare against the signed manifest. Provider checksums are additional checks, not substitutes for the manifest hash.
- For B2 multipart/large objects, do not assume the whole-file provider SHA-1 exists; its API can return none. Full readback plus local SHA-256 is mandatory. For S3, record checksum algorithm and checksum type, because multipart/composite checksums are not necessarily equivalent to a locally computed full-object SHA-256.
- Compare primary and secondary copies by logical object identity and signed digest. A discrepancy is quarantined; never choose a copy solely because it is newer or its provider inventory says it is current.

**C. Bundle semantic checks**
- Validate exact expected bundle members and required evidence files: raw source payloads, canonical parsed data, signed manifest, signature, public verification material, timestamps/transparency evidence, checkpoint, provenance, parser/version identifiers, reconciliation reports and revision history.
- Validate archive file count, total bytes, per-file lengths, declared record counts and deterministic inventory digest.
- For market data, validate schema and symbol/interval identity, unique immutable candle keys (symbol|interval|openTime), UTC timestamp alignment, expected close-time rule, append-only revision links, source/request provenance, response status, checksum evidence and parser version.
- Re-run read-only DATA-01 checks on restored files: exact 4H duration, OHLC shape and finite/positive values, duplicate/order/grid checks, missing-slot boundaries, shortened/zero-duration handling, daily archive/checksum provenance and quarantine rules. Do not silently repair, fill, normalize or overwrite restored source files.
- Reconcile source record counts to parsed record counts and quarantine/exclusion ledgers. Differences must have explicit reason codes and traceable source rows.
- Semantic verification must be performed by a separately pinned verifier/parser build. Preserve its source revision, dependency lockfile, runtime version and test vectors in the recovery kit. Do not trust a parser version merely because it is named in the manifest.

### Independent restore-drill protocol

**Objective:** demonstrate that a future reviewer can reconstruct and validate an archive after losing access to the primary storage account and the GitHub collection environment.

1. Select a completed, sealed bundle and record its sequence, manifest digest, coverage and expected inventory before starting.
2. Use a clean isolated machine or environment with no cached archive data, no primary-provider credentials, no primary-provider network dependency and no original GitHub workflow secrets. Use only the offline recovery kit and narrowly scoped read-only credentials for the secondary provider.
3. Retrieve exact secondary-provider versions/file IDs from the signed inventory. Record access identity, provider request IDs, retrieval timestamps, object IDs and failures.
4. Restore into a new empty destination. Do not restore over the source or merge with a prior restore.
5. Run offline signature, trust, checkpoint, sequence and manifest verification first; then verify every downloaded object's length and SHA-256; then run completeness and semantic checks.
6. Rebuild the deterministic inventory from restored files and compare it with the signed inventory. Run DATA-01 read-only validation and reconcile all included, excluded, quarantined and revised records.
7. Demonstrate that the restored evidence can be opened and interpreted using only the documented recovery dependencies. Verify old signatures with the offline public keys/trust kit, not a live KMS call.
8. Record measured recovery time, last successfully sealed sequence/coverage, missing or unrecoverable objects, manual interventions, credential dependencies, software dependencies, network/data-transfer volume, cost and every warning/failure.
9. Preserve the drill report and its own digest in a separately administered evidence location. Do not edit the source archive to make the drill pass.
10. If any mandatory check fails, mark the bundle/chain as not accepted for research use, preserve the failure evidence, investigate, and repeat the drill after a documented corrective action.

**Independence test:** the drill is not independent if it uses the primary account to discover missing objects, fetches keys or trust roots only from the primary account, calls the original GitHub workflow, uses cached source files, or relies on the primary archive's credentials. The secondary provider may be the source of restored bytes; the trust kit and expected manifest/checkpoint must have an offline copy independent of both providers.

### Drill coverage and failure injection

A first pilot should include a known-good sealed bundle and deliberately constructed disposable test cases, never mutations to a retained research archive:
- missing object, truncated object, altered byte, wrong manifest hash and wrong file length;
- duplicate path, unexpected extra object, duplicate sequence, skipped sequence and wrong predecessor digest;
- wrong S3 version ID, unexpected delete marker/current version, missing B2 file ID or hidden/older version;
- invalid signature, untrusted key, revoked/compromised key window, missing timestamp evidence and stale checkpoint;
- malformed schema, duplicate candle identity, invalid close time, unexplained revision break and count mismatch;
- interrupted download, expired read credential, unavailable provider endpoint and insufficient local disk space.

The verifier must fail with a specific reason code and must not “repair” or silently accept these cases. Test cases are fixtures in a disposable environment; no live archive, source CSV, collection workflow or production credential should be altered for failure injection.

### Recovery measurements and acceptance reporting

Record, but do not preselect unsupported targets for:
- **Recovery point:** latest fully sealed and independently checkpointed bundle, its data coverage end, and the gap from the most recent expected capture/bundle.
- **Recovery time:** elapsed time from declared restore start to successful independent verification and usable restored inventory. Separate download time, verification time and human intervention.
- **Completeness:** expected versus retrieved object count and bytes, plus all missing/extra/quarantined records.
- **Integrity:** signature, manifest, object hash, provider-version and checkpoint results.
- **Semantic validity:** schema, record identity, revision-chain, provenance and DATA-01 results.
- **Operational dependency:** credentials, keys, trust roots, software, runtime, network, storage capacity and human approvals needed.
- **Cost:** retrieval/egress, requests, temporary storage, compute and operator time.

Set RPO/RTO targets only after capture cadence, archive size, retention horizon, recovery environment and acceptable loss/delay are defined. Do not invent a fixed restore frequency or numerical target at this stage. A sensible future policy is to test at initial pilot acceptance, after material changes to formats/providers/keys/verifier dependencies, and periodically at a cadence justified by the retention and risk assessment; the actual interval remains unselected.

### Provider-specific implications

- **Amazon S3:** use S3 Inventory to discover objects and inspect version/retention metadata, but pin version IDs and perform readback. S3 can calculate supported checksums and Batch Operations can compute checksums at rest, but the signed manifest and independent local SHA-256 remain the archive's cross-provider reference. Object Lock protects a specific version; it does not prevent a later version or delete marker. Encryption-key availability is a separate recovery dependency: Object Lock does not preserve access to a deleted KMS key.
- **Backblaze B2:** use the exact file ID for retrieval and record the returned file ID, length and checksum headers. For ordinary files, verify returned SHA-1 as an additional transport/storage check; for large files where whole-file SHA-1 is none, compute full-file SHA-256 locally and compare to the signed manifest. Preserve file IDs because names alone can refer to multiple versions.
- Do not describe B2-to-S3 bundle copies as native replication or assume provider metadata, lock settings, version IDs or retention policies transfer automatically. Each provider copy must be independently inventoried, pinned, read back and checked under its own retention/access policy.

### Research conclusion and boundaries

The proposed acceptance chain is: **signed expected inventory → independent provider inventory reconciliation → exact-version readback → local SHA-256/length verification → signature/checkpoint verification → semantic/DATA-01 validation → clean secondary-provider restore → independently retained drill report**.

This is a design proposal only. It does not select a verifier language, manifest schema, provider, bucket, credentials, restore environment, test cadence, RPO/RTO, retention period or operational owner. No archive, restore, API collection, script, workflow or cloud resource has been created or changed. No CSV, market-data source, Pine code or experiment output has been changed.

### Sources

- AWS S3 object integrity: https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html (upload/download checksum support, checksum algorithms, at-rest Batch Operations checksums and completion reports).
- AWS S3 Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html (version-specific WORM protection; new versions/delete markers remain possible).
- AWS S3 Object Lock considerations: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-managing.html (Inventory retention metadata, version retention queries, encryption-key dependency).
- AWS S3 Batch Operations Compute checksum: https://docs.aws.amazon.com/AmazonS3/latest/userguide/batch-ops-compute-checksums.html (version ID behavior and completion reporting).
- Backblaze B2 download by file ID: https://www.backblaze.com/apidocs/b2-download-file-by-id (exact file ID retrieval, returned length/SHA-1 and retention headers).
- Backblaze B2 large files: https://help.backblaze.com/hc/en-us/articles/225719728-Why-Are-My-Files-Missing-a-SHA-1 (part checksums and whole-file SHA-1 behavior for large files).
- NIST contingency planning: https://csrc.nist.gov/Topics/Security-and-Privacy/security-programs-and-operations/contingency-planning (recovery at alternate location/equipment and documented contingency controls).

**Status:** archive verification and independent restore design proposal only. No verifier implementation, test fixture, cloud resource, account, bucket, credential, workflow, upload, restore, data collection, source-data change or Pine change created. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — verifier toolchain provenance and trust bootstrap (proposal only)

### Why the verifier is part of the recovery trust boundary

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


## 2026-12-29 — archive acceptance matrix and restore-drill report specification (proposal only)

### Status vocabulary and reporting rule

Every individual check and each of the four acceptance layers receives exactly one status:
- **PASS:** the defined test completed and every required assertion passed; evidence identifiers and outputs are retained.
- **FAIL:** a completed test contradicted a required assertion, found corruption/absence/unauthorized evidence, or showed a dependency/independence violation.
- **INCOMPLETE:** execution began but could not establish the assertion because evidence, access, capacity, time, or a dependency was unavailable. A timeout is not a pass.
- **NOT TESTED:** no execution was attempted. It must never be interpreted as PASS.

A layer is PASS only if all mandatory child checks are PASS. Any mandatory FAIL makes the layer FAIL. If there is no FAIL but one or more mandatory checks are INCOMPLETE or NOT TESTED, the layer is not PASS; report INCOMPLETE when an attempted check was blocked, otherwise NOT TESTED. Preserve optional/advisory results separately so they cannot mask mandatory failures.

### Acceptance matrix

| ID | Layer / control | Required test and evidence | PASS | FAIL | INCOMPLETE / NOT TESTED |
|---|---|---|---|---|---|
| T-01 | Trust bootstrap | Offline trust kit inventory, fingerprints, authorization, verifier identity | All expected trust materials present and independently authenticated | Missing/untrusted trust anchor or verifier identity mismatch | Required material unavailable / no test |
| T-02 | Signature | Verify exact signed manifest bytes, key ID and approved algorithm | Cryptographic verification succeeds under authorized key | Invalid signature, unknown key or disallowed algorithm | Verification blocked / not attempted |
| T-03 | Signer/time validity | Validate authorization, key lifecycle, revocation/compromise and trusted-time evidence | Evidence supports signer authority and signature validity at evidenced time | Evidence proves unauthorized signer, invalid key or compromised signing window | Time/revocation evidence unavailable / not tested |
| T-04 | Manifest/canonicalization | Check encoding, declared canonicalization, duplicate keys/paths, lengths and digest | One unambiguous manifest; digest matches signed bytes | Ambiguity, unsupported format, duplicate/path traversal or digest mismatch | Parser/dependency unavailable / not tested |
| T-05 | Chain/checkpoint | Check sequence, predecessor digest, external witness and anti-rollback state | Sequence links and checkpoint reconcile without fork/rollback | Fork, rollback, wrong predecessor or unexplained gap | Witness/checkpoint unavailable / not tested |
| C-01 | Expected inventory | Parse signed expected object inventory and required-member policy | Inventory is deterministic, unique and complete by schema | Duplicate/ambiguous entries or required member omitted | Manifest incomplete / not tested |
| C-02 | Provider inventory | Reconcile provider listings with expected logical inventory; record snapshot time | All differences explained; exact IDs pinned | Missing/extra/duplicate or conflicting object remains unexplained | Listing/metadata unavailable; eventual-consistency window unresolved / not tested |
| C-03 | Exact object identity | Resolve S3 version IDs and B2 file IDs; inspect retention/version action | Every expected object resolves to the exact uploaded version | Wrong ID, hide/delete marker, expired/missing version or wrong retention | Provider metadata inaccessible / not tested |
| C-04 | Readback/hash | Download every expected object; compute local SHA-256 and byte length | Every object readable and exact hash/length matches signed manifest | Missing/truncated/altered object or mismatch | Transfer interrupted or capacity/access prevents completion |
| C-05 | Cross-copy agreement | Compare primary/secondary logical object IDs and signed digests | Copies agree for every required object | Conflicting bytes or unresolvable copy identity | One copy unavailable / not tested |
| S-01 | Bundle structure | Validate required raw, parsed, manifest, signature, provenance, checkpoint, revision and quarantine members | All required members and counts reconcile | Required evidence absent or structure malformed | Required format/parser unavailable / not tested |
| S-02 | Schema and identities | Validate schemas, symbol/interval, UTC grid, unique candle keys and ordering | Every admitted record meets declared schema and identity constraints | Duplicate/conflicting keys, malformed schema or unexplained ordering | Parser/test vectors unavailable / not tested |
| S-03 | DATA-01 | Re-run exact-duration, OHLC, missing-slot, shortened/zero-duration, provenance and quarantine checks | Restored records reproduce frozen DATA-01 classifications and counts | Any unexplained mismatch or invalid row admitted | Required reference/provenance unavailable / not tested |
| S-04 | Revision/reconciliation | Reconcile raw-to-parsed counts, append-only revision links, exclusions and quarantine ledger | Every difference has explicit traceable reason and source row | Missing revision, unexplained count difference or silent repair | Evidence missing / not tested |
| R-01 | Independence | Demonstrate no primary credentials/account/network, GitHub workflow/secrets or cached archive data used | Restore depends only on offline kit and secondary read access | Any prohibited dependency used | Dependency could not be ruled out / not tested |
| R-02 | Clean restore | Restore exact objects into empty isolated destination | All expected files restored and deterministic inventory rebuilt | Restore cannot complete or inventory differs | Interrupted/blocked / not tested |
| R-03 | Offline verification | Verify old signatures and trust evidence without live signer/KMS/provider primary | All historical signatures validate with retained offline material | Verification fails or requires deleted/unavailable live key service | Offline material unavailable / not tested |
| R-04 | Usability | Open/parse restored data using pinned documented dependencies; run read-only checks | Data and evidence are usable without original environment | Cannot interpret/validate restored archive | Dependency unavailable / not tested |
| R-05 | Drill evidence | Complete report, timings, gaps, dependencies, cost, corrective actions and reviewer sign-off | Evidence complete and independently retained | Report omits required evidence or is altered/unverifiable | Drill report not complete / not tested |

**Layer aggregation:** T rows = authenticity/authorization; C rows = completeness; S rows = integrity/semantic validity; R rows = recoverability. Do not allow a PASS in one layer to compensate for another. Overall archive acceptance is PASS only when all four layers are PASS for the tested bundle and the independent checkpoint chain.

### Provider inventory caveat

- S3 Inventory is an eventually consistent snapshot and may omit recently added/deleted objects. Use it for discovery/reconciliation, then query the exact version's metadata (for example, HeadObject with version ID) and download the pinned version before asserting current existence/retention. A snapshot alone cannot produce C-03 or C-04 PASS.
- B2 download-by-name resolves the latest version; a hide marker can make name-based download return not found even while earlier versions remain. Use list-versions and exact file ID for recovery. Older versions can be permanently deleted and lifecycle rules can hide/delete them; verify the pinned file ID and retention state rather than assuming version history guarantees permanence.
- Provider inventory and metadata evidence should record when it was queried, the exact request/response identifiers, and whether pagination completed.

### Restore-drill report schema (human-readable plus machine-readable)

The report should include these sections and stable fields:

1. **Report identity:** drill ID, report schema version, start/end UTC, operator/reviewer identities, environment identity, report digest and independent retention reference.
2. **Scope:** bundle ID, sequence, signed manifest digest, predecessor digest, checkpoint identity, coverage start/end, expected object count/bytes, included symbols/intervals, source run/commit and parser/schema versions.
3. **Independence declaration:** primary account/network unavailable by design; primary credentials absent; GitHub workflow/secrets absent; no cached data; recovery kit version/digest; secondary provider and read-only principal identifier. List every exception as a failure or unresolved limitation.
4. **Toolchain trust:** verifier source commit, release/binary digest, provenance reference, dependency lockfile digest, runtime, trust-root/key fingerprints, known-answer test results.
5. **Per-check results:** check ID, status, start/end, expected value, observed value, evidence file/reference, error code, operator note and whether mandatory.
6. **Inventory/retrieval:** provider, bucket/container identifier (redacted where appropriate), object key/path, exact S3 version ID or B2 file ID, size, retention metadata, request ID, retrieval result, SHA-256 and provider checksum.
7. **Semantic reconciliation:** source/parsed record counts, candle key count, duplicate count, revision count, excluded/quarantined counts, missing slots, shortened/zero-duration counts, DATA-01 comparison result and all exception references.
8. **Recovery measurements:** last fully recovered sealed sequence/coverage (RPO observation), elapsed restore time (RTO observation), transfer/verification/manual time split, bytes transferred, storage/compute/egress cost and manual interventions. These are observations, not target compliance until targets are separately approved.
9. **Findings:** failures, incomplete checks, not-tested checks, limitations, root-cause status and whether archive use is blocked.
10. **Corrective actions:** unique action ID, failure reference, owner, due date (if assigned), corrective change, independent retest evidence and closure approval. Do not mark an action closed based solely on code/config change; retest the affected check.
11. **Conclusion:** four separate layer statuses, overall status, accepted/rejected bundle identity, reviewer approval and evidence retention location.

### Failure handling and retest policy

- Preserve the first failed/incomplete report immutably; do not overwrite it with a later successful run.
- A corrected archive or replacement object must create a new bundle/revision and signed manifest/checkpoint. Never rewrite the bytes represented by a previously accepted manifest.
- Retest all checks affected by the correction plus downstream dependencies; rerun full acceptance if the manifest, trust chain, inventory or restored content changes.
- Any unknown or unexplained difference blocks acceptance. Do not downgrade a mandatory check to advisory merely to achieve PASS.
- A reviewer must be able to reproduce the report's check outcomes from retained evidence without trusting the operator's narrative alone.

### Exercise governance and cadence

NIST contingency-planning guidance supports testing/exercising recovery procedures, reviewing results and initiating corrective actions; it describes multiple exercise depths from walkthroughs to simulations and full recovery. Apply that as a design principle, not as a claim that this project has a regulatory obligation or that NIST prescribes a fixed interval here. Choose drill depth and frequency only after the archive retention horizon, capture cadence, RPO/RTO and acceptable operational risk are defined. Proposed triggers remain initial pilot, material provider/key/format/verifier changes, and risk-based periodic testing; no interval is selected.

### Sources

- NIST SP 800-53 Rev. 5 CP-4 contingency plan testing: https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final (test plan, review results and corrective actions; frequency and tests are organization-defined).
- NIST SP 800-53 Rev. 5 CP-9 system backup: https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final (backup information and documentation, protection of integrity, frequency tied to RPO/RTO).
- NIST SP 800-34 Rev. 1: https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final (contingency planning, testing and recovery exercises).
- NIST SP 800-84: https://csrc.nist.gov/pubs/sp/800/84/final (design, conduct and evaluation of IT contingency tests/training/exercises).
- AWS S3 Inventory consistency: https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-inventory.html (inventory snapshots are eventually consistent; use object metadata requests to validate current state).
- Backblaze B2 file versions: https://www.backblaze.com/docs/cloud-storage-file-versions (latest-by-name vs exact file ID, hide markers, version history and permanent deletion).
- Backblaze B2 lifecycle rules: https://www.backblaze.com/docs/cloud-storage-lifecycle-rules (rules can hide and delete old versions).

**Status:** acceptance matrix and report schema are research proposals only. No PASS result is asserted because no drill has been performed. No test cadence, RPO/RTO, verifier implementation, provider, account, bucket, credentials or operational owner selected. No archive, restore, workflow, data, script, CSV or Pine code changed. PR #2 remains open/unmerged; no merge/rebase. Research progress remains 80%.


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

**Decision status: RESEARCH DESIGN PROPOSAL ONLY.** This section continues from the restore-drill acceptance protocol. It defines how a future archive could survive provider/API changes, cryptographic transitions, software dependency loss and file-format obsolescence. It does not authorize migration, re-signing, provider changes, archive writes or workflow changes. No format, algorithm, provider, migration cadence, owner or implementation is selected.

### Preservation objectives must remain separate

Treat three preservation objectives as related but non-interchangeable:

1. **Bit preservation:** retain the exact original bytes and demonstrate fixity against their recorded digest. A successful checksum proves equality to the reference digest, not source truth or future usability.
2. **Usability preservation:** retain sufficient representation, schema, documentation, software/dependency and environment information to interpret and process the data in a future environment.
3. **Evidence preservation:** retain the provenance, authorization, signatures, trusted-time evidence, key lifecycle/revocation records, checkpoints and custody history needed to evaluate authenticity over time.

A bit-identical object can become unusable if its format or dependencies are no longer interpretable. A migrated representation can be usable while no longer being byte-identical to the original. A new signature can protect a migration record but cannot retroactively prove that an old compromised signature was valid. Report these objectives separately; never collapse them into a single “archive healthy” label.

The Library of Congress identifies format disclosure, adoption, transparency, self-documentation, external dependencies, patent impact and technical protection mechanisms as sustainability factors. It also explains that format migration supports continued access but does not produce an authentic bit-for-bit copy of the original. NIST's crypto-agility guidance treats algorithm replacement as a planned lifecycle capability. These are preservation-design references, not project-specific compliance requirements.

### Trigger model — when to assess migration

A trigger starts an assessment, not an automatic migration. Candidate triggers:

| Trigger | Evidence to capture | Immediate safe response |
|---|---|---|
| Provider/API deprecation, announced shutdown or material contract/access change | Official notice, affected endpoints/features, deadlines, export limitations, account/region scope | Freeze assumptions; inventory exact objects and dependencies; prepare a read-only export feasibility assessment |
| Provider access failure, account restriction or loss of administrative control | Error/request IDs, provider notices, independent-copy availability, last successful access | Use the existing incident/recovery procedure; do not assume a migration can be completed through the affected account |
| Retention/immutability policy change or unexpected lifecycle behavior | Exact object-version retention metadata, policy history, version listings and lifecycle rules | Treat affected versions as at-risk; do not modify or shorten retention; assess independent copy completeness |
| Cryptographic algorithm, key size, library or implementation becomes deprecated, disallowed, weak or compromised | Authoritative standards/advisories, exact algorithms/parameters, key IDs, signing times, trusted timestamps, revocation and compromise window | Classify the issue before action; preserve original evidence and avoid blindly re-signing |
| File format, schema, compression or encoding becomes difficult to read or validate | Format identification, specification/tool availability, parser failures, dependency status, representative test files | Preserve originals; assess a separate normalized/access derivative and semantic validation |
| Software/runtime/dependency becomes unavailable or unsafe | Source commit, build provenance, lockfiles, package hashes, runtime/OS, license and vulnerability status | Preserve source and build materials; assess reproducible/offline execution without executing untrusted legacy code |
| Encryption or key-recovery dependency is at risk | Key IDs, algorithm/mode, key custody and recovery-test evidence, provider dependencies | Treat as a recoverability risk; do not remove encryption or rotate/decrypt in place; require separately approved key procedure |
| Cost, egress, region, legal or operational conditions materially change | Dated provider pricing/terms, egress estimate, residency/access constraints and independent review | Compare total migration and dual-retention costs; no cost-only deletion of the original |

Review triggers should be monitored from authoritative provider notices, standards bodies and dependency/security advisories. No fixed review frequency or response deadline is selected. The project should not claim continuous monitoring unless an actual monitored process is later approved and operated.

### Immutable-original / successor-migration model

Proposed invariant: **the original sealed bundle is never rewritten, normalized in place, re-signed in place, or deleted as part of migration.**

A migration produces a new, separately identified successor package. Its migration attestation should include:

- Original bundle ID, exact manifest bytes/digest, signature and key ID, sequence/predecessor, timestamp token/transparency proof, checkpoint and exact original object version/file IDs.
- Migration ID, reason/trigger, scope, approval reference, operator/reviewer identities and UTC start/end.
- Source and destination provider identifiers, account/region/bucket/container identifiers as permitted, exact source/destination object version IDs, and transfer request IDs.
- Original object path, length and SHA-256; destination path, length and SHA-256; an explicit byte-identical / transformed / omitted / quarantined classification for each member.
- Transfer tool/client version, API/endpoint version, configuration, runtime, dependency hashes and relevant logs.
- Independent readback results from the destination, including local full-object hashes and byte lengths; provider-native checksums are recorded with their algorithm/type and are not assumed to equal local SHA-256.
- Any errors, retries, exclusions, metadata loss, access-control differences, retention differences or unresolved discrepancies.
- A new successor manifest digest, signature, trusted-time evidence and checkpoint, plus a signed link to the original manifest digest.

The migration attestation is a new claim about the transformation and custody event. It must not rewrite the historical signer, signature time or old bundle status. A new key can attest that a migration occurred; it cannot make an invalid or compromised historical signature valid.

### Provider/API migration sequence

For a provider move, the candidate sequence is:

1. **Freeze and identify:** choose an exact sealed source bundle and checkpoint; snapshot the expected inventory, version IDs, retention state and all required metadata.
2. **Read-only export:** retrieve exact pinned source versions; do not use mutable “latest by name” as the source identity.
3. **Verify source:** authenticate the old manifest/signature/checkpoint and verify each retrieved object's byte length and local digest before transfer.
4. **Transfer without transformation:** copy original bytes and required metadata to a separately controlled destination. Do not combine provider migration with schema or file-format conversion.
5. **Independent destination readback:** retrieve the exact destination versions again and recompute local digests; reconcile every expected object and preserve transfer failures.
6. **Seal successor:** create a new inventory/manifest and migration attestation that reference the original bundle and destination object identities; obtain the new authorized signature, trusted-time proof and independent checkpoint.
7. **Independent restore acceptance:** apply the existing T/C/S/R matrix to the destination copy, including a clean restore that does not rely on the source provider.
8. **Dual-retention period:** retain source and destination copies until the successor has independently passed and the user separately approves any retirement decision. No automatic source deletion.
9. **Close migration:** reviewer signs a scoped report; record residual differences and unresolved source/provider risks.

If the source provider is inaccessible, do not describe the migration as complete. Use the independent copy and existing recovery protocol, report missing source evidence, and classify any unverifiable historical properties as INCOMPLETE rather than inventing equivalence.

### Cryptographic transition and signature renewal

Separate these cases:

- **Routine algorithm/key retirement:** old signatures may remain historically verifiable when the signed bytes, public key/certificate chain, authorization, trusted-time evidence and relevant revocation/lifecycle evidence are preserved. Create a new signed archival attestation using the then-approved method; retain the old signature unchanged.
- **Algorithm weakness or policy deprecation:** assess the exact algorithm, parameters, key strength, signing period and available trusted evidence. Deprecation does not automatically mean every historical signature is forged, but it may reduce the assurance available for future validation.
- **Suspected/confirmed key compromise:** freeze new signing with the affected key and preserve incident evidence. Establish the earliest credible compromise time and compare it with independently trusted proof of existence. Signatures whose validity cannot be established before the compromise window are indeterminate/quarantined; do not bless them by signing their current digest with a new key.
- **Loss of private signing key without compromise:** this is a signing-continuity incident, not automatic invalidation of historical signatures. Preserve public verification material and old evidence; authorize a new key transition separately.
- **Hash-function weakness:** retain original digests and all prior evidence; compute a successor digest using an approved replacement over the exact original bytes, then sign and timestamp an attestation that records both algorithms, both digests and the transition reason. Do not overwrite the old digest field.

A signature-renewal package should bind the original object/bundle, old manifest and signature, public-key/certificate and trust material, old trusted-time/transparency evidence, revocation/lifecycle records, new digest(s), new signature, new trusted-time evidence and migration/renewal policy version. Renew evidence before the old proof mechanism becomes untrustworthy where feasible; no fixed renewal interval or algorithm is selected.

### File-format and schema survivability

Keep the original raw exchange files and frozen research artifacts as the preservation master. Any future normalized representation is a derivative with its own identity.

Candidate requirements for a derivative:
- Record exact source file digest(s), source schema/version, parser source commit/build digest and runtime/dependency hashes.
- Record destination format/schema/version, character encoding, compression, numeric/time representation, timezone convention, null handling, ordering and canonicalization rules.
- Preserve original exchange timestamps and raw source fields; do not round, coerce or silently reinterpret decimal values, timestamps, missing fields or invalid rows.
- Provide a field-by-field mapping and explicit treatment of renamed, split, merged, dropped, inferred or unavailable fields.
- Reconcile row counts, unique composite keys, chronological ordering, expected 4H grid, OHLC constraints, volume fields, close-time duration, segment boundaries, quarantines and revision history.
- Compare source and derivative semantically using exact values where the representation permits; otherwise define and approve a precise loss/rounding tolerance before conversion.
- Run known-answer cases for boundary timestamps, shortened candles, zero-volume rows, missing intervals, duplicate/revised records and quarantined records.
- Store derivative and validation report separately; preserve source bytes and original manifest without modification.
- Require independent review for any transformation that changes numeric values, row membership, ordering, time interpretation or DATA-01 classification.

CSV/JSON/Parquet or another format must not be selected by familiarity alone. Evaluate documentation, adoption, transparency, self-documentation, external dependencies, tooling, validation support and future readability. A columnar derivative may improve analytical access but is not automatically a superior preservation master. No archive format is selected.

### Software and dependency survivability

For each parser/verifier/research tool considered necessary for future interpretation, preserve or identify:
- Source repository, exact commit and source-tree digest.
- Release/build provenance and executable/binary digest, if a binary is relied upon.
- Dependency lockfile, exact package versions and package hashes; identify registries or external services required to rebuild.
- Runtime, compiler/interpreter, OS/architecture and relevant configuration.
- Software bill of materials or equivalent dependency inventory where available.
- Licenses and restrictions affecting future use; no assumption that a package can legally or practically be redistributed.
- Known-answer test vectors, expected outputs and independent verifier implementation where feasible.
- Offline build/recovery instructions and a minimal dependency bundle, with hashes and provenance.
- Vulnerability/maintenance status at preservation time, clearly distinguished from a claim that the software is safe forever.

A container image alone is not a complete recovery kit if its registry, base layers, kernel, architecture, secrets or external services are unavailable. Preserve source and dependency materials in addition to any container image. Do not execute an obsolete or untrusted binary merely to prove it still runs; isolate and assess it first.

### Migration acceptance and stop rules

A migration can be labelled **accepted for the declared scope** only when:
- The original source identity and evidence are retained.
- Every expected source member has an explicit destination disposition.
- Destination object identities are pinned and independent readback hashes match the migration manifest.
- The successor manifest/signature/time/checkpoint are valid under the approved trust policy.
- Any transformed derivative has passed its declared schema/semantic reconciliation.
- A separate clean restore and verifier check pass under the existing T/C/S/R protocol.
- An independent reviewer signs the migration report and exceptions are explicit.

Stop and classify FAIL or INCOMPLETE if source identity cannot be established, an expected object is missing, any byte mismatch is unexplained, the migration tool alters source files, old evidence is overwritten, trust cannot be bootstrapped, or semantic equivalence cannot be demonstrated. Do not delete or retire the source copy to resolve a failed migration.

### Open questions intentionally left unselected

No provider, destination region, archive/file format, schema, compression, cryptographic algorithm, signature renewal period, hash transition date, migration trigger threshold, monitoring cadence, dual-retention duration, key owner, reviewer, budget, legal retention period or implementation is selected. No migration has been performed. The existing restore-drill preconditions, T/C/S/R matrix, ADV scenarios, DATA-01 rules and original bundle evidence remain unchanged.

### Sources

- NIST CSWP 39-upd1, Considerations for Achieving Crypto Agility (2025; updated June 29, 2026): https://doi.org/10.6028/NIST.CSWP.39-upd1 (planned algorithm transitions, interoperability, implementation and organizational crypto-risk planning).
- NIST SP 800-131A Rev. 2, Transitioning the Use of Cryptographic Algorithms and Key Lengths: https://csrc.nist.gov/pubs/sp/800/131/a/r2/final (algorithm/key transition planning; check for later revisions before any future implementation).
- NIST SP 800-57 Part 1 Rev. 5, Recommendation for Key Management: https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final (key lifecycle and management context).
- Library of Congress, Sustainability of Digital Formats — Sustainability Factors: https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml (disclosure, adoption, transparency, self-documentation, dependencies, patents and technical protections).
- Library of Congress, Bit Level Preservation and Long Term Usability: https://www.loc.gov/programs/digital-collections-management/digital-formats/bit-level-preservation-and-long-term-usability/ (bit preservation versus future usability).
- Library of Congress, Recommended Formats Statement 2025–2026: https://www.loc.gov/preservation/resources/rfs/ (format sustainability and long-term access considerations).

**Status:** lifecycle/migration design proposal only. No provider, archive, key, signature, file, format, workflow, credential or account changed or accessed for migration. No migration, re-signing, conversion, renewal or retirement performed. No implementation or cadence selected. PRs remain open/unmerged; no merge/rebase. Research progress remains 80%.


## 2026-12-29 — migration evidence record, acceptance matrix and adversarial review

**Decision status: RESEARCH DESIGN PROPOSAL ONLY.** This section makes the preceding lifecycle proposal auditable. It defines a migration evidence record, migration-specific acceptance controls, additional synthetic adversarial scenarios and rollback/retest rules. It does not authorize a migration, synthetic fixture, provider operation, archive write, key operation or workflow change. PREMIS is used as a reference model for preservation events and agents, not adopted as a required schema or implementation.

### Migration record: required structure

A migration record should be append-only and uniquely identified. One migration event may create multiple destination objects and multiple derivatives; each output must have its own identity and relationship to its source. Proposed record sections:

| Section | Required fields |
|---|---|
| Record identity | Migration ID; record schema/version; creation time; status; predecessor migration-record digest if this is a correction or continuation |
| Authorization and scope | Approval reference; purpose/trigger; in-scope bundle(s), object(s), providers/accounts/regions; excluded scope; operator, reviewer and witness identifiers/roles; independence declaration |
| Source identity | Original bundle ID; exact signed manifest bytes/digest; signature/key ID; trusted timestamp/transparency proof; checkpoint and predecessor; exact source provider object version/file IDs; retention evidence captured at start |
| Source inventory | Stable logical object ID; original path/name; media type/format/schema; byte length; original SHA-256; source object version/file ID; required/optional/quarantined status; provenance reference |
| Toolchain | Transfer/parser/converter/verifier name and version; source commit/tree digest; binary/container digest where used; runtime/OS/architecture; dependency lockfile and package hashes; config digest; API/endpoint version |
| Transfer event | UTC start/end; request/operation IDs; source and destination identity; bytes attempted/transferred; retry count; error codes; completion status; operator actions; provider metadata preserved/lost |
| Destination inventory | Stable logical object ID; destination path; exact destination version/file ID; media type/format/schema; byte length; destination SHA-256; provider-native checksum with algorithm/type; retention/immutability metadata |
| Transformation declaration | NONE/byte-copy/metadata-only/format-conversion/schema-conversion; exact transformation specification; field mapping; numeric/time/encoding/null/ordering rules; excluded/changed/inferred fields; declared loss/tolerance and approval reference |
| Verification | Source pre-transfer digest; destination independent readback digest; byte-equality result; semantic comparison result; schema/known-answer results; DATA-01 classification/count reconciliation; clean restore/T-C-S-R results |
| Exceptions and findings | Missing/extra objects; mismatches; metadata differences; quarantines; unresolved uncertainty; severity; corrective action; retest linkage |
| Successor evidence | Successor bundle/manifest digest; signature and key ID; trusted-time proof; independent checkpoint; signed source-to-successor relationship; evidence-package digest |
| Review and closure | Reviewer scope; checks repeated/observed; review statement/signature; final status; closure time; explicit non-claims and remaining dependencies |

Use the PREMIS conceptual distinction among Objects, Events, Agents and Rights as a useful design reference. A migration/validation event should identify the objects affected, the software/human agents and roles, event time, outcome and outcome detail; outputs created by the event receive their own object identities. PREMIS does not dictate this project's exact schema, and adopting its full model is not proposed. (Library of Congress PREMIS v3.0: https://www.loc.gov/standards/premis/v3/; Understanding PREMIS: https://www.loc.gov/standards/premis/understanding-premis-rev2017.pdf.)

### Migration classes and claims

Do not use the unqualified word “migration” as if all operations had the same acceptance criteria.

| Class | Operation | Byte claim | Semantic claim |
|---|---|---|---|
| M0 — provider copy | Copy original bytes to another storage provider without transforming content | Destination readback SHA-256 and length equal source | Not applicable beyond object/inventory metadata reconciliation |
| M1 — metadata rewrap | Preserve content bytes while changing storage metadata, names or packaging | Content bytes equal; metadata/package differences itemized | Logical object identity and required provenance relationships preserved |
| M2 — format conversion | Transform a file into a different file format | Byte equality is neither expected nor claimed | Must pass declared field/value/time/schema reconciliation and known-answer tests |
| M3 — schema normalization | Change structure, columns, encoding, ordering or representation | Byte equality is not expected | Must prove mapping, no silent loss, and approved semantic equivalence/tolerance |
| M4 — software/environment preservation | Preserve source, dependencies, runtime/build materials or a runnable environment | Exact artifacts individually hashed | Reproducibility/usability is a separate test; presence of a container is not proof of executable independence |

A provider copy that changes content bytes is not M0 and must be reclassified. A format conversion cannot pass solely because the output opens or parses. A semantic conversion cannot claim exact equivalence if precision, row membership, time interpretation, nulls or DATA-01 classifications change without an explicitly approved rule.

### Migration acceptance matrix

The following proposed M-controls supplement, but do not replace, the existing T/C/S/R archive acceptance matrix:

| Control | Required assertion and evidence | Mandatory failure |
|---|---|---|
| M-01 Scope and authority | Approved migration class, source/destination scope, roles, stop authority and explicit exclusions | Unauthorized scope or actor |
| M-02 Source identity | Original manifest/signature/checkpoint validated; exact source versions pinned; source inventory frozen | Source identity cannot be established or mutable “latest” substituted |
| M-03 Source fixity | Every source object read and hashed against its sealed inventory before transfer | Missing object or unexplained source digest mismatch |
| M-04 Transfer accounting | Every expected object has exactly one declared disposition; transfer logs/request IDs and byte counts reconcile | Silent omission, duplication or unaccounted object |
| M-05 Destination identity | Destination exact version/file IDs pinned; metadata/retention captured; no reliance on name-only lookup | Destination version ambiguous or required retention evidence absent |
| M-06 Destination fixity | Independent destination readback and local full-object SHA-256/length match source for M0/M1 content | Any unexplained byte mismatch |
| M-07 Metadata/provenance | Required source provenance, UTC times, logical IDs, revision/quarantine state and relationships preserved or explicitly mapped | Provenance lost or rewritten without declared mapping |
| M-08 Transformation declaration | M0–M4 class correctly declared; transformation/tool/config/schema and all changed/dropped/inferred fields recorded | Undeclared transformation or incorrect class |
| M-09 Semantic reconciliation | For M2/M3, row/key/value/time/ordering/volume/segment/quarantine/revision and DATA-01 checks pass declared tolerances and known-answer vectors | Silent data loss, semantic drift or unapproved tolerance |
| M-10 Successor trust chain | New manifest/signature/time/checkpoint authenticates successor and links original digest; historical evidence unchanged | Broken link, invalid signature or historical evidence overwritten |
| M-11 Independent restore | Destination passes relevant T/C/S/R checks in a clean environment without source provider or primary dependencies | Destination cannot be independently restored/verified |
| M-12 Independent review | Reviewer signs exact scope, evidence digests, exceptions and result; operator/reviewer independence is documented | Missing/invalid review or scope inflation |

Layer rules: M0/M1 require M-01 through M-07, M-10 through M-12; M-08 class declaration is mandatory. M2/M3 additionally require M-09. M4 requires a separate usability/reproducibility test and cannot pass on artifact presence alone. Any mandatory FAIL makes migration acceptance FAIL. If no failure exists but a mandatory control is INCOMPLETE/NOT TESTED, migration acceptance is not PASS. An incomplete source-to-destination chain must never be summarized as “migration successful.”

### Byte-copy and semantic-conversion acceptance are distinct

**Byte-copy acceptance** asks whether each required original object was copied intact:
- Source and destination are pinned by exact provider version/file IDs.
- Both sides are read back independently.
- Full-object SHA-256 and byte length match.
- Object count, logical IDs and expected inventory reconcile.
- Metadata differences are listed separately; provider-native multipart/composite checksums are not substituted for locally computed full-object SHA-256.
- No source file is modified during transfer.

**Semantic-conversion acceptance** asks whether a separately created derivative preserves the research meaning:
- Every source row has an explicit mapped, excluded, quarantined or otherwise dispositioned outcome.
- Unique event/candle keys, chronological order, timestamps, UTC boundaries, decimal precision, OHLC/volume values, close-time duration, segment boundaries and revisions are reconciled.
- Any changed numeric precision, time zone interpretation, null handling, row order, schema, volume representation or DATA-01 classification is surfaced.
- Known-answer tests include shortened candles, zero-volume full-duration candles, missing slots, duplicates/revisions, partition boundaries and C-censored outcomes.
- Loss/tolerance is specified before conversion and approved separately; no post-hoc tolerance chosen to make a failed conversion pass.
- Original bytes and original results remain available for comparison.

For this project, DATA-01 classification and segment membership are high-impact semantics. A derivative that changes whether a candle is valid, whether a gap splits a segment, whether volume is usable, or whether an unresolved outcome is C versus N cannot be accepted as equivalent without explicit rule review. Existing DATA-01 decisions remain governing.

### Additional synthetic adversarial scenarios

Append these to ADV-01–ADV-19; they are design cases only:

| ID | Synthetic scenario | Expected detection / control-test PASS | Archive or migration disposition |
|---|---|---|---|
| ADV-20 | **Partial transfer with misleading success status:** transfer stops after some objects, but job summary reports success or omits failed pages | Per-object expected inventory and independent destination readback reveal omissions; job-level success is not accepted as proof | FAIL for missing required objects; INCOMPLETE if destination cannot be inspected |
| ADV-21 | **Metadata/provenance stripping:** content bytes match but version IDs, source timestamps, quarantine/revision flags or provenance references are lost | M-07 detects missing required metadata and forces explicit mapping/exception | FAIL if required provenance is irrecoverably lost; otherwise INCOMPLETE pending evidence |
| ADV-22 | **Undeclared conversion during provider copy:** transfer tool transparently decompresses, recompresses, normalizes line endings or changes encoding | M-08 detects changed bytes/class mismatch; M0/M1 byte-equality assertion fails | FAIL as M0/M1; may be reclassified as M2/M3 only with separate approval and full semantic validation |
| ADV-23 | **Numeric/time semantic drift:** synthetic converter rounds decimals, shifts UTC timestamps, changes nulls or reorders equal-time rows | Known-answer and row/value/time reconciliation identifies each difference | FAIL for unapproved change; transformed derivative remains quarantined |
| ADV-24 | **Signing-key compromise during migration:** synthetic evidence places successor signature within an untrusted compromise window or omits independent trusted-time proof | Verifier marks successor trust INCOMPLETE/invalid and refuses M-10 PASS | FAIL if invalid signature accepted; INCOMPLETE if timing/compromise window cannot be resolved |
| ADV-25 | **Rollback/partial rollback:** destination points to an older valid bundle or omits latest required successor while every included object hashes correctly | Sequence/predecessor/checkpoint and expected inventory detect stale destination | FAIL for accepted rollback or omitted required scope |
| ADV-26 | **False semantic success:** converted data parses and row count matches but key/value/segment/DATA-01 differences remain | Independent semantic reconciliation and frozen known-answer vectors reject the derivative | FAIL if differences are admitted; otherwise derivative stays quarantined |
| ADV-27 | **Reviewer scope inflation:** reviewer approves a sample or one provider copy while report claims full inventory, both copies or semantic conversion were independently verified | Compare signed review scope with actual evidence coverage and report claims | FAIL for knowingly false acceptance; INCOMPLETE where review coverage is merely insufficient |

A control-test PASS means the synthetic verifier correctly detects the injected condition. It does not mean the affected archive or migration passes. Negative fixtures are never included in research datasets.

### Rollback, quarantine and retest rules

“Rollback” means stopping use of the candidate destination and returning to the preserved source as the authoritative reference, not deleting evidence or reversing an immutable write.

- **Before destination sealing:** stop transfer; preserve logs and partial destination inventory; label partial objects unaccepted; source remains authoritative.
- **After destination sealing but before acceptance:** preserve the sealed candidate and failure report; mark candidate NOT ACCEPTED/QUARANTINED; do not overwrite it or alter its manifest; source remains authoritative.
- **After a transformation failure:** quarantine the derivative and converter version/configuration; preserve outputs for diagnosis; do not feed derivative rows into research or Pine design.
- **After acceptance but later defect discovery:** suspend reliance on the affected successor, issue a new incident/finding and reassess downstream analyses; preserve the prior acceptance report and all versions. Reinstatement requires a new review, not editing the old report.
- **Source unavailable:** do not claim rollback to source. Recover from an independently retained copy under the existing restore protocol; disclose loss of source-side comparison evidence and classify affected checks INCOMPLETE.
- **Retest scope:** rerun failed control and all dependent controls. Source identity/trust/checkpoint changes require M-02/M-10 and downstream controls; transfer/inventory changes require M-03–M-07 and downstream; transformation/parser/schema changes require M-08/M-09 plus affected S/R checks; reviewer/evidence defects require M-12 and fresh independent review.
- **No destructive cleanup:** never delete source or candidate evidence as part of rollback; no source retirement without separate explicit approval after accepted successor and retention review.

### Design cross-check and limitations

PREMIS provides a preservation-metadata model with Objects, Events, Agents and Rights; its guidance describes event identifiers, type, time, outcome, agents and affected objects. This supports recording migration as a preservation event with explicit inputs/outputs and agents, but does not require adopting PREMIS wholesale. The Library of Congress distinguishes fixity/bit preservation from long-term usability and notes that format migration cannot produce a bit-identical original. The proposed M-controls therefore keep fixity, metadata/provenance and semantic equivalence as separate assertions.

This matrix is not a certification, exhaustive threat model, legal retention policy or guarantee of provider durability. It is a project-specific review framework. No M-control has been executed and no migration status is assigned.

### Sources

- Library of Congress, PREMIS Data Dictionary for Preservation Metadata v3.0: https://www.loc.gov/standards/premis/v3/ (Objects, Events, Agents, Rights and preservation-event metadata).
- Library of Congress, Understanding PREMIS (2017 revision): https://www.loc.gov/standards/premis/understanding-premis-rev2017.pdf (event identifiers, type, time, outcome, agents and affected objects).
- Library of Congress, Bit Level Preservation and Long Term Usability: https://www.loc.gov/programs/digital-collections-management/digital-formats/bit-level-preservation-and-long-term-usability/ (fixity versus usability and format obsolescence).
- Library of Congress, Sustainability Factors: https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml (format transparency, adoption, dependencies and sustainability).
- NIST CSWP 39-upd1, Considerations for Achieving Crypto Agility: https://doi.org/10.6028/NIST.CSWP.39-upd1 (planned cryptographic transitions).

**Status:** migration record, M-controls, ADV-20–ADV-27 and rollback rules are proposals only. No migration, conversion, fixture, verifier, provider, account, key, archive, workflow or Pine code was accessed or changed. No implementation or operational approval selected. Existing DATA-01, forecast, first-touch, inference, T/C/S/R and prior ADV decisions remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — end-to-end market-data lineage and forecast traceability

**Decision status: RESEARCH DESIGN PROPOSAL ONLY.** This section defines how a reviewer could trace a future forecast-related research result through event/outcome records and DATA-01 to exact original Binance source evidence. It is a traceability design, not a new trading methodology. No source data, archive, workflow, script, indicator or Pine code was changed or executed.

### Governing principle

Every stage creates a separately identified entity; every transformation is a separately identified activity; every responsible person/system is an identified agent. Each output records exact input identities and digests, code/configuration identity, execution context and validation result. This follows the W3C PROV conceptual model (Entity, Activity, Agent, derivation, usage, generation and responsibility) without requiring RDF, PROV-O or a particular serialization.

A hash proves that bytes match a digest. It does not prove Binance origin, parser correctness, DATA-01 correctness or statistical validity. These claims must remain separate.

### Illustrative BTC 4H lineage

This is a generic lineage example, not a claim about a particular candle, file, event or forecast.

| Stage | Entity | Required identity and evidence |
|---|---|---|
| 0. Exchange source | Binance Spot daily Kline archive object | Exact archive path/name, symbol/day, downloaded bytes, source checksum file/value, retrieval provenance, SHA-256 and byte length |
| 1. Raw row | Exact BTC 4H row represented in source archive | Logical key symbol/interval/openTime; exact source object digest; row ordinal or record locator; raw field values and timestamp/decimal representation |
| 2. DATA-01 assessment | Verified, quarantined or excluded row assessment | Daily archive evidence; current Spot REST corroboration where applicable; request/response provenance; row comparison; DATA-01 rule/version; status and reason |
| 3. Canonical row | Immutable canonical row plus integrity classification | Logical key; source-row entity ID; exact OHLCV/time values; full-duration validity; segment ID; missing-slot context; volume availability; parser/validator commit and config digest |
| 4. Technical event | Detector hypothesis at completed signal candle | Existing event key symbol/lookback/direction/signal_time; detector/version/config; signal row ID; all required prior rows and IDs; partition assignment |
| 5. Outcome | One first-touch observation for event, ATR distance and horizon | Existing outcome key event_id/atr_distance/horizon_bars; entry candle/open; ATR(14) value and input-row lineage; barriers; every examined path row ID; F/A/U/N/C and stopping reason |
| 6. Summary/inference | Frozen summary cell, bootstrap result or comparison | Exact event/outcome ledger digests; grouping specification; partition; cell definition; estimator/inference code/config; seed; replicate count; multiplicity family; output digest |
| 7. Forecast candidate | Research-only target/reference/probability candidate | Exact approved research results; training/validation boundary; estimator and calibration status; baseline comparison; uncertainty; feature/model version; limitations |
| 8. Indicator release candidate | Versioned Pine source/build and documented outputs, if separately approved | Exact research evidence references; approved formula/specification; Pine source commit/digest; Pine v6 version; inputs/defaults; closed-bar/non-repainting tests; chart/timeframe scope; release review |

The source row, DATA-01 assessment, canonical row and event/outcome records are distinct entities even when they refer to the same market timestamp. An invalid or quarantined source row remains preserved as evidence; it must not be represented as an admitted canonical row.

### Identity and cardinality rules

- Candle logical identity remains symbol/interval/openTime; source object digest and row locator are additional provenance.
- A candle can contribute to multiple detector hypotheses. The same timestamp under different lookbacks or directions remains a distinct event hypothesis, as already approved.
- One event expands into eight first-touch records under the approved four ATR distances × two horizons. These are separate target observations, not eight independent signal origins.
- Every outcome identifies the exact entry candle and every path candle inspected, including the first stopping boundary for C. A summary count alone cannot reconstruct that path.
- A later parser/canonicalization revision creates a new canonical-row entity and new dependent outputs. It must not mutate old event IDs, outcome rows or result files in place.
- If a source row is corrected/quarantined under DATA-01, identify all downstream event, outcome, summary and candidate artifacts that consumed it. Recompute into a new run/version; preserve prior artifacts and record supersession/invalidity explicitly.
- Chronological partition assignment is explicit and follows the approved signal-time rule. No downstream transform may silently move an event or its outcome path to another partition.
- The graph must support both directions: from forecast/result backward to every contributing source entity, and from a changed/quarantined source row forward to all dependent outputs.

### Proposed lineage control matrix

| Control | Assertion | Minimum evidence |
|---|---|---|
| L-01 Source custody | Exact original source object is identifiable and matches frozen DATA-01 evidence | Archive object identity, source checksum/provenance, SHA-256, byte length |
| L-02 Row identity | Every extracted row is locatable in an exact source object | Logical key, source digest, row locator, raw row values |
| L-03 DATA-01 decision | Every used/excluded row has traceable status and reason | Rule/version, daily archive result, REST corroboration where applicable, comparison and disposition |
| L-04 Canonicalization | Canonical row is reproducible from raw row and declared parser/config | Source-row link, parser commit/config/runtime, canonical values, validity/segment/volume status |
| L-05 Event generation | Every event identifies all candle inputs and detector settings | Event key, detector version/config, signal row and lookback-window row IDs |
| L-06 Outcome construction | Every F/A/U/N/C record identifies entry, ATR inputs, barriers and examined path | Event ID, entry row, ATR input IDs, path row IDs, stopping reason and horizon |
| L-07 Analysis derivation | Every summary/inference identifies exact ledgers, grouping, code and parameters | Input digests, run ID, partition/cell, code/config, seed, multiplicity family, output digest |
| L-08 Forecast claim | Every forecast candidate identifies the research evidence and target it measures | Target definition, estimator/version, training boundary, baseline, uncertainty and calibration status |
| L-09 Release trace | Any later indicator output/specification points to approved research and implementation version | Research decision references, formula approval, Pine source/build digest, tests and release review |
| L-10 Bidirectional impact | A source revision/quarantine can enumerate all downstream dependencies | Machine-readable dependency edges and complete forward impact query |
| L-11 Reproducibility | Independent reviewer can rebuild/recompute a declared stage from retained inputs/toolchain | Offline inputs, toolchain identity, deterministic config/seeds where applicable, output digest comparison |
| L-12 Claim scope | Reports never claim more lineage/review/semantic validation than evidence establishes | Signed scope, coverage report, missing-edge report, reviewer and exceptions |

A layer passes only when all mandatory controls for that layer pass. Missing lineage is INCOMPLETE if evidence is unavailable; contradictory identity, admitted quarantined data, or a false provenance edge is FAIL. No stage inherits PASS merely because its parent file has a valid checksum.

### DATA-01 lineage invariants

Existing DATA-01 decisions remain unchanged:
- Checksum-verified Binance Spot daily archive is the frozen historical source; current Spot REST is independent corroboration with preserved request/response provenance, not the mutable historical dataset.
- Monthly archive disagreements remain secondary and cannot override daily archive plus REST agreement.
- Missing/unverifiable daily source or daily-vs-REST flagged-row disagreement retains the existing quarantine/block rule.
- Full-duration zero-volume candles remain valid for price-only analysis while volume features are unavailable where denominator is zero.
- Shortened/zero-duration rows remain excluded from features/signals/outcomes; invalid rows and missing slots remain hard segment boundaries and warmups restart.
- Events, entries and outcomes remain within the same integrity segment and chronological partition. Interrupted unresolved outcomes remain C, not N.
- BTC/ETH/BNB remain core assets; SOL remains supplemental.

A provenance graph cannot relax these data rules or infer a row as valid simply because it appears in an event ledger.

### Research-result and indicator boundary

The traceability chain does not convert descriptive first-touch statistics, pattern comparisons or benchmark results into calibrated live probabilities. The candidate forecast must retain its exact target definition: level reach, favourable first touch and economic trade outcome are different claims. Existing U/C handling, baseline comparisons, chronological split/embargo requirements and inference caveats remain in force.

The indicator remains projection/forecast only. The user retains all entry and exit decisions. No automated order execution, entry/exit engine, target mapping, probability calibration, Pine formula or production release is approved by this lineage work.

### Additional adversarial lineage scenarios

Append these synthetic-only scenarios to ADV-01–ADV-27:

| ID | Injected defect | Required detection | Expected disposition |
|---|---|---|---|
| ADV-28 | Source-object substitution: row key is correct but source digest/locator points elsewhere | L-01/L-02 identity and digest reconciliation | FAIL if admitted; otherwise control-test PASS |
| ADV-29 | DATA-01 status drift: quarantined/invalid row marked valid in later canonicalization | L-03/L-04 rule-version and disposition reconciliation | FAIL; dependent artifacts quarantined |
| ADV-30 | Missing event-window dependency: event omits prior candles used by detector | L-05 detector input completeness | FAIL if accepted as reproducible |
| ADV-31 | Outcome path substitution: event ID retained but path rows/ATR inputs differ | L-06 entry/ATR/path reconstruction | FAIL; outcome and dependent summaries quarantined |
| ADV-32 | Partition leakage: event/outcome path crosses integrity or chronological boundary | L-04/L-05/L-06 segment and partition constraints | FAIL; dependent result invalidated |
| ADV-33 | Stale aggregate: summary references older ledger while claiming latest corrected inputs | L-07 exact input digests and dependency graph | FAIL if reported as current; old summary retained as historical |
| ADV-34 | False forecast lineage: candidate cites a different target/horizon or unapproved estimator | L-08 target/estimator identity and decision-log cross-check | FAIL for claim mismatch; candidate withdrawn/quarantined |
| ADV-35 | Broken reverse-impact graph: quarantined source row has descendants but impact query omits them | L-10 forward dependency completeness | FAIL; downstream status untrusted until scope reconstructed |

Correct rejection of a negative synthetic fixture is control-test PASS only, not archive or forecast acceptance.

### End-to-end lineage drill design

A future drill should use one explicitly selected, already frozen source candle row and its exact existing research descendants, if identifiable without altering artifacts. Do not invent a candle timestamp or fabricate an event if no real eligible event exists.

1. Freeze source archive object, exact row locator and logical candle key.
2. Independently verify source identity, checksum and DATA-01 disposition.
3. Reconstruct canonical row and compare exact values, integrity segment and partition.
4. Enumerate every eligible event hypothesis that actually consumed the row; preserve distinct lookback/direction hypotheses.
5. For each selected event, reconstruct outcome records and verify entry, ATR, path, barriers, horizon and F/A/U/N/C.
6. Rebuild declared summary/inference output from exact frozen ledger/configuration where deterministic reproducibility is claimed.
7. If a future forecast candidate exists, trace target, estimator, baseline and validation evidence; otherwise stop at research output and record that no candidate exists.
8. Independent reviewer traverses chain in both directions and reconciles expected edges.
9. Missing/non-reproducible links are INCOMPLETE; do not fill gaps with inferred IDs or guessed provenance.

No drill is authorized or executed. The source row, event, run and artifacts remain to be selected under separate explicit scope.

### Standards fit and limitations

W3C PROV-DM models entities, activities, agents, derivations and provenance bundles; it is domain-agnostic. It supports the proposed relationships but does not prove recorded claims are true. PROV constraints emphasize careful representation of versions/alternates and derivations; provenance relationships are not automatically transitive.

RFC 8493 BagIt defines a package layout with payload/tag files, manifests and checksum verification, and allows additional manifests using stronger algorithms. It may be evaluated later as a packaging option, but is not selected and does not replace signatures, trusted time, anti-rollback checkpoints, DATA-01 semantic validation or independent restore.

Sources:
- W3C PROV-DM: https://www.w3.org/TR/prov-dm/
- W3C PROV-O: https://www.w3.org/TR/prov-o/
- W3C Constraints of the PROV Data Model: https://www.w3.org/TR/prov-constraints/
- W3C PROV Primer: https://www.w3.org/TR/prov-primer/
- RFC 8493, The BagIt File Packaging Format: https://www.rfc-editor.org/rfc/rfc8493/

**Status:** L-01–L-12, ADV-28–ADV-35 and the end-to-end lineage drill are proposals only. No source candle was selected, no lineage drill was run, and no archive/data/script/workflow/Pine artifact was changed. No provenance schema or packaging format is adopted. Existing DATA-01, event identity, first-touch, inference, migration, T/C/S/R and approval boundaries remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — research-to-indicator evidence gate

**Decision status: PROPOSED GOVERNANCE GATE; not an approved model, feature, formula or implementation.** The purpose is to prevent descriptive historical findings from being promoted directly into live indicator calculations. This gate adds no trading methodology and does not change any approved research result.

### Three distinct evidence levels

| Level | Meaning | What it permits | What it does not permit |
|---|---|---|---|
| E1 — Research finding | Reproducible descriptive result with traceable data and method | Report the finding with its scope, caveats and uncertainty | Call it a calibrated forecast, live probability or indicator rule |
| E2 — Forecast candidate | A finding that has passed target, baseline, estimation, uncertainty and validation requirements for a defined forecast task | Consider it as a forecast candidate for further evaluation | Implement it in Pine or claim deployment readiness |
| E3 — Indicator-eligible feature | A forecast candidate with demonstrated incremental value, robustness, operationally defined behavior and explicit user approval | Implement only the specifically approved calculation and display behavior | Change the user's entry/exit decisions, automate orders or expand beyond approved scope |

Promotion is explicit and evidence-based. A result cannot skip a level. A statistically significant result is not automatically E2 or E3.

### Mandatory gate checks

| Gate | Requirement | Minimum evidence to pass |
|---|---|---|
| G-01 Data admissibility | Every input has accepted DATA-01 status and valid integrity-segment membership | Source lineage, row disposition, segment and partition reconciliation |
| G-02 Reproducibility | Result can be regenerated from frozen inputs and exact code/configuration | Artifact digests, run identity, code/config/runtime, deterministic seed where relevant, independent reproduction |
| G-03 Estimand/target | The question and outcome are unambiguous | Exact target definition, direction, horizon, origin, resolution/unknown rules and unit |
| G-04 Baseline comparability | Candidate and baseline answer the same target on the same eligible origins | Frozen baseline definition, matched origins, partition and metric |
| G-05 Estimation validity | Estimator matches the target and treatment of unresolved outcomes | Training-only fitting, explicit U/C handling, no leakage, estimator assumptions and limitations |
| G-06 Uncertainty/inference | Dependence, multiplicity and sparse/unknown outcomes are handled by an approved method | Frozen inference family, dependence method, uncertainty output, sensitivity and diagnostics |
| G-07 Validation separation | Validation was not used to choose the candidate or tune its settings | Chronological split, applicable embargo, frozen candidate and disclosure of prior exposure |
| G-08 Incremental value | Candidate improves on the strongest compatible baseline, not merely a weak reference | Paired comparison on same origins/target, uncertainty and materiality criterion declared before evaluation |
| G-09 Stability | Claimed benefit is not dependent on one favorable asset, period, regime or parameter slice | Predeclared asset/period/regime sensitivity and multiplicity-aware interpretation |
| G-10 Calibration/communication | Any probability claim is supported by probability-specific evidence | Proper scoring, calibration assessment, base-rate comparison, uncertainty and prospective confirmation where required |
| G-11 Operational definition | The feature can be computed causally and consistently on completed candles | Exact formula, input availability, warmup, missing-data behavior, update timing, repainting/lookahead tests |
| G-12 Scope and approval | Implementation matches the user's projection-only scope | Written approval of formula, defaults, display, timeframe, asset scope and release tests |

A missing mandatory item is INCOMPLETE, not PASS. A contradicted requirement is FAIL. NOT TESTED must never be represented as PASS. Each gate result must name the exact artifact/version reviewed.

### Target-specific restrictions

The following targets must not be conflated:

- **Level reach:** whether a favourable level is touched at least once within the specified horizon. Same-candle dual touch counts as a reach under the approved definition; a path interrupted before touch can remain unknown.
- **Favourable first touch:** whether the favourable barrier is reached before the adverse barrier. Existing F/A/U/N/C treatment remains governing: F positive, A and fully observed N negative, U/C unknown.
- **Economic trade outcome:** net result under a specified executable entry/exit/stop/position/cost rule. This remains deferred; no strategy mechanics may be inferred from the first two targets.

A probability attached to one target cannot be relabeled as another. In particular, unconditional level-reach frequency is not favourable-first-touch probability, and neither is an economic win rate.

### What qualifies as a probability claim

Before any output is labelled a probability:
1. Define the binary/event target, forecast origin, horizon, eligible population and resolution rules.
2. Fit any estimator only on the training partition and freeze it before validation.
3. Retain the training-only base-rate reference and the approved one-candle directional-persistence baseline on the same origins.
4. Evaluate probability forecasts with a proper scoring rule appropriate to the target, plus calibration diagnostics and uncertainty. A descriptive frequency, an identified interval or a significant subgroup difference is not itself a calibrated point probability.
5. Keep unresolved U/C outcomes visible. Do not silently drop them or recode them as negatives. Apply the approved robust paired Brier interval design where relevant; it is a partial-identification comparison, not a conventional calibration test or sampling confidence interval.
6. Use dependence-aware uncertainty and multiplicity correction specified before validation. The previously approved 768-cell influence-function bootstrap applies only to its frozen pattern-comparison family; it is not automatically valid for a new forecast estimator, target or feature family.
7. Confirm prospectively on data not used to select features, thresholds, model form or hyperparameters. Existing recent partition is previously exposed and cannot be relabelled as untouched holdout.

If these conditions are not met, the display must use descriptive language such as “historical observed frequency” or “research reference,” not “probability,” “confidence” or “chance of success.”

### Incremental-value rule

A feature must demonstrate benefit beyond the strongest metric-compatible baseline on identical forecast origins and target definition. The comparison must be predeclared and include uncertainty, multiplicity and missing-outcome treatment. It is not enough to beat a coin flip if the one-candle persistence baseline performs better. Buy-and-hold remains an economic opportunity-cost/net-return reference and is not substituted into a Brier comparison.

The minimum practical improvement threshold is not yet specified. Do not invent a universal percentage or select one after seeing validation. It requires a separate proposal with rationale and explicit user approval before any E3 decision.

### Stability and transfer restrictions

- BTC/ETH/BNB are the core asset group; SOL is supplemental. A SOL-only result cannot be generalized to the core group.
- A pooled result cannot hide a material adverse or non-estimable core-asset result.
- Do not pool, shrink, borrow strength or impose minimum sample thresholds unless separately approved.
- Report cell counts, F/A/U/N/C, resolved fraction, training identified interval and validation coverage alongside any result.
- Any asset, timeframe, horizon, regime, detector, parameter or feature change creates a new scope/version and requires re-evaluation. 4H evidence does not establish 1D performance or vice versa.
- A finding selected after examining validation is exploratory, even if the subsequent p-value is small. It needs new prospective evidence.

### Indicator-specific implementation gate

Even an E2 forecast candidate cannot be implemented until all of the following are separately approved:
- exact mathematical formula and source of each input;
- whether output is a level, range, score, probability or categorical status;
- causal calculation timing and closed-candle behavior;
- warmup, missing data, zero-volume and segment-boundary behavior;
- asset/timeframe applicability and defaults;
- target levels, invalidation semantics and any support/resistance interaction;
- chart/panel presentation, visibility/history controls and clutter constraints;
- Pine v6 implementation tests, replay/non-repainting checks, edge cases and performance on TradingView Free;
- versioned release note mapping each displayed output to the approved research evidence.

The indicator remains a forecast/projection tool. The user decides entries and exits. No order placement, autonomous entry/exit engine, strategy backtest claim or position sizing rule is authorized by this gate.

### Current evidence classification

This is an application of the proposed gate to the evidence currently recorded, not a new statistical run:

| Existing research evidence | Current level | Reason |
|---|---|---|
| DATA-01 full-history integrity verification | Supporting E1 foundation | Data admissibility evidence, not a forecast |
| First-touch event/outcome ledger and descriptive summaries | E1 | Reproducible research observations; not calibrated forecasts |
| Seven-family pooled pattern comparison | E1 | Only one SOL validation cell survives the specified adjusted inference scenarios; small counts/wide intervals, no core-asset survivor, no prospective confirmation |
| Statistical path and unconditional level-reach references | E1 | Reference distributions/frequencies do not establish favourable-first-touch or calibrated probability |
| Direct first-touch and structural-adjustment comparisons | E1 | Existing results do not establish a deployable calibrated candidate; prior structural adjustment did not improve tested errors |
| Future forecast estimator and Pine feature | Not yet E2/E3 | Forecast-estimation comparison and approval gates remain unfinished; no formula or implementation approved |

No existing finding is promoted by this table. The one surviving SOL pattern cell is not a core-asset feature recommendation and cannot be treated as a calibrated probability.

### Required evidence-gate record

Every promotion request should append a versioned record containing:
- candidate ID and requested promotion E1→E2 or E2→E3;
- exact target, assets, timeframe, horizons and event population;
- input dataset/run/artifact IDs and digests;
- feature/detector/model/formula and configuration version;
- training/validation/prospective time boundaries and embargo;
- baseline definitions and same-origin coverage;
- counts and outcome classes including unknowns;
- metrics, uncertainty, multiplicity family and diagnostics;
- asset/period/regime sensitivity and known failure modes;
- calibration and prospective status, if probability is claimed;
- operational behavior and test evidence, if implementation is requested;
- each G-01–G-12 status, evidence pointer, reviewer, exceptions and explicit user approval;
- decision: PASS, FAIL, INCOMPLETE or NOT TESTED, with permitted scope and expiry/review trigger.

The approval applies only to the named candidate/version/scope. It is not blanket approval for adjacent assets, timeframes, targets or future revisions.

### Open questions deliberately not resolved

No minimum practical effect size, calibration tolerance, prospective duration, minimum sample size, stability threshold, retraining cadence, probability display format or E3 release policy is selected. These require evidence and user approval; none should be filled by convention or invented during implementation.

**Status:** G-01–G-12 and the E1/E2/E3 promotion model are proposals only. No candidate was promoted, no estimator was fitted, no validation was rerun and no Pine code was written. Existing approved methodology and results remain unchanged. Research progress remains 80%; PRs remain open/unmerged.


## 2026-12-29 — exact cellwise solver for the approved robust paired Brier bounds

**Status: mathematical specification and synthetic verification only.** This derives an exact finite-sample optimizer for the already-approved cellwise robust paired Brier-loss identification bounds. It does not select a sampling-inference method, aggregation rule, sparse-cell policy or probability estimator beyond the previously approved training identification interval. No market-data forecasts/scores were calculated and no repository script or workflow was changed.

### Inputs and estimand

For one frozen asset × lookback × direction × ATR-distance × horizon cell:
- Training candidate set is the approved empirical interval [L_train, U_train], where L_train = F_train / n_train and U_train = (F_train + count of unresolved outcome class U + C_train) / n_train.
- Validation has n unique event origins. Each origin has the frozen one-candle persistence baseline b_i ∈ {0, 0.5, 1} and either a resolved binary label y_i ∈ {0,1} or unresolved U/C label.
- The candidate is one common cell-level p ∈ [L_train,U_train], not a separately optimized probability for each validation origin.
- Paired loss difference is candidate minus baseline: d_i(p,y_i) = (p-y_i)^2 - (b_i-y_i)^2. Negative favours the candidate.

This is conditional on the realized training interval and validation origins. It is not a sampling confidence interval and is not a conventional proper-score assessment of a calibrated point forecast.

### Exact unresolved-label optimization

Expand the paired loss:
d_i(p,y) = p^2 - b_i^2 - 2y(p-b_i).

For an unresolved validation origin, y may be either 0 or 1:
- Its minimum admissible loss at fixed p is p² - b_i² + min(0, -2(p-b_i)).
- Its maximum admissible loss at fixed p is p² - b_i² + max(0, -2(p-b_i)).

Resolved origins retain their observed y. Define g_low(p) as the mean of resolved paired losses plus unresolved per-origin minima; define g_high(p) as the mean of resolved paired losses plus unresolved per-origin maxima.

The approved cellwise robust bounds are exactly:
- Lower endpoint: min g_low(p) over p ∈ [L_train,U_train].
- Upper endpoint: max g_high(p) over p ∈ [L_train,U_train].

No midpoint, endpoint-as-forecast or row-specific p is introduced.

### Finite candidate-point algorithm

The only kinks occur at baseline values b_i for unresolved origins. Between adjacent kink points, both functions are quadratic in p, with positive quadratic coefficient n before division by n. Thus an exact optimizer can be found by evaluating:
1. L_train and U_train;
2. every unresolved-origin b_i lying inside the interval;
3. each in-interval stationary point p* = -A/(2n) for the applicable quadratic segment, where A is that segment's linear coefficient.

For each interval between consecutive kink points, determine the unresolved-label branch using an interior point, form the quadratic coefficients, and add its stationary point if it lies within that segment. Evaluate both g_low and g_high at the complete candidate set. This finite search returns exact extrema up to floating-point arithmetic; no numerical grid or optimizer tolerance is required. The upper function is convex, so its maximum is attained at an interval endpoint, but using the same complete candidate set for both endpoints is simpler and remains exact.

Implementation safeguards:
- Require n_train > 0, n_validation > 0, finite bounds and 0 ≤ L_train ≤ U_train ≤ 1.
- Verify every baseline is exactly one of 0, 0.5 or 1 and every resolved label is 0 or 1.
- Enforce unique outcome identity event_id|atr_distance|horizon_bars within the cell. A duplicate is a data/ledger failure, not extra weight.
- Keep UP/DOWN, asset, lookback, distance, horizon and partition separate.
- Keep F/A/U/N/C counts and resolved fraction beside the endpoints.
- Do not treat U/C as negative, discard them, or assume independent censoring.
- If all validation outcomes are unresolved, the optimizer can still return mathematical bounds, but the result may be uninformative; report counts rather than inventing a minimum-sample cutoff.
- Shared unknown labels across different cells are not jointly optimized here. These are cellwise bounds only; any macro aggregation or sharp joint bound needs a separate approved feasibility model.

### Synthetic verification

A deterministic synthetic check used seed 20261229 to generate 100 small cells with baseline values in {0,0.5,1}, resolved/unresolved labels, and random valid training intervals. The finite candidate-point solver was compared with a 2,001-point dense-grid reference for both lower and upper endpoints. All 100 cells passed the tolerance check; maximum absolute discrepancy was approximately 4.2e-8, consistent with grid discretization. This is an arithmetic/algorithm sanity check only, not market-data validation, a statistical coverage study or production-code test. No script was committed.

### What this resolves and what remains open

**Resolved at the mathematical-design level:** the approved cellwise robust paired Brier identification endpoints have a deterministic finite candidate-point solution. This removes the need for arbitrary probability-grid resolution and avoids midpoint Brier scoring.

**Still unresolved and not approved:**
- sparse/empty-cell reporting and eligibility policy;
- primary cross-cell/asset aggregation and weights;
- joint versus cellwise unknown-label feasibility across cells;
- dependence-aware sampling inference for the nonsmooth endpoint functional, including train/validation joint uncertainty and 768-cell multiplicity;
- any probability calibration method, practical-effect threshold or prospective duration;
- E2/E3 promotion or Pine implementation.

The previous pattern-comparison influence-function bootstrap is not transferred to these endpoints. The identified-set bounds and future sampling confidence sets must remain separate. No endpoint calculation on the actual validation ledger is authorized by this mathematical derivation.

Sources already reviewed for the broader interval-score issue remain: Mitchell & Ferro (2017), https://empslocal.ex.ac.uk/people/staff/ferro/Publications/mitchell2017.pdf; Andrews & Guggenberger (2009), DOI 10.1017/S0266466608090257; Politis, Romano & Wolf (1997), DOI 10.1016/S0304-4076(97)86569-4; Bugni (2010), DOI 10.3982/ECTA8056; Tamer (2010), DOI 10.1146/annurev.economics.050708.143401.

**No market-data calculations, forecasts, Brier endpoints, calibration metrics, confidence intervals, scripts, workflows, CSVs or Pine code were generated or changed.** Existing approvals and unresolved choices remain unchanged. Research progress remains 80%; PRs remain open/unmerged.
