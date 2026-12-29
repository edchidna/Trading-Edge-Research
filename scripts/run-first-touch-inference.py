#!/usr/bin/env python3
"""Conditional inference for the frozen first-touch event ledger."""
import argparse, csv, hashlib, json, math
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
import numpy as np

ROOT=Path.cwd()
OUT=ROOT/"research-results"/"first-touch-pattern-comparison"
LEDGER=OUT/"first-touch-event-ledger.csv"
SUMMARY=OUT/"first-touch-summary.csv"
BAR_MS=14_400_000
SYMBOLS={"BTCUSDT":0,"ETHUSDT":1,"SOLUSDT":2,"BNBUSDT":3}
SPLITS=("train","validation","previously_exposed_recent")
OUTCOMES={"F","A","U","N","C"}
B=10_000
SEED=20261229
ALPHA=.05
SENSITIVITY=(48,96,192)

def read_csv(path):
    with path.open(newline="",encoding="utf-8") as f: return list(csv.DictReader(f))

def bar_number(value):
    ms=int(datetime.fromisoformat(value.replace("Z","+00:00")).timestamp()*1000)
    if ms % BAR_MS: raise ValueError("Signal timestamp is not aligned to a 4H boundary: "+value)
    return ms//BAR_MS

def pwsd_stationary(x):
    """PWSD selector with Patton-Politis-White (2009) corrected D_SB."""
    x=np.asarray(x,dtype=np.float64); n=x.size
    if n<100 or not np.all(np.isfinite(x)): raise ValueError("short/non-finite score series")
    x=x-x.mean(); gamma0=float(np.dot(x,x)/n)
    if not math.isfinite(gamma0) or gamma0<=0: raise ValueError("zero-variance score series")
    logn=math.log10(n)
    kn=max(5,int(math.ceil(math.sqrt(logn))))
    mmax=min(int(round(math.sqrt(n)))+kn,n-1)
    fft=np.fft.rfft(x,n=2*n)
    acov=np.fft.irfft(fft*np.conjugate(fft),n=2*n)[:mmax+1]/n
    rho=acov[1:]/gamma0
    critical=2.0*math.sqrt(logn/n)
    mhat=None
    for m in range(1,len(rho)-kn+1):
        if np.all(np.abs(rho[m:m+kn])<critical):
            mhat=m; break
    if mhat is None:
        significant=np.flatnonzero(np.abs(rho)>=critical)
        mhat=int(significant[-1]+1) if significant.size else 1
    M=min(2*mhat,mmax)
    k=np.arange(1,M+1,dtype=np.float64)
    lam=np.where(k/M<=.5,1.0,2.0*(1.0-k/M))
    G=2.0*float(np.sum(lam*k*acov[1:M+1]))
    g0=float(acov[0]+2.0*np.sum(lam*acov[1:M+1]))
    D=2.0*g0*g0
    if not math.isfinite(D) or D<=0: raise ValueError("corrected PWSD D_SB is non-positive")
    raw=((2.0*G*G/D)**(1.0/3.0))*(n**(1.0/3.0))
    bmax=int(math.ceil(min(3.0*math.sqrt(n),n/3.0)))
    if not math.isfinite(raw): raise ValueError("non-finite PWSD block length")
    b=min(float(bmax),max(1.0,raw))
    return b,{"n":n,"K_N":kn,"M_max":mmax,"m_hat":mhat,"M":M,
        "critical_band":critical,"G_hat":G,"g_hat_zero":g0,"D_SB_hat_corrected":D,
        "raw_expected_length":raw,"expected_length":b,"b_max":bmax,"capped":raw>=bmax}

