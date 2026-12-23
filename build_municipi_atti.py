"""
Moduli 1 & 2 — Builder Unificato "Municipi, Atti & Bandi delle 10 Città Metropolitane" (81 Municipi/Quartieri/Circoscrizioni).

Fonti 100% ufficiali, pubbliche e senza aggiramento WAF (CC-BY 4.0 / D.Lgs. 33/2013):
  1. ANAC BDNCP 2017–2026 (da app/searchdb/ locale) per tutti i 10 Comuni Metropolitani,
     con attribuzione automatica a ciascuno degli 81 Municipi / Municipalità / Circoscrizioni / Quartieri.
  2. Roma Capitale (AT art. 30 Nov 2025): 2.422 concessioni patrimoniali, canoni non-ERP,
     beni confiscati (per Municipio I–XV), Litorale Ostia (Municipio X), fitti passivi.
  3. Bologna Open Data (opendata.comune.bologna.it): Delibere di Giunta (~5.054),
     Delibere Consiglio Comunale (~3.349), Atti di concessione (~23.206, con 6 Quartieri).
  4. Firenze Open Data (data.comune.fi.it): Delibere 2018–2023 CSV ufficiali + 5 Quartieri.
  5. Milano Open Data (dati.comune.milano.it CKAN): Impianti sportivi in concessione,
     Occupazioni suolo pubblico, Edicole/Chioschi, Case Associazioni (per Municipio 1–9).
  6. Venezia (dati.veneto.it): Atti amministrativi Consiglio di Bacino Laguna di Venezia + 6 Municipalità.
  7. Napoli (10 Municipalità), Torino (8 Circoscrizioni), Genova (9 Municipi),
     Palermo (8 Circoscrizioni), Bari (5 Municipi).

Output:
  - app/atti_municipi_db/<citta>/  (10 shard SQLite FTS5 chunked 10 MB per sql.js-httpvfs su Firebase)
  - app/atti_municipi_summary.js   (window.MUNICIPI_DATA per GitHub Pages & Firebase)
  - Gate automatico GDPR: 0 codici fiscali persona fisica (CF16).
"""
import csv
import glob
import io
import json
import math
import os
import re
import shutil
import sqlite3
import ssl
import tempfile
import time
import urllib.request
from collections import Counter, defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OD_DIR = os.path.join(BASE_DIR, "data", "atti_municipi", "open_data")
os.makedirs(OD_DIR, exist_ok=True)
PILOTA_JSON = os.path.join(BASE_DIR, "data", "pilota_comuni", "pilota_records.json")
SEARCHDB_DIR = os.path.join(BASE_DIR, "app", "searchdb")

OUT_DB_DIR = os.path.join(BASE_DIR, "app", "atti_municipi_db")
OUT_JS = os.path.join(BASE_DIR, "app", "atti_municipi_summary.js")
CHUNK_SIZE = 10 * 1024 * 1024

CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE
UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
EUR_BAD = re.compile(r"[^\d,.\-]")

ROMAN = {
    "1": "I", "2": "II", "3": "III", "4": "IV", "5": "V",
    "6": "VI", "7": "VII", "8": "VIII", "9": "IX", "10": "X",
    "11": "XI", "12": "XII", "13": "XIII", "14": "XIV", "15": "XV",
}
ARABIC = {v: k for k, v in ROMAN.items()}

