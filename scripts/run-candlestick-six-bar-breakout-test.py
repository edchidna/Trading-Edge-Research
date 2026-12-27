#!/usr/bin/env python3
"""Six-bar candlestick-before-UP-breakout research. Research only; no execution."""
import csv, json, math, random, statistics, os
from collections import defaultdict
from datetime import datetime, timezone
import numpy as np
import talib

ROOT = os.getcwd()
DATA = os.path.join(ROOT, "market-data")
OUT = os.path.join(ROOT, "research-results", "candlestick-six-bar-breakout")
SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"]
LOOKBACKS = [20, 40, 55, 80]
HORIZONS = [24, 48]
FEE = 0.001
SLIPS = [1, 5]
FOUR_HOURS_MS = 14_400_000
WINDOW = 6
MIN_PATTERN_SPACING = 48
PARTITION_PURGE_BARS = 48
BLOCK_MS = 28 * 24 * FOUR_HOURS_MS
SPLITS = [
    ("train", "2017-01-01T00:00:00Z", "2023-03-27T16:00:00Z"),
    ("validation", "2023-03-27T20:00:00Z", "2025-02-06T19:59:59Z"),
    ("previously_exposed_recent", "2025-02-06T20:00:00Z", "2100-01-01T00:00:00Z"),
]
PATTERN_FUNCTIONS = {
    "harami": talib.CDLHARAMI,
    "hikkake": talib.CDLHIKKAKE,
    "engulfing": talib.CDLENGULFING,
    "hammer": talib.CDLHAMMER,
    "hanging_man": talib.CDLHANGINGMAN,
    "doji_star": talib.CDLDOJISTAR,
    "inverted_hammer": talib.CDLINVERTEDHAMMER,
}
BULL_ONLY = {"hammer", "inverted_hammer"}
BEAR_ONLY = {"hanging_man"}

def iso_ms(s):
    return int(datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp() * 1000)

def read_rows(symbol):
    rows = []
    with open(os.path.join(DATA, symbol + "_4H_Binance.csv"), newline="", encoding="utf-8-sig") as f:
        for x in csv.DictReader(f):
            t = iso_ms(x["OpenTime"])
            vals = [float(x[k]) for k in ("Open", "High", "Low", "Close", "Volume")]
            if (all(math.isfinite(v) for v in vals) and
                all(v > 0 for v in vals[:4]) and vals[4] >= 0):
                rows.append({"t": t, "o": vals[0], "h": vals[1], "l": vals[2], "c": vals[3], "v": vals[4]})
    rows.sort(key=lambda z: z["t"])
    return rows

def contiguous(rows, a, b):
    if a < 0 or b >= len(rows) or a > b:
        return False
    return all(rows[k]["t"] - rows[k-1]["t"] == FOUR_HOURS_MS for k in range(a+1, b+1))

def split_bounds(rows, split):
    _, start, end = split
    a, z = iso_ms(start), iso_ms(end)
    first = next((i for i, r in enumerate(rows) if r["t"] >= a), -1)
    if first < 0 or rows[first]["t"] > z:
        return None
    last = first
    while last + 1 < len(rows) and rows[last+1]["t"] <= z:
        last += 1
    # Purge 48 completed candles at both partition edges so pattern lookbacks and trade outcomes
    # cannot straddle adjacent chronological partitions. The final horizon is also bounded below.
    first += PARTITION_PURGE_BARS
    last -= PARTITION_PURGE_BARS
    return (first, last) if last > first else None

def contiguous_segments(rows):
    if not rows:
        return []
    starts = [0]
    for i in range(1, len(rows)):
        if rows[i]["t"] - rows[i-1]["t"] != FOUR_HOURS_MS:
            starts.append(i)
    starts.append(len(rows))
    return [(starts[k], starts[k+1]) for k in range(len(starts)-1)]

def trend_directions(rows):
    out = [None] * len(rows)
    for start, end in contiguous_segments(rows):
        close = np.asarray([x["c"] for x in rows[start:end]], dtype=np.float64)
        sma = talib.SMA(close, timeperiod=36)
        for local_i in range(7, len(close)):
            prior = sma[local_i-7:local_i]
            if not np.all(np.isfinite(prior)):
                continue
            diffs = np.diff(prior)
            if np.all(diffs < 0):
                out[start+local_i] = "down"
            elif np.all(diffs > 0):
                out[start+local_i] = "up"
            else:
                out[start+local_i] = "mixed"
    return out

