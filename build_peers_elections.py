"""
Builds app/peers_elections.js (window.PEERS_ELECTIONS):
1. Viminale DAIT Official Municipal Elections & Commissariamento (2026-08 snapshot, 7,800+ comuni):
   - Stores ONLY non-personal institutional dates: last election year/date + commissario status/date
   - Computes empirical Political Budget Cycle (t-2, t-1, t=0 Election, t+1, t+2) across SIOPE 2017-2025
2. Robust Statistical Twins ("Gemelli Statistici") Peer Anomaly Engine (7,896 comuni):
   - Clusters comuni into 15 homogeneous Macro-Area (Nord/Centro/Sud) x 5 Population bands
   - Computes robust Median & MAD Z-scores across 7 financial/spending indicators
   - Outputs per-comune compact peer profile + Top 250 statistical peer outliers + all Viminale commissariati
   - 100% GDPR-compliant: ZERO personal names or personal CFs!
"""
import csv
import json
import math
import os
import re
import statistics
from collections import defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE_DIR, "app")
VIM_DIR = os.path.join(BASE_DIR, "data", "viminale")

NORD_REGS = {"PIEMONTE", "VALLE D'AOSTA", "LOMBARDIA", "TRENTINO-ALTO ADIGE", "VENETO", "FRIULI-VENEZIA GIULIA", "LIGURIA", "EMILIA-ROMAGNA"}
CENTRO_REGS = {"TOSCANA", "UMBRIA", "MARCHE", "LAZIO"}

def macro_area(reg):
    r = (reg or "").upper().strip()
    if r in NORD_REGS: return "Nord"
    if r in CENTRO_REGS: return "Centro"
    return "Sud e Isole"

def pop_band(pop):
    if pop < 1000: return "<1k"
    if pop < 5000: return "1k-5k"
    if pop < 20000: return "5k-20k"
    if pop < 60000: return "20k-60k"
    return ">=60k"

def norm_name(s):
    s = (s or "").upper().strip()
    s = re.sub(r"[^A-Z0-9]+", " ", s).strip()
    return s

# 1. Load app/data.js, app/history.js, app/extras.js
print("[1/4] Loading app/data.js, history.js, extras.js...")
data = json.loads(open(os.path.join(APP_DIR, "data.js"), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))
hist = json.loads(open(os.path.join(APP_DIR, "history.js"), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))
extras = json.loads(open(os.path.join(APP_DIR, "extras.js"), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))

comuni = data["comuni"]
by_ist = {}
by_name_sigla = {}
for m in comuni:
    ist = str(m.get("ist", "")).strip().zfill(6)
    by_ist[ist] = m["id"]
    key = (norm_name(m.get("ente", "")), (m.get("sigla") or "").upper().strip())
    by_name_sigla[key] = m["id"]

# 2. Parse Viminale sindaciincarica.csv & organistraordinariincarica.csv (NO personal names stored!)
print("[2/4] Parsing Viminale DAIT official election & commissario dates...")
el_by_id = {}   # id -> [yr, "DD/MM/YYYY", comm_type_or_empty, comm_date_or_empty]

def match_comune(den, sigla, cod_prov, cod_com):
    # Try exact name+sigla first
    k = (norm_name(den), (sigla or "").upper().strip())
    if k in by_name_sigla:
        return by_name_sigla[k]
    # Try ISTAT-like code (note Viminale uses its own province codes, so fallback to normalized name unique match)
    return None

# Build unique name fallback for minor spelling differences
name_only = defaultdict(list)
for m in comuni:
    name_only[norm_name(m.get("ente", ""))].append(m["id"])

def find_cid(den, sigla):
    cid = match_comune(den, sigla, "", "")
    if cid:
        return cid
    n = norm_name(den)
    if len(name_only.get(n, [])) == 1:
        return name_only[n][0]
    # Handle "ROMA CAPITALE" vs "ROMA"
    if n == "ROMA" and ("ROMA CAPITALE", "RM") in by_name_sigla:
        return by_name_sigla[("ROMA CAPITALE", "RM")]
    return None

def parse_it_year(dstr):
    m = re.search(r"(\d{2}/\d{2}/(\d{4}))", dstr or "")
    if not m: return 0, ""
    return int(m.group(2)), m.group(1)

matched_sind = 0
vim_date_str = "2026"
with open(os.path.join(VIM_DIR, "sindaciincarica.csv"), encoding="latin-1", errors="replace", newline="") as f:
    lines = f.readlines()
if len(lines) >= 2:
    _dm = re.search(r"(\d{2}/\d{2}/\d{4})", lines[1])
    if _dm:
        vim_date_str = _dm.group(1)