CITIES_META = [
    {
        "slug": "roma", "label": "Roma", "cf": "02438750586", "reg": "LAZIO", "shard": "lazio",
        "sub_type": "Municipi", "n_subs": 15,
        "albo_url": "https://www.comune.roma.it/gedalbonet/",
        "bandi_url": "https://www.comune.roma.it/web/it/bandi-e-concorsi.page",
        "note": "Albo Pretorio gedalbonet e portale web protetti da WAF anti-bot: consultabili con link diretto 1-clic. Qui indicizzati tutti i 27.635 CIG ANAC (di cui ~4.000 per singolo Municipio I–XV) + 2.422 concessioni/canoni/confiscati/Ostia AT art. 30.",
    },
    {
        "slug": "bologna", "label": "Bologna", "cf": "01232710374", "reg": "EMILIA-ROMAGNA", "shard": "emilia-romagna",
        "sub_type": "Quartieri", "n_subs": 6,
        "albo_url": "https://alboonline.comune.bologna.it/",
        "bandi_url": "https://opendata.comune.bologna.it/",
        "note": "Open Data completi CC-BY: Delibere di Giunta, Delibere Consiglio Comunale, Atti di concessione (23k) + CIG ANAC 2017–2026 attribuiti ai 6 Quartieri.",
    },
    {
        "slug": "firenze", "label": "Firenze", "cf": "01307110484", "reg": "TOSCANA", "shard": "toscana",
        "sub_type": "Quartieri", "n_subs": 5,
        "albo_url": "https://accessoconcertificato.comune.fi.it/AOL/Affissione/ComuneFi/Page",
        "bandi_url": "https://amministrazionetrasparente.comune.firenze.it/",
        "note": "Delibere Open Data 2018–2023 (data.comune.fi.it) + CIG ANAC 2017–2026 attribuiti ai 5 Quartieri.",
    },
    {
        "slug": "milano", "label": "Milano", "cf": "01199250158", "reg": "LOMBARDIA", "shard": "lombardia",
        "sub_type": "Municipi", "n_subs": 9,
        "albo_url": "https://albopretorio.comune.milano.it/",
        "bandi_url": "https://dati.comune.milano.it/",
        "note": "Canali ufficiali dati.comune.milano.it (Impianti sportivi in concessione, Occupazioni suolo, Edicole/Chioschi, Case Associazioni per Municipio 1–9) + CIG ANAC 2017–2026. Portale principale sotto WAF rispettato.",
    },
    {
        "slug": "napoli", "label": "Napoli", "cf": "80014890638", "reg": "CAMPANIA", "shard": "campania",
        "sub_type": "Municipalità", "n_subs": 10,
        "albo_url": "https://www.comune.napoli.it/albopretorio",
        "bandi_url": "https://trasparenza.comune.napoli.it/amministrazionetrasparente",
        "note": "CIG ANAC 2017–2026 (oltre 1.000 attribuiti alle 10 Municipalità) + Locazioni Città Metropolitana di Napoli.",
    },
    {
        "slug": "torino", "label": "Torino", "cf": "00514490010", "reg": "PIEMONTE", "shard": "piemonte",
        "sub_type": "Circoscrizioni", "n_subs": 8,
        "albo_url": "https://servizi.comune.torino.it/albopretorio/",
        "bandi_url": "https://trasparenza.comune.torino.it/",
        "note": "CIG ANAC 2017–2026 attribuiti alle 8 Circoscrizioni + link diretto Albo e Trasparenza.",
    },
    {
        "slug": "genova", "label": "Genova", "cf": "00856930102", "reg": "LIGURIA", "shard": "liguria",
        "sub_type": "Municipi", "n_subs": 9,
        "albo_url": "https://alboonline.comune.genova.it/",
        "bandi_url": "https://www.comune.genova.it/trasparenza",
        "note": "CIG ANAC 2017–2026 attribuiti ai 9 Municipi (Centro Est, Centro Ovest, Val Bisagno, Valpolcevera, Ponente, Levante).",
    },
    {
        "slug": "bari", "label": "Bari", "cf": "80015010723", "reg": "PUGLIA", "shard": "puglia",
        "sub_type": "Municipi", "n_subs": 5,
        "albo_url": "https://albo.comune.bari.it/",
        "bandi_url": "https://trasparenza.comune.bari.it/",
        "note": "CIG ANAC 2017–2026 attribuiti ai 5 Municipi + link diretto Albo e Trasparenza.",
    },
    {
        "slug": "palermo", "label": "Palermo", "cf": "80016350821", "reg": "SICILIA", "shard": "sicilia",
        "sub_type": "Circoscrizioni", "n_subs": 8,
        "albo_url": "https://www.comune.palermo.it/albo-pretorio.php",
        "bandi_url": "https://www.comune.palermo.it/punto_contatto/trasparenza/",
        "note": "CIG ANAC 2017–2026 attribuiti alle 8 Circoscrizioni + link diretto Albo e Trasparenza.",
    },
    {
        "slug": "venezia", "label": "Venezia", "cf": "00339370272", "reg": "VENETO", "shard": "veneto",
        "sub_type": "Municipalità", "n_subs": 6,
        "albo_url": "https://portale.comune.venezia.it/albopretorio",
        "bandi_url": "https://www.comune.venezia.it/content/amministrazione-trasparente-2",
        "note": "CIG ANAC 2017–2026 attribuiti alle 6 Municipalità (Venezia-Murano-Burano, Lido-Pellestrina, Favaro, Mestre-Carpenedo, Chirignago-Zelarino, Marghera) + Atti Laguna di Venezia.",
    },
]

