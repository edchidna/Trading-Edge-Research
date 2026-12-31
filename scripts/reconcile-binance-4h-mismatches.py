#!/usr/bin/env python3
"""Read-only DATA-01 reconciliation against checksum-verified Binance daily archives and REST."""
import csv, hashlib, io, json, urllib.parse, urllib.request, zipfile
from datetime import datetime
from decimal import Decimal
from pathlib import Path

BASE = "https://data.binance.vision/data/spot"
API = "https://data-api.binance.vision/api/v3/klines"
OUT = Path("verification-output")
SYMBOLS = ("BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT")
FIELDS = (("Open", 1), ("High", 2), ("Low", 3), ("Close", 4),
          ("Volume", 5), ("CloseTime", 6), ("QuoteVolume", 7), ("Trades", 8))
SHARED = ("2020-10-27T04:00:00Z", "2021-01-11T08:00:00Z",
          "2021-01-21T08:00:00Z", "2021-12-24T00:00:00Z",
          "2021-12-27T04:00:00Z")
BTC_ONLY = ("2018-11-26T00:00:00Z", "2018-12-17T08:00:00Z",
            "2019-05-08T08:00:00Z", "2019-10-01T04:00:00Z",
            "2019-12-04T04:00:00Z", "2019-12-04T08:00:00Z",
            "2017-09-06T12:00:00Z", "2026-12-21T00:00:00Z")
CACHE = {}

def ms(value):
    if str(value).isdigit():
        stamp = int(value)
        # Binance public-data archives use microsecond timestamps from 2025-01-01.
        return stamp // 1000 if stamp > 100_000_000_000_000 else stamp
    return int(datetime.fromisoformat(str(value).replace("Z", "+00:00")).timestamp() * 1000)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Trading-Edge-Research-DATA01/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        return response.read()

def daily_archive(symbol, interval, date):
    url = f"{BASE}/daily/klines/{symbol}/{interval}/{symbol}-{interval}-{date}.zip"
    if url not in CACHE:
        raw = get(url)
        expected = get(url + ".CHECKSUM").decode().strip().split()[0].lower()
        actual = hashlib.sha256(raw).hexdigest()
        if expected != actual:
            raise ValueError(f"SHA-256 mismatch: {url}; expected={expected}; actual={actual}")
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            names = [n for n in z.namelist() if n.lower().endswith(".csv")]
            if len(names) != 1:
                raise ValueError(f"Expected one CSV member in {url}; found={names}")
            rows = {}
            for row in csv.reader(io.StringIO(z.read(names[0]).decode("utf-8-sig"))):
                if row and row[0].strip():
                    try:
                        rows[ms(row[0])] = row
                    except ValueError:
                        pass
        CACHE[url] = (rows, actual)
    rows, digest = CACHE[url]
    return rows, digest, url

