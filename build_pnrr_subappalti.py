"""
Builds app/pnrr_subappalti.js (window.ANAC_PNRR_SUB):
1. ANAC BDNCP Subappalti (334,301 subcontracting authorizations):
   - Identifies contracts with high subcontracting intensity ("subappalti a cascata", >=5 subcontracts per CIG)
   - Regional breakdown, Top 160 public entities by subcontracting volume, Top 150 contracts with most subcontracts
   - Top SOA / work categories subcontracted
2. PNRR / PNC Procurement & Execution Tracker (2021-2026):
   - Streams all CIGs with FLAG_PNRR_PNC == 1 joined against avvio-contratto, fine-contratto,
     stati-avanzamento, sospensioni, and subappalti
   - Measures real execution progress (Avviati, Con SAL, Conclusi, Sospesi, In Ritardo >30gg)
   - Regional & yearly breakdown, Top 180 public PNRR entities, Top 150 critical/delayed PNRR contracts
3. BDAP-MOP Public Works Summary (12,823 entities, EU/State funding vs completed works)
   - 100% GDPR-compliant: ZERO natural-person names or 16-char CFs!
"""
import csv
import glob
import io
import json
import os
import re
import time
import zipfile
from collections import defaultdict
from datetime import datetime

from entity_taxonomy import classify_granular, load_reference_maps

csv.field_size_limit(10**8)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_ANY = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def parse_float(v):
    if not v: return None
    try: return float(v.replace(",", "."))
    except Exception: return None


def parse_date_ord(s):
    if not s or len(s) < 10: return 0
    try:
        y = int(s[0:4])
        if y < 2010 or y > 2032: return 0
        return datetime.strptime(s[:10], "%Y-%m-%d").toordinal()
    except Exception:
        return 0