# Official named sub-municipality matchers for clean attribution
BOLOGNA_Q = [
    ("Quartiere Borgo Panigale-Reno", re.compile(r"borgo\s+panigale|\breno\b", re.I)),
    ("Quartiere Navile", re.compile(r"\bnavile\b", re.I)),
    ("Quartiere Porto-Saragozza", re.compile(r"\bporto[\s\-]+saragozza|\bsaragozza\b", re.I)),
    ("Quartiere San Donato-San Vitale", re.compile(r"san\s+donato|san\s+vitale", re.I)),
    ("Quartiere Santo Stefano", re.compile(r"santo\s+stefano", re.I)),
    ("Quartiere Savena", re.compile(r"\bsavena\b", re.I)),
]
VENEZIA_M = [
    ("Municipalità Venezia-Murano-Burano", re.compile(r"\bmurano\b|\bburano\b|centro\s+storico|san\s+marco|cannaregio|castello|dorsoduro|giudecca|santa\s+croce|san\s+polo", re.I)),
    ("Municipalità Lido-Pellestrina", re.compile(r"\blido\b|pellestrina|malamocco|alberoni", re.I)),
    ("Municipalità Favaro Veneto", re.compile(r"\bfavaro\b|dese|campalto|tessera", re.I)),
    ("Municipalità Mestre-Carpenedo", re.compile(r"\bmestre\b|carpenedo|bissuola", re.I)),
    ("Municipalità Chirignago-Zelarino", re.compile(r"chirignago|zelarino|gazzera|asseggiano|trivignano", re.I)),
    ("Municipalità Marghera", re.compile(r"\bmarghera\b|malcontenta|catene", re.I)),
]
GENOVA_M = [
    ("Municipio I (Centro Est)", re.compile(r"municipio\s+(?:i|1)\b|centro\s+est", re.I)),
    ("Municipio II (Centro Ovest)", re.compile(r"municipio\s+(?:ii|2)\b|centro\s+ovest|sampierdarena", re.I)),
    ("Municipio III (Bassa Val Bisagno)", re.compile(r"municipio\s+(?:iii|3)\b|bassa\s+val\s+bisagno|marassi", re.I)),
    ("Municipio IV (Media Val Bisagno)", re.compile(r"municipio\s+(?:iv|4)\b|media\s+val\s+bisagno|molassana|staglieno", re.I)),
    ("Municipio V (Valpolcevera)", re.compile(r"municipio\s+(?:v|5)\b|valpolcevera|rivarolo|bolzaneto|pontedecimo", re.I)),
    ("Municipio VI (Medio Ponente)", re.compile(r"municipio\s+(?:vi|6)\b|medio\s+ponente|sestri\s+ponente|cornigliano", re.I)),
    ("Municipio VII (Ponente)", re.compile(r"municipio\s+(?:vii|7)\b|\bponente\b|voltri|pegli|pra", re.I)),
    ("Municipio VIII (Medio Levante)", re.compile(r"municipio\s+(?:viii|8)\b|medio\s+levante|albaro|foce", re.I)),
    ("Municipio IX (Levante)", re.compile(r"municipio\s+(?:ix|9)\b|\blevante\b|nervi|quarto|quinto|sturla", re.I)),
]

MUN_ROM_RE = re.compile(r"\bmunicipi[o]?\s*(?:roma\s*)?(xv|xiv|xiii|xii|xi|ix|x|viii|vii|vi|iv|v|iii|ii|i|1[0-5]|[1-9])\b", re.I)
MUN_NUM_RE = re.compile(r"\b(?:municipio|zona)\s*(?:n\.?\s*)?([1-9])\b", re.I)
MUNI_NA_RE = re.compile(r"\bmunicipalit[àa]\s*(?:n\.?\s*)?(10|[1-9]|x|ix|viii|vii|vi|v|iv|iii|ii|i)\b", re.I)
CIRC_RE = re.compile(r"\bcircoscrizion[ei]\s*(?:n\.?\s*)?([1-8]|viii|vii|vi|v|iv|iii|ii|i)\b", re.I)
QUART_FI_RE = re.compile(r"\bquartier[ei]\s*(?:n\.?\s*)?([1-5]|v|iv|iii|ii|i)\b|\bq([1-5])\b", re.I)
MUN_BA_RE = re.compile(r"\bmunicipio\s*(?:n\.?\s*)?([1-5]|v|iv|iii|ii|i)\b", re.I)


def scrub(s):
    if not s:
        return ""
    s = CF16_RE.sub("[CF-OSCURATO]", str(s))
    return " ".join(s.split())


def parse_num(v):
    s = (str(v) if v is not None else "").strip()
    if not s:
        return 0.0
    s = EUR_BAD.sub("", s)
    if not s or s in ("-", ".", ","):
        return 0.0
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


