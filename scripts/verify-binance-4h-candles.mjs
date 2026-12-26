// Read-only comparison of project 4h candles with Binance public archives and REST.
// Original project CSVs are never modified. Outputs are reports only.
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const BASE = "https://data.binance.vision/data/spot";
const API = "https://data-api.binance.vision/api/v3/klines";
const OUT = "verification-output";
const TIMEOUT_MS = 45000;
const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const FIELDS = [
  ["Open", 1], ["High", 2], ["Low", 3], ["Close", 4],
  ["Volume", 5], ["CloseTime", 6], ["QuoteVolume", 7], ["Trades", 8]
];
const CORRECTIONS = {
  BTCUSDT: ["2021-08-02", "2022-03-10", "2022-03-22", "2022-03-14"],
  ETHUSDT: ["2021-06-28", "2021-12-17", "2022-03-10"],
  SOLUSDT: ["2022-03-10"],
  BNBUSDT: ["2021-11-01", "2021-10-23", "2022-03-10", "2022-03-28", "2022-04-08", "2021-11-09", "2022-01-26"]
};
const SPECIAL = [
  ["BTCUSDT", "2021-01-21T08:00:00Z"],
  ["ETHUSDT", "2021-01-21T08:00:00Z"],
  ["BTCUSDT", "2021-04-23T00:00:00Z"],
  ["ETHUSDT", "2021-04-23T00:00:00Z"]
];

