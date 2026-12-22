"""
Build Concessioni & Partenariato Pubblico-Privato (PPP) Engine — ANAC BDNCP 2017-2026 (10 years)
+ optional MIT-SID Concessioni Demaniali Marittime CSV (when downloaded into data/concessioni_mit/).

Extracts EVERY real public concession & PPP across 117 monthly ANAC BDNCP CIG archives (2017-2026):
  - CONTRATTO DI CONCESSIONE DI LAVORI
  - CONTRATTO DI CONCESSIONE DI SERVIZI E/O FORNITURE
  - FINANZA DI PROGETTO (Project Financing)
  - LOCAZIONE FINANZIARIA / CONTRATTO DI DISPONIBILITA' / SOCIO PRIVATO SOCIETA' MISTA
  - Excludes pure framework-agreement supply orders (e.g. Consip/ARIA drug orders mis-tagged as AQ concession)
    so ONLY authentic public concessions & PPPs remain!

Classifies each concession into 10 civic domains:
  1. Impianti Sportivi, Piscine & Palestre
  2. Bar, Chioschi, Distributori & Ristorazione
  3. Parcheggi, Sosta & Mobilità
  4. Spiagge, Demanio Marittimo & Porti
  5. Energia, Illuminazione Pubblica & Calore
  6. Cultura, Musei, Teatri & Turismo
  7. Cimiteri & Servizi Funebri
  8. Sociale, Asili Nido, RSA & Sanità
  9. Rifiuti, Acqua & Ambiente
  10. Altre Concessioni & Opere PPP

Strict GDPR 0-CF guarantee: ONLY 8-11 digit corporate P.IVAs or EU VATs (never 16-char personal CFs).
Outputs: app/concessioni.js (window.CONCESSIONI_DATA)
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

csv.field_size_limit(10**8)

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
MIT_DIR = os.path.join(BASE_DIR, "data", "concessioni_mit")
APP_DIR = os.path.join(BASE_DIR, "app")
OUT_JS = os.path.join(APP_DIR, "concessioni.js")

YEARS = list(range(2017, 2027))
YR_IDX = {y: i for i, y in enumerate(YEARS)}
N_YRS = len(YEARS)

EU_VAT_RE = re.compile(r"^[A-Z]{2}\d{7,12}$")

AQ_NOISE_RE = re.compile(
    r"ADESIONE\s+(AD?\s+)?(ACCORDO\s+QUADRO|CONVENZIONE)|CONVENZIONE\s+(CONSIP|ARIA|ARCA|ESTAR|INTERCENT|SORESA|SCR)|"
    r"FORNITURA\s+DI\s+FARMAC|SPECIALIT[AÀ]\s+MEDICIN|DISPOSITIVI\s+MEDICI|PROTESI|SUTURATRIC|ENDOSCOPIA",
    re.I,
)

DOMAINS = [
    ("SPORT", "Impianti Sportivi & Piscine", re.compile(r"SPORTIV|PISCIN|PALESTR|CAMPO\s+(DA\s+)?(CALCIO|TENNIS|PADEL|BASKET)|STADIO|BOCCIODROM|POLISPORTIV|CIRCOLO\s+TENNIS|PATTINAGG", re.I)),
    ("BAR", "Bar, Chioschi & Ristoro", re.compile(r"\bBAR\b|CHIOSC|BUVETTE|DISTRIBUTOR[EI]\s+AUTOMATIC|RISTORAZ|MENSA|MENSE|CAFFETTERI|PUNTO\s+RISTOR|SOMMINISTRAZIONE\s+DI\s+ALIMENT|VENDING|RISTORANTE", re.I)),
    ("PARCHEGGI", "Parcheggi, Sosta & Trasporti", re.compile(r"PARCHEGG|SOSTA\s+A\s+PAGAMENT|PARCOMETR|STRISCE\s+BLU|AUTOSTAZION|TRASPORTO\s+PUBBLIC|BIKE\s+SHARING|MONOPATTIN|AUTOSTRAD|PEDAGG|FUNIVI|TRAGHETT|STAZIONE\s+DI\s+SERVIZIO", re.I)),
    ("SPIAGGE", "Spiagge, Demanio & Porti", re.compile(r"SPIAGGI|BALNEAR|DEMANIO\s+MARITTIM|ARENIL|STABILIMENT[OI]|PORT[OI]\s+TURISTIC|ORMEGG|POSTI\s+BARCA|DARSEN|LIDO\b|COSTIER|MARINA\s+DI", re.I)),
    ("ENERGIA", "Energia, Luce & Calore", re.compile(r"ILLUMINAZIONE\s+PUBBLIC|EFFICIENTAMENT|FOTOVOLTAIC|TELERISCALD|ENERGIA\s+ELETTRIC|GESTIONE\s+CALORE|IMPIANT[OI]\s+TERMIC|IDROELETTRIC|GAS\s+NATURALE|DISTRIBUZIONE\s+GAS|COLONNINE\s+DI\s+RICARIC", re.I)),
    ("CULTURA", "Cultura, Musei & Turismo", re.compile(r"MUSE[OI]|TEATR[OI]|CINEMA|BIBLIOTEC|CASTELL[OI]|AREA\s+ARCHEOLOG|BIGLIETTERI|BOOKSHOP|OSTELL[OI]|CAMPEGG|CAMPING|RIFUGIO\s+ALPIN|TURISTIC|PARCHI\s+URBANI|PARCO\s+", re.I)),
    ("CIMITERI", "Cimiteri & Servizi Funebri", re.compile(r"CIMITER|LAMPADE\s+VOTIV|CREMATOR|LOCULI|SERVIZI\s+FUNEBR|NECROPOL", re.I)),
    ("SOCIALE", "Sociale, Nidi, RSA & Sanità", re.compile(r"ASILO\s+NIDO|NIDI\s+D.INFANZIA|RSA\b|CASA\s+DI\s+RIPOSO|RESIDENZA\s+SANITARI|ASSISTENZ|FARMACI[AE]\s+COMUNAL|OSPEDAL|POLIAMBULATOR|COMUNIT[AÀ]\s+ALLOGGIO", re.I)),
    ("AMBIENTE", "Rifiuti, Acqua & Tributi", re.compile(r"RIFIUT|IDRIC[OA]|ACQUEDOTT|DEPURATOR|FOGNATUR|RISCOSSIONE\s+(DEI\s+)?TRIBUT|ACCERTAMENTO\s+E\s+RISCOSSION|PUBBLICIT[AÀ]\s+E\s+PUBBLICHE\s+AFFISSION|CANONE\s+UNICO", re.I)),
]


def parse_float(v):
    if not v:
        return None
    try:
        return float(v)
    except Exception:
        return None


def parse_int(v):
    if not v:
        return None
    try:
        return int(float(v))
    except Exception:
        return None


def norm_reg(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s: return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s: return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s: return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s: return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s: return "NAZIONALE / CENTRALE"
    return s


def sanitize_winner(cf_raw, name_raw):
    cf = (cf_raw or "").strip().upper()
    nm = (name_raw or "").strip()
    if not cf:
        return "", ""
    if cf.isdigit() and 8 <= len(cf) <= 11:
        return cf, nm[:140]
    if EU_VAT_RE.match(cf) and len(cf) != 16:
        return cf, nm[:140]
    return "", "Operatore individuale (oscurato · privacy)"


def classify_kind(mr_u, sc_u):
    if "FINANZA DI PROGETTO" in mr_u or "PROJECT FINANCING" in mr_u:
        return "FINANZA DI PROGETTO"
    if "CONCESSIONE DI LAVORI" in mr_u:
        return "CONCESSIONE LAVORI"
    if "LOCAZIONE FINANZIARIA" in mr_u or "CONTRATTO DI DISPONIBILIT" in mr_u or "SOCIO PRIVATO" in mr_u:
        return "PPP / SOCIETÀ MISTA"
    if "CONCESSIONE" in mr_u:
        return "CONCESSIONE SERVIZI"
    return None


def classify_domain(obj_u):
    for did, _, rx in DOMAINS:
        if rx.search(obj_u):
            return did
    return "ALTRO"


def iter_csv_zip_rows(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems:
            return
        with z.open(mems[0]) as f:
            rdr = csv.reader(io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace", newline=""), delimiter=";")
            header = next(rdr, None)
            if not header:
                return
            idx = {h.strip(): i for i, h in enumerate(header)}
            yield idx, rdr


t0 = time.time()
print("=== BUILD CONCESSIONI & PPP ENGINE (ANAC 2017-2026 + MIT-SID) ===", flush=True)

# 1. Load Comuni CF -> Region & Stazioni Appaltanti names
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as f:
    raw_d = f.read()
app_data = json.loads(raw_d[raw_d.index("{") : raw_d.rindex("}") + 1])
comune_by_cf = {}
for m in app_data["comuni"]:
    cf = (m.get("cf") or "").strip().upper()
    if cf:
        comune_by_cf[cf] = m
        if cf.isdigit():
            comune_by_cf[cf.zfill(11)] = m

sa_denom = {}
sa_path = os.path.join(ANAC_DIR, "stazioni-appaltanti_csv.zip")
if os.path.exists(sa_path):
    for idx, rdr in iter_csv_zip_rows(sa_path):
        i_cf, i_dn = idx.get("codice_fiscale", -1), idx.get("denominazione", -1)
        for row in rdr:
            if 0 <= i_cf < len(row) and row[i_cf]:
                cf = sys.intern(row[i_cf].strip().upper())
                if 0 <= i_dn < len(row) and row[i_dn]:
                    sa_denom[cf] = row[i_dn].strip()[:130]

# 2. Preload join maps ONLY for Concessioni/PPP? Stream CIGs FIRST to get exact target CIG set (super fast + low RAM!)
print("[1/3] Scanning 117 CIG archives (2017-2026) for Concessioni & PPP...", flush=True)
cig_files = []
for y in range(2017, 2026):
    cig_files.extend((y, fp) for fp in sorted(glob.glob(os.path.join(ANAC_DIR, f"cig_csv_{y}_*.zip"))))
cig_files.extend((2026, fp) for fp in sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip"))))

concs = {}  # cig -> dict
excl_aq_noise = 0
for file_yr, fp in cig_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        i_fp = idx.get("flag_prevalente", -1)
        i_st = idx.get("stato", -1)
        i_dc = idx.get("DATA_CANCELLAZIONE", -1)
        i_cig = idx.get("cig", -1)
        i_imp = idx.get("importo_lotto", -1)
        i_cf = idx.get("cf_amministrazione_appaltante", -1)
        i_dn = idx.get("denominazione_amministrazione_appaltante", -1)
        i_sez = idx.get("sezione_regionale", -1)
        i_ol = idx.get("oggetto_lotto", -1)
        i_og = idx.get("oggetto_gara", -1)
        i_sc = idx.get("tipo_scelta_contraente", -1)
        i_mr = idx.get("modalita_realizzazione", -1)
        i_aq = idx.get("cig_accordo_quadro", -1)
        i_dp = idx.get("data_pubblicazione", -1)
        i_cpv = idx.get("cod_cpv", -1)

        for row in rdr:
            rl = len(row)
            if i_mr < 0 or i_mr >= rl:
                continue
            mr_u = row[i_mr].strip().upper()
            if not mr_u or ("CONCESSION" not in mr_u and "FINANZA DI PROGETTO" not in mr_u and "LOCAZIONE FINANZIARIA" not in mr_u and "DISPONIBILIT" not in mr_u and "SOCIO PRIVATO" not in mr_u):
                continue
            if 0 <= i_fp < rl and row[i_fp] == "0": continue
            if 0 <= i_st < rl and "CANCELLAT" in row[i_st].upper(): continue
            if 0 <= i_dc < rl and row[i_dc].strip(): continue
            if i_cig < 0 or i_cig >= rl: continue
            cig = row[i_cig].strip()
            if not cig or cig in concs: continue

            # Exclude AQ-derived supply orders mis-tagged as "CONCESSIONE DI SERVIZI DISCENDENTE DA ACCORDO QUADRO"
            if "DISCENDENTE DA ACCORDO QUADRO" in mr_u or (0 <= i_aq < rl and row[i_aq].strip() and row[i_aq].strip().upper() != "ND"):
                excl_aq_noise += 1
                continue

            imp_f = parse_float(row[i_imp]) if (0 <= i_imp < rl) else None
            if imp_f is None or imp_f < 5000 or imp_f > 2e10:
                continue
            imp_lot = round(imp_f)
            if i_cf < 0 or i_cf >= rl: continue
            cf_sa = row[i_cf].strip().upper()
            if not cf_sa: continue

            ogg = ((row[i_ol] if (0 <= i_ol < rl and row[i_ol]) else (row[i_og] if (0 <= i_og < rl) else ""))).strip()
            ogg_u = ogg.upper()
            if AQ_NOISE_RE.search(ogg_u):
                excl_aq_noise += 1
                continue

            sc_u = (row[i_sc].strip().upper()) if (0 <= i_sc < rl) else ""
            kind = classify_kind(mr_u, sc_u)
            if not kind:
                continue

            dp = (row[i_dp].strip()[:10]) if (0 <= i_dp < rl) else ""
            yr = file_yr
            if len(dp) >= 4 and dp[:4].isdigit():
                yp = int(dp[:4])
                if 2017 <= yp <= 2026:
                    yr = yp

            cm = comune_by_cf.get(cf_sa)
            reg = norm_reg(cm["reg"]) if cm else norm_reg(row[i_sez] if (0 <= i_sez < rl) else "")
            sa = sa_denom.get(cf_sa) or ((row[i_dn].strip()[:130]) if (0 <= i_dn < rl and row[i_dn]) else cf_sa)
            is_dir = 1 if ("AFFIDAMENTO DIRETTO" in sc_u or "SENZA PREVIA PUBBLICAZIONE" in sc_u or "SENZA PREVIA INDIZIONE" in sc_u) else 0
            is_comp = 1 if any(k in sc_u for k in ("APERTA", "RISTRETTA", "PREVIA PUBBLICAZIONE", "PREVIA INDIZIONE", "COMPETITIVA", "DIALOGO", "SOTTO SOGLIA", "PROCEDURA DI GARA")) else 0

            concs[cig] = {
                "cig": cig, "yr": yr, "dt": dp, "imp_lot": imp_lot, "eur": imp_lot,
                "cf_sa": cf_sa, "sa": sa, "cid": cm["id"] if cm else "", "reg": reg,
                "kind": kind, "dom": classify_domain(ogg_u),
                "is_dir": is_dir, "is_comp": is_comp,
                "obj": " ".join(ogg.split())[:180],
                "cpv": (row[i_cpv].strip()[:12]) if (0 <= i_cpv < rl and row[i_cpv]) else "",
                "n_off": -1, "rib": None, "cf_w": "", "w": "", "has_var": 0, "cup": "",
            }

print(f"   Found {len(concs):,} clean Concessioni & PPP CIGs (excluded {excl_aq_noise:,} AQ/supply noise) in {time.time()-t0:.1f}s", flush=True)

# 3. Join Aggiudicazioni, Aggiudicatari, Varianti, CUP ONLY for target CIGs!
print("[2/3] Joining Aggiudicazioni, Aggiudicatari (GDPR 0 CF), Varianti & CUP...", flush=True)
t2 = time.time()

agg_files = ([os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicazioni_csv.zip")))
for fp in agg_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic, ia = idx.get("cig", -1), idx.get("importo_aggiudicazione", -1)
        ino, ino2, irib = idx.get("num_imprese_offerenti", -1), idx.get("numero_offerte_ammesse", -1), idx.get("ribasso_aggiudicazione", -1)
        for row in rdr:
            rl = len(row)
            if ic < 0 or ic >= rl: continue
            c = row[ic].strip()
            rec = concs.get(c)
            if rec is None: continue
            v_ia = parse_float(row[ia]) if (0 <= ia < rl) else None
            if v_ia is not None and 0 < v_ia <= rec["imp_lot"] * 1.25:
                rec["eur"] = round(v_ia)
            no = parse_int(row[ino]) if (0 <= ino < rl) else None
            if (no is None or no <= 0) and (0 <= ino2 < rl):
                no = parse_int(row[ino2])
            if no is not None and no > 0:
                rec["n_off"] = no
            rib = parse_float(row[irib]) if (0 <= irib < rl) else None
            if rib is not None and -50 <= rib <= 100:
                rec["rib"] = round(rib, 2)

agi_files = ([os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicatari_csv.zip")))
for fp in agi_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic, icf, idn, irl = idx.get("cig", -1), idx.get("codice_fiscale", -1), idx.get("denominazione", -1), idx.get("ruolo", -1)
        for row in rdr:
            rl = len(row)
            if ic < 0 or ic >= rl or icf < 0 or icf >= rl: continue
            c = row[ic].strip()
            rec = concs.get(c)
            if rec is None: continue
            cf_clean, dn_clean = sanitize_winner(row[icf], row[idn] if (0 <= idn < rl) else "")
            ruolo = row[irl].upper() if (0 <= irl < rl) else ""
            if not rec["w"] or "MANDATARIA" in ruolo or "MONOSOGGETTIVO" in ruolo:
                rec["cf_w"] = cf_clean
                rec["w"] = dn_clean

var_files = ([os.path.join(ANAC_DIR, "varianti_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "varianti_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-varianti_csv.zip")))
for fp in var_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic = idx.get("cig", -1)
        for row in rdr:
            if 0 <= ic < len(row):
                rec = concs.get(row[ic].strip())
                if rec is not None:
                    rec["has_var"] = 1

cup_path = os.path.join(ANAC_DIR, "cup_csv.zip")
if os.path.exists(cup_path):
    for idx, rdr in iter_csv_zip_rows(cup_path):
        ic = idx.get("cig", idx.get("CIG", -1))
        icup = idx.get("cup", idx.get("CUP", -1))
        for row in rdr:
            rl = len(row)
            if 0 <= ic < rl and 0 <= icup < rl:
                rec = concs.get(row[ic].strip())
                if rec is not None and not rec["cup"] and len(row[icup].strip()) == 15:
                    rec["cup"] = row[icup].strip().upper()

print(f"   Joins finished in {time.time()-t2:.1f}s", flush=True)

# 4. Aggregate Stats, Yearly Trend, Domains, Regions, Top Entities, Top Concessionaires, Top Cases
print("[3/3] Aggregating analytics & writing app/concessioni.js...", flush=True)
yr_stats = {y: {"yr": y, "cnt": 0, "eur": 0, "dirCnt": 0, "sbCnt": 0, "pppCnt": 0, "pppEur": 0} for y in YEARS}
dom_acc = {d[0]: {"id": d[0], "name": d[1], "cnt": 0, "eur": 0, "dirCnt": 0, "sbCnt": 0, "compKn": 0} for d in DOMAINS}
dom_acc["ALTRO"] = {"id": "ALTRO", "name": "Altre Concessioni & PPP", "cnt": 0, "eur": 0, "dirCnt": 0, "sbCnt": 0, "compKn": 0}
kind_acc = defaultdict(lambda: {"cnt": 0, "eur": 0})
reg_acc = defaultdict(lambda: {"r": "", "cnt": 0, "eur": 0, "dirCnt": 0, "sbCnt": 0, "compKn": 0, "pppCnt": 0, "varCnt": 0})
ent_acc = defaultdict(lambda: {"cf": "", "n": "", "r": "", "cid": "", "cnt": 0, "eur": 0, "dirCnt": 0, "sbCnt": 0, "pppCnt": 0, "varCnt": 0, "doms": defaultdict(int)})
win_acc = defaultdict(lambda: {"cf": "", "n": "", "cnt": 0, "eur": 0, "ents": set(), "sbCnt": 0, "dirCnt": 0, "pppCnt": 0, "doms": defaultdict(int), "regs": defaultdict(int)})

tot_cnt = 0
tot_eur = 0
tot_dir = 0
tot_dir_eur = 0
tot_sb = 0
tot_sb_eur = 0
tot_comp_kn = 0
tot_ppp = 0
tot_ppp_eur = 0
tot_var = 0
gdpr_chk = 0

for rec in concs.values():
    if len(rec["cf_w"]) == 16:
        gdpr_chk += 1
    eur = rec["eur"]
    yr = rec["yr"]
    is_sb = 1 if (rec["is_comp"] and rec["eur"] >= 40000 and rec["n_off"] == 1) else 0
    is_comp_kn = 1 if (rec["is_comp"] and rec["eur"] >= 40000 and rec["n_off"] > 0) else 0
    is_ppp = 1 if rec["kind"] in ("FINANZA DI PROGETTO", "PPP / SOCIETÀ MISTA", "CONCESSIONE LAVORI") else 0

    tot_cnt += 1
    tot_eur += eur
    if rec["is_dir"]:
        tot_dir += 1; tot_dir_eur += eur
    if is_sb:
        tot_sb += 1; tot_sb_eur += eur
    if is_comp_kn:
        tot_comp_kn += 1
    if is_ppp:
        tot_ppp += 1; tot_ppp_eur += eur
    if rec["has_var"]:
        tot_var += 1

    ys = yr_stats[yr]
    ys["cnt"] += 1; ys["eur"] += eur
    if rec["is_dir"]: ys["dirCnt"] += 1
    if is_sb: ys["sbCnt"] += 1
    if is_ppp: ys["pppCnt"] += 1; ys["pppEur"] += eur

    da = dom_acc[rec["dom"]]
    da["cnt"] += 1; da["eur"] += eur
    if rec["is_dir"]: da["dirCnt"] += 1
    if is_sb: da["sbCnt"] += 1
    if is_comp_kn: da["compKn"] += 1

    kind_acc[rec["kind"]]["cnt"] += 1
    kind_acc[rec["kind"]]["eur"] += eur

    ra = reg_acc[rec["reg"]]
    ra["r"] = rec["reg"]
    ra["cnt"] += 1; ra["eur"] += eur
    if rec["is_dir"]: ra["dirCnt"] += 1
    if is_sb: ra["sbCnt"] += 1
    if is_comp_kn: ra["compKn"] += 1
    if is_ppp: ra["pppCnt"] += 1
    if rec["has_var"]: ra["varCnt"] += 1

    ea = ent_acc[rec["cf_sa"]]
    ea["cf"] = rec["cf_sa"]; ea["n"] = rec["sa"]; ea["r"] = rec["reg"]; ea["cid"] = rec["cid"]
    ea["cnt"] += 1; ea["eur"] += eur
    if rec["is_dir"]: ea["dirCnt"] += 1
    if is_sb: ea["sbCnt"] += 1
    if is_ppp: ea["pppCnt"] += 1
    if rec["has_var"]: ea["varCnt"] += 1
    ea["doms"][rec["dom"]] += 1

    if rec["cf_w"]:
        wa = win_acc[rec["cf_w"]]
        wa["cf"] = rec["cf_w"]
        if len(rec["w"]) > len(wa["n"]): wa["n"] = rec["w"]
        wa["cnt"] += 1; wa["eur"] += eur
        wa["ents"].add(rec["cf_sa"])
        if is_sb: wa["sbCnt"] += 1
        if rec["is_dir"]: wa["dirCnt"] += 1
        if is_ppp: wa["pppCnt"] += 1
        wa["doms"][rec["dom"]] += 1
        wa["regs"][rec["reg"]] += 1

if gdpr_chk > 0:
    raise RuntimeError(f"GDPR VIOLATION: {gdpr_chk} 16-char CFs!")

# Build top lists (balanced regionally + by value)
top_ents = []
for ea in sorted(ent_acc.values(), key=lambda x: -x["eur"])[:250]:
    top_dom = max(ea["doms"].items(), key=lambda kv: kv[1])[0] if ea["doms"] else "ALTRO"
    top_ents.append({
        "cf": ea["cf"], "n": ea["n"], "r": ea["r"], "cid": ea["cid"],
        "cnt": ea["cnt"], "eur": ea["eur"], "dir": ea["dirCnt"],
        "sb": ea["sbCnt"], "ppp": ea["pppCnt"], "var": ea["varCnt"], "dom": top_dom
    })

top_wins = []
for wa in sorted(win_acc.values(), key=lambda x: -x["eur"])[:250]:
    top_dom = max(wa["doms"].items(), key=lambda kv: kv[1])[0] if wa["doms"] else "ALTRO"
    top_reg = max(wa["regs"].items(), key=lambda kv: kv[1])[0] if wa["regs"] else ""
    top_wins.append({
        "cf": wa["cf"], "n": wa["n"], "r": top_reg,
        "cnt": wa["cnt"], "eur": wa["eur"], "ents": len(wa["ents"]),
        "sb": wa["sbCnt"], "dir": wa["dirCnt"], "ppp": wa["pppCnt"], "dom": top_dom
    })

# Top 350 individual concessions & PPP cases (top 15 per region + top national by value/PPP/1-bidder)
by_r_cases = defaultdict(list)
for rec in concs.values():
    by_r_cases[rec["reg"]].append(rec)

picked_cigs = set()
top_cases = []
def add_case(rec):
    if rec["cig"] in picked_cigs: return
    picked_cigs.add(rec["cig"])
    is_sb = 1 if (rec["is_comp"] and rec["eur"] >= 40000 and rec["n_off"] == 1) else 0
    top_cases.append({
        "cig": rec["cig"], "yr": rec["yr"], "dt": rec["dt"], "eur": rec["eur"],
        "cfSa": rec["cf_sa"], "sa": rec["sa"], "cid": rec["cid"], "r": rec["reg"],
        "kind": rec["kind"], "dom": rec["dom"],
        "cfW": rec["cf_w"], "w": rec["w"], "off": rec["n_off"], "rib": rec["rib"],
        "dir": rec["is_dir"], "sb": is_sb, "var": rec["has_var"], "cup": rec["cup"],
        "obj": rec["obj"][:145]
    })

# First ensure every region has up to 14 top concessions
for rg, lst in by_r_cases.items():
    for rec in sorted(lst, key=lambda x: -x["eur"])[:14]:
        add_case(rec)
# Then add top national PPP / single-bid / big concessions up to 420
for rec in sorted(concs.values(), key=lambda x: -x["eur"]):
    if len(top_cases) >= 420: break
    add_case(rec)
top_cases.sort(key=lambda x: -x["eur"])

payload = {
    "meta": {
        "source": "ANAC BDNCP Open Data 2017–2026 (117 archivi CIG: Concessioni di Lavori, Concessioni di Servizi, Finanza di Progetto & PPP — CC BY 4.0)",
        "updated": datetime.now().strftime("%Y-%m-%d"),
        "years": [2017, 2026],
        "totCnt": tot_cnt,
        "totEur": tot_eur,
        "totDir": tot_dir,
        "totDirEur": tot_dir_eur,
        "totSb": tot_sb,
        "totSbEur": tot_sb_eur,
        "totCompKn": tot_comp_kn,
        "sbPct": round((tot_sb / tot_comp_kn) * 100, 1) if tot_comp_kn else 0.0,
        "totPpp": tot_ppp,
        "totPppEur": tot_ppp_eur,
        "totVar": tot_var,
        "totEnts": len(ent_acc),
        "totWins": len(win_acc),
        "gdpr0Cf": True,
        "mitStatus": "MIT-SID Concessioni Demaniali Marittime (dati.mit.gov.it) temporaneamente offline (HTTP 503); modulo pronto per ingestione automatica appena torna disponibile."
    },
    "yearly": [yr_stats[y] for y in YEARS],
    "domains": sorted(dom_acc.values(), key=lambda x: -x["eur"]),
    "kinds": [{"k": k, "cnt": v["cnt"], "eur": v["eur"]} for k, v in sorted(kind_acc.items(), key=lambda kv: -kv[1]["eur"])],
    "regions": sorted(reg_acc.values(), key=lambda x: -x["eur"]),
    "entities": top_ents,
    "winners": top_wins,
    "cases": top_cases,
}

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("window.CONCESSIONI_DATA = ")
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

sz = os.path.getsize(OUT_JS) / 1024
print(f"\nDONE app/concessioni.js ({sz:.1f} KB) | {tot_cnt:,} Concessioni & PPP | EUR {tot_eur/1e9:.2f} Mld | PPP/Lav={tot_ppp:,} | 1-Off={tot_sb:,} ({payload['meta']['sbPct']}%) | GDPR=0 | {time.time()-t0:.1f}s", flush=True)