def prepare(split, rows):
    cells=sorted({(r["symbol"],int(r["lookback"]),r["direction"],float(r["atr_distance"]),int(r["horizon_bars"])) for r in rows},
        key=lambda c:(SYMBOLS[c[0]],c[1],0 if c[2]=="UP" else 1,c[3],c[4]))
    if len(cells)!=256: raise RuntimeError(f"{split}: expected 256 cells, got {len(cells)}")
    cmap={c:i for i,c in enumerate(cells)}
    bars=np.asarray([bar_number(r["signal_time"]) for r in rows],dtype=np.int64)
    lo,hi=int(bars.min()),int(bars.max()); T=hi-lo+1; C=len(cells)
    if T<100: raise RuntimeError(f"{split}: unexpected short time index")
    ti=(bars-lo).astype(np.int32)
    ci=np.empty(len(rows),dtype=np.int32); gi=np.empty(len(rows),dtype=np.int32)
    yf=np.empty(len(rows),dtype=np.float64); status=np.empty(len(rows),dtype="U7")
    for j,r in enumerate(rows):
        c=(r["symbol"],int(r["lookback"]),r["direction"],float(r["atr_distance"]),int(r["horizon_bars"]))
        s=r["pattern_status"]
        if s not in ("present","absent") or r["outcome"] not in OUTCOMES: raise RuntimeError("invalid ledger label")
        ci[j]=cmap[c]; gi[j]=2*cmap[c]+(0 if s=="present" else 1)
        yf[j]=1.0 if r["outcome"]=="F" else 0.0; status[j]=s
    counts=np.bincount(gi,minlength=2*C).astype(np.int64)
    fcounts=np.bincount(gi,weights=yf,minlength=2*C)
    npres,nabs=counts[0::2],counts[1::2]
    fp,fa=fcounts[0::2],fcounts[1::2]
    if np.any(npres==0) or np.any(nabs==0): raise RuntimeError(split+": empty pattern group")
    estimate=fp/npres-fa/nabs
    flat=ti.astype(np.int64)*C+ci
    pm=status=="present"; am=~pm
    pc=np.bincount(flat[pm],minlength=T*C).reshape(T,C)
    pf=np.bincount(flat[pm],weights=yf[pm],minlength=T*C).reshape(T,C)
    ac=np.bincount(flat[am],minlength=T*C).reshape(T,C)
    af=np.bincount(flat[am],weights=yf[am],minlength=T*C).reshape(T,C)
    influence=(pf-pc*(fp/npres))/npres-(af-ac*(fa/nabs))/nabs
    if not np.all(np.isfinite(influence)): raise RuntimeError(split+": non-finite influence series")
    if not np.allclose(influence.sum(axis=0),0.0,rtol=0,atol=1e-10):
        raise RuntimeError(split+": influence series does not sum to zero")
    return {"split":split,"cells":cells,"T":T,"lo":lo,"hi":hi,"time_idx":ti,"group_idx":gi,
        "is_f":yf,"n_present":npres,"n_absent":nabs,"f_present":fp,"f_absent":fa,
        "estimate":estimate,"influence":influence}

def select_lengths(parts):
    rows=[]; vals=[]
    for split in SPLITS:
        p=parts[split]
        for i,c in enumerate(p["cells"]):
            b,d=pwsd_stationary(p["influence"][:,i]); vals.append(b)
            rows.append({"split":split,"symbol":c[0],"lookback":c[1],"direction":c[2],
                "atr_distance":c[3],"horizon_bars":c[4],**d})
    if len(rows)!=768: raise RuntimeError("PWSD did not produce all 768 cell estimates")
    common=max(48,int(math.ceil(max(vals))))
    return rows,common

def stationary_indices(T,L,rng):
    # Geometric block lengths with uniform starts; circular wrapping is within this partition only.
    out=np.empty(T,dtype=np.int32); pos=0; restart=1.0/L
    while pos<T:
        start=int(rng.integers(T)); length=min(int(rng.geometric(restart)),T-pos)
        first=min(length,T-start)
        out[pos:pos+first]=np.arange(start,start+first,dtype=np.int32)
        if first<length: out[pos+first:pos+length]=np.arange(length-first,dtype=np.int32)
        pos+=length
    return out

def linearized_estimate(estimate,influence,multiplicities):
    multiplicities=np.asarray(multiplicities,dtype=np.float64)
    influence=np.asarray(influence,dtype=np.float64)
    if influence.ndim!=2 or multiplicities.ndim!=1 or influence.shape[0]!=multiplicities.size:
        raise ValueError("influence/multiplicity dimensions do not match")
    if not np.all(np.isfinite(influence)) or not np.all(np.isfinite(multiplicities)):
        raise ValueError("non-finite influence bootstrap input")
    return np.asarray(estimate,dtype=np.float64)+(multiplicities @ influence)

