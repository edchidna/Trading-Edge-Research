// Chandelier-style trailing-exit research. Historical OHLCV only; no exchange access or orders.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT=process.cwd(), DATA=join(ROOT,"market-data"), OUT=join(ROOT,"research-results","trailing-exit");
const SYMBOLS=["BTCUSDT","ETHUSDT","SOLUSDT","BNBUSDT"], LOOKBACKS=[20,40,55,80], HORIZONS=[24,48], MULTIPLIERS=[2.5,3,3.5,4], SLIPS=[1,5], FEE=.001, FOUR=14400000;
const SPLITS=[
 {name:"train",start:"2017-01-01T00:00:00Z",end:"2023-03-27T16:00:00Z"},
 {name:"validation",start:"2023-03-27T20:00:00Z",end:"2025-02-06T19:59:59Z"},
 {name:"previously_exposed_recent",start:"2025-02-06T20:00:00Z",end:"2100-01-01T00:00:00Z"}
];
function parseCsv(s){const a=s.trim().split(/\r?\n/),r=[];for(let i=1;i<a.length;i++){const c=a[i].split(",").map(x=>x.replace(/^"|"$/g,""));const t=Date.parse(c[0]),o=+c[1],h=+c[2],l=+c[3],cl=+c[4],v=+c[5];if([t,o,h,l,cl,v].every(Number.isFinite)&&o>0&&h>0&&l>0&&cl>0)r.push({t,o,h,l,c:cl,v});}return r.sort((a,b)=>a.t-b.t);}
function contiguous(r,a,b){if(a<0||b>=r.length)return false;for(let i=a+1;i<=b;i++)if(r[i].t-r[i-1].t!==FOUR)return false;return true;}
function bounds(r,s){const start=Date.parse(s.start),end=Date.parse(s.end),first=r.findIndex(x=>x.t>=start);if(first<0||r[first].t>end)return null;let last=first;while(last+1<r.length&&r[last+1].t<=end)last++;return last>first?{first,last}:null;}
function atr14(r){const out=Array(r.length).fill(null);let seed=0,sum=0,prev=null;for(let i=0;i<r.length;i++){if(i===0||r[i].t-r[i-1].t!==FOUR){seed=0;sum=0;prev=null;continue;}const x=r[i],p=r[i-1],tr=Math.max(x.h-x.l,Math.abs(x.h-p.c),Math.abs(x.l-p.c));if(prev===null){sum+=tr;seed++;if(seed===14)prev=sum/14;}else prev=(prev*13+tr)/14;if(prev!==null)out[i]=prev;}return out;}
function detect(r,n,direction){const out=[];let armed=true;for(let i=n;i<r.length;i++){if(!contiguous(r,i-n,i)){armed=true;continue;}let level=direction==="UP"?-Infinity:Infinity;for(let j=i-n;j<i;j++)level=direction==="UP"?Math.max(level,r[j].h):Math.min(level,r[j].l);const crossed=direction==="UP"?r[i].c>level:r[i].c<level,inside=direction==="UP"?r[i].c<=level:r[i].c>=level;if(inside){armed=true;continue;}if(armed&&crossed){out.push({signalIndex:i,boundary:level});armed=false;}}return out;}
function pct(a,p){if(!a.length)return null;const z=[...a].sort((x,y)=>x-y),k=(z.length-1)*p,i=Math.floor(k);return z[i]+(z[Math.ceil(k)]-z[i])*(k-i);}
function netFactor(entry,exit,slip){return exit/entry*(1-FEE)**2*(1-slip)/(1+slip);}
function oneTrade(r,event,h,k,atr,slip,trail){const si=event.signalIndex,entryIndex=si+1,horizonExit=entryIndex+h-1,entry=r[entryIndex].o;if(!(entry>0)||!Number.isFinite(atr[si])||atr[si]<=0)return null;let stop=entry-k*atr[si],highest=-Infinity,exitIndex=horizonExit,exitPrice=r[horizonExit].c,reason="time",mae=0,mfe=0;
 for(let j=entryIndex;j<=horizonExit;j++){const x=r[j];highest=Math.max(highest,x.h);mae=Math.min(mae,x.l/entry-1);mfe=Math.max(mfe,x.h/entry-1);
  if(trail){if(x.o<=stop){exitIndex=j;exitPrice=x.o;reason="gap";break;}if(x.l<=stop){exitIndex=j;exitPrice=stop;reason="stop";break;}}
  if(j<horizonExit&&trail&&Number.isFinite(atr[j])&&atr[j]>0){const candidate=highest-k*atr[j];stop=Math.max(stop,candidate);}
 }
 return{signalIndex:si,entryIndex,exitIndex,signalTime:new Date(r[si].t).toISOString(),entryTime:new Date(r[entryIndex].t).toISOString(),exitTime:new Date(r[exitIndex].t).toISOString(),entryPrice:entry,exitPrice,netReturn:netFactor(entry,exitPrice,slip)-1,holdBars:exitIndex-entryIndex+1,exitReason:reason,mae,mfe};
}
function makeTrades(r,events,b,h,atr,slip,k,trail){const out=[];let busy=-1;for(const e of events){const i=e.signalIndex;if(i<b.first||i>b.last-h||i<busy)continue;const entry=i+1,deadline=entry+h-1;if(!contiguous(r,i-1,deadline))continue;const t=oneTrade(r,e,h,k,atr,slip,trail);if(t){out.push(t);busy=t.exitIndex;}}return out;}
function metrics(trades,r,b,slip){const rets=trades.map(x=>x.netReturn),equityPath=[];let capital=1,peak=1,maxDD=0;for(const t of trades){for(let i=t.entryIndex;i<=t.exitIndex;i++){const mark=i===t.exitIndex?t.exitPrice:r[i].c;const eq=capital*netFactor(t.entryPrice,mark,slip);peak=Math.max(peak,eq);maxDD=Math.min(maxDD,eq/peak-1);equityPath.push(eq);}capital*=1+t.netReturn;peak=Math.max(peak,capital);maxDD=Math.min(maxDD,capital/peak-1);}return{trades:trades.length,winRate:rets.length?rets.filter(x=>x>0).length/rets.length:null,medianNet:pct(rets,.5),meanNet:rets.length?rets.reduce((a,b)=>a+b,0)/rets.length:null,compoundedReturn:capital-1,maxDrawdown:maxDD,stopRate:trades.length?trades.filter(x=>x.exitReason!=="time").length/trades.length:null,medianHoldBars:pct(trades.map(x=>x.holdBars),.5),medianMae:pct(trades.map(x=>x.mae),.5),medianMfe:pct(trades.map(x=>x.mfe),.5)};}
function blockBootstrapDiff(base,trail,seedText){const n=Math.min(base.length,trail.length);if(n<8)return{pairedEvents:n,ci95:null,positiveShare:null,note:"Too few paired events"};const dif=base.slice(0,n).map((x,i)=>trail[i].netReturn-x.netReturn),B=2000,L=Math.min(12,Math.max(2,Math.floor(Math.sqrt(n)))),vals=[];let seed=2166136261;for(const c of seedText){seed^=c.charCodeAt(0);seed=Math.imul(seed,16777619);}let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};for(let b=0;b<B;b++){let sum=0,count=0;while(count<n){const s=Math.floor(rand()*n);for(let q=0;q<L&&count<n;q++,count++)sum+=dif[(s+q)%n];}vals.push(sum/n);}return{pairedEvents:n,meanDifference:dif.reduce((a,b)=>a+b,0)/n,ci95:[pct(vals,.025),pct(vals,.975)],positiveShare:vals.filter(x=>x>0).length/B,method:"2,000 circular moving-block bootstrap over paired event sequence; block length "+L};}

