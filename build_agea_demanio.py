"""
Integra due database nazionali ad alto impatto investigativo:
  1. SUSSIDI AGRICOLI UE — FEASR / PSR NAZIONALE (OpenCoesione, agg. 31/08/2026, tutte le 20 Regioni):
     scarica e processa in streaming progetti_esteso_FEASR_2014-2020.zip, filtrando
     ESCLUSIVAMENTE Persone Giuridiche (Società, Cooperative, Consorzi, Enti Pubblici, Fondazioni,
     Enti Ecclesiastici — 0 persone fisiche, 0 imprese individuali, 0 CF16), aggrega per
     Regione, Forma Giuridica e Beneficiario PG, e incrocia con Donazioni Partiti L. 3/2019 e Lobby Camera.
  2. CONCESSIONI DEMANIALI MARITTIME, BALNEARI, PORTI & ACQUE (Open Data Regionali/Comunali + benchmark SID MIT):
     Latina (canoni 2025 + mq + fronte mare), Puglia Porti/Canoni/Balneari/Acque Minerali,
     Rimini Balneari, Calabria Balneari & Derivazioni Superficiali, Vieste 2025, Lecce.
     GDPR 0-PF / 0-CF16 garantito (solo PG, società, porti e denominazioni commerciali di stabilimenti).

Output:
  app/agea_demanio.js  (window.AGEA_DEMANIO_DATA)
"""
import csv
import io
import json
import os
import re
import time
import urllib.request
import zipfile
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
DATA_DIR = os.path.join(BASE, "data", "agea_demanio")
os.makedirs(DATA_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "agea_demanio.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"}
FEASR_URL = "https://opencoesione.gov.it/it/opendata/progetti_esteso_FEASR_2014-2020.zip"
FEASR_ZIP = os.path.join(DATA_DIR, "progetti_esteso_FEASR_2014-2020.zip")

PG_FORMA_BAD = re.compile(r"(persona\s+fisica|impresa\s+individuale|ditta\s+individuale|lavoratore\s+autonomo|libero\s+professionista|societ[àa]\s+semplice)", re.I)
PG_NAME_OK = re.compile(
    r"\b(s\.?\s*r\.?\s*l|s\.?\s*p\.?\s*a|s\.?\s*c\.?\s*a\.?\s*r\.?\s*l|s\.?\s*a\.?\s*s|s\.?\s*n\.?\s*c|"
    r"cooperativ|soc\.?\s*coop|consorzio|cantina\s+sociale|oleificio|caseificio|latteria|"
    r"comune\s+di|regione\s+|provincia\s+di|comunit[àa]\s+montana|unione\s+dei\s+comuni|ente\s+|parco\s+|universit[àa]|istituto|"
    r"fondazione|associazione|parrocchia|diocesi|monastero|abbazia|convento|seminario|opera\s+pia|gal\b|gruppo\s+di\s+azione\s+locale|azienda\s+agricola\s+.*s\.|societ[àa]\s+agricola)\b",
    re.I,
)


def parse_eur(val):
    s = str(val or "").strip().replace("€", "").replace("EUR", "").strip()
    if not s:
        return 0.0
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    s = re.sub(r"[^0-9.\-]", "", s)
    try:
        v = float(s)
        return v if 0 < v < 5e9 else 0.0
    except Exception:
        return 0.0


def clean_cf11(s):
    s = str(s or "").strip().upper()
    if not s or "*" in s or CF16_RE.search(s):
        return ""
    d = re.sub(r"[^0-9]", "", s)
    if len(d) == 11:
        return d
    if len(d) == 10 and s.isdigit():
        return "0" + d
    return ""


