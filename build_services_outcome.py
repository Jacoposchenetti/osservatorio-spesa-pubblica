"""
Builds app/services_outcome.js (window.SERVICES_OUTCOME):
Real Municipal Service Quality ("Outcome vs Spesa") combining:
  1. ISPRA Catasto Nazionale Rifiuti 2025 (all ~7,896 Italian municipalities):
     - Recycling rate (% Raccolta Differenziata vs 65% Italian statutory target)
     - Municipal waste per inhabitant (kg/ab.) cross-linked with SIOPE 2025 waste spend (rifPc)
  2. MEF / SOSE OpenCivitas 2023 (all RSO municipalities across 4 fundamental functions:
     Amministrazione, Polizia Locale, Rifiuti, Viabilità & Territorio):
     - Official SOSE output score (COORD_OUT -> 1..10 scale) & spending position (COORD_SPESA)
     - Official SOSE quadrant flag `FL_SPESA_PIU_OUT_MENO` ("Spende più dello standard e offre meno servizi")
  - Cross-referenced with MEF IRPEF 2024 fiscal effort (`app/fiscal_benchmark.js`) & SIOPE/PCC (`app/data.js`).
  - 100% GDPR-compliant: strictly aggregate municipal statistics, ZERO personal CFs/names!
"""
import csv
import json
import os
import re
import statistics
import time
import unicodedata
import zipfile
import xml.etree.ElementTree as ET
from collections import defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRV_DIR = os.path.join(BASE_DIR, "data", "servizi_outcome")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def norm_nm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^A-Z0-9]+", " ", s.upper()).strip()


def pnum(v):
    s = (v or "").strip().replace("%", "").strip()
    if not s or s in ("-", "ND", "N.D.", "NA"):
        return None
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except Exception:
        return None


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read()
    raw = raw.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


print("[1/3] Loading app/data.js, app/fiscal_benchmark.js & SOSE Enti mapping...", flush=True)
comuni = load_js("data.js")["comuni"]
fiscal_by_id = load_js("fiscal_benchmark.js").get("byId", {})
extras = load_js("extras.js")
spend_map = extras.get("spend", {})

by_ist = {}
by_np = {}
for c in comuni:
    ist = str(c.get("ist", "")).strip().zfill(6)
    by_ist[ist] = c
    by_np[(norm_nm(c["ente"]), (c.get("sigla") or "").upper())] = c
    by_np[(norm_nm(c["ente"]), norm_nm(c.get("prov", "")))] = c

# Parse SOSE Metadati_Enti_2023_IT.xlsx via XML
user_to_ist = {}
with zipfile.ZipFile(os.path.join(SRV_DIR, "Metadati_Enti_2023_IT.xlsx")) as z:
    ss = []
    if "xl/sharedStrings.xml" in z.namelist():
        root = ET.fromstring(z.read("xl/sharedStrings.xml"))
        ns = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
        for si in root.iter(ns + "si"):
            ss.append("".join(t.text or "" for t in si.iter(ns + "t")))
    root = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
    ns = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
    hdr = None
    for row_el in root.iter(ns + "row"):
        vals = []
        for c_el in row_el.findall(ns + "c"):
            t = c_el.attrib.get("t", "")
            v = c_el.find(ns + "v")
            val = v.text if v is not None else ""
            if t == "s" and val.isdigit():
                val = ss[int(val)]
            elif t == "inlineStr":
                is_el = c_el.find(ns + "is")
                val = "".join(x.text or "" for x in is_el.iter(ns + "t")) if is_el is not None else ""
            vals.append(val.strip())
        if hdr is None:
            hdr = vals
            iu = hdr.index("USERNAME")
            ii = hdr.index("COMUNE_ISTAT_COD")
            continue
        if len(vals) > max(iu, ii) and vals[iu] and vals[ii]:
            user_to_ist[vals[iu]] = vals[ii].zfill(6)

print(f"  SOSE USERNAME->ISTAT mapped: {len(user_to_ist):,}", flush=True)

# 2. Parse ISPRA Catasto Rifiuti 2017..2025 (9-year historical series!)
print("[2/3] Parsing ISPRA 2017-2025 recycling CSVs + 4 SOSE OpenCivitas 2023 CSVs...", flush=True)
ispra_by_id = {}  # cid -> (rd_pct_2025, kg_ab_2025)
ispra_hist = defaultdict(dict)  # cid -> {yr: rd_pct}
ispra_yearly = []