# Skip 2 header banner lines, line index 2 is CSV header
reader = csv.DictReader(lines[2:], delimiter=";")
for r in reader:
    den = (r.get("denominazione_comune") or "").strip()
    sig = (r.get("sigla_provincia") or "").strip()
    cid = find_cid(den, sig)
    if not cid:
        continue
    yr, dt = parse_it_year(r.get("data_elezione", ""))
    if 2015 <= yr <= 2026:
        el_by_id[cid] = [yr, dt, "", ""]
        matched_sind += 1

comm_list = []
with open(os.path.join(VIM_DIR, "organistraordinariincarica.csv"), encoding="latin-1", errors="replace", newline="") as f:
    lines = f.readlines()
reader = csv.DictReader(lines[2:], delimiter=";")
seen_comm = set()
for r in reader:
    den = (r.get("denominazione_comune") or "").strip()
    sig = (r.get("sigla_provincia") or "").strip()
    cid = find_cid(den, sig)
    if not cid or cid in seen_comm:
        continue
    seen_comm.add(cid)
    car = (r.get("descrizione_carica") or "Commissario").strip()
    eyr, edt = parse_it_year(r.get("data_elezione", ""))
    cyr, cdt = parse_it_year(r.get("data_entrata_in_carica", ""))
    if cid in el_by_id:
        el_by_id[cid][2] = car
        el_by_id[cid][3] = cdt
    else:
        el_by_id[cid] = [eyr, edt, car, cdt]
    comm_list.append({"id": cid, "car": car, "dt": cdt, "cyr": cyr, "eyr": eyr})

print(f"  Matched Viminale election dates: {matched_sind:,}/{len(comuni):,} | Commissariati: {len(comm_list)}")

# 3. Compute Political Budget Cycle across SIOPE 2017-2025 relative to election year t=0
print("[3/4] Computing empirical Political Budget Cycle (t-2 .. t+2) over SIOPE 2017-2025...")
# history.js row layout: [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask]
years = hist["years"]  # [2017..2025, 2026]
by_id_h = hist["byId"]
yr_to_idx = {y: i for i, y in enumerate(years)}

# For each closed year 2017..2025, compute national annual median to de-trend inflation/PNRR macro shocks!
nat_u1_med = {}
nat_totu_med = {}
for y in range(2017, 2026):
    yi = yr_to_idx.get(y)
    u1s, tus = [], []
    for m in comuni:
        h = by_id_h.get(m["id"])
        if not h or yi is None or yi >= len(h) or not h[yi]: continue
        pop = max(m.get("pop") or 1, 1)
        if h[yi][3] > 0: u1s.append(h[yi][3] / pop)
        if h[yi][1] > 0: tus.append(h[yi][1] / pop)
    nat_u1_med[y] = statistics.median(u1s) if u1s else 1.0
    nat_totu_med[y] = statistics.median(tus) if tus else 1.0

# Collect de-trended ratios relative to municipality median across 2017-2025 by relative offset k in [-2,-1,0,+1,+2]
cyc_u1 = defaultdict(list)
cyc_totu = defaultdict(list)
cyc_l1_rate = defaultdict(lambda: [0, 0])   # [has_l1, total]
cyc_cont_pc = defaultdict(list)

for m in comuni:
    el = el_by_id.get(m["id"])
    h = by_id_h.get(m["id"])
    if not el or not h or not el[0]: continue
    eyr = el[0]
    if eyr == 2026:
        eyr_ref = 2021
    elif 2019 <= eyr <= 2025:
        eyr_ref = eyr
    else:
        continue
    pop = max(m.get("pop") or 1, 1)
    u1_norm = {}
    tu_norm = {}
    for y in range(2017, 2026):
        yi = yr_to_idx.get(y)
        if yi is None or yi >= len(h) or not h[yi]: continue
        r = h[yi]
        if r[3] > 0: u1_norm[y] = (r[3] / pop) / nat_u1_med[y]
        if r[1] > 0: tu_norm[y] = (r[1] / pop) / nat_totu_med[y]
    if len(u1_norm) < 5 or len(tu_norm) < 5:
        continue
    base_u1 = statistics.median(u1_norm.values())
    base_tu = statistics.median(tu_norm.values())
    if base_u1 <= 0 or base_tu <= 0:
        continue

    for k in (-2, -1, 0, 1, 2):
        y = eyr_ref + k
        if y < 2017 or y > 2025: continue
        yi = yr_to_idx[y]
        r = h[yi]
        if not r: continue
        if y in u1_norm:
            pct = (u1_norm[y] / base_u1 - 1.0) * 100.0
            if -60 <= pct <= 120:
                cyc_u1[k].append(pct)
        if y in tu_norm:
            pct = (tu_norm[y] / base_tu - 1.0) * 100.0
            if -70 <= pct <= 180:
                cyc_totu[k].append(pct)
        cyc_l1_rate[k][1] += 1
        if r[5] > 0:
            cyc_l1_rate[k][0] += 1
        c_pc = (r[10] or 0) / pop
        if 0 <= c_pc <= 1000:
            cyc_cont_pc[k].append(c_pc)