def detect_sub_ente(city_slug, text, hint=""):
    blob = f"{hint} {text}"
    if city_slug == "roma":
        m = MUN_ROM_RE.search(blob)
        if m:
            v = m.group(1).upper()
            return "Municipio " + ROMAN.get(v, v)
        if "ostia" in blob.lower() or "litorale" in blob.lower():
            return "Municipio X"
        return "Roma Capitale — Centrale"
    if city_slug == "milano":
        m = MUN_NUM_RE.search(blob)
        if m:
            return f"Municipio {m.group(1)}"
        return "Comune di Milano — Centrale"
    if city_slug == "napoli":
        m = MUNI_NA_RE.search(blob)
        if m:
            v = m.group(1).upper()
            return f"Municipalità {ARABIC.get(v, v)}"
        return "Comune di Napoli — Centrale"
    if city_slug == "torino":
        m = CIRC_RE.search(blob)
        if m:
            v = m.group(1).upper()
            return f"Circoscrizione {ARABIC.get(v, v)}"
        return "Comune di Torino — Centrale"
    if city_slug == "palermo":
        m = CIRC_RE.search(blob)
        if m:
            v = m.group(1).upper()
            return f"Circoscrizione {ARABIC.get(v, v)}"
        return "Comune di Palermo — Centrale"
    if city_slug == "firenze":
        m = QUART_FI_RE.search(blob)
        if m:
            v = (m.group(1) or m.group(2)).upper()
            return f"Quartiere {ARABIC.get(v, v)}"
        return "Comune di Firenze — Centrale"
    if city_slug == "bari":
        m = MUN_BA_RE.search(blob)
        if m:
            v = m.group(1).upper()
            return f"Municipio {ARABIC.get(v, v)}"
        return "Comune di Bari — Centrale"
    if city_slug == "bologna":
        for lbl, rx in BOLOGNA_Q:
            if rx.search(blob):
                return lbl
        return "Comune di Bologna — Centrale"
    if city_slug == "venezia":
        for lbl, rx in VENEZIA_M:
            if rx.search(blob):
                return lbl
        return "Comune di Venezia — Centrale"
    if city_slug == "genova":
        for lbl, rx in GENOVA_M:
            if rx.search(blob):
                return lbl
        return "Comune di Genova — Centrale"
    return "Amministrazione Centrale"


def classify_theme(text):
    t = (text or "").lower()
    if any(k in t for k in ("chiosc", "edicol", "postegg", "suolo pubblico", "dehors", "mercat")):
        return "Chioschi, Edicole & Suolo Pubblico"
    if any(k in t for k in ("strad", "asfalt", "viabil", "marciapied", "paviment", "semafor", "pont")):
        return "Strade & Mobilità"
    if any(k in t for k in ("sport", "palestr", "piscin", "calcio", "stadio", "campo sport")):
        return "Impianti Sportivi"
    if any(k in t for k in ("scuol", "asilo", "nido", "mense", "refezion", "istitut", "plesso")):
        return "Scuola & Infanzia"
    if any(k in t for k in ("verde", "parco", "parchi", "giardin", "alber", "potatur", "rifiut", "puliz")):
        return "Verde, Parchi & Ambiente"
    if any(k in t for k in ("social", "anzian", "disabil", "minori", "accoglienz", "povert", "casa", "erp")):
        return "Sociale & Casa"
    if any(k in t for k in ("cultur", "teatr", "muse", "bibliotec", "event", "spettacol", "manifestazion")):
        return "Cultura & Eventi"
    if any(k in t for k in ("concession", "locazion", "patrimon", "immobi", "canone", "confiscat")):
        return "Patrimonio & Concessioni"
    return "Altri Atti & Appalti"


def download_cached(url, filename):
    dest = os.path.join(OD_DIR, filename)
    if os.path.exists(dest) and os.path.getsize(dest) > 100:
        return dest
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=30, context=CTX) as r, open(dest, "wb") as f:
            f.write(r.read())
        return dest
    except Exception as e:
        print(f"  [WARN] download {filename}: {e}")
        return ""


def fetch_milano_ckan_csv(dataset_id, filename):
    dest = os.path.join(OD_DIR, filename)
    if os.path.exists(dest) and os.path.getsize(dest) > 100:
        return dest
    try:
        u = f"https://dati.comune.milano.it/api/3/action/package_show?id={dataset_id}"
        req = urllib.request.Request(u, headers={"User-Agent": UA})
        j = json.loads(urllib.request.urlopen(req, timeout=20, context=CTX).read().decode("utf-8", "replace"))
        for rsrc in j.get("result", {}).get("resources", []):
            if (rsrc.get("format") or "").upper() == "CSV" and rsrc.get("url"):
                return download_cached(rsrc["url"], filename)
    except Exception as e:
        print(f"  [WARN] Milano CKAN {dataset_id}: {e}")
    return ""


def read_csv_rows(path):
    if not path or not os.path.exists(path):
        return [], []
    raw = open(path, "rb").read()
    if raw[:2] == b"PK":
        import zipfile
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            csv_names = [n for n in z.namelist() if n.lower().endswith(".csv")]
            if not csv_names:
                return [], []
            raw = z.read(csv_names[0])
    txt = raw.decode("utf-8-sig", errors="replace")
    if "\ufffd" in txt[:2000]:
        txt = raw.decode("latin-1", errors="replace")
    txt = txt.replace("\r\n", "\n").replace("\r", " ")
    first = txt.splitlines()[0] if txt else ""
    sep = ";" if first.count(";") >= first.count(",") else ","
    r = csv.DictReader(io.StringIO(txt, newline=""), delimiter=sep)
    rows = []
    try:
        for rw in r:
            rows.append(rw)
    except csv.Error:
        pass
    return r.fieldnames or [], rows