function csvCells(line) {
  const cells = [];
  let value = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (quoted && line[i + 1] === '"') { value += '"'; i++; }
      else quoted = !quoted;
    } else if (c === "," && !quoted) {
      cells.push(value); value = "";
    } else value += c;
  }
  cells.push(value);
  return cells;
}
function norm(v) {
  if (v === undefined || v === null || v === "") return "";
  const s = String(v).trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const [a, b = ""] = s.split(".");
    const tail = b.replace(/0+$/, "");
    return a + (tail ? "." + tail : "");
  }
  return s;
}
function ts(v) { return Date.parse(v); }
function archivePath(kind, symbol, date) {
  if (kind === "daily") return BASE + "/daily/klines/" + symbol + "/4h/" + symbol + "-4h-" + date + ".zip";
  const month = date.slice(0, 7);
  return BASE + "/monthly/klines/" + symbol + "/4h/" + symbol + "-4h-" + month + ".zip";
}
async function get(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { signal: controller.signal, headers: { "user-agent": "Trading-Edge-Research-candle-verification/1.0" } });
    if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
    return Buffer.from(await r.arrayBuffer());
  } finally { clearTimeout(timer); }
}
async function archiveRows(kind, symbol, date, cache) {
  const url = archivePath(kind, symbol, date);
  if (cache.has(url)) return cache.get(url);
  const pair = await Promise.all([get(url), get(url + ".CHECKSUM")]);
  const zip = pair[0], checksum = pair[1];
  const expected = checksum.toString("utf8").trim().split(/\s+/)[0].toLowerCase();
  const actual = createHash("sha256").update(zip).digest("hex");
  if (!/^[a-f0-9]{64}$/.test(expected) || actual !== expected)
    throw new Error("Checksum mismatch or unreadable checksum: " + url + "; expected=" + expected + "; actual=" + actual);
  const tmp = join("/tmp", "te-" + kind + "-" + symbol + "-" + date.replaceAll("-", "") + ".zip");
  const fs = await import("node:fs/promises");
  await fs.writeFile(tmp, zip);
  let entries;
  try { entries = execFileSync("unzip", ["-Z1", tmp], { encoding: "utf8" }).trim().split(/\r?\n/); }
  catch (e) { throw new Error("Cannot list ZIP " + url + ": " + e.message); }
  const csvName = entries.find(x => x.toLowerCase().endsWith(".csv"));
  if (!csvName) throw new Error("No CSV member in " + url);
  const content = execFileSync("unzip", ["-p", tmp, csvName], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  const rows = new Map();
  for (const line of content.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const c = csvCells(line);
    const open = Number(c[0]);
    if (Number.isFinite(open)) rows.set(open, c);
  }
  verifiedArchives++;
  const result = { rows, sha256: actual, url, csvName };
  cache.set(url, result);
  return result;
}
async function readProject(symbol) {
  const path = "market-data/" + symbol + "_4H_Binance.csv";
  const content = await readFile(path, "utf8");
  const rows = new Map();
  for (const line of content.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const c = csvCells(line);
    const open = ts(c[0]);
    if (Number.isFinite(open)) rows.set(open, c);
  }
  return rows;
}
function compare(project, reference) {
  if (!project) return { status: "missing_project_row", differences: [] };
  if (!reference) return { status: "missing_reference_row", differences: [] };
  const differences = [];
  for (const [name, idx] of FIELDS) {
    const p = idx === 6 ? String(ts(project[idx])) : norm(project[idx]);
    const r = idx === 6 ? String(Number(reference[idx])) : norm(reference[idx]);
    if (p !== r) differences.push({ field: name, project: project[idx], reference: reference[idx] });
  }
  const priceDiff = differences.some(d => ["Open", "High", "Low", "Close"].includes(d.field));
  const flowDiff = differences.some(d => ["Volume", "QuoteVolume", "Trades"].includes(d.field));
  const status = priceDiff ? "price_discrepancy" : flowDiff ? "flow_discrepancy" : differences.length ? "metadata_discrepancy" : "matching";
  return { status, differences };
}

await mkdir(OUT, { recursive: true });
const project = new Map();
for (const s of SYMBOLS) project.set(s, await readProject(s));
const archiveCache = new Map();
let verifiedArchives = 0;
const results = [];
const failures = [];
const dailyTargets = new Map();
for (const [symbol, dates] of Object.entries(CORRECTIONS)) {
  for (const date of dates) dailyTargets.set(symbol + "|" + date, { symbol, date, kind: "correction_date" });
}
for (const [symbol, iso] of SPECIAL) {
  const date = iso.slice(0, 10);
  dailyTargets.set(symbol + "|" + date, { symbol, date, kind: "special_timestamp" });
}

console.log("Daily archive checks: " + dailyTargets.size + " symbol/date files");
for (const target of dailyTargets.values()) {
  const symbol = target.symbol, date = target.date, kind = target.kind;
  try {
    const archive = await archiveRows("daily", symbol, date, archiveCache);
    const projectRows = project.get(symbol);
    const start = Date.parse(date + "T00:00:00Z");
    const end = start + 24 * 60 * 60 * 1000;
    const expectedTimes = kind === "correction_date"
      ? [...projectRows.keys()].filter(t => t >= start && t < end).sort((a,b)=>a-b)
      : SPECIAL.filter(x => x[0] === symbol && x[1].slice(0,10) === date).map(x => Date.parse(x[1]));
    if (expectedTimes.length === 0) {
      results.push({ symbol, date, reference: "daily_archive", status: "no_project_rows_for_date", differences: [] });
      continue;
    }
    for (const openMs of expectedTimes) {
      const cmp = compare(projectRows.get(openMs), archive.rows.get(openMs));
      results.push({
        symbol, openTime: new Date(openMs).toISOString(), date,
        reference: "daily_archive", checkType: kind, status: cmp.status, differences: cmp.differences,
        archiveSha256: archive.sha256, archiveUrl: archive.url
      });
    }
  } catch (e) {
    failures.push({ symbol, date, reference: "daily_archive", error: e.message });
    results.push({ symbol, date, reference: "daily_archive", status: "retrieval_failure", error: e.message, differences: [] });
  }
}

console.log("Monthly archive checks for four special timestamps");
for (const [symbol, iso] of SPECIAL) {
  const openMs = Date.parse(iso), date = iso.slice(0,10);
  try {
    const archive = await archiveRows("monthly", symbol, date, archiveCache);
    const cmp = compare(project.get(symbol).get(openMs), archive.rows.get(openMs));
    results.push({
      symbol, openTime: iso, date, reference: "monthly_archive", checkType: "special_timestamp",
      status: cmp.status, differences: cmp.differences, archiveSha256: archive.sha256, archiveUrl: archive.url
    });
  } catch (e) {
    failures.push({ symbol, date, reference: "monthly_archive", error: e.message });
    results.push({ symbol, openTime: iso, date, reference: "monthly_archive", status: "retrieval_failure", error: e.message, differences: [] });
  }
}

console.log("Current REST API checks for four special timestamps");
for (const [symbol, iso] of SPECIAL) {
  const openMs = Date.parse(iso);
  try {
    const url = API + "?symbol=" + symbol + "&interval=4h&startTime=" + openMs + "&limit=1";
    const bytes = await get(url);
    const arr = JSON.parse(bytes.toString("utf8"));
    const row = Array.isArray(arr) && arr.length ? arr[0].map(String) : null;
    const cmp = compare(project.get(symbol).get(openMs), row);
    results.push({
      symbol, openTime: iso, date: iso.slice(0,10), reference: "current_rest_api",
      checkType: "special_timestamp", status: cmp.status, differences: cmp.differences, apiUrl: url
    });
  } catch (e) {
    failures.push({ symbol, openTime: iso, reference: "current_rest_api", error: e.message });
    results.push({ symbol, openTime: iso, date: iso.slice(0,10), reference: "current_rest_api", status: "retrieval_failure", error: e.message, differences: [] });
  }
}

const counts = {};
for (const r of results) counts[r.reference + ":" + r.status] = (counts[r.reference + ":" + r.status] || 0) + 1;
const report = {
  generatedAt: new Date().toISOString(),
  purpose: "Read-only comparison; no source CSV modifications.",
  methodology: {
    projectFieldsCompared: FIELDS.map(x => x[0]),
    correctionFiles: Object.values(CORRECTIONS).reduce((n, a) => n + a.length, 0),
    correctionProjectRowsExpected: 90,
    specialTimestamps: SPECIAL,
    verifiedArchiveCount: verifiedArchives,
    archiveRetrievalFailures: failures.filter(f => f.reference !== "current_rest_api").length,
    archiveChecksumsVerified: failures.every(f => f.reference === "current_rest_api") && verifiedArchives > 0,
    caveat: "Daily archives and REST are documented as Binance kline data; agreement is a consistency check, not independent proof of original truth. Monthly archives may contain older unreconciled values."
  },
  counts, failures, results
};
await writeFile(join(OUT, "candle-verification.json"), JSON.stringify(report, null, 2) + "\n");
const csvHeader = ["symbol","openTime","date","reference","checkType","status","differences","archiveSha256","archiveUrl","apiUrl","error"];
const csvRows = results.map(r => [
  r.symbol || "", r.openTime || "", r.date || "", r.reference || "", r.checkType || "",
  r.status || "", JSON.stringify(r.differences || []), r.archiveSha256 || "",
  r.archiveUrl || "", r.apiUrl || "", r.error || ""
].map(v => '"' + String(v).replaceAll('"','""') + '"').join(","));
await writeFile(join(OUT, "candle-verification.csv"), [csvHeader.join(","), ...csvRows].join("\n") + "\n");
const md = [
  "# Binance 4H candle verification", "",
  "Generated: " + report.generatedAt, "", "## Summary", "",
  ...Object.entries(counts).map(([k,v]) => "- " + k + ": " + v),
  "- Retrieval/check failures: " + failures.length, "", "## Interpretation", "",
  "- Matching means compared fields agree after decimal trailing-zero normalization.",
  "- Price discrepancy means at least one OHLC field differs.",
  "- Flow discrepancy means volume, quote volume or trade count differs while OHLC agrees.",
  "- Metadata discrepancy covers CloseTime differences.",
  "- Retrieval failure means no conclusion can be drawn for that reference.",
  "- Archive checksums are verified before ZIP contents are read.",
  "- Daily archive and REST agreement is not independent confirmation of original truth.",
  "", "Full row-level details are in candle-verification.csv and candle-verification.json.", ""
].join("\n");
await writeFile(join(OUT, "candle-verification-summary.md"), md);
console.log(JSON.stringify({ counts, failures: failures.length, outputs: OUT }, null, 2));
if (failures.length) process.exitCode = 1;
