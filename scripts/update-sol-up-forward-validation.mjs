// Locked prospective forward-validation data collector and ledger.
// Candidate: SOLUSDT 4H, first close above prior 20-bar high, next open,
// exit at close of the 48th entry candle. Spot-long continuation only.
// No orders, account access, keys, or real capital are used.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd();
const BASELINE_FILE = join(ROOT, "market-data", "SOLUSDT_4H_Binance.csv");
const FORWARD_DIR = join(ROOT, "market-data", "forward-validation");
const FORWARD_FILE = join(FORWARD_DIR, "SOLUSDT_4H_forward.csv");
const OUT_DIR = join(ROOT, "research-results", "forward-validation");
const SYMBOL = "SOLUSDT";
const INTERVAL_MS = 4 * 60 * 60 * 1000;
const LOOKBACK = 20;
const HORIZON = 48;
const FEE_PER_SIDE = 0.001;
const SLIPPAGE_BPS = [1, 5];
const FIXED_BASELINE_END = Date.parse("2026-12-21T00:00:00Z");

function parseCsv(text) {
  return text.trim().split(/\r?\n/).slice(1).filter(Boolean).map(line => {
    const c = line.match(/(".*?"|[^,]+)(?=,|$)/g).map(v => v.replace(/^"|"$/g, ""));
    const t = Date.parse(c[0]);
    return { t, open:+c[1], high:+c[2], low:+c[3], close:+c[4], volume:+c[5],
      closeTime:Date.parse(c[6]), quoteVolume:+c[7], trades:+c[8] };
  }).filter(r => Number.isFinite(r.t) && [r.open,r.high,r.low,r.close].every(x => Number.isFinite(x) && x>0));
}
function iso7(ms) { return new Date(ms).toISOString().replace(".000Z", ".0000000+00:00"); }
function csvRow(k) {
  const vals=[iso7(k[0]),k[1],k[2],k[3],k[4],k[5],iso7(k[6]),k[7],k[8]];
  return vals.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",");
}
function contiguous(rows,a,b) {
  for(let i=a+1;i<=b;i++) if(rows[i].t-rows[i-1].t!==INTERVAL_MS) return false;
  return true;
}
function signals(rows) {
  const out=[]; let armed=true;
  for(let i=LOOKBACK;i<rows.length;i++) {
    if(!contiguous(rows,i-LOOKBACK,i)) { armed=true; continue; }
    let upper=-Infinity;
    for(let j=i-LOOKBACK;j<i;j++) upper=Math.max(upper,rows[j].high);
    if(rows[i].close<=upper) armed=true;
    else if(armed) { out.push({signalIndex:i,boundary:upper}); armed=false; }
  }
  return out;
}
function round(x,d=8) { return Number.isFinite(x)?Number(x.toFixed(d)):null; }

const baselineText=await readFile(BASELINE_FILE,"utf8");
const baseline=parseCsv(baselineText);
if(!baseline.length) throw Error("Baseline SOL data is empty.");
const actualBaselineEnd=baseline[baseline.length-1].t;
if(actualBaselineEnd!==FIXED_BASELINE_END) {
  throw Error("Immutable baseline anchor mismatch. Expected "+new Date(FIXED_BASELINE_END).toISOString()+
    " but repository baseline ends "+new Date(actualBaselineEnd).toISOString()+". Refusing to shift the forward-test boundary.");
}
await mkdir(FORWARD_DIR,{recursive:true});
let forward=[];
try { forward=parseCsv(await readFile(FORWARD_FILE,"utf8")); } catch {}
const lastKnown=forward.length?forward[forward.length-1].t:FIXED_BASELINE_END;
const startTime=Math.max(FIXED_BASELINE_END+INTERVAL_MS,lastKnown+INTERVAL_MS);
const url="https://data-api.binance.vision/api/v3/klines?symbol="+SYMBOL+"&interval=4h&startTime="+startTime+"&limit=1000";
const response=await fetch(url,{headers:{"Accept":"application/json"}});
if(!response.ok) throw Error("Binance public kline endpoint returned HTTP "+response.status);
const payload=await response.json();
if(!Array.isArray(payload)) throw Error("Unexpected Binance kline response.");
const now=Date.now();
const fresh=payload.filter(k=>Array.isArray(k)&&k.length>=9&&Number.isFinite(Number(k[0]))&&Number(k[6])<now)
  .map(k=>({k,t:Number(k[0])}))
  .filter(x=>x.t>lastKnown)
  .sort((a,b)=>a.t-b.t);
