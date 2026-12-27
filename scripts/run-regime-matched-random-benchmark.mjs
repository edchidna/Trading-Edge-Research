// Regime-matched random-entry benchmark.
// Historical Binance 4H OHLCV only. No exchange/account access and no order execution.
// Each random schedule preserves the actual strategy's chronological sequence of regime labels,
// exact trade count, holding horizon, non-overlap rule, and missing-candle exclusions.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd(), DATA = join(ROOT, "market-data");
const OUT = process.env.BENCHMARK_OUTPUT_DIR || join(ROOT, "research-results", "regime-matched-random-benchmark");
const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const LOOKBACKS = [20, 40, 55, 80], HORIZONS = [24, 48];
const SLIPPAGES = process.env.BENCHMARK_SLIPPAGES
  ? process.env.BENCHMARK_SLIPPAGES.split(",").map(x => Number(x.trim()))
  : [0, 1, 5, 10];
const FEE = 0.001, REPS = Number.parseInt(process.env.BENCHMARK_REPS || "5000", 10);
if (!Number.isSafeInteger(REPS) || REPS < 1) throw Error("BENCHMARK_REPS must be a positive safe integer");
if (!SLIPPAGES.length || SLIPPAGES.some(x => !Number.isFinite(x) || x < 0)) throw Error("BENCHMARK_SLIPPAGES must be comma-separated non-negative numbers");
const ADX_PERIOD = 14, REL_ATR_PERIOD = 20, ADX_TREND_THRESHOLD = 25;
const HIGH_REL_ATR_THRESHOLD = 1.03032;
const FOUR_HOURS = 4 * 60 * 60 * 1000;
const ALL_SPLITS = [
  { name: "train", start: "2017-01-01T00:00:00Z", end: "2023-03-27T16:00:00Z" },
  { name: "validation", start: "2023-03-27T20:00:00Z", end: "2025-02-06T19:59:59Z" },
  { name: "previously_exposed_recent", start: "2025-02-06T20:00:00Z", end: "2100-01-01T00:00:00Z" }
];
const SPLITS = process.env.BENCHMARK_SPLIT
  ? ALL_SPLITS.filter(x => x.name === process.env.BENCHMARK_SPLIT)
  : ALL_SPLITS;
if (!SPLITS.length) throw Error(`Unknown BENCHMARK_SPLIT: ${process.env.BENCHMARK_SPLIT}`);

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/), rows = [];
  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split(","), clean = v => v.replace(/^"|"$/g, "");
    const t = Date.parse(clean(c[0])), open = Number(clean(c[1]));
    const high = Number(clean(c[2])), low = Number(clean(c[3]));
    const close = Number(clean(c[4])), volume = Number(clean(c[5]));
    if ([t, open, high, low, close, volume].every(Number.isFinite) && open > 0 && high > 0 && low > 0 && close > 0)
      rows.push({ t, open, high, low, close, volume });
  }
  return rows.sort((a,b) => a.t-b.t);
}
function contiguous(rows, from, to) {
  for (let i=from+1; i<=to; i++) if (rows[i].t-rows[i-1].t !== FOUR_HOURS) return false;
  return true;
}
function boundsFor(rows, split) {
  const start=Date.parse(split.start), end=Date.parse(split.end);
  const first=rows.findIndex(x=>x.t>=start);
  if(first<0) return null;
  let last=first; while(last+1<rows.length && rows[last+1].t<=end) last++;
  return rows[first].t>end || last<=first ? null : {first,last};
}
function signals(rows, n) {
  const out=[]; let up=true, down=true;
  for(let i=n;i<rows.length;i++) {
    if(rows[i].t-rows[i-1].t!==FOUR_HOURS || !contiguous(rows,i-n,i)) { up=true; down=true; continue; }
    let hi=-Infinity, lo=Infinity;
    for(let j=i-n;j<i;j++){ hi=Math.max(hi,rows[j].high); lo=Math.min(lo,rows[j].low); }
    if(rows[i].close<=hi) up=true; else if(up){out.push({i,dir:"UP"});up=false;}
    if(rows[i].close>=lo) down=true; else if(down){out.push({i,dir:"DOWN"});down=false;}
  }
  return out;
}