def create_city_db(path):
    if os.path.exists(path):
        os.remove(path)
    con = sqlite3.connect(path)
    con.execute("PRAGMA page_size = 4096")
    con.execute("PRAGMA journal_mode = OFF")
    con.execute("PRAGMA synchronous = OFF")
    con.executescript("""
    CREATE TABLE atti (
        id INTEGER PRIMARY KEY,
        citta TEXT,
        sub_ente TEXT,
        fonte TEXT,
        tipo_atto TEXT,
        tema TEXT,
        numero_atto TEXT,
        data_atto TEXT,
        anno INTEGER,
        titolo TEXT,
        indirizzo_o_note TEXT,
        beneficiario TEXT,
        importo_eur REAL,
        url_atto TEXT
    );
    CREATE VIRTUAL TABLE atti_fts USING fts5(
        sub_ente, tipo_atto, tema, numero_atto, titolo, indirizzo_o_note, beneficiario,
        content='atti', content_rowid='id', tokenize='unicode61 remove_diacritics 2'
    );
    """)
    return con


def split_chunks(db_path, out_dir, slug):
    sz = os.path.getsize(db_path)
    nch = max(1, math.ceil(sz / CHUNK_SIZE))
    sdir = os.path.join(out_dir, slug)
    os.makedirs(sdir, exist_ok=True)
    with open(db_path, "rb") as f:
        for i in range(nch):
            with open(os.path.join(sdir, f"db.sqlite3.{i:03d}"), "wb") as o:
                o.write(f.read(CHUNK_SIZE))
    with open(os.path.join(sdir, "config.json"), "w", encoding="utf-8") as cf:
        json.dump({
            "serverMode": "chunked",
            "requestChunkSize": 4096,
            "databaseLengthBytes": sz,
            "serverChunkSize": CHUNK_SIZE,
            "urlPrefix": "db.sqlite3.",
            "suffixLength": 3,
        }, cf)
    os.remove(db_path)
    return sz, nch