for(const x of fresh) {
  const prev=forward.length?forward[forward.length-1].t:FIXED_BASELINE_END;
  if(x.t-prev!==INTERVAL_MS) throw Error("4H forward-data gap detected between "+new Date(prev).toISOString()+" and "+new Date(x.t).toISOString()+". Data was not appended.");
  forward.push({t:x.t,open:+x.k[1],high:+x.k[2],low:+x.k[3],close:+x.k[4],volume:+x.k[5],closeTime:+x.k[6],quoteVolume:+x.k[7],trades:+x.k[8]});
}
if(fresh.length) {
  const header='"OpenTime","Open","High","Low","Close","Volume","CloseTime","QuoteVolume","Trades"';
  const body=forward.map(r=>csvRow([r.t,r.open,r.high,r.low,r.close,r.volume,r.closeTime,r.quoteVolume,r.trades])).join("\n");
  await writeFile(FORWARD_FILE,header+"\n"+body+"\n");
}
const rows=[...baseline,...forward];
const allSignals=signals(rows).filter(e=>rows[e.signalIndex].t>FIXED_BASELINE_END);
const ledger=[]; const completed=[];
let busyUntil=-1;
for(const e of allSignals) {
  const i=e.signalIndex, entryIndex=i+1, exitIndex=entryIndex+HORIZON-1;
  const signalTime=new Date(rows[i].t).toISOString();
  if(i<busyUntil) {
    ledger.push({signalTime,boundary:round(e.boundary),status:"ignored_position_open"});
    continue;
  }
  if(entryIndex>=rows.length) {
    ledger.push({signalTime,boundary:round(e.boundary),status:"awaiting_entry_candle"});
    continue;
  }
  if(!contiguous(rows,i-1,Math.min(exitIndex,rows.length-1))) {
    ledger.push({signalTime,boundary:round(e.boundary),status:"invalid_gap"});
    continue;
  }
  if(exitIndex>=rows.length) {
    ledger.push({signalTime,boundary:round(e.boundary),status:"open_trade_waiting_for_48th_candle_close",
      entryTime:new Date(rows[entryIndex].t).toISOString(),entryPrice:rows[entryIndex].open,
      expectedExitTime:new Date(rows[exitIndex].t).toISOString()});
    busyUntil=exitIndex;
    continue;
  }
  const trade={signalTime,entryTime:new Date(rows[entryIndex].t).toISOString(),
    exitTime:new Date(rows[exitIndex].t).toISOString(),signalClose:rows[i].close,
    breakoutBoundary:e.boundary,entryPrice:rows[entryIndex].open,exitPrice:rows[exitIndex].close,
    grossReturn:rows[exitIndex].close/rows[entryIndex].open-1,status:"closed"};
  completed.push(trade);
  ledger.push({...trade,status:"closed"});
  busyUntil=exitIndex;
}
const scenarios=completed.map(t=>{
  const results={...t};
  for(const slipBps of SLIPPAGE_BPS) {
    const slip=slipBps/10000;
    const factor=(t.exitPrice/t.entryPrice)*(1-FEE_PER_SIDE)**2*(1-slip)/(1+slip);
    results["netReturn_"+slipBps+"bpsPerSide"]=factor-1;
  }
  return results;
});
function portfolioMetrics(trades,slipBps) {
  const slip=slipBps/10000;
  let equity=1,peak=1,maxDD=0;
  const returns=[];
  for(const t of trades) {
    const factor=(t.exitPrice/t.entryPrice)*(1-FEE_PER_SIDE)**2*(1-slip)/(1+slip);
    const r=factor-1; returns.push(r); equity*=factor; peak=Math.max(peak,equity);
    maxDD=Math.min(maxDD,equity/peak-1);
  }
  const sorted=[...returns].sort((a,b)=>a-b);
  const median=sorted.length===0?null:sorted.length%2===1?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
  return {trades:trades.length,winRate:returns.length?returns.filter(x=>x>0).length/returns.length:null,
    medianNetTradeReturn:median,compoundedNetReturn:equity-1,maxDrawdownAtTradeCloses:maxDD};
}
const report={
  generatedAt:new Date().toISOString(),
  status:completed.length?"forward_observations_available":"collecting_forward_data",
  candidate:{symbol:SYMBOL,timeframe:"4H",direction:"UP spot-long continuation",donchianLookback:LOOKBACK,
    signal:"First completed candle close above the previous 20-candle high; one signal until close returns inside.",
    entry:"Next 4H candle open",exit:"Close of the 48th entry candle",holdingBars:HORIZON,
    feePerSide:FEE_PER_SIDE,slippageBpsPerSide:SLIPPAGE_BPS},
  immutableBoundary:{baselineLastCandleOpenTime:new Date(FIXED_BASELINE_END).toISOString(),
    firstEligibleForwardCandleOpenTime:new Date(FIXED_BASELINE_END+INTERVAL_MS).toISOString()},
  data:{baselineCandles:baseline.length,forwardCandles:forward.length,
    lastForwardCandleOpenTime:forward.length?new Date(forward[forward.length-1].t).toISOString():null,
    newlyCollectedClosedCandles:fresh.length},
  signalLedger:ledger,
  closedTrades:scenarios,
  metrics:Object.fromEntries(SLIPPAGE_BPS.map(s=>[s+"bpsPerSide",portfolioMetrics(completed,s)])),
  limitations:["Prospective sample is not yet large enough to establish an edge.",
    "Drawdown shown here is measured at trade closes, not intratrade marks; it is not a complete risk estimate.",
    "This first ledger records all detected post-boundary signals and flags signals skipped while a position is open.",
    "Regime-matched random comparison and uncertainty intervals are deliberately withheld until a meaningful forward sample exists; no interim rule tuning is permitted.",
    "No stop, target, or position-sizing rule is included in this entry-timing experiment.",
    "Public OHLCV candles do not model actual fills, queue position, or intrabar execution."]
};
await mkdir(OUT_DIR,{recursive:true});
await writeFile(join(OUT_DIR,"sol-up-forward-validation.json"),JSON.stringify(report,null,2));
const csvCols=["signalTime","entryTime","exitTime","signalClose","breakoutBoundary","entryPrice","exitPrice","grossReturn","netReturn_1bpsPerSide","netReturn_5bpsPerSide","status"];
const csv=[csvCols.join(","),...ledger.map(r=>csvCols.map(k=>r[k]??"").join(","))].join("\n")+"\n";
await writeFile(join(OUT_DIR,"sol-up-forward-signal-ledger.csv"),csv);
console.log(JSON.stringify({status:report.status,newlyCollectedClosedCandles:fresh.length,
  forwardCandles:forward.length,signals:ledger.length,closedTrades:completed.length,
  lastForwardCandleOpenTime:report.data.lastForwardCandleOpenTime},null,2));
