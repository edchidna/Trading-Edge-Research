// Matched random-entry benchmark. Historical OHLCV only; no exchange/account access or orders.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd(), DATA = join(ROOT, "market-data");
const OUT = process.env.BENCHMARK_OUTPUT_DIR || join(ROOT, "research-results", "random-entry-benchmark");
const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const LOOKBACKS = [20, 40, 55, 80], HORIZONS = [24, 48];
const SLIPPAGES = process.env.BENCHMARK_SLIPPAGES
  ? process.env.BENCHMARK_SLIPPAGES.split(",").map(x => Number(x.trim()))
  : [0, 1, 5, 10];
const FEE = 0.001, REPS = Number.parseInt(process.env.BENCHMARK_REPS || "5000", 10);
if (!Number.isSafeInteger(REPS) || REPS < 1) throw Error("BENCHMARK_REPS must be a positive safe integer");
if (!SLIPPAGES.length || SLIPPAGES.some(x => !Number.isFinite(x) || x < 0)) throw Error("BENCHMARK_SLIPPAGES must be comma-separated non-negative numbers");
const FOUR_HOURS = 4 * 60 * 60 * 1000;
const ALL_SPLITS = [
  { name: "train", start: "2017-01-01T00:00:00Z", end: "2023-03-27T16:00:00Z" },
  { name: "validation", start: "2023-03-27T20:00:00Z", end: "2025-02-06T19:59:59Z" },
  { name: "previously_exposed_recent", start: "2025-02-06T20:00:00Z", end: "2100-01-01T00:00:00Z" }
];
const SPLITS = process.env.BENCHMARK_SPLIT ? ALL_SPLITS.filter(x => x.name === process.env.BENCHMARK_SPLIT) : ALL_SPLITS;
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
function actualStarts(events, rows, b, horizon, dir) {
  const out=[]; let busy=-1;
  for(const e of events) {
    const i=e.i;
    if(e.dir!==dir || i<b.first || i>b.last-horizon || i<busy) continue;
    if(!contiguous(rows,i-1,i+horizon)) continue;
    out.push(i); busy=i+horizon;
  }
  return out;
}
function candidatesFor(rows,b,horizon,n) {
  const out=[];
  for(let i=Math.max(b.first,n,1);i<=b.last-horizon;i++) {
    if(!contiguous(rows,i-n,i) || !contiguous(rows,i-1,i+horizon)) continue;
    const entry=rows[i+1].open, exit=rows[i+horizon].close;
    if(entry>0 && exit>0) out.push({i,gross:exit/entry});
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
// Dynamic programming counts every feasible non-overlapping schedule in log space.
function makeScheduleModel(a,horizon,count){
  const n=a.length,next=new Int32Array(n);
  for(let i=n-1;i>=0;i--)next[i]=lowerBound(a,a[i].i+horizon);
  const ways=Array.from({length:count+1},()=>new Float64Array(n+1));
  for(let k=1;k<=count;k++){
    ways[k][n]=-Infinity;
    for(let i=n-1;i>=0;i--)ways[k][i]=logAdd(ways[k][i+1],ways[k-1][next[i]]);
  }
  if(!Number.isFinite(ways[count][0]))throw Error("Insufficient eligible random dates to match actual trade count");
  return {next,ways,n};
}
// Each trial is sampled uniformly from all valid schedules of the exact required size.
function logDiff(a,b){
  if(b===-Infinity)return a;if(b>=a)return -Infinity;
  return a+Math.log1p(-Math.exp(b-a));
}
function schedule(a,model,count,rng){
  const out=[];let i=0,left=count;
  while(left>0){
    if(i>=model.n)throw Error("Random schedule ended before matching the trade count");
    const total=model.ways[left][i],target=Math.log(Math.max(rng(),Number.MIN_VALUE))+total;
    let lo=i,hi=model.n-1;
    while(lo<hi){const mid=(lo+hi)>>>1;const cumulative=logDiff(total,model.ways[left][mid+1]);if(cumulative>=target)hi=mid;else lo=mid+1;}
    out.push(a[lo]);i=model.next[lo];left--;
  }
  return out;
}
function sampleSchedules(candidates,horizon,count,seed){
  const model=makeScheduleModel(candidates,horizon,count),random=rng32(hash(seed));
  const logGross=new Float64Array(REPS),winCounts=SLIPPAGES.map(()=>new Uint16Array(REPS));
  const costs=SLIPPAGES.map(s=>((1-FEE)**2*(1-s/10000)/(1+s/10000)));
  for(let r=0;r<REPS;r++){
    const picks=schedule(candidates,model,count,random);let lg=0;
    for(const pick of picks){lg+=Math.log(pick.gross);for(let k=0;k<SLIPPAGES.length;k++)if(pick.gross*costs[k]>1)winCounts[k][r]++;}
    logGross[r]=lg;
  }
  return {logGross,winCounts};
}

function quantile(a,p){if(!a.length)return null;const s=[...a].sort((x,y)=>x-y);return s[Math.max(0,Math.ceil(p*s.length)-1)];}
function med(a){const s=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!s.length)return null;const m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function rnd(x,d=6){return Number.isFinite(x)?Number(x.toFixed(d)):null;}

function runConfig({symbol,n,horizon,split,dir,slip,slipIndex,actual,rows,samples}) {
  const cost=(1-FEE)**2*(1-slip/10000)/(1+slip/10000),logCost=Math.log(cost),count=actual.length;
  if(!count)return {symbol,lookback:n,horizonBars:horizon,split,direction:dir,slippageBpsPerSide:slip,simulations:REPS,actualTrades:0,status:"no_actual_trades"};
  const gross=actual.map(i=>rows[i+horizon].close/rows[i+1].open);
  const actualRet=Math.exp(gross.reduce((s,x)=>s+Math.log(x),0)+count*logCost)-1;
  const actualWins=gross.filter(x=>x*cost>1).length/count;
  const actualMean=gross.reduce((s,x)=>s+(x*cost-1),0)/count;
  const dist=new Array(REPS),winDist=new Array(REPS);
  for(let r=0;r<REPS;r++){dist[r]=Math.exp(samples.logGross[r]+count*logCost)-1;winDist[r]=samples.winCounts[slipIndex][r]/count;}
  const p05=quantile(dist,.05),p50=quantile(dist,.5),p95=quantile(dist,.95);
  const below=dist.filter(x=>x<=actualRet).length,above=dist.filter(x=>x>=actualRet).length;
  return {
    symbol,lookback:n,horizonBars:horizon,holdingDays:horizon/6,split,direction:dir,
    feePerSide:FEE,slippageBpsPerSide:slip,simulations:REPS,actualTrades:count,
    actualCompoundedReturn:rnd(actualRet),actualWinRate:rnd(actualWins),actualMeanTradeNetReturn:rnd(actualMean),
    randomMedianCompoundedReturn:rnd(p50),randomP05CompoundedReturn:rnd(p05),
    randomP95CompoundedReturn:rnd(p95),randomMedianWinRate:rnd(quantile(winDist,.5)),
    actualPercentileVsRandom:rnd(below/REPS,4),upperTailPValue:rnd((above+1)/(REPS+1),5),
    actualVsRandomMedianPp:rnd((actualRet-p50)*100,4),
    actualBeatsRandom95thPercentile:actualRet>p95,status:"completed"
  };
}

await mkdir(OUT,{recursive:true});
const configs=[],missing=[];
for(const symbol of SYMBOLS){
  let csv;try{csv=await readFile(join(DATA,`${symbol}_4H_Binance.csv`),"utf8");}catch{missing.push(symbol);continue;}
  const rows=parseCsv(csv);if(rows.length<500)throw Error(`${symbol}: too few candles`);
  const sigs=new Map(LOOKBACKS.map(n=>[n,signals(rows,n)]));
  for(const split of SPLITS){
    const b=boundsFor(rows,split);if(!b)continue;
    for(const n of LOOKBACKS){
      for(const horizon of HORIZONS){
        const candidates=candidatesFor(rows,b,horizon,n);
        for(const dir of ["UP","DOWN"]){
          const actual=actualStarts(sigs.get(n),rows,b,horizon,dir);
          const samples=actual.length?sampleSchedules(candidates,horizon,actual.length,[symbol,n,horizon,split.name,dir,"uniform-matched-random-v2"].join("|")):null;
          for(let slipIndex=0;slipIndex<SLIPPAGES.length;slipIndex++){
            const slip=SLIPPAGES[slipIndex];
            configs.push(runConfig({symbol,n,horizon,split:split.name,dir,slip,slipIndex,actual,rows,samples}));
          }
        }
      }
    }
  }
}
const groups=new Map();
for(const r of configs){const k=[r.symbol,r.horizonBars,r.split,r.direction,r.slippageBpsPerSide].join("|");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
const aggregates=[];
for(const [k,rs] of groups){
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
    randomEntry:"Randomly selected eligible 4H signal-candle indices within the same chronological split; entry next candle open and exit after the same fixed holding horizon.",
    matching:"Every random trial matches the actual configuration's exact trade count, holding horizon, one-position-at-a-time rule, and missing-candle exclusions. Both UP and DOWN are tested as spot-long entries; DOWN is a reversal hypothesis, not a short.",
    costs:`Regular Spot fee assumption ${FEE*100}% per side; slippage sensitivity ${SLIPPAGES.join(", ")} bps per side applied equally to actual and random entries.`,
    randomization:"Deterministic seeded PRNG. Dynamic programming counts all feasible non-overlapping schedules in log space; each trial is sampled uniformly from all valid schedules with the exact required trade count.",
    interpretation:"Upper-tail probability estimates how often matched random schedules equal or beat the actual compounded return. It tests the unconditional random-timing null; it does not prove future profitability.",
    limitations:[
      "Random entries are not matched on volatility, trend, or market regime.",
      "Uniform sampling is conditional on eligible 4H timestamps, fixed trade count, and the non-overlap rule; it does not condition on market regime or volatility.",
      "The previously exposed recent split is not an untouched holdout.",
      "Historical simulations only: no real capital, orders, exchange account, or API keys.",
      "This benchmark does not model intrabar drawdown or market impact beyond the explicit slippage sensitivity."
    ]
  },
  missingSymbols:missing,configResults:configs,aggregateResults:aggregates
};
await writeFile(join(OUT,"random-entry-benchmark-results.json"),JSON.stringify(report,null,2));
const cols=Object.keys(aggregates[0]||{});
await writeFile(join(OUT,"random-entry-benchmark-summary.csv"),[cols.join(","),...aggregates.map(r=>cols.map(k=>r[k]??"").join(","))].join("\n")+"\n");
console.log(JSON.stringify({status:"completed",simulationsPerConfiguration:REPS,configRows:configs.length,aggregateRows:aggregates.length,missingSymbols:missing},null,2));
