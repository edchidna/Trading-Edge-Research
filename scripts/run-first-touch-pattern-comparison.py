#!/usr/bin/env python3
"""Binance-archive-verified, integrity-gated first-touch pattern research."""
import calendar, csv, hashlib, io, json, math, os, time, urllib.request, urllib.error, zipfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
import numpy as np
import talib

ROOT=Path.cwd(); DATA=ROOT/"market-data"; OUT=ROOT/"research-results"/"first-touch-pattern-comparison"
SYMBOLS=["BTCUSDT","ETHUSDT","SOLUSDT","BNBUSDT"]; LOOKBACKS=[20,40,55,80]
DISTANCES=[0.5,1.0,1.5,2.0]; HORIZONS=[24,48]; BAR_MS=14_400_000; CLOSE_OFFSET=BAR_MS-1
WINDOW=6; SPACING=48
SPLITS=[
 ("train","2017-01-01T00:00:00Z","2023-03-27T16:00:00Z"),
 ("validation","2023-03-27T20:00:00Z","2025-02-06T19:59:59Z"),
 ("previously_exposed_recent","2025-02-06T20:00:00Z","2100-01-01T00:00:00Z")]
ARCHIVE="https://data.binance.vision/data/spot/monthly/klines"
SOURCE_URLS={
 "binance_archive":"https://github.com/binance/binance-public-data",
 "binance_kline_schema":"https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data",
 "talib_release":"https://github.com/TA-Lib/ta-lib-python/releases/tag/v0.6.8"}
PATTERNS={
 "harami":talib.CDLHARAMI,"hikkake":talib.CDLHIKKAKE,"engulfing":talib.CDLENGULFING,
 "hammer":talib.CDLHAMMER,"hanging_man":talib.CDLHANGINGMAN,
 "doji_star":talib.CDLDOJISTAR,"inverted_hammer":talib.CDLINVERTEDHAMMER}
BULL_ONLY={"hammer","inverted_hammer"}; BEAR_ONLY={"hanging_man"}
FIELDS=[("Open",1),("High",2),("Low",3),("Close",4),("Volume",5),("CloseTime",6),("QuoteVolume",7),("Trades",8)]

def iso_ms(s):
 d=datetime.fromisoformat(s.replace("Z","+00:00"))
 return int(d.timestamp()*1000)

def archive_ms(v):
 n=int(v); return n//1000 if n>100_000_000_000_000 else n

def dec(v):
 x=Decimal(str(v).strip())
 if not x.is_finite(): raise ValueError("non-finite decimal")
 return format(x.normalize(),"f")

def months_between(a,b):
 x=datetime.fromtimestamp(a/1000,timezone.utc); z=datetime.fromtimestamp(b/1000,timezone.utc)
 y,m=x.year,x.month
 while (y,m)<=(z.year,z.month):
  yield f"{y:04d}-{m:02d}"
  if m==12: y,m=y+1,1
  else: m+=1

def get(url):
 error=None
 for attempt in range(4):
  try:
   req=urllib.request.Request(url,headers={"User-Agent":"Trading-Edge-Research/1.0"})
   with urllib.request.urlopen(req,timeout=60) as r: return r.read()
  except urllib.error.HTTPError as e:
   if e.code==404: raise RuntimeError(f"HTTP 404 for {url}") from e
   error=e
  except Exception as e: error=e
  if attempt<3: time.sleep(1.5*(attempt+1))
 raise RuntimeError(f"download failed {url}: {error}")