function calculateRegimeLabels(rows){
 const out=Array(rows.length).fill(null);let trSeed=0,pSeed=0,mSeed=0,count=0,tr=null,p=null,m=null,dxSeed=0,dxCount=0,adx=null,history=[];
 for(let i=0;i<rows.length;i++){
  if(i===0||rows[i].t-rows[i-1].t!==FOUR){trSeed=pSeed=mSeed=count=dxSeed=dxCount=0;tr=p=m=adx=null;history=[];continue;}
  const a=rows[i],b=rows[i-1],u=a.h-b.h,d=b.l-a.l,pdm=u>d&&u>0?u:0,mdm=d>u&&d>0?d:0,range=Math.max(a.h-a.l,Math.abs(a.h-b.c),Math.abs(a.l-b.c));
  if(tr===null){trSeed+=range;pSeed+=pdm;mSeed+=mdm;if(++count===14){tr=trSeed;p=pSeed;m=mSeed;}}
  else{tr=tr-tr/14+range;p=p-p/14+pdm;m=m-m/14+mdm;}
  if(tr===null||tr<=0)continue;
  const plus=100*p/tr,minus=100*m/tr,dx=plus+minus?100*Math.abs(plus-minus)/(plus+minus):0;
  if(adx===null){dxSeed+=dx;if(++dxCount===14)adx=dxSeed/14;}else adx=(adx*13+dx)/14;
  const av=tr/14,prior=history.length===20?history.reduce((s,x)=>s+x,0)/20:null,rel=prior>0?av/prior:null;
  history.push(av);if(history.length>20)history.shift();
  if(adx===null||rel===null)continue;
  const trend=adx>=25?(plus>minus?"trend_up":minus>plus?"trend_down":"trend_flat"):"sideways";
  out[i]=trend+"_"+(rel>=1.03032?"high_vol":"low_vol");
 }
 return out;
}
function hashSeed(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function makeRng(seed){let a=seed>>>0;return()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function lowerCandidate(a,v){let l=0,h=a.length;while(l<h){const m=(l+h)>>>1;if(a[m].signalIndex<v)l=m+1;else h=m;}return l;}
function logAdd(a,b){if(a===-Infinity)return b;if(b===-Infinity)return a;const m=Math.max(a,b);return m+Math.log(Math.exp(a-m)+Math.exp(b-m));}
function buildScheduleModel(candidates,target,h,count){
 const n=candidates.length,next=new Int32Array(n);
 for(let i=n-1;i>=0;i--)next[i]=lowerCandidate(candidates,candidates[i].signalIndex+h);
 const ways=Array.from({length:count+1},()=>new Float64Array(n+1));
 for(let i=0;i<=n;i++)ways[count][i]=0;
 for(let k=count-1;k>=0;k--){ways[k][n]=-Infinity;for(let i=n-1;i>=0;i--){const take=!target||candidates[i].label===target[k]?ways[k+1][next[i]]:-Infinity;ways[k][i]=logAdd(ways[k][i+1],take);}}
 if(!Number.isFinite(ways[0][0]))throw Error("No feasible random schedule matching the actual trade sequence");
 return{n,count,target,next,ways};
}
function drawSchedule(candidates,model,rng){
 const out=[];let i=0,k=0;
 while(k<model.count){if(i>=model.n)throw Error("Random schedule exhausted");const total=model.ways[k][i],take=!model.target||candidates[i].label===model.target[k]?model.ways[k+1][model.next[i]]:-Infinity,p=take===-Infinity?0:Math.exp(take-total);if(rng()<p){out.push(candidates[i]);i=model.next[i];k++;}else i++;}
 return out;
}
function compoundTrades(trades){let x=1;for(const t of trades)x*=1+t.netReturn;return x-1;}
function randomSummary(values,actual){return{simulations:values.length,median:pct(values,.5),p05:pct(values,.05),p95:pct(values,.95),upperTailPValue:(values.filter(x=>x>=actual).length+1)/(values.length+1),actualBeatsRandom95th:actual>pct(values,.95)};}

await mkdir(OUT,{recursive:true});const all=[],ledger=[],missing=[];
for(const symbol of SYMBOLS){let rows;try{rows=parseCsv(await readFile(join(DATA,symbol+"_4H_Binance.csv"),"utf8"));}catch(e){missing.push({symbol,error:String(e)});continue;}if(rows.length<500)throw Error(symbol+" insufficient candles");const atr=atr14(rows),regimeLabels=calculateRegimeLabels(rows);
 for(const n of LOOKBACKS)for(const direction of ["UP","DOWN"]){const events=detect(rows,n,direction);
  for(const split of SPLITS){const b=bounds(rows,split);if(!b)continue;const eligible=events.filter(e=>e.signalIndex>=b.first&&e.signalIndex<=b.last-48&&contiguous(rows,e.signalIndex-1,e.signalIndex+48));
   for(const h of HORIZONS)for(const slipBps of SLIPS){const slip=slipBps/10000,base=makeTrades(rows,eligible,b,h,atr,slip,3,false),actualStarts=base.map(t=>({signalIndex:t.signalIndex}));
    const pairedBase=actualStarts.map(e=>oneTrade(rows,e,h,3,atr,slip,false)).filter(Boolean);
    const pairedRegimes=actualStarts.map(e=>regimeLabels[e.signalIndex]??"unclassified");
    const candidates=[];if(split.name==="validation")for(let ci=Math.max(b.first,n,1);ci<=b.last-h;ci++)if(Number.isFinite(atr[ci])&&contiguous(rows,ci-n,ci)&&contiguous(rows,ci-1,ci+h))candidates.push({signalIndex:ci,label:regimeLabels[ci]??"unclassified"});
    let randomModels=null;if(split.name==="validation"&&actualStarts.length){randomModels={unconditional:buildScheduleModel(candidates,null,h,actualStarts.length),regimeMatched:buildScheduleModel(candidates,pairedRegimes,h,actualStarts.length)};}
    const randomSchedules={unconditional:[],regimeMatched:[]};if(randomModels){const rngU=makeRng(hashSeed([symbol,n,direction,split.name,h,"unconditional"].join("|"))),rngR=makeRng(hashSeed([symbol,n,direction,split.name,h,"regime"].join("|")));for(let rep=0;rep<1000;rep++){randomSchedules.unconditional.push(drawSchedule(candidates,randomModels.unconditional,rngU));randomSchedules.regimeMatched.push(drawSchedule(candidates,randomModels.regimeMatched,rngR));}}
    for(const k of MULTIPLIERS){const tr=makeTrades(rows,eligible,b,h,atr,slip,k,true),pairedTrail=actualStarts.map(e=>oneTrade(rows,e,h,k,atr,slip,true)).filter(Boolean),fixedScheduleMetrics=metrics(pairedTrail,rows,b,slip),randomBenchmark={};
     if(split.name==="validation")for(const type of ["unconditional","regimeMatched"]){const dist=randomSchedules[type].map(schedule=>compoundTrades(schedule.map(e=>oneTrade(rows,e,h,k,atr,slip,true)).filter(Boolean)));randomBenchmark[type]=randomSummary(dist,fixedScheduleMetrics.compoundedReturn);}
     const row={symbol,lookback:n,direction,split:split.name,horizonBars:h,slippageBpsPerSide:slipBps,multiplier:k,baseline:metrics(base,rows,b,slip),trailing:metrics(tr,rows,b,slip),fixedScheduleTrailing:fixedScheduleMetrics,randomBenchmark,pairedEventBootstrap:blockBootstrapDiff(pairedBase,pairedTrail,[symbol,n,direction,split.name,h,slipBps,k].join("|"))};
     all.push(row);
     if(split.name==="validation"&&slipBps===1)for(let i=0;i<pairedTrail.length;i++)ledger.push({symbol,lookback:n,direction,signalIndex:pairedTrail[i].signalIndex,signalTime:pairedTrail[i].signalTime,entryTime:pairedTrail[i].entryTime,horizonBars:h,multiplier:k,netReturn:pairedTrail[i].netReturn,exitReason:pairedTrail[i].exitReason,holdBars:pairedTrail[i].holdBars});
    }
   }
  }
 }
}
if(missing.length)throw Error("Missing symbols: "+JSON.stringify(missing));
const report={generatedAt:new Date().toISOString(),status:"completed",method:{feePerSide:FEE,slippageBpsPerSide:SLIPS,multipliers:MULTIPLIERS,atr:"Wilder ATR(14), reset after missing 4H candles",initialStop:"Entry open minus multiplier times ATR(14) from completed signal candle",trailingStop:"Highest high since entry minus multiplier times completed-candle ATR(14); ratcheted upward only; each close-updated stop becomes active next candle",execution:"Gap below stop fills at next candle open; otherwise low touching stop fills at stop; adverse slippage and fees applied; no same-candle high/low look-ahead",fallback:"If no stop triggers, close at 24/48 entry-candle horizon",splits:"Fixed chronological train/validation/exposed recent splits with 48-bar purge; recent is not holdout",bootstrap:"Paired circular moving-block bootstrap over the same non-overlapping fixed-horizon baseline signal schedule; 2,000 resamples",randomBenchmark:"1,000 unconditional and 1,000 regime-sequence-matched random schedules per validation market/lookback/direction/horizon; exact baseline trade count, holding horizon, non-overlap and gap exclusions. Trailing exits are applied to each random schedule. This benchmark uses the fixed baseline signal count and does not add extra entries after early stop-outs.",limitations:["This is a Chandelier-style trade-anchored ratcheted variant, not the exact standard rolling 22/3.0 implementation.","The 1,000-schedule random benchmark is a first-pass screen; increase to 5,000 for any configuration near the 95th percentile before drawing a conclusion.","The matched random schedules preserve the chronological regime-label sequence of the fixed-horizon actual schedule, using ADX(14), DI direction and relative ATR(14) with the previously fixed 1.03032 threshold.","Dynamic trailing portfolio results may accept additional later signals after an early stop; random comparisons deliberately use the same fixed baseline signal schedule to isolate exit quality, so they do not validate the dynamic re-entry benefit.","No stop multiplier or exit rule is approved for the indicator."]},missingSymbols:missing,results:all,eventLedger:ledger};
await writeFile(join(OUT,"trailing-exit-results.json"),JSON.stringify(report,null,2));
const summary=all.map(x=>({symbol:x.symbol,lookback:x.lookback,direction:x.direction,split:x.split,horizonBars:x.horizonBars,slippageBpsPerSide:x.slippageBpsPerSide,multiplier:x.multiplier,baselineTrades:x.baseline.trades,baselineReturn:x.baseline.compoundedReturn,baselineMaxDD:x.baseline.maxDrawdown,trailingTrades:x.trailing.trades,trailingReturn:x.trailing.compoundedReturn,trailingMaxDD:x.trailing.maxDrawdown,stopRate:x.trailing.stopRate,medianHoldBars:x.trailing.medianHoldBars,pairedMeanDifference:x.pairedEventBootstrap.meanDifference,pairedCiLow:x.pairedEventBootstrap.ci95?.[0]??null,pairedCiHigh:x.pairedEventBootstrap.ci95?.[1]??null,bootstrapPositiveShare:x.pairedEventBootstrap.positiveShare}));
const cols=Object.keys(summary[0]||{});await writeFile(join(OUT,"trailing-exit-summary.csv"),[cols.join(","),...summary.map(x=>cols.map(k=>x[k]??"").join(","))].join("\n")+"\n");
await writeFile(join(OUT,"trailing-exit-event-ledger.json"),JSON.stringify({generatedAt:report.generatedAt,events:ledger},null,2));
console.log(JSON.stringify({status:"completed",resultRows:all.length,validationEventLedgerRows:ledger.length,missingSymbols:missing},null,2));
