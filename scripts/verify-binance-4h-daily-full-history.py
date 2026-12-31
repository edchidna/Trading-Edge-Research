#!/usr/bin/env python3
"""Full-history DATA-01 gate: compare every eligible local 4h candle with checksummed Binance daily archives."""
import csv, hashlib, io, json, time, urllib.request, urllib.error, zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from pathlib import Path

BASE = "https://data.binance.vision/data/spot/daily/klines"
SYMBOLS = ("BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT")
FIELDS = (("Open", 1), ("High", 2), ("Low", 3), ("Close", 4),
          ("Volume", 5), ("CloseTime", 6), ("QuoteVolume", 7), ("Trades", 8))
BAR_MS = 14_400_000
CLOSE_OFFSET = BAR_MS - 1
OUT = Path("verification-output")
MAX_WORKERS = 12

def to_ms(value):
    value = str(value).strip()
    if value.isdigit():
        n = int(value)
        return n // 1000 if n > 100_000_000_000_000 else n
    return int(datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp() * 1000)

def norm(value, name):
    if name == "CloseTime":
        return str(to_ms(value))
    if name == "Trades":
        return str(int(value))
    return format(Decimal(str(value)).normalize(), "f")

def get(url):
    last = None
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Trading-Edge-Research-DATA01/1.0"})
            with urllib.request.urlopen(req, timeout=45) as response:
                return response.read()
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                raise RuntimeError(f"HTTP 404: {url}") from exc
            last = exc
            retry_after = exc.headers.get("Retry-After")
            delay = float(retry_after) if retry_after and retry_after.isdigit() else min(2 ** attempt, 30)
        except Exception as exc:
            last = exc
            delay = min(2 ** attempt, 30)
        if attempt < 5:
            time.sleep(delay)
    raise RuntimeError(f"download failed after retries: {url}: {last}")

def read_project(symbol):
    path = Path("market-data") / f"{symbol}_4H_Binance.csv"
    raw = path.read_bytes()
    rows = {}
    with path.open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        required = {"OpenTime", "Open", "High", "Low", "Close", "Volume", "CloseTime", "QuoteVolume", "Trades"}
        if not required.issubset(set(reader.fieldnames or [])):
            raise RuntimeError(f"{symbol}: required CSV columns missing")
        for line, row in enumerate(reader, 2):
            opened, closed = to_ms(row["OpenTime"]), to_ms(row["CloseTime"])
            full = closed == opened + CLOSE_OFFSET
            values = [Decimal(row[k]) for k in ("Open", "High", "Low", "Close", "Volume", "QuoteVolume")]
            o, h, l, c, volume, quote = values
            trades = int(row["Trades"])
            prices = all(x.is_finite() and x > 0 for x in (o, h, l, c)) and h >= max(o, c, l) and l <= min(o, c, h)
            flow = volume.is_finite() and volume >= 0 and quote.is_finite() and quote >= 0 and trades >= 0
            eligible = full and prices and flow
            if opened in rows:
                raise RuntimeError(f"{symbol}: duplicate OpenTime at CSV line {line}")
            rows[opened] = {"row": row, "line": line, "eligible": eligible, "full": full}
    if not rows:
        raise RuntimeError(f"{symbol}: empty project CSV")
    return rows, hashlib.sha256(raw).hexdigest()

def date_keys(rows):
    return sorted({datetime.fromtimestamp(t / 1000, timezone.utc).strftime("%Y-%m-%d")
                   for t, item in rows.items() if item["eligible"]})