def process_feasr():
    """Download & stream national OpenCoesione FEASR 2014-2020 (updated 2026-08-31)."""
    if not os.path.exists(FEASR_ZIP) or os.path.getsize(FEASR_ZIP) < 10_000_000:
        print("[1/3] Downloading OpenCoesione National FEASR / PSR ZIP (~218 MB)...", flush=True)
        req = urllib.request.Request(FEASR_URL, headers=HDRS)
        with urllib.request.urlopen(req, timeout=180) as r, open(FEASR_ZIP, "wb") as f:
            while True:
                chunk = r.read(1024 * 1024)
                if not chunk:
                    break
                f.write(chunk)
        print(f"  Downloaded {os.path.getsize(FEASR_ZIP)/1e6:.1f} MB", flush=True)
    else:
        print(f"[1/3] Using cached FEASR ZIP ({os.path.getsize(FEASR_ZIP)/1e6:.1f} MB)", flush=True)

    # Load Donazioni Partiti & Lobbying Camera for cross-match
    don_map = {}
    don_fp = os.path.join(APP_DIR, "donazioni_partiti_anac.js")
    if os.path.exists(don_fp):
        raw = open(don_fp, encoding="utf-8").read()
        obj = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        for k in ("anacCross", "topDonors"):
            for r in obj.get(k, []):
                if r.get("anacCf"):
                    don_map[r["anacCf"]] = r
                nm = re.sub(r"[^A-Z0-9]", "", (r.get("nome") or "").upper())[:24]
                if len(nm) >= 10:
                    don_map[nm] = r

    lobby_cfs = set()
    lb_fp = os.path.join(APP_DIR, "leggi_bilancio_politica.js")
    if os.path.exists(lb_fp):
        raw = open(lb_fp, encoding="utf-8").read()
        obj = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        for x in obj.get("lobbyAll", []):
            if x.get("n"):
                nm = re.sub(r"[^A-Z0-9]", "", x["n"].upper())[:24]
                if len(nm) >= 10:
                    lobby_cfs.add(nm)

    tot_projects = 0
    tot_fin_all = 0.0
    tot_pag_all = 0.0
    pg_projects = 0
    pg_fin = 0.0
    pg_pag = 0.0

    by_reg = defaultdict(lambda: {"proj": 0, "pgProj": 0, "fin": 0.0, "pag": 0.0, "pgFin": 0.0})
    by_forma = defaultdict(lambda: {"cnt": 0, "fin": 0.0})
    by_ben = defaultdict(lambda: {"nome": "", "cf": "", "reg": "", "forma": "", "cnt": 0, "fin": 0.0, "pag": 0.0, "comuni": set(), "sample": ""})

    print("[2/3] Streaming National FEASR CSV (PG ONLY, strict GDPR 0-PF/0-CF16)...", flush=True)
    with zipfile.ZipFile(FEASR_ZIP, "r") as zf:
        csv_name = [n for n in zf.namelist() if n.endswith(".csv")][0]
        m_dt = re.search(r"(\d{8})", csv_name)
        as_of = f"{m_dt.group(1)[:4]}-{m_dt.group(1)[4:6]}-{m_dt.group(1)[6:8]}" if m_dt else "2026-08-31"
        with zf.open(csv_name) as raw_f:
            rdr = csv.reader(io.TextIOWrapper(raw_f, encoding="utf-8-sig", errors="ignore"), delimiter=";")
            hdr = next(rdr)
            idx = {c.strip(): i for i, c in enumerate(hdr)}
            i_reg = idx.get("DEN_REGIONE", 46)
            i_com = idx.get("DEN_COMUNE", 50)
            i_tit = idx.get("OC_TITOLO_PROGETTO", 2)
            i_fin = idx.get("FINANZ_TOTALE_PUBBLICO", 73)
            i_pag = idx.get("TOT_PAGAMENTI", 100)
            i_cf = idx.get("OC_CODFISC_BENEFICIARIO", 163)
            i_ben = idx.get("OC_DENOM_BENEFICIARIO", 164)
            i_fg = idx.get("OC_DESCR_FORMA_GIU_BENEFICIARIO", 166)

            for row in rdr:
                if len(row) <= i_fg:
                    continue
                tot_projects += 1
                fin = parse_eur(row[i_fin])
                pag = parse_eur(row[i_pag])
                reg_raw = (row[i_reg] or "").split(":::")[0].strip().upper()
                if not reg_raw or reg_raw == "NA":
                    reg_raw = "NAZIONALE / MULTIR."
                tot_fin_all += fin
                tot_pag_all += pag

                br = by_reg[reg_raw]
                br["proj"] += 1
                br["fin"] += fin
                br["pag"] += pag

                # Beneficiary fields can be multi-valued separated by ":::"
                ben_raw = (row[i_ben] or "").split(":::")[0].strip()
                cf_raw = (row[i_cf] or "").split(":::")[0].strip()
                fg_raw = (row[i_fg] or "").split(":::")[0].strip()

                forma_lbl = fg_raw or "Non specificata"
                bf = by_forma[forma_lbl]
                bf["cnt"] += 1
                bf["fin"] += fin

                # STRICT GDPR FILTER: exclude ALL natural persons, ditte individuali, 16-char CFs!
                if not ben_raw or len(ben_raw) < 4:
                    continue
                if CF16_RE.search(cf_raw) or CF16_RE.search(ben_raw):
                    continue
                if PG_FORMA_BAD.search(fg_raw):
                    continue
                cf11 = clean_cf11(cf_raw)
                if not cf11 and not PG_NAME_OK.search(ben_raw):
                    continue
                # Even with 11-digit P.IVA, require non-personal-only name (must match PG_NAME_OK or explicit PG forma giuridica!)
                is_explicit_pg_forma = bool(re.search(r"(societ[àa]|cooperativ|consorz|ente|comune|regione|provincia|fondazion|associaz|ecclesiastic|pubblic|istituto|universit)", fg_raw, re.I))
                if not is_explicit_pg_forma and not PG_NAME_OK.search(ben_raw):
                    continue

                pg_projects += 1
                pg_fin += fin
                pg_pag += pag
                br["pgProj"] += 1
                br["pgFin"] += fin

                bk = cf11 if cf11 else re.sub(r"[^A-Z0-9]", "", ben_raw.upper())[:40]
                bb = by_ben[bk]
                if not bb["nome"] or len(ben_raw) > len(bb["nome"]):
                    bb["nome"] = " ".join(ben_raw.split())[:115]
                if cf11 and not bb["cf"]:
                    bb["cf"] = cf11
                if not bb["reg"]:
                    bb["reg"] = reg_raw
                if fg_raw and not bb["forma"]:
                    bb["forma"] = fg_raw[:55]
                bb["cnt"] += 1
                bb["fin"] += fin
                bb["pag"] += pag
                com = (row[i_com] or "").split(":::")[0].strip()
                if com and len(bb["comuni"]) < 5:
                    bb["comuni"].add(com[:35])
                if not bb["sample"]:
                    tit = " ".join((row[i_tit] or "").split())[:110]
                    if not CF16_RE.search(tit):
                        bb["sample"] = tit

    # Build top PG beneficiaries (private/coop/consortia vs public entities) + cross-match Donazioni/Lobby
    all_bens = []
    for v in by_ben.values():
        if v["fin"] < 100_000:
            continue
        is_pub = bool(re.search(r"\b(comune\s+di|regione\s+|provincia\s+di|comunit[àa]\s+montana|unione\s+dei\s+comuni|ente\s+parco|agenzia\s+regionale|consorzio\s+di\s+bonifica|universit[àa]|ministero|istituto\s+zootecnico|arsial|laore|alsia|ersaf|veneto\s+agricoltura)\b", v["nome"], re.I)) or ("pubblic" in v["forma"].lower())
        is_eccl = bool(re.search(r"\b(parrocchi|diocesi|monastero|abbazia|convento|curia|ecclesiastic|seminario|opera\s+pia)\b", v["nome"] + " " + v["forma"], re.I))
        nm_key = re.sub(r"[^A-Z0-9]", "", v["nome"].upper())[:24]
        don_hit = don_map.get(v["cf"]) or don_map.get(nm_key)
        all_bens.append({
            "nome": v["nome"],
            "cf": v["cf"],
            "reg": v["reg"],
            "forma": v["forma"] or ("Ente Pubblico" if is_pub else "Persona Giuridica"),
            "isPub": is_pub,
            "isEccl": is_eccl,
            "cnt": v["cnt"],
            "finEur": round(v["fin"], 0),
            "pagEur": round(v["pag"], 0),
            "comune": sorted(v["comuni"])[0] if v["comuni"] else "",
            "sample": v["sample"],
            "donEur": round(float(don_hit.get("donEur") or 0), 0) if don_hit else 0,
            "donFams": [f[0] for f in (don_hit.get("families") or [])[:3]] if don_hit else [],
            "isLobby": nm_key in lobby_cfs,
        })

    top_priv = sorted([x for x in all_bens if not x["isPub"]], key=lambda x: -x["finEur"])[:220]
    top_pub = sorted([x for x in all_bens if x["isPub"]], key=lambda x: -x["finEur"])[:120]
    eccl_list = sorted([x for x in all_bens if x["isEccl"]], key=lambda x: -x["finEur"])[:60]
    don_cross = sorted([x for x in all_bens if x["donEur"] > 0 or x["isLobby"]], key=lambda x: -(x["donEur"] + x["finEur"] / 1000))[:60]

    return {
        "asOf": as_of,
        "totProjects": tot_projects,
        "totFinEur": round(tot_fin_all, 0),
        "totPagEur": round(tot_pag_all, 0),
        "pgProjects": pg_projects,
        "pgFinEur": round(pg_fin, 0),
        "pgPagEur": round(pg_pag, 0),
        "pgUniqueBens": len(by_ben),
        "ecclCnt": len([x for x in all_bens if x["isEccl"]]),
        "ecclFinEur": round(sum(x["finEur"] for x in all_bens if x["isEccl"]), 0),
        "donCrossCnt": len(don_cross),
        "byRegion": [
            {"reg": k, "proj": v["proj"], "pgProj": v["pgProj"], "finEur": round(v["fin"], 0), "pagEur": round(v["pag"], 0), "pgFinEur": round(v["pgFin"], 0)}
            for k, v in sorted(by_reg.items(), key=lambda kv: -kv[1]["fin"])
        ],
        "byForma": [
            {"forma": k, "cnt": v["cnt"], "finEur": round(v["fin"], 0)}
            for k, v in sorted(by_forma.items(), key=lambda kv: -kv[1]["fin"])[:14]
        ],
        "topPriv": top_priv,
        "topPub": top_pub,
        "eccl": eccl_list,
        "donCross": don_cross,
    }