cycle_out = []
labels_k = {-2: "t−2 (2 anni prima)", -1: "t−1 (Pre-elettorale)", 0: "t=0 (Anno Elezioni)", 1: "t+1 (Post-elettorale)", 2: "t+2 (2 anni dopo)"}
for k in (-2, -1, 0, 1, 2):
    u1_m = round(statistics.mean(cyc_u1[k]), 2) if cyc_u1[k] else 0.0
    tu_m = round(statistics.mean(cyc_totu[k]), 2) if cyc_totu[k] else 0.0
    l1_p = round(100.0 * cyc_l1_rate[k][0] / max(cyc_l1_rate[k][1], 1), 2)
    c_m = round(statistics.mean(cyc_cont_pc[k]), 2) if cyc_cont_pc[k] else 0.0
    cycle_out.append({"k": k, "lbl": labels_k[k], "n": cyc_l1_rate[k][1], "u1Pct": u1_m, "totUPct": tu_m, "l1Pct": l1_p, "contPc": c_m})
print("  Electoral Cycle (de-trended vs municipality baseline):")
for row in cycle_out:
    print(f"    {row['lbl']:22s} (n={row['n']:5d}): Spesa Corr. U1={row['u1Pct']:+5.2f}% | Uscite Tot={row['totUPct']:+6.2f}% | Fidi L1={row['l1Pct']:4.2f}% | Contenz.=€{row['contPc']:.2f}/ab.")

# 4. Robust Statistical Twins ("Gemelli Statistici") MAD Z-score Engine across 7,896 comuni
print("[4/4] Computing Robust MAD Z-scores across 15 homogeneous peer clusters...")
METRIC_SPECS = [
    ("u1Pc",   "Spesa Corrente U1",  "€/ab."),
    ("persPc", "Personale",          "€/ab."),
    ("rifPc",  "Rifiuti & Igiene",   "€/ab."),
    ("invPc",  "Investimenti U2",    "€/ab."),
    ("contPc", "Contenziosi & Liti", "€/ab."),
    ("debPc",  "Debito Forn. PCC",   "€/ab."),
    ("nacPct", "Spesa Opaca n.a.c.", "%"),
]

spend_map = extras.get("spend", {})
pcc_map = extras.get("pcc", {})

# Extract 7 metrics per municipality
m_vals = {}
clusters = defaultdict(list)  # (area, band) -> [id, ...]

for m in comuni:
    mid = m["id"]
    pop = max(m.get("pop") or 1, 1)
    sp = spend_map.get(mid) or [0] * 9
    # spend layout in extras.js: ['persPc', 'rifPc', 'uteManPc', 'contLegPc', 'nacPc', 'servAltroPc', 'trasfPc', 'debPc', 'invPc']
    pcc = pcc_map.get(mid)
    deb25 = pcc[3] if (pcc and pcc[3] is not None and pcc[3] > 0) else 0.0
    u1_pc = (m.get("u1") or 0) / pop
    vals = [
        round(u1_pc, 1),
        round(sp[0] if len(sp) > 0 else 0, 1),
        round(sp[1] if len(sp) > 1 else 0, 1),
        round(sp[8] if len(sp) > 8 else 0, 1),
        round(m.get("contPc") or 0, 1),
        round(deb25 / pop, 1),
        round(m.get("nacPct") or 0, 1),
    ]
    m_vals[mid] = vals
    ck = f"{macro_area(m.get('reg'))}|{pop_band(pop)}"
    clusters[ck].append(mid)

# Compute Median and robust MAD (with safe floor to avoid division by 0 on sparse metrics like contPc/debPc)
cluster_stats = {}  # ck -> { n, meds: [7], mads: [7] }
MIN_MAD = [45.0, 22.0, 15.0, 35.0, 4.0, 18.0, 2.5]

for ck, mids in clusters.items():
    meds = []
    mads = []
    for j in range(7):
        col = [m_vals[mid][j] for mid in mids]
        med = statistics.median(col)
        abs_dev = [abs(x - med) for x in col]
        mad = statistics.median(abs_dev)
        # Convert MAD to sigma-equivalent (1.4826 * MAD) with minimum floor
        scale = max(1.4826 * mad, MIN_MAD[j])
        meds.append(round(med, 1))
        mads.append(round(scale, 2))
    cluster_stats[ck] = {"n": len(mids), "meds": meds, "mads": mads}

