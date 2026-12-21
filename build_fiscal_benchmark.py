"""
Builds app/fiscal_benchmark.js (window.FISCAL_BENCH):
Official MEF Dipartimento Finanze — Redditi IRPEF Comunali (Anno d'imposta 2024)
cross-referenced with SIOPE 2025 Own Tax Revenues (IMU + TARI + Add. IRPEF) &
Spending/Payment Quality Indicators (PCC delays, Opacity NAC, Contenziosi, L1, Peer Z-score):
  - Compact per-municipality fiscal profile `byId[id] = [avgInc, addIrpefPct, tribPc, taxEffortPct, qualScore]`
    covering ~7,890 Italian municipalities (powers Drawer fiscal card + Explorer "Tasse vs Efficienza")
  - Regional summary across all 20 regions (avg income, add. IRPEF %, own taxes €/ab, tax effort %, avg quality)
  - Top 200 "Alte Tasse & Criticità" municipalities (>= 2,000 inh.) where local fiscal burden is high
    while PCC payment delays, opacity, litigation or treasury deficits remain elevated
  - Scatter points for all municipalities >= 10,000 inh. (~1,150 towns) for instant interactive visualization
  - 100% GDPR-compliant: strictly aggregate municipal statistics, ZERO personal CFs/names!
"""
import csv
import io
import json
import os
import re
import statistics
import time
import zipfile
from collections import defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
IRPEF_ZIP = os.path.join(BASE_DIR, "data", "mef_finanze", "irpef_comuni_2024.zip")
IRPEF_ZIP_2017 = os.path.join(BASE_DIR, "data", "mef_finanze", "irpef_comuni_2017.zip")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
NORD = {"PIEMONTE", "VALLE D'AOSTA", "LOMBARDIA", "TRENTINO-ALTO ADIGE", "VENETO", "FRIULI-VENEZIA GIULIA", "LIGURIA", "EMILIA-ROMAGNA"}
CENTRO = {"TOSCANA", "UMBRIA", "MARCHE", "LAZIO"}


def macro(reg):
    r = (reg or "").upper()
    return "Nord" if r in NORD else ("Centro" if r in CENTRO else "Sud & Isole")


def pnum(v):
    s = (v or "").strip()
    if not s:
        return 0.0
    try:
        return float(s.replace(",", "."))
    except Exception:
        return 0.0


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read()
    raw = raw.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


print("[1/2] Loading app/data.js, app/extras.js, app/peers_elections.js & MEF IRPEF 2024...", flush=True)
comuni = load_js("data.js")["comuni"]
extras = load_js("extras.js")
peers_map = load_js("peers_elections.js").get("peers", {})
pcc_map = extras.get("pcc", {})
rev_map = extras.get("rev", {})

# Parse MEF IRPEF 2024 by ISTAT 6-digit code + (normalized name, province) fallback
import unicodedata
def norm_nm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^A-Z0-9]+", " ", s.upper()).strip()

irpef_by_ist = {}
irpef_by_np = {}
with zipfile.ZipFile(IRPEF_ZIP) as z:
    m = [n for n in z.namelist() if n.lower().endswith(".csv")][0]
    with z.open(m) as f:
        txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
        r = csv.reader(txt, delimiter=";")
        hdr = next(r)
        for row in r:
            if len(row) < 36:
                continue
            ist = row[2].strip().zfill(6)
            np_key = (norm_nm(row[3]), row[4].strip().upper())
            n_contr = pnum(row[7])
            imp_freq = pnum(row[22])
            imp_eur = pnum(row[23])
            add_base = pnum(row[29])
            add_com = pnum(row[33])
            rc_eur = pnum(row[35])
            if n_contr <= 0 or imp_eur <= 0:
                continue
            avg_inc = imp_eur / max(imp_freq, n_contr, 1.0)
            add_pct = (100.0 * add_com / add_base) if add_base > 0 else 0.0
            add_pct = min(1.0, max(0.0, add_pct))
            tup = (avg_inc, add_pct, rc_eur, int(n_contr))
            irpef_by_ist[ist] = tup
            irpef_by_np[np_key] = tup

print(f"  MEF IRPEF 2024 parsed: {len(irpef_by_ist):,} comuni", flush=True)