def bootstrap(parts,L,seed):
    rng=np.random.default_rng(seed); total=768; draws=np.empty((B,total),dtype=np.float64)
    col=0
    for split in SPLITS:
        p=parts[split]; C=len(p["cells"])
        for b in range(B):
            idx=stationary_indices(p["T"],L,rng)
            mult=np.bincount(idx,minlength=p["T"])
            # First-order influence-function bootstrap: no finite-sample group
            # ratio is recomputed, so a sparse group cannot disappear and make
            # a replicate undefined. The same timestamp multiplicities apply
            # to all C cells in this partition.
            draws[b,col:col+C]=linearized_estimate(p["estimate"],p["influence"],mult)
        col+=C
    return draws

def stepdown(est,draws):
    Bn,H=draws.shape
    se=draws.std(axis=0,ddof=1)
    if np.any(~np.isfinite(se)) or np.any(se<=0): raise RuntimeError("invalid bootstrap SE")
    tobs=est/se; astar=np.abs((draws-est[None,:])/se[None,:]); aobs=np.abs(tobs)
    raw=(1+np.sum(astar>=aobs[None,:],axis=0))/(Bn+1.0)
    order=np.argsort(-aobs,kind="mergesort"); adj=np.empty(H); running=0.0
    for rank,j in enumerate(order):
        mx=np.max(astar[:,order[rank:]],axis=1)
        p=(1+np.count_nonzero(mx>=aobs[j]))/(Bn+1.0)
        running=max(running,p); adj[j]=running
    critical=float(np.quantile(np.max(astar,axis=1),1-ALPHA,method="higher"))
    lo=est-critical*se; hi=est+critical*se
    return {"se":se,"t":tobs,"raw":raw,"adj":adj,"critical":critical,"lo":lo,"hi":hi,
        "raw_mcse":np.sqrt(raw*(1-raw)/(Bn+1)),"adj_mcse":np.sqrt(adj*(1-adj)/(Bn+1))}

