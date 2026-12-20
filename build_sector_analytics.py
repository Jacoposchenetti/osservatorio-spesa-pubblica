"""
Build Settori & Materie analytics across ALL 2,995,517 ANAC BDNCP 2025-2026 CIGs (>= EUR 5,000).
Classifies every contract into 12 civic thematic sectors (using EU CPV codes + clean anti-noise lexical rules),
including dedicated 'Psicologia & Salute Mentale', 'Sanita & Farmaci', 'Sociale & Minori', 'Scuola', 'Edilizia',
'Rifiuti', 'Informatica', 'Cultura', 'Consulenze', 'Pulizie & Servizi', 'Trasporti', 'Energia'.

Applies the exact same forensic anti-false-positive rules as analyze_anac_forensics.py:
  - Excludes Framework Agreements / Conventions (cig_accordo_quadro / modalita_realizzazione) from direct no-tender & RF1
  - Fixes BDNCP multi-lot inflated importo_aggiudicazione (> 1.25 * importo_lotto)
  - Requires >= 3 distinct procedures (numero_gara) for RF1 split-contract clusters

Output:
  - app/sectors.js (window.ANAC_SECTORS, ~300 KB compact static payload for offline + GitHub Pages)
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

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")

t0 = time.time()

SECTORS = [
    {
        "id": "PSICOLOGIA",
        "name": "Psicologia & Salute Mentale",
        "short": "Psicologia & Salute Mentale",
        "desc": "Servizi psicologici, psicoterapia, psichiatria/CSM, neuropsichiatria infantile, comunità terapeutiche, SerD, sportelli d'ascolto e consultori (CPV 85121270 + oggetti sanitari/sociali puliti).",
    },
    {
        "id": "SANITA",
        "name": "Sanità, Farmaci & Dispositivi",
        "short": "Sanità & Farmaci",
        "desc": "Farmaci, dispositivi medici, apparecchiature ospedaliere, diagnostica, servizi sanitari clinici e infermieristici (CPV 33*, 851*, 852*).",
    },
    {
        "id": "SOCIALE",
        "name": "Sociale, Minori, Disabilità & Anziani",
        "short": "Sociale & Welfare",
        "desc": "Assistenza domiciliare, RSA/case di riposo, comunità minori, servizi socio-educativi, disabilità e accoglienza (CPV 853*).",
    },
    {
        "id": "SCUOLA",
        "name": "Scuola, Formazione & Mense Scolastiche",
        "short": "Scuola & Istruzione",
        "desc": "Servizi educativi, nidi, formazione, refezione scolastica e trasporto scolastico (CPV 80*, 555231*).",
    },
    {
        "id": "EDILIZIA",
        "name": "Edilizia, Strade & Lavori Pubblici",
        "short": "Edilizia & Lavori",
        "desc": "Costruzione, manutenzione stradale, edilizia scolastica/sanitaria, impianti e opere pubbliche (CPV 45* / Lavori).",
    },
    {
        "id": "RIFIUTI",
        "name": "Rifiuti, Igiene Urbana & Ambiente",
        "short": "Rifiuti & Ambiente",
        "desc": "Raccolta differenziata, trattamento FORSU/rifiuti, spazzamento, depurazione e bonifiche ambientali (CPV 904*–907*).",
    },
    {
        "id": "DIGITALE",
        "name": "Informatica, Cloud & Telecomunicazioni",
        "short": "Informatica & Cloud",
        "desc": "Software, servizi cloud/IT, cybersecurity, hardware, digitalizzazione PA e telecomunicazioni (CPV 72*, 48*, 302*, 642*).",
    },
    {
        "id": "CULTURA",
        "name": "Cultura, Eventi, Sport & Comunicazione",
        "short": "Cultura, Eventi & Media",
        "desc": "Musei, biblioteche, spettacoli, impianti sportivi, eventi, promozione turistica e campagne pubblicitarie (CPV 92*, 7934*, 7995*).",
    },
    {
        "id": "CONSULENZE",
        "name": "Consulenze, Progettazione & Legale",
        "short": "Consulenze & Ingegneria",
        "desc": "Progettazione architettonica/ingegneristica, direzione lavori, servizi legali, revisione e consulenza gestionale (CPV 71*, 791*, 792*, 794*).",
    },
    {
        "id": "PULIZIE",
        "name": "Pulizie, Vigilanza & Ristorazione",
        "short": "Pulizie, Vigilanza & Mense",
        "desc": "Pulizie e sanificazione, vigilanza armata/portierato, ristorazione collettiva, catering e accoglienza alberghiera (CPV 909*, 797*, 55*).",
    },
    {
        "id": "TRASPORTI",
        "name": "Trasporti, Veicoli & Mobilità",
        "short": "Trasporti & Veicoli",
        "desc": "Trasporto pubblico locale, noleggio bus, acquisto/manutenzione veicoli, ferrovie e logistica (CPV 60*, 34*).",
    },
    {
        "id": "ENERGIA",
        "name": "Energia, Acqua, Gas & Carburanti",
        "short": "Energia & Carburanti",
        "desc": "Fornitura elettricità, gas naturale, servizio idrico, gasolio e carburanti autotrazione (CPV 09*, 65*).",
    },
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

AQ_OBJ_MARKERS = (
    "ADESIONE AD ACCORDO QUADRO", "ADESIONE ALL'ACCORDO QUADRO", "ADESIONE ACCORDO QUADRO",
    "ADESIONE A CONVENZIONE", "ADESIONE ALLA CONVENZIONE", "ADESIONE CONVENZIONE",
    "CONTRATTO APPLICATIVO", "ORDINE DERIVATO", "ORDINATIVO DI FORNITURA",
    "CONVENZIONE CONSIP", "CONVENZIONE INTERCENT", "CONVENZIONE ARIA",
    "CONVENZIONE ESTAR", "CONVENZIONE SORESA", "CONVENZIONE SCR",
)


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


def classify_proc(sc, mod_real, cig_aq, ngara, ogg):
    u = (sc or "").upper().strip()
    m = (mod_real or "").upper().strip()
    aq = (cig_aq or "").strip().upper()
    ng = (ngara or "").upper().strip()
    og = (ogg or "").upper()
    if (aq and aq != "ND") or "ACCORDO QUADRO" in m or "CONVENZIONE" in m or "DISCENDENTE" in m:
        return 3
    if ng.startswith("CONSIP_ORDINE") or not u or u == "ND":
        return 3
    if "ACCORDO QUADRO" in u or "CONVENZIONE" in u or "IN HOUSE" in u:
        return 3
    if any(k in og for k in AQ_OBJ_MARKERS):
        return 3
    if u == "AFFIDAMENTO DIRETTO" or "COTTIMO FIDUCIARIO" in u:
        return 0
    if "SENZA PREVIA PUBBLICAZIONE" in u or "SENZA PREVIA INDIZIONE" in u:
        return 1
    if any(k in u for k in ("PROCEDURA APERTA", "PROCEDURA RISTRETTA", "PREVIA PUBBLICAZIONE", "PREVIA INDIZIONE", "SOTTO SOGLIA", "PROCEDURA DI GARA", "COMPETITIVA", "DIALOGO", "SELETTIVA")):
        return 2
    return 3


def classify_sector(cpv, obj_c, ogg):
    c = (cpv or "").strip()
    og_u = (ogg or "").upper()

    # 1. Psicologia & Salute Mentale (strict anti-noise: never buildings/cleaning/furniture)
    if c.startswith("8512127"):
        return "PSICOLOGIA"
    if obj_c != 0 and not any(c.startswith(p) for p in PSY_NOISE_CPV):
        if PSY_RE.search(og_u) and not any(nk in og_u for nk in PSY_NOISE_OBJ):
            return "PSICOLOGIA"

    # 2. Clean CPV-based classification
    if c.startswith("33") or c.startswith("851") or c.startswith("852"):
        return "SANITA"
    if c.startswith("853") or c.startswith("850"):
        return "SOCIALE"
    if c.startswith("80") or c.startswith("555231") or c.startswith("55524") or (c.startswith("6013") and "SCOLAST" in og_u):
        return "SCUOLA"
    if c.startswith("45") or obj_c == 0:
        return "EDILIZIA"
    if c.startswith("905") or c.startswith("906") or c.startswith("907") or c.startswith("904"):
        return "RIFIUTI"
    if c.startswith("72") or c.startswith("48") or c.startswith("302") or c.startswith("642"):
        return "DIGITALE"
    if c.startswith("92") or c.startswith("7934") or c.startswith("7995"):
        return "CULTURA"
    if c.startswith("71") or c.startswith("791") or c.startswith("792") or c.startswith("794"):
        return "CONSULENZE"
    if c.startswith("909") or c.startswith("797") or c.startswith("55") or c.startswith("983") or c.startswith("631"):
        return "PULIZIE"
    if c.startswith("60") or c.startswith("34"):
        return "TRASPORTI"
    if c.startswith("09") or c.startswith("65"):
        return "ENERGIA"
    return None


def iter_csv_zip(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems: return
        with z.open(mems[0]) as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace", newline=""), delimiter=";")


print("1. Loading registries (Comuni, IndicePA, ANAC SA)...", flush=True)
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
sa_path = os.path.join(ANAC_DIR, "stazioni-appaltanti_csv.zip")
if os.path.exists(sa_path):
    for r in iter_csv_zip(sa_path):
        cf = (r.get("codice_fiscale") or "").strip().upper()
        if cf and r.get("denominazione"):
            sa_denom[cf] = r["denominazione"].strip()

print("2. Scanning 21 CIG archives (2025-2026) into 12 thematic sectors...", flush=True)
cig_files = sorted(glob.glob(os.path.join(ANAC_DIR, "cig_csv_2025_*.zip"))) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip")))

# cig -> (sec, cf_sa, imp_i, obj_c, proc_c, urg, yr, ogg_short, ngara_key, pub_ord)
cigs = {}
sa_reg = {}
for fp in cig_files:
    fn = os.path.basename(fp)
    t_f = time.time()
    n_k = 0
    for r in iter_csv_zip(fp):
        if r.get("flag_prevalente") == "0": continue
        st = (r.get("stato") or "").upper()
        if "CANCELLAT" in st or (r.get("DATA_CANCELLAZIONE") or "").strip(): continue
        cig = (r.get("cig") or "").strip()
        if not cig: continue
        imp = parse_float(r.get("importo_lotto"))
        if imp is None or imp < 5000 or imp > 5e10: continue
        cf_sa = (r.get("cf_amministrazione_appaltante") or "").strip().upper()
        if not cf_sa: continue

        obj_s = (r.get("oggetto_principale_contratto") or "").upper()
        obj_c = 0 if obj_s.startswith("LAV") else (1 if obj_s.startswith("SER") else 2)
        ogg_full = (r.get("oggetto_lotto") or r.get("oggetto_gara") or "").strip()
        sec = classify_sector(r.get("cod_cpv"), obj_c, ogg_full)
        if not sec:
            continue

        if cf_sa not in sa_reg:
            if cf_sa in comune_by_cf:
                sa_reg[cf_sa] = comune_by_cf[cf_sa]["reg"]
            else:
                sa_reg[cf_sa] = norm_reg_anac(r.get("sezione_regionale"))
        if cf_sa not in sa_denom:
            sa_denom[cf_sa] = (r.get("denominazione_amministrazione_appaltante") or cf_sa).strip()

        ngara_raw = (r.get("numero_gara") or "").strip()
        proc_c = classify_proc(r.get("tipo_scelta_contraente"), r.get("modalita_realizzazione"), r.get("cig_accordo_quadro"), ngara_raw, ogg_full)
        mot_urg = (r.get("MOTIVO_URGENZA") or "").upper()
        urg = 1 if ("SOMMA URGENZA" in mot_urg or "ESTREMA URGENZA" in mot_urg) else 0
        dp = (r.get("data_pubblicazione") or "").strip()[:10]
        yr = int(dp[:4]) if (len(dp) >= 4 and dp[:4].isdigit()) else (2026 if "2026" in fn else 2025)
        pub_ord = 0
        if len(dp) == 10:
            try: pub_ord = datetime.strptime(dp, "%Y-%m-%d").toordinal()
            except Exception: pub_ord = 0

        cigs[cig] = (sec, cf_sa, round(imp), obj_c, proc_c, urg, yr, ogg_full[:110], ngara_raw or cig, pub_ord)
        n_k += 1
    print(f"   {fn:30s} classified={n_k:7,d} ({time.time()-t_f:.1f}s)", flush=True)

print(f"   Classified CIGs across 12 sectors: {len(cigs):,}", flush=True)

print("3. Joining Aggiudicazioni, Aggiudicatari & Varianti...", flush=True)
agg_files = ([os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicazioni_csv.zip")))
agg_by_cig = {}
for fp in agg_files:
    for r in iter_csv_zip(fp):
        cig = (r.get("cig") or "").strip()
        if cig not in cigs: continue
        imp_lot = cigs[cig][2]
        ia = parse_float(r.get("importo_aggiudicazione"))
        use_imp = imp_lot if (ia is None or ia <= 0 or ia > 5e10 or ia > imp_lot * 1.25) else round(ia)
        no = parse_int(r.get("num_imprese_offerenti"))
        if no is None or no <= 0:
            no2 = parse_int(r.get("numero_offerte_ammesse"))
            if no2 and no2 > 0: no = no2
        rib = parse_float(r.get("ribasso_aggiudicazione"))
        agg_by_cig[cig] = (use_imp, no if (no and no > 0) else -1, round(rib, 2) if (rib is not None and -50 <= rib <= 100) else None)

agi_files = ([os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicatari_csv.zip")))
winner_by_cig = {}
sup_names = {}
for fp in agi_files:
    for r in iter_csv_zip(fp):
        cig = (r.get("cig") or "").strip()
        if cig not in cigs: continue
        cf_w = (r.get("codice_fiscale") or "").strip().upper()
        if not cf_w: continue
        den_w = (r.get("denominazione") or "").strip()
        if den_w and (cf_w not in sup_names or len(den_w) > len(sup_names[cf_w])):
            sup_names[cf_w] = den_w
        ruolo = (r.get("ruolo") or "").upper()
        if cig not in winner_by_cig or "MANDATARIA" in ruolo or "MONOSOGGETTIVO" in ruolo:
            winner_by_cig[cig] = cf_w

var_files = ([os.path.join(ANAC_DIR, "varianti_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "varianti_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-varianti_csv.zip")))
var_cigs = set()
for fp in var_files:
    for r in iter_csv_zip(fp):
        cig = (r.get("cig") or "").strip()
        if cig in cigs:
            var_cigs.add(cig)

print("4. Aggregating sector KPIs, regions, entities, suppliers, RF1 splits & top cases...", flush=True)
sec_stats = {s["id"]: {
    "cigs": 0, "eur": 0, "dirCnt": 0, "dirEur": 0,
    "compKnown": 0, "sbCnt": 0, "sbEur": 0,
    "urgCnt": 0, "urgEur": 0, "varCnt": 0,
    "byReg": defaultdict(lambda: [0, 0, 0, 0, 0]),  # [cnt, eur, dirEur, sbCnt, compKnown]
    "byEnt": defaultdict(lambda: [0, 0, 0, 0, 0]),  # [cnt, eur, dirEur, sbCnt, compKnown]
    "bySup": defaultdict(lambda: [0, 0, 0, 0, defaultdict(int)]),  # [cnt, eur, dirEur, sbCnt, ent_eur_map]
    "splitAcc": {},  # (cf_sa, cf_w, yr, og) -> [cnt, tot, mx, ogg, scig, gare_set, near, min_o, max_o]
    "cands": [],     # (priority, imp, cig, cf_sa, cf_w, proc_c, tag, yr, ogg)
} for s in SECTORS}

for cig, (sec, cf_sa, imp_lot, obj_c, proc_c, urg, yr, ogg, ngara_key, pub_ord) in cigs.items():
    st = sec_stats[sec]
    agg = agg_by_cig.get(cig)
    imp = agg[0] if agg else imp_lot
    num_off = agg[1] if agg else -1
    rib = agg[2] if agg else None
    cf_w = winner_by_cig.get(cig)
    has_var = 1 if cig in var_cigs else 0
    reg = sa_reg.get(cf_sa, "NAZIONALE / CENTRALE")

    st["cigs"] += 1
    st["eur"] += imp
    br = st["byReg"][reg]
    br[0] += 1; br[1] += imp
    be = st["byEnt"][cf_sa]
    be[0] += 1; be[1] += imp

    is_dir = proc_c in (0, 1)
    is_sb = False
    if is_dir:
        st["dirCnt"] += 1; st["dirEur"] += imp
        br[2] += imp; be[2] += imp
    elif proc_c == 2 and imp >= 40000 and num_off > 0:
        st["compKnown"] += 1; br[4] += 1; be[4] += 1
        if num_off == 1:
            is_sb = True
            st["sbCnt"] += 1; st["sbEur"] += imp
            br[3] += 1; be[3] += 1

    if urg:
        st["urgCnt"] += 1; st["urgEur"] += imp
    if has_var:
        st["varCnt"] += 1

    if cf_w:
        bs = st["bySup"][cf_w]
        bs[0] += 1; bs[1] += imp
        if is_dir: bs[2] += imp
        if is_sb: bs[3] += 1
        bs[4][cf_sa] += imp

        og = 0 if obj_c == 0 else 1
        thresh = 150000 if og == 0 else 140000
        near_cut = int(thresh * 0.80)
        if is_dir and 15000 <= imp < thresh:
            sk = (cf_sa, cf_w, yr, og)
            is_near = 1 if imp >= near_cut else 0
            rec = st["splitAcc"].get(sk)
            if rec is None:
                st["splitAcc"][sk] = [1, imp, imp, ogg, cig, {ngara_key}, is_near, pub_ord, pub_ord]
            else:
                rec[0] += 1; rec[1] += imp; rec[5].add(ngara_key); rec[6] += is_near
                if pub_ord > 0:
                    if rec[7] == 0 or pub_ord < rec[7]: rec[7] = pub_ord
                    if pub_ord > rec[8]: rec[8] = pub_ord
                if imp > rec[2]:
                    rec[2] = imp; rec[3] = ogg; rec[4] = cig

    # Candidate notable/anomalous contracts for this sector
    thresh_s = 150000 if obj_c == 0 else 140000
    tag = None
    prio = 0
    if is_sb and imp >= 150000 and rib is not None and 0 <= rib <= 1.0:
        tag = f"1-Offerente (rib. {rib:.1f}%)"; prio = 5
    elif is_sb and imp >= (100000 if sec == "PSICOLOGIA" else 500000):
        tag = "Gara a 1 offerente"; prio = 4
    elif urg and imp >= (50000 if sec == "PSICOLOGIA" else 300000):
        tag = "Somma / Estrema Urgenza"; prio = 4
    elif is_dir and int(thresh_s * 0.85) <= imp < thresh_s:
        tag = "Diretto a ridosso soglia"; prio = 3
    elif has_var and imp >= (100000 if sec == "PSICOLOGIA" else 1000000):
        tag = "Contratto con variante"; prio = 2
    elif imp >= (400000 if sec == "PSICOLOGIA" else 5000000):
        tag = "Grande appalto"; prio = 1

    if tag:
        st["cands"].append((prio, imp, cig, cf_sa, cf_w or "", proc_c, tag, yr, ogg))

# Resolve entity info helper
ent_cache = {}
def resolve_ent(cf):
    if cf in ent_cache: return ent_cache[cf]
    if cf in comune_by_cf:
        cm = comune_by_cf[cf]
        res = (cm["ente"], "Comune", "COMUNE", cm["reg"], cm["id"])
    else:
        nm = sa_denom.get(cf, cf)
        g, st_id, lbl = classify_granular(cf, nm, "", comune_cfs, ipa_map, sa_map)
        res = (nm[:65], lbl, st_id, sa_reg.get(cf, "NAZIONALE / CENTRALE"), "")
    ent_cache[cf] = res
    return res

out_sectors = []
for sdef in SECTORS:
    sid = sdef["id"]
    st = sec_stats[sid]

    # Confirmed splits (>=3 distinct procedures, >115% threshold)
    splits = []
    for (cf_sa, cf_w, yr, og), (cnt, tot, mx, ogg, scig, gset, near, min_o, max_o) in st["splitAcc"].items():
        thresh = 150000 if og == 0 else 140000
        ng = len(gset)
        if ng >= 3 and tot > thresh * 1.15:
            span = (max_o - min_o) if (min_o > 0 and max_o >= min_o) else -1
            splits.append((near >= 2, tot, cf_sa, cf_w, yr, "Lavori" if og == 0 else "Servizi/Forn.", cnt, ng, mx, near, span, ogg, scig))
    splits.sort(key=lambda x: (x[0], x[1]), reverse=True)
    sp_limit = 35 if sid == "PSICOLOGIA" else 20
    top_splits = []
    for _, tot, cf_sa, cf_w, yr, og_l, cnt, ng, mx, near, span, ogg, scig in splits[:sp_limit]:
        en, et, est, er, ecid = resolve_ent(cf_sa)
        top_splits.append({
            "cfSa": cf_sa, "sa": en, "t": et, "r": er, "cid": ecid,
            "cfW": cf_w, "w": sup_names.get(cf_w, cf_w)[:50],
            "yr": yr, "og": og_l, "cnt": cnt, "ng": ng, "tot": tot, "max": mx,
            "near": near, "span": span, "ogg": ogg[:80], "cig": scig,
        })

    # Top regions
    regs = []
    for rg, (cnt, eur, de, sb, ck) in sorted(st["byReg"].items(), key=lambda x: x[1][1], reverse=True):
        regs.append({
            "r": rg, "cnt": cnt, "eur": eur,
            "dPct": round(100.0 * de / max(eur, 1), 1),
            "sbPct": round(100.0 * sb / max(ck, 1), 1) if ck >= 3 else 0.0,
        })

    # Top entities
    ent_lim = 20 if sid == "PSICOLOGIA" else 12
    top_ents = []
    for cf_sa, (cnt, eur, de, sb, ck) in sorted(st["byEnt"].items(), key=lambda x: x[1][1], reverse=True)[:ent_lim]:
        en, et, est, er, ecid = resolve_ent(cf_sa)
        top_ents.append({
            "cf": cf_sa, "n": en, "t": et, "r": er, "cid": ecid,
            "cnt": cnt, "eur": eur,
            "dPct": round(100.0 * de / max(eur, 1), 1),
            "sbC": sb,
            "sbP": round(100.0 * sb / max(ck, 1), 1) if ck >= 2 else 0.0,
        })

    # Top suppliers (with top client entity + regions served, plus top per region for coverage)
    sup_lim = 50 if sid == "PSICOLOGIA" else 25
    ranked_sups = sorted(st["bySup"].items(), key=lambda x: x[1][1], reverse=True)
    picked_sups = []
    seen_sups = set()
    def make_sup_rec(cf_w, tup):
        cnt, eur, de, sb, emap = tup
        top_cf = max(emap.items(), key=lambda x: x[1])[0]
        en, et, est, er, ecid = resolve_ent(top_cf)
        s_regs = sorted({sa_reg.get(ecf, "NAZIONALE / CENTRALE") for ecf in emap.keys()})
        return {
            "cf": cf_w, "n": sup_names.get(cf_w, cf_w)[:55],
            "cnt": cnt, "ents": len(emap), "eur": eur,
            "dPct": round(100.0 * de / max(eur, 1), 1),
            "sbC": sb,
            "topE": en[:48], "r": er, "regs": s_regs[:8],
        }
    for cf_w, tup in ranked_sups[:sup_lim]:
        seen_sups.add(cf_w)
        picked_sups.append(make_sup_rec(cf_w, tup))
    # Guarantee at least top 2 suppliers per region (especially helpful for PSICOLOGIA regional filter!)
    reg_sup_cnt = defaultdict(int)
    for rec in picked_sups:
        for rr in rec["regs"]:
            reg_sup_cnt[rr] += 1
    for cf_w, tup in ranked_sups[sup_lim:400]:
        if len(picked_sups) >= (80 if sid == "PSICOLOGIA" else 40):
            break
        emap = tup[4]
        s_regs = {sa_reg.get(ecf, "NAZIONALE / CENTRALE") for ecf in emap.keys()}
        if any(reg_sup_cnt[rr] < 2 for rr in s_regs):
            seen_sups.add(cf_w)
            rec = make_sup_rec(cf_w, tup)
            picked_sups.append(rec)
            for rr in rec["regs"]:
                reg_sup_cnt[rr] += 1
    top_sups = picked_sups

    # Balanced Top contracts (anomalies + largest contracts)
    st["cands"].sort(key=lambda x: (x[0], x[1]), reverse=True)
    case_lim = 60 if sid == "PSICOLOGIA" else 30
    quotas = {5: 15, 4: 18, 3: 15, 2: 8, 1: 15} if sid == "PSICOLOGIA" else {5: 8, 4: 8, 3: 8, 2: 4, 1: 8}
    used_q = defaultdict(int)
    top_cigs = []
    for prio, imp, cig, cf_sa, cf_w, proc_c, tag, yr, ogg in st["cands"]:
        if len(top_cigs) >= case_lim: break
        if used_q[prio] >= quotas[prio]: continue
        used_q[prio] += 1
        en, et, est, er, ecid = resolve_ent(cf_sa)
        top_cigs.append({
            "cig": cig, "imp": imp, "yr": yr, "tag": tag,
            "sa": en, "t": et, "r": er, "cid": ecid,
            "w": sup_names.get(cf_w, cf_w)[:48] if cf_w else "—",
            "ogg": ogg[:90],
        })

    out_sectors.append({
        "id": sid,
        "name": sdef["name"],
        "short": sdef["short"],
        "desc": sdef["desc"],
        "cigs": st["cigs"],
        "eur": st["eur"],
        "dirCnt": st["dirCnt"],
        "dirEur": st["dirEur"],
        "dirPct": round(100.0 * st["dirEur"] / max(st["eur"], 1), 1),
        "sbCnt": st["sbCnt"],
        "sbEur": st["sbEur"],
        "sbPct": round(100.0 * st["sbCnt"] / max(st["compKnown"], 1), 1) if st["compKnown"] >= 3 else 0.0,
        "urgCnt": st["urgCnt"],
        "urgEur": st["urgEur"],
        "varCnt": st["varCnt"],
        "spCnt": len(splits),
        "spEur": sum(x[1] for x in splits),
        "regs": regs[:22],
        "ents": top_ents,
        "sups": top_sups,
        "splits": top_splits,
        "cigsTop": top_cigs,
    })

out_obj = {
    "meta": {
        "classifiedCigs": len(cigs),
        "sectorsCount": len(out_sectors),
        "source": "ANAC BDNCP 2025–2026 (CPV europeo + oggetto pulito, esclusi Accordi Quadro/Convenzioni da RF1 e % senza gara)",
    },
    "sectors": out_sectors,
}

out_js = os.path.join(APP_DIR, "sectors.js")
with open(out_js, "w", encoding="utf-8") as f:
    f.write("window.ANAC_SECTORS = ")
    json.dump(out_obj, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

print(f"\nDONE in {time.time()-t0:.1f}s -> {out_js} ({os.path.getsize(out_js)/1e6:.2f} MB)", flush=True)
print("=== 12 THEMATIC SECTORS NATIONAL SUMMARY (2025-2026) ===")
for s in out_sectors:
    print(f"  {s['id']:12s} | CIGs={s['cigs']:7,d} | EUR={s['eur']/1e9:7.2f}B | Dir={s['dirPct']:4.1f}% | SB={s['sbCnt']:5,d} ({s['sbPct']:4.1f}%) | RF1={s['spCnt']:4,d} | Urg={s['urgEur']/1e6:7.1f}M")