# Also parse MEF IRPEF 2017 (for 2017->2024 income & surtax growth delta)
irpef17_by_ist = {}
irpef17_by_np = {}
if os.path.exists(IRPEF_ZIP_2017):
    with zipfile.ZipFile(IRPEF_ZIP_2017) as z:
        m17 = [n for n in z.namelist() if n.lower().endswith(".csv")][0]
        with z.open(m17) as f:
            txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
            r = csv.reader(txt, delimiter=";")
            next(r)
            for row in r:
                if len(row) < 34:
                    continue
                ist = row[2].strip().zfill(6)
                np_key = (norm_nm(row[3]), row[4].strip().upper())
                n_contr = pnum(row[7])
                imp_freq = pnum(row[22])
                imp_eur = pnum(row[23])
                add_base = pnum(row[29])
                add_com = pnum(row[33])
                if n_contr <= 0 or imp_eur <= 0:
                    continue
                avg_inc17 = imp_eur / max(imp_freq, n_contr, 1.0)
                add_pct17 = min(1.0, max(0.0, (100.0 * add_com / add_base) if add_base > 0 else 0.0))
                irpef17_by_ist[ist] = (avg_inc17, add_pct17)
                irpef17_by_np[np_key] = (avg_inc17, add_pct17)
    print(f"  MEF IRPEF 2017 parsed: {len(irpef17_by_ist):,} comuni", flush=True)

print("[2/2] Computing Fiscal Pressure vs Spending Quality Index across 7,896 comuni...", flush=True)
by_id = {}  # id -> [avgInc, addIrpefPct, tribPc, taxEffortPct, critIdx]
reg_acc = defaultdict(lambda: [[], [], [], [], [], 0])  # [incomes, addPcts, tribPcs, efforts, crits, nHighTaxCrit]
high_tax_crit = []
scatter_pts = []

all_inc = []
all_add = []
all_trib = []
all_eff = []

for c in comuni:
    cid = c["id"]
    ist = str(c.get("ist", "")).strip().zfill(6)
    pop = max(c.get("pop") or 1, 1)
    ir = irpef_by_ist.get(ist) or irpef_by_np.get((norm_nm(c.get("ente")), (c.get("sigla") or "").upper()))
    if not ir:
        continue
    avg_inc, add_pct, rc_eur, n_contr = ir
    ir17 = irpef17_by_ist.get(ist) or irpef17_by_np.get((norm_nm(c.get("ente")), (c.get("sigla") or "").upper()))
    inc17 = round(ir17[0]) if ir17 else None
    inc_delta = round(100.0 * (avg_inc - ir17[0]) / ir17[0], 1) if (ir17 and ir17[0] > 0) else None
    rev = rev_map.get(cid)
    # rev[cid][0] in extras.js is TOTAL own tax revenues (EUR) -> divide by pop for per-capita!
    trib_tot = float(rev[0]) if (rev and len(rev) > 0 and rev[0] is not None and rev[0] >= 0) else 0.0
    trib_pc = trib_tot / pop
    # Effective Local Fiscal Effort (%) = total own municipal taxes / total declared IRPEF income
    tax_effort = (100.0 * trib_tot / rc_eur) if rc_eur > 100000 else 0.0
    tax_effort = min(20.0, max(0.0, tax_effort))

    # Composite Spending & Financial Stress Index (0 = clean, 100 = severe stress)
    pcc = pcc_map.get(cid)
    tmr = pcc[1] if (pcc and len(pcc) > 1 and pcc[1] is not None) else 0.0
    nac = float(c.get("nacPct") or 0.0)
    cont = float(c.get("contPc") or 0.0)
    has_l1 = 1 if (c.get("l1") or 0) > 0 else 0
    has_l4 = 1 if (c.get("l4") or 0) > 0 else 0
    pr = peers_map.get(cid)
    max_z = float(pr[1]) if pr else 0.0

    crit = (
        min(30.0, max(0.0, tmr) * 0.55)
        + min(25.0, max(0.0, nac - 8.0) * 1.1)
        + min(20.0, cont * 0.65)
        + (15.0 if has_l1 else 0.0)
        + (10.0 if has_l4 else 0.0)
        + min(15.0, max(0.0, max_z - 2.0) * 2.5)
    )
    crit = round(min(100.0, crit), 1)

    by_id[cid] = [
        round(avg_inc),
        round(add_pct, 2),
        round(trib_pc),
        round(tax_effort, 2),
        crit,
        inc17,
        inc_delta,
    ]

    all_inc.append(avg_inc)
    all_add.append(add_pct)
    if trib_pc > 0:
        all_trib.append(trib_pc)
    if tax_effort > 0:
        all_eff.append(tax_effort)

    reg = c.get("reg") or ""
    ra = reg_acc[reg]
    ra[0].append(avg_inc)
    ra[1].append(add_pct)
    if trib_pc > 0:
        ra[2].append(trib_pc)
    if tax_effort > 0:
        ra[3].append(tax_effort)
    ra[4].append(crit)

    # Quadrant "Alte Tasse & Alte Criticità": pop >= 2,000, add_pct >= 0.60 OR tax_effort >= 4.2%, AND crit >= 28
    is_quad = (pop >= 2000) and (add_pct >= 0.60 or tax_effort >= 4.2) and (crit >= 28.0)
    if is_quad:
        ra[5] += 1
        high_tax_crit.append({
            "id": cid, "e": c["ente"], "pr": c.get("sigla") or "", "r": reg, "ma": macro(reg),
            "pop": pop, "inc": round(avg_inc), "inc17": inc17, "incD": inc_delta, "add": round(add_pct, 2),
            "trib": round(trib_pc), "eff": round(tax_effort, 2),
            "crit": crit, "tmr": round(tmr, 1), "nac": round(nac, 1), "cont": round(cont, 1),
            "l1": has_l1,
        })

    if pop >= 10000 and tax_effort > 0:
        scatter_pts.append([
            cid, c["ente"], reg, macro(reg)[0],  # N / C / S
            round(tax_effort, 2), crit, round(avg_inc), round(add_pct, 2), round(trib_pc)
        ])