def write_csv(path,rows):
    if not rows: raise RuntimeError("refusing empty CSV "+str(path))
    with path.open("w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

def self_test():
    rng=np.random.default_rng(SEED); x=np.zeros(5000); noise=rng.normal(size=5000)
    for i in range(1,len(x)): x[i]=.7*x[i-1]+noise[i]
    b,d=pwsd_stationary(x); assert math.isfinite(b) and b>=1 and d["D_SB_hat_corrected"]>0
    idx=stationary_indices(1000,48,rng); assert len(idx)==1000 and np.all((idx>=0)&(idx<1000))
    est=np.array([.2,-.1,.03]); toy=np.array([[.1,-.05,.02],[.3,-.12,.01],[.15,-.08,.04],
        [.25,-.11,.03],[.18,-.09,.02],[.22,-.10,.05]])
    r=stepdown(est,toy)
    assert np.all(r["adj"]>=r["raw"]-1e-12) and np.all(r["lo"]<=est) and np.all(est<=r["hi"])
    influence=np.array([[.01,-.02],[.02,.01],[-.03,.01]])
    assert np.allclose(influence.sum(axis=0),0.0,rtol=0,atol=1e-12)
    linear=linearized_estimate(np.array([.2,-.1]),influence,np.array([2,0,1]))
    assert np.allclose(linear,np.array([.19,-.13]),rtol=0,atol=1e-12)
    print(json.dumps({"self_test":"passed","AR1_fixture_expected_length":b,"PWSD_diagnostics":d,
        "influence_function_bootstrap_fixture":"passed"},indent=2))

def main():
    ap=argparse.ArgumentParser(); ap.add_argument("--self-test",action="store_true"); args=ap.parse_args()
    if args.self_test: self_test(); return
    if not LEDGER.exists() or not SUMMARY.exists(): raise RuntimeError("descriptive ledger/summary missing")
    rows=read_csv(LEDGER); sums=read_csv(SUMMARY)
    if len(rows)!=87144 or len(sums)!=1536: raise RuntimeError("audited input row counts changed")
    ledger_sha=hashlib.sha256(LEDGER.read_bytes()).hexdigest()
    by=defaultdict(list)
    for r in rows: by[r["split"]].append(r)
    if set(by)!=set(SPLITS): raise RuntimeError("partition set changed")
    parts={s:prepare(s,by[s]) for s in SPLITS}
    smap={}
    for r in sums:
        key=(r["symbol"],int(r["lookback"]),r["direction"],r["split"],float(r["atr_distance"]),int(r["horizon_bars"]),r["pattern_status"])
        smap[key]=(int(r["events"]),int(r["F_count"]),float(r["F_share"]))
    checked=0; all_cells=[]; estimates=[]
    for split in SPLITS:
        p=parts[split]
        for i,c in enumerate(p["cells"]):
            for status,n,f in (("present",p["n_present"][i],p["f_present"][i]),("absent",p["n_absent"][i],p["f_absent"][i])):
                key=(c[0],c[1],c[2],split,c[3],c[4],status)
                if key not in smap: raise RuntimeError("summary cell missing "+str(key))
                sn,sf,share=smap[key]
                if sn!=n or sf!=int(f) or not math.isclose(share,f/n,rel_tol=0,abs_tol=1e-12):
                    raise RuntimeError("summary/ledger mismatch "+str(key))
                checked+=1
            all_cells.append({"symbol":c[0],"lookback":c[1],"direction":c[2],"split":split,
                "atr_distance":c[3],"horizon_bars":c[4],"pattern_present_events":int(p["n_present"][i]),
                "pattern_absent_events":int(p["n_absent"][i]),"pattern_present_F":int(p["f_present"][i]),
                "pattern_absent_F":int(p["f_absent"][i])})
            estimates.append(float(p["estimate"][i]))
    if checked!=1536 or len(all_cells)!=768: raise RuntimeError("frozen grid verification failed")
    block_rows,auto=select_lengths(parts)
    for r in block_rows: r["common_expected_length"]=auto
    write_csv(OUT/"inference-block-lengths.csv",block_rows)
    scenarios=[]
    for L in sorted(set((auto,*SENSITIVITY))):
        scenarios.append(("automatic_common" if L==auto else f"sensitivity_{L}",L))
    estimates=np.asarray(estimates,dtype=np.float64); output=[]; scenario_summaries=[]
    for si,(label,L) in enumerate(scenarios):
        draws=bootstrap(parts,L,SEED+si); r=stepdown(estimates,draws)
        scenario_summaries.append({"scenario":label,"expected_block_length":L,"replicates":B,
            "seed":SEED+si,"hypotheses":768,"maxT_95_critical":r["critical"],
            "raw_p_le_0_05":int(np.count_nonzero(r["raw"]<=ALPHA)),
            "Romano_Wolf_adjusted_p_le_0_05":int(np.count_nonzero(r["adj"]<=ALPHA)),
            "minimum_adjusted_p":float(r["adj"].min()),"median_bootstrap_SE":float(np.median(r["se"])),
            "maximum_bootstrap_SE":float(r["se"].max()),"p_resolution":1/(B+1),
            "maximum_binomial_MCSE_at_p_0.5":math.sqrt(.25/(B+1))})
        for j,c in enumerate(all_cells):
            output.append({"scenario":label,"expected_block_length":L,**c,
                "F_share_difference_present_minus_absent":estimates[j],"bootstrap_SE":r["se"][j],
                "studentized_t":r["t"][j],"unadjusted_two_sided_p":r["raw"][j],
                "Romano_Wolf_stepdown_adjusted_p":r["adj"][j],
                "adjusted_p_MCSE_approx":r["adj_mcse"][j],
                "simultaneous_95_CI_lower":r["lo"][j],"simultaneous_95_CI_upper":r["hi"][j],
                "replicates":B,"seed":SEED+si})
        del draws
    write_csv(OUT/"inference-results.csv",output)
    summary={"status":"completed_conditional_inference","generated_at":datetime.now(timezone.utc).isoformat(),
        "input_ledger_sha256":ledger_sha,"input_rows":len(rows),"summary_groups_verified":checked,"hypotheses":768,
        "block_length_selector":{"method":"Politis-White (2004) PWSD stationary-bootstrap selector with Patton-Politis-White (2009) corrected D_SB",
            "series":"4H chronological influence series for F-share difference, one for each of 768 cells",
            "K_N":"ceil(max(5,sqrt(log10(N))))","c":2,"log_base":10,"M":"2*m_hat capped at round(sqrt(N))+K_N",
            "G_hat":"sum lambda(k/M)*abs(k)*R_hat(k), k=-M..M",
            "D_SB_hat":"2*g_hat(0)^2 (2009 correction)","common_expected_length":auto,
            "selector_count":len(block_rows),"failures":0,
            "length_min":float(min(x["expected_length"] for x in block_rows)),
            "length_median":float(np.median([x["expected_length"] for x in block_rows])),
            "length_max":float(max(x["expected_length"] for x in block_rows)),"sensitivity_lengths":list(SENSITIVITY)},
        "bootstrap":{"method":"Politis-Romano stationary bootstrap; geometric block lengths; circular within partition",
            "statistic":"First-order influence-function bootstrap: Delta_star = Delta_hat + sum_t I_{t_star}; no finite-sample group ratios are recomputed",
            "synchronization":"Same sampled timestamp multiplicities applied to every asset/configuration within each partition",
            "partition_isolation":"Each partition resampled separately; no block crosses train/validation/recent boundaries",
            "replicates_per_scenario":B,"base_seed":SEED,"undefined_replicates":0,"scenarios":scenario_summaries},
        "estimand":"F_share(pattern-present)-F_share(pattern-absent); F_share=F/all eligible events; A/U/N/C remain in denominator",
        "multiplicity":{"method":"Two-sided studentized Romano-Wolf stepdown max-|t|","family_size":768,
            "familywise_alpha":ALPHA,"studentization":"Fixed original-sample bootstrap SE for observed and bootstrap t statistics; this is first-order consistent, although bootstrap-specific studentization can be preferable.",
            "intervals":"Two-sided 95% single-step max-|t| simultaneous intervals; stepdown adjusted p-values reported separately"},
        "limitations":["Conditional on observed event ledger; signals and pattern detections are not regenerated.",
            "Multiplicity correction covers only the frozen 768-cell family, not all previous exploratory analyses.",
            "Previously exposed recent partition is not an untouched prospective holdout.",
            "Stationarity/mixing assumptions may be imperfect under crypto regime changes; sensitivity lengths are reported.",
            "The influence-function bootstrap is a first-order approximation rather than exact finite-sample ratio resampling; approximation quality may be weaker in cells with very small pattern groups.",
            "Results are not calibrated target probabilities, win rates, trade returns, or live indicator settings.",
            "No configuration is selected by its largest observed result."]}
    (OUT/"inference-summary.json").write_text(json.dumps(summary,indent=2)+"\n",encoding="utf-8")
    rp=OUT/"report.json"; report=json.loads(rp.read_text(encoding="utf-8"))
    report["status"]="completed_conditional_inference"
    report["inference"]={"summary_file":"inference-summary.json","results_file":"inference-results.csv",
        "block_lengths_file":"inference-block-lengths.csv","hypotheses":768,"replicates_per_scenario":B,
        "automatic_common_expected_block_length":auto,"sensitivity_lengths":list(SENSITIVITY),
        "bootstrap_statistic":"first_order_influence_function","familywise_alpha":ALPHA,
        "conditional_on_observed_event_ledger":True}
    report["limitations"]=list(report.get("limitations",[]))+[
        "Conditional dependence-aware inference completed; it does not regenerate signal events or constitute prospective validation.",
        "Influence-function bootstrap is a first-order approximation and may be less accurate for cells with very small pattern groups.",
        "Romano-Wolf adjustment covers only the frozen 768-cell family; earlier exploratory work creates additional data-snooping exposure."]
    rp.write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    (OUT/"README.md").write_text("# First-touch pattern comparison\n\nConditional inference outputs: inference-results.csv, inference-block-lengths.csv, and inference-summary.json.\n\n"+json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"status":summary["status"],"automatic_common_expected_block_length":auto,
        "scenarios":scenario_summaries,"outputs":["inference-block-lengths.csv","inference-results.csv","inference-summary.json"]},indent=2))

if __name__=="__main__": main()