def fetch_daily(task):
    symbol, day = task
    url = f"{BASE}/{symbol}/4h/{symbol}-4h-{day}.zip"
    raw = get(url)
    checksum_text = get(url + ".CHECKSUM").decode("utf-8", "replace").strip()
    expected = checksum_text.split()[0].lower() if checksum_text else ""
    actual = hashlib.sha256(raw).hexdigest()
    if len(expected) != 64 or expected != actual:
        raise RuntimeError(f"SHA-256 mismatch for {url}: expected={expected!r}, actual={actual}")
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        members = [name for name in archive.namelist() if name.lower().endswith(".csv")]
        if len(members) != 1:
            raise RuntimeError(f"{url}: expected exactly one CSV member, found {members}")
        content = archive.read(members[0]).decode("utf-8-sig")
    candles = {}
    for row in csv.reader(io.StringIO(content)):
        if len(row) < 9:
            continue
        try:
            opened = to_ms(row[0])
        except Exception:
            continue
        candles[opened] = row
    return {"symbol": symbol, "date": day, "url": url, "sha256": actual, "rows": candles}

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    project, project_hashes = {}, {}
    tasks = []
    for symbol in SYMBOLS:
        rows, digest = read_project(symbol)
        project[symbol] = rows
        project_hashes[symbol] = digest
        tasks.extend((symbol, day) for day in date_keys(rows))

    print(f"Daily archive gate: {len(tasks)} symbol-days; bounded concurrency={MAX_WORKERS}.")
    archives, retrieval_errors = {}, []
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        future_map = {pool.submit(fetch_daily, task): task for task in tasks}
        for future in as_completed(future_map):
            symbol, day = future_map[future]
            try:
                result = future.result()
                archives[(symbol, day)] = result
            except Exception as exc:
                retrieval_errors.append({"symbol": symbol, "date": day, "error": str(exc)})

    mismatches, missing_reference, missing_project = [], [], []
    matched = eligible_count = official_count = 0
    for symbol in SYMBOLS:
        rows = project[symbol]
        for (archive_symbol, day), archive in archives.items():
            if archive_symbol != symbol:
                continue
            for opened, reference in archive["rows"].items():
                eligible_count_for_day = opened in rows and rows[opened]["eligible"]
                if eligible_count_for_day:
                    official_count += 1
            for opened, item in rows.items():
                if not item["eligible"]:
                    continue
                dt = datetime.fromtimestamp(opened / 1000, timezone.utc).strftime("%Y-%m-%d")
                if dt != day:
                    continue
                eligible_count += 1
                reference = archive["rows"].get(opened)
                if reference is None:
                    missing_reference.append({"symbol": symbol, "openTime": opened, "line": item["line"]})
                    continue
                differences = []
                source = item["row"]
                for name, index in FIELDS:
                    local_value = source[name]
                    official_value = reference[index]
                    if norm(local_value, name) != norm(official_value, name):
                        differences.append({"field": name, "project": local_value, "daily_archive": official_value})
                if differences:
                    mismatches.append({"symbol": symbol, "openTime": opened, "line": item["line"], "differences": differences})
                else:
                    matched += 1
            for opened in archive["rows"]:
                if not (datetime.fromtimestamp(opened / 1000, timezone.utc).strftime("%Y-%m-%d") == day):
                    continue
                if opened not in rows:
                    missing_project.append({"symbol": symbol, "openTime": opened})

    # Missing/unverifiable day archives block every eligible local candle on that symbol-day.
    unavailable_days = {(x["symbol"], x["date"]) for x in retrieval_errors}
    blocked_rows = sum(1 for symbol in SYMBOLS for opened, item in project[symbol].items()
                       if item["eligible"] and
                       (symbol, datetime.fromtimestamp(opened / 1000, timezone.utc).strftime("%Y-%m-%d")) in unavailable_days)
    passed = not retrieval_errors and not mismatches and not missing_reference
    report = {
        "purpose": "Read-only full-history comparison of every eligible local Spot 4h candle against the checksum-verified Binance daily archive.",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "status": "passed" if passed else "failed",
        "source_policy": "Daily checksum-verified ZIP is the frozen historical source. Monthly archives are secondary report-only checks. REST corroboration of flagged rows is performed by reconcile-binance-4h-mismatches.py.",
        "project_csv_sha256": project_hashes,
        "eligible_project_rows": eligible_count,
        "matched_rows": matched,
        "mismatch_count": len(mismatches),
        "missing_daily_reference_count": len(missing_reference),
        "daily_archive_symbol_days_expected": len(tasks),
        "daily_archive_symbol_days_verified": len(archives),
        "retrieval_or_checksum_failures": len(retrieval_errors),
        "eligible_rows_blocked_by_unavailable_archives": blocked_rows,
        "official_rows_absent_from_project_count": len(missing_project),
        "official_rows_absent_from_project_not_inserted": True,
        "excluded_invalid_or_short_duration_rows": sum(1 for s in SYMBOLS for x in project[s].values() if not x["eligible"]),
        "archive_manifest": [{"symbol": x["symbol"], "date": x["date"], "url": x["url"], "sha256": x["sha256"], "archive_rows": len(x["rows"])} for x in sorted(archives.values(), key=lambda x: (x["symbol"], x["date"]))],
        "mismatches": mismatches,
        "missing_daily_reference": missing_reference,
        "retrieval_errors": retrieval_errors,
        "official_rows_absent_from_project": missing_project[:500],
        "limitations": ["Rows absent from project CSV are recorded, not inserted.", "Only exact full-duration, valid OHLC/flow project rows are eligible; invalid and shortened rows remain excluded under the approved integrity policy.", "REST corroboration for the 28 known flagged rows is a separate mandatory workflow gate."]
    }
    path = OUT / "data01-full-history-daily-archive-gate.json"
    path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: report[k] for k in ("status", "eligible_project_rows", "matched_rows", "mismatch_count", "missing_daily_reference_count", "daily_archive_symbol_days_expected", "daily_archive_symbol_days_verified", "retrieval_or_checksum_failures", "eligible_rows_blocked_by_unavailable_archives", "official_rows_absent_from_project_count")}, indent=2))
    if not passed:
        raise SystemExit("DATA-01 full-history daily archive gate failed; research calculations must not run.")

if __name__ == "__main__":
    main()