def read_project(symbol):
 path=DATA/f"{symbol}_4H_Binance.csv"; raw=path.read_bytes()
 rows=[]; seen=set()
 with path.open(newline="",encoding="utf-8-sig") as f:
  reader=csv.DictReader(f)
  required={"OpenTime","Open","High","Low","Close","Volume","CloseTime","QuoteVolume","Trades"}
  if not required.issubset(set(reader.fieldnames or [])): raise RuntimeError(f"{symbol}: unexpected CSV header")
  for line,x in enumerate(reader,2):
   t=iso_ms(x["OpenTime"]); ct=iso_ms(x["CloseTime"])
   if t in seen: raise RuntimeError(f"{symbol}: duplicate OpenTime at line {line}")
   seen.add(t)
   values={k:Decimal(x[k]) for k in ("Open","High","Low","Close","Volume","QuoteVolume")}
   o,h,l,c=(float(values[k]) for k in ("Open","High","Low","Close")); v=float(values["Volume"])
   trades=int(x["Trades"])
   prices=all(math.isfinite(n) and n>0 for n in (o,h,l,c)) and h>=max(o,c,l) and l<=min(o,c,h)
   flow=math.isfinite(v) and v>=0 and values["QuoteVolume"].is_finite() and values["QuoteVolume"]>=0 and trades>=0
   full=ct==t+CLOSE_OFFSET
   rows.append({"t":t,"ct":ct,"o":o,"h":h,"l":l,"c":c,"v":v,"valid":full and prices and flow,
    "full":full,"prices":prices,"flow":flow,"line":line,"source":x})
 rows.sort(key=lambda r:r["t"])
 if len(rows)<500: raise RuntimeError(f"{symbol}: too few source rows")
 return rows,hashlib.sha256(raw).hexdigest()

def parse_archive_zip(zip_bytes, label):
 with zipfile.ZipFile(io.BytesIO(zip_bytes)) as f:
  names=[n for n in f.namelist() if n.lower().endswith(".csv")]
  if len(names)!=1: raise RuntimeError(f"{label}: expected one CSV member")
  data=f.read(names[0]).decode("utf-8-sig")
 result={}
 for row in csv.reader(io.StringIO(data)):
  if len(row)<9: continue
  try: result[archive_ms(row[0])]=row
  except ValueError: continue
 return result

def checked_archive(url,label):
 z=get(url); checksum=get(url+".CHECKSUM").decode().strip().split()[0].lower()
 actual=hashlib.sha256(z).hexdigest()
 if len(checksum)!=64 or checksum!=actual: raise RuntimeError(f"{label}: archive SHA-256 mismatch at {url}")
 data=parse_archive_zip(z,label)
 return {"kind":label,"url":url,"sha256":actual,"rows":len(data)},data

def verify_month(symbol,month,first_ms,last_ms):
 monthly_url=f"{ARCHIVE}/{symbol}/4h/{symbol}-4h-{month}.zip"
 try:
  meta,data=checked_archive(monthly_url,f"{symbol} {month} monthly")
  return month,[meta],data
 except RuntimeError as exc:
  if "HTTP 404 for " not in str(exc): raise
  year,mon=(int(x) for x in month.split("-"))
  first_day=max(1,datetime.fromtimestamp(first_ms/1000,timezone.utc).day if datetime.fromtimestamp(first_ms/1000,timezone.utc).strftime("%Y-%m")==month else 1)
  last_day=min(calendar.monthrange(year,mon)[1],datetime.fromtimestamp(last_ms/1000,timezone.utc).day if datetime.fromtimestamp(last_ms/1000,timezone.utc).strftime("%Y-%m")==month else calendar.monthrange(year,mon)[1])
  combined={}; metas=[]
  for day in range(first_day,last_day+1):
   date=f"{year:04d}-{mon:02d}-{day:02d}"
   url=f"https://data.binance.vision/data/spot/daily/klines/{symbol}/4h/{symbol}-4h-{date}.zip"
   meta,daily=checked_archive(url,f"{symbol} {date} daily fallback")
   metas.append(meta); combined.update(daily)
  return month,metas,combined

