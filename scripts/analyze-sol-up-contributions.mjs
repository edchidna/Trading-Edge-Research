// Exploratory SOL UP trade-contribution analysis.
// Historical OHLCV only. This analyzes the already-examined validation period;
// it is descriptive research, not an independent holdout or a strategy filter.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT=process.cwd(), DATA=join(ROOT,"market-data"), OUT=join(ROOT,"research-results","sol-up-contribution");
const SYMBOL="SOLUSDT", LOOKBACKS=[20,40,55,80], HORIZONS=[24,48];
const FEE=0.001, SLIP_BPS=1, SLIP=SLIP_BPS/10000, FOUR_HOURS_MS=4*60*60*1000;
const SPLIT_START=Date.parse("2023-03-27T20:00:00Z");
const SPLIT_END=Date.parse("2025-02-06T19:59:59Z");

function parseCsv(s){
 const lines=s.trim().split(/\r?\n/), rows=[];
 for(let i=1;i<lines.length;i++){
  const c=lines[i].split(","); if(c.length<9) continue;
  const clean=v=>v.replace(/^"|"$/g,""), t=Date.parse(clean(c[0]));
  const row={t,open:Number(clean(c[1])),high:Number(clean(c[2])),low:Number(clean(c[3])),close:Number(clean(c[4])),volume:Number(clean(c[5]))};
  if([row.t,row.open,row.high,row.low,row.close,row.volume].every(Number.isFinite)&&row.open>0&&row.high>0&&row.low>0&&row.close>0) rows.push(row);
 }
 rows.sort((a,b)=>a.t-b.t); return rows;
}
function contiguous(rows,a,b){for(let j=a+1;j<=b;j++)if(rows[j].t-rows[j-1].t!==FOUR_HOURS_MS)return false;return true;}
function signals(rows,n){
 const out=[]; let armed=true;
 for(let i=n;i<rows.length;i++){
  if(rows[i].t-rows[i-1].t!==FOUR_HOURS_MS){armed=true;continue;}
  if(!contiguous(rows,i-n,i)){armed=true;continue;}
  let upper=-Infinity; for(let j=i-n;j<i;j++) upper=Math.max(upper,rows[j].high);
  if(rows[i].close<=upper) armed=true;
  else if(armed){out.push(i);armed=false;}
 }
 return out;
}
function med(a){const s=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!s.length)return null;const m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function sum(a){return a.reduce((x,y)=>x+y,0);}
function compounded(logs){return Math.exp(sum(logs))-1;}
function pct(x){return x===null?null:Number((x*100).toFixed(4));}
function halfYear(t){const d=new Date(t), y=d.getUTCFullYear(), h=d.getUTCMonth()<6?1:2;return `${y}-H${h}`;}
function quantile(a,p){const s=[...a].sort((x,y)=>x-y);if(!s.length)return null;return s[Math.min(s.length-1,Math.floor((s.length-1)*p))];}