def detect_patterns(rows, trend):
    raw = []
    for start, end in contiguous_segments(rows):
        o = np.asarray([x["o"] for x in rows[start:end]], dtype=np.float64)
        h = np.asarray([x["h"] for x in rows[start:end]], dtype=np.float64)
        l = np.asarray([x["l"] for x in rows[start:end]], dtype=np.float64)
        c = np.asarray([x["c"] for x in rows[start:end]], dtype=np.float64)
        for family, fn in PATTERN_FUNCTIONS.items():
            values = fn(o, h, l, c)
            last_kept = {}
            for local_i, value in enumerate(values):
                if value == 0:
                    continue
                i = start + local_i
                direction = "bullish" if value > 0 else "bearish"
                if family in BULL_ONLY and direction != "bullish":
                    continue
                if family in BEAR_ONLY and direction != "bearish":
                    continue
                required_trend = "down" if direction == "bullish" else "up"
                if trend[i] != required_trend:
                    continue
                phase = "confirmed" if family == "hikkake" and abs(int(value)) == 200 else ("setup" if family == "hikkake" else "pattern")
                key = (family, direction, phase) if family == "hikkake" else (family, direction)
                if local_i - last_kept.get(key, -10**9) < MIN_PATTERN_SPACING:
                    continue
                last_kept[key] = local_i
                raw.append({
                    "index": i, "time": datetime.fromtimestamp(rows[i]["t"]/1000, timezone.utc).isoformat(),
                    "family": family, "direction": direction, "phase": phase, "talib_code": int(value)
                })
    raw.sort(key=lambda x: (x["index"], x["family"], x["phase"]))
    return raw

def detect_up_breakouts(rows, n):
    events, armed = [], True
    for i in range(n, len(rows)):
        if not contiguous(rows, i-n, i):
            armed = True
            continue
        upper = max(rows[j]["h"] for j in range(i-n, i))
        if rows[i]["c"] <= upper:
            armed = True
        elif armed:
            events.append({"i": i, "boundary": upper})
            armed = False
    return events

def make_pattern_flags(rows, events, patterns):
    by_index = defaultdict(list)
    for p in patterns:
        by_index[p["index"]].append(p)
    out = []
    for e in events:
        i = e["i"]
        start = max(0, i-WINDOW)
        # A missing 4H candle resets the six-bar lookback; never carry patterns across a gap.
        for k in range(start+1, i+1):
            if rows[k]["t"] - rows[k-1]["t"] != FOUR_HOURS_MS:
                start = k
        hits = [p for k in range(start, i) for p in by_index.get(k, [])]
        out.append({**e, "pattern_flag": bool(hits), "pattern_hits": hits})
    return out

def trades_for_split(rows, events, bounds, horizon, slip_bps):
    first, last = bounds
    out, busy_until = [], -1
    slip = slip_bps / 10000
    cost = (1-FEE)**2 * (1-slip)/(1+slip)
    for e in events:
        i = e["i"]
        if i < first or i > last-horizon or i < busy_until:
            continue
        entry, exit_i = i+1, i+horizon
        if not contiguous(rows, i-1, exit_i):
            continue
        ep, xp = rows[entry]["o"], rows[exit_i]["c"]
        if ep <= 0 or xp <= 0:
            continue
        out.append({
            "i": i, "time": datetime.fromtimestamp(rows[i]["t"]/1000, timezone.utc).isoformat(),
            "entry_index": entry, "exit_index": exit_i,
            "entry_time": datetime.fromtimestamp(rows[entry]["t"]/1000, timezone.utc).isoformat(),
            "exit_time": datetime.fromtimestamp(rows[exit_i]["t"]/1000, timezone.utc).isoformat(),
            "entry_price": ep, "exit_price": xp, "gross_return": xp/ep-1,
            "net_return": xp/ep*cost-1, "pattern_flag": e["pattern_flag"],
            "pattern_hits": e["pattern_hits"], "boundary": e["boundary"]
        })
        busy_until = exit_i
    return out

def mean(xs):
    return statistics.fmean(xs) if xs else None

def percentile(xs, p):
    if not xs:
        return None
    a = sorted(xs)
    pos = (len(a)-1)*p
    lo, hi = int(math.floor(pos)), int(math.ceil(pos))
    return a[lo] + (a[hi]-a[lo])*(pos-lo)