def verify_symbol(symbol,rows):
 first,last=rows[0]["t"],rows[-1]["t"]; project={r["t"]:r for r in rows}
 months=list(months_between(first,last)); archives=[]
 with ThreadPoolExecutor(max_workers=8) as pool:
  futures=[pool.submit(verify_month,symbol,m,first,last) for m in months]
  for f in as_completed(futures):
   try: archives.append(f.result())
   except Exception as exc:
    return {"symbol":symbol,"status":"failed","error":str(exc),"project_rows":len(rows),
     "eligible_project_rows":sum(r["valid"] for r in rows),"matched_rows":0,
     "official_rows_in_project_date_range":0,"official_rows_absent_from_project_not_added":0,
     "excluded_project_rows":sum(not r["valid"] for r in rows),"mismatch_count":0,
     "missing_reference_count":0,"mismatches":[],"missing_reference":[],"official_rows_absent_from_project_times":[],"archives":[]}
 archive_map={m:(metas,data) for m,metas,data in archives}
 mismatches=[]; missing_ref=[]; missing_project_times=[]; matched=0; official_absent=0; official_count=0
 for month,metas,data in archives:
  for t,ref in data.items():
   if not first<=t<=last: continue
   official_count+=1
   p=project.get(t)
   if p is None:
    official_absent+=1; missing_project_times.append(datetime.fromtimestamp(t/1000,timezone.utc).isoformat()); continue
   if not p["valid"]: continue
   diffs=[]
   for name,idx in FIELDS:
    pv=str(p["ct"]) if name=="CloseTime" else str(int(p["source"][name])) if name=="Trades" else dec(p["source"][name])
    rv=str(archive_ms(ref[idx])) if name=="CloseTime" else str(int(ref[idx])) if name=="Trades" else dec(ref[idx])
    if pv!=rv: diffs.append({"field":name,"project":pv,"binance":rv})
   if diffs: mismatches.append({"time":datetime.fromtimestamp(t/1000,timezone.utc).isoformat(),"line":p["line"],"differences":diffs})
   else: matched+=1
 for t,p in project.items():
  if p["valid"]:
   m=datetime.fromtimestamp(t/1000,timezone.utc).strftime("%Y-%m")
   if m not in archive_map or t not in archive_map[m][1]: missing_ref.append({"time":datetime.fromtimestamp(t/1000,timezone.utc).isoformat(),"line":p["line"]})
 all_meta=[meta for _,metas,_ in archives for meta in metas]
 return {"symbol":symbol,"status":"passed" if not mismatches and not missing_ref else "failed",
  "project_rows":len(rows),"eligible_project_rows":sum(r["valid"] for r in rows),"matched_rows":matched,
  "official_rows_in_project_date_range":official_count,"official_rows_absent_from_project_not_added":official_absent,
  "excluded_project_rows":sum(not r["valid"] for r in rows),"mismatch_count":len(mismatches),
  "missing_reference_count":len(missing_ref),"mismatches":mismatches[:100],"missing_reference":missing_ref[:100],
  "official_rows_absent_from_project_times":missing_project_times[:200],"archives":all_meta}

def segment_rows(rows):
 sid=-1; prev=None; starts={}; ends={}
 for i,r in enumerate(rows):
  if not r["valid"]: r["segment"]=None; prev=None; continue
  if prev is None or r["t"]-prev!=BAR_MS:
   sid+=1; starts[sid]=i
   if sid>0: ends[sid-1]=i-1
  r["segment"]=sid; prev=r["t"]
 if sid>=0: ends[sid]=max(i for i,r in enumerate(rows) if r["segment"]==sid)
 return starts,ends

def features(rows,starts,ends):
 atr=[float("nan")]*len(rows); trend=[None]*len(rows); hits=defaultdict(list); detections=[]
 for sid,start in starts.items():
  end=ends[sid]+1; part=rows[start:end]
  o=np.array([r["o"] for r in part],dtype=np.float64); h=np.array([r["h"] for r in part],dtype=np.float64)
  l=np.array([r["l"] for r in part],dtype=np.float64); c=np.array([r["c"] for r in part],dtype=np.float64)
  av=talib.ATR(h,l,c,timeperiod=14); sma=talib.SMA(c,timeperiod=36)
  for j,v in enumerate(av): atr[start+j]=float(v)
  for j in range(7,len(part)):
   prior=sma[j-7:j]
   if not np.all(np.isfinite(prior)): continue
   dif=np.diff(prior)
   trend[start+j]="down" if np.all(dif<0) else "up" if np.all(dif>0) else "mixed"
  for family,fn in PATTERNS.items():
   vals=fn(o,h,l,c); last={}
   for j,value in enumerate(vals):
    if value==0: continue
    idx=start+j; polarity="bullish" if value>0 else "bearish"
    if family in BULL_ONLY and polarity!="bullish": continue
    if family in BEAR_ONLY and polarity!="bearish": continue
    if trend[idx] != ("down" if polarity=="bullish" else "up"): continue
    phase="confirmed" if family=="hikkake" and abs(int(value))==200 else "setup" if family=="hikkake" else "pattern"
    key=(family,polarity,phase) if family=="hikkake" else (family,polarity)
    if j-last.get(key,-10**9)<SPACING: continue
    last[key]=j
    p={"index":idx,"time":datetime.fromtimestamp(rows[idx]["t"]/1000,timezone.utc).isoformat(),
     "family":family,"polarity":polarity,"phase":phase,"talib_code":int(value),"segment":sid}
    detections.append(p); hits[idx].append(p)
 return atr,trend,detections,hits