// Wilder-smoothed ATR, +DI, -DI and ADX. All state resets at missing 4H candles.
function calculateRegimes(rows) {
  const result = new Array(rows.length).fill(null);
  let trSeed=0, plusSeed=0, minusSeed=0, seedCount=0;
  let smTr=null, smPlus=null, smMinus=null, dxSeed=0, dxCount=0, adx=null;
  let atrHistory=[];
  for(let i=0;i<rows.length;i++) {
    if(i===0 || rows[i].t-rows[i-1].t!==FOUR_HOURS) {
      trSeed=0; plusSeed=0; minusSeed=0; seedCount=0;
      smTr=null; smPlus=null; smMinus=null; dxSeed=0; dxCount=0; adx=null;
      atrHistory=[];
      continue;
    }
    const prev=rows[i-1], cur=rows[i];
    const upMove=cur.high-prev.high, downMove=prev.low-cur.low;
    const plusDM=(upMove>downMove && upMove>0)?upMove:0;
    const minusDM=(downMove>upMove && downMove>0)?downMove:0;
    const tr=Math.max(cur.high-cur.low,Math.abs(cur.high-prev.close),Math.abs(cur.low-prev.close));
    if(smTr===null) {
      trSeed+=tr; plusSeed+=plusDM; minusSeed+=minusDM; seedCount++;
      if(seedCount===ADX_PERIOD) { smTr=trSeed; smPlus=plusSeed; smMinus=minusSeed; }
    } else {
      smTr=smTr-smTr/ADX_PERIOD+tr;
      smPlus=smPlus-smPlus/ADX_PERIOD+plusDM;
      smMinus=smMinus-smMinus/ADX_PERIOD+minusDM;
    }
    if(smTr===null || smTr<=0) continue;
    const plusDI=100*smPlus/smTr, minusDI=100*smMinus/smTr;
    const dx=(plusDI+minusDI)>0?100*Math.abs(plusDI-minusDI)/(plusDI+minusDI):0;
    if(adx===null) {
      dxSeed+=dx; dxCount++;
      if(dxCount===ADX_PERIOD) adx=dxSeed/ADX_PERIOD;
    } else adx=(adx*(ADX_PERIOD-1)+dx)/ADX_PERIOD;
    const atr=smTr/ADX_PERIOD;
    const priorMean=atrHistory.length===REL_ATR_PERIOD
      ? atrHistory.reduce((a,b)=>a+b,0)/REL_ATR_PERIOD : null;
    const relAtr=priorMean && priorMean>0 ? atr/priorMean : null;
    atrHistory.push(atr); if(atrHistory.length>REL_ATR_PERIOD) atrHistory.shift();
    if(adx===null || relAtr===null) continue;
    const trend=adx>=ADX_TREND_THRESHOLD
      ? (plusDI>minusDI?"trend_up":minusDI>plusDI?"trend_down":"trend_flat")
      : "sideways";
    const volatility=relAtr>=HIGH_REL_ATR_THRESHOLD?"high_vol":"low_vol";
    result[i]={
      adx,plusDI,minusDI,atr14:atr,relativeAtr14:relAtr,
      label:trend+"_"+volatility
    };
  }
  return result;
}