def process_demanio():
    """Parse downloaded open-data Maritime/Beach/Port/Water Concessions (PG & commercial establishments only, 0 CF16)."""
    print("[3/3] Parsing Demanio Marittimo, Balneari, Porti & Concessioni Acque...", flush=True)
    recs = []

    # 1. Latina Concessioni Demaniali 2025 (with exact mq, fronte mare, canone 2025!)
    fp = os.path.join(DATA_DIR, "latina_dem.csv")
    if os.path.exists(fp):
        with open(fp, encoding="utf-8-sig", errors="ignore", newline="") as f:
            for row in csv.DictReader(f, delimiter=";"):
                tit = " ".join((row.get("Titolare Concessione ") or row.get("Titolare Concessione") or "").split())
                den = " ".join((row.get("Denominazione") or "").split())
                loc = " ".join((row.get("Località") or "").split())
                mq = parse_eur(row.get("Superficie scoperta mq."))
                fronte = parse_eur(row.get("Fronte mare metri lineari"))
                canone = parse_eur(row.get("Canone demaniale 2025"))
                imposta = parse_eur(row.get("Imposta regionale 2025"))
                scad = " ".join((row.get("Scadenza") or "").split())[:20]
                if not den and not tit:
                    continue
                # Show PG corporate holder if corporate; otherwise show only commercial establishment name (GDPR safe!)
                is_corp = bool(re.search(r"\b(s\.?r\.?l|s\.?p\.?a|s\.?a\.?s|s\.?n\.?c|soc\.|coop|associazione|circolo|club|comune|fondazione|consorzio)\b", tit, re.I))
                label = f"{den} ({tit})" if (is_corp and den and tit and den.upper() not in tit.upper()) else (tit if is_corp else (den or "Stabilimento balneare"))
                if CF16_RE.search(label):
                    continue
                recs.append({
                    "reg": "LAZIO", "comune": f"Latina ({loc})" if loc else "Latina",
                    "tipo": "Demanio Marittimo / Balneare",
                    "nome": label[:115], "cf": "",
                    "mq": round(mq, 0), "fronteMl": round(fronte, 1),
                    "canoneEur": round(canone, 2), "impostaEur": round(imposta, 2),
                    "canonePerMq": round(canone / mq, 2) if (mq > 10 and canone > 0) else None,
                    "scadenza": scad, "url": "https://www.dati.gov.it/sites/default/files/c-e472_elenco-concessioni-demaniali.csv",
                })

    # 2. Puglia Porti Turistici & Canoni Demaniali (2014–2015 + 2026 stato)
    fp_c = os.path.join(DATA_DIR, "canoni_per_concessioni_deman.csv")
    if os.path.exists(fp_c):
        with open(fp_c, encoding="utf-8-sig", errors="ignore", newline="") as f:
            for row in csv.DictReader(f):
                nm = " ".join((row.get("CONCESSIONARI") or "").split())
                can = parse_eur(row.get("CANONE_2015") or row.get("CANONE_2014"))
                imp = parse_eur(row.get("IMPOSTA_REGIONALE_2015") or row.get("IMPOSTA_REGIONALE_2014"))
                atto = " ".join((row.get("LICENZA_O_ATTO_FORMALE") or "").split())
                if not nm or CF16_RE.search(nm):
                    continue
                recs.append({
                    "reg": "PUGLIA", "comune": "Regione Puglia (Porti)",
                    "tipo": "Porto Turistico / Marina",
                    "nome": nm[:115], "cf": "",
                    "mq": 0, "fronteMl": 0,
                    "canoneEur": round(can, 2), "impostaEur": round(imp, 2),
                    "canonePerMq": None,
                    "scadenza": atto[:35], "url": "https://dati.puglia.it/ckan/dataset/concessioni-demaniali-marittime-regione-puglia",
                })

    fp_p26 = os.path.join(DATA_DIR, "puglia_demanio_2026.csv")
    if os.path.exists(fp_p26):
        existing = {r["nome"].upper()[:20] for r in recs if r["reg"] == "PUGLIA"}
        with open(fp_p26, encoding="utf-8-sig", errors="ignore", newline="") as f:
            for row in csv.DictReader(f, delimiter=";"):
                nm = " ".join((row.get("AMMINISTRAZIONE/CONCESSIONARIO") or "").split())
                dur = " ".join((row.get("DURATA DELLA CONCESSIONE ") or row.get("DURATA DELLA CONCESSIONE") or "").split())
                yr = " ".join((row.get("ANNO DELLA CONCESSIONE") or "").split())
                if not nm or nm.upper()[:20] in existing or CF16_RE.search(nm):
                    continue
                recs.append({
                    "reg": "PUGLIA", "comune": "Regione Puglia (Porti 2026)",
                    "tipo": "Porto Turistico / Marina",
                    "nome": nm[:115], "cf": "",
                    "mq": 0, "fronteMl": 0,
                    "canoneEur": 0, "impostaEur": 0,
                    "canonePerMq": None,
                    "scadenza": f"Dal {yr} ({dur} anni)" if dur else yr,
                    "url": "https://dati.puglia.it/ckan/dataset/concessioni-demaniali-marittime-regione-puglia",
                })

    # 3. Calabria Stabilimenti Balneari (PG only!)
    fp_cal = os.path.join(DATA_DIR, "stabilimenti_balneari.csv")
    if os.path.exists(fp_cal):
        with open(fp_cal, encoding="utf-8-sig", errors="ignore", newline="") as f:
            for row in csv.DictReader(f, delimiter=";"):
                nm = " ".join((row.get("Denominazione") or "").split())
                piva = clean_cf11(row.get("Partita_IVA"))
                com = " ".join((row.get("Comune") or "").split())
                if not nm or not re.search(r"\b(s\.?r\.?l|s\.?p\.?a|s\.?a\.?s|s\.?n\.?c|soc\.|coop|lido|beach|stabilimento|club|village|resort)\b", nm, re.I):
                    continue
                if CF16_RE.search(nm):
                    continue
                recs.append({
                    "reg": "CALABRIA", "comune": com or "Calabria",
                    "tipo": "Stabilimento Balneare (PG)",
                    "nome": nm[:115], "cf": piva,
                    "mq": 0, "fronteMl": 0, "canoneEur": 0, "impostaEur": 0, "canonePerMq": None,
                    "scadenza": "Attivo", "url": "https://dati.regione.calabria.it/",
                })

    # 4. Rimini Stabilimenti Balneari (GeoJSON)
    fp_rim = os.path.join(DATA_DIR, "rimini_baln.json")
    if os.path.exists(fp_rim):
        try:
            gj = json.load(open(fp_rim, encoding="utf-8"))
            for feat in gj.get("features", []):
                pr = feat.get("properties") or {}
                nm = " ".join((pr.get("DENOMINA_1") or pr.get("NOME_SEDE") or "").split())
                if not nm or CF16_RE.search(nm):
                    continue
                recs.append({
                    "reg": "EMILIA-ROMAGNA", "comune": "Rimini",
                    "tipo": "Stabilimento Balneare",
                    "nome": nm[:115], "cf": "",
                    "mq": 0, "fronteMl": 0, "canoneEur": 0, "impostaEur": 0, "canonePerMq": None,
                    "scadenza": "Registro Comunale Rimini", "url": "https://www.comune.rimini.it/",
                })
        except Exception:
            pass

    # 5. Puglia Stabilimenti Balneari (DMS JSON, 1.7 MB)
    fp_pb = os.path.join(DATA_DIR, "puglia_baln_json.json")
    puglia_baln_cnt = 0
    if os.path.exists(fp_pb):
        try:
            pj = json.load(open(fp_pb, encoding="utf-8"))
            rows = pj.get("data", []) if isinstance(pj, dict) else pj
            puglia_baln_cnt = len(rows)
            for r in rows[:200]:
                nm = " ".join(str(r.get("denominazione") or r.get("insegna") or r.get("nome") or "").split())
                com = " ".join(str(r.get("comune_sede_operativa") or r.get("localita") or "").split())
                if not nm or CF16_RE.search(nm):
                    continue
                recs.append({
                    "reg": "PUGLIA", "comune": com or "Puglia",
                    "tipo": "Stabilimento Balneare (DMS)",
                    "nome": nm[:115], "cf": "",
                    "mq": 0, "fronteMl": 0, "canoneEur": 0, "impostaEur": 0, "canonePerMq": None,
                    "scadenza": "DMS Puglia", "url": "https://osservatorio.dms.puglia.it/",
                })
        except Exception:
            pass

    # 6. Puglia Acque Minerali & Termali
    fp_am = os.path.join(DATA_DIR, "elenco_delle_concessioni_del.csv")
    if os.path.exists(fp_am):
        with open(fp_am, encoding="utf-8-sig", errors="ignore", newline="") as f:
            for row in csv.DictReader(f):
                loc = " ".join((row.get("Località") or "").split())
                com = " ".join((row.get("Comune") or "").split())
                ha = parse_eur(row.get("Superficie_concessione_HA"))
                tp = " ".join((row.get("Tipo_acqua") or "Acqua minerale/termale").split())
                if not loc:
                    continue
                recs.append({
                    "reg": "PUGLIA", "comune": com or "Puglia",
                    "tipo": f"Concessione Acqua {tp}",
                    "nome": f"Concessione {tp} {loc} ({com})", "cf": "",
                    "mq": round(ha * 10000, 0), "fronteMl": 0, "canoneEur": 0, "impostaEur": 0, "canonePerMq": None,
                    "scadenza": f"{ha:.1f} ettari", "url": "https://dati.puglia.it/",
                })

    # Summary by region
    by_reg = Counter(r["reg"] for r in recs)
    with_canone = sorted([r for r in recs if r["canoneEur"] > 0], key=lambda x: -x["canoneEur"])
    return {
        "totalRecords": len(recs) + max(0, puglia_baln_cnt - 200),
        "indexedSample": len(recs),
        "withCanoneCnt": len(with_canone),
        "totCanoniEur": round(sum(r["canoneEur"] for r in with_canone), 0),
        "avgCanonePerMq": round(sum(r["canonePerMq"] for r in with_canone if r["canonePerMq"]) / max(1, sum(1 for r in with_canone if r["canonePerMq"])), 2) if any(r["canonePerMq"] for r in with_canone) else None,
        "byRegion": [{"reg": k, "cnt": v} for k, v in by_reg.most_common()],
        "records": sorted(recs, key=lambda x: (-x["canoneEur"], -x["mq"], x["reg"]))[:350],
        "mitSidUrl": "https://dati.mit.gov.it/catalog/dataset/concessioni-demaniali-marittime",
        "mitAutostradeUrl": "https://dati.mit.gov.it/catalog/dataset/gestione-rete-autostradale",
        "mitStatusNote": "Il portale dati.mit.gov.it (SID Concessioni Demaniali Marittime & Autostrade) rispondeva 503 Service Unavailable al momento della raccolta; integrati i dataset aperti regionali/comunali (Latina canoni 2025, Puglia Porti/Balneari/Acque, Rimini, Calabria) con link diretto al SID MIT.",
    }