def spaced_subset(ts, minimum_bars=48):
    kept, last = [], -10**9
    for t in sorted(ts, key=lambda z: z["i"]):
        if t["i"] - last >= minimum_bars:
            kept.append(t)
            last = t["i"]
    return kept

def summarize(ts):
    x = [t["net_return"] for t in ts]
    return {
        "trades": len(ts), "win_rate": mean([1.0 if z > 0 else 0.0 for z in x]),
        "mean_net_return": mean(x), "median_net_return": percentile(x, .5),
        "p10_net_return": percentile(x, .1), "p90_net_return": percentile(x, .9),
    }

def bootstrap_diff(base, flagged, bounds, seed):
    first, last = bounds
    nblocks = math.ceil((last-first+1)/48)
    bm, fm = defaultdict(list), defaultdict(list)
    for t in base:
        bm[(t["i"]-first)//48].append(t["net_return"])
    for t in flagged:
        fm[(t["i"]-first)//48].append(t["net_return"])
    rng = random.Random(seed)
    diffs = []
    for _ in range(1000):
        a, b = [], []
        for _ in range(nblocks):
            k = rng.randrange(nblocks)
            a.extend(bm[k]); b.extend(fm[k])
        if a and b:
            diffs.append(statistics.fmean(b)-statistics.fmean(a))
    return {
        "metric": "mean_net_trade_return_flagged_minus_all_baseline",
        "block_bars": 48, "repetitions": 1000, "valid_replicates": len(diffs),
        "ci95": [percentile(diffs, .025), percentile(diffs, .975)] if diffs else None,
        # Bootstrap sign share is descriptive, not a calibrated null-hypothesis p-value.
        "positive_share_descriptive": mean([1.0 if x > 0 else 0.0 for x in diffs])
    }

def matched_random(rows, bounds, horizon, actual, trend, seed, slip_bps, reps=5000):
    first, last = bounds
    if not actual:
        return {"requested": reps, "valid": 0, "matched_count": 0, "p95": None, "upper_tail": None}
    # Match each observed event's 28-day block and preceding trend direction.
    targets = defaultdict(int)
    for t in actual:
        block = rows[t["i"]]["t"] // BLOCK_MS
        targets[(block, trend[t["i"]])] += 1
    candidates = defaultdict(list)
    for i in range(max(first+1, 80), last-horizon):
        if trend[i] is None or not contiguous(rows, i-1, i+horizon):
            continue
        block = rows[i]["t"] // BLOCK_MS
        key = (block, trend[i])
        candidates[key].append(i)
    if any(len(candidates[k]) < n for k, n in targets.items()):
        return {"requested": reps, "valid": 0, "matched_count": len(actual), "p95": None, "upper_tail": None,
                "reason": "insufficient candidates in one or more matched block/trend strata"}
    rng = random.Random(seed)
    vals = []
    slip = slip_bps / 10000
    cost = (1-FEE)**2 * (1-slip)/(1+slip)
    keys = list(targets)
    for _ in range(reps):
        chosen = []
        # Draw from each matching stratum, then reject schedules violating 48-bar spacing.
        pools = {k: list(candidates[k]) for k in keys}
        for pool in pools.values():
            rng.shuffle(pool)
        for attempt in range(80):
            chosen = []
            ok = True
            for k in keys:
                n = targets[k]
                options = pools[k]
                if len(options) < n:
                    ok = False; break
                chosen.extend(options[:n])
            chosen.sort()
            if all(chosen[j]-chosen[j-1] >= 48 for j in range(1, len(chosen))):
                break
            for pool in pools.values():
                rng.shuffle(pool)
        else:
            continue
        rs = [rows[i+horizon]["c"]/rows[i+1]["o"]*cost-1 for i in chosen]
        vals.append(mean(rs))
    actual_mean = mean([x["net_return"] for x in actual])
    return {
        "requested": reps, "valid": len(vals), "matched_count": len(actual),
        "mean": mean(vals), "median": percentile(vals, .5), "p95": percentile(vals, .95),
        "actual_flagged_mean": actual_mean,
        "upper_tail": ((sum(v >= actual_mean for v in vals)+1)/(len(vals)+1)) if vals and actual_mean is not None else None
    }

def holm_adjust(rows, p_field, adjusted_field):
    # Missing/untestable configurations count as p=1, keeping the full 32-test family.
    ordered = sorted(rows, key=lambda x: x.get(p_field) if x.get(p_field) is not None else 1.0)
    m = len(ordered)
    running = 0.0
    for rank, item in enumerate(ordered):
        raw_p = item.get(p_field) if item.get(p_field) is not None else 1.0
        adj = min(1.0, (m-rank)*raw_p)
        running = max(running, adj)
        item[adjusted_field] = running

def main():
    os.makedirs(OUT, exist_ok=True)
    all_results, all_ledger, detector_counts, missing = [], [], {}, []
    for symbol in SYMBOLS:
        path = os.path.join(DATA, symbol+"_4H_Binance.csv")
        if not os.path.exists(path):
            missing.append(symbol); continue
        rows = read_rows(symbol)
        if len(rows) < 500:
            raise RuntimeError(f"{symbol}: too few candles")
        trend = trend_directions(rows)
        patterns = detect_patterns(rows, trend)
        detector_counts[symbol] = {
            "candles": len(rows), "pattern_events_after_48_bar_decluster": len(patterns),
            "by_family_direction_phase": {}
        }
        for p in patterns:
            k = "|".join((p["family"], p["direction"], p["phase"]))
            detector_counts[symbol]["by_family_direction_phase"][k] = detector_counts[symbol]["by_family_direction_phase"].get(k, 0)+1
        for n in LOOKBACKS:
            flagged_events = make_pattern_flags(rows, detect_up_breakouts(rows, n), patterns)
            for e in flagged_events:
                all_ledger.append({
                    "symbol": symbol, "lookback": n, "signal_index": e["i"],
                    "signal_time": datetime.fromtimestamp(rows[e["i"]]["t"]/1000, timezone.utc).isoformat(),
                    "boundary": e["boundary"], "pattern_flag": e["pattern_flag"],
                    "pattern_hits": e["pattern_hits"]
                })
            for split in SPLITS:
                bounds = split_bounds(rows, split)
                if not bounds: continue
                for horizon in HORIZONS:
                    for slip in SLIPS:
                        base = trades_for_split(rows, flagged_events, bounds, horizon, slip)
                        selected = spaced_subset([t for t in base if t["pattern_flag"]], MIN_PATTERN_SPACING)
                        row = {
                            "symbol": symbol, "lookback": n, "horizon_bars": horizon,
                            "split": split[0], "slippage_bps_per_side": slip,
                            "baseline": summarize(base), "pattern_flagged_subset": summarize(selected),
                            "pattern_retention_fraction": len(selected)/len(base) if base else None,
                            "pattern_family_counts": dict((k, sum(1 for t in selected for p in t["pattern_hits"] if p["family"] == k))
                                for k in sorted(PATTERN_FUNCTIONS)),
                        }
                        if split[0] == "validation":
                            row["bootstrap_vs_baseline"] = bootstrap_diff(base, selected, bounds,
                                f"{symbol}|{n}|{horizon}|{slip}|candlestick-sixbar-v1")
                            row["matched_random_28d_trend"] = matched_random(rows, bounds, horizon, selected, trend,
                                f"{symbol}|{n}|{horizon}|random-sixbar-v1", slip)
                        all_results.append(row)
    primary = [x for x in all_results if x["split"] == "validation" and x["slippage_bps_per_side"] == 1]
    for x in primary:
        x["random_p_raw"] = (x.get("matched_random_28d_trend") or {}).get("upper_tail")
    # Preserve the full 4 x 4 x 2 confirmatory family even if a market/configuration is missing.
    family = {(x["symbol"], x["lookback"], x["horizon_bars"]): x for x in primary}
    for symbol in SYMBOLS:
        for lookback in LOOKBACKS:
            for horizon in HORIZONS:
                key = (symbol, lookback, horizon)
                if key not in family:
                    placeholder = {"symbol": symbol, "lookback": lookback, "horizon_bars": horizon,
                                   "random_p_raw": 1.0, "random_p_holm": 1.0, "untestable": True}
                    primary.append(placeholder)
                    family[key] = placeholder
    holm_adjust(primary, "random_p_raw", "random_p_holm")
    # Copy adjusted p-values back into the main results.
    adj = {(x["symbol"], x["lookback"], x["horizon_bars"]): x["random_p_holm"] for x in primary}
    for x in all_results:
        if x["split"] == "validation" and x["slippage_bps_per_side"] == 1:
            x["random_p_holm"] = adj.get((x["symbol"], x["lookback"], x["horizon_bars"]))
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "status": "completed",
        "library": {"name": "TA-Lib", "version": getattr(talib, "__version__", "unknown")},
        "method": {
            "pattern_window": "six completed 4H candles immediately before the UP breakout candle; breakout candle excluded",
            "patterns": list(PATTERN_FUNCTIONS),
            "default_candle_settings": "TA-Lib library defaults; no custom settings",
            "trend_filter": "36-bar SMA; six consecutive SMA slope changes ending before pattern candle; bullish after downtrend, bearish after uptrend",
            "pattern_spacing": "48 candles per family/polarity/phase; Hikkake setup and confirmation retained separately; flagged breakout subset also de-clustered to 48 bars",
            "breakouts": "Existing UP Donchian close breakout; lookbacks 20/40/55/80; entry next open",
            "horizons": HORIZONS,
            "markets": SYMBOLS,
            "fee_per_side": FEE,
            "slippage_bps_per_side": SLIPS,
            "random_benchmark": "5,000 schedules per validation configuration and cost scenario, matched by UTC 28-day block and preceding SMA trend direction, with 48-bar spacing",
            "bootstrap": "1,000 paired 48-bar calendar-block replicates; report 95% interval and descriptive positive-share only; no bootstrap sign-share p-value is claimed",
            "multiple_testing": "Holm correction across the 32 validation market/lookback/horizon matched-random upper-tail tests at 1 bp slippage; bootstrap interval is descriptive uncertainty and is not converted into a p-value",
            "partition_purge": "Exclude the first and last 48 candles of each chronological partition; outcome horizons are also constrained to remain inside the effective partition",
            "recent_partition": "Previously exposed; descriptive only",
            "research_only": True
        },
        "missing_symbols": missing, "detector_counts": detector_counts,
        "results": all_results, "event_ledger": all_ledger
    }
    with open(os.path.join(OUT, "candlestick-six-bar-results.json"), "w") as f:
        json.dump(report, f, indent=2)
    cols = ["symbol","lookback","horizon_bars","split","slippage_bps_per_side","baseline_trades","flagged_trades",
            "retention_fraction","baseline_mean_net","flagged_mean_net","flagged_median_net","bootstrap_ci_low",
            "bootstrap_ci_high","bootstrap_positive_share_descriptive","random_valid","random_p95","random_upper_tail","random_p_holm"]
    with open(os.path.join(OUT, "candlestick-six-bar-summary.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(cols)
        for x in all_results:
            b, p = x["baseline"], x["pattern_flagged_subset"]
            boot, rnd = x.get("bootstrap_vs_baseline", {}), x.get("matched_random_28d_trend", {})
            ci = boot.get("ci95") or [None, None]
            w.writerow([x["symbol"],x["lookback"],x["horizon_bars"],x["split"],x["slippage_bps_per_side"],
                b["trades"],p["trades"],x["pattern_retention_fraction"],b["mean_net_return"],p["mean_net_return"],
                p["median_net_return"],ci[0],ci[1],boot.get("positive_share_descriptive"),
                rnd.get("valid"),rnd.get("p95"),rnd.get("upper_tail"),x.get("random_p_holm")])
    with open(os.path.join(OUT, "candlestick-pattern-event-ledger.json"), "w") as f:
        json.dump({"library_version": getattr(talib, "__version__", "unknown"),
                    "detector_counts": detector_counts, "patterns": all_ledger}, f, indent=2)
    print(json.dumps({"status":"completed","library_version":getattr(talib,"__version__","unknown"),
        "markets_loaded":len(SYMBOLS)-len(missing),"missing_symbols":missing,
        "pattern_events":sum(x["pattern_events_after_48_bar_decluster"] for x in detector_counts.values()),
        "result_rows":len(all_results),"primary_validation_random_tests":len(primary),
        "outputs":["research-results/candlestick-six-bar-breakout/candlestick-six-bar-results.json",
                   "research-results/candlestick-six-bar-breakout/candlestick-six-bar-summary.csv",
                   "research-results/candlestick-six-bar-breakout/candlestick-pattern-event-ledger.json"]}, indent=2))

if __name__ == "__main__":
    main()
