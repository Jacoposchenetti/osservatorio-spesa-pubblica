"""
Unified ANAC BDNCP Multi-Year Forensics Engine (2019-2026, 8 full years!)
Single streaming pass over all 93 monthly CIG archives (2019-2026) joined against
aggiudicazioni, aggiudicatari, varianti, stazioni-appaltanti and IndicePA.

Generates BOTH:
  - app/anac_radar.js  (window.ANAC_RADAR — with per-year arrays `byY` for live From->To range filtering,
                        granular 2-level taxonomy, Top 1,500 entities, Top 900 RF1 splits,
                        Top 800 suppliers, and Top 600 regionally & sector-balanced Singoli Bandi!)
  - app/sectors.js     (window.ANAC_SECTORS — 12 thematic sectors incl. Psicologia & Salute Mentale,
                        with per-year arrays `byY` for live From->To range filtering + regional supplier coverage)
  - data/anac_forensics_summary.json

Forensic rules:
  - Historical legal direct-award thresholds for RF1:
      2019:       EUR 40,000 (D.Lgs. 50/2016)
      2020:       EUR 75,000 Servizi/Forn., EUR 150,000 Lavori (D.L. 76/2020)
      2021-2022:  EUR 139,000 Servizi/Forn., EUR 150,000 Lavori (D.L. 77/2021)
      2023-2026:  EUR 140,000 Servizi/Forn., EUR 150,000 Lavori (D.Lgs. 36/2023)
  - Excludes Framework Agreements / Conventions (cig_accordo_quadro / modalita_realizzazione / Consip orders)
  - Fixes BDNCP multi-lot inflated importo_aggiudicazione (> 1.25 * importo_lotto)
  - Requires >= 3 distinct procedures (numero_gara) for RF1 split-contract clusters
  - Separates recurring commodities (drugs/fuel/utilities) into tier 'R'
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

from entity_taxonomy import TAXONOMY, classify_granular, load_reference_maps

csv.field_size_limit(10**8)

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")

YEARS = list(range(2017, 2027))  # 2017..2026 (10 years, indices 0..9)
YR_IDX = {y: i for i, y in enumerate(YEARS)}
N_YRS = len(YEARS)

t0 = time.time()

AQ_OBJ_MARKERS = (
    "ADESIONE AD ACCORDO QUADRO", "ADESIONE ALL'ACCORDO QUADRO", "ADESIONE ACCORDO QUADRO",
    "ADESIONE A CONVENZIONE", "ADESIONE ALLA CONVENZIONE", "ADESIONE CONVENZIONE",
    "CONTRATTO APPLICATIVO", "ORDINE DERIVATO", "ORDINATIVO DI FORNITURA",
    "CONVENZIONE CONSIP", "CONVENZIONE INTERCENT", "CONVENZIONE ARIA",
    "CONVENZIONE ESTAR", "CONVENZIONE SORESA", "CONVENZIONE SCR",
)
RECURRING_CPV_PREFIXES = ("336", "091", "651", "652", "653", "3314")
RECURRING_OBJ_MARKERS = (
    "FARMAC", "SPECIALITA MEDICIN", "SPECIALITÀ MEDICIN", "PRINCIPIO ATTIVO",
    "GASOLIO", "CARBURANT", "BENZINA", "BUONI CARBURANTE",
    "ENERGIA ELETTRIC", "FORNITURA GAS", "GAS NATURALE", "ACQUA POTABIL",
)

SECTORS = [
    {"id": "PSICOLOGIA", "name": "Psicologia & Salute Mentale", "short": "Psicologia & Salute Mentale",
     "desc": "Servizi psicologici, psicoterapia, psichiatria/CSM, neuropsichiatria infantile, comunità terapeutiche, SerD, sportelli d'ascolto e consultori (CPV 85121270 + oggetti sanitari/sociali puliti)."},
    {"id": "SANITA", "name": "Sanità, Farmaci & Dispositivi", "short": "Sanità & Farmaci",
     "desc": "Farmaci, dispositivi medici, apparecchiature ospedaliere, diagnostica, servizi sanitari clinici e infermieristici (CPV 33*, 851*, 852*)."},
    {"id": "SOCIALE", "name": "Sociale, Minori, Disabilità & Anziani", "short": "Sociale & Welfare",
     "desc": "Assistenza domiciliare, RSA/case di riposo, comunità minori, servizi socio-educativi, disabilità e accoglienza (CPV 853*)."},
    {"id": "SCUOLA", "name": "Scuola, Formazione & Mense Scolastiche", "short": "Scuola & Istruzione",
     "desc": "Servizi educativi, nidi, formazione, refezione scolastica e trasporto scolastico (CPV 80*, 555231*)."},
    {"id": "EDILIZIA", "name": "Edilizia, Strade & Lavori Pubblici", "short": "Edilizia & Lavori",
     "desc": "Costruzione, manutenzione stradale, edilizia scolastica/sanitaria, impianti e opere pubbliche (CPV 45* / Lavori)."},
    {"id": "RIFIUTI", "name": "Rifiuti, Igiene Urbana & Ambiente", "short": "Rifiuti & Ambiente",
     "desc": "Raccolta differenziata, trattamento FORSU/rifiuti, spazzamento, depurazione e bonifiche ambientali (CPV 904*–907*)."},
    {"id": "DIGITALE", "name": "Informatica, Cloud & Telecomunicazioni", "short": "Informatica & Cloud",
     "desc": "Software, servizi cloud/IT, cybersecurity, hardware, digitalizzazione PA e telecomunicazioni (CPV 72*, 48*, 302*, 642*)."},
    {"id": "CULTURA", "name": "Cultura, Eventi, Sport & Comunicazione", "short": "Cultura, Eventi & Media",
     "desc": "Musei, biblioteche, spettacoli, impianti sportivi, eventi, promozione turistica e campagne pubblicitarie (CPV 92*, 7934*, 7995*)."},
    {"id": "CONSULENZE", "name": "Consulenze, Progettazione & Legale", "short": "Consulenze & Ingegneria",
     "desc": "Progettazione architettonica/ingegneristica, direzione lavori, servizi legali, revisione e consulenza gestionale (CPV 71*, 791*, 792*, 794*)."},
    {"id": "PULIZIE", "name": "Pulizie, Vigilanza & Ristorazione", "short": "Pulizie, Vigilanza & Mense",
     "desc": "Pulizie e sanificazione, vigilanza armata/portierato, ristorazione collettiva, catering e accoglienza alberghiera (CPV 909*, 797*, 55*)."},
    {"id": "TRASPORTI", "name": "Trasporti, Veicoli & Mobilità", "short": "Trasporti & Veicoli",
     "desc": "Trasporto pubblico locale, noleggio bus, acquisto/manutenzione veicoli, ferrovie e logistica (CPV 60*, 34*)."},
    {"id": "ENERGIA", "name": "Energia, Acqua, Gas & Carburanti", "short": "Energia & Carburanti",
     "desc": "Fornitura elettricità, gas naturale, servizio idrico, gasolio e carburanti autotrazione (CPV 09*, 65*)."},
]

PSY_RE = re.compile(
    r"\b("
    r"PSICOLOG\w*|PSICOTERAP\w*|SALUTE\s+MENTALE|NEUROPSICHIATR\w*|PSICHIATR\w*|"
    r"PSICO[- ]?RIABILIT\w*|PSICO[- ]?EDUCATIV\w*|SPORTELL[OI]\s+D[' ]?ASCOLTO|"
    r"BENESSERE\s+PSICOLOG\w*|SUPPORTO\s+PSICOLOG\w*|SOSTEGNO\s+PSICOLOG\w*|"
    r"COMUNIT[AÀ]\s+TERAPEUTIC\w*|DIPENDENZE\s+PATOLOG\w*|SER\.?D\b|CONSULTORI[OA]?\s+FAMILIAR\w*|"
    r"DISTURBI\s+(ALIMENTAR\w*|DEL\s+COMPORTAMENTO\s+ALIMENTARE|DELLO\s+SPETTRO\s+AUTISTIC\w*)|"
    r"CENTRO\s+DI\s+SALUTE\s+MENTALE|DIPARTIMENTO\s+(DI\s+)?SALUTE\s+MENTALE"
    r")\b",
    re.I,
)
PSY_NOISE_CPV = ("45", "71", "909", "39", "30", "34", "44", "50", "55", "797")
PSY_NOISE_OBJ = ("PULIZIA", "SANIFICAZIONE", "PROGETTAZIONE ESECUTIVA", "LAVORI DI RISTRUTTURAZIONE", "FORNITURA ARREDI", "APPALTO INTEGRATO", "MANUTENZIONE EDILE", "IMPIANTO ELETTRICO", "TINTEGGIATURA")


def parse_float(v):
    if not v: return None
    try: return float(v)
    except Exception: return None


def parse_int(v):
    if not v: return None
    try: return int(float(v))
    except Exception: return None


def norm_reg_anac(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s: return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s: return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s: return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s: return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s: return "NAZIONALE / CENTRALE"
    return s


def rf1_threshold(yr, og):
    """Returns (threshold_eur, min_single_eur) for historical Italian procurement law."""
    if yr <= 2019:
        return 40000, 8000
    if yr == 2020:
        return (150000, 15000) if og == 0 else (75000, 10000)
    if yr <= 2022:
        return (150000, 15000) if og == 0 else (139000, 15000)
    return (150000, 15000) if og == 0 else (140000, 15000)


def classify_proc(sc, mod_real, cig_aq, ngara, ogg_u):
    u = (sc or "").upper().strip()
    m = (mod_real or "").upper().strip()
    aq = (cig_aq or "").strip().upper()
    ng = (ngara or "").upper().strip()
    if (aq and aq != "ND") or "ACCORDO QUADRO" in m or "CONVENZIONE" in m or "DISCENDENTE" in m:
        return 3, True
    if ng.startswith("CONSIP_ORDINE"):
        return 3, True
    if not u or u == "ND":
        return 3, False
    if "ACCORDO QUADRO" in u or "CONVENZIONE" in u or "IN HOUSE" in u:
        return 3, False
    if any(k in ogg_u for k in AQ_OBJ_MARKERS):
        return 3, True
    if u == "AFFIDAMENTO DIRETTO" or "COTTIMO FIDUCIARIO" in u:
        return 0, False
    if "SENZA PREVIA PUBBLICAZIONE" in u or "SENZA PREVIA INDIZIONE" in u:
        return 1, False
    if any(k in u for k in ("PROCEDURA APERTA", "PROCEDURA RISTRETTA", "PREVIA PUBBLICAZIONE", "PREVIA INDIZIONE", "SOTTO SOGLIA", "PROCEDURA DI GARA", "COMPETITIVA", "DIALOGO", "SELETTIVA")):
        return 2, False
    return 3, False


def is_recurring_commodity(cpv, ogg_u):
    if cpv and any(cpv.startswith(p) for p in RECURRING_CPV_PREFIXES):
        return 1
    if any(k in ogg_u for k in RECURRING_OBJ_MARKERS):
        return 1
    return 0


def classify_sector(cpv, obj_c, ogg_u):
    if cpv.startswith("8512127"):
        return "PSICOLOGIA"
    if obj_c != 0 and not any(cpv.startswith(p) for p in PSY_NOISE_CPV):
        if PSY_RE.search(ogg_u) and not any(nk in ogg_u for nk in PSY_NOISE_OBJ):
            return "PSICOLOGIA"
    if cpv.startswith("33") or cpv.startswith("851") or cpv.startswith("852"): return "SANITA"
    if cpv.startswith("853") or cpv.startswith("850"): return "SOCIALE"
    if cpv.startswith("80") or cpv.startswith("555231") or cpv.startswith("55524") or (cpv.startswith("6013") and "SCOLAST" in ogg_u): return "SCUOLA"
    if cpv.startswith("45") or obj_c == 0: return "EDILIZIA"
    if cpv.startswith("905") or cpv.startswith("906") or cpv.startswith("907") or cpv.startswith("904"): return "RIFIUTI"
    if cpv.startswith("72") or cpv.startswith("48") or cpv.startswith("302") or cpv.startswith("642"): return "DIGITALE"
    if cpv.startswith("92") or cpv.startswith("7934") or cpv.startswith("7995"): return "CULTURA"
    if cpv.startswith("71") or cpv.startswith("791") or cpv.startswith("792") or cpv.startswith("794"): return "CONSULENZE"
    if cpv.startswith("909") or cpv.startswith("797") or cpv.startswith("55") or cpv.startswith("983") or cpv.startswith("631"): return "PULIZIE"
    if cpv.startswith("60") or cpv.startswith("34"): return "TRASPORTI"
    if cpv.startswith("09") or cpv.startswith("65"): return "ENERGIA"
    return None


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


# ============================================================================
# 1. Load Registries (Comuni, IndicePA, ANAC Stazioni Appaltanti)
# ============================================================================
print("1. Loading Comuni, IndicePA & ANAC Stazioni Appaltanti registries...", flush=True)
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
comune_cfs = set(comune_by_cf.keys())
ipa_map, sa_map = load_reference_maps(BASE_DIR)

sa_denom = {}
sa_prov = {}
sa_path = os.path.join(ANAC_DIR, "stazioni-appaltanti_csv.zip")
if os.path.exists(sa_path):
    for idx, rdr in iter_csv_zip_rows(sa_path):
        i_cf = idx.get("codice_fiscale", -1)
        i_dn = idx.get("denominazione", -1)
        i_pr = idx.get("provincia_nome", -1)
        for row in rdr:
            if i_cf < 0 or i_cf >= len(row): continue
            cf = sys.intern(row[i_cf].strip().upper())
            if not cf: continue
            if i_dn >= 0 and i_dn < len(row) and row[i_dn]:
                sa_denom[cf] = row[i_dn].strip()
            if i_pr >= 0 and i_pr < len(row) and row[i_pr]:
                sa_prov[cf] = row[i_pr].strip()
print(f"   Comuni CFs={len(comune_cfs):,}, IndicePA={len(ipa_map):,}, ANAC SA={len(sa_denom):,}", flush=True)


# ============================================================================
# 2. Preload Compact Join Maps (Aggiudicazioni, Aggiudicatari, Varianti)
# ============================================================================
print("2. Loading Aggiudicazioni, Aggiudicatari & Varianti join maps...", flush=True)
t_j = time.time()

agg_files = ([os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicazioni_csv.zip")))
# cig -> (imp_agg_int_or_neg1, num_off_int_or_neg1, rib_x100_or_none)
agg_by_cig = {}
for fp in agg_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic = idx.get("cig", -1)
        ia = idx.get("importo_aggiudicazione", -1)
        ino = idx.get("num_imprese_offerenti", -1)
        ino2 = idx.get("numero_offerte_ammesse", -1)
        irib = idx.get("ribasso_aggiudicazione", -1)
        for row in rdr:
            if ic < 0 or ic >= len(row): continue
            cig = row[ic].strip()
            if not cig: continue
            v_ia = parse_float(row[ia]) if (0 <= ia < len(row)) else None
            imp_i = round(v_ia) if (v_ia is not None and 0 < v_ia <= 5e10) else -1
            no = parse_int(row[ino]) if (0 <= ino < len(row)) else None
            if (no is None or no <= 0) and (0 <= ino2 < len(row)):
                no = parse_int(row[ino2])
            no_i = no if (no is not None and no > 0) else -1
            rib = parse_float(row[irib]) if (0 <= irib < len(row)) else None
            rib_i = round(rib * 100) if (rib is not None and -50 <= rib <= 100) else None
            agg_by_cig[cig] = (imp_i, no_i, rib_i)
print(f"   Aggiudicazioni loaded: {len(agg_by_cig):,} ({time.time()-t_j:.1f}s)", flush=True)

t_j2 = time.time()
agi_files = ([os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicatari_csv.zip")))
winner_by_cig = {}
sup_names = {}
for fp in agi_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic = idx.get("cig", -1)
        icf = idx.get("codice_fiscale", -1)
        idn = idx.get("denominazione", -1)
        irl = idx.get("ruolo", -1)
        for row in rdr:
            if ic < 0 or ic >= len(row) or icf < 0 or icf >= len(row): continue
            cig = row[ic].strip()
            cf_w = row[icf].strip().upper()
            if not cig or not cf_w: continue
            cf_w = sys.intern(cf_w)
            if 0 <= idn < len(row) and row[idn]:
                dn = row[idn].strip()
                if cf_w not in sup_names or len(dn) > len(sup_names[cf_w]):
                    sup_names[cf_w] = dn
            ruolo = row[irl].upper() if (0 <= irl < len(row)) else ""
            if cig not in winner_by_cig or "MANDATARIA" in ruolo or "MONOSOGGETTIVO" in ruolo:
                winner_by_cig[cig] = cf_w
print(f"   Aggiudicatari loaded: {len(winner_by_cig):,} CIGs, {len(sup_names):,} suppliers ({time.time()-t_j2:.1f}s)", flush=True)

var_files = ([os.path.join(ANAC_DIR, "varianti_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "varianti_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-varianti_csv.zip")))
var_cigs = set()
for fp in var_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic = idx.get("cig", -1)
        for row in rdr:
            if 0 <= ic < len(row) and row[ic]:
                var_cigs.add(row[ic].strip())
print(f"   Varianti loaded: {len(var_cigs):,} CIGs", flush=True)


# ============================================================================
# 3. Streaming Pass Over All 93 CIG Archives (2019-2026)
# ============================================================================
cig_files_by_year = {}
for y in range(2017, 2026):
    cig_files_by_year[y] = sorted(glob.glob(os.path.join(ANAC_DIR, f"cig_csv_{y}_*.zip")))
cig_files_by_year[2026] = sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip")))
total_files = sum(len(v) for v in cig_files_by_year.values())
print(f"3. Streaming {total_files} CIG archives across 2017-2026 (low-RAM single pass)...", flush=True)

# National per-year stats: yr -> dict
nat_yr = {y: {
    "cigs": 0, "eur": 0, "dirCnt": 0, "dirEur": 0,
    "sbCigs": 0, "sbEur": 0, "urgCigs": 0, "urgEur": 0,
    "varCigs": 0, "flashCigs": 0, "aqExcl": 0, "multilotFix": 0,
    "splitsClean": 0, "splitsHigh": 0, "splitsMed": 0, "splitsRec": 0,
} for y in YEARS}

# Entity per-year stats: cf_sa -> list of N_YRS lists (lazy)
# Each year slot: [cnt, eur, dEur, cKn, sbC, sbE, sbZ, spC, spE, uC, uE, vC, fC, pnrr] (14 ints)
ent_yr = {}
ent_sup = defaultdict(lambda: defaultdict(lambda: [0, 0]))  # cf_sa -> cf_w -> [cnt, eur] (all years)
ent_win = defaultdict(lambda: [0, 0])  # cf_sa -> [winCnt, winEur]
sa_reg = {}

# Supplier per-year stats: cf_w -> list of N_YRS lists (lazy)
# Each year slot: [cnt, eur, dEur, sbC, sbE, uE, vC, spC] (8 ints)
sup_yr = {}
sup_ent = defaultdict(lambda: defaultdict(lambda: [0, 0]))  # cf_w -> cf_sa -> [cnt, eur]

# Sector accumulators
sec_yr = {s["id"]: [[0]*12 for _ in range(N_YRS)] for s in SECTORS}
# Each sector year slot: [cigs, eur, dirCnt, dirEur, compKnown, sbCnt, sbEur, urgCnt, urgEur, varCnt, spCnt, spEur]
sec_reg = {s["id"]: defaultdict(lambda: [0, 0, 0, 0, 0]) for s in SECTORS}
sec_ent = {s["id"]: defaultdict(lambda: [0, 0, 0, 0, 0]) for s in SECTORS}
sec_sup = {s["id"]: defaultdict(lambda: [0, 0, 0, 0, defaultdict(int)]) for s in SECTORS}
sec_cands = {s["id"]: [] for s in SECTORS}
sec_splits_all = {s["id"]: [] for s in SECTORS}

# Global split results & Singoli Bandi candidates
all_splits = []
ent_splits = defaultdict(list)
case_candidates = []  # (cat, imp, yr, cig, cf_sa, cf_w, reason, ogg)

seen_cigs = set()
total_raw_rows = 0
total_cigs_all = 0
total_eur_all = 0

for file_yr in YEARS:
    fps = cig_files_by_year[file_yr]
    if not fps:
        continue
    t_y = time.time()
    n_y = 0
    # Per-year split accumulators (flushed at end of each year to keep RAM tiny!)
    split_acc = {}  # (cf_sa, cf_w, yr, og) -> [cnt, tot, mx, ogg, scig, gare_set, near, min_o, max_o, rec_cnt]
    sec_split_acc = {s["id"]: {} for s in SECTORS}

    for fp in fps:
        for idx, rdr in iter_csv_zip_rows(fp):
            i_fp = idx.get("flag_prevalente", -1)
            i_st = idx.get("stato", -1)
            i_dc = idx.get("DATA_CANCELLAZIONE", -1)
            i_cig = idx.get("cig", -1)
            i_imp = idx.get("importo_lotto", -1)
            i_cf = idx.get("cf_amministrazione_appaltante", -1)
            i_dn = idx.get("denominazione_amministrazione_appaltante", -1)
            i_sez = idx.get("sezione_regionale", -1)
            i_pr = idx.get("provincia", -1)
            i_op = idx.get("oggetto_principale_contratto", -1)
            i_ol = idx.get("oggetto_lotto", -1)
            i_og = idx.get("oggetto_gara", -1)
            i_ng = idx.get("numero_gara", -1)
            i_sc = idx.get("tipo_scelta_contraente", -1)
            i_mr = idx.get("modalita_realizzazione", -1)
            i_aq = idx.get("cig_accordo_quadro", -1)
            i_mu = idx.get("MOTIVO_URGENZA", -1)
            i_pn = idx.get("FLAG_PNRR_PNC", -1)
            i_dp = idx.get("data_pubblicazione", -1)
            i_ds = idx.get("data_scadenza_offerta", -1)
            i_cpv = idx.get("cod_cpv", -1)

            for row in rdr:
                total_raw_rows += 1
                rl = len(row)
                if 0 <= i_fp < rl and row[i_fp] == "0": continue
                if 0 <= i_st < rl and "CANCELLAT" in row[i_st].upper(): continue
                if 0 <= i_dc < rl and row[i_dc].strip(): continue
                if i_cig < 0 or i_cig >= rl: continue
                cig = row[i_cig].strip()
                if not cig or cig in seen_cigs: continue
                imp_f = parse_float(row[i_imp]) if (0 <= i_imp < rl) else None
                if imp_f is None or imp_f <= 0 or imp_f > 5e10: continue
                imp_lot = round(imp_f)
                total_cigs_all += 1
                total_eur_all += imp_lot
                if imp_lot < 5000: continue
                if i_cf < 0 or i_cf >= rl: continue
                cf_sa = row[i_cf].strip().upper()
                if not cf_sa: continue
                seen_cigs.add(cig)
                cf_sa = sys.intern(cf_sa)

                if cf_sa not in sa_reg:
                    if cf_sa in comune_by_cf:
                        sa_reg[cf_sa] = sys.intern(comune_by_cf[cf_sa]["reg"])
                    else:
                        sa_reg[cf_sa] = sys.intern(norm_reg_anac(row[i_sez] if (0 <= i_sez < rl) else ""))
                if cf_sa not in sa_denom and 0 <= i_dn < rl and row[i_dn]:
                    sa_denom[cf_sa] = row[i_dn].strip()
                if cf_sa not in sa_prov and 0 <= i_pr < rl and row[i_pr]:
                    sa_prov[cf_sa] = row[i_pr].strip()

                dp = (row[i_dp].strip()[:10]) if (0 <= i_dp < rl) else ""
                yr = file_yr
                if len(dp) >= 4 and dp[:4].isdigit():
                    y_p = int(dp[:4])
                    if 2017 <= y_p <= 2026:
                        yr = y_p
                yi = YR_IDX[yr]

                obj_s = row[i_op].upper() if (0 <= i_op < rl) else ""
                obj_c = 0 if obj_s.startswith("LAV") else (1 if obj_s.startswith("SER") else 2)
                ogg_full = ((row[i_ol] if (0 <= i_ol < rl and row[i_ol]) else (row[i_og] if (0 <= i_og < rl) else ""))).strip()
                ogg_u = ogg_full.upper()
                ngara_raw = row[i_ng].strip() if (0 <= i_ng < rl) else ""
                sc_raw = row[i_sc] if (0 <= i_sc < rl) else ""
                mod_raw = row[i_mr] if (0 <= i_mr < rl) else ""
                aq_raw = row[i_aq] if (0 <= i_aq < rl) else ""
                proc_c, was_aq = classify_proc(sc_raw, mod_raw, aq_raw, ngara_raw, ogg_u)
                if was_aq:
                    nat_yr[yr]["aqExcl"] += 1

                mot_urg = row[i_mu].upper() if (0 <= i_mu < rl) else ""
                urg = 1 if ("SOMMA URGENZA" in mot_urg or "ESTREMA URGENZA" in mot_urg) else 0
                pnrr = 1 if (0 <= i_pn < rl and row[i_pn].strip() == "1") else 0

                pub_ord = 0
                if len(dp) == 10:
                    try: pub_ord = datetime.strptime(dp, "%Y-%m-%d").toordinal()
                    except Exception: pub_ord = 0
                days_open = -1
                if proc_c == 2 and pub_ord > 0 and 0 <= i_ds < rl:
                    ds = row[i_ds].strip()[:10]
                    if len(ds) == 10:
                        try:
                            diff = datetime.strptime(ds, "%Y-%m-%d").toordinal() - pub_ord
                            if 1 <= diff <= 365:
                                days_open = diff
                        except Exception:
                            pass

                cpv = row[i_cpv].strip() if (0 <= i_cpv < rl) else ""
                ogg_s = ogg_full[:110]
                ngara_key = ngara_raw or cig
                is_rec = is_recurring_commodity(cpv, ogg_u)

                # Join aggiudicazione, winner, varianti
                agg = agg_by_cig.get(cig)
                if agg is not None:
                    ia_v, num_off, rib_x100 = agg
                    if ia_v > 0:
                        if ia_v > imp_lot * 1.25:
                            imp = imp_lot
                            nat_yr[yr]["multilotFix"] += 1
                        else:
                            imp = ia_v
                    else:
                        imp = imp_lot
                    rib = (rib_x100 / 100.0) if rib_x100 is not None else None
                else:
                    imp, num_off, rib = imp_lot, -1, None

                cf_w = winner_by_cig.get(cig)
                has_var = 1 if cig in var_cigs else 0
                n_y += 1

                # National year accumulator
                ny = nat_yr[yr]
                ny["cigs"] += 1
                ny["eur"] += imp

                # Entity year slot
                ey_all = ent_yr.get(cf_sa)
                if ey_all is None:
                    ey_all = [None] * N_YRS
                    ent_yr[cf_sa] = ey_all
                es = ey_all[yi]
                if es is None:
                    es = [0] * 14
                    ey_all[yi] = es
                es[0] += 1; es[1] += imp

                is_dir = proc_c in (0, 1)
                is_sb = False
                if is_dir:
                    ny["dirCnt"] += 1; ny["dirEur"] += imp
                    es[2] += imp
                elif proc_c == 2:
                    if imp >= 40000 and num_off > 0:
                        es[3] += 1
                        if num_off == 1:
                            is_sb = True
                            ny["sbCigs"] += 1; ny["sbEur"] += imp
                            es[4] += 1; es[5] += imp
                            if imp >= 150000 and rib is not None and 0.0 <= rib <= 1.0:
                                es[6] += 1
                                if imp >= 250000:
                                    case_candidates.append(("SINGLE_BID_ZERO_RIB", imp, yr, cig, cf_sa, cf_w or "", f"Gara competitiva a 1 solo offerente con ribasso {rib:.2f}%", ogg_s))
                    if imp >= 150000 and 1 <= days_open <= 10:
                        ny["flashCigs"] += 1
                        es[12] += 1
                        if imp >= 500000:
                            case_candidates.append(("BANDO_LAMPO", imp, yr, cig, cf_sa, cf_w or "", f"Bando competitivo aperto solo {days_open} giorni", ogg_s))

                if urg:
                    ny["urgCigs"] += 1; ny["urgEur"] += imp
                    es[9] += 1; es[10] += imp
                    if imp >= 500000:
                        case_candidates.append(("SOMMA_URGENZA", imp, yr, cig, cf_sa, cf_w or "", "Affidamento in Somma / Estrema Urgenza (deroga gara)", ogg_s))
                if has_var:
                    ny["varCigs"] += 1; es[11] += 1
                if pnrr:
                    es[13] += imp

                # Winner & RF1 split tracking
                og = 0 if obj_c == 0 else 1
                thresh, min_s = rf1_threshold(yr, og)
                near_cut = int(thresh * 0.80)
                if cf_w:
                    ew = ent_win[cf_sa]
                    ew[0] += 1; ew[1] += imp
                    esup = ent_sup[cf_sa][cf_w]
                    esup[0] += 1; esup[1] += imp

                    sy_all = sup_yr.get(cf_w)
                    if sy_all is None:
                        sy_all = [None] * N_YRS
                        sup_yr[cf_w] = sy_all
                    ss = sy_all[yi]
                    if ss is None:
                        ss = [0] * 8
                        sy_all[yi] = ss
                    ss[0] += 1; ss[1] += imp
                    if is_dir: ss[2] += imp
                    if is_sb: ss[3] += 1; ss[4] += imp
                    if urg: ss[5] += imp
                    if has_var: ss[6] += 1
                    se_ref = sup_ent[cf_w][cf_sa]
                    se_ref[0] += 1; se_ref[1] += imp

                    if is_dir and min_s <= imp < thresh:
                        sk = (cf_sa, cf_w, yr, og)
                        is_near = 1 if imp >= near_cut else 0
                        rec = split_acc.get(sk)
                        if rec is None:
                            split_acc[sk] = [1, imp, imp, ogg_s, cig, {ngara_key}, is_near, pub_ord, pub_ord, is_rec]
                        else:
                            rec[0] += 1; rec[1] += imp; rec[5].add(ngara_key); rec[6] += is_near; rec[9] += is_rec
                            if pub_ord > 0:
                                if rec[7] == 0 or pub_ord < rec[7]: rec[7] = pub_ord
                                if pub_ord > rec[8]: rec[8] = pub_ord
                            if imp > rec[2]:
                                rec[2] = imp; rec[3] = ogg_s; rec[4] = cig

                # Thematic Sector classification
                sec = classify_sector(cpv, obj_c, ogg_u)
                if sec:
                    sy_slot = sec_yr[sec][yi]
                    sy_slot[0] += 1; sy_slot[1] += imp
                    reg_s = sa_reg[cf_sa]
                    br = sec_reg[sec][reg_s]; br[0] += 1; br[1] += imp
                    be = sec_ent[sec][cf_sa]; be[0] += 1; be[1] += imp
                    if is_dir:
                        sy_slot[2] += 1; sy_slot[3] += imp
                        br[2] += imp; be[2] += imp
                    elif proc_c == 2 and imp >= 40000 and num_off > 0:
                        sy_slot[4] += 1; br[4] += 1; be[4] += 1
                        if is_sb:
                            sy_slot[5] += 1; sy_slot[6] += imp
                            br[3] += 1; be[3] += 1
                    if urg:
                        sy_slot[7] += 1; sy_slot[8] += imp
                    if has_var:
                        sy_slot[9] += 1
                    if cf_w:
                        bs = sec_sup[sec][cf_w]
                        bs[0] += 1; bs[1] += imp
                        if is_dir: bs[2] += imp
                        if is_sb: bs[3] += 1
                        bs[4][cf_sa] += imp
                        if is_dir and min_s <= imp < thresh:
                            sk = (cf_sa, cf_w, yr, og)
                            is_near = 1 if imp >= near_cut else 0
                            srec = sec_split_acc[sec].get(sk)
                            if srec is None:
                                sec_split_acc[sec][sk] = [1, imp, imp, ogg_s, cig, {ngara_key}, is_near, pub_ord, pub_ord]
                            else:
                                srec[0] += 1; srec[1] += imp; srec[5].add(ngara_key); srec[6] += is_near
                                if pub_ord > 0:
                                    if srec[7] == 0 or pub_ord < srec[7]: srec[7] = pub_ord
                                    if pub_ord > srec[8]: srec[8] = pub_ord
                                if imp > srec[2]:
                                    srec[2] = imp; srec[3] = ogg_s; srec[4] = cig

                    # Sector notable contract candidates
                    tag = None; prio = 0
                    if is_sb and imp >= 150000 and rib is not None and 0.0 <= rib <= 1.0:
                        tag = f"1-Offerente (rib. {rib:.1f}%)"; prio = 5
                    elif is_sb and imp >= (100000 if sec == "PSICOLOGIA" else 500000):
                        tag = "Gara a 1 offerente"; prio = 4
                    elif urg and imp >= (50000 if sec == "PSICOLOGIA" else 500000):
                        tag = "Somma / Estrema Urgenza"; prio = 4
                    elif is_dir and int(thresh * 0.85) <= imp < thresh and yr >= 2023:
                        tag = "Diretto a ridosso soglia"; prio = 3
                    elif has_var and imp >= (150000 if sec == "PSICOLOGIA" else 2000000):
                        tag = "Contratto con variante"; prio = 2
                    elif imp >= (500000 if sec == "PSICOLOGIA" else 8000000):
                        tag = "Grande appalto"; prio = 1
                    if tag:
                        sec_cands[sec].append((prio, imp, yr, cig, cf_sa, cf_w or "", tag, ogg_s))

    # Flush RF1 splits for this year batch
    y_clean = 0
    for (cf_sa, cf_w, yr, og), (cnt, tot, mx, ogg_s, scig, gset, near, min_o, max_o, rec_cnt) in split_acc.items():
        thresh, _ = rf1_threshold(yr, og)
        ng = len(gset)
        if ng >= 3 and tot > thresh * 1.15:
            span = (max_o - min_o) if (min_o > 0 and max_o >= min_o) else -1
            is_comm = (rec_cnt * 2 >= cnt)
            if is_comm:
                tier = "R"; nat_yr[yr]["splitsRec"] += 1
            elif (near >= 2) or (mx >= int(thresh * 0.85) and 0 <= span <= 180) or (og == 0 and tot >= 350000) or (near >= 1 and tot >= 450000):
                tier = "H"; nat_yr[yr]["splitsHigh"] += 1; nat_yr[yr]["splitsClean"] += 1; y_clean += 1
            else:
                tier = "M"; nat_yr[yr]["splitsMed"] += 1; nat_yr[yr]["splitsClean"] += 1; y_clean += 1
            rec_d = {
                "cfSa": cf_sa, "cfW": cf_w, "yr": yr, "og": "Lavori" if og == 0 else "Servizi/Forn.",
                "cnt": cnt, "ng": ng, "tot": tot, "max": mx, "near": near, "span": span, "tier": tier, "ogg": ogg_s, "cig": scig
            }
            all_splits.append(rec_d)
            if tier != "R":
                ent_splits[cf_sa].append(rec_d)
                yi = YR_IDX[yr]
                ent_yr[cf_sa][yi][7] += 1
                ent_yr[cf_sa][yi][8] += tot
                sup_yr[cf_w][yi][7] += 1

    # Flush per-sector splits
    for sid, sacc in sec_split_acc.items():
        for (cf_sa, cf_w, yr, og), (cnt, tot, mx, ogg_s, scig, gset, near, min_o, max_o) in sacc.items():
            thresh, _ = rf1_threshold(yr, og)
            ng = len(gset)
            if ng >= 3 and tot > thresh * 1.15:
                yi = YR_IDX[yr]
                sec_yr[sid][yi][10] += 1
                sec_yr[sid][yi][11] += tot
                span = (max_o - min_o) if (min_o > 0 and max_o >= min_o) else -1
                sec_splits_all[sid].append((near >= 2, tot, cf_sa, cf_w, yr, "Lavori" if og == 0 else "Servizi/Forn.", cnt, ng, mx, near, span, ogg_s, scig))

    print(f"   Year {file_yr}: {n_y:8,d} CIGs >= 5k | Clean RF1={y_clean:5,d} ({time.time()-t_y:.1f}s)", flush=True)

# Release large join dicts before building outputs
seen_cigs.clear()
agg_by_cig.clear()
winner_by_cig.clear()
var_cigs.clear()

print(f"4. Building compact app/anac_radar.js & app/sectors.js...", flush=True)

ent_info_cache = {}
def get_entity_info(cf):
    if cf in ent_info_cache:
        return ent_info_cache[cf]
    if cf in comune_by_cf:
        cm = comune_by_cf[cf]
        res = (cm["ente"], "Comune", "LOCALI", "COMUNE", cm["reg"], cm["sigla"] or cm["prov"], cm["id"])
    else:
        nm = sa_denom.get(cf, cf)
        g, st_id, lbl = classify_granular(cf, nm, "", comune_cfs, ipa_map, sa_map)
        res = (nm[:75], lbl, g, st_id, sa_reg.get(cf, "NAZIONALE / CENTRALE"), sa_prov.get(cf, ""), "")
    ent_info_cache[cf] = res
    return res

# Score every entity across all years (and keep compact byY for live range recalculation!)
entity_records = []
by_comune = {}
rf_counts = defaultdict(int)
type_counts = defaultdict(int)

for cf_sa, ey_all in ent_yr.items():
    denom, lbl, grp, st_id, reg, prov, com_id = get_entity_info(cf_sa)
    type_counts[lbl] += 1

    # Totals across 2019-2026
    tot_cnt = tot_eur = tot_dEur = tot_cKn = tot_sbC = tot_sbE = tot_sbZ = tot_spC = tot_spE = tot_uC = tot_uE = tot_vC = tot_fC = tot_pnrr = 0
    by_y_out = []
    for slot in ey_all:
        if slot is None:
            by_y_out.append(None)
        else:
            tot_cnt += slot[0]; tot_eur += slot[1]; tot_dEur += slot[2]; tot_cKn += slot[3]
            tot_sbC += slot[4]; tot_sbE += slot[5]; tot_sbZ += slot[6]
            tot_spC += slot[7]; tot_spE += slot[8]; tot_uC += slot[9]; tot_uE += slot[10]
            tot_vC += slot[11]; tot_fC += slot[12]; tot_pnrr += slot[13]
            # Store 13 ints per year (omit pnrr from yearly to save bytes)
            by_y_out.append(slot[:13])

    dir_pct = round(100.0 * tot_dEur / max(tot_eur, 1), 1)
    sb_pct = round(100.0 * tot_sbC / max(tot_cKn, 1), 1) if tot_cKn >= 3 else 0.0

    win_cnt, win_eur = ent_win.get(cf_sa, (0, 0))
    top_sup_cf, top_sup_cnt, top_sup_eur, top_sup_pct = "", 0, 0, 0.0
    top3_sups = []
    if cf_sa in ent_sup and ent_sup[cf_sa]:
        ranked_s = sorted(ent_sup[cf_sa].items(), key=lambda x: x[1][1], reverse=True)
        top_sup_cf = ranked_s[0][0]
        top_sup_cnt, top_sup_eur = ranked_s[0][1]
        top_sup_pct = round(100.0 * top_sup_eur / max(win_eur, 1), 1)
        for scf, (scnt, seur) in ranked_s[:3]:
            top3_sups.append([scf, sup_names.get(scf, scf)[:55], scnt, seur, round(100.0 * seur / max(win_eur, 1), 1)])

    sp_list = sorted(ent_splits.get(cf_sa, []), key=lambda x: (x["yr"] >= 2024, x["tot"]), reverse=True)

    mask = 0; score = 0
    if tot_spC > 0: mask |= 1; score += 3; rf_counts["rf1_split"] += 1
    if tot_sbC >= 3 and sb_pct >= 40.0 and tot_sbE >= 500000: mask |= 2; score += 3; rf_counts["rf2_singleBid"] += 1
    elif tot_sbZ >= 2 and tot_sbE >= 500000: mask |= 2; score += 2; rf_counts["rf2_singleBid"] += 1
    if win_eur >= 1000000 and win_cnt >= 5 and top_sup_pct >= 45.0 and top_sup_cnt >= 3 and top_sup_eur >= 500000:
        mask |= 4; score += 2; rf_counts["rf3_monopoly"] += 1
    if tot_uE >= 500000 or (tot_uC >= 3 and tot_uE >= 200000): mask |= 8; score += 2; rf_counts["rf4_urgency"] += 1
    if tot_vC >= 5: mask |= 16; score += 1; rf_counts["rf5_varianti"] += 1
    if (tot_fC >= 2) or (dir_pct >= 80.0 and tot_dEur >= 2000000 and tot_cnt >= 10): mask |= 32; score += 1; rf_counts["rf6_flashDirect"] += 1

    if com_id:
        by_comune[com_id] = [
            tot_cnt, tot_eur, dir_pct, tot_sbC, sb_pct, tot_spC, tot_spE, tot_uE, tot_vC,
            sup_names.get(top_sup_cf, top_sup_cf)[:45] if top_sup_cf else "", top_sup_pct, mask, score
        ]

    if score > 0 or tot_eur >= 10000000:
        entity_records.append({
            "cf": cf_sa, "n": denom[:75], "t": lbl, "g": grp, "st": st_id, "r": reg, "p": prov[:22], "cid": com_id,
            "cnt": tot_cnt, "eur": tot_eur, "dPct": dir_pct, "dEur": tot_dEur,
            "sbC": tot_sbC, "sbE": tot_sbE, "sbP": sb_pct, "sbZ": tot_sbZ,
            "spC": tot_spC, "spE": tot_spE, "uC": tot_uC, "uE": tot_uE, "vC": tot_vC, "fC": tot_fC, "pnrr": tot_pnrr,
            "t1N": sup_names.get(top_sup_cf, top_sup_cf)[:45] if top_sup_cf else "", "t1P": top_sup_pct,
            "top3": top3_sups,
            "spEx": [[x["cfW"], sup_names.get(x["cfW"], x["cfW"])[:42], x["yr"], x["og"], x["cnt"], x["tot"], x["max"], x["ogg"][:65]] for x in sp_list[:3]],
            "mask": mask, "sc": score,
            "byY": by_y_out,
        })

entity_records.sort(key=lambda x: (x["sc"], x["spE"] + x["sbE"] + x["uE"], x["eur"]), reverse=True)
top_entities = entity_records[:1500]

# Top 900 RF1 Splits (balanced across ALL 8 years, Comuni, Sanità, Lavori, plus 60 recurring)
tier_rank = {"H": 2, "M": 1, "R": 0}
def fmt_split(s):
    en, lbl, grp, st_id, reg, prov, cid = get_entity_info(s["cfSa"])
    return {
        "cfSa": s["cfSa"], "sa": en[:65], "t": lbl, "g": grp, "st": st_id, "r": reg, "p": prov[:18], "cid": cid,
        "cfW": s["cfW"], "w": sup_names.get(s["cfW"], s["cfW"])[:55],
        "yr": s["yr"], "og": s["og"], "cnt": s["cnt"], "ng": s["ng"], "tot": s["tot"], "max": s["max"],
        "near": s["near"], "span": s["span"], "tier": s["tier"], "ogg": s["ogg"][:80], "cig": s["cig"]
    }

top_splits = []
seen_sp = set()
def add_sp(cands, limit):
    n = 0
    for s in cands:
        if n >= limit: break
        k = (s["cfSa"], s["cfW"], s["yr"], s["og"])
        if k in seen_sp: continue
        seen_sp.add(k)
        top_splits.append(fmt_split(s))
        n += 1

clean_sp = [s for s in all_splits if s["tier"] != "R"]
# Guarantee top 60 High/Med per year across 2019..2026 (= up to 480 balanced across all 8 years!)
for y in reversed(YEARS):
    y_sp = sorted([s for s in clean_sp if s["yr"] == y], key=lambda x: (tier_rank[x["tier"]], x["near"] >= 2, x["tot"]), reverse=True)
    add_sp(y_sp, 65)
# Guarantee Comuni, Sanità & Lavori
add_sp(sorted([s for s in clean_sp if s["cfSa"] in comune_cfs], key=lambda x: (tier_rank[x["tier"]], x["near"] >= 2, x["tot"]), reverse=True), 150)
add_sp(sorted([s for s in clean_sp if s["og"] == "Lavori"], key=lambda x: (tier_rank[x["tier"]], x["near"] >= 2, x["tot"]), reverse=True), 100)
add_sp(sorted(clean_sp, key=lambda x: (tier_rank[x["tier"]], x["tot"]), reverse=True), max(0, 840 - len(top_splits)))
add_sp(sorted([s for s in all_splits if s["tier"] == "R"], key=lambda x: x["tot"], reverse=True), 60)
top_splits.sort(key=lambda x: (tier_rank[x["tier"]], x["near"] >= 2, x["tot"]), reverse=True)

# Top 800 Suppliers (with byY for live range recalculation!)
sup_records = []
for cf_w, sy_all in sup_yr.items():
    tot_cnt = tot_eur = tot_dEur = tot_sbC = tot_sbE = tot_uE = tot_vC = tot_sp = 0
    by_y_s = []
    for slot in sy_all:
        if slot is None:
            by_y_s.append(None)
        else:
            tot_cnt += slot[0]; tot_eur += slot[1]; tot_dEur += slot[2]; tot_sbC += slot[3]
            tot_sbE += slot[4]; tot_uE += slot[5]; tot_vC += slot[6]; tot_sp += slot[7]
            by_y_s.append(slot)
    if tot_eur < 500000 and tot_sp == 0:
        continue
    d_pct = round(100.0 * tot_dEur / max(tot_eur, 1), 1)
    by_e = sup_ent.get(cf_w, {})
    top_ents = sorted(by_e.items(), key=lambda x: x[1][1], reverse=True)[:3]
    top_e_list = []
    for ecf, (ecnt, eeur) in top_ents:
        ed, elbl, _, _, er, _, _ = get_entity_info(ecf)
        top_e_list.append([ecf, ed[:50], elbl, er, ecnt, eeur])
    s_risk = tot_sp * 4 + (3 if tot_sbC >= 3 else (1 if tot_sbC >= 1 else 0)) + (2 if tot_uE >= 500000 else 0) + (2 if d_pct >= 75 and tot_dEur >= 1000000 else 0)
    sup_records.append({
        "cf": cf_w, "n": sup_names.get(cf_w, cf_w)[:65],
        "cnt": tot_cnt, "eur": tot_eur, "ents": len(by_e),
        "dEur": tot_dEur, "dPct": d_pct, "sbC": tot_sbC, "sbE": tot_sbE,
        "uE": tot_uE, "vC": tot_vC, "sp": tot_sp, "sc": s_risk,
        "topE": top_e_list, "byY": by_y_s,
    })

sup_records.sort(key=lambda x: (x["sp"], x["sc"], x["dEur"], x["eur"]), reverse=True)
seen_sup = set(); top_suppliers = []
for r in sup_records[:500]:
    seen_sup.add(r["cf"]); top_suppliers.append(r)
for r in sorted(sup_records, key=lambda x: x["eur"], reverse=True):
    if len(top_suppliers) >= 800: break
    if r["cf"] not in seen_sup:
        seen_sup.add(r["cf"]); top_suppliers.append(r)

# Top 600 Singoli Bandi Sospetti (balanced across ALL Regions, Sanità/ASL, Comuni & ALL Years 2019-2026!)
case_candidates.sort(key=lambda x: x[1], reverse=True)
top_cases = []
seen_cases = set()
def fmt_case(tup):
    cat, imp, yr, cig, cf_sa, cf_w, reason, ogg_s = tup
    en, lbl, grp, st_id, reg, prov, cid = get_entity_info(cf_sa)
    return {
        "cat": cat, "imp": imp, "yr": yr, "cig": cig,
        "cfSa": cf_sa, "sa": en[:60], "t": lbl, "g": grp, "st": st_id, "r": reg, "cid": cid,
        "w": sup_names.get(cf_w, cf_w)[:50] if cf_w else "—",
        "why": reason, "ogg": ogg_s[:90]
    }

# Pass A: guarantee up to 8 cases per (Region, SANITA) and up to 8 per (Region, LOCALI) and 30 per year
reg_san_q = defaultdict(int)
reg_tot_q = defaultdict(int)
yr_q = defaultdict(int)
cat_q = defaultdict(int)

# 1. Guarantee Sanità coverage in EVERY region (up to 4 per region = ~80 Sanità cases!)
for tup in case_candidates:
    if len(top_cases) >= 120: break
    cig = tup[3]
    if cig in seen_cases: continue
    _, _, grp, _, reg, _, _ = get_entity_info(tup[4])
    if grp == "SANITA" and reg_san_q[reg] < 5:
        seen_cases.add(cig); reg_san_q[reg] += 1; reg_tot_q[reg] += 1; yr_q[tup[2]] += 1; cat_q[tup[0]] += 1
        top_cases.append(fmt_case(tup))

# 2. Guarantee regional & yearly balance across all regions (at least 12 per region, 30 per year)
for tup in case_candidates:
    if len(top_cases) >= 420: break
    cig = tup[3]
    if cig in seen_cases: continue
    _, _, grp, _, reg, _, _ = get_entity_info(tup[4])
    if reg_tot_q[reg] < 14 or yr_q[tup[2]] < 35:
        seen_cases.add(cig); reg_tot_q[reg] += 1; yr_q[tup[2]] += 1; cat_q[tup[0]] += 1
        top_cases.append(fmt_case(tup))

# 3. Fill remaining up to 600 with largest nationwide cases balanced by category
for tup in case_candidates:
    if len(top_cases) >= 600: break
    cig = tup[3]
    if cig in seen_cases: continue
    if cat_q[tup[0]] >= 240: continue
    seen_cases.add(cig); cat_q[tup[0]] += 1
    top_cases.append(fmt_case(tup))

top_cases.sort(key=lambda x: x["imp"], reverse=True)

# Aggregate Meta (2019-2026 totals + byYear for instant range KPIs!)
tot_cigs_nat = sum(v["cigs"] for v in nat_yr.values())
tot_eur_nat = sum(v["eur"] for v in nat_yr.values())
tot_dir_nat = sum(v["dirEur"] for v in nat_yr.values())
meta = {
    "source": "ANAC BDNCP Open Data (CC BY 4.0) — 10 anni 2017–2026 (CIG, Aggiudicazioni, Aggiudicatari, Varianti)",
    "years": YEARS,
    "byYear": {str(y): nat_yr[y] for y in YEARS},
    "cigFiles": total_files,
    "rawRowsScanned": total_raw_rows,
    "allCigs": total_cigs_all,
    "allEur": total_eur_all,
    "analyzedCigs": tot_cigs_nat,
    "analyzedEur": tot_eur_nat,
    "dirEur": tot_dir_nat,
    "dirPct": round(100.0 * tot_dir_nat / max(tot_eur_nat, 1), 1),
    "entitiesTotal": len(ent_yr),
    "comuniMatched": len(by_comune),
    "suppliersTotal": len(sup_yr),
    "splitsTotal": sum(v["splitsClean"] for v in nat_yr.values()),
    "splitsHigh": sum(v["splitsHigh"] for v in nat_yr.values()),
    "splitsMed": sum(v["splitsMed"] for v in nat_yr.values()),
    "splitsRec": sum(v["splitsRec"] for v in nat_yr.values()),
    "aqExcludedCigs": sum(v["aqExcl"] for v in nat_yr.values()),
    "multilotFixedCigs": sum(v["multilotFix"] for v in nat_yr.values()),
    "sbCigs": sum(v["sbCigs"] for v in nat_yr.values()),
    "sbEur": sum(v["sbEur"] for v in nat_yr.values()),
    "urgCigs": sum(v["urgCigs"] for v in nat_yr.values()),
    "urgEur": sum(v["urgEur"] for v in nat_yr.values()),
    "varCigs": sum(v["varCigs"] for v in nat_yr.values()),
    "flashCigs": sum(v["flashCigs"] for v in nat_yr.values()),
    "rfEntityCounts": dict(rf_counts),
}

_CF16_RE = re.compile(r"^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$")
_CF16_ANY = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
_GDPR_MASK_NAME = "Operatore individuale (oscurato · privacy)"
_GDPR_MASK_CF = "****************"

def sanitize_gdpr(obj):
    if isinstance(obj, list):
        return [sanitize_gdpr(x) for x in obj]
    if isinstance(obj, dict):
        if "cfW" in obj and _CF16_RE.match(str(obj.get("cfW", "")).strip()):
            obj["cfW"] = _GDPR_MASK_CF
            if "w" in obj: obj["w"] = _GDPR_MASK_NAME
        if "cf" in obj and _CF16_RE.match(str(obj.get("cf", "")).strip()):
            obj["cf"] = _GDPR_MASK_CF
            if "n" in obj: obj["n"] = _GDPR_MASK_NAME
        for k in ("top3", "spEx"):
            if isinstance(obj.get(k), list):
                for row in obj[k]:
                    if isinstance(row, list) and len(row) >= 2 and _CF16_RE.match(str(row[0]).strip()):
                        row[0] = _GDPR_MASK_CF
                        row[1] = _GDPR_MASK_NAME
        for k, v in list(obj.items()):
            if isinstance(v, str) and _CF16_ANY.search(v):
                obj[k] = _CF16_ANY.sub(_GDPR_MASK_CF, v)
            elif isinstance(v, (dict, list)):
                obj[k] = sanitize_gdpr(v)
        return obj
    if isinstance(obj, str) and _CF16_ANY.search(obj):
        return _CF16_ANY.sub(_GDPR_MASK_CF, obj)
    return obj

top_suppliers = [s for s in top_suppliers if not _CF16_RE.match(str(s.get("cf", "")).strip())]
radar_out = sanitize_gdpr({
    "meta": meta,
    "taxonomy": TAXONOMY,
    "byComune": by_comune,
    "entities": top_entities,
    "splits": top_splits,
    "suppliers": top_suppliers,
    "cases": top_cases,
})
anac_js = os.path.join(APP_DIR, "anac_radar.js")
with open(anac_js, "w", encoding="utf-8") as f:
    f.write("window.ANAC_RADAR = ")
    json.dump(radar_out, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

# Build app/sectors.js (12 thematic sectors with byY for live range!)
out_sectors = []
for sdef in SECTORS:
    sid = sdef["id"]
    sy_mat = sec_yr[sid]
    cigs_t = sum(r[0] for r in sy_mat)
    eur_t = sum(r[1] for r in sy_mat)
    dir_c = sum(r[2] for r in sy_mat)
    dir_e = sum(r[3] for r in sy_mat)
    ck_t = sum(r[4] for r in sy_mat)
    sb_c = sum(r[5] for r in sy_mat)
    sb_e = sum(r[6] for r in sy_mat)
    urg_c = sum(r[7] for r in sy_mat)
    urg_e = sum(r[8] for r in sy_mat)
    var_c = sum(r[9] for r in sy_mat)
    sp_c = sum(r[10] for r in sy_mat)
    sp_e = sum(r[11] for r in sy_mat)

    # Sector splits (balanced across years)
    ss_all = sorted(sec_splits_all[sid], key=lambda x: (x[0], x[1]), reverse=True)
    sp_lim = 50 if sid == "PSICOLOGIA" else 25
    top_sp_s = []
    for _, tot, cf_sa, cf_w, yr, og_l, cnt, ng, mx, near, span, ogg_s, scig in ss_all[:sp_lim]:
        en, lbl, _, _, er, _, ecid = get_entity_info(cf_sa)
        top_sp_s.append({
            "cfSa": cf_sa, "sa": en[:65], "t": lbl, "r": er, "cid": ecid,
            "cfW": cf_w, "w": sup_names.get(cf_w, cf_w)[:50],
            "yr": yr, "og": og_l, "cnt": cnt, "ng": ng, "tot": tot, "max": mx,
            "near": near, "span": span, "ogg": ogg_s[:80], "cig": scig,
        })

    # Regions
    regs_s = [{
        "r": rg, "cnt": cnt, "eur": eur,
        "dPct": round(100.0 * de / max(eur, 1), 1),
        "sbPct": round(100.0 * sb / max(ck, 1), 1) if ck >= 3 else 0.0,
    } for rg, (cnt, eur, de, sb, ck) in sorted(sec_reg[sid].items(), key=lambda x: x[1][1], reverse=True)][:22]

    # Top entities
    elim = 25 if sid == "PSICOLOGIA" else 15
    ents_s = []
    for cf_sa, (cnt, eur, de, sb, ck) in sorted(sec_ent[sid].items(), key=lambda x: x[1][1], reverse=True)[:elim]:
        en, lbl, _, _, er, _, ecid = get_entity_info(cf_sa)
        ents_s.append({"cf": cf_sa, "n": en[:65], "t": lbl, "r": er, "cid": ecid, "cnt": cnt, "eur": eur, "dPct": round(100.0 * de / max(eur, 1), 1), "sbC": sb, "sbP": round(100.0 * sb / max(ck, 1), 1) if ck >= 2 else 0.0})

    # Top suppliers with regional guarantee
    slim = 50 if sid == "PSICOLOGIA" else 25
    ranked_ss = sorted(sec_sup[sid].items(), key=lambda x: x[1][1], reverse=True)
    picked_ss = []; reg_sc = defaultdict(int)
    def mk_srec(cf_w, tup):
        cnt, eur, de, sb, emap = tup
        top_cf = max(emap.items(), key=lambda x: x[1])[0]
        en, _, _, _, er, _, _ = get_entity_info(top_cf)
        sregs = sorted({sa_reg.get(ecf, "NAZIONALE / CENTRALE") for ecf in emap.keys()})
        return {"cf": cf_w, "n": sup_names.get(cf_w, cf_w)[:55], "cnt": cnt, "ents": len(emap), "eur": eur, "dPct": round(100.0 * de / max(eur, 1), 1), "sbC": sb, "topE": en[:48], "r": er, "regs": sregs[:8]}
    for cf_w, tup in ranked_ss[:slim]:
        rec = mk_srec(cf_w, tup); picked_ss.append(rec)
        for rr in rec["regs"]: reg_sc[rr] += 1
    for cf_w, tup in ranked_ss[slim:400]:
        if len(picked_ss) >= (80 if sid == "PSICOLOGIA" else 40): break
        sregs = {sa_reg.get(ecf, "NAZIONALE / CENTRALE") for ecf in tup[4].keys()}
        if any(reg_sc[rr] < 2 for rr in sregs):
            rec = mk_srec(cf_w, tup); picked_ss.append(rec)
            for rr in rec["regs"]: reg_sc[rr] += 1

    # Sector Top CIGs (balanced by year, region & priority)
    cands_s = sorted(sec_cands[sid], key=lambda x: (x[0], x[1]), reverse=True)
    clim = 90 if sid == "PSICOLOGIA" else 45
    quotas = {5: 22, 4: 26, 3: 18, 2: 12, 1: 22} if sid == "PSICOLOGIA" else {5: 12, 4: 12, 3: 10, 2: 6, 1: 12}
    uq = defaultdict(int); top_cigs_s = []
    for prio, imp, yr, cig, cf_sa, cf_w, tag, ogg_s in cands_s:
        if len(top_cigs_s) >= clim: break
        if uq[prio] >= quotas[prio]: continue
        uq[prio] += 1
        en, lbl, _, _, er, _, ecid = get_entity_info(cf_sa)
        top_cigs_s.append({"cig": cig, "imp": imp, "yr": yr, "tag": tag, "sa": en[:60], "t": lbl, "r": er, "cid": ecid, "w": sup_names.get(cf_w, cf_w)[:48] if cf_w else "—", "ogg": ogg_s[:90]})

    out_sectors.append({
        "id": sid, "name": sdef["name"], "short": sdef["short"], "desc": sdef["desc"],
        "cigs": cigs_t, "eur": eur_t, "dirCnt": dir_c, "dirEur": dir_e, "dirPct": round(100.0 * dir_e / max(eur_t, 1), 1),
        "sbCnt": sb_c, "sbEur": sb_e, "sbPct": round(100.0 * sb_c / max(ck_t, 1), 1) if ck_t >= 3 else 0.0,
        "urgCnt": urg_c, "urgEur": urg_e, "varCnt": var_c, "spCnt": sp_c, "spEur": sp_e,
        "byY": sy_mat, "regs": regs_s, "ents": ents_s, "sups": picked_ss, "splits": top_sp_s, "cigsTop": top_cigs_s,
    })

for _s in out_sectors:
    _s["sups"] = [x for x in _s.get("sups", []) if not _CF16_RE.match(str(x.get("cf", "")).strip())]
sec_payload = sanitize_gdpr({
    "meta": {"years": YEARS, "classifiedCigs": sum(s["cigs"] for s in out_sectors), "sectorsCount": len(out_sectors),
             "source": "ANAC BDNCP 2017–2026 (10 anni · CPV europeo + oggetto pulito)"},
    "sectors": out_sectors,
})
sec_js = os.path.join(APP_DIR, "sectors.js")
with open(sec_js, "w", encoding="utf-8") as f:
    f.write("window.ANAC_SECTORS = ")
    json.dump(sec_payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

summary_path = os.path.join(BASE_DIR, "data", "anac_forensics_summary.json")
with open(summary_path, "w", encoding="utf-8") as f:
    json.dump({"meta": meta, "top15Entities": top_entities[:15], "top15Splits": top_splits[:15], "top15Cases": top_cases[:15]}, f, ensure_ascii=False, indent=2)

print(f"\nDONE in {time.time()-t0:.1f}s!")
print(f"  app/anac_radar.js : {os.path.getsize(anac_js)/1e6:.2f} MB (1500 ents, {len(top_splits)} splits, {len(top_suppliers)} sups, {len(top_cases)} cases)")
print(f"  app/sectors.js    : {os.path.getsize(sec_js)/1e6:.2f} MB ({len(out_sectors)} sectors)")
print("\n=== ANAC BDNCP 2019-2026 YEARLY SUMMARY ===")
for y in YEARS:
    v = nat_yr[y]
    print(f"  {y}: CIGs={v['cigs']:8,d} | EUR={v['eur']/1e9:7.1f}B | Dir={100*v['dirEur']/max(v['eur'],1):4.1f}% | SB={v['sbCigs']:6,d} | RF1={v['splitsClean']:5,d} (H={v['splitsHigh']:4,d}) | AQexcl={v['aqExcl']:6,d}")
print("\n=== SINGOLI BANDI (600 CIG) SANITA + LAZIO CHECK ===")
lz_san = [c for c in top_cases if c["r"] == "LAZIO" and c["g"] == "SANITA"]
print(f"  LAZIO total cases={sum(1 for c in top_cases if c['r']=='LAZIO')} | LAZIO+SANITA={len(lz_san)} | SANITA total={sum(1 for c in top_cases if c['g']=='SANITA')}")
for c in lz_san[:5]:
    print(f"    [{c['yr']} {c['cat']}] {c['sa']} -> EUR {c['imp']:,} | {c['ogg'][:55]}")