high_tax_crit.sort(key=lambda x: (-(x["crit"] * (1.0 + x["eff"] / 10.0)), -x["eff"], -x["pop"]))

reg_rows = []
for reg, ra in reg_acc.items():
    if len(ra[0]) < 5:
        continue
    reg_rows.append({
        "r": reg, "n": len(ra[0]),
        "incMed": round(statistics.median(ra[0])),
        "addAvg": round(sum(ra[1]) / len(ra[1]), 2),
        "tribMed": round(statistics.median(ra[2])) if ra[2] else 0,
        "effMed": round(statistics.median(ra[3]), 2) if ra[3] else 0.0,
        "critAvg": round(sum(ra[4]) / len(ra[4]), 1),
        "nQuad": ra[5],
    })
reg_rows.sort(key=lambda x: (-x["effMed"], -x["critAvg"]))

payload = {
    "meta": {
        "source": "MEF Dipartimento Finanze — Redditi IRPEF Comunali (2017 & 2024) + Banca d'Italia SIOPE 2025 (Tributi Propri) + MEF-RGS PCC",
        "matchedComuni": len(by_id),
        "natIncMed": round(statistics.median(all_inc)) if all_inc else 0,
        "natAddAvg": round(sum(all_add) / max(len(all_add), 1), 2),
        "natTribMed": round(statistics.median(all_trib)) if all_trib else 0,
        "natEffMed": round(statistics.median(all_eff), 2) if all_eff else 0.0,
        "totQuadHighTaxCrit": len(high_tax_crit),
    },
    "regions": reg_rows,
    "topQuad": high_tax_crit[:220],
    "scatter": scatter_pts,
    "byId": by_id,
}

js_text = "window.FISCAL_BENCH = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "fiscal_benchmark.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

print(f"\n[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"Summary:")
print(f"  Matched Comuni: {len(by_id):,} / {len(comuni):,}")
print(f"  Nat Median IRPEF Income: EUR {payload['meta']['natIncMed']:,} | Avg Add. IRPEF: {payload['meta']['natAddAvg']}% | Median Own Taxes: EUR {payload['meta']['natTribMed']}/ab | Median Tax Effort: {payload['meta']['natEffMed']}%")
print(f"  Quadrant 'Alte Tasse & Criticità' (>=2k inh.): {len(high_tax_crit):,} comuni (scatter >=10k: {len(scatter_pts):,})")
print("\nTop 5 Quadrant 'Alte Tasse & Alte Criticità':")
for x in high_tax_crit[:5]:
    print(f"  {x['e']:26s} ({x['pr']}, {x['r'][:8]:8s}) | inc=EUR {x['inc']:,} | add={x['add']}% | trib=EUR {x['trib']}/ab ({x['eff']}%) | crit={x['crit']} (tmr={x['tmr']}gg, nac={x['nac']}%)")