function actualStarts(events, rows, b, horizon, dir, regimes, n) {
  const out=[]; let busy=-1;
  for(const e of events) {
    const i=e.i;
    if(e.dir!==dir || i<b.first || i>b.last-horizon || i<busy) continue;
    if(!regimes[i] || !contiguous(rows,i-n,i) || !contiguous(rows,i-1,i+horizon)) continue;
    out.push({i,label:regimes[i].label}); busy=i+horizon;
  }
  return out;
}
function candidatesFor(rows,b,horizon,n,regimes) {
  const out=[];
  for(let i=Math.max(b.first,n,1);i<=b.last-horizon;i++) {
    if(!regimes[i] || !contiguous(rows,i-n,i) || !contiguous(rows,i-1,i+horizon)) continue;
    const entry=rows[i+1].open, exit=rows[i+horizon].close;
    if(entry>0 && exit>0) out.push({i,label:regimes[i].label,gross:exit/entry});
  }
  return out;
}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng32(seed){let a=seed>>>0;return ()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function lowerBound(a,v){let l=0,h=a.length;while(l<h){const m=(l+h)>>>1;if(a[m].i<v)l=m+1;else h=m;}return l;}
function logAdd(a,b){
  if(a===-Infinity)return b;if(b===-Infinity)return a;
  const m=Math.max(a,b);return m+Math.log(Math.exp(a-m)+Math.exp(b-m));
}
// DP counts schedules whose regime labels match the actual trades in chronological order.
// This preserves both exact regime composition and the one-position-at-a-time constraint.
function buildScheduleModel(candidates, actual, horizon) {
  const n=candidates.length, count=actual.length, next=new Int32Array(n);
  for(let i=n-1;i>=0;i--) next[i]=lowerBound(candidates,candidates[i].i+horizon);
  const ways=Array.from({length:count+1},()=>new Float64Array(n+1));
  for(let i=0;i<=n;i++) ways[count][i]=0;
  for(let k=count-1;k>=0;k--) {
    ways[k][n]=-Infinity;
    for(let i=n-1;i>=0;i--) {
      const skip=ways[k][i+1];
      const take=candidates[i].label===actual[k].label?ways[k+1][next[i]]:-Infinity;
      ways[k][i]=logAdd(skip,take);
    }
  }
  if(!Number.isFinite(ways[0][0])) throw Error("No feasible regime-matched random schedule despite actual schedule");
  return {next,ways,n,count,target:actual.map(x=>x.label)};
}
function drawSchedule(candidates,model,rng) {
  const picks=[]; let i=0,k=0;
  while(k<model.count) {
    if(i>=model.n) throw Error("Random schedule ended before matching regime sequence");
    const total=model.ways[k][i], skip=model.ways[k][i+1];
    const take=candidates[i].label===model.target[k]?model.ways[k+1][model.next[i]]:-Infinity;
    const takeProbability=take===-Infinity?0:Math.exp(take-total);
    if(rng()<takeProbability) { picks.push(candidates[i]); i=model.next[i]; k++; }
    else i++;
  }
  return picks;
}
function quantile(a,p){if(!a.length)return null;const s=[...a].sort((x,y)=>x-y);return s[Math.max(0,Math.ceil(p*s.length)-1)];}
function med(a){const s=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!s.length)return null;const m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function rnd(x,d=6){return Number.isFinite(x)?Number(x.toFixed(d)):null;}

function sampleSchedules(candidates,actual,horizon,seed) {
  const model=buildScheduleModel(candidates,actual,horizon), random=rng32(hash(seed));
  const logGross=new Float64Array(REPS);
  for(let r=0;r<REPS;r++) {
    const picks=drawSchedule(candidates,model,random);
    let lg=0; for(const pick of picks) lg+=Math.log(pick.gross);
    logGross[r]=lg;
  }
  return logGross;
}
function runConfig({symbol,n,horizon,split,dir,slip,actual,rows,randomLogGross}) {
  const cost=(1-FEE)**2*(1-slip/10000)/(1+slip/10000),logCost=Math.log(cost),count=actual.length;
  if(!count)return {symbol,lookback:n,horizonBars:horizon,split,direction:dir,slippageBpsPerSide:slip,simulations:REPS,actualTrades:0,status:"no_actual_trades"};
  const actualGross=actual.map(x=>rows[x.i+horizon].close/rows[x.i+1].open);
  const actualRet=Math.exp(actualGross.reduce((s,x)=>s+Math.log(x),0)+count*logCost)-1;
  const dist=new Array(REPS);
  for(let r=0;r<REPS;r++) dist[r]=Math.exp(randomLogGross[r]+count*logCost)-1;
  const p05=quantile(dist,.05),p50=quantile(dist,.5),p95=quantile(dist,.95);
  const above=dist.filter(x=>x>=actualRet).length;
  return {
    symbol,lookback:n,horizonBars:horizon,holdingDays:horizon/6,split,direction:dir,
    feePerSide:FEE,slippageBpsPerSide:slip,simulations:REPS,actualTrades:count,
    actualCompoundedReturn:rnd(actualRet),randomMedianCompoundedReturn:rnd(p50),
    randomP05CompoundedReturn:rnd(p05),randomP95CompoundedReturn:rnd(p95),
    actualPercentileVsRandom:rnd(dist.filter(x=>x<=actualRet).length/REPS,4),
    upperTailPValue:rnd((above+1)/(REPS+1),5),
    actualVsRandomMedianPp:rnd((actualRet-p50)*100,4),
    actualBeatsRandom95thPercentile:actualRet>p95,status:"completed"
  };
}

await mkdir(OUT,{recursive:true});
const configs=[],missing=[];
for(const symbol of SYMBOLS) {
  let csv; try{csv=await readFile(join(DATA,`${symbol}_4H_Binance.csv`),"utf8");}catch{missing.push(symbol);continue;}
  const rows=parseCsv(csv); if(rows.length<500) throw Error(`${symbol}: too few candles`);
  const regimes=calculateRegimes(rows);
  const sigs=new Map(LOOKBACKS.map(n=>[n,signals(rows,n)]));
  for(const split of SPLITS) {
    const b=boundsFor(rows,split); if(!b) continue;
    for(const n of LOOKBACKS) for(const horizon of HORIZONS) {
      const candidates=candidatesFor(rows,b,horizon,n,regimes);
      for(const dir of ["UP","DOWN"]) {
        const actual=actualStarts(sigs.get(n),rows,b,horizon,dir,regimes,n);
        const randomLogGross=actual.length
          ? sampleSchedules(candidates,actual,horizon,[symbol,n,horizon,split.name,dir,"regime-sequence-matched-v1"].join("|"))
          : null;
        for(const slip of SLIPPAGES) configs.push(runConfig({symbol,n,horizon,split:split.name,dir,slip,actual,rows,randomLogGross}));
      }
    }
  }
}
const groups=new Map();
for(const r of configs){const k=[r.symbol,r.horizonBars,r.split,r.direction,r.slippageBpsPerSide].join("|");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
const aggregates=[];
for(const [k,rs] of groups) {
  const [symbol,horizonBars,split,direction,slippageBpsPerSide]=k.split("|");
  aggregates.push({
    symbol,horizonBars:Number(horizonBars),holdingDays:Number(horizonBars)/6,split,direction,
    slippageBpsPerSide:Number(slippageBpsPerSide),lookbackConfigurations:rs.length,
    medianActualTrades:med(rs.map(x=>x.actualTrades)),
    medianActualCompoundedReturn:med(rs.map(x=>x.actualCompoundedReturn)),
    medianRandomCompoundedReturn:med(rs.map(x=>x.randomMedianCompoundedReturn)),
    medianRandomP05:med(rs.map(x=>x.randomP05CompoundedReturn)),
    medianRandomP95:med(rs.map(x=>x.randomP95CompoundedReturn)),
    medianActualPercentileVsRandom:med(rs.map(x=>x.actualPercentileVsRandom)),
    medianUpperTailPValue:med(rs.map(x=>x.upperTailPValue)),
    medianActualVsRandomPp:med(rs.map(x=>x.actualVsRandomMedianPp)),
    lookbacksBeatingRandom95th:rs.filter(x=>x.actualBeatsRandom95thPercentile).length,
    lookbacksWithPositiveActualVsRandom:rs.filter(x=>x.actualVsRandomMedianPp>0).length
  });
}
const report={
  generatedAt:new Date().toISOString(),
  method:{
    data:"Existing Binance Spot 4H OHLCV CSVs only; no live exchange connection.",
    simulationsPerConfiguration:REPS,
    regimeDefinition:{
      trend:"ADX(14) >= 25; below 25 is sideways. In a trend, +DI(14) > -DI(14) is trend_up, -DI(14) > +DI(14) is trend_down, exact tie is trend_flat.",
      volatility:"Relative ATR(14) = current Wilder ATR(14) divided by the mean of the previous 20 ATR(14) values, excluding current. High volatility >= 1.03032; otherwise low volatility.",
      timing:"Regime is classified using information available at the completed signal candle close; no future candle data is used.",
      smoothing:"Wilder smoothing for ATR, directional movement and ADX; all indicator state resets after a missing 4H candle."
    },
    matching:"For each actual strategy schedule, random schedules preserve the exact chronological sequence of its regime labels, exact trade count, holding horizon, one-position-at-a-time rule, and missing-candle exclusions. Random candidate signal candles are sampled from all eligible timestamps with matching regime labels.",
    randomization:`${REPS.toLocaleString("en-US")} deterministic seeded schedules, sampled uniformly from feasible non-overlapping schedules matching the actual regime-label sequence using dynamic-programming counts in log space.`,
    entries:"UP is a spot-long continuation hypothesis; DOWN is a separate spot-long reversal hypothesis, not a short.",
    execution:"Signal candle close, entry next 4H candle open, exit after 24 or 48 entry candles at close.",
    costs:`Regular Spot fee assumption ${FEE*100}% per side; slippage sensitivity ${SLIPPAGES.join(", ")} bps per side applied equally to actual and random schedules.`,
    splits:"Same chronological train, validation, and previously exposed recent periods as the baseline simulator. The recent period is not an untouched holdout.",
    interpretation:"This conditional null test asks whether Donchian timing outperforms other entry times occurring in the same market regimes. Upper-tail rates are exploratory empirical probabilities, not proof of future profitability.",
    limitations:[
      "The random schedule matches the actual sequence of broad regime labels, not exact ADX or relative-ATR values within each bucket.",
      "Regime boundaries and thresholds are fixed research definitions, not formulas prescribed by the governing study-case PDF.",
      "The relative ATR threshold 1.03032 was calibrated from BTC training data in earlier research and then fixed across markets.",
      "The previously exposed recent split is not an untouched holdout.",
      "Multiple markets, lookbacks, horizons and directions create multiple-comparison risk; aggregate medians are not combined p-values.",
      "Historical simulations only: no real capital, exchange account, API keys, or orders."
    ]
  },
  missingSymbols:missing,configResults:configs,aggregateResults:aggregates
};
await writeFile(join(OUT,"regime-matched-random-benchmark-results.json"),JSON.stringify(report,null,2));
const cols=Object.keys(aggregates[0]||{});
await writeFile(join(OUT,"regime-matched-random-benchmark-summary.csv"),[cols.join(","),...aggregates.map(r=>cols.map(k=>r[k]??"").join(","))].join("\n")+"\n");
console.log(JSON.stringify({status:"completed",simulationsPerConfiguration:REPS,configRows:configs.length,aggregateRows:aggregates.length,missingSymbols:missing,regimeThresholds:{adx:ADX_TREND_THRESHOLD,relativeAtrHigh:HIGH_REL_ATR_THRESHOLD}},null,2));