for yr in range(2017, 2026):
    fp = os.path.join(SRV_DIR, f"ispra_rifiuti_{yr}.csv")
    if not os.path.exists(fp):
        continue
    yr_rds = []
    yr_low50 = 0
    with open(fp, encoding="latin-1", newline="") as f:
        r = csv.reader(f, delimiter=";")
        next(r)  # title
        next(r)  # header
        for row in r:
            if len(row) < 25:
                continue
            raw_ist = row[0].strip()
            ist6 = raw_ist[-6:].zfill(6) if len(raw_ist) >= 6 else raw_ist.zfill(6)
            cm = by_ist.get(ist6) or by_np.get((norm_nm(row[3]), norm_nm(row[2])))
            if not cm:
                continue
            rd_pct = pnum(row[24])
            if rd_pct is None or not (0.0 <= rd_pct <= 100.0):
                continue
            rd_r = round(rd_pct, 1)
            ispra_hist[cm["id"]][yr] = rd_r
            yr_rds.append(rd_r)
            if rd_r < 50.0:
                yr_low50 += 1
            if yr == 2025:
                tot_ru_t = pnum(row[23])
                pop = pnum(row[4]) or cm.get("pop") or 1
                kg_ab = round(tot_ru_t * 1000.0 / max(pop, 1.0)) if (tot_ru_t is not None and tot_ru_t > 0) else None
                ispra_by_id[cm["id"]] = (rd_r, kg_ab)
    if yr_rds:
        ispra_yearly.append({"y": yr, "rdMed": round(statistics.median(yr_rds), 1), "nLow50": yr_low50, "n": len(yr_rds)})

print(f"  ISPRA 2017-2025 parsed ({len(ispra_yearly)} years) | 2025 matched: {len(ispra_by_id):,} / {len(comuni):,} comuni", flush=True)

# Parse 4 SOSE OpenCivitas 2023 CSVs
# Track per comune_id -> list of (coord_out, coord_spesa, fl_sp_piu_out_meno, diff_out_pct)
sose_funcs = [
    ("amm", "sose_amministr_2023.csv"),
    ("pol", "sose_polizia_2023.csv"),
    ("rif", "sose_rifiuti_2023.csv"),
    ("via", "sose_viab_2023.csv"),
]
# tmp[cid][fn_key] = dict of indicators
sose_raw = defaultdict(lambda: defaultdict(dict))
WANTED_INDS = {"COORD_OUT", "COORD_SPESA", "FL_SPESA_PIU_OUT_MENO", "FL_SPESA_MENO_OUT_PIU", "DIFF_OUT_PERC"}
coord_out_vals = set()

for fkey, fn in sose_funcs:
    with open(os.path.join(SRV_DIR, fn), encoding="latin-1", newline="") as f:
        r = csv.reader(f, delimiter=";")
        next(r)
        for row in r:
            if len(row) < 3:
                continue
            ind = row[1].strip()
            if ind not in WANTED_INDS:
                continue
            ist = user_to_ist.get(row[0].strip())
            if not ist:
                continue
            cm = by_ist.get(ist)
            if not cm:
                continue
            val = pnum(row[2])
            if val is not None:
                sose_raw[cm["id"]][fkey][ind] = val
                if ind == "COORD_OUT":
                    coord_out_vals.add(int(round(val)))

print(f"  SOSE OpenCivitas 2023 matched: {len(sose_raw):,} comuni (COORD_OUT range: {sorted(coord_out_vals)})", flush=True)

# Convert SOSE COORD_OUT (-5..+5 or -4..+5) to intuitive 1..10 scale:
# In OpenCivitas, COORD_OUT = 0 is the standard benchmark (~5.5/10), negative is below standard, positive is above.
def coord_to_10(v):
    # Linear map [-5..+5] -> [1.0..10.0], clamped cleanly
    return round(min(10.0, max(1.0, 5.5 + v * 0.9)), 1)

# 3. Combine into compact byId + Regional summary + Top 200 "Spende Tanto / Servizi Bassi"
print("[3/3] Aggregating Outcome vs Spesa across all 7,896 comuni...", flush=True)
by_id = {}  # cid -> [rdPct_or_null, kgAb_or_null, soseOut10_or_null, soseSp10_or_null, badQuadCnt, nSoseFuncs]
reg_acc = defaultdict(lambda: [[], [], [], [], 0, 0])  # [rds, soseOuts, rifPcs, effs, nBad2, nLowRd]
top_ineff = []

all_rd = []
all_sose_out = []
tot_bad2 = 0
tot_low_rd = 0

