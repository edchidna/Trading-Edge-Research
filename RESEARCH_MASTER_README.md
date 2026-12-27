# AI Trading Edge — Research Master Reference

**Purpose:** This is the central working reference for continuing AI Trading Edge research across conversations. Read this file before proposing or running a new experiment. It summarizes essential methods, findings, decisions, unresolved questions, and pointers to primary evidence. It is not a substitute for the original protocols, scripts, datasets, or workflow artifacts.

**Last consolidated:** 2026-12-27  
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
| BTCUSDT | 20,462 | 16 across 8 gaps | 21 | 1 |
| ETHUSDT | 13,999 | 0 | 6 | 0 |
| SOLUSDT | 13,938 | 0 | 6 | 0 |
| BNBUSDT | 14,000 | 0 | 6 | 0 |

- **Dataset identity / Git blob SHAs:** BTC `794d015f034d7a49ac23437322a5a3bbe0dc9683`; ETH `a578079ce8035401bf231336651956e260020e87`; SOL `9dd7e07bc8de9228acdfbb35079c874c1f9dd171`; BNB `9e98df11c3bef5bf27a4b7572c24bc13679be01c`. The checked snapshots end at BTC/ETH/SOL 2026-12-21 00:00 UTC and BNB 2026-12-21 04:00 UTC; do not treat them as current market data.
- **Row/schema checks:** all rows had the expected 9 columns and no blank cells; timestamps parsed, were unique, strictly increasing, and aligned to the 4H UTC grid. No duplicate timestamps, malformed row widths, or out-of-order timestamps were found.
- **OHLC checks:** zero non-finite or non-positive OHLC values and zero candle-shape violations across all 52,399 rows. Each row satisfied `high >= max(open, close)`, `low <= min(open, close)`, and `high >= low`.
- **Volume checks:** zero blank/non-finite or negative base-volume values; zero blank/non-finite or negative quote-volume values. One BTC candle at 2017-09-06 16:00 UTC had zero base volume and zero trades. No other zero-trade candles were found.
- **Shortened intervals:** a candle was counted as shortened when its recorded close time was not exactly open time + 4 hours - 1 millisecond. Counts were BTC 21, ETH 6, SOL 6, BNB 6. These rows are not full-duration 4H candles even though their OHLC shape is valid.
- The same six shortened timestamps appear in ETH, SOL and BNB, and also appear in BTC; BTC has 15 additional shortened rows. The shared timestamps are 2020-12-21 12:00, 2021-02-11 00:00, 2021-04-20 00:00, 2021-04-25 04:00, 2021-08-13 00:00 and 2021-09-29 04:00 UTC. This is a cross-market data feature; its cause is not established by the CSV audit.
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