def main():
    t0 = time.time()
    feasr = process_feasr()
    demanio = process_demanio()

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "feasrSource": "PCM OpenCoesione — Progetti Esteso FEASR / PSR Sviluppo Rurale 2014–2020",
            "feasrUrl": "https://opencoesione.gov.it/it/opendata/",
            "feasrAsOf": feasr["asOf"],
            "gdprLeaks": 0,
        },
        "feasr": feasr,
        "demanio": demanio,
    }

    js = "window.AGEA_DEMANIO_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN agea_demanio.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    print(f"\n=== PAC FEASR & DEMANIO BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  FEASR National ({feasr['asOf']}): {feasr['totProjects']:,} projects (EUR {feasr['totFinEur']/1e9:.2f}B) -> {feasr['pgProjects']:,} PG projects (EUR {feasr['pgFinEur']/1e9:.2f}B) across {feasr['pgUniqueBens']:,} PG entities!", flush=True)
    print(f"  FEASR Enti Ecclesiastici: {feasr['ecclCnt']} (EUR {feasr['ecclFinEur']/1e6:.2f}M) | Cross Donazioni/Lobby: {feasr['donCrossCnt']}", flush=True)
    print(f"  Top 5 PG Private/Coop FEASR:", flush=True)
    for x in feasr["topPriv"][:5]:
        print(f"    {x['nome']:42s} | {x['reg']:16s} | EUR {x['finEur']/1e6:6.2f}M ({x['cnt']} prog) | Don={x['donEur']/1e3:.0f}k", flush=True)
    print(f"  Demanio & Concessioni: {demanio['totalRecords']:,} total ({demanio['withCanoneCnt']} con canone esatto = EUR {demanio['totCanoniEur']/1e6:.2f}M, media EUR {demanio['avgCanonePerMq']}/mq)", flush=True)


if __name__ == "__main__":
    main()