def events_for(rows,n):
 out=[]; ua=da=True; prev_sid=None
 for i in range(n,len(rows)):
  sid=rows[i]["segment"]
  if sid is None: ua=da=True; prev_sid=None; continue
  if sid!=prev_sid: ua=da=True; prev_sid=sid
  if rows[i-n]["segment"]!=sid: ua=da=True; da=True; continue
  upper=max(rows[j]["h"] for j in range(i-n,i)); lower=min(rows[j]["l"] for j in range(i-n,i)); close=rows[i]["c"]
  if close<=upper: ua=True
  elif ua: out.append({"i":i,"direction":"UP","boundary":upper,"segment":sid}); ua=False
  if close>=lower: da=True
  elif da: out.append({"i":i,"direction":"DOWN","boundary":lower,"segment":sid}); da=False
 return out

def split_for(t):
 for name,start,end in SPLITS:
  a,b=iso_ms(start),iso_ms(end)
  if a<=t<=b: return name,a,b
 return None

def touch(rows,e,atr,distance,horizon,split_end):
 entry_i=e["i"]+1; ep=rows[entry_i]["o"]; upper=ep+distance*atr; lower=ep-distance*atr; observed=0
 for j in range(entry_i,entry_i+horizon):
  if j>=len(rows) or rows[j]["segment"]!=e["segment"] or rows[j]["t"]>split_end: break
  r=rows[j]; observed+=1
  if e["direction"]=="UP":
   if r["o"]>=upper: return "F",j,"open",observed
   if r["o"]<=lower: return "A",j,"open",observed
   fav=r["h"]>=upper; adv=r["l"]<=lower
  else:
   if r["o"]<=lower: return "F",j,"open",observed
   if r["o"]>=upper: return "A",j,"open",observed
   fav=r["l"]<=lower; adv=r["h"]>=upper
  if fav and adv: return "U",j,"range",observed
  if fav: return "F",j,"range",observed
  if adv: return "A",j,"range",observed
 return ("N",None,"",observed) if observed==horizon else ("C",None,"",observed)

def write_csv(path,rows,columns):
 with path.open("w",newline="",encoding="utf-8") as f:
  w=csv.DictWriter(f,fieldnames=columns,extrasaction="ignore"); w.writeheader(); w.writerows(rows)

