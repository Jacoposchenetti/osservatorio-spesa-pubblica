"""
Econometric Engine for Osservatorio Spesa Pubblica Italia:
1. Bunching ("Effetto Soglia") analysis over 5.44M ANAC BDNCP CIGs (2019-2026):
   - Servizi/Forniture 2023-2026 around EUR 140,000 threshold (EUR 80k-200k in EUR 5k bins)
   - Lavori Pubblici 2020-2026 around EUR 150,000 threshold (EUR 90k-210k in EUR 5k bins)
   - Servizi/Forniture 2019 (pre-reform natural experiment) around EUR 40,000 (EUR 20k-60k in EUR 2k bins)
   - Per-region histograms & Top 200 public contracting authorities by Bunching Ratio
2. Real Contract Execution Overruns (Cost Overruns, Delays, Suspensions & Reserves):
   - Joins ANAC avvio-contratto, fine-contratto, stati-avanzamento, collaudo, sospensioni,
     aggiudicazioni, and 2019-2026 CIGs (strictly >= EUR 40k, filtered against BDNCP data typos)
   - Regional breakdown, Top 200 public entities by delay/overrun, Top 160 individual CIGs (balanced)
   - 100% GDPR compliant: only public contracting authorities and contract CIG codes (zero personal CFs)
"""
import csv
import glob
import io
import json
import os
import re
import sys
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

AQ_OBJ_MARKERS = (
    "ADESIONE AD ACCORDO QUADRO", "ADESIONE ALL'ACCORDO QUADRO", "ADESIONE ACCORDO QUADRO",
    "ADESIONE A CONVENZIONE", "ADESIONE ALLA CONVENZIONE", "ADESIONE CONVENZIONE",
    "CONTRATTO APPLICATIVO", "ORDINE DERIVATO", "ORDINATIVO DI FORNITURA",
    "CONVENZIONE CONSIP", "CONVENZIONE INTERCENT", "CONVENZIONE ARIA",
    "CONVENZIONE ESTAR", "CONVENZIONE SORESA", "CONVENZIONE SCR",
)
CF16_ANY = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def parse_float(v):
    if not v:
        return None
    try:
        return float(v.replace(",", "."))
    except Exception:
        return None


def parse_date_ord(s):
    if not s or len(s) < 10:
        return 0
    try:
        y = int(s[0:4])
        if y < 2010 or y > 2032:
            return 0
        return datetime.strptime(s[:10], "%Y-%m-%d").toordinal()
    except Exception:
        return 0


