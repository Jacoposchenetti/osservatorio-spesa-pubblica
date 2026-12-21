"""
Costruisce app/extras.js (window.ITALY_EXTRAS) combinando:
1. MEF-RGS PCC (Piattaforma Crediti Commerciali) 2025 + 2024:
   - Tempo Medio Ponderato di Pagamento (TMP, gg)
   - Tempo Medio Ponderato di Ritardo (TMR, gg)
   - % Pagato su dovuto commerciale
   - Stock di debito commerciale scaduto al 31/12/2025 e 31/12/2024 (€)
2. Scomposizione completa spesa SIOPE 2025 in 9 categorie mutuamente esclusive
   (Personale, Rifiuti, Utenze/Manutenzioni, Contenziosi/Legali, n.a.c.,
    Altri beni/servizi, Trasferimenti/Sociale/Imposte, Debito, Investimenti/Opere)
3. Benchmark mediani (€/ab.) per fascia demografica (Italia e Regione)
4. Rilevatore di "salti improvvisi / shock" 2024-2025 rispetto alla baseline 2017-2023
5. Codice IPA per link diretti alle fonti ufficiali
"""
import csv
import io
import json
import os
import re
import statistics
import time
import unicodedata
import zipfile
from collections import defaultdict

import openpyxl

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
BULK_DIR = os.path.join(BASE_DIR, "data", "siope_bulk")
PCC_DIR = os.path.join(BASE_DIR, "data", "pcc")
N2A_DIR = os.path.join(BASE_DIR, "data", "national_2a")
APP_DIR = os.path.join(BASE_DIR, "app")

t0 = time.time()


def norm_name(s):
    s = unicodedata.normalize("NFD", str(s or "").lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"^comune\s+di\s+", "", s.strip())
    s = re.sub(r"\([^)]*\)\s*$", "", s).strip()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def to_float(v):
    if v is None or v == "" or v == "-":
        return None
    try:
        return float(v)
    except Exception:
        return None


# ============================================================================
# 1. Load existing app/data.js & app/history.js + comuni-index.json (IPA map)
# ============================================================================
print("1. Loading existing app data and IPA index...", flush=True)
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as f:
    raw = f.read()
app_data = json.loads(raw[raw.index("{") : raw.rindex("}") + 1])
comuni = app_data["comuni"]

with open(os.path.join(APP_DIR, "history.js"), encoding="utf-8") as f:
    hraw = f.read()
hist_data = json.loads(hraw[hraw.index("{") : hraw.rindex("}") + 1])
hist_by_id = hist_data["byId"]
hist_years = hist_data["years"]  # [2017..2025]

comuni_index = json.load(open(os.path.join(N2A_DIR, "comuni-index.json"), encoding="utf-8"))
ipa_by_cf = {}
ipa_by_ist = {}
ipa_by_name_prov = {}
for row in comuni_index:
    ipa = (row.get("ipa") or "").strip().lower()
    if not ipa:
        continue
    if row.get("cf"):
        ipa_by_cf[row["cf"].strip()] = ipa
    if row.get("i"):
        ipa_by_ist[row["i"].strip().zfill(6)] = ipa
    ipa_by_name_prov[(norm_name(row.get("n")), (row.get("p") or "").upper())] = ipa

# Map each app municipality to IPA + name lookup
id_by_ipa = {}
id_by_name = defaultdict(list)
ipa_map = {}
muni_by_id = {}
for m in comuni:
    mid = m["id"]
    muni_by_id[mid] = m
    ipa = (
        ipa_by_cf.get((m.get("cf") or "").strip())
        or ipa_by_ist.get((m.get("ist") or "").strip().zfill(6))
        or ipa_by_name_prov.get((norm_name(m["ente"]), (m.get("sigla") or "").upper()))
    )
    if ipa:
        ipa_map[mid] = ipa
        id_by_ipa[ipa] = mid
    id_by_name[norm_name(m["ente"])].append(mid)

print(f"   Matched IPA codes: {len(ipa_map)}/{len(comuni)}", flush=True)


# ============================================================================
# 2. Parse MEF-RGS PCC Excel files (2025 & 2024 Tempi + Debito scaduto)
# ============================================================================
print("2. Parsing MEF-RGS PCC Excel files (Tempi + Debito 2025 & 2024)...", flush=True)


