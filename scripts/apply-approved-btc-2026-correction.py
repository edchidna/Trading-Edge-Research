#!/usr/bin/env python3
"""Apply the user-approved BTCUSDT 2026-12-21 4h correction after live source revalidation."""
import csv, hashlib, io, json, urllib.parse, urllib.request, zipfile
from decimal import Decimal
from pathlib import Path

CSV_PATH = Path("market-data/BTCUSDT_4H_Binance.csv")
EVIDENCE_PATH = Path("research-evidence/DATA-01-BTCUSDT-2026-12-21-correction.json")
RECEIPT_PATH = Path("research-evidence/DATA-01-BTCUSDT-2026-12-21-application-receipt.json")
BASE = "https://data.binance.vision/data/spot"
API = "https://data-api.binance.vision/api/v3/klines"
OPEN_ISO = "2026-12-21T00:00:00Z"
OPEN_MS = 1797811200000
EXPECTED_OLD = ["2026-12-21T00:00:00.0000000+00:00","46442.96000000","46472.66000000","45775.00000000","45906.50000000","1430.19296000","2026-12-21T03:59:59.9990000+00:00","65895885.59851500","324507"]
EXPECTED_NEW = ["2026-12-21T00:00:00.0000000+00:00","46442.96000000","46472.66000000","45510.72000000","45580.63000000","3233.01714000","2026-12-21T03:59:59.9990000+00:00","148505056.01912750","768429"]

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent":"Trading-Edge-Research-DATA01/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

def norm_ms(value):
    n = int(value)
    return n // 1000 if n > 100_000_000_000_000 else n

def dec(value):
    return Decimal(value).normalize()

def main():
    evidence = json.loads(EVIDENCE_PATH.read_text(encoding="utf-8"))
    if evidence["originalFileGitBlobSha"] != "794d015f034d7a49ac23437322a5a3bbe0dc9683":
        raise SystemExit("Evidence original blob SHA does not match the approved source file.")

    day = "2026-12-21"
    archive_url = f"{BASE}/daily/klines/BTCUSDT/4h/BTCUSDT-4h-{day}.zip"
    archive_bytes = fetch(archive_url)
    checksum_text = fetch(archive_url + ".CHECKSUM").decode("utf-8").strip()
    expected_sha = checksum_text.split()[0].lower()
    actual_sha = hashlib.sha256(archive_bytes).hexdigest()
    if actual_sha != expected_sha:
        raise SystemExit(f"Daily archive SHA-256 failed: expected {expected_sha}, got {actual_sha}")
    with zipfile.ZipFile(io.BytesIO(archive_bytes)) as z:
        members = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if len(members) != 1:
            raise SystemExit(f"Expected one archive CSV, found {members}")
        archive_rows = list(csv.reader(io.StringIO(z.read(members[0]).decode("utf-8-sig"))))
    daily_matches = []
    for candidate in archive_rows:
        if not candidate:
            continue
        try:
            if norm_ms(candidate[0]) == OPEN_MS:
                daily_matches.append(candidate)
        except ValueError:
            continue
    if len(daily_matches) != 1:
        raise SystemExit(f"Expected one daily archive target row, found {len(daily_matches)}")
    daily_row = daily_matches[0]

    query = urllib.parse.urlencode({"symbol":"BTCUSDT","interval":"4h","startTime":OPEN_MS,"limit":1})
    api_payload = json.loads(fetch(API + "?" + query))
    if len(api_payload) != 1 or norm_ms(api_payload[0][0]) != OPEN_MS:
        raise SystemExit("REST API did not return exactly the requested candle.")
    api_row = [str(v) for v in api_payload[0]]
    for i in (1,2,3,4,5,7):
        if dec(daily_row[i]) != dec(api_row[i]):
            raise SystemExit("Daily archive and REST numeric fields disagree.")
    if int(daily_row[8]) != int(api_row[8]):
        raise SystemExit("Daily archive and REST trade counts disagree.")
    if norm_ms(daily_row[6]) != OPEN_MS + 14_399_999 or norm_ms(api_row[6]) != OPEN_MS + 14_399_999:
        raise SystemExit("Daily archive or REST CloseTime is not the expected full 4h boundary.")
    source_values = [daily_row[1],daily_row[2],daily_row[3],daily_row[4],daily_row[5],daily_row[7],daily_row[8]]
    expected_values = ["46442.96000000","46472.66000000","45510.72000000","45580.63000000","3233.01714000","148505056.01912750","768429"]
    if [dec(v) for v in source_values[:6]] != [dec(v) for v in expected_values[:6]] or source_values[6] != expected_values[6]:
        raise SystemExit(f"Verified source values changed from approved values: {source_values}")

    raw = CSV_PATH.read_bytes()
    git_blob_sha = hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw).hexdigest()
    if git_blob_sha != evidence["originalFileGitBlobSha"]:
        raise SystemExit(f"Original CSV Git blob SHA mismatch: {git_blob_sha}")
    before_sha = hashlib.sha256(raw).hexdigest()
    text = raw.decode("utf-8")
    old_line = ",".join('"' + value + '"' for value in EXPECTED_OLD)
    new_line = ",".join('"' + value + '"' for value in EXPECTED_NEW)
    if text.count(old_line) != 1:
        raise SystemExit(f"Expected exact original CSV row once, found {text.count(old_line)}")
    new_text = text.replace(old_line, new_line, 1)
    new_bytes = new_text.encode("utf-8")
    after_sha = hashlib.sha256(new_bytes).hexdigest()
    CSV_PATH.write_bytes(new_bytes)

    receipt = {
        "purpose":"Application receipt for the single user-approved BTCUSDT 2026-12-21 4h correction.",
        "approval":"User approved on 2026-12-29.",
        "symbol":"BTCUSDT","interval":"4h","openTime":OPEN_ISO,
        "originalCsvSha256":before_sha,"correctedCsvSha256":after_sha,
        "originalFileGitBlobSha":evidence["originalFileGitBlobSha"],
        "originalRow":EXPECTED_OLD,"correctedRow":EXPECTED_NEW,
        "dailyArchiveUrl":archive_url,"dailyArchiveSha256":actual_sha,
        "restEndpoint":API,"restParams":{"symbol":"BTCUSDT","interval":"4h","startTime":OPEN_MS,"limit":1},
        "dailyArchiveRestAgreement":True,"onlyTargetRowChanged":True,
        "fieldsChanged":["Low","Close","Volume","QuoteVolume","Trades"],
        "fieldsUnchanged":["Open","High","OpenTime","CloseTime"]
    }
    RECEIPT_PATH.write_text(json.dumps(receipt,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"status":"corrected","openTime":OPEN_ISO,"originalCsvSha256":before_sha,
                      "correctedCsvSha256":after_sha,"dailyArchiveSha256":actual_sha,
                      "archiveRestAgreement":True},indent=2))

if __name__ == "__main__":
    main()