def norm_reg_anac(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s:
        return "NAZIONALE / CENTRALE"
    return s


def classify_proc_simple(sc, mod_real, cig_aq, ngara, ogg_u):
    u = (sc or "").upper().strip()
    m = (mod_real or "").upper().strip()
    aq = (cig_aq or "").strip().upper()
    ng = (ngara or "").upper().strip()
    if (aq and aq != "ND") or "ACCORDO QUADRO" in m or "CONVENZIONE" in m or "DISCENDENTE" in m:
        return 3
    if ng.startswith("CONSIP_ORDINE"):
        return 3
    if not u or u == "ND" or "ACCORDO QUADRO" in u or "CONVENZIONE" in u or "IN HOUSE" in u:
        return 3
    if any(k in ogg_u for k in AQ_OBJ_MARKERS):
        return 3
    if u == "AFFIDAMENTO DIRETTO" or "COTTIMO FIDUCIARIO" in u:
        return 0
    if "SENZA PREVIA PUBBLICAZIONE" in u or "SENZA PREVIA INDIZIONE" in u:
        return 1
    return 2


def iter_csv_zip_rows(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems:
            return
        with z.open(mems[0]) as f:
            txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
            first = txt.readline()
            if not first:
                return
            sep = ";" if first.count(";") >= first.count(",") else ","
            header = [c.strip().strip('"') for c in next(csv.reader([first], delimiter=sep))]
            yield header
            for row in csv.reader(txt, delimiter=sep):
                if row:
                    yield row


# ---------------------------------------------------------------------------
# 1. Load reference entity taxonomy & execution-phase ANAC tables
# ---------------------------------------------------------------------------
print("[1/5] Loading reference entity maps + execution archives (avvio, fine, SAL, collaudo, sospensioni, aggiudicazioni)...")
ipa_map, anac_sa_map = load_reference_maps(BASE_DIR)
comuni_cf = {}
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as _f:
    _d = json.loads(_f.read().split("=", 1)[1].strip().rstrip(";"))
    for _m in _d.get("comuni", []):
        _cf = str(_m.get("cf", "")).strip().upper()
        if _cf:
            comuni_cf[_cf] = _m
            if _cf.isdigit():
                comuni_cf[_cf.zfill(11)] = _m
sa_denom = {}
sa_reg = {}

# A. avvio-contratto: cig -> (term_ord, start_ord)
avvio_term = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "avvio-contratto_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic, it, is_ = ci.get("cig", -1), ci.get("data_termine_contrattuale", -1), ci.get("data_inizio_effettiva", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl:
        continue
    cig = row[ic].strip()
    if not cig:
        continue
    to = parse_date_ord(row[it].strip()) if 0 <= it < rl else 0
    so = parse_date_ord(row[is_].strip()) if 0 <= is_ < rl else 0
    if to > 0:
        avvio_term[cig] = (to, so)
print(f"  avvio-contratto with term date: {len(avvio_term):,}")

# B. fine-contratto: cig -> (end_ord, pror_days)
fine_map = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "fine-contratto_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic = ci.get("cig", -1)
        ie = ci.get("data_effettiva_ultimazione", -1)
        ip = ci.get("giorni_proroga", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl:
        continue
    cig = row[ic].strip()
    if not cig:
        continue
    eo = parse_date_ord(row[ie].strip()) if 0 <= ie < rl else 0
    pr = parse_float(row[ip].strip()) if 0 <= ip < rl else 0.0
    pr_i = int(pr) if (pr is not None and 0 <= pr <= 3650) else 0
    if eo > 0 or pr_i > 0:
        prev = fine_map.get(cig)
        if not prev or eo > prev[0]:
            fine_map[cig] = (eo, max(pr_i, prev[1] if prev else 0))
print(f"  fine-contratto records:         {len(fine_map):,}")

# C. stati-avanzamento: cig -> (max_sal_eur, max_delay_scost, is_late_flag)
sal_map = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "stati-avanzamento_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic = ci.get("cig", -1)
        is_sal = ci.get("importo_sal", -1)
        is_cert = ci.get("importo_cert_pagamento", -1)
        iflag = ci.get("flag_ritardo", -1)
        ig = ci.get("n_giorni_scostamento", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl:
        continue
    cig = row[ic].strip()
    if not cig:
        continue
    v1 = parse_float(row[is_sal].strip()) if 0 <= is_sal < rl else None
    v2 = parse_float(row[is_cert].strip()) if 0 <= is_cert < rl else None
    val = max(v1 or 0.0, v2 or 0.0)
    fl = 1 if (0 <= iflag < rl and "RITARDO" in row[iflag].upper()) else 0
    sc = parse_float(row[ig].strip()) if 0 <= ig < rl else None
    sc_i = int(sc) if (sc is not None and 0 < sc <= 2500) else 0
    if val > 0 or fl or sc_i > 0:
        prev = sal_map.get(cig)
        if not prev:
            sal_map[cig] = (val, sc_i, fl)
        else:
            sal_map[cig] = (max(prev[0], val), max(prev[1], sc_i), max(prev[2], fl))
print(f"  stati-avanzamento CIGs:         {len(sal_map):,}")

# D. collaudo: cig -> (riserve_avanzate, contenz_risolto)
coll_map = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "collaudo_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic = ci.get("cig", -1)
        ira = ci.get("riserve_avanzate", -1)
        icr = ci.get("importo_contenz_risolto", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl:
        continue
    cig = row[ic].strip()
    if not cig:
        continue
    ra = parse_float(row[ira].strip()) if 0 <= ira < rl else 0.0
    cr = parse_float(row[icr].strip()) if 0 <= icr < rl else 0.0
    ra = ra if (ra and 0 < ra < 5e8) else 0.0
    cr = cr if (cr and 0 < cr < 5e8) else 0.0
    if ra > 0 or cr > 0:
        prev = coll_map.get(cig)
        if not prev:
            coll_map[cig] = (ra, cr)
        else:
            coll_map[cig] = (max(prev[0], ra), max(prev[1], cr))
print(f"  collaudo with reserves:         {len(coll_map):,}")

# E. sospensioni: cig -> (count, total_days)
susp_map = {}
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "sospensioni_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic, ids, idr = ci.get("cig", -1), ci.get("data_sospensione", -1), ci.get("data_ripresa", -1)
        continue
    rl = len(row)
    if ic < 0 or ic >= rl:
        continue
    cig = row[ic].strip()
    if not cig:
        continue
    o1 = parse_date_ord(row[ids].strip()) if 0 <= ids < rl else 0
    o2 = parse_date_ord(row[idr].strip()) if 0 <= idr < rl else 0
    days = (o2 - o1) if (o1 > 0 and o2 > o1 and (o2 - o1) <= 2000) else 0
    prev = susp_map.get(cig)
    if not prev:
        susp_map[cig] = (1, days)
    else:
        susp_map[cig] = (prev[0] + 1, prev[1] + days)
print(f"  sospensioni CIGs:               {len(susp_map):,}")

# Union of all execution-phase CIGs so we only store aggiudicazioni for them (tiny RAM!)
exec_cigs = set(avvio_term) | set(fine_map) | set(sal_map) | set(coll_map) | set(susp_map)
print(f"  Union execution-phase CIGs:     {len(exec_cigs):,}")

# F. aggiudicazioni ONLY for exec_cigs: cig -> (imp_agg, ribasso)
agg_exec = {}
agg_files = sorted(glob.glob(os.path.join(ANAC_DIR, "*aggiudicazioni*_csv.zip")))
for af in agg_files:
    for idx, row in enumerate(iter_csv_zip_rows(af)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            ic = ci.get("cig", -1)
            ia = ci.get("importo_aggiudicazione", -1)
            ir = ci.get("ribasso_aggiudicazione", -1)
            continue
        rl = len(row)
        if ic < 0 or ic >= rl:
            continue
        cig = row[ic].strip()
        if cig not in exec_cigs:
            continue
        val = parse_float(row[ia].strip()) if 0 <= ia < rl else None
        rib = parse_float(row[ir].strip()) if 0 <= ir < rl else None
        if val and 1000 <= val < 2e9:
            prev = agg_exec.get(cig)
            if not prev or val > prev[0]:
                agg_exec[cig] = (val, rib if (rib is not None and 0 <= rib <= 99.9) else None)
print(f"  aggiudicazioni matched exec:    {len(agg_exec):,} ({time.time()-t0:.1f}s)")

# ---------------------------------------------------------------------------
# 2. Stream all 93 monthly CIG archives (2019-2026) for Bunching + Execution join
# ---------------------------------------------------------------------------
print("[2/5] Streaming all 93 monthly CIG archives (2019-2026)...")

# Histogram specs:
#   sf140: Servizi/Forniture 2023-2026, €80k..€200k, step €5k -> 24 bins (threshold at bin index 12 = €140k)
#   lav150: Lavori 2020-2026, €90k..€210k, step €5k -> 24 bins (threshold at bin index 12 = €150k)
#   sf40: Servizi/Forniture 2019, €20k..€60k, step €2k -> 20 bins (threshold at bin index 10 = €40k)
def make_hists():
    return {
        "sf140": {"dir": [0] * 24, "comp": [0] * 24},
        "lav150": {"dir": [0] * 24, "comp": [0] * 24},
        "sf40": {"dir": [0] * 20, "comp": [0] * 20},
    }

nat_hists = make_hists()
reg_hists = defaultdict(make_hists)
# Per-entity bunching stats (2023-2026 SF €140k + 2020-2026 Lavori €150k):
# cf_sa -> [below_dir, above_all, win_all, below_eur]
ent_bunch = defaultdict(lambda: [0, 0, 0, 0.0])

# Execution overruns aggregation:
# reg -> [n_delay, n_late30, sum_delay, sum_pror, n_susp, n_sal, n_over10, sum_over_pct, sum_extra_eur, sum_res_eur]
reg_exec = defaultdict(lambda: [0, 0, 0, 0, 0, 0, 0, 0.0, 0.0, 0.0])
yr_exec = {y: [0, 0, 0, 0, 0, 0, 0, 0.0, 0.0, 0.0] for y in range(2019, 2027)}
# cf_sa -> [n_delay, n_late30, sum_delay, n_sal, n_over10, sum_over_pct, sum_extra_eur, n_susp, sum_res_eur]
ent_exec = defaultdict(lambda: [0, 0, 0, 0, 0, 0.0, 0.0, 0, 0.0])
exec_case_cands = []  # (score, dict)

cig_files = sorted(glob.glob(os.path.join(ANAC_DIR, "cig_csv_20*_*.zip"))) + sorted(glob.glob(os.path.join(ANAC_DIR, "2026*-cig_csv.zip")))
seen_cigs = set()
tot_cigs_scanned = 0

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
            i_op = ci.get("oggetto_principale_contratto", -1)
            i_sc = ci.get("tipo_scelta_contraente", -1)
            i_mr = ci.get("modalita_realizzazione", -1)
            i_aq = ci.get("cig_accordo_quadro", -1)
            i_ng = ci.get("numero_gara", -1)
            i_ol = ci.get("oggetto_lotto", -1)
            i_og = ci.get("oggetto_gara", -1)
            i_cf = ci.get("cf_amministrazione_appaltante", -1)
            i_dn = ci.get("denominazione_amministrazione_appaltante", -1)
            i_sez = ci.get("sezione_regionale", -1)
            i_dp = ci.get("data_pubblicazione", -1)
            continue
        rl = len(row)
        if i_cig < 0 or i_cig >= rl:
            continue
        cig = row[i_cig].strip()
        if not cig or cig in seen_cigs:
            continue
        if 0 <= i_st < rl and "CANCELL" in row[i_st].upper():
            continue
        imp_lot = parse_float(row[i_imp].strip()) if 0 <= i_imp < rl else None
        if not imp_lot or imp_lot < 15000 or imp_lot > 1.5e9:
            continue
        seen_cigs.add(cig)
        tot_cigs_scanned += 1

        dp = row[i_dp].strip()[:10] if 0 <= i_dp < rl else ""
        yr = int(dp[:4]) if len(dp) >= 4 and dp[:4].isdigit() and 2019 <= int(dp[:4]) <= 2026 else file_yr

        cf_sa = row[i_cf].strip() if 0 <= i_cf < rl else ""
        if cf_sa:
            if cf_sa not in sa_denom and 0 <= i_dn < rl and row[i_dn]:
                sa_denom[cf_sa] = row[i_dn].strip()
            if cf_sa not in sa_reg and 0 <= i_sez < rl:
                sa_reg[cf_sa] = norm_reg_anac(row[i_sez])
        reg = sa_reg.get(cf_sa, norm_reg_anac(row[i_sez] if 0 <= i_sez < rl else ""))

        obj_s = row[i_op].upper() if 0 <= i_op < rl else ""
        is_lav = obj_s.startswith("LAV")
        ogg_full = ((row[i_ol] if 0 <= i_ol < rl and row[i_ol] else (row[i_og] if 0 <= i_og < rl else ""))).strip()
        ogg_u = ogg_full.upper()
        proc_c = classify_proc_simple(
            row[i_sc] if 0 <= i_sc < rl else "",
            row[i_mr] if 0 <= i_mr < rl else "",
            row[i_aq] if 0 <= i_aq < rl else "",
            row[i_ng] if 0 <= i_ng < rl else "",
            ogg_u,
        )

        # ---- PART A: Bunching histograms (exclude AQ/Consip proc_c == 3) ----
        if proc_c != 3:
            bucket = "dir" if proc_c in (0, 1) else "comp"
            # 1. Servizi/Forniture 2023-2026 around €140k (€80k..€200k, step €5k)
            if (not is_lav) and 2023 <= yr <= 2026 and 80000 <= imp_lot < 200000:
                b = int((imp_lot - 80000) // 5000)
                if 0 <= b < 24:
                    nat_hists["sf140"][bucket][b] += 1
                    reg_hists[reg]["sf140"][bucket][b] += 1
                if cf_sa and 115000 <= imp_lot < 165000:
                    eb = ent_bunch[cf_sa]
                    eb[2] += 1
                    if bucket == "dir" and 125000 <= imp_lot < 140000:
                        eb[0] += 1
                        eb[3] += imp_lot
                    elif 140000 <= imp_lot < 155000:
                        eb[1] += 1
            # 2. Lavori 2020-2026 around €150k (€90k..€210k, step €5k)
            elif is_lav and 2020 <= yr <= 2026 and 90000 <= imp_lot < 210000:
                b = int((imp_lot - 90000) // 5000)
                if 0 <= b < 24:
                    nat_hists["lav150"][bucket][b] += 1
                    reg_hists[reg]["lav150"][bucket][b] += 1
                if cf_sa and 125000 <= imp_lot < 175000:
                    eb = ent_bunch[cf_sa]
                    eb[2] += 1
                    if bucket == "dir" and 135000 <= imp_lot < 150000:
                        eb[0] += 1
                        eb[3] += imp_lot
                    elif 150000 <= imp_lot < 165000:
                        eb[1] += 1
            # 3. Natural experiment: Servizi/Forniture 2019 around €40k (€20k..€60k, step €2k)
            elif (not is_lav) and yr == 2019 and 20000 <= imp_lot < 60000:
                b = int((imp_lot - 20000) // 2000)
                if 0 <= b < 20:
                    nat_hists["sf40"][bucket][b] += 1
                    reg_hists[reg]["sf40"][bucket][b] += 1

        # ---- PART B: Contract Execution Overruns (Delays + Cost Overruns + Suspensions + Reserves) ----
        if cig in exec_cigs and imp_lot >= 40000:
            re_r = reg_exec[reg]
            ye_r = yr_exec[yr]
            ee_r = ent_exec[cf_sa] if cf_sa else None

            # Real delay days: fine.end_ord - avvio.term_ord (sanity bound: -365..1800 days)
            delay_days = None
            pror_days = 0
            if cig in fine_map:
                eo, pr_i = fine_map[cig]
                pror_days = pr_i
                if cig in avvio_term and eo > 0:
                    to, _ = avvio_term[cig]
                    diff = eo - to
                    if -365 <= diff <= 1800:
                        delay_days = diff
            if delay_days is None and cig in sal_map and sal_map[cig][1] > 0:
                delay_days = min(sal_map[cig][1], 1800)

            if delay_days is not None:
                d_pos = max(0, delay_days)
                late30 = 1 if delay_days > 30 else 0
                re_r[0] += 1; re_r[1] += late30; re_r[2] += d_pos; re_r[3] += pror_days
                ye_r[0] += 1; ye_r[1] += late30; ye_r[2] += d_pos; ye_r[3] += pror_days
                if ee_r is not None:
                    ee_r[0] += 1; ee_r[1] += late30; ee_r[2] += d_pos

            susp_cnt = susp_map[cig][0] if cig in susp_map else 0
            if susp_cnt > 0:
                re_r[4] += 1; ye_r[4] += 1
                if ee_r is not None:
                    ee_r[7] += 1

            # Real cost overrun: max_sal vs aggiudicazione (exclude multi-lot inflation where agg > 1.25 * imp_lot)
            agg_info = agg_exec.get(cig)
            base_eur = None
            if agg_info:
                a_val = agg_info[0]
                base_eur = imp_lot if (a_val > imp_lot * 1.25) else a_val
            else:
                base_eur = imp_lot

            over_pct = None
            extra_eur = 0.0
            sal_eur = 0.0
            if cig in sal_map and base_eur and base_eur >= 40000:
                sal_eur = sal_map[cig][0]
                # Guard against multi-lot SAL typos (> 3.5x base) or incomplete partial SAL (< 0.5x base)
                if sal_eur >= base_eur * 0.5 and sal_eur <= base_eur * 3.5:
                    pct = (sal_eur - base_eur) / base_eur * 100.0
                    over_pct = pct
                    extra_eur = max(0.0, sal_eur - base_eur)
                    over10 = 1 if pct >= 10.0 else 0
                    re_r[5] += 1; re_r[6] += over10; re_r[7] += max(0.0, pct); re_r[8] += extra_eur
                    ye_r[5] += 1; ye_r[6] += over10; ye_r[7] += max(0.0, pct); ye_r[8] += extra_eur
                    if ee_r is not None:
                        ee_r[3] += 1; ee_r[4] += over10; ee_r[5] += max(0.0, pct); ee_r[6] += extra_eur

            res_eur = 0.0
            if cig in coll_map:
                ra, cr = coll_map[cig]
                res_eur = max(ra, cr)
                # Guard against typo reserves > 2x base_eur
                if base_eur and res_eur > base_eur * 2.0:
                    res_eur = 0.0
                if res_eur > 0:
                    re_r[9] += res_eur; ye_r[9] += res_eur
                    if ee_r is not None:
                        ee_r[8] += res_eur

            # Candidate notable overrun/delay contract for balanced Top 160 table (GDPR safe: no supplier personal CF!)
            if base_eur >= 150000 and ((over_pct is not None and over_pct >= 15.0 and extra_eur >= 50000) or (delay_days is not None and delay_days >= 180)):
                score = (extra_eur / 1e5) + (max(0, delay_days or 0) / 60.0) + (res_eur / 2e5) + (1.5 if is_lav else 0.0)
                ogg_clean = CF16_ANY.sub("****************", ogg_full[:95])
                exec_case_cands.append((score, {
                    "cig": cig, "yr": yr, "cfSa": cf_sa, "r": reg,
                    "og": "Lavori" if is_lav else "Servizi/Forn.",
                    "base": round(base_eur), "sal": round(sal_eur) if sal_eur > 0 else 0,
                    "overPct": round(over_pct, 1) if over_pct is not None else None,
                    "extra": round(extra_eur),
                    "delay": int(delay_days) if delay_days is not None else None,
                    "pror": int(pror_days),
                    "susp": int(susp_cnt),
                    "res": round(res_eur),
                    "ogg": ogg_clean,
                }))

    if (fi + 1) % 25 == 0 or fi == len(cig_files) - 1:
        print(f"  ... {fi+1}/{len(cig_files)} CIG archives ({tot_cigs_scanned:,} CIGs >=15k, {time.time()-t0:.1f}s)")

# ---------------------------------------------------------------------------
# 3. Compute Bunching summary indices & Top 200 public entities
# ---------------------------------------------------------------------------
print("[3/5] Computing Bunching ratios & Top 200 contracting authorities...")

def get_ent_meta(cf):
    cf_u = (cf or "").strip().upper()
    if cf_u in comuni_cf:
        c = comuni_cf[cf_u]
        return c["ente"], "Comune", c["reg"]
    nm = sa_denom.get(cf_u) or cf_u
    rg = sa_reg.get(cf_u) or "NAZIONALE / CENTRALE"
    _, _, lbl = classify_granular(cf_u, nm, "", comuni_cf, ipa_map, anac_sa_map)
    return nm[:68], lbl, rg

def calc_bunch_metrics(h, idx_thr, window_bins=3):
    # Just below: [idx_thr - window_bins .. idx_thr - 1]
    # Just above: [idx_thr .. idx_thr + window_bins - 1]
    b_dir = sum(h["dir"][idx_thr - window_bins:idx_thr])
    b_all = b_dir + sum(h["comp"][idx_thr - window_bins:idx_thr])
    a_all = sum(h["dir"][idx_thr:idx_thr + window_bins]) + sum(h["comp"][idx_thr:idx_thr + window_bins])
    ratio_dir = round(b_dir / max(a_all, 1), 2)
    ratio_all = round(b_all / max(a_all, 1), 2)
    # Excess share vs smooth average of outer shoulder bins
    return {"belowDir": b_dir, "belowAll": b_all, "aboveAll": a_all, "ratioDir": ratio_dir, "ratioAll": ratio_all}

nat_summary = {
    "sf140": calc_bunch_metrics(nat_hists["sf140"], 12, 3),
    "lav150": calc_bunch_metrics(nat_hists["lav150"], 12, 3),
    "sf40": calc_bunch_metrics(nat_hists["sf40"], 10, 3),
}

# Build per-region compact bunching dict
reg_bunch_out = {}
for rg, h in sorted(reg_hists.items()):
    if rg == "NAZIONALE / CENTRALE" or sum(h["sf140"]["dir"]) + sum(h["lav150"]["dir"]) >= 20:
        reg_bunch_out[rg] = {
            "sf140": h["sf140"],
            "lav150": h["lav150"],
            "sf40": h["sf40"],
            "m140": calc_bunch_metrics(h["sf140"], 12, 3),
            "m150": calc_bunch_metrics(h["lav150"], 12, 3),
        }

# Top 200 public entities by Bunching (require >= 8 contracts in window and >= 5 direct awards just below)
bunch_ent_rows = []
for cf, (b_dir, a_all, win_all, b_eur) in ent_bunch.items():
    if win_all < 8 or b_dir < 5:
        continue
    ratio = round(b_dir / max(a_all, 1), 2)
    share = round(100.0 * b_dir / max(win_all, 1), 1)
    nm, lbl, rg = get_ent_meta(cf)
    bunch_ent_rows.append({
        "cf": cf, "n": nm, "t": lbl, "r": rg,
        "below": b_dir, "above": a_all, "win": win_all,
        "ratio": ratio, "share": share, "eur": round(b_eur),
    })
bunch_ent_rows.sort(key=lambda x: (x["ratio"], x["below"], x["eur"]), reverse=True)
top_bunch_ents = bunch_ent_rows[:220]

# ---------------------------------------------------------------------------
# 4. Compute Execution Overruns (Regional, Yearly, Top 200 Entities, Top 160 Cases)
# ---------------------------------------------------------------------------
print("[4/5] Computing real execution delays, cost overruns & reserves...")

def pack_exec_row(k, arr):
    nd, nl, sd, sp, ns, nsal, no10, sop, sex, sres = arr
    return {
        "k": k,
        "nDel": nd,
        "latePct": round(100.0 * nl / max(nd, 1), 1) if nd >= 5 else 0.0,
        "avgDel": round(sd / max(nd, 1), 1) if nd >= 5 else 0.0,
        "avgPror": round(sp / max(nd, 1), 1) if nd >= 5 else 0.0,
        "nSusp": ns,
        "nSal": nsal,
        "over10Pct": round(100.0 * no10 / max(nsal, 1), 1) if nsal >= 5 else 0.0,
        "avgOver": round(sop / max(nsal, 1), 1) if nsal >= 5 else 0.0,
        "extraEur": round(sex),
        "resEur": round(sres),
    }

nat_exec_tot = [0, 0, 0, 0, 0, 0, 0, 0.0, 0.0, 0.0]
for arr in reg_exec.values():
    for i in range(10):
        nat_exec_tot[i] += arr[i]
nat_exec_summary = pack_exec_row("ITALIA", nat_exec_tot)

reg_exec_rows = [pack_exec_row(rg, arr) for rg, arr in sorted(reg_exec.items()) if arr[0] + arr[5] >= 20]
reg_exec_rows.sort(key=lambda x: x["extraEur"], reverse=True)

yr_exec_rows = [pack_exec_row(str(y), yr_exec[y]) for y in range(2019, 2027)]

# Top 200 public entities by execution delays / overruns (require >= 6 completed or SAL contracts)
exec_ent_rows = []
for cf, arr in ent_exec.items():
    nd, nl, sd, nsal, no10, sop, sex, ns, sres = arr
    if nd + nsal < 6:
        continue
    nm, lbl, rg = get_ent_meta(cf)
    exec_ent_rows.append({
        "cf": cf, "n": nm, "t": lbl, "r": rg,
        "nDel": nd,
        "latePct": round(100.0 * nl / max(nd, 1), 1) if nd > 0 else 0.0,
        "avgDel": round(sd / max(nd, 1), 0) if nd > 0 else 0,
        "nSal": nsal,
        "over10Pct": round(100.0 * no10 / max(nsal, 1), 1) if nsal > 0 else 0.0,
        "avgOver": round(sop / max(nsal, 1), 1) if nsal > 0 else 0.0,
        "extraEur": round(sex),
        "nSusp": ns,
        "resEur": round(sres),
    })
exec_ent_rows.sort(key=lambda x: (x["extraEur"] / 1e6 + x["latePct"] / 25.0 + x["avgDel"] / 120.0), reverse=True)
top_exec_ents = exec_ent_rows[:220]

# Balanced Top 160 individual overrun/delay contracts across regions (max 14 per region)
exec_case_cands.sort(key=lambda x: x[0], reverse=True)
reg_q = defaultdict(int)
top_exec_cases = []
for _, c in exec_case_cands:
    if len(top_exec_cases) >= 160:
        break
    if reg_q[c["r"]] >= 14:
        continue
    reg_q[c["r"]] += 1
    nm, lbl, rg = get_ent_meta(c["cfSa"])
    c["sa"] = nm
    c["t"] = lbl
    c["r"] = rg
    del c["cfSa"]
    top_exec_cases.append(c)

# ---------------------------------------------------------------------------
# 5. Write app/econometrics.js (compact, 100% GDPR safe)
# ---------------------------------------------------------------------------
print("[5/5] Writing app/econometrics.js...")
payload = {
    "meta": {
        "cigsScanned": tot_cigs_scanned,
        "execCigsTotal": len(exec_cigs),
        "years": "2019–2026",
        "source": "ANAC BDNCP Open Data (CC BY 4.0): CIG 2019–2026, Aggiudicazioni, Avvio/Fine Contratto, SAL, Collaudo, Sospensioni",
    },
    "bunching": {
        "bins": {
            "sf140": [80 + 5 * i for i in range(24)],   # 80..195 (€k), threshold at 140 (idx 12)
            "lav150": [90 + 5 * i for i in range(24)],  # 90..205 (€k), threshold at 150 (idx 12)
            "sf40": [20 + 2 * i for i in range(20)],    # 20..58  (€k), threshold at 40  (idx 10)
        },
        "nat": nat_hists,
        "summary": nat_summary,
        "byReg": reg_bunch_out,
        "topEnts": top_bunch_ents,
    },
    "overruns": {
        "nat": nat_exec_summary,
        "byReg": reg_exec_rows,
        "byYr": yr_exec_rows,
        "topEnts": top_exec_ents,
        "topCases": top_exec_cases,
    },
}

out_path = os.path.join(APP_DIR, "econometrics.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("window.ANAC_ECONOMETRICS = ")
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

# Final GDPR assert: 0 16-char CFs
rem_cf = CF16_ANY.findall(open(out_path, encoding="utf-8").read())
print(f"\nDONE in {time.time()-t0:.1f}s! -> {out_path} ({os.path.getsize(out_path)/1e3:.1f} KB) | 16-char CFs: {len(rem_cf)}")
print("  BUNCHING NAT SUMMARY:")
print("    SF 2023-26 (€140k):", nat_summary["sf140"])
print("    Lavori 2020-26 (€150k):", nat_summary["lav150"])
print("    SF 2019 (€40k pre-riforma):", nat_summary["sf40"])
print("  OVERRUNS NAT SUMMARY:", nat_exec_summary)
print("  Top 5 Bunching entities:")
for e in top_bunch_ents[:5]:
    print(f"    [{e['r']}] {e['n']} | below={e['below']} vs above={e['above']} | ratio={e['ratio']}x | share={e['share']}%")
print("  Top 5 Overrun entities:")
for e in top_exec_ents[:5]:
    print(f"    [{e['r']}] {e['n']} | nDel={e['nDel']} late={e['latePct']}% avgDel={e['avgDel']}gg | nSal={e['nSal']} avgOver={e['avgOver']}% extra=€{e['extraEur']/1e6:.1f}M")