def parse_pcc_tempi(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    by_ipa = {}
    by_name = {}
    for r in ws.iter_rows(min_row=4, values_only=True):
        if not r or len(r) < 10:
            continue
        tip = str(r[9] or "").strip().upper()
        if tip != "COMUNI":
            continue
        label = str(r[0] or "").strip()
        m_code = re.search(r"\(([^()]+)\)\s*$", label)
        ipa = m_code.group(1).strip().lower() if m_code else ""
        dov = to_float(r[4]) or 0.0
        pag = to_float(r[5]) or 0.0
        tmp = to_float(r[6])
        tmr = to_float(r[7])
        pct = to_float(r[8])
        rec = {
            "dov": round(dov),
            "pag": round(pag),
            "tmp": round(tmp, 1) if tmp is not None else None,
            "tmr": round(tmr, 1) if tmr is not None else None,
            "pct": round(pct * 100.0, 1) if pct is not None else None,
        }
        if ipa:
            by_ipa[ipa] = rec
        nn = norm_name(label)
        if nn:
            by_name[nn] = rec
    wb.close()
    return by_ipa, by_name


def parse_pcc_debito(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    by_ipa = {}
    by_name = {}
    for r in ws.iter_rows(min_row=2, values_only=True):
        if not r or len(r) < 3 or not r[0]:
            continue
        ipa = str(r[1] or "").strip().lower()
        imp = to_float(r[2])
        if imp is None:
            continue
        note_s = str(r[3] or "").lower() if len(r) >= 4 else ""
        # 1 = comunicato dall'ente, 2 = calcolato dalla PCC (mancata comunicazione)
        note_code = 2 if "calcolat" in note_s else 1
        rec = (round(imp), note_code)
        if ipa:
            by_ipa[ipa] = rec
        nn = norm_name(r[0])
        if nn and str(r[0]).lower().startswith("comune di"):
            by_name[nn] = rec
    wb.close()
    return by_ipa, by_name


def parse_pcc_tempi_hist(path):
    """Parse 2019-2023 historical PCC Excel files (6-column format: Amm IPA, N, Dov, Pag, TMP, TMR)."""
    if not os.path.exists(path):
        return {}, {}
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    by_ipa = {}
    by_name = {}
    for r in ws.iter_rows(min_row=2, values_only=True):
        if not r or len(r) < 6 or not r[0]:
            continue
        label = str(r[0]).strip()
        if "amministrazione" in label.lower():
            continue
        tmr = to_float(r[5])
        if tmr is None:
            continue
        tmr_r = round(tmr, 1)
        m_code = re.search(r"\(([^()]+)\)\s*$", label)
        ipa = m_code.group(1).strip().lower() if m_code else ""
        if ipa:
            by_ipa[ipa] = tmr_r
        if label.lower().startswith("comune di"):
            nn = norm_name(label)
            if nn:
                by_name[nn] = tmr_r
    wb.close()
    return by_ipa, by_name


t26_ipa, t26_name = parse_pcc_tempi(os.path.join(PCC_DIR, "pcc_tempi_2026_s1.xlsx")) if os.path.exists(os.path.join(PCC_DIR, "pcc_tempi_2026_s1.xlsx")) else ({}, {})
d26_ipa, d26_name = parse_pcc_debito(os.path.join(PCC_DIR, "pcc_debito_2026_s1.xlsx")) if os.path.exists(os.path.join(PCC_DIR, "pcc_debito_2026_s1.xlsx")) else ({}, {})
t25_ipa, t25_name = parse_pcc_tempi(os.path.join(PCC_DIR, "pcc_tempi_2025.xlsx"))
t24_ipa, t24_name = parse_pcc_tempi(os.path.join(PCC_DIR, "pcc_tempi_2024.xlsx"))
d25_ipa, d25_name = parse_pcc_debito(os.path.join(PCC_DIR, "pcc_debito_2025.xlsx"))
d24_ipa, d24_name = parse_pcc_debito(os.path.join(PCC_DIR, "pcc_debito_2024.xlsx"))
t23_ipa, t23_name = parse_pcc_tempi_hist(os.path.join(PCC_DIR, "pcc_tempi_2023.xlsx"))
t22_ipa, t22_name = parse_pcc_tempi_hist(os.path.join(PCC_DIR, "pcc_tempi_2022.xlsx"))
t21_ipa, t21_name = parse_pcc_tempi_hist(os.path.join(PCC_DIR, "pcc_tempi_2021.xlsx"))
t20_ipa, t20_name = parse_pcc_tempi_hist(os.path.join(PCC_DIR, "pcc_tempi_2020.xlsx"))
t19_ipa, t19_name = parse_pcc_tempi_hist(os.path.join(PCC_DIR, "pcc_tempi_2019.xlsx"))
print(f"   PCC hist matched (ipa/name): 2023={len(t23_ipa)}/{len(t23_name)}, 2022={len(t22_name)}, 2021={len(t21_name)}, 2020={len(t20_name)}, 2019={len(t19_name)}", flush=True)

pcc_by_id = {}
pcc_stats = {
    "matched26": 0,
    "matchedDeb26": 0,
    "debTot26": 0,
    "matched25": 0,
    "matchedDeb25": 0,
    "lateTmrGt0": 0,
    "lateTmrGe15": 0,
    "lateTmrGe30": 0,
    "debTot25": 0,
    "debGt100k": 0,
    "pccFlagged": 0,
}

for m in comuni:
    mid = m["id"]
    ipa = ipa_map.get(mid, "")
    nn = norm_name(m["ente"])
    unique_name = len(id_by_name[nn]) == 1

    r26 = t26_ipa.get(ipa) or (t26_name.get(nn) if unique_name else None)
    db26 = d26_ipa.get(ipa) or (d26_name.get(nn) if unique_name else None)
    r25 = t25_ipa.get(ipa) or (t25_name.get(nn) if unique_name else None)
    r24 = t24_ipa.get(ipa) or (t24_name.get(nn) if unique_name else None)
    db25 = d25_ipa.get(ipa) or (d25_name.get(nn) if unique_name else None)
    db24 = d24_ipa.get(ipa) or (d24_name.get(nn) if unique_name else None)

    if not r25 and not db25 and not r26 and not db26:
        continue

    tmp26 = r26["tmp"] if r26 else None
    tmr26 = r26["tmr"] if r26 else None
    deb26 = db26[0] if db26 else None
    if r26:
        pcc_stats["matched26"] += 1
    if deb26 is not None:
        pcc_stats["matchedDeb26"] += 1
        pcc_stats["debTot26"] += deb26

    tmp25 = r25["tmp"] if r25 else None
    tmr25 = r25["tmr"] if r25 else None
    pct25 = r25["pct"] if r25 else None
    dov25 = r25["dov"] if r25 else 0
    deb25 = db25[0] if db25 else None
    deb_note = db25[1] if db25 else 0
    tmp24 = r24["tmp"] if r24 else None
    tmr24 = r24["tmr"] if r24 else None
    deb24 = db24[0] if db24 else None

    if r25:
        pcc_stats["matched25"] += 1
    if deb25 is not None:
        pcc_stats["matchedDeb25"] += 1
        pcc_stats["debTot25"] += deb25
        if deb25 >= 100000:
            pcc_stats["debGt100k"] += 1
    if tmr25 is not None:
        if tmr25 > 0:
            pcc_stats["lateTmrGt0"] += 1
        if tmr25 >= 15:
            pcc_stats["lateTmrGe15"] += 1
        if tmr25 >= 30:
            pcc_stats["lateTmrGe30"] += 1

    # PCC distress flag:
    # - Severe late payments: TMR >= 15 gg (or TMP >= 45 gg)
    # - OR High overdue commercial debt: deb25 >= 200k AND deb25 >= 10% of U1 (or >= € 50/ab and >= € 50k)
    pop = max(m["pop"], 1)
    u1 = max(m["u1"], 1)
    deb_pc = (deb25 / pop) if deb25 else 0.0
    deb_u1_pct = (deb25 / u1 * 100.0) if deb25 else 0.0
    pcc_flag = 1 if (
        (tmr25 is not None and tmr25 >= 15.0)
        or (deb25 is not None and deb25 >= 100000 and (deb_u1_pct >= 10.0 or deb_pc >= 50.0))
    ) else 0
    if pcc_flag:
        pcc_stats["pccFlagged"] += 1

    # Historical TMR 2019-2023
    tmr23 = t23_ipa.get(ipa) if ipa in t23_ipa else (t23_name.get(nn) if unique_name else None)
    tmr22 = t22_ipa.get(ipa) if ipa in t22_ipa else (t22_name.get(nn) if unique_name else None)
    tmr21 = t21_ipa.get(ipa) if ipa in t21_ipa else (t21_name.get(nn) if unique_name else None)
    tmr20 = t20_ipa.get(ipa) if ipa in t20_ipa else (t20_name.get(nn) if unique_name else None)
    tmr19 = t19_ipa.get(ipa) if ipa in t19_ipa else (t19_name.get(nn) if unique_name else None)

    # Compact array: [tmp25, tmr25, pct25, deb25, tmp24, tmr24, deb24, debNote, pccFlag, dov25, tmp26, tmr26, deb26, tmr23, tmr22, tmr21, tmr20, tmr19]
    pcc_by_id[mid] = [tmp25, tmr25, pct25, deb25, tmp24, tmr24, deb24, deb_note, pcc_flag, dov25, tmp26, tmr26, deb26, tmr23, tmr22, tmr21, tmr20, tmr19]

print(f"   PCC matched 2026 S1: {pcc_stats['matched26']}/{len(comuni)} tempi, {pcc_stats['matchedDeb26']} debito (EUR {pcc_stats['debTot26']:,.0f})", flush=True)

print(f"   PCC matched 2025: {pcc_stats['matched25']}/{len(comuni)} tempi, {pcc_stats['matchedDeb25']} debito", flush=True)
print(f"   PCC TMR>0: {pcc_stats['lateTmrGt0']}, TMR>=15gg: {pcc_stats['lateTmrGe15']}, TMR>=30gg: {pcc_stats['lateTmrGe30']}, Flagged: {pcc_stats['pccFlagged']}", flush=True)
print(f"   PCC Stock debito scaduto 31/12/2025 totale Italia Comuni: EUR {pcc_stats['debTot25']:,.0f}", flush=True)


# ============================================================================
# 3. Exact 2025 SIOPE expenditure breakdown (9 buckets) + Monthly curve (12m)
#    + Revenue breakdown (7 buckets)
# ============================================================================
print("3. Extracting 2025 SIOPE expenditure (9 buckets), monthly curve & revenues (7 buckets)...", flush=True)
anag_zip = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ANAGRAFICHE.zip"))
u_mem = [n for n in anag_zip.namelist() if "ANAG_CODGEST_USCITE" in n][0]
u_desc = {}
with anag_zip.open(u_mem) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 3 and r[1].strip() == "PRO":
            u_desc[r[0].strip()] = r[2].strip()

nac_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.03.") and ("n.a.c." in d.lower() or "non altrimenti" in d.lower())}
rif_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.") and ("rifiut" in d.lower() or "smaltimento" in d.lower())}
cont_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.") and any(k in d.lower() for k in ["risarciment", "contenzios", "liti", "arbitrag", "spese legali"])}
cont_leg_codes = cont_codes | {"1.03.02.11.006"}


def classify_bucket(cg):
    # Returns index 0..8 or -1 for pass-through / anticipazioni / finanziarie (3, 5, 7)
    if not cg:
        return -1
    c0 = cg[0]
    if c0 == "2":
        return 8
    if c0 == "4":
        return 7
    if c0 != "1":
        return -1
    if cg.startswith("1.01."):
        return 0
    if cg.startswith("1.07."):
        return 7
    if cg in cont_leg_codes:
        return 3
    if cg in rif_codes:
        return 1
    if cg.startswith("1.03.02.05.") or cg.startswith("1.03.02.09."):
        return 2
    if cg in nac_codes:
        return 4
    if cg.startswith("1.03."):
        return 5
    return 6


def classify_rev_bucket(cg):
    # Returns 0..6 or -1 for pass-through (9), anticipazioni (7), finanziarie (5)
    # 0: Tributi propri (IMU, TARI, IRPEF) -> 1.01.*
    # 1: Fondi perequativi & trasferimenti correnti -> 1.03.*, 2.*
    # 2: Tariffe, proventi e affitti -> 3.01.*, 3.03.*, 3.04.*, 3.05.*
    # 3: Multe e sanzioni -> 3.02.*
    # 4: Contributi & trasferimenti per opere (PNRR/UE/Stato) -> 4.02.*, 4.03.*
    # 5: Permessi costruire, alienazioni & altre c/capitale -> 4.01.*, 4.04.*, 4.05.*
    # 6: Nuovi prestiti e mutui -> 6.*
    if not cg:
        return -1
    c0 = cg[0]
    if c0 == "1":
        return 1 if cg.startswith("1.03.") else 0
    if c0 == "2":
        return 1
    if c0 == "3":
        return 3 if cg.startswith("3.02.") else 2
    if c0 == "4":
        if cg.startswith("4.02.") or cg.startswith("4.03."):
            return 4
        return 5
    if c0 == "6":
        return 6
    return -1


# Precompute bucket maps for speed
bucket_cache = {cg: classify_bucket(cg) for cg in u_desc}
valid_ids = set(muni_by_id.keys())
spend_acc = {mid: [0] * 9 for mid in valid_ids}
month_acc = {mid: [0] * 12 for mid in valid_ids}
neg_cnt = defaultdict(int)
neg_amt = defaultdict(int)

u25_zip = os.path.join(BULK_DIR, "SIOPE_USCITE.2025.zip")
with zipfile.ZipFile(u25_zip) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            if cod not in spend_acc:
                continue
            cg = r[3]
            b = bucket_cache.get(cg)
            if b is None:
                b = classify_bucket(cg)
                bucket_cache[cg] = b
            if b >= 0:
                imp = int(r[4])
                spend_acc[cod][b] += imp
                mm = int(r[2]) - 1
                if 0 <= mm < 12:
                    month_acc[cod][mm] += imp
                if imp <= -1000000:  # storno <= -€ 10.000
                    neg_cnt[cod] += 1
                    neg_amt[cod] += -imp

rev_acc = {mid: [0] * 7 for mid in valid_ids}
rev_cache = {}
e25_zip = os.path.join(BULK_DIR, "SIOPE_ENTRATE.2025.zip")
with zipfile.ZipFile(e25_zip) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            if cod not in rev_acc:
                continue
            cg = r[3]
            rb = rev_cache.get(cg)
            if rb is None:
                rb = classify_rev_bucket(cg)
                rev_cache[cg] = rb
            if rb >= 0:
                rev_acc[cod][rb] += int(r[4])

spend_by_id = {}
rev_by_id = {}
monthly_by_id = {}
dec_by_id = {}
dec_flagged_cnt = 0

for mid in valid_ids:
    spend_by_id[mid] = [round(v / 100) for v in spend_acc[mid]]
    rev_by_id[mid] = [round(v / 100) for v in rev_acc[mid]]
    m_eur = [round(v / 100) for v in month_acc[mid]]
    monthly_by_id[mid] = m_eur
    tot_m = sum(m_eur)
    dec_pct = round(100.0 * m_eur[11] / tot_m, 1) if tot_m > 0 else 0.0
    nc = neg_cnt.get(mid, 0)
    na = round(neg_amt.get(mid, 0) / 100)
    d_flag = 1 if ((dec_pct >= 28.0 and tot_m >= 200000) or (nc >= 3 and na >= 100000)) else 0
    if d_flag:
        dec_flagged_cnt += 1
    dec_by_id[mid] = [dec_pct, nc, na, d_flag]

print(f"   December spike / negative storni flagged: {dec_flagged_cnt}/{len(valid_ids)}", flush=True)


# ============================================================================
# 4. National & Regional Peer Medians (€/ab.) by demographic bracket
# ============================================================================
print("4. Computing national & regional peer medians by population bracket...", flush=True)
nat_buckets = defaultdict(lambda: defaultdict(list))
reg_buckets = defaultdict(lambda: defaultdict(list))

for m in comuni:
    mid = m["id"]
    pop = m["pop"]
    if pop <= 0:
        continue
    fa = m["fa"]
    reg = m["reg"]
    sp = spend_by_id[mid]
    rv = rev_by_id[mid]
    pcc = pcc_by_id.get(mid)
    dc = dec_by_id[mid]
    curr_rev = rv[0] + rv[1] + rv[2] + rv[3]
    auton = (100.0 * (rv[0] + rv[2] + rv[3]) / curr_rev) if curr_rev > 0 else 0.0

    vals = {
        "u1Pc": m["u1"] / pop,
        "persPc": sp[0] / pop,
        "rifPc": sp[1] / pop,
        "uteManPc": sp[2] / pop,
        "contLegPc": sp[3] / pop,
        "nacPc": sp[4] / pop,
        "servAltroPc": sp[5] / pop,
        "trasfPc": sp[6] / pop,
        "debPc": sp[7] / pop,
        "invPc": sp[8] / pop,
        "tribPc": rv[0] / pop,
        "pereqPc": rv[1] / pop,
        "tariffePc": rv[2] / pop,
        "multePc": rv[3] / pop,
        "capTrasfPc": rv[4] / pop,
        "capAltroPc": rv[5] / pop,
        "mutuiPc": rv[6] / pop,
        "autonPct": auton,
        "decPct": dc[0],
        "nacPct": m["nacPct"],
    }
    if pcc and pcc[0] is not None:
        vals["tmp25"] = pcc[0]
    if pcc and pcc[3] is not None:
        vals["pccDebPc"] = pcc[3] / pop

    for k, v in vals.items():
        nat_buckets[fa][k].append(v)
        reg_buckets[f"{reg}|{fa}"][k].append(v)

peer_nat = {}
for fa, d in nat_buckets.items():
    peer_nat[fa] = {k: round(statistics.median(v), 2) for k, v in d.items() if v}

peer_reg = {}
for key, d in reg_buckets.items():
    # Only keep regional peer median if at least 5 comuni in that reg+bracket
    if len(d["u1Pc"]) >= 5:
        peer_reg[key] = {k: round(statistics.median(v), 2) for k, v in d.items() if v}


# ============================================================================
# 5. Sudden-Shock / YoY Jump Detector (2024-2025 vs 2017-2023 baseline)
# ============================================================================
print("5. Detecting sudden shocks (2024-2025 vs 2017-2023 baseline)...", flush=True)
# History row schema: [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask, missCnt]
# Indices 0..6 = 2017..2023; 7 = 2024; 8 = 2025
shocks_by_id = {}
shock_counts = defaultdict(int)

for m in comuni:
    mid = m["id"]
    h = hist_by_id.get(mid)
    if not h or len(h) < 9:
        continue
    base = [r for r in h[:7] if r is not None]
    r24 = h[7]
    r25 = h[8]
    if len(base) < 4 or r25 is None:
        continue

    tags = 0  # bitmask: 1=newL1, 2=contJump, 4=nacJump, 8=patJump, 16=pccJump
    reasons = []
    score = 0

    # A. New art. 222 anticipation (clean in 2017-2023, sudden L1 >= 50k in 2024-2025)
    base_l1_yrs = sum(1 for r in base if r[5] > 0)
    l1_25 = r25[5]
    l1_24 = r24[5] if r24 else 0
    if base_l1_yrs == 0 and (l1_25 >= 50000 or l1_24 >= 50000):
        tags |= 1
        score += 3
        shock_counts["newL1"] += 1
        amt = max(l1_25, l1_24)
        reasons.append(f"Nuova anticipazione art. 222 dopo 7 anni puliti (€ {amt:,.0f})".replace(",", "."))

    # B. Contenziosi explosion in 2025 (>= €50k AND >= 2% U1 AND >= 4x baseline median)
    base_cont = statistics.median([r[10] for r in base])
    cont_25 = r25[10]
    u1_25 = max(r25[3], 1)
    if cont_25 >= 50000 and (cont_25 / u1_25) >= 0.02 and cont_25 >= max(base_cont * 4.0, 50000):
        tags |= 2
        score += 2
        shock_counts["contJump"] += 1
        ratio = cont_25 / max(base_cont, 1000)
        reasons.append(f"Contenziosi esplosi nel 2025: € {cont_25:,.0f} (vs mediana € {base_cont:,.0f}, {ratio:.1f}×)".replace(",", "."))

    # C. Opacità n.a.c. sudden jump (+15 percentage points vs 2017-2023 median, now >= 20%)
    base_nac = statistics.median([r[9] for r in base])
    nac_25 = r25[9]
    if nac_25 >= 20.0 and (nac_25 - base_nac) >= 15.0:
        tags |= 4
        score += 2
        shock_counts["nacJump"] += 1
        reasons.append(f"Impennata opacità n.a.c.: {nac_25:.1f}% nel 2025 (era {base_nac:.1f}%, +{nac_25 - base_nac:.1f} pp)")

    # D. Patrocinio legale explosion (>= €50k AND >= €10/ab AND >= 3.5x baseline median)
    base_pat = statistics.median([r[11] for r in base])
    pat_25 = r25[11]
    if pat_25 >= 50000 and (pat_25 / max(m["pop"], 1)) >= 10.0 and pat_25 >= max(base_pat * 3.5, 50000):
        tags |= 8
        score += 1
        shock_counts["patJump"] += 1
        reasons.append(f"Avvocati esterni impennati: € {pat_25:,.0f} (vs mediana € {base_pat:,.0f})".replace(",", "."))

    # E. PCC sudden deterioration 2024 -> 2025
    pcc = pcc_by_id.get(mid)
    if pcc:
        tmr25, tmr24, deb25, deb24 = pcc[1], pcc[5], pcc[3], pcc[6]
        tmr_jump = (tmr25 is not None and tmr24 is not None and tmr25 >= 15.0 and (tmr25 - tmr24) >= 15.0)
        deb_jump = (deb25 is not None and deb24 is not None and deb25 >= 200000 and deb25 >= max(deb24 * 2.5, 200000))
        if tmr_jump or deb_jump:
            tags |= 16
            score += 2
            shock_counts["pccJump"] += 1
            if tmr_jump:
                reasons.append(f"Ritardo pagamenti fornitori peggiorato: +{tmr25:.0f} gg (era {tmr24:+.0f} gg nel 2024)")
            else:
                reasons.append(f"Debito commerciale scaduto esploso: € {deb25:,.0f} (era € {deb24:,.0f} nel 2024)".replace(",", "."))

    if tags > 0:
        shocks_by_id[mid] = [score, tags, " · ".join(reasons)]

print(f"   Total sudden-shock comuni: {len(shocks_by_id)} -> {dict(shock_counts)}", flush=True)


# ============================================================================
# 6. Write compact app/extras.js
# ============================================================================
extras_obj = {
    "meta": {
        "pccSource": "MEF-RGS Piattaforma Crediti Commerciali (PCC) - Tempi 2019–2026 S1 (8 anni) & Debito scaduto 2024–2026 S1",
        "pccStats": pcc_stats,
        "shockCounts": dict(shock_counts),
        "shockTotal": len(shocks_by_id),
        "spendLabels": [
            "Personale",
            "Rifiuti e smaltimento",
            "Utenze e manutenzioni",
            "Contenziosi e legali",
            "Spese generiche n.a.c.",
            "Altri beni e servizi",
            "Trasferimenti, sociale e imposte",
            "Debito (interessi + mutui)",
            "Investimenti e opere pubbliche",
        ],
        "revLabels": [
            "Tributi propri (IMU, TARI, IRPEF)",
            "Trasferimenti correnti & perequativi",
            "Tariffe servizi, affitti e proventi",
            "Multe e sanzioni",
            "Contributi per opere (PNRR/UE/Stato)",
            "Permessi costruire, vendite & altro",
            "Accensione nuovi mutui e prestiti",
        ],
        "decFlagged": dec_flagged_cnt,
    },
    "pcc": pcc_by_id,
    "spend": spend_by_id,
    "rev": rev_by_id,
    "monthly": monthly_by_id,
    "dec": dec_by_id,
    "peerNat": peer_nat,
    "peerReg": peer_reg,
    "shocks": shocks_by_id,
    "ipa": ipa_map,
}

out_path = os.path.join(APP_DIR, "extras.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("window.ITALY_EXTRAS = ")
    json.dump(extras_obj, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

sz = os.path.getsize(out_path)
print(f"DONE in {time.time() - t0:.1f}s -> {out_path} ({sz / 1e6:.2f} MB)", flush=True)

# Print top 10 worst PCC late payers & top 10 overdue commercial debt
print("\n=== TOP 10 RITARDI PAGAMENTO FORNITORI (PCC 2025, TMR gg, pop >= 5000) ===")
top_tmr = sorted(
    [(muni_by_id[mid], v) for mid, v in pcc_by_id.items() if v[1] is not None and muni_by_id[mid]["pop"] >= 5000],
    key=lambda x: x[1][1],
    reverse=True,
)[:10]
for m, v in top_tmr:
    print(f"  {m['ente']} ({m['sigla']}, {m['pop']:,} ab): TMP {v[0]}gg, TMR +{v[1]}gg, Pag {v[2]}%, Debito scaduto EUR {v[3] or 0:,}")

print("\n=== TOP 10 DEBITO COMMERCIALE SCADUTO AL 31/12/2025 ===")
top_deb = sorted(
    [(muni_by_id[mid], v) for mid, v in pcc_by_id.items() if v[3] is not None],
    key=lambda x: x[1][3],
    reverse=True,
)[:10]
for m, v in top_deb:
    print(f"  {m['ente']} ({m['sigla']}, {m['pop']:,} ab): Debito EUR {v[3]:,} (TMR {v[1]}gg, note={v[7]})")
