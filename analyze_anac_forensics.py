"""
Livello 3 — Radar Appalti & Controllo della Spesa Pubblica (ANAC BDNCP 2025-2026)
Analizza TUTTI gli appalti pubblici italiani (Lavori, Servizi, Forniture) su TUTTI
gli enti pubblici (Comuni, Regioni, ASL/Sanità, USR/Ricostruzione, Ministeri,
Province, Università, Partecipate/In-House) a partire dai CSV ufficiali ANAC BDNCP:
  - cig (2025 + 2026)
  - aggiudicazioni (storico + 2026)
  - aggiudicatari (storico + 2026)
  - varianti (storico + 2026)
  - fine-contratto & subappalti
  - stazioni-appaltanti

Calcola 6 red flag anticorruzione standard europeo (Opentender / ANAC / Corte dei Conti):
  RF1: Frazionamento artificioso sotto soglia (stesso ente + stesso fornitore + stesso anno, >=3 affidamenti diretti/senza bando sotto soglia la cui somma sfora la soglia di gara)
  RF2: Gare a offerente unico (Single Bidding su gare competitive >= 40k) + ribasso quasi zero (<= 1% su >= 150k)
  RF3: Monopolio / Concentrazione fornitori (Top-1 fornitore >= 45% spesa ente con >=3 contratti e >= 500k)
  RF4: Abuso di Somma Urgenza / Estrema Urgenza (>= 500k o >=3 contratti & >= 200k)
  RF5: Varianti & Proroghe ripetute (varianti in corso d'opera + proroghe >= 180 gg)
  RF6: Bandi lampo (<= 10 gg su gare competitive >= 150k) o Senza gara cronico (>= 80% senza gara su >= 2M, escludendo Consip/Accordo Quadro/In-House)

Output:
  - app/anac_radar.js (window.ANAC_RADAR) compatto per la web app offline
  - data/anac_forensics_summary.json (statistiche complete per verifica e report)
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

csv.field_size_limit(10**8)

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")

t0 = time.time()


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


def norm_reg_anac(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s: return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s: return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s: return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s: return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s: return "NAZIONALE / CENTRALE"
    return s


AQ_OBJ_MARKERS = (
    "ADESIONE AD ACCORDO QUADRO",
    "ADESIONE ALL'ACCORDO QUADRO",
    "ADESIONE ACCORDO QUADRO",
    "ADESIONE A CONVENZIONE",
    "ADESIONE ALLA CONVENZIONE",
    "ADESIONE CONVENZIONE",
    "CONTRATTO APPLICATIVO",
    "ORDINE DERIVATO",
    "ORDINATIVO DI FORNITURA",
    "CONVENZIONE CONSIP",
    "CONVENZIONE INTERCENT",
    "CONVENZIONE ARIA",
    "CONVENZIONE ESTAR",
    "CONVENZIONE SORESA",
    "CONVENZIONE SCR",
)

RECURRING_CPV_PREFIXES = ("336", "091", "651", "652", "653", "3314")
RECURRING_OBJ_MARKERS = (
    "FARMAC", "SPECIALITA MEDICIN", "SPECIALITÀ MEDICIN", "PRINCIPIO ATTIVO",
    "GASOLIO", "CARBURANT", "BENZINA", "BUONI CARBURANTE",
    "ENERGIA ELETTRIC", "FORNITURA GAS", "GAS NATURALE", "ACQUA POTABIL",
)


def classify_proc(sc, mod_real="", cig_aq="", ngara="", ogg=""):
    u = (sc or "").upper().strip()
    m = (mod_real or "").upper().strip()
    aq = (cig_aq or "").strip().upper()
    ng = (ngara or "").upper().strip()
    og = (ogg or "").upper()
    # Explicit Framework Agreement / Convention / Consip derived orders -> NOT direct no-tender
    if (aq and aq != "ND") or "ACCORDO QUADRO" in m or "CONVENZIONE" in m or "DISCENDENTE" in m:
        return 3
    if ng.startswith("CONSIP_ORDINE"):
        return 3
    if not u or u == "ND":
        return 3
    if "ACCORDO QUADRO" in u or "CONVENZIONE" in u or "IN HOUSE" in u:
        return 3
    if any(k in og for k in AQ_OBJ_MARKERS):
        return 3
    if u == "AFFIDAMENTO DIRETTO" or "COTTIMO FIDUCIARIO" in u:
        return 0  # Affidamento diretto puro
    if "SENZA PREVIA PUBBLICAZIONE" in u or "SENZA PREVIA INDIZIONE" in u:
        return 1  # Negoziata senza bando
    if any(k in u for k in ("PROCEDURA APERTA", "PROCEDURA RISTRETTA", "PREVIA PUBBLICAZIONE", "PREVIA INDIZIONE", "SOTTO SOGLIA", "PROCEDURA DI GARA", "COMPETITIVA", "DIALOGO", "SELETTIVA")):
        return 2  # Gara competitiva
    return 3


def is_recurring_commodity(cpv, ogg):
    c = (cpv or "").strip()
    if c and any(c.startswith(p) for p in RECURRING_CPV_PREFIXES):
        return 1
    og = (ogg or "").upper()
    if any(k in og for k in RECURRING_OBJ_MARKERS):
        return 1
    return 0


def classify_entity_type(cf, denom, nat_giur, is_inhouse, is_partec, comune_cfs):
    if cf in comune_cfs:
        return "COMUNE"
    d = (denom or "").upper()
    ng = (nat_giur or "").upper()
    if any(k in d for k in ("UFFICIO SPECIALE RICOSTRUZ", "COMMISSARIO STRAORDINARIO", "COMMISSARIO DELEGATO", "PROTEZIONE CIVILE")):
        return "RICOSTRUZIONE / COMMISSARIO"
    if any(k in d for k in ("AZIENDA SANITARIA", "A.S.L.", "ASL ", "AUSL", "ASST ", "ATS ", "AZIENDA OSPEDALIERA", "POLICLINICO", "I.R.C.C.S", "IRCCS", "OSPEDALE ", "ESTAR", "SO.RE.SA", "SORESA", "ARES ", "AZIENDA ZERO", "ULSS", "USL ")):
        return "SANITA / ASL"
    if d.startswith("REGIONE ") or d.startswith("GIUNTA REGIONALE") or d.startswith("PROVINCIA AUTONOMA"):
        return "REGIONE / PROV. AUT."
    if d.startswith("PROVINCIA DI ") or d.startswith("CITTA' METROPOLITANA") or d.startswith("CITTÀ METROPOLITANA") or d.startswith("LIBERO CONSORZIO"):
        return "PROVINCIA / CITTA METR."
    if any(k in d for k in ("MINISTERO ", "PRESIDENZA DEL CONSIGLIO", "PREFETTURA", "AGENZIA DELLE ", "AGENZIA DEL DEMANIO", "GUARDIA DI FINANZA", "CARABINIERI", "POLIZIA DI STATO", "VIGILI DEL FUOCO", "ANAS ", "RETE FERROVIARIA", "RFI ", "DIFESA", "ESERCITO", "MARINA MILITARE", "AERONAUTICA")):
        return "STATO / MINISTERI / INFRAST."
    if any(k in d for k in ("UNIVERSITA", "UNIVERSITÀ", "POLITECNICO DI", "CONSIGLIO NAZIONALE DELLE RICERCHE", "ISTITUTO COMPRENSIVO", "LICEO ", "ISTITUTO DI ISTRUZIONE", "ISTITUTO TECNICO")):
        return "UNIVERSITA / SCUOLA"
    if is_inhouse or is_partec or any(k in ng for k in ("S.R.L", "S.P.A", "SOCIETA' A RESPONSABILITA", "SOCIETA' PER AZIONI", "CONSORZ", "AZIENDE REGIONALI")) or any(k in d for k in (" S.P.A", " SPA", " S.R.L", " SRL", "CONSORZIO", "AZIENDA SPECIALE", "A.M.I.A", "A.T.A.C", "ATAC ", "AMA ", "ACEA ", "HERA ", "IREN ", "A2A ")):
        return "PARTECIPATA / IN-HOUSE / CONSORZIO"
    return "ALTRO ENTE PUBBLICO"


def iter_csv_zip(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems:
            return
        with z.open(mems[0]) as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace", newline=""), delimiter=";")


# ============================================================================
# 1. Load Comuni CFs from app/data.js + Stazioni Appaltanti registry
# ============================================================================
print("1. Loading Comuni registry & ANAC Stazioni Appaltanti...", flush=True)
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as f:
    raw = f.read()
app_data = json.loads(raw[raw.index("{") : raw.rindex("}") + 1])
comune_by_cf = {}
for m in app_data["comuni"]:
    cf = (m.get("cf") or "").strip().zfill(11) if (m.get("cf") or "").strip().isdigit() else (m.get("cf") or "").strip()
    if m.get("cf"):
        comune_by_cf[m["cf"].strip()] = m
        comune_by_cf[cf] = m
comune_cfs = set(comune_by_cf.keys())

sa_meta = {}  # cf -> (denom, prov, nat_giur, is_inhouse, is_partec)
sa_path = os.path.join(ANAC_DIR, "stazioni-appaltanti_csv.zip")
if os.path.exists(sa_path):
    for r in iter_csv_zip(sa_path):
        cf = (r.get("codice_fiscale") or "").strip()
        if not cf:
            continue
        sa_meta[cf] = (
            (r.get("denominazione") or "").strip(),
            (r.get("provincia_nome") or "").strip(),
            (r.get("natura_giuridica_descrizione") or "").strip(),
            (r.get("flag_inHouse") or "").lower() == "true",
            (r.get("flag_partecipata") or "").lower() == "true",
        )
print(f"   Loaded {len(comune_by_cf)} Comune CF keys & {len(sa_meta):,} ANAC Stazioni Appaltanti", flush=True)


# ============================================================================
# 2. Pass 1: Read all 2025 + 2026 CIG files (deduplicated, importo >= € 5.000)
# ============================================================================
cig_files = sorted(glob.glob(os.path.join(ANAC_DIR, "cig_csv_2025_*.zip"))) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip")))
print(f"2. Reading {len(cig_files)} CIG archives (2025-2026, active lots >= EUR 5,000)...", flush=True)

# cig -> (cf_sa, imp_int, obj_code(0=L,1=S,2=F), proc_class, urg_flag, pnrr_flag, days_open, yr, ogg_short, ngara_key, pub_ord, is_rec)
cigs = {}
sa_reg = {}
sa_denom_fallback = {}
sa_prov_fallback = {}
total_raw_rows = 0
total_cigs_all_values = 0
total_eur_all_values = 0
aq_excluded_cigs = 0

for fp in cig_files:
    fn = os.path.basename(fp)
    t_f = time.time()
    n_kept = 0
    for r in iter_csv_zip(fp):
        total_raw_rows += 1
        if r.get("flag_prevalente") == "0":
            continue
        st = (r.get("stato") or "").upper()
        if "CANCELLAT" in st or (r.get("DATA_CANCELLAZIONE") or "").strip():
            continue
        cig = (r.get("cig") or "").strip()
        if not cig:
            continue
        imp = parse_float(r.get("importo_lotto"))
        if imp is None or imp <= 0 or imp > 5e10:  # ignore >50B obvious data-entry garbage
            continue
        imp_i = round(imp)
        total_cigs_all_values += 1
        total_eur_all_values += imp_i
        if imp_i < 5000:
            continue

        cf_sa = (r.get("cf_amministrazione_appaltante") or "").strip()
        if not cf_sa:
            continue

        # Capture entity metadata fallback
        if cf_sa not in sa_reg:
            sez = r.get("sezione_regionale") or ""
            if cf_sa in comune_by_cf:
                sa_reg[cf_sa] = comune_by_cf[cf_sa]["reg"]
            else:
                sa_reg[cf_sa] = norm_reg_anac(sez)
        if cf_sa not in sa_denom_fallback:
            sa_denom_fallback[cf_sa] = (r.get("denominazione_amministrazione_appaltante") or "").strip()
        if cf_sa not in sa_prov_fallback:
            sa_prov_fallback[cf_sa] = (r.get("provincia") or "").strip()

        obj_s = (r.get("oggetto_principale_contratto") or "").upper()
        obj_c = 0 if obj_s.startswith("LAV") else (1 if obj_s.startswith("SER") else 2)
        ogg_full = (r.get("oggetto_lotto") or r.get("oggetto_gara") or "").strip()
        ngara_raw = (r.get("numero_gara") or "").strip()
        mod_real = r.get("modalita_realizzazione") or ""
        cig_aq = r.get("cig_accordo_quadro") or ""
        sc_raw = r.get("tipo_scelta_contraente") or ""
        proc_c = classify_proc(sc_raw, mod_real, cig_aq, ngara_raw, ogg_full)
        if proc_c == 3 and ((cig_aq.strip() and cig_aq.strip().upper() != "ND") or "ACCORDO QUADRO" in mod_real.upper() or "CONVENZIONE" in mod_real.upper() or "DISCENDENTE" in mod_real.upper()):
            aq_excluded_cigs += 1
        mot_urg = (r.get("MOTIVO_URGENZA") or "").upper()
        urg = 1 if ("SOMMA URGENZA" in mot_urg or "ESTREMA URGENZA" in mot_urg) else 0
        pnrr = 1 if (r.get("FLAG_PNRR_PNC") or "").strip() == "1" else 0

        dp = (r.get("data_pubblicazione") or "").strip()[:10]
        ds = (r.get("data_scadenza_offerta") or "").strip()[:10]
        yr = 2025
        pub_ord = 0
        if len(dp) >= 4 and dp[:4].isdigit():
            yr = int(dp[:4])
        elif "2026" in fn:
            yr = 2026
        if len(dp) == 10:
            try:
                pub_ord = datetime.strptime(dp, "%Y-%m-%d").toordinal()
            except Exception:
                pub_ord = 0

        days_open = -1
        if proc_c == 2 and pub_ord > 0 and len(ds) == 10:
            try:
                d2_ord = datetime.strptime(ds, "%Y-%m-%d").toordinal()
                diff = d2_ord - pub_ord
                if 1 <= diff <= 365:
                    days_open = diff
            except Exception:
                pass

        ogg = ogg_full[:110]
        ngara_key = ngara_raw if ngara_raw else cig
        is_rec = is_recurring_commodity(r.get("cod_cpv"), ogg_full)
        cigs[cig] = (cf_sa, imp_i, obj_c, proc_c, urg, pnrr, days_open, yr, ogg, ngara_key, pub_ord, is_rec)
        n_kept += 1
    print(f"   {fn:30s} kept={n_kept:7,d} ({time.time()-t_f:.1f}s)", flush=True)

print(f"   Unique active CIGs (>= EUR 5k): {len(cigs):,} (raw scanned: {total_raw_rows:,}; AQ/Convention derived excluded from direct: {aq_excluded_cigs:,})", flush=True)


# ============================================================================
# 3. Pass 2: Join Aggiudicazioni (offerenti, ribasso, importo aggiudicazione)
# ============================================================================
agg_files = []
stor_agg = os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")
if os.path.exists(stor_agg):
    agg_files.append(stor_agg)
agg_files += sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicazioni_csv.zip")))
print(f"3. Joining {len(agg_files)} Aggiudicazioni archives...", flush=True)

# cig -> (imp_agg_int, num_off_int_or_neg1, ribasso_or_none)
agg_by_cig = {}
multilot_fixed_cigs = 0
for fp in agg_files:
    t_f = time.time()
    n_m = 0
    for r in iter_csv_zip(fp):
        cig = (r.get("cig") or "").strip()
        if cig not in cigs:
            continue
        ia = parse_float(r.get("importo_aggiudicazione"))
        imp_lot = cigs[cig][1]
        # Guard against BDNCP multi-lot bug where total tender amount is repeated on every small lot
        if ia is not None and 0 < ia <= 5e10:
            if ia > imp_lot * 1.25:
                use_imp = imp_lot
                multilot_fixed_cigs += 1
            else:
                use_imp = round(ia)
        else:
            use_imp = imp_lot
        no = parse_int(r.get("num_imprese_offerenti"))
        if no is None or no <= 0:
            no2 = parse_int(r.get("numero_offerte_ammesse"))
            if no2 is not None and no2 > 0:
                no = no2
        rib = parse_float(r.get("ribasso_aggiudicazione"))
        agg_by_cig[cig] = (
            use_imp,
            no if (no is not None and no > 0) else -1,
            round(rib, 2) if (rib is not None and -50 <= rib <= 100) else None,
        )
        n_m += 1
    print(f"   {os.path.basename(fp):36s} matched={n_m:7,d} ({time.time()-t_f:.1f}s)", flush=True)

print(f"   CIGs with aggiudicazione details: {len(agg_by_cig):,} (multi-lot inflated ia fixed: {multilot_fixed_cigs:,})", flush=True)


# ============================================================================
# 4. Pass 3: Join Aggiudicatari (winner CF / P.IVA & name)
# ============================================================================
agi_files = []
stor_agi = os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")
if os.path.exists(stor_agi):
    agi_files.append(stor_agi)
agi_files += sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicatari_csv.zip")))
print(f"4. Joining {len(agi_files)} Aggiudicatari archives...", flush=True)

# cig -> (cf_winner, denom_winner)  (keep primary winner per CIG to avoid double-counting RTI value)
winner_by_cig = {}
sup_names = {}
for fp in agi_files:
    t_f = time.time()
    n_m = 0
    for r in iter_csv_zip(fp):
        cig = (r.get("cig") or "").strip()
        if cig not in cigs:
            continue
        cf_w = (r.get("codice_fiscale") or "").strip().upper()
        den_w = (r.get("denominazione") or "").strip()
        if not cf_w:
            continue
        if den_w and (cf_w not in sup_names or len(den_w) > len(sup_names[cf_w])):
            sup_names[cf_w] = den_w
        # Prefer mandataria / monosoggettivo
        ruolo = (r.get("ruolo") or "").upper()
        if cig not in winner_by_cig or "MANDATARIA" in ruolo or "MONOSOGGETTIVO" in ruolo:
            winner_by_cig[cig] = cf_w
        n_m += 1
    print(f"   {os.path.basename(fp):36s} matched={n_m:7,d} ({time.time()-t_f:.1f}s)", flush=True)

print(f"   CIGs with winning supplier CF: {len(winner_by_cig):,} ({len(sup_names):,} unique suppliers)", flush=True)


# ============================================================================
# 5. Pass 4: Join Varianti, Fine-Contratto (proroghe) & Subappalti
# ============================================================================
print("5. Joining Varianti, Fine-Contratto (proroghe) & Subappalti...", flush=True)
var_files = []
if os.path.exists(os.path.join(ANAC_DIR, "varianti_csv.zip")):
    var_files.append(os.path.join(ANAC_DIR, "varianti_csv.zip"))
var_files += sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-varianti_csv.zip")))

var_by_cig = defaultdict(int)
for fp in var_files:
    for r in iter_csv_zip(fp):
        cig = (r.get("cig") or "").strip()
        if cig in cigs:
            var_by_cig[cig] += 1

pror_by_cig = {}
fc_path = os.path.join(ANAC_DIR, "fine-contratto_csv.zip")
if os.path.exists(fc_path):
    for r in iter_csv_zip(fc_path):
        cig = (r.get("cig") or "").strip()
        if cig in cigs:
            gp = parse_int(r.get("giorni_proroga"))
            if gp and gp > 0:
                pror_by_cig[cig] = max(pror_by_cig.get(cig, 0), gp)

sub_by_cig = defaultdict(int)
sub_path = os.path.join(ANAC_DIR, "subappalti_csv.zip")
if os.path.exists(sub_path):
    for r in iter_csv_zip(sub_path):
        cig = (r.get("cig") or "").strip()
        if cig in cigs:
            sub_by_cig[cig] += 1

print(f"   Matched: {len(var_by_cig):,} CIGs with varianti, {len(pror_by_cig):,} with proroghe, {len(sub_by_cig):,} with subappalti", flush=True)


# ============================================================================
# 6. Compute Entity-Level, Supplier-Level & Split-Contract Red Flags
# ============================================================================
print("6. Running 6 anti-corruption forensic detectors nationwide...", flush=True)

# Entity accumulators
ent_stats = defaultdict(lambda: {
    "cnt": 0, "eur": 0,
    "dirCnt": 0, "dirEur": 0,       # proc 0+1 (direct + neg without tender)
    "compCnt": 0, "compEur": 0,     # proc 2 (competitive)
    "compKnown": 0,                 # competitive >= 40k with known num_off
    "sbCnt": 0, "sbEur": 0,         # single bidding (num_off == 1) on comp >= 40k
    "sbZeroCnt": 0, "sbZeroEur": 0, # single bid + ribasso <= 1% on >= 150k
    "urgCnt": 0, "urgEur": 0,       # somma/estrema urgenza
    "pnrrCnt": 0, "pnrrEur": 0,
    "varCnt": 0, "varEur": 0,       # CIGs with >=1 variante
    "prorCnt": 0,                   # proroga >= 180 gg
    "flashCnt": 0, "flashEur": 0,   # competitive >= 150k with 1..10 days open
    "subCnt": 0,
    "winEur": 0, "winCnt": 0,
    "bySup": defaultdict(lambda: [0, 0]),  # cf_w -> [cnt, eur]
})

# Supplier accumulators
sup_stats = defaultdict(lambda: {
    "cnt": 0, "eur": 0,
    "dirCnt": 0, "dirEur": 0,
    "sbCnt": 0, "sbEur": 0,
    "urgCnt": 0, "urgEur": 0,
    "varCnt": 0,
    "splits": 0,
    "byEnt": defaultdict(lambda: [0, 0]),  # cf_sa -> [cnt, eur]
})

# Split-contract tracker: (cf_sa, cf_w, yr, obj_group) -> [cnt, sum_eur, max_eur, sample_ogg, sample_cig]
# obj_group: 0 = LAVORI (threshold 150k), 1 = SERVIZI/FORNITURE (threshold 140k)
split_acc = {}

# Notable individual red-flag CIG cases
case_candidates = []

nat_tot_cigs = len(cigs)
nat_tot_eur = 0
nat_dir_eur = 0
nat_sb_cnt = 0
nat_sb_eur = 0
nat_urg_cnt = 0
nat_urg_eur = 0
nat_var_cnt = 0
nat_flash_cnt = 0

for cig, (cf_sa, imp_lot, obj_c, proc_c, urg, pnrr, days_open, yr, ogg, ngara_key, pub_ord, is_rec) in cigs.items():
    agg = agg_by_cig.get(cig)
    imp = agg[0] if agg else imp_lot
    num_off = agg[1] if agg else -1
    rib = agg[2] if agg else None
    cf_w = winner_by_cig.get(cig)
    v_cnt = var_by_cig.get(cig, 0)
    pror = pror_by_cig.get(cig, 0)
    s_cnt = sub_by_cig.get(cig, 0)

    e = ent_stats[cf_sa]
    e["cnt"] += 1
    e["eur"] += imp
    nat_tot_eur += imp

    if proc_c in (0, 1):
        e["dirCnt"] += 1
        e["dirEur"] += imp
        nat_dir_eur += imp
    elif proc_c == 2:
        e["compCnt"] += 1
        e["compEur"] += imp
        if imp >= 40000 and num_off > 0:
            e["compKnown"] += 1
            if num_off == 1:
                e["sbCnt"] += 1
                e["sbEur"] += imp
                nat_sb_cnt += 1
                nat_sb_eur += imp
                if imp >= 150000 and rib is not None and 0.0 <= rib <= 1.0:
                    e["sbZeroCnt"] += 1
                    e["sbZeroEur"] += imp
                    if imp >= 500000:
                        case_candidates.append(("SINGLE_BID_ZERO_RIB", imp, cig, cf_sa, cf_w, f"Gara competitiva a 1 solo offerente con ribasso {rib:.2f}%", ogg))
        if imp >= 150000 and 1 <= days_open <= 10:
            e["flashCnt"] += 1
            e["flashEur"] += imp
            nat_flash_cnt += 1
            if imp >= 1000000:
                case_candidates.append(("BANDO_LAMPO", imp, cig, cf_sa, cf_w, f"Bando competitivo aperto solo {days_open} giorni", ogg))

    if urg:
        e["urgCnt"] += 1
        e["urgEur"] += imp
        nat_urg_cnt += 1
        nat_urg_eur += imp
        if imp >= 1000000:
            case_candidates.append(("SOMMA_URGENZA", imp, cig, cf_sa, cf_w, "Affidamento in Somma / Estrema Urgenza (deroga gara)", ogg))

    if pnrr:
        e["pnrrCnt"] += 1
        e["pnrrEur"] += imp
    if v_cnt > 0:
        e["varCnt"] += 1
        e["varEur"] += imp
        nat_var_cnt += 1
    if pror >= 180:
        e["prorCnt"] += 1
    if s_cnt > 0:
        e["subCnt"] += 1

    if cf_w:
        e["winEur"] += imp
        e["winCnt"] += 1
        bs = e["bySup"][cf_w]
        bs[0] += 1
        bs[1] += imp

        sp = sup_stats[cf_w]
        sp["cnt"] += 1
        sp["eur"] += imp
        if proc_c in (0, 1):
            sp["dirCnt"] += 1
            sp["dirEur"] += imp
        if proc_c == 2 and imp >= 40000 and num_off == 1:
            sp["sbCnt"] += 1
            sp["sbEur"] += imp
        if urg:
            sp["urgCnt"] += 1
            sp["urgEur"] += imp
        if v_cnt > 0:
            sp["varCnt"] += 1
        be = sp["byEnt"][cf_sa]
        be[0] += 1
        be[1] += imp

        # RF1: Split-contract detector (same entity + same supplier + same year, direct/no-tender under legal threshold)
        # Legal thresholds D.Lgs. 36/2023: € 150.000 Lavori, € 140.000 Servizi/Forniture
        # Excludes Framework Agreements / Conventions (proc_c == 3) and tracks distinct procedures (numero_gara),
        # threshold-hugging CIGs (>=80% threshold), date span, and recurring commodities (drugs/fuel/utilities).
        og = 0 if obj_c == 0 else 1
        thresh = 150000 if og == 0 else 140000
        near_cut = int(thresh * 0.80)  # €120k Lavori, €112k Servizi/Forniture
        if proc_c in (0, 1) and 15000 <= imp < thresh:
            sk = (cf_sa, cf_w, yr, og)
            is_near = 1 if imp >= near_cut else 0
            sa_rec = split_acc.get(sk)
            if sa_rec is None:
                split_acc[sk] = [1, imp, imp, ogg, cig, {ngara_key}, is_near, pub_ord, pub_ord, is_rec]
            else:
                sa_rec[0] += 1
                sa_rec[1] += imp
                sa_rec[5].add(ngara_key)
                sa_rec[6] += is_near
                if pub_ord > 0:
                    if sa_rec[7] == 0 or pub_ord < sa_rec[7]:
                        sa_rec[7] = pub_ord
                    if pub_ord > sa_rec[8]:
                        sa_rec[8] = pub_ord
                sa_rec[9] += is_rec
                if imp > sa_rec[2]:
                    sa_rec[2] = imp
                    sa_rec[3] = ogg
                    sa_rec[4] = cig

# Collect confirmed Split-Contract cases (require >=3 DISTINCT procedures/gare to exclude single multi-lot tenders)
ent_splits = defaultdict(list)       # cf_sa -> non-commodity (H+M) split dicts used for entity RF1 flag
ent_splits_all = defaultdict(list)   # cf_sa -> all confirmed splits
all_splits = []
splits_high = 0
splits_med = 0
splits_rec = 0
for (cf_sa, cf_w, yr, og), (cnt, tot, mx, ogg, scig, gare_set, near_cnt, min_ord, max_ord, rec_cnt) in split_acc.items():
    thresh = 150000 if og == 0 else 140000
    n_gare = len(gare_set)
    if n_gare >= 3 and tot > thresh * 1.15:  # strictly >=3 distinct procedures summing >115% of legal threshold
        span = (max_ord - min_ord) if (min_ord > 0 and max_ord >= min_ord) else -1
        is_comm = (rec_cnt * 2 >= cnt)  # >=50% CIGs are drugs/fuel/utilities
        if is_comm:
            tier = "R"
            splits_rec += 1
        elif (near_cnt >= 2) or (mx >= int(thresh * 0.85) and 0 <= span <= 180) or (og == 0 and tot >= 350000) or (near_cnt >= 1 and tot >= 450000):
            tier = "H"
            splits_high += 1
        else:
            tier = "M"
            splits_med += 1
        rec = {
            "cfSa": cf_sa,
            "cfW": cf_w,
            "yr": yr,
            "og": "Lavori" if og == 0 else "Servizi/Forn.",
            "cnt": cnt,
            "ng": n_gare,
            "tot": tot,
            "max": mx,
            "near": near_cnt,
            "span": span,
            "tier": tier,
            "ogg": ogg,
            "cig": scig,
        }
        ent_splits_all[cf_sa].append(rec)
        all_splits.append(rec)
        if tier != "R":
            ent_splits[cf_sa].append(rec)
            sup_stats[cf_w]["splits"] += 1

tier_rank = {"H": 2, "M": 1, "R": 0}
all_splits.sort(key=lambda x: (tier_rank[x["tier"]], x["near"], x["tot"]), reverse=True)
print(f"   Confirmed Split-Contract alerts (RF1): {len(all_splits):,} total -> High={splits_high:,}, Med={splits_med:,}, Recurring(Drugs/Fuel/Util)={splits_rec:,} across {len(ent_splits):,} clean entities", flush=True)


# Helper to get clean entity metadata
def get_entity_info(cf):
    if cf in comune_by_cf:
        cm = comune_by_cf[cf]
        return cm["ente"], "COMUNE", cm["reg"], cm["sigla"] or cm["prov"], cm["id"]
    sm = sa_meta.get(cf)
    denom = (sm[0] if sm and sm[0] else sa_denom_fallback.get(cf, cf))
    prov = (sm[1] if sm and sm[1] else sa_prov_fallback.get(cf, ""))
    ng = sm[2] if sm else ""
    ih = sm[3] if sm else False
    pt = sm[4] if sm else False
    typ = classify_entity_type(cf, denom, ng, ih, pt, comune_cfs)
    reg = sa_reg.get(cf, "NAZIONALE / CENTRALE")
    return denom, typ, reg, prov, ""


# Score every entity on the 6 anti-corruption red flags
# Mask bits: 1=RF1_split, 2=RF2_singleBid, 4=RF3_monopoly, 8=RF4_urgency, 16=RF5_varianti, 32=RF6_flashOrDirect
entity_records = []
by_comune = {}
rf_counts = defaultdict(int)
type_counts = defaultdict(int)

for cf_sa, e in ent_stats.items():
    denom, typ, reg, prov, com_id = get_entity_info(cf_sa)
    type_counts[typ] += 1

    dir_pct = round(100.0 * e["dirEur"] / max(e["eur"], 1), 1)
    sb_pct = round(100.0 * e["sbCnt"] / max(e["compKnown"], 1), 1) if e["compKnown"] >= 3 else 0.0

    # Top supplier concentration
    top_sup_cf, top_sup_cnt, top_sup_eur, top_sup_pct = "", 0, 0, 0.0
    top3_sups = []
    if e["bySup"]:
        ranked_s = sorted(e["bySup"].items(), key=lambda x: x[1][1], reverse=True)
        top_sup_cf = ranked_s[0][0]
        top_sup_cnt, top_sup_eur = ranked_s[0][1]
        top_sup_pct = round(100.0 * top_sup_eur / max(e["winEur"], 1), 1)
        for scf, (scnt, seur) in ranked_s[:3]:
            top3_sups.append([scf, sup_names.get(scf, scf)[:55], scnt, seur, round(100.0 * seur / max(e["winEur"], 1), 1)])

    sp_list = sorted(ent_splits.get(cf_sa, []), key=lambda x: x["tot"], reverse=True)
    sp_cnt = len(sp_list)
    sp_eur = sum(x["tot"] for x in sp_list)

    mask = 0
    score = 0
    if sp_cnt > 0:
        mask |= 1; score += 3; rf_counts["rf1_split"] += 1
    if e["sbCnt"] >= 3 and sb_pct >= 40.0 and e["sbEur"] >= 500000:
        mask |= 2; score += 3; rf_counts["rf2_singleBid"] += 1
    elif e["sbZeroCnt"] >= 2 and e["sbZeroEur"] >= 500000:
        mask |= 2; score += 2; rf_counts["rf2_singleBid"] += 1
    if e["winEur"] >= 1000000 and e["winCnt"] >= 5 and top_sup_pct >= 45.0 and top_sup_cnt >= 3 and top_sup_eur >= 500000:
        mask |= 4; score += 2; rf_counts["rf3_monopoly"] += 1
    if e["urgEur"] >= 500000 or (e["urgCnt"] >= 3 and e["urgEur"] >= 200000):
        mask |= 8; score += 2; rf_counts["rf4_urgency"] += 1
    if e["varCnt"] >= 5 or e["prorCnt"] >= 3:
        mask |= 16; score += 1; rf_counts["rf5_varianti"] += 1
    if (e["flashCnt"] >= 2 and e["flashEur"] >= 500000) or (dir_pct >= 80.0 and e["dirEur"] >= 2000000 and e["cnt"] >= 10):
        mask |= 32; score += 1; rf_counts["rf6_flashDirect"] += 1

    # Save compact summary for ALL 7,896 Comuni
    if com_id:
        # [cnt, eur, dirPct, sbCnt, sbPct, spCnt, spEur, urgEur, varCnt, topSupName, topSupPct, mask, score]
        by_comune[com_id] = [
            e["cnt"], e["eur"], dir_pct, e["sbCnt"], sb_pct,
            sp_cnt, sp_eur, e["urgEur"], e["varCnt"],
            sup_names.get(top_sup_cf, top_sup_cf)[:45] if top_sup_cf else "",
            top_sup_pct, mask, score
        ]

    # Candidate for national Radar Appalti entity table (all public entity types!)
    if score > 0 or e["eur"] >= 5000000:
        entity_records.append({
            "cf": cf_sa,
            "n": denom[:75],
            "t": typ,
            "r": reg,
            "p": prov[:22],
            "cid": com_id,
            "cnt": e["cnt"],
            "eur": e["eur"],
            "dPct": dir_pct,
            "dEur": e["dirEur"],
            "sbC": e["sbCnt"],
            "sbE": e["sbEur"],
            "sbP": sb_pct,
            "sbZ": e["sbZeroCnt"],
            "spC": sp_cnt,
            "spE": sp_eur,
            "uC": e["urgCnt"],
            "uE": e["urgEur"],
            "vC": e["varCnt"],
            "fC": e["flashCnt"],
            "pnrr": e["pnrrEur"],
            "t1N": sup_names.get(top_sup_cf, top_sup_cf)[:45] if top_sup_cf else "",
            "t1P": top_sup_pct,
            "top3": top3_sups,
            "spEx": [[x["cfW"], sup_names.get(x["cfW"], x["cfW"])[:42], x["yr"], x["og"], x["cnt"], x["tot"], x["max"], x["ogg"][:65]] for x in sp_list[:3]],
            "mask": mask,
            "sc": score,
        })

# Keep Top 1,500 most critical / highest-volume public entities nationwide
entity_records.sort(key=lambda x: (x["sc"], x["spE"] + x["sbE"] + x["uE"], x["eur"]), reverse=True)
top_entities = entity_records[:1500]

# Build Top 600 Split-Contract alerts (prioritizing High-priority pure splits, Comuni & Lavori, plus recurring sample)
def fmt_split_rec(s):
    d_sa, t_sa, r_sa, p_sa, cid = get_entity_info(s["cfSa"])
    return {
        "cfSa": s["cfSa"], "sa": d_sa[:65], "t": t_sa, "r": r_sa, "p": p_sa[:18], "cid": cid,
        "cfW": s["cfW"], "w": sup_names.get(s["cfW"], s["cfW"])[:55],
        "yr": s["yr"], "og": s["og"], "cnt": s["cnt"], "ng": s["ng"], "tot": s["tot"], "max": s["max"],
        "near": s["near"], "span": s["span"], "tier": s["tier"],
        "ogg": s["ogg"][:80], "cig": s["cig"]
    }

top_splits = []
seen_sp_keys = set()
def add_split_batch(candidates, limit):
    added = 0
    for s in candidates:
        if added >= limit:
            break
        k = (s["cfSa"], s["cfW"], s["yr"], s["og"])
        if k in seen_sp_keys:
            continue
        seen_sp_keys.add(k)
        top_splits.append(fmt_split_rec(s))
        added += 1

# 1) Top 350 High-priority pure splits (threshold-hugging / fast bursts / lavori, non-commodity)
high_only = [s for s in all_splits if s["tier"] == "H"]
high_by_tot = sorted(high_only, key=lambda x: (x["near"] >= 2, x["tot"]), reverse=True)
add_split_batch(high_by_tot, 300)
# 2) Guarantee top 120 COMUNE splits (H + M) and top 80 LAVORI splits (H + M)
comune_clean = sorted([s for s in all_splits if s["tier"] != "R" and s["cfSa"] in comune_cfs], key=lambda x: (tier_rank[x["tier"]], x["near"], x["tot"]), reverse=True)
add_split_batch(comune_clean, 120)
lavori_clean = sorted([s for s in all_splits if s["tier"] != "R" and s["og"] == "Lavori"], key=lambda x: (tier_rank[x["tier"]], x["near"], x["tot"]), reverse=True)
add_split_batch(lavori_clean, 80)
# 3) Fill remaining up to 540 with Med/High clean splits by total EUR
clean_rest = sorted([s for s in all_splits if s["tier"] != "R"], key=lambda x: (tier_rank[x["tier"]], x["tot"]), reverse=True)
add_split_batch(clean_rest, max(0, 540 - len(top_splits)))
# 4) Include top 60 recurring commodity clusters (drugs/fuel/utilities) tagged 'R' for full transparency
rec_only = sorted([s for s in all_splits if s["tier"] == "R"], key=lambda x: x["tot"], reverse=True)
add_split_batch(rec_only, 60)
top_splits.sort(key=lambda x: (tier_rank[x["tier"]], x["near"] >= 2, x["tot"]), reverse=True)

# Build Top 800 Suppliers (Imprese / P.IVA) ranked by risk + direct/single-bid exposure
sup_records = []
for cf_w, sp in sup_stats.items():
    if sp["eur"] < 250000 and sp["splits"] == 0:
        continue
    d_pct = round(100.0 * sp["dirEur"] / max(sp["eur"], 1), 1)
    n_ents = len(sp["byEnt"])
    top_ents = sorted(sp["byEnt"].items(), key=lambda x: x[1][1], reverse=True)[:3]
    top_e_list = []
    for ecf, (ecnt, eeur) in top_ents:
        ed, et, er, _, _ = get_entity_info(ecf)
        top_e_list.append([ecf, ed[:50], et, er, ecnt, eeur])
    s_risk = sp["splits"] * 4 + (3 if sp["sbCnt"] >= 3 else (1 if sp["sbCnt"] >= 1 else 0)) + (2 if sp["urgEur"] >= 500000 else 0) + (2 if d_pct >= 75 and sp["dirEur"] >= 1000000 else 0)
    sup_records.append({
        "cf": cf_w,
        "n": sup_names.get(cf_w, cf_w)[:65],
        "cnt": sp["cnt"],
        "eur": sp["eur"],
        "ents": n_ents,
        "dEur": sp["dirEur"],
        "dPct": d_pct,
        "sbC": sp["sbCnt"],
        "sbE": sp["sbEur"],
        "uE": sp["urgEur"],
        "vC": sp["varCnt"],
        "sp": sp["splits"],
        "sc": s_risk,
        "topE": top_e_list,
    })

sup_records.sort(key=lambda x: (x["sp"], x["sc"], x["dirEur" if "dirEur" in x else "dEur"], x["eur"]), reverse=True)
# Mix top 500 highest-risk suppliers + top 300 largest-volume suppliers (deduplicated)
seen_sup = set()
top_suppliers = []
for r in sup_records[:500]:
    seen_sup.add(r["cf"]); top_suppliers.append(r)
for r in sorted(sup_records, key=lambda x: x["eur"], reverse=True):
    if len(top_suppliers) >= 800:
        break
    if r["cf"] not in seen_sup:
        seen_sup.add(r["cf"]); top_suppliers.append(r)

# Build Top 150 individual red-flag CIG cases (balanced across categories)
case_candidates.sort(key=lambda x: x[1], reverse=True)
top_cases = []
cat_quota = defaultdict(int)
for cat, imp, cig, cf_sa, cf_w, reason, ogg in case_candidates:
    if cat_quota[cat] >= 60:
        continue
    cat_quota[cat] += 1
    d_sa, t_sa, r_sa, p_sa, cid = get_entity_info(cf_sa)
    top_cases.append({
        "cat": cat, "imp": imp, "cig": cig,
        "cfSa": cf_sa, "sa": d_sa[:60], "t": t_sa, "r": r_sa, "cid": cid,
        "w": sup_names.get(cf_w, cf_w)[:50] if cf_w else "—",
        "why": reason, "ogg": ogg[:90]
    })
    if len(top_cases) >= 150:
        break

meta = {
    "source": "ANAC BDNCP Open Data (CC BY 4.0) — CIG, Aggiudicazioni, Aggiudicatari, Varianti, Fine-Contratto, Subappalti (2025–2026)",
    "cigFiles": len(cig_files),
    "rawRowsScanned": total_raw_rows,
    "allCigs": total_cigs_all_values,
    "allEur": total_eur_all_values,
    "analyzedCigs": nat_tot_cigs,
    "analyzedEur": nat_tot_eur,
    "dirEur": nat_dir_eur,
    "dirPct": round(100.0 * nat_dir_eur / max(nat_tot_eur, 1), 1),
    "entitiesTotal": len(ent_stats),
    "comuniMatched": len(by_comune),
    "suppliersTotal": len(sup_stats),
    "splitsTotal": splits_high + splits_med,
    "splitsAllRaw": len(all_splits),
    "splitsHigh": splits_high,
    "splitsMed": splits_med,
    "splitsRec": splits_rec,
    "aqExcludedCigs": aq_excluded_cigs,
    "multilotFixedCigs": multilot_fixed_cigs,
    "sbCigs": nat_sb_cnt,
    "sbEur": nat_sb_eur,
    "urgCigs": nat_urg_cnt,
    "urgEur": nat_urg_eur,
    "varCigs": nat_var_cnt,
    "flashCigs": nat_flash_cnt,
    "rfEntityCounts": dict(rf_counts),
    "entityTypes": dict(type_counts),
}

radar_obj = {
    "meta": meta,
    "byComune": by_comune,
    "entities": top_entities,
    "splits": top_splits,
    "suppliers": top_suppliers,
    "cases": top_cases,
}

out_js = os.path.join(APP_DIR, "anac_radar.js")
with open(out_js, "w", encoding="utf-8") as f:
    f.write("window.ANAC_RADAR = ")
    json.dump(radar_obj, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

summary_path = os.path.join(BASE_DIR, "data", "anac_forensics_summary.json")
with open(summary_path, "w", encoding="utf-8") as f:
    json.dump({"meta": meta, "top15Entities": top_entities[:15], "top15Splits": top_splits[:15], "top15Suppliers": top_suppliers[:15]}, f, ensure_ascii=False, indent=2)

print(f"\nDONE in {time.time()-t0:.1f}s -> {out_js} ({os.path.getsize(out_js)/1e6:.2f} MB)", flush=True)
print("=== NATIONAL ANAC BDNCP 2025-2026 FORENSIC SUMMARY ===")
print(json.dumps(meta, indent=2, ensure_ascii=False))
print("\n=== TOP 15 HIGH-PRIORITY SPLIT-CONTRACT ALERTS (FRAZIONAMENTO SOTTO SOGLIA PURO) ===")
for x in top_splits[:15]:
    sp_s = f" in {x['span']}gg" if x['span'] >= 0 else ""
    print(f"  [tier={x['tier']} near={x['near']} {x['t']}] {x['sa']} ({x['r']}) -> {x['w']} ({x['cfW']}): {x['cnt']} CIG ({x['ng']} gare{sp_s}) nel {x['yr']} = EUR {x['tot']:,} (max EUR {x['max']:,}) | {x['ogg'][:55]}")
print("\n=== TOP 10 HIGHEST-RISK PUBLIC ENTITIES (ALL SECTORS) ===")
for x in top_entities[:10]:
    print(f"  [score={x['sc']} {x['t']}] {x['n']} ({x['r']}): EUR {x['eur']:,} | Dir {x['dPct']}% | SB {x['sbC']} ({x['sbP']}%) | Splits {x['spC']} (EUR {x['spE']:,}) | Urg EUR {x['uE']:,}")