const csv=await readFile(join(DATA,`${SYMBOL}_4H_Binance.csv`),"utf8");
const rows=parseCsv(csv);
const first=rows.findIndex(r=>r.t>=SPLIT_START);
let last=first; while(last+1<rows.length&&rows[last+1].t<=SPLIT_END)last++;
if(first<0||last<=first) throw Error("Validation split not found in SOL data");
const allTrades=[], summaries=[], periods=[];
for(const n of LOOKBACKS){
 const events=signals(rows,n);
 for(const horizon of HORIZONS){
  const trades=[]; let busy=-1;
  for(const i of events){
   if(i<first||i>last||i<busy)continue;
   const entryIndex=i+1, exitIndex=entryIndex+horizon-1;
   if(exitIndex>last||!contiguous(rows,i-1,exitIndex))continue;
   const entry=rows[entryIndex].open, exit=rows[exitIndex].close;
   const gross=exit/entry, factor=gross*(1-FEE)**2*(1-SLIP)/(1+SLIP), logReturn=Math.log(factor);
   trades.push({symbol:SYMBOL,lookback:n,horizonBars:horizon,signalTime:new Date(rows[i].t).toISOString(),entryTime:new Date(rows[entryIndex].t).toISOString(),exitTime:new Date(rows[exitIndex].t).toISOString(),entryPrice:entry,exitPrice:exit,grossReturn:gross-1,netReturn:factor-1,logReturn,period:halfYear(rows[i].t)});
   busy=exitIndex;
  }
  const logs=trades.map(t=>t.logReturn), sorted=[...trades].sort((a,b)=>b.logReturn-a.logReturn);
  const positive=sum(logs.filter(x=>x>0)), total=sum(logs);
  const topShare=k=>positive>0?sum(sorted.slice(0,k).map(t=>Math.max(0,t.logReturn)))/positive:null;
  const noTop=k=>compounded(logs.filter((_,i)=>!sorted.slice(0,k).includes(trades[i])));
  const summary={symbol:SYMBOL,lookback:n,horizonBars:horizon,feePerSide:FEE,slippageBpsPerSide:SLIP_BPS,trades:trades.length,winRate:pct(trades.filter(t=>t.netReturn>0).length/trades.length),medianTradeNetReturn:pct(med(trades.map(t=>t.netReturn))),meanTradeNetReturn:pct(sum(trades.map(t=>t.netReturn))/trades.length),compoundedNetReturn:pct(compounded(logs)),positiveLogGrowthShareTop1:topShare(1)===null?null:Number((topShare(1)*100).toFixed(2)),positiveLogGrowthShareTop3:topShare(3)===null?null:Number((topShare(3)*100).toFixed(2)),positiveLogGrowthShareTop5:topShare(5)===null?null:Number((topShare(5)*100).toFixed(2)),returnWithoutBestTrade:pct(noTop(1)),returnWithoutBest3Trades:pct(noTop(3)),bestTradeNetReturn:pct(sorted[0]?.netReturn??null),worstTradeNetReturn:pct(sorted.at(-1)?.netReturn??null),p90TradeNetReturn:pct(quantile(trades.map(t=>t.netReturn),.9)),p10TradeNetReturn:pct(quantile(trades.map(t=>t.netReturn),.1))};
  summaries.push(summary);
  for(const t of trades)allTrades.push({...t,rankByNetReturn:sorted.indexOf(t)+1});
  const byPeriod=new Map();
  for(const t of trades){if(!byPeriod.has(t.period))byPeriod.set(t.period,[]);byPeriod.get(t.period).push(t);}
  for(const [period,ts] of byPeriod){
   const plogs=ts.map(t=>t.logReturn);
   periods.push({symbol:SYMBOL,lookback:n,horizonBars:horizon,period,trades:ts.length,winRate:pct(ts.filter(t=>t.netReturn>0).length/ts.length),medianTradeNetReturn:pct(med(ts.map(t=>t.netReturn))),compoundedNetReturn:pct(compounded(plogs)),bestTradeNetReturn:pct(Math.max(...ts.map(t=>t.netReturn))),shareOfAllPositiveLogGrowth:positive>0?Number((sum(plogs.filter(x=>x>0))/positive*100).toFixed(2)):null});
  }
 }
}
const tradeCols=Object.keys(allTrades[0]||{}), summaryCols=Object.keys(summaries[0]||{}), periodCols=Object.keys(periods[0]||{});
const toCsv=(cols,arr)=>[cols.join(","),...arr.map(r=>cols.map(k=>{const v=r[k]??"";return typeof v==="string"&&v.includes(",")?`"${v}"`:v;}).join(","))].join("\n")+"\n";
await mkdir(OUT,{recursive:true});
await writeFile(join(OUT,"sol-up-trades.csv"),toCsv(tradeCols,allTrades));
await writeFile(join(OUT,"sol-up-contribution-summary.csv"),toCsv(summaryCols,summaries));
await writeFile(join(OUT,"sol-up-period-breakdown.csv"),toCsv(periodCols,periods));
const report={generatedAt:new Date().toISOString(),purpose:"Exploratory decomposition of the already-examined SOL UP validation results; not an untouched holdout and not a filter-selection exercise.",data:"Existing Binance Spot SOLUSDT 4H OHLCV repository CSV.",validationPeriod:{start:new Date(rows[first].t).toISOString(),end:new Date(rows[last].t).toISOString()},execution:{signal:"First completed close above previous Donchian upper boundary",entry:"Next 4H candle open",exit:"Close after 24 or 48 entry candles",feePerSide:FEE,slippageBpsPerSide:SLIP_BPS,compounding:"Sequential full-equity compounding, matching baseline simulator assumptions."},diagnostics:["Contribution is measured using per-trade log returns so compounded growth contributions add across trades.","Top-trade removal is a fragility diagnostic, not a proposed exclusion rule.","Half-year buckets are descriptive and can have small trade counts.","This period has already been examined in prior research; no independent confirmation is claimed."],summaries,periods};
await writeFile(join(OUT,"sol-up-contribution-report.json"),JSON.stringify(report,null,2));
console.log(JSON.stringify({status:"completed",candles:rows.length,validationCandles:last-first+1,tradeRows:allTrades.length,summaryRows:summaries.length,periodRows:periods.length,outputs:["sol-up-trades.csv","sol-up-contribution-summary.csv","sol-up-period-breakdown.csv","sol-up-contribution-report.json"]},null,2));