def read_project():
    result = {}
    for symbol in SYMBOLS:
        path = Path("market-data") / f"{symbol}_4H_Binance.csv"
        with path.open(newline="", encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                result[(symbol, ms(row["OpenTime"]))] = [
                    str(ms(row["OpenTime"])), row["Open"], row["High"], row["Low"],
                    row["Close"], row["Volume"], str(ms(row["CloseTime"])),
                    row["QuoteVolume"], row["Trades"]]
    return result

def norm(row, idx, name):
    value = row[idx]
    if name == "CloseTime":
        return str(ms(value))
    try:
        return str(Decimal(value).normalize())
    except Exception:
        return value.strip()

def compare(project, reference):
    if project is None:
        return {"status": "missing_project_row", "differences": []}
    if reference is None:
        return {"status": "missing_reference_row", "differences": []}
    diffs = []
    for name, idx in FIELDS:
        if norm(project, idx, name) != norm(reference, idx, name):
            diffs.append({"field": name, "project": project[idx], "reference": reference[idx]})
    price = any(x["field"] in ("Open", "High", "Low", "Close") for x in diffs)
    flow = any(x["field"] in ("Volume", "QuoteVolume", "Trades") for x in diffs)
    status = "price_discrepancy" if price else "flow_discrepancy" if flow else "metadata_discrepancy" if diffs else "matching"
    return {"status": status, "differences": diffs}

def rest_rows(symbol, interval, start, limit=1):
    query = urllib.parse.urlencode({"symbol": symbol, "interval": interval, "startTime": start, "limit": limit})
    return [[str(x) for x in row] for row in json.loads(get(API + "?" + query))]

def aggregate_1h(rows):
    if len(rows) != 4:
        raise ValueError(f"Expected four hourly rows; got {len(rows)}")
    return [rows[0][0], rows[0][1],
            str(max(Decimal(r[2]) for r in rows)),
            str(min(Decimal(r[3]) for r in rows)), rows[-1][4],
            str(sum((Decimal(r[5]) for r in rows), Decimal(0))), rows[-1][6],
            str(sum((Decimal(r[7]) for r in rows), Decimal(0))),
            str(sum((Decimal(r[8]) for r in rows), Decimal(0)))]

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    project = read_project()
    targets = [(s, t) for t in SHARED for s in SYMBOLS]
    targets.extend(("BTCUSDT", t) for t in BTC_ONLY)
    results, errors = [], []
    for symbol, iso in targets:
        opened, date = ms(iso), iso[:10]
        local = project.get((symbol, opened))
        for reference in ("daily_archive", "current_rest_api"):
            try:
                if reference == "daily_archive":
                    rows, digest, url = daily_archive(symbol, "4h", date)
                    row = rows.get(opened)
                else:
                    rows = rest_rows(symbol, "4h", opened)
                    row, digest, url = (rows[0] if rows else None), None, API
                result = compare(local, row)
                item = {"symbol": symbol, "openTime": iso, "reference": reference,
                        **result, "archiveSha256": digest, "sourceUrl": url}
                if result["status"] != "matching":
                    item["projectRow"] = local
                    item["referenceRow"] = row
                results.append(item)
            except Exception as exc:
                errors.append({"symbol": symbol, "openTime": iso, "reference": reference, "error": str(exc)})
                results.append({"symbol": symbol, "openTime": iso, "reference": reference,
                                "status": "retrieval_failure", "differences": [], "error": str(exc)})

    child_checks = []
    open_ms = ms("2021-01-21T08:00:00Z")
    for symbol in ("BTCUSDT", "ETHUSDT"):
        for reference in ("daily_1h_child_aggregate", "rest_1h_child_aggregate"):
            try:
                if reference.startswith("daily"):
                    rows, digest, url = daily_archive(symbol, "1h", "2021-01-21")
                    children = [rows.get(open_ms + n * 3600000) for n in range(4)]
                    if any(x is None for x in children):
                        raise ValueError("Missing one or more 1h daily archive child rows")
                else:
                    children, digest, url = rest_rows(symbol, "1h", open_ms, 4), None, API
                aggregate = aggregate_1h(children)
                child_checks.append({"symbol": symbol, "openTime": "2021-01-21T08:00:00Z",
                                     "reference": reference,
                                     **compare(project.get((symbol, open_ms)), aggregate),
                                     "archiveSha256": digest, "sourceUrl": url})
            except Exception as exc:
                errors.append({"symbol": symbol, "openTime": "2021-01-21T08:00:00Z",
                               "reference": reference, "error": str(exc)})
                child_checks.append({"symbol": symbol, "openTime": "2021-01-21T08:00:00Z",
                                     "reference": reference, "status": "retrieval_failure",
                                     "differences": [], "error": str(exc)})

    counts = {}
    for item in results + child_checks:
        key = item["reference"] + ":" + item["status"]
        counts[key] = counts.get(key, 0) + 1
    report = {
        "purpose": "Read-only cross-source reconciliation. Project CSVs are never modified.",
        "targetRows": len(targets), "checksumVerifiedDailyArchives": len(CACHE),
        "counts": counts, "retrievalErrors": errors, "results": results,
        "childAggregationChecks": child_checks,
        "interpretation": [
            "Daily archive or REST agreement is a consistency result, not independent proof of original truth.",
            "1h child aggregation is diagnostic and is not assumed canonical by itself.",
            "No source row is replaced or silently corrected."
        ]
    }
    path = OUT / "data01-daily-rest-reconciliation.json"
    path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"targetRows": len(targets), "checksumVerifiedDailyArchives": len(CACHE),
                      "counts": counts, "retrievalErrors": len(errors), "report": str(path)}, indent=2))
    flagged_checks = [x for x in results if x["reference"] in ("daily_archive", "current_rest_api")]
    if (errors or len(flagged_checks) != 56
            or any(x.get("status") != "matching" for x in flagged_checks)
            or len(child_checks) != 4
            or any(x.get("status") != "matching" for x in child_checks)):
        raise SystemExit("DATA-01 flagged-row daily/REST corroboration or 1h child checks failed; research must remain blocked.")

if __name__ == "__main__":
    main()