cluster_keys = sorted(cluster_stats.keys())
ck_to_idx = {ck: i for i, ck in enumerate(cluster_keys)}
cluster_list = [{"k": ck, "n": cluster_stats[ck]["n"], "meds": cluster_stats[ck]["meds"]} for ck in cluster_keys]

# Compute compact per-comune peer profile & Top 250 statistical peer outliers
peer_by_id = {}  # id -> [clusterIdx, maxZ, topMetricIdx, anomCnt, z0..z6]
outlier_rows = []
m_by_id = {m["id"]: m for m in comuni}

for m in comuni:
    mid = m["id"]
    pop = max(m.get("pop") or 1, 1)
    ck = f"{macro_area(m.get('reg'))}|{pop_band(pop)}"
    st = cluster_stats[ck]
    vals = m_vals[mid]
    zs = []
    for j in range(7):
        z = (vals[j] - st["meds"][j]) / st["mads"][j]
        z = max(-5.0, min(25.0, z))
        zs.append(round(z, 1))
    top_j = max(range(7), key=lambda j: zs[j])
    max_z = zs[top_j]
    anom_cnt = sum(1 for z in zs if z >= 2.5)
    peer_by_id[mid] = [ck_to_idx[ck], max_z, top_j, anom_cnt] + zs

    if pop >= 1000 and max_z >= 3.0:
        med_v = st["meds"][top_j]
        act_v = vals[top_j]
        pct_diff = round((act_v - med_v) / max(med_v, 1.0) * 100.0) if med_v > 0 else 999
        outlier_rows.append({
            "id": mid, "ente": m["ente"], "sigla": m.get("sigla", ""), "reg": m["reg"], "pop": pop,
            "ck": ck, "nPeers": st["n"], "maxZ": max_z, "anomCnt": anom_cnt,
            "topIdx": top_j, "val": act_v, "med": med_v, "pctDiff": min(pct_diff, 9999),
            "eyr": el_by_id.get(mid, [0])[0], "comm": bool(el_by_id.get(mid, [0, "", "", ""])[2]),
        })

outlier_rows.sort(key=lambda x: (x["anomCnt"] >= 2, x["maxZ"], x["pop"] >= 5000), reverse=True)
top_outliers = outlier_rows[:250]

# Enrich comm_list with basic municipality fields (no personal names!)
comm_out = []
for c in comm_list:
    m = m_by_id.get(c["id"])
    if not m: continue
    p = peer_by_id.get(c["id"])
    comm_out.append({
        "id": c["id"], "ente": m["ente"], "sigla": m.get("sigla", ""), "reg": m["reg"], "pop": m.get("pop", 0),
        "car": c["car"], "dt": c["dt"], "cyr": c["cyr"], "eyr": c["eyr"],
        "l1": m.get("l1", 0), "nacPct": m.get("nacPct", 0), "maxZ": p[1] if p else 0,
    })
comm_out.sort(key=lambda x: x["pop"], reverse=True)

payload = {
    "meta": {
        "viminaleDate": vim_date_str,
        "matchedElections": matched_sind,
        "commissariatiCount": len(comm_out),
        "clustersCount": len(cluster_stats),
        "metrics": [{"k": k, "lbl": l, "unit": u} for k, l, u in METRIC_SPECS],
        "source": "Ministero dell'Interno DAIT (Open Data Sindaci & Organi Straordinari 24/08/2026) · Banca d'Italia SIOPE (2017–2025) · MEF-RGS PCC",
    },
    "elections": el_by_id,
    "cycle": cycle_out,
    "clusters": cluster_list,
    "peers": peer_by_id,
    "topOutliers": top_outliers,
    "commissariati": comm_out,
}

out_path = os.path.join(APP_DIR, "peers_elections.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("window.PEERS_ELECTIONS = ")
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

# GDPR check: zero 16-char CFs
cf16 = re.findall(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b", open(out_path, encoding="utf-8").read())
print(f"\nDONE! -> {out_path} ({os.path.getsize(out_path)/1e3:.1f} KB) | 16-char CFs: {len(cf16)}")
print(f"  Top 5 Peer Outliers:")
for o in top_outliers[:5]:
    ml = METRIC_SPECS[o["topIdx"]][1]
    print(f"    {o['ente']} ({o['reg']}, {o['pop']:,} ab., {o['ck']} n={o['nPeers']}): {ml} = {o['val']} vs med {o['med']} (Z=+{o['maxZ']}, anom={o['anomCnt']}/7)")