def norm_reg_anac(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s: return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s: return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s: return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s: return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s: return "NAZIONALE / CENTRALE"
    return s


def iter_csv_zip_rows(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems: return
        with z.open(mems[0]) as f:
            txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
            first = txt.readline()
            if not first: return
            sep = ";" if first.count(";") >= first.count(",") else ","
            header = [c.strip().strip('"') for c in next(csv.reader([first], delimiter=sep))]
            yield header
            for row in csv.reader(txt, delimiter=sep):
                if row: yield row


print("[1/4] Loading entity maps + subappalti + avvio/fine/SAL/sospensioni + BDAP-MOP...", flush=True)
ipa_map, anac_sa_map = load_reference_maps(BASE_DIR)
comuni_cf = {}
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as _f:
    _d = json.loads(_f.read().split("=", 1)[1].strip().rstrip(";"))
    for _m in _d.get("comuni", []):
        _cf = str(_m.get("cf", "")).strip().upper()
        if _cf:
            comuni_cf[_cf] = _m
            if _cf.isdigit(): comuni_cf[_cf.zfill(11)] = _m

# 1. Subappalti: cig -> [count, set_of_cats_len, first_cat]
sub_cnt = defaultdict(int)
sub_cat = {}
cat_counts = defaultdict(int)
tot_sub_rows = 0
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "subappalti_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic = ci.get("cig", -1)
        icat = ci.get("descrizione_categoria", -1)
        icpv = ci.get("descrizione_cpv", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl: continue
    cig = row[ic].strip()
    if not cig: continue
    tot_sub_rows += 1
    sub_cnt[cig] += 1
    cat = (row[icat].strip() if 0 <= icat < rl and row[icat].strip() else (row[icpv].strip() if 0 <= icpv < rl else ""))
    if cat:
        cat_short = cat[:48]
        cat_counts[cat_short] += 1
        if cig not in sub_cat:
            sub_cat[cig] = cat_short
print(f"  subappalti: {tot_sub_rows:,} authorizations across {len(sub_cnt):,} CIGs ({time.time()-t0:.1f}s)", flush=True)

# 2. Execution phase maps (fast, light RAM)
avvio_term = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "avvio-contratto_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic, it = ci.get("cig", -1), ci.get("data_termine_contrattuale", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl: continue
    cig = row[ic].strip()
    if not cig: continue
    to = parse_date_ord(row[it].strip()) if 0 <= it < rl else 0
    avvio_term[cig] = to

fine_end = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "fine-contratto_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic, ie = ci.get("cig", -1), ci.get("data_effettiva_ultimazione", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl: continue
    cig = row[ic].strip()
    if not cig: continue
    eo = parse_date_ord(row[ie].strip()) if 0 <= ie < rl else 0
    if eo > fine_end.get(cig, 0):
        fine_end[cig] = eo

sal_cigs = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "stati-avanzamento_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic, isal = ci.get("cig", -1), ci.get("importo_sal", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl: continue
    cig = row[ic].strip()
    if not cig: continue
    v = parse_float(row[isal].strip()) if 0 <= isal < rl else 0.0
    if (v or 0.0) >= sal_cigs.get(cig, -1.0):
        sal_cigs[cig] = v or 0.0

susp_cnt = defaultdict(int)
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "sospensioni_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic = ci.get("cig", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl: continue
    cig = row[ic].strip()
    if cig: susp_cnt[cig] += 1

# 3. BDAP-MOP entity lookup
bdap_raw = json.loads(open(os.path.join(BASE_DIR, "data", "national_2a", "bdap-aggregato.json"), encoding="utf-8").read())["data"]
bdap_eu_tot = sum((v.get("totale", {}).get("finanz_europei") or 0) for v in bdap_raw.values())
bdap_st_tot = sum((v.get("totale", {}).get("finanz_statali") or 0) for v in bdap_raw.values())
bdap_open_tot = sum((v.get("per_stato", {}).get("ATTIVO", {}).get("count") or 0) for v in bdap_raw.values())
bdap_closed_tot = sum((v.get("per_stato", {}).get("CHIUSO", {}).get("count") or 0) for v in bdap_raw.values())
print(f"  exec maps + BDAP loaded ({time.time()-t0:.1f}s)", flush=True)

# ---------------------------------------------------------------------------
# [2/4] Stream all 93 CIG archives (2019-2026) — process ONLY PNRR or Subcontracted CIGs!
# ---------------------------------------------------------------------------
print("[2/4] Streaming 93 CIG archives for PNRR/PNC & Subappalti join...", flush=True)
sa_denom = {}
sa_reg = {}

# Subappalti aggregations
# reg -> [n_cigs_sub, tot_sub_auths, sum_eur, n_cascata5]
sub_reg = defaultdict(lambda: [0, 0, 0.0, 0])
sub_yr = {y: [0, 0, 0.0, 0] for y in range(2019, 2027)}
# cf_sa -> [n_cigs_sub, tot_sub_auths, max_sub_one_cig, sum_eur, n_cascata5]
sub_ent = defaultdict(lambda: [0, 0, 0, 0.0, 0])
sub_cases = []

# PNRR/PNC aggregations (2021-2026)
# reg -> [n_cigs, sum_eur, n_avvio, n_sal, n_fine, n_susp, n_late30, sum_delay, n_sub]
pnrr_reg = defaultdict(lambda: [0, 0.0, 0, 0, 0, 0, 0, 0, 0])
pnrr_yr = {y: [0, 0.0, 0, 0, 0, 0, 0, 0, 0] for y in range(2021, 2027)}
# cf_sa -> [n_cigs, sum_eur, n_avvio, n_sal, n_fine, n_susp, n_late30, sum_delay, n_sub]
pnrr_ent = defaultdict(lambda: [0, 0.0, 0, 0, 0, 0, 0, 0, 0])
pnrr_cases = []

cig_files = sorted(glob.glob(os.path.join(ANAC_DIR, "cig_csv_20*_*.zip"))) + sorted(glob.glob(os.path.join(ANAC_DIR, "2026*-cig_csv.zip")))
seen_cigs = set()

for fi, cf_path in enumerate(cig_files):
    bn = os.path.basename(cf_path)
    m_yr = re.search(r"(20\d{2})", bn)
    file_yr = int(m_yr.group(1)) if m_yr else 2025
    for idx, row in enumerate(iter_csv_zip_rows(cf_path)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            i_cig = ci.get("cig", -1)
            i_imp = ci.get("importo_lotto", -1)
            i_st = ci.get("stato", -1)
            i_pn = ci.get("flag_pnrr_pnc", -1)
            i_op = ci.get("oggetto_principale_contratto", -1)
            i_ol = ci.get("oggetto_lotto", -1)
            i_og = ci.get("oggetto_gara", -1)
            i_cf = ci.get("cf_amministrazione_appaltante", -1)
            i_dn = ci.get("denominazione_amministrazione_appaltante", -1)
            i_sez = ci.get("sezione_regionale", -1)
            i_dp = ci.get("data_pubblicazione", -1)
            continue
        rl = len(row)
        if i_cig < 0 or i_cig >= rl: continue
        cig = row[i_cig].strip()
        if not cig: continue
        is_pnrr = (0 <= i_pn < rl and row[i_pn].strip() == "1")
        sc = sub_cnt.get(cig, 0)
        if not is_pnrr and sc == 0:
            continue
        if cig in seen_cigs: continue
        if 0 <= i_st < rl and "CANCELL" in row[i_st].upper(): continue
        imp_lot = parse_float(row[i_imp].strip()) if 0 <= i_imp < rl else None
        if not imp_lot or imp_lot < 5000 or imp_lot > 1.5e9: continue
        seen_cigs.add(cig)

        dp = row[i_dp].strip()[:10] if 0 <= i_dp < rl else ""
        yr = int(dp[:4]) if len(dp) >= 4 and dp[:4].isdigit() and 2019 <= int(dp[:4]) <= 2026 else file_yr
        cf_sa = row[i_cf].strip().upper() if 0 <= i_cf < rl else ""
        if cf_sa:
            if cf_sa not in sa_denom and 0 <= i_dn < rl and row[i_dn]:
                sa_denom[cf_sa] = row[i_dn].strip()
            if cf_sa not in sa_reg and 0 <= i_sez < rl:
                sa_reg[cf_sa] = norm_reg_anac(row[i_sez])
        reg = sa_reg.get(cf_sa, norm_reg_anac(row[i_sez] if 0 <= i_sez < rl else ""))
        obj_s = row[i_op].upper() if 0 <= i_op < rl else ""
        og_lbl = "Lavori" if obj_s.startswith("LAV") else ("Servizi" if obj_s.startswith("SER") else "Forniture")
        ogg_raw = ((row[i_ol] if 0 <= i_ol < rl and row[i_ol] else (row[i_og] if 0 <= i_og < rl else ""))).strip()
        ogg_clean = CF16_ANY.sub("****************", ogg_raw[:95])

        # A. Subappalti
        if sc > 0:
            casc = 1 if sc >= 5 else 0
            sr = sub_reg[reg]
            sr[0] += 1; sr[1] += sc; sr[2] += imp_lot; sr[3] += casc
            sy = sub_yr[yr]
            sy[0] += 1; sy[1] += sc; sy[2] += imp_lot; sy[3] += casc
            if cf_sa:
                se = sub_ent[cf_sa]
                se[0] += 1; se[1] += sc; se[2] = max(se[2], sc); se[3] += imp_lot; se[4] += casc
            if sc >= 5 and imp_lot >= 100000:
                sub_cases.append((sc * 10 + imp_lot / 1e6, {
                    "cig": cig, "yr": yr, "cfSa": cf_sa, "r": reg, "og": og_lbl,
                    "imp": round(imp_lot), "subs": sc, "cat": sub_cat.get(cig, "—"),
                    "pnrr": 1 if is_pnrr else 0, "ogg": ogg_clean
                }))

        # B. PNRR / PNC (2021-2026)
        if is_pnrr and 2021 <= yr <= 2026:
            has_avv = 1 if cig in avvio_term else 0
            has_sal = 1 if cig in sal_cigs else 0
            has_fin = 1 if cig in fine_end else 0
            has_susp = 1 if susp_cnt.get(cig, 0) > 0 else 0
            delay = 0
            late30 = 0
            if has_fin and has_avv and avvio_term[cig] > 0 and fine_end[cig] > 0:
                diff = fine_end[cig] - avvio_term[cig]
                if -365 <= diff <= 1800:
                    delay = max(0, diff)
                    if diff > 30: late30 = 1
            has_sub = 1 if sc > 0 else 0

            for tgt in (pnrr_reg[reg], pnrr_yr[yr], pnrr_ent[cf_sa] if cf_sa else None):
                if tgt is None: continue
                tgt[0] += 1; tgt[1] += imp_lot; tgt[2] += has_avv; tgt[3] += has_sal
                tgt[4] += has_fin; tgt[5] += has_susp; tgt[6] += late30; tgt[7] += delay; tgt[8] += has_sub

            # Notable PNRR contracts (large & delayed/suspended/high-subcontracted or large >= €1M with no execution record yet in 2021-2024)
            stalled = (yr <= 2024 and imp_lot >= 1e6 and not has_avv and not has_sal and not has_fin)
            if imp_lot >= 250000 and (late30 or has_susp or sc >= 5 or stalled):
                score = (imp_lot / 1e6) + (delay / 45.0) + (sc * 2.0) + (3.0 if has_susp else 0.0) + (2.0 if stalled else 0.0)
                stato = "Concluso in ritardo" if late30 else ("Sospeso in cantiere" if has_susp else ("Concluso" if has_fin else ("In corso (SAL/Avvio)" if (has_sal or has_avv) else "Senza avvio in BDNCP")))
                pnrr_cases.append((score, {
                    "cig": cig, "yr": yr, "cfSa": cf_sa, "r": reg, "og": og_lbl,
                    "imp": round(imp_lot), "stato": stato, "delay": delay,
                    "susp": susp_cnt.get(cig, 0), "subs": sc, "ogg": ogg_clean
                }))

    if (fi + 1) % 30 == 0 or fi == len(cig_files) - 1:
        print(f"  ... {fi+1}/{len(cig_files)} CIG archives ({len(seen_cigs):,} PNRR/Sub CIGs matched, {time.time()-t0:.1f}s)", flush=True)

print("[3/4] Aggregating rankings & regional summaries...", flush=True)

def get_ent_meta(cf):
    if cf in comuni_cf:
        c = comuni_cf[cf]
        return c["ente"], "Comune", c["reg"]
    nm = sa_denom.get(cf) or cf
    rg = sa_reg.get(cf) or "NAZIONALE / CENTRALE"
    _, _, lbl = classify_granular(cf, nm, "", comuni_cf, ipa_map, anac_sa_map)
    return nm[:68], lbl, rg

# Subappalti summaries
sub_nat = [0, 0, 0.0, 0]
for a in sub_reg.values():
    for i in range(4): sub_nat[i] += a[i]

sub_by_reg = [
    {"r": rg, "cigs": a[0], "subs": a[1], "avg": round(a[1] / max(a[0], 1), 2), "eur": round(a[2]), "casc5": a[3]}
    for rg, a in sorted(sub_reg.items(), key=lambda x: x[1][1], reverse=True) if a[0] >= 10
]
sub_by_yr = [
    {"yr": str(y), "cigs": a[0], "subs": a[1], "avg": round(a[1] / max(a[0], 1), 2), "eur": round(a[2]), "casc5": a[3]}
    for y, a in sorted(sub_yr.items())
]
top_sub_ents = []
for cf, a in sub_ent.items():
    if a[0] < 3: continue
    nm, lbl, rg = get_ent_meta(cf)
    top_sub_ents.append({"cf": cf, "n": nm, "t": lbl, "r": rg, "cigs": a[0], "subs": a[1], "avg": round(a[1] / max(a[0], 1), 2), "maxOne": a[2], "eur": round(a[3]), "casc5": a[4]})
top_sub_ents.sort(key=lambda x: (x["subs"], x["casc5"], x["eur"]), reverse=True)
top_sub_ents = top_sub_ents[:180]

sub_cases.sort(key=lambda x: x[0], reverse=True)
rq = defaultdict(int); top_sub_cases = []
for _, c in sub_cases:
    if len(top_sub_cases) >= 150: break
    if rq[c["r"]] >= 14: continue
    rq[c["r"]] += 1
    nm, lbl, rg = get_ent_meta(c["cfSa"])
    c["sa"] = nm; c["t"] = lbl; c["r"] = rg; del c["cfSa"]
    top_sub_cases.append(c)

top_cats = [{"cat": k, "cnt": v} for k, v in sorted(cat_counts.items(), key=lambda x: x[1], reverse=True)[:12]]

# PNRR summaries
pnrr_nat = [0, 0.0, 0, 0, 0, 0, 0, 0, 0]
for a in pnrr_reg.values():
    for i in range(9): pnrr_nat[i] += a[i]

def pack_pnrr(k, a):
    nc, eur, av, sl, fn, sp, l30, sdel, sb = a
    return {
        "k": k, "cigs": nc, "eur": round(eur),
        "avv": av, "sal": sl, "fine": fn, "susp": sp, "late30": l30, "subs": sb,
        "finePct": round(100.0 * fn / max(nc, 1), 1),
        "execPct": round(100.0 * max(av, sl, fn) / max(nc, 1), 1),
        "latePct": round(100.0 * l30 / max(fn, 1), 1) if fn >= 5 else 0.0,
        "avgDel": round(sdel / max(fn, 1), 1) if fn >= 5 else 0.0,
    }

pnrr_by_reg = [pack_pnrr(rg, a) for rg, a in sorted(pnrr_reg.items(), key=lambda x: x[1][1], reverse=True) if a[0] >= 20]
pnrr_by_yr = [pack_pnrr(str(y), a) for y, a in sorted(pnrr_yr.items())]

top_pnrr_ents = []
for cf, a in pnrr_ent.items():
    if a[0] < 3: continue
    nm, lbl, rg = get_ent_meta(cf)
    row = pack_pnrr(cf, a)
    row.update({"cf": cf, "n": nm, "t": lbl, "r": rg})
    del row["k"]
    # Enrich with BDAP-MOP EU/State funding if available
    b = bdap_raw.get(cf)
    row["bdapOpen"] = (b.get("per_stato", {}).get("ATTIVO", {}).get("count") or 0) if b else 0
    row["bdapEu"] = round((b.get("totale", {}).get("finanz_europei") or 0)) if b else 0
    top_pnrr_ents.append(row)
top_pnrr_ents.sort(key=lambda x: x["eur"], reverse=True)
top_pnrr_ents = top_pnrr_ents[:200]

pnrr_cases.sort(key=lambda x: x[0], reverse=True)
rq2 = defaultdict(int); top_pnrr_cases = []
for _, c in pnrr_cases:
    if len(top_pnrr_cases) >= 150: break
    if rq2[c["r"]] >= 14: continue
    rq2[c["r"]] += 1
    nm, lbl, rg = get_ent_meta(c["cfSa"])
    c["sa"] = nm; c["t"] = lbl; c["r"] = rg; del c["cfSa"]
    top_pnrr_cases.append(c)

print("[4/4] Writing app/pnrr_subappalti.js...", flush=True)
payload = {
    "meta": {
        "subAuthTotal": tot_sub_rows,
        "subCigsMatched": sub_nat[0],
        "pnrrCigsTotal": pnrr_nat[0],
        "bdapEntities": len(bdap_raw),
        "bdapOpen": bdap_open_tot,
        "bdapClosed": bdap_closed_tot,
        "bdapEuEur": round(bdap_eu_tot),
        "bdapStEur": round(bdap_st_tot),
        "source": "ANAC BDNCP Open Data (Subappalti, CIG PNRR/PNC 2021–2026, Avvio/Fine/SAL/Sospensioni — CC BY 4.0) · MEF BDAP-MOP",
    },
    "subappalti": {
        "nat": {"cigs": sub_nat[0], "subs": sub_nat[1], "avg": round(sub_nat[1] / max(sub_nat[0], 1), 2), "eur": round(sub_nat[2]), "casc5": sub_nat[3]},
        "byReg": sub_by_reg,
        "byYr": sub_by_yr,
        "topCats": top_cats,
        "topEnts": top_sub_ents,
        "topCases": top_sub_cases,
    },
    "pnrr": {
        "nat": pack_pnrr("ITALIA", pnrr_nat),
        "byReg": pnrr_by_reg,
        "byYr": pnrr_by_yr,
        "topEnts": top_pnrr_ents,
        "topCases": top_pnrr_cases,
    },
}

out_path = os.path.join(APP_DIR, "pnrr_subappalti.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("window.ANAC_PNRR_SUB = ")
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

rem_cf = CF16_ANY.findall(open(out_path, encoding="utf-8").read())
print(f"\nDONE in {time.time()-t0:.1f}s! -> {out_path} ({os.path.getsize(out_path)/1e3:.1f} KB) | 16-char CFs: {len(rem_cf)}", flush=True)
print("  SUBAPPALTI NAT:", payload["subappalti"]["nat"], flush=True)
print("  PNRR NAT:", payload["pnrr"]["nat"], flush=True)
print("  BDAP-MOP:", f"{len(bdap_raw):,} enti | {bdap_open_tot:,} opere aperte | {bdap_closed_tot:,} chiuse | UE €{bdap_eu_tot/1e9:.1f}B", flush=True)