for c in comuni:
    cid = c["id"]
    pop = max(c.get("pop") or 1, 1)
    isp = ispra_by_id.get(cid)
    rd = isp[0] if isp else None
    kg = isp[1] if isp else None
    h_rd = ispra_hist.get(cid, {})
    rd17 = h_rd.get(2017)
    rd_delta = round(rd - rd17, 1) if (rd is not None and rd17 is not None) else None
    yrs_low50 = sum(1 for v in h_rd.values() if v < 50.0)

    sr = sose_raw.get(cid)
    outs = []
    spes = []
    bad_q = 0
    n_f = 0
    if sr:
        for fk, d in sr.items():
            if "COORD_OUT" in d:
                outs.append(coord_to_10(d["COORD_OUT"]))
                n_f += 1
            if "COORD_SPESA" in d:
                spes.append(coord_to_10(d["COORD_SPESA"]))
            if d.get("FL_SPESA_PIU_OUT_MENO", 0) >= 1:
                bad_q += 1

    s_out = round(sum(outs) / len(outs), 1) if outs else None
    s_spe = round(sum(spes) / len(spes), 1) if spes else None

    if rd is not None or s_out is not None:
        by_id[cid] = [rd, kg, s_out, s_spe, bad_q, n_f, rd17, rd_delta, yrs_low50]

    reg = c.get("reg") or ""
    ra = reg_acc[reg]
    if rd is not None:
        all_rd.append(rd)
        ra[0].append(rd)
        if rd < 50.0:
            tot_low_rd += 1
            ra[5] += 1
    if s_out is not None:
        all_sose_out.append(s_out)
        ra[1].append(s_out)
    if bad_q >= 2:
        tot_bad2 += 1
        ra[4] += 1

    sp = spend_map.get(cid) or []
    rif_pc = round(float(sp[1]) / pop) if (len(sp) > 1 and sp[1] is not None and sp[1] > 0) else round(c.get("rifPc") or 0)
    if rif_pc > 0:
        ra[2].append(rif_pc)

    fb = fiscal_by_id.get(cid)
    eff = fb[3] if fb else 0.0
    trib = fb[2] if fb else 0
    crit = fb[4] if fb else 0.0
    if eff > 0:
        ra[3].append(eff)

    # Identify worst Outcome-per-Euro municipalities (>= 3,000 inh.):
    # Either (SOSE >= 2/4 functions "Spende+ / Servizi-") OR (RD < 45% with waste spend >= EUR 150/ab)
    if pop >= 3000 and ((bad_q >= 2 and (s_out is not None and s_out <= 5.5)) or (rd is not None and rd < 45.0 and rif_pc >= 150)):
        gap_score = (bad_q * 18.0) + (max(0.0, 65.0 - (rd if rd is not None else 65.0)) * 0.9) + (max(0.0, (rif_pc - 120) / 10.0)) + (eff * 2.5) + (crit * 0.35)
        top_ineff.append({
            "id": cid, "e": c["ente"], "pr": c.get("sigla") or "", "r": reg, "pop": pop,
            "rd": rd, "rd17": rd17, "rdD": rd_delta, "yLow": yrs_low50,
            "rif": rif_pc, "sOut": s_out, "sSpe": s_spe, "badQ": bad_q, "nF": n_f,
            "trib": trib, "eff": eff, "crit": crit, "sc": round(gap_score, 1),
        })

top_ineff.sort(key=lambda x: (-x["sc"], -x["badQ"], x["rd"] if x["rd"] is not None else 99))

reg_rows = []
for reg, ra in reg_acc.items():
    if not ra[0]:
        continue
    reg_rows.append({
        "r": reg,
        "rdMed": round(statistics.median(ra[0]), 1),
        "soseOut": round(sum(ra[1]) / len(ra[1]), 2) if ra[1] else None,
        "rifMed": round(statistics.median(ra[2])) if ra[2] else 0,
        "nBad2": ra[4],
        "nLowRd": ra[5],
        "nTot": len(ra[0]),
    })
reg_rows.sort(key=lambda x: x["rdMed"])

payload = {
    "meta": {
        "source": "ISPRA Catasto Nazionale Rifiuti 2017–2025 (9 anni) + MEF / SOSE OpenCivitas 2023 (4 Funzioni Fondamentali RSO) + SIOPE 2025",
        "ispraMatched": len(ispra_by_id),
        "soseMatched": len(sose_raw),
        "natRdMed": round(statistics.median(all_rd), 1) if all_rd else 0.0,
        "natRdMed17": ispra_yearly[0]["rdMed"] if ispra_yearly else None,
        "natSoseOut": round(sum(all_sose_out) / max(len(all_sose_out), 1), 2),
        "totLowRd50": tot_low_rd,
        "totSoseBad2": tot_bad2,
        "totIneffFlagged": len(top_ineff),
    },
    "yearly": ispra_yearly,
    "regions": reg_rows,
    "topIneff": top_ineff[:200],
    "byId": by_id,
}

js_text = "window.SERVICES_OUTCOME = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "services_outcome.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

print(f"\n[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"Summary:")
print(f"  ISPRA 2025 matched:   {len(ispra_by_id):,} comuni | Nat Median Recycling RD: {payload['meta']['natRdMed']}% | Comuni < 50% RD: {tot_low_rd:,}")
print(f"  SOSE 2023 matched:    {len(sose_raw):,} RSO comuni | Avg Service Output: {payload['meta']['natSoseOut']}/10 | >=2/4 funcs 'Spende+/Servizi-': {tot_bad2:,}")
print(f"  Worst Outcome-per-Euro (>=3k inh.): {len(top_ineff):,} comuni")
print("\nTop 5 Outcome-per-Euro Gap (Alta Spesa / Tasse vs Servizi Bassi):")
for x in top_ineff[:5]:
    print(f"  {x['e']:26s} ({x['pr']}, {x['r'][:8]:8s}) | RD={x['rd']}% | Rif=EUR {x['rif']}/ab | SOSE={x['sOut']}/10 ({x['badQ']}/{x['nF']} Sp+Out-) | Sforzo={x['eff']}%")