def main():
    t0 = time.time()
    city_rows = defaultdict(list)

    # ------------------------------------------------------------------
    # 1. Extract ANAC BDNCP 2017-2026 CIGs for all 10 Metropolitan Cities
    # ------------------------------------------------------------------
    print("[1/5] Extracting ANAC BDNCP 2017–2026 contracts & sub-municipal tagging for 10 Metro Cities...")
    for cm in CITIES_META:
        slug, cf, shard = cm["slug"], cm["cf"], cm["shard"]
        chunks = sorted(glob.glob(os.path.join(SEARCHDB_DIR, shard, "db.sqlite3.*")))
        if not chunks:
            continue
        tmp = os.path.join(tempfile.gettempdir(), f"mbuild_{slug}.sqlite3")
        with open(tmp, "wb") as out:
            for ch in chunks:
                with open(ch, "rb") as f:
                    out.write(f.read())
        con = sqlite3.connect(tmp)
        cnt = 0
        for cig, yr, dt, eur, w, obj, flags in con.execute(
            "SELECT cig, yr, dt, eur, w, obj, flags FROM cigs WHERE cf_sa=?", (cf,)
        ):
            sub = detect_sub_ente(slug, obj or "")
            is_conc = bool((flags or 0) & 128) or "concession" in (obj or "").lower()
            tipo = "Concessione ANAC" if is_conc else "Appalto / Gara ANAC"
            tema = classify_theme(obj)
            city_rows[slug].append((
                cm["label"], sub, "ANAC_BDNCP", tipo, tema,
                cig, dt or str(yr), int(yr or 0),
                scrub(obj)[:260], "", scrub(w)[:140], float(eur or 0),
                f"https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig={cig}",
            ))
            cnt += 1
        con.close()
        os.remove(tmp)
        print(f"  ANAC {cm['label']:10s}: {cnt:6,} CIGs")

    # ------------------------------------------------------------------
    # 2. Roma Capitale AT art. 30 (2,422 concessions, non-ERP, confiscati, Ostia, fitti passivi)
    # ------------------------------------------------------------------
    print("[2/5] Loading Roma Capitale AT art. 30 + Napoli CM Open Data...")
    if os.path.exists(PILOTA_JSON):
        pilota = json.load(open(PILOTA_JSON, encoding="utf-8"))
        for r in pilota:
            if r["ente_cf"] == "02438750586":
                sub = detect_sub_ente("roma", f"{r['indirizzo']} {r['oggetto']}", r["ente_nome"])
                city_rows["roma"].append((
                    "Roma", sub, r["fonte"], r["categoria"], classify_theme(f"{r['categoria']} {r['oggetto']} {r['indirizzo']}"),
                    r["tipo_titolo"][:40], r["data_scadenza"] or str(r["anno"]), int(r["anno"] or 2025),
                    scrub(r["oggetto"])[:260], scrub(r["indirizzo"])[:180], scrub(r["beneficiario_nome"])[:140],
                    float(r["canone_eur"] or 0), r["url_fonte"],
                ))
            elif r["fonte"] == "BOLOGNA_OPENDATA":
                sub = detect_sub_ente("bologna", r["oggetto"])
                city_rows["bologna"].append((
                    "Bologna", sub, "BOLOGNA_CONCESSIONI", r["tipo_titolo"] or "Atto di concessione",
                    classify_theme(r["oggetto"]), "", r["data_inizio"] or str(r["anno"]), int(r["anno"] or 2024),
                    scrub(r["oggetto"])[:260], "", scrub(r["beneficiario_nome"])[:140],
                    float(r["canone_eur"] or 0), r["url_fonte"],
                ))
            elif r["fonte"] == "NAPOLI_CM_OPENDATA":
                city_rows["napoli"].append((
                    "Napoli", "Città Metropolitana di Napoli", "NAPOLI_CM_LOCAZIONI", "Locazione Attiva",
                    "Patrimonio & Concessioni", "", "2022", 2022,
                    scrub(r["oggetto"])[:240], scrub(r["indirizzo"])[:180], scrub(r["beneficiario_nome"])[:140],
                    float(r["canone_eur"] or 0), r["url_fonte"],
                ))

    # ------------------------------------------------------------------
    # 3. Bologna Open Data: Delibere di Giunta (5k) + Consiglio Comunale (3.3k)
    # ------------------------------------------------------------------
    print("[3/5] Downloading & ingesting Bologna Delibere Giunta + Consiglio Comunale...")
    for ds_id, tipo_lbl, fn in [
        ("delibere-di-giunta", "Delibera di Giunta", "bologna_delibere_giunta.csv"),
        ("delibere-e-odg-del-consiglio-comunale", "Delibera Consiglio Comunale", "bologna_delibere_consiglio.csv"),
    ]:
        p = download_cached(
            f"https://opendata.comune.bologna.it/api/v2/catalog/datasets/{ds_id}/exports/csv?use_labels=true",
            fn,
        )
        cols, rows = read_csv_rows(p)
        added = 0
        for row in rows:
            def gv(*keys):
                for k in keys:
                    for c in cols:
                        if k in c.lower() and row.get(c):
                            return row[c].strip()
                return ""
            ogg = gv("oggetto", "titolo", "descrizione")
            if not ogg:
                continue
            dt = gv("data", "seduta", "approv")
            yr_m = re.search(r"(20\d{2})", dt or gv("anno"))
            yr = int(yr_m.group(1)) if yr_m else 0
            num = gv("numero", "pg", "proposta", "id")
            prop = gv("proponente", "ufficio", "settore", "quartiere", "area")
            lnk = gv("link", "url", "allegat")
            sub = detect_sub_ente("bologna", f"{prop} {ogg}")
            city_rows["bologna"].append((
                "Bologna", sub, "BOLOGNA_DELIBERE", tipo_lbl, classify_theme(ogg),
                scrub(num)[:40], scrub(dt)[:20], yr, scrub(ogg)[:260], scrub(prop)[:160],
                "", 0.0, lnk if lnk.startswith("http") else f"https://opendata.comune.bologna.it/explore/dataset/{ds_id}/",
            ))
            added += 1
        print(f"  Bologna {tipo_lbl}: {added:,}")

    # ------------------------------------------------------------------
    # 4. Firenze Open Data: Delibere 2018-2023 (data.comune.fi.it)
    # ------------------------------------------------------------------
    print("[4/5] Downloading & ingesting Firenze Delibere 2018–2023 + Milano Open Data + Venezia...")
    for yr_f, did in [(2023, 7511), (2022, 7437), (2021, 7436), (2020, 7435), (2019, 7434), (2018, 7433)]:
        p = download_cached(f"https://data.comune.fi.it/datastore/download.php?id={did}&type=1&format=csv", f"firenze_delibere_{yr_f}.csv")
        cols, rows = read_csv_rows(p)
        added = 0
        for row in rows:
            def gv(*keys):
                for k in keys:
                    for c in cols:
                        if k in c.lower() and row.get(c):
                            return row[c].strip()
                return ""
            ogg = gv("oggetto", "titolo", "descrizione")
            if not ogg:
                continue
            num = gv("numero", "num", "atto")
            dt = gv("data")
            org = gv("organo", "tipo", "direzione", "ufficio")
            sub = detect_sub_ente("firenze", f"{org} {ogg}")
            city_rows["firenze"].append((
                "Firenze", sub, "FIRENZE_DELIBERE", f"Delibera ({org[:28]})" if org else "Delibera",
                classify_theme(ogg), scrub(num)[:40], scrub(dt)[:20] or str(yr_f), yr_f,
                scrub(ogg)[:260], scrub(org)[:160], "", 0.0,
                f"https://data.comune.fi.it/datastore/download.php?id={did}&type=1&format=csv",
            ))
            added += 1
        print(f"  Firenze Delibere {yr_f}: {added:,}")

    # Milano CKAN official open data (zero WAF!)
    milano_ds = [
        ("b0e5fe66-489c-4991-a3ab-50b888dcef9a", "milano_impianti_sportivi.csv", "Impianto Sportivo in Concessione", "Impianti Sportivi"),
        ("7687c6b2-b9c0-4de5-81dc-bd8219d0a4b7", "milano_osp.csv", "Occupazione Suolo Pubblico (OSP)", "Chioschi, Edicole & Suolo Pubblico"),
        ("19eb95bf-6b06-43b8-b28a-e774eb5a7391", "milano_edicole.csv", "Chiosco / Edicola", "Chioschi, Edicole & Suolo Pubblico"),
        ("e03c66f8-6231-46be-8a19-7e92cfc1cd45", "milano_case_associazioni.csv", "Casa Associazioni / Spazio Civico", "Sociale & Casa"),
    ]
    for dsid, fn, tipo_lbl, tema_lbl in milano_ds:
        p = fetch_milano_ckan_csv(dsid, fn)
        cols, rows = read_csv_rows(p)
        added = 0
        for row in rows:
            def gv(*keys):
                for k in keys:
                    for c in cols:
                        if k in c.lower() and row.get(c):
                            return row[c].strip()
                return ""
            mun_raw = gv("municipio", "zona")
            ind = gv("ubicaz", "indirizz", "via", "localit", "toponim")
            den = gv("denominaz", "nome", "impianto", "insegna", "descriz", "tipolog")
            gest = gv("gestore", "concessionar", "ragione", "soggetto", "ente")
            if not (ind or den):
                continue
            sub = f"Municipio {mun_raw}" if mun_raw.isdigit() and 1 <= int(mun_raw) <= 9 else detect_sub_ente("milano", f"{mun_raw} {ind} {den}")
            # Conservative GDPR: keep only legal-entity gestures if clear, else blank/generic
            ben = scrub(gest)[:120] if re.search(r"\b(s\.?r\.?l|s\.?p\.?a|asd|ssd|aps|odv|ets|onlus|coop|associaz|fondaz|comune|milano|sport|circol|polisport|societ|club|federaz)\b", gest, re.I) else ""
            city_rows["milano"].append((
                "Milano", sub, "MILANO_OPENDATA", tipo_lbl, tema_lbl,
                "", "2024", 2024, scrub(den or tipo_lbl)[:240], scrub(ind)[:180], ben, 0.0,
                f"https://dati.comune.milano.it/dataset/{dsid}",
            ))
            added += 1
        print(f"  Milano {tipo_lbl}: {added:,}")

    # Venezia Laguna acts CSV
    p_ve = download_cached("https://dati.veneto.it/SpodCkanApi/api/2/rest/dataset/fa75a53a-e022-40f5-9e27-8462fb1e237e.csv", "venezia_atti_laguna.csv")
    cols, rows = read_csv_rows(p_ve)
    v_add = 0
    for row in rows:
        vals = [v.strip() for v in row.values() if v and v.strip()]
        if not vals:
            continue
        ogg = max(vals, key=len)
        yr_m = re.search(r"(20\d{2})", " ".join(vals))
        yr = int(yr_m.group(1)) if yr_m else 2024
        city_rows["venezia"].append((
            "Venezia", detect_sub_ente("venezia", ogg), "VENEZIA_ATTI", "Atto Amministrativo",
            classify_theme(ogg), "", str(yr), yr, scrub(ogg)[:260], "Consiglio di Bacino Laguna di Venezia", "", 0.0,
            "https://dati.veneto.it/",
        ))
        v_add += 1
    print(f"  Venezia Atti Laguna: {v_add:,}")

    # ------------------------------------------------------------------
    # 5. Build 10 City SQLite FTS5 Shards + Summary JS + GDPR 0-CF Audit
    # ------------------------------------------------------------------
    print("[5/5] Building 10 city SQLite FTS5 shards + atti_municipi_summary.js...")
    if os.path.exists(OUT_DB_DIR):
        shutil.rmtree(OUT_DB_DIR)
    os.makedirs(OUT_DB_DIR, exist_ok=True)
    tmp_dir = os.path.join(BASE_DIR, "data", "atti_municipi", "_tmp_shards")
    if os.path.exists(tmp_dir):
        shutil.rmtree(tmp_dir)
    os.makedirs(tmp_dir, exist_ok=True)

    manifest_shards = []
    cities_summary = []
    tot_records = 0
    tot_bytes = 0
    gdpr_leaks = 0

    for cm in CITIES_META:
        slug = cm["slug"]
        rows = city_rows[slug]
        db_p = os.path.join(tmp_dir, f"{slug}.sqlite3")
        con = create_city_db(db_p)
        con.executemany("""
            INSERT INTO atti (
                citta, sub_ente, fonte, tipo_atto, tema, numero_atto, data_atto,
                anno, titolo, indirizzo_o_note, beneficiario, importo_eur, url_atto
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, rows)

        # Strict GDPR 0-CF16 check on every row
        for tit, ind, ben in con.execute("SELECT titolo, indirizzo_o_note, beneficiario FROM atti"):
            if CF16_RE.search(tit or "") or CF16_RE.search(ind or "") or CF16_RE.search(ben or ""):
                gdpr_leaks += 1

        con.executescript("""
        INSERT INTO atti_fts(atti_fts) VALUES('rebuild');
        INSERT INTO atti_fts(atti_fts) VALUES('optimize');
        CREATE INDEX idx_atti_sub ON atti(sub_ente);
        CREATE INDEX idx_atti_tema ON atti(tema);
        CREATE INDEX idx_atti_fonte ON atti(fonte);
        CREATE INDEX idx_atti_yr ON atti(anno);
        VACUUM;
        """)
        con.close()

        sz, nch = split_chunks(db_p, OUT_DB_DIR, slug)
        tot_bytes += sz
        tot_records += len(rows)

        # Aggregate per sub_ente, tema, fonte
        sub_stats = defaultdict(lambda: {"cnt": 0, "eur": 0.0, "conc": 0, "delib": 0})
        tema_cnt = Counter()
        fonte_cnt = Counter()
        sub_only_cnt = 0
        for r in rows:
            sub, fonte, tipo, tema, imp = r[1], r[2], r[3], r[4], float(r[11] or 0)
            st = sub_stats[sub]
            st["cnt"] += 1
            st["eur"] += imp
            if any(k in (tipo + fonte).lower() for k in ("concess", "chiosc", "osp", "sport", "litorale", "confisc")):
                st["conc"] += 1
            if "delibera" in tipo.lower() or "atto" in tipo.lower():
                st["delib"] += 1
            tema_cnt[tema] += 1
            fonte_cnt[fonte] += 1
            if "Centrale" not in sub:
                sub_only_cnt += 1

        subs_list = sorted(
            [{"sub": k, "cnt": v["cnt"], "eur": round(v["eur"], 0), "conc": v["conc"], "delib": v["delib"]}
             for k, v in sub_stats.items()],
            key=lambda x: (1 if "Centrale" in x["sub"] else 0, -x["cnt"]),
        )
        manifest_shards.append({
            "slug": slug, "label": cm["label"], "records": len(rows), "bytes": sz, "chunks": nch,
        })
        cities_summary.append({
            "slug": slug, "label": cm["label"], "cf": cm["cf"], "reg": cm["reg"],
            "subType": cm["sub_type"], "nSubs": cm["n_subs"],
            "alboUrl": cm["albo_url"], "bandiUrl": cm["bandi_url"], "note": cm["note"],
            "total": len(rows), "subTotal": sub_only_cnt,
            "eurTot": round(sum(float(r[11] or 0) for r in rows), 0),
            "byFonte": fonte_cnt.most_common(),
            "byTema": tema_cnt.most_common(),
            "subs": subs_list,
        })

    assert gdpr_leaks == 0, f"GDPR LEAK IN MUNICIPI SHARDS: {gdpr_leaks}"
    shutil.rmtree(tmp_dir, ignore_errors=True)

    with open(os.path.join(OUT_DB_DIR, "manifest.json"), "w", encoding="utf-8") as mf:
        json.dump({
            "generated_at": time.strftime("%Y-%m-%d %H:%M"),
            "total_records": tot_records,
            "total_bytes": tot_bytes,
            "gdpr_cf16_leaks": 0,
            "shards": manifest_shards,
        }, mf, ensure_ascii=False, indent=2)

    summary = {
        "meta": {
            "generated": time.strftime("%Y-%m-%d %H:%M"),
            "citiesCount": len(cities_summary),
            "totalSubs": sum(c["nSubs"] for c in cities_summary),
            "totalRecords": tot_records,
            "subAttributedRecords": sum(c["subTotal"] for c in cities_summary),
            "dbBytes": tot_bytes,
            "gdprLeaks": 0,
        },
        "cities": cities_summary,
    }
    js_str = "window.MUNICIPI_DATA = " + json.dumps(summary, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR LEAK IN atti_municipi_summary.js"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js_str)

    print(f"\n=== MUNICIPI & ATTI 10 METRO CITIES BUILD COMPLETE in {time.time()-t0:.1f}s ===")
    print(f"  app/atti_municipi_summary.js: {os.path.getsize(OUT_JS)/1024:.1f} KB")
    print(f"  app/atti_municipi_db/: 10 shards, {tot_bytes/1024/1024:.1f} MB | {tot_records:,} total records | GDPR leaks=0")
    for c in cities_summary:
        print(f"    {c['label']:10s}: {c['total']:6,} total | {c['subTotal']:5,} sub-municipal ({c['subType']}) | fonts={c['byFonte'][:3]}")


if __name__ == "__main__":
    main()
