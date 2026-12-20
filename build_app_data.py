import csv
import io
import json
import math
import os
import re
import statistics
import time
import zipfile
from collections import defaultdict

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
BULK_DIR = os.path.join(BASE_DIR, "data", "siope_bulk")
N2A_DIR = os.path.join(BASE_DIR, "data", "national_2a")
GEO_DIR = os.path.join(BASE_DIR, "data", "geo")
LEAN_DIR = os.path.join(BASE_DIR, "lean", "BilanciComuni")
APP_DIR = os.path.join(BASE_DIR, "app")
os.makedirs(APP_DIR, exist_ok=True)

t0 = time.time()

# ============================================================================
# 1. Simplify GeoJSON (Regions & Provinces) -> app/geo.js
# ============================================================================
print("1. Simplifying Italy Regions & Provinces GeoJSON...", flush=True)

def pt_seg_dist_sq(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    if dx == 0 and dy == 0:
        return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2
    t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    px, py = a[0] + t * dx, a[1] + t * dy
    return (p[0] - px) ** 2 + (p[1] - py) ** 2

def dp_simplify(pts, tol):
    if len(pts) <= 4:
        return [[round(p[0], 3), round(p[1], 3)] for p in pts]
    tol_sq = tol * tol
    keep = [False] * len(pts)
    keep[0] = True
    keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        max_d = 0.0
        idx = -1
        for k in range(i + 1, j):
            d = pt_seg_dist_sq(pts[k], pts[i], pts[j])
            if d > max_d:
                max_d = d
                idx = k
        if max_d > tol_sq and idx != -1:
            keep[idx] = True
            stack.append((i, idx))
            stack.append((idx, j))
    out = [[round(pts[k][0], 3), round(pts[k][1], 3)] for k in range(len(pts)) if keep[k]]
    return out if len(out) >= 4 else [[round(p[0], 3), round(p[1], 3)] for p in pts[:4]]

def simplify_geom(geom, tol):
    gtype = geom["type"]
    if gtype == "Polygon":
        rings = [dp_simplify(r, tol) for r in geom["coordinates"]]
        return {"type": "Polygon", "coordinates": [r for r in rings if len(r) >= 4]}
    elif gtype == "MultiPolygon":
        polys = []
        for poly in geom["coordinates"]:
            # drop tiny islets (< 0.0005 deg^2 bbox area) except keep main rings
            ext = poly[0]
            xs = [p[0] for p in ext]
            ys = [p[1] for p in ext]
            area = (max(xs) - min(xs)) * (max(ys) - min(ys))
            if area < 0.0008 and len(geom["coordinates"]) > 1:
                continue
            rings = [dp_simplify(r, tol) for r in poly]
            rings = [r for r in rings if len(r) >= 4]
            if rings:
                polys.append(rings)
        if not polys and geom["coordinates"]:
            ext = dp_simplify(geom["coordinates"][0][0], tol)
            polys = [[ext]]
        return {"type": "MultiPolygon", "coordinates": polys}
    return geom

def norm_reg(name):
    n = (name or "").upper().strip()
    if "VALLE D" in n:
        return "VALLE D'AOSTA"
    if "TRENTINO" in n:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in n:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in n:
        return "EMILIA-ROMAGNA"
    return n

reg_gj = json.load(open(os.path.join(GEO_DIR, "limits_IT_regions.geojson"), encoding="utf-8"))
reg_features = []
for f in reg_gj["features"]:
    rname = norm_reg(f["properties"].get("reg_name"))
    reg_features.append({
        "name": rname,
        "code": f["properties"].get("reg_istat_code"),
        "g": simplify_geom(f["geometry"], 0.018),
    })

prov_gj = json.load(open(os.path.join(GEO_DIR, "limits_IT_provinces.geojson"), encoding="utf-8"))
prov_features = []
for f in prov_gj["features"]:
    props = f["properties"]
    prov_features.append({
        "name": props.get("prov_name"),
        "sigla": props.get("prov_acr"),
        "code": props.get("prov_istat_code"),
        "reg": norm_reg(props.get("reg_name")),
        "g": simplify_geom(f["geometry"], 0.014),
    })

geo_js_path = os.path.join(APP_DIR, "geo.js")
with open(geo_js_path, "w", encoding="utf-8") as f:
    f.write("window.ITALY_GEO = ")
    json.dump({"regions": reg_features, "provinces": prov_features}, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print(f"  Wrote {geo_js_path} ({os.path.getsize(geo_js_path)/1024:.1f} KB)", flush=True)

# ============================================================================
# 2. Load Coordinates (by CF, ISTAT, and normalized name)
# ============================================================================
print("2. Loading municipality coordinates & websites...", flush=True)

def norm_name(s):
    s = (s or "").upper().strip()
    for pre in ("COMUNE DI ", "COMUNE ", "CITTA' DI ", "CITTA DI "):
        if s.startswith(pre):
            s = s[len(pre):]
    return re.sub(r"[^A-Z0-9]", "", s)

coords_by_cf = {}
coords_by_istat = {}
coords_by_name = {}

with open(os.path.join(GEO_DIR, "comuni_coords.csv"), encoding="utf-8-sig") as f:
    for r in csv.DictReader(f):
        try:
            lat = round(float(r["lat"].replace(",", ".")), 4)
            lon = round(float(r["long"].replace(",", ".")), 4)
        except Exception:
            continue
        info = {
            "lat": lat, "lon": lon,
            "sigla": (r.get("sigla") or "").strip(),
            "web": (r.get("sito_web") or "").strip(),
            "istat": (r.get("pro_com_t") or "").strip().zfill(6),
        }
        cf = (r.get("cf") or "").strip().zfill(11) if (r.get("cf") or "").strip().isdigit() else (r.get("cf") or "").strip()
        if cf:
            coords_by_cf[cf] = info
        if info["istat"]:
            coords_by_istat[info["istat"]] = info
        nm = norm_name(r.get("comune"))
        if nm:
            coords_by_name[nm] = info

# Fallback from italy_geo.json
for r in json.load(open(os.path.join(GEO_DIR, "italy_geo.json"), encoding="utf-8")):
    try:
        lat = round(float(r["lat"]), 4)
        lon = round(float(r["lng"]), 4)
    except Exception:
        continue
    ist = str(r.get("istat") or "").zfill(6)
    if ist and ist not in coords_by_istat:
        coords_by_istat[ist] = {"lat": lat, "lon": lon, "sigla": "", "web": "", "istat": ist}
    nm = norm_name(r.get("comune"))
    if nm and nm not in coords_by_name:
        coords_by_name[nm] = {"lat": lat, "lon": lon, "sigla": "", "web": "", "istat": ist}

# ============================================================================
# 3. Parse Lean 4 verified theorems from .lean files
# ============================================================================
print("3. Parsing verified Lean 4 theorems...", flush=True)
lean_by_cod = defaultdict(list)

for lean_file, tag in [("CertificatesItaly2025.lean", "Italia 2025"), ("CertificatesLevel2A.lean", "ANAC vs SIOPE")]:
    fp = os.path.join(LEAN_DIR, lean_file)
    if not os.path.exists(fp):
        continue
    txt = open(fp, encoding="utf-8").read()
    # Match doc comment + theorem header
    pattern = re.compile(r"/--\s*(.*?)\s*-/\s*theorem\s+([a-zA-Z0-9_]+)\s*:\s*([^:=]+?)\s*:=\s*by", re.S)
    for m in pattern.finditer(txt):
        doc, th_name, stmt = m.group(1).strip(), m.group(2).strip(), re.sub(r"\s+", " ", m.group(3).strip())
        # Extract 9-digit cod_ente embedded in theorem name
        cm = re.search(r"_(\d{9})(?:_|$)", th_name)
        if cm:
            cod = cm.group(1)
            lean_by_cod[cod].append({"name": th_name, "doc": doc, "stmt": stmt, "file": lean_file})

print(f"  Linked Lean 4 theorems to {len(lean_by_cod)} distinct municipalities.", flush=True)

# ============================================================================
# 4. Level 2B Verified Dossiers (23 national priority municipalities)
# ============================================================================
L2B_DOSSIERS = {
    "00080270838": { # Messina
        "cat": "confermato", "badge": "Confermato Corte dei Conti (Apr 2026)",
        "summary": "Ad aprile 2026 la Corte dei Conti Sicilia ha sollevato rilievi sul Piano di riequilibrio finanziario: debiti fuori bilancio effettivi pari a € 11,4M contro € 8,9M dichiarati e 'discrasie macroscopiche' sui dati del contenzioso, dentro un disavanzo attorno ai € 90M. Anche i € 49,2M (2025) + € 30,2M (2026) in Altri servizi n.a.c. sono pura opacità (voci ordinarie già separate)."
    },
    "00195880893": { # Noto
        "cat": "confermato", "badge": "Bocciato Viminale/COSFEL (Nov 2026)",
        "summary": "#1 in Italia per anticipazioni non restituite (€ 9,01M) e #1 tra i comuni >=10k ab. per opacità U103 n.a.c. (58,3% U1). A novembre 2026 un decreto del Ministero dell'Interno (su parere COSFEL) ha respinto la prima ipotesi di bilancio stabilmente riequilibrato 2021-2025 con ultimatum di 45 giorni pena commissariamento ex art. 262 TUEL, proprio su un nodo contabile da > € 10M."
    },
    "80004120848": { # Favara
        "cat": "confermato", "badge": "Rilievi Corte dei Conti (Mag 2026)",
        "summary": "#2 in Italia per anticipazioni non restituite (€ 6,71M). Con Delibera n. 78/2026 la Corte dei Conti Sicilia ha segnalato criticità e discordanze ReGiS sui pagamenti PNRR; l'ente sconta strascichi del dissesto (€ 2,4M disavanzo 2024) e ha scongiurato il commissario ad acta regionale solo nell'autunno 2026."
    },
    "00348180787": { # San Giovanni in Fiore
        "cat": "confermato", "badge": "Commissariato (Nov 2026)",
        "summary": "#3 in Italia per anticipazioni non restituite (€ 4,06M) e 37/37 opere BDAP-MOP ancora aperte. A novembre 2026 il Consiglio comunale ha bocciato rendiconto e piano di riequilibrio (disavanzo disponibile ~€ 7,8M + forti anticipazioni di tesoreria), portando alla caduta della giunta e al commissariamento dell'ente."
    },
    "01435550635": { # San Giorgio a Cremano
        "cat": "confermato", "badge": "Confermato atti/bilancio 2025",
        "summary": "#5 in Italia per anticipazioni non restituite (€ 2,89M) e Score 6. Gli atti confermano al centesimo i € 33,7M di anticipazioni 2025, un fondo cassa sceso a € 741k, € 66M di residui attivi con € 37M di FCDE e oltre € 1,4M di debiti fuori bilancio sul ciclo rifiuti."
    },
    "00168660462": { # Massarosa
        "cat": "confermato", "badge": "Corte dei Conti Toscana (Dic 2026)",
        "summary": "#8 in Italia per anticipazioni non restituite (€ 2,10M, unica Toscana in top 10). A dicembre 2026 la Corte dei Conti Toscana (Del. n. 186/2026/PRSP) ha accertato irregolarità ex art. 148-bis TUEL sul Fondo Anticipazioni di Liquidità (FAL), ribaltando il presunto avanzo 2024 (€ 1,65M) in un disavanzo effettivo di € 576.504 (60 giorni per ripianare)."
    },
    "00299100834": { # Taormina
        "cat": "confermato", "badge": "Audizione Corte dei Conti (Mar 2026)",
        "summary": "#1 in Italia per contenziosi cronici (€ 607/ab., € 6,37M nel 2025 + € 1,53M nel 2026), #2 per patrocinio legale e 39,7% di opacità n.a.c. Uscita dal dissesto 2021 nel luglio 2024, ma a marzo 2026 è stata convocata dalla Corte dei Conti Sicilia per presunta sottostima FCDE 2022-2024; Del. 209/2025/PASP su Equità Urbana S.p.A. ed esposto dic 2026 su ASM Taormina."
    },
    "00192730299": { # Castelmassa
        "cat": "confermato", "badge": "Rilievi Corte dei Conti Veneto",
        "summary": "#2 in Italia per peso interessi passivi (proxy art. 204 TUEL: 16,06% sulle entrate correnti). Confermati rilievi della Sezione regionale di controllo Corte dei Conti Veneto su risultato di amministrazione, residui attivi, cassa e ricorso costante ad anticipazioni di tesoreria."
    },
    "00302030796": { # Vibo Valentia
        "cat": "confermato", "badge": "Monitorato Corte dei Conti / Patto Salva Città",
        "summary": "#3 in Italia per contenziosi cronici (€ 6,08M nel 2025 + € 2,10M nel 2026). L'ente opera sotto il 'Patto Salva Città' (2023) costantemente monitorato nella Relazione al Parlamento della Corte dei Conti (Sezione Autonomie), con criticità persistenti su riscossione residui e contenzioso."
    },
    "01460220583": { # Fiano Romano
        "cat": "confermato", "badge": "Precedenti rilievi Corte dei Conti Lazio",
        "summary": "Composite Score 7 (anticipazioni non restituite + partite di giro + deficit corrente + contenzioso cronico). Precedenti rilievi della Corte dei Conti Lazio su FAL/anticipazioni di liquidità e oneri da contenzioso; ricorrenti riconoscimenti di debiti fuori bilancio in Consiglio."
    },
    "01144820634": { # Caivano
        "cat": "confermato", "badge": "Condanna Corte dei Conti (Ago 2026) + Commissario",
        "summary": "Unico comune in tutta Italia con flusso mensile negativo SIOPE nel 2025 (€ -464.051 a maggio). Ad agosto 2026 la Corte dei Conti Campania ha condannato ex sindaco ed ex assessori per il dissesto (residui fittizi / Parco Verde); gestione commissariale con continui debiti fuori bilancio."
    },
    "84000970651": { # Campora
        "cat": "sommerso", "badge": "Caso Sommerso (Score 8/11 — #1 Italia)",
        "summary": "Accumula 4 violazioni formali certificate in Lean 4 (anticipazioni non restituite + art. 204 TUEL 12,71% + deficit cassa corrente + opacità con buchi core), ma non risulta in alcuna procedura pubblica di dissesto o delibera recente della Corte dei Conti: caso sommerso prioritario."
    },
    "00323900795": { # San Nicola da Crissa
        "cat": "sommerso", "badge": "Caso Sommerso (Score 8/11 — #1 Italia)",
        "summary": "Score 8/11 (anticipazioni non restituite + art. 204 TUEL 14,03% + partite di giro squilibrate + deficit corrente), tutto certificato in Lean 4, senza alcuna procedura pubblica nota di dissesto o riequilibrio nel 2024-2026."
    },
    "00297790792": { # Filadelfia
        "cat": "sommerso", "badge": "Caso Sommerso (Score 7/11)",
        "summary": "Score 7/11 con € 1,69M di anticipazioni non restituite (top 12 Italia), partite di giro squilibrate, deficit corrente e contenzioso cronico; nessun provvedimento pubblico Corte dei Conti 2024-2026 (solo delibere su uso entrate vincolate ex art. 195 TUEL)."
    },
    "84000900187": { # Rea
        "cat": "sommerso", "badge": "Caso Sommerso (#1 Italia Art. 204: 16,11%)",
        "summary": "Primato nazionale sul proxy art. 204 TUEL (16,11% interessi passivi sulle entrate correnti, certificato in Lean 4) senza riscontri pubblici di dissesto o Corte dei Conti: da verificare se picco di cassa una tantum o debito/mutui pregressi."
    },
    "02298490588": { # Pomezia
        "cat": "sommerso", "badge": "Criticità Gestionale Aperta (Avvocati € 2,13M)",
        "summary": "Le anticipazioni di cassa sono spiegate e in rientro (da € 12,47M a € 9,24M nel 2025 fino a ~€ 6,9M nel 2026, peso € 50,49M PNRR), ma resta aperto uno stillicidio continuo di € 2,13 milioni in 24 mesi su patrocinio legale esterno (short list avvocati)."
    },
    "00291470607": { # Filettino
        "cat": "sommerso", "badge": "Anomalia Rimborsi (€ 121,5k) + Opacità",
        "summary": "Rimborsi organi istituzionali a € 121.524 nel 2025 (picco € 68.852 a gennaio) + € 30.730 nel 2026 + anticipazioni ricorrenti, in un contesto di tensioni su Campo Staffi e polemiche consiliari locali proprio sui rimborsi. Rifiuti=€ 0 rivela anche errata codifica nel n.a.c."
    },
    "01300520580": { # Jenne
        "cat": "sommerso", "badge": "Opacità Contabile Estrema (3/3 voci core a € 0)",
        "summary": "Uno dei soli 6 comuni in tutta Italia con Rifiuti=0, Utenze=0 e Manutenzioni=0 (42,9% U1 nel calderone U103 n.a.c., certificato in Lean 4). Bilancio ordinario in equilibrio (con € 1,17M entrate extratributarie), ma illeggibile in SIOPE; presenti anche picchi indennità (€ 54k-63k/anno per 320 ab.)."
    },
    "00277920096": { # Alassio
        "cat": "spiegato", "badge": "Spiegato / Assolto (Accordo FINCOS)",
        "summary": "Sembrava #2 in Italia per contenziosi cronici (€ 2,02M nel 2025 + € 2,00M nel 2026), ma il Livello 2B chiarisce che si tratta delle rate programmate dell'accordo transattivo FINCOS; bilanci regolari e archiviati dalla Corte dei Conti Liguria."
    },
    "02963250580": { # Santa Marinella
        "cat": "spiegato", "badge": "Evento Post-Dissesto 2025 Rientrato",
        "summary": "Il rimborso allo Stato da € 3,47M è concentrato al 100% a dicembre 2025 (€ 11k nel 2026) e lo squilibrio partite di giro (+52% nel 2025) è rientrato a € 48k nel 2026. Legato alla chiusura del dissesto 2018 / OSL (precedente Del. Corte dei Conti Lazio 105/2022/PRSP)."
    },
    "81000310607": { # Cassino
        "cat": "spiegato", "badge": "Coda Chiusura Dissesto 2018-2025",
        "summary": "Il picco risarcimenti 2025 (€ 2,87M, 65% a novembre) scende a € 152k nel 2026; cassa corrente in attivo e € 0 anticipazioni. Il Comune ha archiviato il dissesto 2018-2025 e vinto diverse cause milionarie (Cogei, Albaneta, Acqua Campania)."
    },
    "00111040572": { # Leonessa
        "cat": "spiegato", "badge": "Cratere Sisma 2016 + € 4,22M PNRR",
        "summary": "Gli € 1,03M di incarichi/consulenze in 2 anni si spiegano in gran parte con la ricostruzione post-sisma 2016 (ordinanze commissariali + USR Lazio) e 22 progetti PNRR (€ 4,22M). Resta da verificare la copertura integrale su fondi vincolati (passati richiami Corte dei Conti)."
    },
    "00231740820": { # Monreale
        "cat": "spiegato", "badge": "Uscita Dissesto 2023 — Monitorare Spese Legali",
        "summary": "Uscita dal dissesto 2017 nel 2023 (premiata dalla Regione nel 2025), ma il patrocinio legale esterno cresce da € 807k (2025) a € 1,38M (2026) per transazioni e chiusure di contenziosi pregressi: da monitorare."
    },
    "81000190603": { # Terelle
        "cat": "spiegato", "badge": "Eventi Reali Cofinanziati (Quota Estrema 22,8%)",
        "summary": "Calendario eventi reale e cofinanziato dalla Regione Lazio (Sagra delle Castagne, Borgo del Buon Respiro, Topio Summer School con La Sapienza), ma il peso sulla spesa corrente sale dal 12,9% (2025) al 22,8% (2026)."
    },
}

# ============================================================================
# 5. Stream full national SIOPE 2025 + 2026 + join ANAC + BDAP-MOP -> app/data.js
# ============================================================================
print("4. Loading ANAC BDNCP & BDAP-MOP national archives...", flush=True)
anac_raw = json.load(open(os.path.join(N2A_DIR, "anac-aggregato.json"), encoding="utf-8"))["data"]
bdap_raw = json.load(open(os.path.join(N2A_DIR, "bdap-aggregato.json"), encoding="utf-8"))["data"]

print("5. Streaming Banca d'Italia SIOPE 2025 + 2026 for all 7,896 municipalities...", flush=True)
anag_zip = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ANAGRAFICHE.zip"))
def find_member(z, substr):
    return [n for n in z.namelist() if substr in n][0]

reg_prov = {}
with anag_zip.open(find_member(anag_zip, "ANAG_REG_PROV")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 5:
            reg_prov[r[3].strip()] = (norm_reg(r[2].strip()), r[4].strip())

comuni = {}
with anag_zip.open(find_member(anag_zip, "ANAG_ENTI_SIOPE")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 9 and r[8].strip() == "COMUNE":
            cod_ente = r[0].strip()
            df = r[2].strip()
            if df < "2025-01-01":
                continue
            if cod_ente in comuni and comuni[cod_ente]["df"] >= df:
                continue
            cod_prov = r[6].strip()
            cod_com = r[5].strip()
            reg, prov = reg_prov.get(cod_prov, ("?", "?"))
            try:
                pop = int(r[7].strip())
            except Exception:
                pop = 0
            comuni[cod_ente] = {
                "cod_ente": cod_ente, "cf": r[3].strip(), "ente": r[4].strip(),
                "istat": cod_prov + cod_com, "cod_prov": cod_prov,
                "provincia": prov, "regione": reg, "pop": pop, "df": df,
            }

u_desc = {}
with anag_zip.open(find_member(anag_zip, "ANAG_CODGEST_USCITE")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 3 and r[1].strip() == "PRO":
            u_desc[r[0].strip()] = r[2].strip()

NAC_U103_CODES = {cg for cg, d in u_desc.items() if cg.startswith("1.03.") and ("n.a.c." in d.lower() or "non altrimenti" in d.lower())}
RIFIUTI_CODES = {cg for cg, d in u_desc.items() if cg.startswith("1.") and ("rifiut" in d.lower() or "smaltimento" in d.lower())}
CONT_CODES = {cg for cg, d in u_desc.items() if cg.startswith("1.") and any(k in d.lower() for k in ["risarciment", "contenzios", "liti", "arbitrag", "spese legali"])}
CONS_CODES = {cg for cg, d in u_desc.items() if cg.startswith("1.") and any(k in d.lower() for k in ["consulen", "incarichi libero professionali", "patrocinio legale", "collaborazioni coordinate"])}
EVENTI_CODES = {cg for cg, d in u_desc.items() if cg.startswith("1.") and any(k in d.lower() for k in ["rappresentanza", "manifestazioni", "convegni", "pubblicit"])}

def new_acc():
    return {
        "tot_u": 0, "tot_e": 0, "u_tit": [0]*10, "e_tit": [0]*10,
        "interessi": 0, "nac": 0, "rif": 0, "ute": 0, "man": 0,
        "cont": 0, "cons": 0, "pat": 0, "rimb_org": 0, "ev": 0,
    }

acc = defaultdict(new_acc)
with zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_USCITE.2025.zip")) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            if cod not in comuni:
                continue
            cg = r[3]
            imp = int(r[4])
            a = acc[cod]
            a["tot_u"] += imp
            t = int(cg[0]) if cg and cg[0].isdigit() else 0
            a["u_tit"][t] += imp
            if t == 1:
                if cg.startswith("1.07."): a["interessi"] += imp
                if cg in NAC_U103_CODES: a["nac"] += imp
                if cg in RIFIUTI_CODES: a["rif"] += imp
                if cg.startswith("1.03.02.05."): a["ute"] += imp
                if cg.startswith("1.03.02.09."): a["man"] += imp
                if cg in CONT_CODES: a["cont"] += imp
                if cg in CONS_CODES: a["cons"] += imp
                if cg == "1.03.02.11.006": a["pat"] += imp
                if cg == "1.03.02.01.002": a["rimb_org"] += imp
                if cg in EVENTI_CODES: a["ev"] += imp

with zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ENTRATE.2025.zip")) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            if cod not in comuni:
                continue
            cg = r[3]
            imp = int(r[4])
            a = acc[cod]
            a["tot_e"] += imp
            t = int(cg[0]) if cg and cg[0].isdigit() else 0
            a["e_tit"][t] += imp

cont26 = defaultdict(int)
pat26 = defaultdict(int)
with zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_USCITE.2026.zip")) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            if cod not in comuni:
                continue
            cg = r[3]
            imp = int(r[4])
            if cg in CONT_CODES: cont26[cod] += imp
            if cg == "1.03.02.11.006": pat26[cod] += imp

print(f"  SIOPE streamed in {time.time()-t0:.1f}s. Building unified records...", flush=True)

def fascia(pop):
    if pop < 5000: return "<5k"
    if pop < 20000: return "5k-20k"
    if pop < 60000: return "20k-60k"
    return ">=60k"

# Compute peer medians per demographic tier
peer_vals = defaultdict(lambda: defaultdict(list))
raw_rows = []

coords_matched = 0
for cod, a in acc.items():
    if a["tot_u"] == 0 and a["tot_e"] == 0:
        continue
    m = comuni[cod]
    pop = m["pop"]
    cf = m["cf"]
    ist = m["istat"]

    # Match coordinates
    cinfo = coords_by_cf.get(cf) or coords_by_istat.get(ist) or coords_by_name.get(norm_name(m["ente"]))
    if cinfo:
        coords_matched += 1
        lat, lon, sigla, web = cinfo["lat"], cinfo["lon"], cinfo["sigla"], cinfo["web"]
    else:
        lat, lon, sigla, web = None, None, "", ""

    tot_u = round(a["tot_u"] / 100.0, 2)
    tot_e = round(a["tot_e"] / 100.0, 2)
    saldo = round((a["tot_e"] - a["tot_u"]) / 100.0, 2)
    e_corr = round((a["e_tit"][1] + a["e_tit"][2] + a["e_tit"][3]) / 100.0, 2)
    u1 = round(a["u_tit"][1] / 100.0, 2)
    u4 = round(a["u_tit"][4] / 100.0, 2)
    e_ant = round(a["e_tit"][7] / 100.0, 2)
    u_ant = round(a["u_tit"][5] / 100.0, 2)
    l1 = round(max(0.0, e_ant - u_ant), 2) if (a["e_tit"][7] - a["u_tit"][5]) > 100000 else 0.0
    e_pg = round(a["e_tit"][9] / 100.0, 2)
    u_pg = round(a["u_tit"][7] / 100.0, 2)
    pg_diff = round(e_pg - u_pg, 2)
    pg_base = max(e_pg, u_pg, 1.0)
    pg_pct = round(100.0 * abs(pg_diff) / pg_base, 2)
    l2_flag = 1 if (abs(pg_diff) > 50000 and pg_pct > 5.0) else 0
    l3_def = round(max(0.0, (u1 + u4) - e_corr), 2)
    l3_flag = 1 if l3_def > 0 else 0
    interessi = round(a["interessi"] / 100.0, 2)
    int_pct = round(100.0 * interessi / e_corr, 2) if e_corr >= 100000 else 0.0
    l4_flag = 1 if (e_corr >= 100000 and a["interessi"] * 10 > (a["e_tit"][1] + a["e_tit"][2] + a["e_tit"][3])) else 0

    nac = round(a["nac"] / 100.0, 2)
    nac_pct = round(100.0 * nac / u1, 2) if u1 > 0 else 0.0
    rif = round(a["rif"] / 100.0, 2)
    ute = round(a["ute"] / 100.0, 2)
    man = round(a["man"] / 100.0, 2)
    miss = []
    if a["rif"] == 0: miss.append("RIFIUTI=0")
    if a["ute"] == 0: miss.append("UTENZE=0")
    if a["man"] == 0: miss.append("MANUT=0")
    op_flag = 1 if (u1 >= 100000 and (nac_pct >= 20.0 or (len(miss) >= 2 and nac_pct >= 10.0))) else 0

    cont25 = round(a["cont"] / 100.0, 2)
    c26 = round(cont26.get(cod, 0) / 100.0, 2)
    pat25 = round(a["pat"] / 100.0, 2)
    p26 = round(pat26.get(cod, 0) / 100.0, 2)
    rimb_org = round(a["rimb_org"] / 100.0, 2)
    ev = round(a["ev"] / 100.0, 2)

    cont_flag = 1 if (u1 > 0 and cont25 >= 0.03 * u1 and c26 >= 50000) else 0
    pat_pc = round(pat25 / pop, 2) if pop > 0 else 0.0
    pat_flag = 1 if (pat25 >= 50000 and p26 >= 50000 and pat_pc >= 10.0) else 0

    # Level 2A: ANAC & BDAP
    anac = anac_raw.get(cf) or {}
    anac_cnt = int(anac.get("count") or 0)
    anac_imp = round(float(anac.get("importo_totale") or 0.0), 2)
    anac_anom_cnt = int(anac.get("count_anomalie") or 0)
    anac_anom_imp = round(float(anac.get("importo_anomalie") or 0.0), 2)
    # Only flag true anomaly when strictly > 2025 SIOPE total
    anac_flag = 1 if (anac_anom_cnt > 0 and anac_anom_imp > tot_u) else 0
    anac_anom_desc = ""
    if anac_flag and anac.get("anomalie"):
        ta = anac["anomalie"][0]
        anac_anom_desc = f"CIG {ta.get('cig', '?')}: {(ta.get('oggetto') or '')[:80]}"
    anac_leg = round(sum(float(c.get("importo") or 0) for c in (anac.get("cpv") or []) if str(c.get("code") or "").startswith("791")), 2)

    bdap = bdap_raw.get(cf) or {}
    btot = bdap.get("totale") or {}
    bdap_cnt = int(btot.get("count") or 0)
    bdap_fin = round(float(btot.get("finanz_statali") or 0) + float(btot.get("finanz_europei") or 0) + float(btot.get("finanz_enti_terr") or 0), 2)
    bdap_open = sum(int(v.get("count") or 0) for k, v in (bdap.get("per_stato") or {}).items() if k.upper() not in ("CHIUSO", "CONCLUSO", "COMPLETATO"))

    fa = fascia(pop)
    if pop > 0 and u1 > 0:
        peer_vals[fa]["rifPc"].append(rif / pop)
        peer_vals[fa]["contPc"].append(cont25 / pop)
        peer_vals[fa]["patPc"].append(pat25 / pop)
        peer_vals[fa]["evPc"].append(ev / pop)
        peer_vals[fa]["rimbPc"].append(rimb_org / pop)
        peer_vals[fa]["nacPct"].append(nac_pct)

    # Clean display name (Title Case nicely from COMUNE DI ...)
    disp_name = m["ente"]
    if disp_name.startswith("COMUNE DI "):
        disp_name = disp_name[10:]

    row = {
        "id": cod, "ist": ist, "cf": cf,
        "ente": disp_name, "prov": m["provincia"], "sigla": sigla,
        "reg": m["regione"], "pop": pop, "fa": fa,
        "lat": lat, "lon": lon, "web": web,
        "totE": tot_e, "totU": tot_u, "saldo": saldo,
        "eCorr": e_corr, "u1": u1, "u4": u4,
        "eAnt": e_ant, "uAnt": u_ant, "l1": l1,
        "interessi": interessi, "intPct": int_pct, "l4": l4_flag,
        "ePg": e_pg, "uPg": u_pg, "pgDiff": pg_diff, "pgPct": pg_pct, "l2": l2_flag,
        "l3Def": l3_def, "l3": l3_flag,
        "nac": nac, "nacPct": nac_pct, "rif": rif, "miss": miss, "op": op_flag,
        "cont25": cont25, "cont26": c26, "contPc": round(cont25 / pop, 2) if pop > 0 else 0.0, "contF": cont_flag,
        "pat25": pat25, "pat26": p26, "patPc": pat_pc, "patF": pat_flag,
        "rimbOrg": rimb_org, "eventi": ev,
        "rifPc": round(rif / pop, 2) if pop > 0 else 0.0,
        "evPc": round(ev / pop, 2) if pop > 0 else 0.0,
        "rimbPc": round(rimb_org / pop, 2) if pop > 0 else 0.0,
        "anacCnt": anac_cnt, "anacImp": anac_imp, "anacLeg": anac_leg,
        "anacAnomCnt": anac_anom_cnt if anac_flag else 0,
        "anacAnomImp": anac_anom_imp if anac_flag else 0.0,
        "anacAnomDesc": anac_anom_desc, "anacF": anac_flag,
        "bdapCnt": bdap_cnt, "bdapOpen": bdap_open, "bdapFin": bdap_fin,
        "lean": lean_by_cod.get(cod, []),
        "l2b": L2B_DOSSIERS.get(cf),
    }
    raw_rows.append(row)

peer_medians = {
    fa: {k: round(statistics.median(vs), 2) for k, vs in d.items() if vs}
    for fa, d in peer_vals.items()
}

# Sort by default severity descending
def base_score(r):
    return (3 if r["l1"] > 0 else 0) + (3 if r["l4"] else 0) + (2 if r["contF"] else 0) + (2 if r["anacF"] else 0) + (1 if r["l2"] else 0) + (1 if r["l3"] else 0) + (1 if r["op"] else 0) + (1 if r["patF"] else 0)

raw_rows.sort(key=lambda r: (-base_score(r), -r["l1"], -r["cont25"]))

# Store as columnar/compact arrays for smaller file size? Actually let's check JSON size!
data_js_path = os.path.join(APP_DIR, "data.js")
payload = {
    "meta": {
        "generated_at": "2026-12-19",
        "n_comuni": len(raw_rows),
        "coords_matched": coords_matched,
        "n_lean_theorems": 242,
        "n_l2b_verified": len(L2B_DOSSIERS),
        "peer_medians": peer_medians,
    },
    "comuni": raw_rows,
}

with open(data_js_path, "w", encoding="utf-8") as f:
    f.write("window.APP_DATA = ")
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

sz_mb = os.path.getsize(data_js_path) / (1024 * 1024)
print(f"DONE in {time.time()-t0:.1f}s! Wrote {data_js_path} ({sz_mb:.2f} MB) | {len(raw_rows)} comuni | coords matched: {coords_matched}/{len(raw_rows)} ({100*coords_matched/len(raw_rows):.1f}%)", flush=True)
