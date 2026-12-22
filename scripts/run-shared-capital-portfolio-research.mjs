// Shared-capital portfolio simulator. Historical Binance Spot 4H data only.
import{readFile,mkdir,writeFile}from"node:fs/promises";import{join}from"node:path";
const DATA=join(process.cwd(),"market-data"),OUT=join(process.cwd(),"research-results","shared-capital-portfolio");
const SYMBOLS=["BTCUSDT","ETHUSDT","SOLUSDT","BNBUSDT"],LOOKBACKS=[20,40,55,80],HORIZONS=[24,48],CAPS=[.25,.5,.75,1],THROTTLES=[null,.10,.15,.20],SLIPS=[1,5],FEE=.001,FOUR=14400000;
const SPLITS=[{name:"train",start:"2017-01-01T00:00:00Z",end:"2023-03-27T16:00:00Z"},{name:"validation",start:"2023-03-27T20:00:00Z",end:"2025-02-06T19:59:59Z"},{name:"previously_exposed_recent",start:"2025-02-06T20:00:00Z",end:"2100-01-01T00:00:00Z"}];
function parse(s){const a=s.trim().split(/\r?\n/),r=[];for(let i=1;i<a.length;i++){const c=a[i].split(",").map(x=>x.replace(/^"|"$/g,""));const t=Date.parse(c[0]),o=+c[1],h=+c[2],l=+c[3],cl=+c[4],v=+c[5];if([t,o,h,l,cl,v].every(Number.isFinite)&&o>0&&h>0&&l>0&&cl>0)r.push({t,o,h,l,c:cl,v});}return r.sort((x,y)=>x.t-y.t);}
function contiguous(r,a,b){if(a<0||b>=r.length)return false;for(let i=a+1;i<=b;i++)if(r[i].t-r[i-1].t!==FOUR)return false;return true;}
function bounds(r,s){const a=Date.parse(s.start),z=Date.parse(s.end),f=r.findIndex(x=>x.t>=a);if(f<0||r[f].t>z)return null;let l=f;while(l+1<r.length&&r[l+1].t<=z)l++;return l>f?{first:f,last:l}:null;}
function detect(r,n){const out=[];let armed=true;for(let i=n;i<r.length;i++){if(!contiguous(r,i-n,i)){armed=true;continue;}let hi=-Infinity;for(let j=i-n;j<i;j++)hi=Math.max(hi,r[j].h);if(r[i].c<=hi){armed=true;continue;}if(armed){out.push({i,boundary:hi});armed=false;}}return out;}
function buildSchedule(r,events,b,h){const out=[];let busy=-1,overlapSkipped=0,gapSkipped=0;for(const e of events){const i=e.i;if(i<b.first||i>b.last-h)continue;if(i<busy){overlapSkipped++;continue;}const entry=i+1,exit=entry+h-1;if(!contiguous(r,i-1,exit)){gapSkipped++;continue;}out.push({symbol:null,signalIndex:i,entryIndex:entry,exitIndex:exit,entryTime:r[entry].t,exitTime:r[exit].t});busy=exit;}return{trades:out,overlapSkipped,gapSkipped};}
function makePortfolioContext(data,boundsBySymbol){const timeline=[...new Set(data.flatMap(x=>x.rows.slice(boundsBySymbol[x.symbol].first,boundsBySymbol[x.symbol].last+1).map(r=>r.t)))].sort((a,b)=>a-b);return{timeline,indexMaps:new Map(data.map(x=>[x.symbol,new Map(x.rows.map((r,i)=>[r.t,i]))])),dataMap:new Map(data.map(x=>[x.symbol,x]))};}
function portfolioSim(data,schedules,boundsBySymbol,cap,throttle,slip,ctx){const timeline=ctx.timeline,indexMaps=ctx.indexMaps,dataMap=ctx.dataMap;const entries=new Map();for(const x of data)for(const t of schedules[x.symbol].trades){if(!entries.has(t.entryTime))entries.set(t.entryTime,[]);entries.get(t.entryTime).push({...t,symbol:x.symbol});}
let cash=1,peak=1,maxDD=0,throttled=false,accepted=0,unfilled=0,exposureSum=0,exposureN=0,maxExposure=0,aboveCapBars=0,tradeCounts=Object.fromEntries(SYMBOLS.map(s=>[s,0])),position=new Map(),lastClose=new Map(),lastIndex=new Map();
for(const time of timeline){const idxBySymbol=new Map();for(const x of data){const i=indexMaps.get(x.symbol).get(time);if(i!==undefined){idxBySymbol.set(x.symbol,i);lastIndex.set(x.symbol,i);lastClose.set(x.symbol,x.rows[i].c);}}
let equityOpen=cash,totalGross=0,assetGross={};for(const [sym,p]of position){const i=idxBySymbol.get(sym),price=i!==undefined?dataMap.get(sym).rows[i].o:(lastClose.get(sym)??p.lastPrice);const gross=p.qty*price;totalGross+=gross;assetGross[sym]=gross;equityOpen+=gross*(1-slip/10000)*(1-FEE);}
const candidates=(entries.get(time)||[]).filter(t=>!position.has(t.symbol));let totalCapacity=Math.max(0,Math.min(cap*equityOpen-totalGross,cash*(1-FEE)/(1+slip/10000)));const assetLimit=(throttled ? .125 : .25)*equityOpen;
const share=candidates.length?totalCapacity/candidates.length:0;for(const t of candidates){const x=dataMap.get(t.symbol),i=idxBySymbol.get(t.symbol);if(i===undefined){unfilled++;continue;}const open=x.rows[i].o,remaining=Math.max(0,assetLimit-(assetGross[t.symbol]||0)),gross=Math.min(share,remaining,cash*(1-FEE)/(1+slip/10000));if(gross>1e-10){const spend=gross*(1+slip/10000)/(1-FEE),qty=gross/open;cash-=spend;position.set(t.symbol,{qty,exitIndex:t.exitIndex,lastPrice:open});assetGross[t.symbol]=(assetGross[t.symbol]||0)+gross;totalGross+=gross;totalCapacity-=gross;accepted++;tradeCounts[t.symbol]++;}else unfilled++;}
let equityClose=cash,grossClose=0;for(const [sym,p]of [...position]){const x=dataMap.get(sym),i=idxBySymbol.get(sym),price=i!==undefined?x.rows[i].c:(lastClose.get(sym)??p.lastPrice);p.lastPrice=price;const gross=p.qty*price;grossClose+=gross;equityClose+=gross*(1-slip/10000)*(1-FEE);if(i!==undefined&&i===p.exitIndex){cash+=gross*(1-slip/10000)*(1-FEE);position.delete(sym);equityClose=cash+([...position].reduce((sum,[s,q])=>{const ix=idxBySymbol.get(s),pr=ix!==undefined?dataMap.get(s).rows[ix].c:(lastClose.get(s)??q.lastPrice);return sum+q.qty*pr*(1-slip/10000)*(1-FEE);},0));}}
grossClose=0;for(const [sym,p]of position){const i=idxBySymbol.get(sym),price=i!==undefined?dataMap.get(sym).rows[i].c:(lastClose.get(sym)??p.lastPrice);grossClose+=p.qty*price;}const exposure=equityClose>0?grossClose/equityClose:0;exposureSum+=exposure;exposureN++;maxExposure=Math.max(maxExposure,exposure);if(exposure>cap+1e-9)aboveCapBars++;peak=Math.max(peak,equityClose);maxDD=Math.min(maxDD,equityClose/peak-1);if(throttle!==null&&!throttled&&equityClose/peak-1<=-throttle)throttled=true;else if(throttled&&equityClose>=peak*.95)throttled=false;}
return{finalEquity:cash,compoundedReturn:cash-1,maxDrawdown:maxDD,acceptedTrades:accepted,unfilledSignals:unfilled,averageExposure:exposureN?exposureSum/exposureN:0,maximumExposure:maxExposure,barsAboveEntryCap:aboveCapBars,tradeCounts,overlapSkipped:Object.values(schedules).reduce((s,x)=>s+x.overlapSkipped,0),gapSkipped:Object.values(schedules).reduce((s,x)=>s+x.gapSkipped,0),throttleThreshold:throttle,throttledAtEnd:throttled};}
function quant(a,p){if(!a.length)return null;const z=[...a].sort((x,y)=>x-y),k=(z.length-1)*p,i=Math.floor(k);return z[i]+(z[Math.ceil(k)]-z[i])*(k-i);}
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=seed>>>0;return()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function logAdd(a,b){if(a===-Infinity)return b;if(b===-Infinity)return a;const m=Math.max(a,b);return m+Math.log(Math.exp(a-m)+Math.exp(b-m));}
function lower(a,v){let l=0,h=a.length;while(l<h){const m=(l+h)>>>1;if(a[m].i<v)l=m+1;else h=m;}return l;}
function calculateRegimes(r){const out=Array(r.length).fill(null);let trSeed=0,pSeed=0,mSeed=0,seed=0,tr=null,p=null,m=null,dxSeed=0,dxCount=0,adx=null,history=[];for(let i=0;i<r.length;i++){if(i===0||r[i].t-r[i-1].t!==FOUR){trSeed=pSeed=mSeed=seed=dxSeed=dxCount=0;tr=p=m=adx=null;history=[];continue;}const a=r[i],b=r[i-1],u=a.h-b.h,d=b.l-a.l,pdm=u>d&&u>0?u:0,mdm=d>u&&d>0?d:0,range=Math.max(a.h-a.l,Math.abs(a.h-b.c),Math.abs(a.l-b.c));if(tr===null){trSeed+=range;pSeed+=pdm;mSeed+=mdm;if(++seed===14){tr=trSeed;p=pSeed;m=mSeed;}}else{tr=tr-tr/14+range;p=p-p/14+pdm;m=m-m/14+mdm;}if(tr===null||tr<=0)continue;const pd=100*p/tr,md=100*m/tr,dx=pd+md?100*Math.abs(pd-md)/(pd+md):0;if(adx===null){dxSeed+=dx;if(++dxCount===14)adx=dxSeed/14;}else adx=(adx*13+dx)/14;const av=tr/14,prior=history.length===20?history.reduce((x,y)=>x+y,0)/20:null,rel=prior>0?av/prior:null;history.push(av);if(history.length>20)history.shift();if(adx===null||rel===null)continue;const trend=adx>=25?(pd>md?"trend_up":md>pd?"trend_down":"trend_flat"):"sideways";out[i]=trend+"_"+(rel>=1.03032?"high_vol":"low_vol");}return out;}
function randomModel(r,b,n,h,count,labels,target){
const candidates=[];
const blockMs=28*24*60*60*1000;
for(let i=Math.max(b.first,n);i<=b.last-h;i++){
 if(contiguous(r,i-n,i)&&contiguous(r,i-1,i+h)){
  candidates.push({i,label:labels[i]??null,blockId:Math.floor(r[i].t/blockMs)});
 }
}
const N=candidates.length,next=new Int32Array(N);
for(let i=N-1;i>=0;i--)next[i]=lower(candidates,candidates[i].i+h);
const ways=Array.from({length:count+1},()=>new Float64Array(N+1));
for(let i=0;i<=N;i++)ways[count][i]=0;
for(let k=count-1;k>=0;k--){
 ways[k][N]=-Infinity;
 for(let i=N-1;i>=0;i--){
  const match=target[k]&&candidates[i].blockId===target[k].blockId&&(target[k].regime===null||candidates[i].label===target[k].regime);
  const take=match?ways[k+1][next[i]]:-Infinity;
  ways[k][i]=logAdd(ways[k][i+1],take);
 }
}
return Number.isFinite(ways[0][0])?{candidates,next,ways,count,target,logFeasibleSchedules:ways[0][0],candidateCount:N}:{status:"no_feasible_schedule",count,candidateCount:N};
}
function drawRandomSchedule(model,rows,h,seed){
const rand=rng(seed),out=[];
let i=0,k=0;
while(k<model.count){
 const total=model.ways[k][i],candidate=model.candidates[i];
 const match=model.target[k]&&candidate.blockId===model.target[k].blockId&&(model.target[k].regime===null||candidate.label===model.target[k].regime);
 const take=match?model.ways[k+1][model.next[i]]:-Infinity;
 const p=take===-Infinity?0:Math.exp(take-total);
 if(rand()<p){
  const si=candidate.i,entry=si+1,exit=entry+h-1;
  out.push({signalIndex:si,entryIndex:entry,exitIndex:exit,entryTime:rows[entry].t,exitTime:rows[exit].t});
  i=model.next[i];k++;
 }else i++;
}
return{trades:out,overlapSkipped:0,gapSkipped:0};
}
function portfolioRandom(data,lookback,h,split,boundsBySymbol,actualSchedules,capActuals,ctx){
const types=["block_regime_matched"],output=[],diagnostics=[];
const blockMs=28*24*60*60*1000,REPS=5000;
for(const type of types){
 const models={},targets={},assetDiagnostics={};
 let unavailable=null;
 for(const x of data){
  const actual=actualSchedules[x.symbol].trades;
  const target=actual.map(t=>({blockId:Math.floor(x.rows[t.signalIndex].t/blockMs),regime:type==="block_regime_matched"?x.regimes[t.signalIndex]:null}));
  if(type==="block_regime_matched"&&target.some(v=>!v.regime)){unavailable={status:"missing_actual_regime_label",symbol:x.symbol};break;}
  targets[x.symbol]=target;
  const model=randomModel(x.rows,boundsBySymbol[x.symbol],lookback,h,actual.length,x.regimes,target);
  if(model.status){unavailable={...model,symbol:x.symbol};break;}
  models[x.symbol]=model;
  const counts={};
  for(const t of target){const k=t.blockId+"|"+(t.regime??"any_regime");counts[k]=(counts[k]||0)+1;}
  assetDiagnostics[x.symbol]={actualTradeCount:actual.length,candidateCount:model.candidateCount,logFeasibleSchedules:model.logFeasibleSchedules,blockTradeCounts:counts};
 }
 if(unavailable){
  diagnostics.push({split:split.name,lookback,horizonBars:h,randomType:type,status:"unavailable",reason:unavailable});
  for(const cap of CAPS)for(const slip of SLIPS)output.push({split:split.name,lookback,horizonBars:h,randomType:type,portfolioCap:cap,slippageBpsPerSide:slip,status:"unavailable",reason:unavailable});
  continue;
 }
 const dist={};
 for(const cap of CAPS)for(const slip of SLIPS)dist[cap+"|"+slip]={returns:[],drawdowns:[]};
 const seen=new Set();let exactActualSchedules=0,displacementTotal=0,displacementCount=0;
 for(let rep=0;rep<REPS;rep++){
  const schedules={},parts=[];let exact=true;
  for(const x of data){
   const seed=hash([type,split.name,lookback,h,x.symbol,rep].join("|"));
   const randomized=drawRandomSchedule(models[x.symbol],x.rows,h,seed);
   schedules[x.symbol]=randomized;
   const actual=actualSchedules[x.symbol].trades;
   for(let j=0;j<randomized.trades.length;j++){
    const rt=randomized.trades[j],at=actual[j];
    if(rt.signalIndex!==at.signalIndex)exact=false;
    displacementTotal+=Math.abs(rt.signalIndex-at.signalIndex);displacementCount++;
   }
   parts.push(x.symbol+":"+randomized.trades.map(t=>t.signalIndex).join(","));
  }
  if(exact)exactActualSchedules++;
  seen.add(parts.join("|"));
  for(const cap of CAPS)for(const slip of SLIPS){
   const m=portfolioSim(data,schedules,boundsBySymbol,cap,null,slip,ctx),z=dist[cap+"|"+slip];
   z.returns.push(m.compoundedReturn);z.drawdowns.push(m.maxDrawdown);
  }
 }
 const diag={split:split.name,lookback,horizonBars:h,randomType:type,status:"completed",blockLengthDays:28,utcAlignment:"Unix epoch UTC; fixed 28-day blocks",simulations:REPS,uniqueJointSchedules:seen.size,duplicateJointSchedules:REPS-seen.size,exactActualJointScheduleCount:exactActualSchedules,meanAbsoluteSignalDisplacementBars:displacementCount?displacementTotal/displacementCount:null,assetDiagnostics};
 diagnostics.push(diag);
 for(const cap of CAPS)for(const slip of SLIPS){
  const z=dist[cap+"|"+slip],actual=capActuals[cap+"|"+slip];
  output.push({split:split.name,lookback,horizonBars:h,randomType:type,portfolioCap:cap,slippageBpsPerSide:slip,status:"completed",simulations:REPS,matchedTradeCounts:Object.fromEntries(data.map(x=>[x.symbol,actualSchedules[x.symbol].trades.length])),returnP05:quant(z.returns,.05),returnMedian:quant(z.returns,.5),returnP95:quant(z.returns,.95),returnUpperTail:(z.returns.filter(v=>v>=actual.compoundedReturn).length+1)/(z.returns.length+1),drawdownP05:quant(z.drawdowns,.05),drawdownMedian:quant(z.drawdowns,.5),drawdownP95:quant(z.drawdowns,.95),actualReturn:actual.compoundedReturn,actualMaxDrawdown:actual.maxDrawdown});
 }
}
return{rows:output,diagnostics};
}
const data=[],missing=[];await mkdir(OUT,{recursive:true});for(const symbol of SYMBOLS){try{const raw=await readFile(join(DATA,symbol+"_4H_Binance.csv"),"utf8"),rows=parse(raw);if(rows.length<500)throw Error("too few candles");data.push({symbol,rows,regimes:calculateRegimes(rows)});}catch(e){missing.push({symbol,error:String(e)});}}
if(data.length!==SYMBOLS.length)throw Error("Missing market data: "+JSON.stringify(missing));
const results=[],randomBenchmarks=[],randomizationDiagnostics=[];for(const split of SPLITS){for(const n of LOOKBACKS){const allEvents={};for(const x of data)allEvents[x.symbol]=detect(x.rows,n);for(const h of HORIZONS){const schedules={},boundsBySymbol={};for(const x of data){const b=bounds(x.rows,split);if(!b)throw Error("Missing split bounds "+x.symbol+" "+split.name);boundsBySymbol[x.symbol]=b;schedules[x.symbol]=buildSchedule(x.rows,allEvents[x.symbol],b,h);}const ctx=makePortfolioContext(data,boundsBySymbol),capActuals={};for(const cap of CAPS){const throttleSet=cap===1?THROTTLES:[null];for(const throttle of throttleSet)for(const slip of SLIPS){const result=portfolioSim(data,schedules,boundsBySymbol,cap,throttle,slip,ctx);results.push({split:split.name,lookback:n,horizonBars:h,portfolioCap:cap,maxAssetAllocation:throttle !== null ? .125 : .25,drawdownThrottle:throttle,slippageBpsPerSide:slip,feePerSide:FEE,...result});if(throttle===null)capActuals[cap+"|"+slip]=result;}}if(split.name==="validation"){const randomResult=portfolioRandom(data,n,h,split,boundsBySymbol,schedules,capActuals,ctx);randomBenchmarks.push(...randomResult.rows);randomizationDiagnostics.push(...randomResult.diagnostics);}}}}
const report={generatedAt:new Date().toISOString(),status:"completed",method:{markets:SYMBOLS,lookbacks:LOOKBACKS,horizons:HORIZONS,portfolioCaps:CAPS,maxAssetAllocationPerAsset:.25,simultaneousAllocation:"Equal allocation of available gross capacity across simultaneous eligible signals, subject to per-asset and cash caps; unused capacity is not reallocated after an asset hits its cap.",entry:"UP first completed close above previous Donchian high; next candle open.",exit:"Close of 24th or 48th entry candle.",costs:"0.10% fee per side; 1 and 5 bps slippage per side.",marking:"Equity marked at each 4H close using estimated liquidation value after exit fee and slippage.",drawdownThrottle:"At cap 100% only: reduce new per-asset allocation to 12.5% at 10/15/20% portfolio drawdown; restore at within 5% of peak; no forced closes.",limitations:["Portfolio caps are entry-time constraints; actual exposure can exceed them after price movement.","Random portfolio schedules match each asset’s exact trade count, horizon, non-overlap and gap exclusions; the conditional null also matches each asset’s exact chronological regime-label sequence. 5,000 randomized joint schedules are generated per lookback and horizon; empirical tail resolution is 1/5,001 before multiplicity considerations.","Random timestamps are sampled independently across assets within the same 28-day UTC blocks and each asset's preserved regime sequence; exact intrablock cross-asset signal synchrony is not preserved.","Recent partition is exposed, not a holdout.","No portfolio cap or drawdown threshold is approved."]},missingSymbols:missing,results,randomBenchmarks,randomizationDiagnostics};
await writeFile(join(OUT,"shared-capital-portfolio-results.json"),JSON.stringify(report,null,2));
const cols=["split","lookback","horizonBars","portfolioCap","drawdownThrottle","slippageBpsPerSide","compoundedReturn","maxDrawdown","acceptedTrades","unfilledSignals","averageExposure","maximumExposure","barsAboveEntryCap","overlapSkipped","gapSkipped"];
await writeFile(join(OUT,"shared-capital-portfolio-summary.csv"),[cols.join(","),...results.map(x=>cols.map(k=>x[k]??"").join(","))].join("\n")+"\n");
console.log(JSON.stringify({status:"completed",resultRows:results.length,missingSymbols:missing},null,2));