def main():
 OUT.mkdir(parents=True,exist_ok=True)
 if getattr(talib,"__version__",None)!="0.6.8": raise RuntimeError(f"Expected TA-Lib 0.6.8, got {getattr(talib,'__version__','unknown')}")
 data={}; hashes={}
 for s in SYMBOLS: data[s],hashes[s]=read_project(s)
 # Mandatory source-aware gates: full-history daily archive plus flagged-row REST corroboration.
 daily_path=ROOT/"verification-output"/"data01-full-history-daily-archive-gate.json"
 reconcile_path=ROOT/"verification-output"/"data01-daily-rest-reconciliation.json"
 if not daily_path.exists() or not reconcile_path.exists():
  raise RuntimeError("DATA-01 daily archive and flagged-row REST gate reports are required before research.")
 daily=json.loads(daily_path.read_text(encoding="utf-8"))
 reconcile=json.loads(reconcile_path.read_text(encoding="utf-8"))
 if daily.get("status")!="passed":
  raise RuntimeError("DATA-01 full-history daily archive gate did not pass; no calculations were run.")
 flagged=[x for x in reconcile.get("results",[]) if x.get("reference") in ("daily_archive","current_rest_api")]
 if len(flagged)!=56 or any(x.get("status")!="matching" for x in flagged):
  raise RuntimeError(f"DATA-01 flagged-row corroboration incomplete or conflicting: {len(flagged)}/56 matching reference checks.")
 child=reconcile.get("childAggregationChecks",[])
 if len(child)!=4 or any(x.get("status")!="matching" for x in child):
  raise RuntimeError("DATA-01 1h child-aggregation corroboration incomplete or conflicting.")
 print("Checking monthly Binance archives as secondary, report-only integrity cross-checks.")
 checks=[]
 with ThreadPoolExecutor(max_workers=4) as pool:
  fs={pool.submit(verify_symbol,s,data[s]):s for s in SYMBOLS}
  for f in as_completed(fs): checks.append(f.result())
 checks.sort(key=lambda x:x["symbol"])
 monthly_status="completed" if all(x["status"]=="passed" for x in checks) else "discrepancies_or_unavailable"
 provenance={"generated_at":datetime.now(timezone.utc).isoformat(),"project_csv_sha256":hashes,
  "ta_lib_wrapper_version":talib.__version__,"ta_lib_c_runtime_version":(getattr(talib,"__ta_version__","not_exposed").decode("utf-8","replace") if isinstance(getattr(talib,"__ta_version__","not_exposed"),bytes) else getattr(talib,"__ta_version__","not_exposed")),
  "numpy_version":np.__version__,"source_urls":SOURCE_URLS,
  "binance_full_history_verification":{"status":"passed","method":"Every eligible full-duration project row passed the mandatory checksum-verified daily archive gate; all 28 flagged rows also matched daily archive and current Spot REST, with four 1h child aggregation checks matching.",
   "daily_gate_report":"verification-output/data01-full-history-daily-archive-gate.json",
   "flagged_row_reconciliation_report":"verification-output/data01-daily-rest-reconciliation.json",
   "monthly_secondary_cross_check":{"status":monthly_status,"blocking":False,"symbols":checks,
    "method":"Monthly archives are retained only as a secondary cross-check. Monthly-only differences or unavailable monthly files do not override the approved daily source and do not block calculations."},
   "omission_policy":"Official rows absent from project files are counted, not inserted. Invalid/shortened project rows are excluded from feature calculations."}}
 (OUT/"provenance.json").write_text(json.dumps(provenance,indent=2)+"\n")
 print(json.dumps(provenance["binance_full_history_verification"],indent=2))
 structural=[]; pattern_rows=[]; ledger=[]
 for symbol in SYMBOLS:
  rows=data[symbol]; starts,ends=segment_rows(rows); atr,trend,detections,by_idx=features(rows,starts,ends)
  pattern_rows.extend({"symbol":symbol,**p} for p in detections)
  for n in LOOKBACKS:
   for e in events_for(rows,n):
    i=e["i"]; split=split_for(rows[i]["t"])
    if not split: continue
    split_name,split_start,split_end=split; entry_i=i+1
    entry_ok=entry_i<len(rows) and rows[entry_i]["segment"]==e["segment"] and rows[entry_i]["t"]<=split_end
    av=atr[i]; atr_ok=math.isfinite(av) and av>0
    window_ok=i-WINDOW>=starts[e["segment"]] and rows[i-WINDOW]["t"]>=split_start and rows[i-1]["t"]<=split_end
    window_ok=window_ok and all(rows[k]["segment"]==e["segment"] for k in range(i-WINDOW,i))
    hits=[p for k in range(i-WINDOW,i) for p in by_idx.get(k,[])] if window_ok else []
    pstatus=("present" if hits else "absent") if window_ok else "not_evaluable"
    eid=f"{symbol}|{n}|{e['direction']}|{rows[i]['t']}"
    structural.append({"event_id":eid,"symbol":symbol,"lookback":n,"direction":e["direction"],"split":split_name,
     "signal_time":datetime.fromtimestamp(rows[i]["t"]/1000,timezone.utc).isoformat(),"signal_index":i,
     "boundary":e["boundary"],"signal_close":rows[i]["c"],"atr14":av,"segment":e["segment"],
     "entry_eligible":entry_ok,"atr_eligible":atr_ok,"pattern_window_eligible":window_ok,
     "pattern_status":pstatus,"pattern_hits":json.dumps(hits,separators=(",",":")),
     "exclusion_reason":"" if entry_ok and atr_ok else "no_next_open_in_same_segment_partition" if not entry_ok else "atr_unavailable"})
    if not entry_ok or not atr_ok: continue
    for distance in DISTANCES:
     for horizon in HORIZONS:
      result,tidx,source,observed=touch(rows,e,av,distance,horizon,split_end)
      ledger.append({"event_id":eid,"symbol":symbol,"lookback":n,"direction":e["direction"],"split":split_name,
       "signal_time":datetime.fromtimestamp(rows[i]["t"]/1000,timezone.utc).isoformat(),
       "entry_time":datetime.fromtimestamp(rows[entry_i]["t"]/1000,timezone.utc).isoformat(),
       "entry_price":rows[entry_i]["o"],"signal_atr14":av,"atr_distance":distance,"horizon_bars":horizon,
       "pattern_status":pstatus,"pattern_hits":json.dumps(hits,separators=(",",":")),"outcome":result,
       "touch_time":datetime.fromtimestamp(rows[tidx]["t"]/1000,timezone.utc).isoformat() if tidx is not None else "",
       "touch_source":source,"observed_bars":observed})
 keys=("symbol","lookback","direction","split","atr_distance","horizon_bars","pattern_status")
 groups=defaultdict(list)
 for row in ledger: groups[tuple(row[k] for k in keys)].append(row)
 summary=[]
 for key,values in sorted(groups.items(),key=lambda x:tuple(str(y) for y in x[0])):
  n=len(values); counts={x:sum(r["outcome"]==x for r in values) for x in ("F","A","U","N","C")}
  summary.append({**dict(zip(keys,key)),"events":n,
   **{x+"_count":v for x,v in counts.items()},**{x+"_share":v/n for x,v in counts.items()}})
 write_csv(OUT/"structural-events.csv",structural,list(structural[0]) if structural else ["event_id"])
 write_csv(OUT/"pattern-events.csv",pattern_rows,["symbol","index","time","family","polarity","phase","talib_code","segment"])
 write_csv(OUT/"first-touch-event-ledger.csv",ledger,list(ledger[0]) if ledger else ["event_id"])
 write_csv(OUT/"first-touch-summary.csv",summary,list(summary[0]) if summary else list(keys))
 report={"status":"completed_descriptive_only","generated_at":datetime.now(timezone.utc).isoformat(),
  "source_verification":"passed","ta_lib_version":talib.__version__,"structural_events":len(structural),
  "pattern_detections":len(pattern_rows),"event_distance_horizon_rows":len(ledger),"summary_rows":len(summary),
  "outcomes":"F=favourable first touch; A=adverse first touch; U=both barriers in one candle range; N=full horizon no touch; C=interrupted before full horizon.",
  "comparison":"Pattern-present versus pattern-absent within complete six-prior-candle windows. Not-evaluable events remain in the ledger and are reported separately.",
  "limitations":["Descriptive counts/shares only; no confidence intervals, p-values, dependence correction, matched-random inference or calibrated probabilities.",
   "Pooled seven-family flag is the sole planned comparison; family and polarity breakdowns are descriptive.",
   "Previously exposed recent partition is not an untouched holdout.",
   "Overlapping events, lookbacks and market paths are dependent.",
   "ATR distances and horizons are research comparators, not live target settings.",
   "Study-case PDF remains governing; this approved protocol is not a formula stated verbatim in that PDF."]}
 (OUT/"report.json").write_text(json.dumps(report,indent=2)+"\n")
 (OUT/"README.md").write_text("# First-touch pattern comparison\n\n"+json.dumps(report,indent=2)+"\n")
 print(json.dumps(report,indent=2))

if __name__=="__main__": main()
