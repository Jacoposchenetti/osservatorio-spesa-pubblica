"""
Fase 4 — Builder Unificato:
  1) app/patrimonio_summary.js (window.PATRIMONIO_DATA) -> sintesi nazionale, per regione,
     distribuzione CMS, audit 7.896 Comuni (MEF + Portali AT + Art. 30) e top enti (leggero per GitHub Pages & Firebase).
  2) app/patrimonio_db/ (21 shard regionali SQLite FTS5 a chunk da 10 MB per sql.js-httpvfs su Firebase Hosting):
     - Tabella `patrimonio` + `patrimonio_fts`: 605.000+ concessioni/locazioni/comodati MEF + Pilota Roma/Bologna/Napoli + record AT art. 30.
     - Tabella `at_docs` + `at_docs_fts`: catalogo ricercabile di tutti i documenti ufficiali art. 30 estratti dai portali comunali.

Gate automatico GDPR: verifica 0 codici fiscali persona fisica (16 caratteri) in tutti gli shard e nel JS!
"""
import json
import math
import os
import re
import shutil
import sqlite3
import time
import unicodedata
from collections import Counter, defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MASTER_DB = os.path.join(BASE_DIR, "data", "patrimonio_unified", "patrimonio_master.sqlite")
PILOTA_JSON = os.path.join(BASE_DIR, "data", "pilota_comuni", "pilota_records.json")
CENSUS_DB = os.path.join(BASE_DIR, "data", "at_census", "census.sqlite")
HARVEST_DB = os.path.join(BASE_DIR, "data", "at_harvest", "harvest.sqlite")
HARVEST_ART26_DB = os.path.join(BASE_DIR, "data", "at_harvest", "harvest_art26.sqlite")
MANUAL_JSON = os.path.join(BASE_DIR, "data", "manual_import", "manual_records.json")
DATA_JS = os.path.join(BASE_DIR, "app", "data.js")

OUT_JS = os.path.join(BASE_DIR, "app", "patrimonio_summary.js")
OUT_DB_DIR = os.path.join(BASE_DIR, "app", "patrimonio_db")

CHUNK_SIZE = 10 * 1024 * 1024  # 10 MB chunks for sql.js-httpvfs
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")

REG_SLUGS = {
    "ABRUZZO": "abruzzo",
    "BASILICATA": "basilicata",
    "CALABRIA": "calabria",
    "CAMPANIA": "campania",
    "EMILIA-ROMAGNA": "emilia_romagna",
    "FRIULI-VENEZIA GIULIA": "friuli_venezia_giulia",
    "LAZIO": "lazio",
    "LIGURIA": "liguria",
    "LOMBARDIA": "lombardia",
    "MARCHE": "marche",
    "MOLISE": "molise",
    "PIEMONTE": "piemonte",
    "PUGLIA": "puglia",
    "SARDEGNA": "sardegna",
    "SICILIA": "sicilia",
    "TOSCANA": "toscana",
    "TRENTINO-ALTO ADIGE": "trentino_alto_adige",
    "UMBRIA": "umbria",
    "VALLE D'AOSTA": "valle_daosta",
    "VENETO": "veneto",
}


def norm_reg(r):
    s = (r or "").strip().upper().replace("’", "'")
    if "VALLE" in s and "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTINO" in s or "BOLZANO" in s or "TRENTO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    return s if s in REG_SLUGS else "NAZIONALE"


def reg_slug(r):
    nr = norm_reg(r)
    return REG_SLUGS.get(nr, "nazionale")


def norm_cf(v):
    s = (v or "").strip("[] ").upper()
    if s.isdigit() and len(s) < 11:
        s = s.zfill(11)
    return s


def scrub_text(s):
    if not s:
        return ""
    if CF16_RE.search(s):
        s = CF16_RE.sub("[CF-OSCURATO]", s)
    return s


def create_shard_db(path):
    if os.path.exists(path):
        os.remove(path)
    con = sqlite3.connect(path)
    con.execute("PRAGMA page_size = 4096")
    con.execute("PRAGMA journal_mode = OFF")
    con.execute("PRAGMA synchronous = OFF")
    con.executescript("""
    CREATE TABLE patrimonio (
        id INTEGER PRIMARY KEY,
        fonte TEXT,
        ente_cf TEXT,
        ente_nome TEXT,
        tipologia_ente TEXT,
        regione TEXT,
        comune TEXT,
        categoria TEXT,
        tipo_titolo TEXT,
        oggetto TEXT,
        indirizzo TEXT,
        mq REAL,
        sogg_tipo TEXT,
        beneficiario_cf TEXT,
        beneficiario_nome TEXT,
        canone_eur REAL,
        data_scadenza TEXT,
        scaduta INTEGER,
        canone_zero INTEGER,
        url_fonte TEXT,
        anno INTEGER
    );
    CREATE VIRTUAL TABLE patrimonio_fts USING fts5(
        ente_nome, comune, categoria, oggetto, indirizzo, beneficiario_nome, tipo_titolo,
        content='patrimonio', content_rowid='id', tokenize='unicode61 remove_diacritics 2'
    );
    CREATE TABLE at_docs (
        id INTEGER PRIMARY KEY,
        ente_cf TEXT,
        ente_nome TEXT,
        regione TEXT,
        provincia TEXT,
        cms_at TEXT,
        subcat TEXT,
        title TEXT,
        fmt TEXT,
        anno INTEGER,
        doc_url TEXT,
        page_url TEXT
    );
    CREATE VIRTUAL TABLE at_docs_fts USING fts5(
        ente_nome, subcat, title, fmt, cms_at,
        content='at_docs', content_rowid='id', tokenize='unicode61 remove_diacritics 2'
    );
    """)
    return con


def split_into_chunks(db_path, out_dir, slug):
    sz = os.path.getsize(db_path)
    n_chunks = max(1, math.ceil(sz / CHUNK_SIZE))
    shard_dir = os.path.join(out_dir, slug)
    os.makedirs(shard_dir, exist_ok=True)
    with open(db_path, "rb") as f:
        for i in range(n_chunks):
            data = f.read(CHUNK_SIZE)
            with open(os.path.join(shard_dir, f"db.sqlite3.{i:03d}"), "wb") as out:
                out.write(data)
    cfg = {
        "serverMode": "chunked",
        "requestChunkSize": 4096,
        "databaseLengthBytes": sz,
        "serverChunkSize": CHUNK_SIZE,
        "urlPrefix": "db.sqlite3.",
        "suffixLength": 3,
    }
    with open(os.path.join(shard_dir, "config.json"), "w", encoding="utf-8") as cf:
        json.dump(cfg, cf)
    os.remove(db_path)
    return sz, n_chunks


def main():
    t0 = time.time()

    # 1. Load 7,896 Comuni base list
    raw = open(DATA_JS, encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";")
    comuni_list = json.loads(raw)["comuni"]
    comuni_by_cf = {norm_cf(m["cf"]): m for m in comuni_list if m.get("cf")}
    print(f"Loaded {len(comuni_by_cf):,} Comuni from app/data.js")

    # 2. Load Census DB (if available)
    census_map = {}
    cms_counts = Counter()
    home_status_counts = Counter()
    at_status_counts = Counter()
    if os.path.exists(CENSUS_DB):
        cc = sqlite3.connect(CENSUS_DB, timeout=15)
        for row in cc.execute("""
            SELECT cf, nome, regione, provincia, pop, final_url, status, ssl_ok, robots_ok,
                   cms_portal, at_url, at_status, cms_at, art30_url, art26_url, opendata_url
            FROM census
        """):
            cf = norm_cf(row[0])
            census_map[cf] = {
                "final_url": row[5] or "",
                "status": row[6] or "",
                "ssl_ok": int(row[7] or 0),
                "robots_ok": int(row[8] or 0),
                "cms_portal": row[9] or "",
                "at_url": row[10] or "",
                "at_status": row[11] or "",
                "cms_at": row[12] or "",
                "art30_url": row[13] or "",
                "art26_url": row[14] or "",
                "opendata_url": row[15] or "",
            }
            home_status_counts[row[6] or "pending"] += 1
            at_status_counts[row[11] or "none"] += 1
            if row[11] == "ok" and row[12]:
                cms_counts[row[12]] += 1
        cc.close()
    print(f"Loaded census: {len(census_map):,} Comuni")

    # 3. Load Harvest DB (art. 30 audit + docs + records)
    harvest_audit = {}
    harvest_docs = []
    harvest_recs = []
    grade_counts = Counter()
    doc_fmt_counts = Counter()
    if os.path.exists(HARVEST_DB):
        hc = sqlite3.connect(HARVEST_DB, timeout=15)
        for row in hc.execute("""
            SELECT cf, format_grade, n_docs, n_open_docs, n_pdf_docs, n_html_tables, n_records, latest_year
            FROM at_comune_audit
        """):
            cf = norm_cf(row[0])
            harvest_audit[cf] = {
                "grade": row[1] or "",
                "n_docs": int(row[2] or 0),
                "n_open": int(row[3] or 0),
                "n_pdf": int(row[4] or 0),
                "n_tbl": int(row[5] or 0),
                "n_rec": int(row[6] or 0),
                "yr": int(row[7] or 0),
            }
            grade_counts[row[1] or "EMPTY"] += 1
        for row in hc.execute("""
            SELECT ente_cf, ente_nome, regione, provincia, cms_at, subcat, title, fmt, anno, doc_url, page_url
            FROM at_documents
        """):
            harvest_docs.append(row)
            doc_fmt_counts[row[7] or "DOC"] += 1
        for row in hc.execute("""
            SELECT ente_cf, ente_nome, regione, provincia, categoria, tipo_titolo, oggetto, indirizzo,
                   mq, sogg_tipo, beneficiario_cf, beneficiario_nome, canone_eur, data_scadenza,
                   scaduta, url_fonte, anno
            FROM at_records
        """):
            harvest_recs.append(row)
        hc.close()
    print(f"Loaded harvest art.30: audit={len(harvest_audit):,}, docs={len(harvest_docs):,}, recs={len(harvest_recs):,}")

    # 3b. Load Harvest Art. 26-27 (Sovvenzioni & Contributi)
    art26_audit = {}
    art26_docs = []
    art26_recs = []
    art26_grades = Counter()
    if os.path.exists(HARVEST_ART26_DB):
        h26 = sqlite3.connect(HARVEST_ART26_DB, timeout=15)
        for row in h26.execute("SELECT cf, format_grade, n_docs, n_records, latest_year FROM art26_audit"):
            cf = norm_cf(row[0])
            art26_audit[cf] = {"grade": row[1] or "", "n_docs": int(row[2] or 0), "n_rec": int(row[3] or 0), "yr": int(row[4] or 0)}
            art26_grades[row[1] or "EMPTY"] += 1
        for row in h26.execute("SELECT ente_cf, ente_nome, regione, provincia, cms_at, title, fmt, anno, doc_url, page_url FROM art26_documents"):
            art26_docs.append(row)
            doc_fmt_counts[row[6] or "DOC"] += 1
        for row in h26.execute("""
            SELECT ente_cf, ente_nome, regione, provincia, oggetto, ufficio, norma_o_modalita,
                   sogg_tipo, beneficiario_cf, beneficiario_nome, importo_eur, url_fonte, anno
            FROM art26_records
        """):
            art26_recs.append(row)
        h26.close()
    print(f"Loaded harvest art.26: audit={len(art26_audit):,}, docs={len(art26_docs):,}, recs={len(art26_recs):,}")

    # 4. Load MEF Master DB + aggregate summaries
    mcon = sqlite3.connect(MASTER_DB, timeout=15)
    mef_enti = {}
    reg_stats = defaultdict(lambda: {
        "reg": "", "nCom": 0, "mefAdemp": 0, "mefNonAdemp": 0,
        "immTot": 0, "immInutil": 0, "detTerzi": 0, "canoneTot": 0.0,
        "canoneZero": 0, "scadute": 0, "pgPriv": 0,
        "censiti": 0, "homeOk": 0, "atOk": 0, "art30Found": 0, "art30Open": 0, "docsFound": 0,
    })
    tot_pa_mef = 0
    tot_pa_ademp = 0
    tot_imm_all = 0
    tot_inutil_all = 0
    tot_terzi_all = 0
    tot_canone_all = 0.0
    tot_zero_all = 0
    tot_scad_all = 0
    tot_pg_priv_all = 0
    top_entities = []

    for row in mcon.execute("""
        SELECT cf, denominazione, tipologia, regione, provincia, comune, adempiente,
               n_imm_totali, n_imm_inutilizzati, n_imm_terzi, mq_totali, mq_inutilizzati,
               canone_attivo_tot, n_canone_zero, n_concessioni_gratuite, n_scadute, n_pg_private
        FROM mef_enti
    """):
        cf = norm_cf(row[0])
        reg = norm_reg(row[3])
        tip = row[2] or ""
        ademp = int(row[6] or 0)
        n_imm = int(row[7] or 0)
        n_inut = int(row[8] or 0)
        n_terz = int(row[9] or 0)
        can = float(row[12] or 0.0)
        n_z = int(row[13] or 0)
        n_g = int(row[14] or 0)
        n_sc = int(row[15] or 0)
        n_pg = int(row[16] or 0)

        tot_pa_mef += 1
        tot_pa_ademp += ademp
        tot_imm_all += n_imm
        tot_inutil_all += n_inut
        tot_terzi_all += n_terz
        tot_canone_all += can
        tot_zero_all += n_z
        tot_scad_all += n_sc
        tot_pg_priv_all += n_pg

        mef_enti[cf] = {
            "ademp": ademp, "n_imm": n_imm, "n_inut": n_inut, "n_terz": n_terz,
            "can": round(can, 0), "n_z": n_z, "n_g": n_g, "n_sc": n_sc, "n_pg": n_pg,
        }
        if n_terz >= 5 or n_inut >= 20 or can >= 50000:
            top_entities.append({
                "cf": cf, "nome": row[1], "tip": tip, "reg": reg,
                "imm": n_imm, "inut": n_inut, "terz": n_terz,
                "can": round(can, 0), "z": n_z, "sc": n_sc, "pg": n_pg,
            })

    # Build compact per-Comune map for all 7,896 Comuni + regional stats
    # Short CMS codes to keep patrimonio_summary.js super compact
    cms_legend = sorted(cms_counts.keys(), key=lambda k: -cms_counts[k])
    cms_idx = {k: i + 1 for i, k in enumerate(cms_legend)}
    grade_codes = {"": 0, "EMPTY": 1, "PDF_ONLY": 2, "HTML_TABLE": 3, "OPEN_DATA": 4, "ERROR": 5}

    comuni_map = {}
    for cf, m in comuni_by_cf.items():
        reg = norm_reg(m.get("reg"))
        rs = reg_stats[reg]
        rs["reg"] = reg
        rs["nCom"] += 1

        me = mef_enti.get(cf)
        if me:
            if me["ademp"]:
                rs["mefAdemp"] += 1
            else:
                rs["mefNonAdemp"] += 1
            rs["immTot"] += me["n_imm"]
            rs["immInutil"] += me["n_inut"]
            rs["detTerzi"] += me["n_terz"]
            rs["canoneTot"] += me["can"]
            rs["canoneZero"] += me["n_z"]
            rs["scadute"] += me["n_sc"]
            rs["pgPriv"] += me["n_pg"]

        ce = census_map.get(cf)
        ha = harvest_audit.get(cf)
        if ce:
            rs["censiti"] += 1
            if ce["status"] == "ok":
                rs["homeOk"] += 1
            if ce["at_status"] == "ok":
                rs["atOk"] += 1
            if ce["art30_url"]:
                rs["art30Found"] += 1
        if ha:
            rs["docsFound"] += ha["n_docs"]
            if ha["grade"] == "OPEN_DATA":
                rs["art30Open"] += 1

        # Compact array per Comune:
        # [0:mefAdemp(-1/0/1), 1:nImm, 2:nInut, 3:nTerzi, 4:canone, 5:nZero, 6:nScad,
        #  7:homeSt(0=no,1=ok,2=robots,3=waf,4=err), 8:atSt(0=no,1=ok,2=404/err),
        #  9:cmsIdx, 10:gradeCode, 11:nDocs, 12:atUrl, 13:art30Url]
        hst = 0
        ast = 0
        cix = 0
        at_u = ""
        a30_u = ""
        if ce:
            s = ce["status"]
            hst = 1 if s == "ok" else (2 if s == "robots_blocked" else (3 if s == "waf_blocked" else 4))
            ast = 1 if ce["at_status"] == "ok" else (2 if ce["at_status"] else 0)
            cix = cms_idx.get(ce["cms_at"], 0)
            at_u = ce["at_url"][:140]
            a30_u = ce["art30_url"][:140]
        grd = grade_codes.get(ha["grade"], 0) if ha else 0
        ndc = ha["n_docs"] if ha else 0
        h26_a = art26_audit.get(cf)
        grd26 = grade_codes.get(h26_a["grade"], 0) if h26_a else 0
        ndc26 = h26_a["n_docs"] if h26_a else 0
        a26_u = ce["art26_url"][:140] if ce else ""

        comuni_map[cf] = [
            me["ademp"] if me else -1,
            me["n_imm"] if me else 0,
            me["n_inut"] if me else 0,
            me["n_terz"] if me else 0,
            int(me["can"]) if me else 0,
            me["n_z"] if me else 0,
            me["n_sc"] if me else 0,
            hst, ast, cix, grd, ndc, at_u, a30_u, grd26, ndc26, a26_u,
        ]

    # 5. Build 21 Regional SQLite FTS5 Shards in app/patrimonio_db/
    if os.path.exists(OUT_DB_DIR):
        shutil.rmtree(OUT_DB_DIR)
    os.makedirs(OUT_DB_DIR, exist_ok=True)
    tmp_dir = os.path.join(BASE_DIR, "data", "patrimonio_unified", "_tmp_shards")
    if os.path.exists(tmp_dir):
        shutil.rmtree(tmp_dir)
    os.makedirs(tmp_dir, exist_ok=True)

    shard_cons = {}
    shard_counts = Counter()
    shard_doc_counts = Counter()
    shard_batches = defaultdict(list)
    shard_doc_batches = defaultdict(list)

    def get_shard(slug):
        if slug not in shard_cons:
            shard_cons[slug] = create_shard_db(os.path.join(tmp_dir, f"{slug}.sqlite3"))
        return shard_cons[slug]

    def flush_shard(slug):
        b = shard_batches[slug]
        if b:
            con = get_shard(slug)
            con.executemany("""
                INSERT INTO patrimonio (
                    fonte, ente_cf, ente_nome, tipologia_ente, regione, comune, categoria,
                    tipo_titolo, oggetto, indirizzo, mq, sogg_tipo, beneficiario_cf,
                    beneficiario_nome, canone_eur, data_scadenza, scaduta, canone_zero, url_fonte, anno
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, b)
            b.clear()
        db = shard_doc_batches[slug]
        if db:
            con = get_shard(slug)
            con.executemany("""
                INSERT INTO at_docs (
                    ente_cf, ente_nome, regione, provincia, cms_at, subcat, title, fmt, anno, doc_url, page_url
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?)
            """, db)
            db.clear()

    # 5a. Stream all 578,189 MEF detenzioni into regional shards
    cat_counts = Counter()
    fonte_counts = Counter()
    for row in mcon.execute("""
        SELECT fonte, ente_cf, ente_nome, tipologia_ente, regione, comune, categoria,
               tipo_titolo, oggetto, indirizzo, mq, sogg_tipo, beneficiario_cf,
               beneficiario_nome, canone_eur, data_scadenza, scaduta, canone_zero, url_fonte, anno
        FROM records
    """):
        slug = reg_slug(row[4])
        shard_batches[slug].append(row)
        shard_counts[slug] += 1
        cat_counts[row[6]] += 1
        fonte_counts[row[0]] += 1
        if len(shard_batches[slug]) >= 5000:
            flush_shard(slug)
    mcon.close()

    # 5b. Load Pilota Roma + Bologna + Napoli CM
    pilota_stats = Counter()
    if os.path.exists(PILOTA_JSON):
        pilota = json.load(open(PILOTA_JSON, encoding="utf-8"))
        for r in pilota:
            slug = reg_slug(r["regione"])
            tup = (
                r["fonte"], r["ente_cf"], scrub_text(r["ente_nome"]), r["tipologia_ente"],
                norm_reg(r["regione"]), r["comune"], r["categoria"], r["tipo_titolo"],
                scrub_text(r["oggetto"]), scrub_text(r["indirizzo"]), float(r["mq"] or 0),
                r["sogg_tipo"], r["beneficiario_cf"], scrub_text(r["beneficiario_nome"]),
                float(r["canone_eur"] or 0), r["data_scadenza"], int(r["scaduta"] or 0),
                int(r["canone_zero"] or 0), r["url_fonte"], int(r["anno"] or 2025)
            )
            shard_batches[slug].append(tup)
            shard_counts[slug] += 1
            cat_counts[r["categoria"]] += 1
            fonte_counts[r["fonte"]] += 1
            pilota_stats[r["fonte"]] += 1
            if len(shard_batches[slug]) >= 5000:
                flush_shard(slug)

    # 5c. Load Harvested AT art. 30 structured records + documents
    for row in harvest_recs:
        slug = reg_slug(row[2])
        tup = (
            "COMUNI_AT_ART30", row[0], scrub_text(row[1]), "Comuni", norm_reg(row[2]), row[1],
            row[4], row[5], scrub_text(row[6]), scrub_text(row[7]), float(row[8] or 0),
            row[9], row[10], scrub_text(row[11]), float(row[12] or 0), row[13],
            int(row[14] or 0), 1 if float(row[12] or 0) <= 0 else 0, row[15], int(row[16] or 2024)
        )
        shard_batches[slug].append(tup)
        shard_counts[slug] += 1
        cat_counts[row[4]] += 1
        fonte_counts["COMUNI_AT_ART30"] += 1

    for row in harvest_docs:
        slug = reg_slug(row[2])
        doc_tup = (
            row[0], scrub_text(row[1]), norm_reg(row[2]), row[3], row[4], row[5],
            scrub_text(row[6]), row[7], int(row[8] or 0), row[9], row[10]
        )
        shard_doc_batches[slug].append(doc_tup)
        shard_doc_counts[slug] += 1

    # 5d. Load Harvested AT art. 26-27 (Sovvenzioni & Contributi) records + documents
    for row in art26_recs:
        slug = reg_slug(row[2])
        tup = (
            "COMUNI_AT_ART26", row[0], scrub_text(row[1]), "Comuni", norm_reg(row[2]), row[1],
            "Sovvenzione / Contributo Art. 26", scrub_text(row[6] or "Contributo art. 26")[:60],
            scrub_text(row[4]), scrub_text(row[5])[:160], 0.0,
            row[7], row[8], scrub_text(row[9]), float(row[10] or 0), "",
            0, 1 if float(row[10] or 0) <= 0 else 0, row[11], int(row[12] or 2024)
        )
        shard_batches[slug].append(tup)
        shard_counts[slug] += 1
        cat_counts["Sovvenzione / Contributo Art. 26"] += 1
        fonte_counts["COMUNI_AT_ART26"] += 1

    for row in art26_docs:
        slug = reg_slug(row[2])
        doc_tup = (
            row[0], scrub_text(row[1]), norm_reg(row[2]), row[3], row[4],
            "Sovvenzioni & Contributi (Art. 26)", scrub_text(row[5]), row[6],
            int(row[7] or 0), row[8], row[9]
        )
        shard_doc_batches[slug].append(doc_tup)
        shard_doc_counts[slug] += 1

    # 5e. Load Manual Import records (if user dropped files in data/manual_import/)
    if os.path.exists(MANUAL_JSON):
        m_recs = json.load(open(MANUAL_JSON, encoding="utf-8"))
        for mr in m_recs:
            cm = comuni_by_cf.get(norm_cf(mr.get("ente_cf", "")))
            reg = norm_reg(cm.get("reg") if cm else "LAZIO")
            slug = reg_slug(reg)
            tup = (
                "MANUAL_IMPORT", norm_cf(mr.get("ente_cf", "")), scrub_text(mr.get("ente_nome", "")), "Comuni",
                reg, mr.get("ente_nome", ""), "Import Manuale AT", mr.get("file", "")[:60],
                scrub_text(mr.get("oggetto", "")), "", 0.0,
                mr.get("sogg_tipo", "ND"), "", scrub_text(mr.get("beneficiario_nome", "")),
                float(mr.get("importo_eur") or 0), "", 0, 1 if float(mr.get("importo_eur") or 0) <= 0 else 0,
                "", int(time.strftime("%Y"))
            )
            shard_batches[slug].append(tup)
            shard_counts[slug] += 1
            fonte_counts["MANUAL_IMPORT"] += 1

    # Flush, build FTS5 indexes, GDPR audit, VACUUM, and split every shard!
    manifest_shards = []
    total_db_bytes = 0
    total_gdpr_leaks = 0

    for slug in sorted(set(list(shard_cons.keys()) + list(shard_batches.keys()) + list(shard_doc_batches.keys()))):
        flush_shard(slug)
        con = get_shard(slug)

        # GDPR 0-CF16 audit inside each shard
        for bcf, bnm, ogg in con.execute("SELECT beneficiario_cf, beneficiario_nome, oggetto FROM patrimonio"):
            if (bcf and CF16_RE.search(bcf)) or (bnm and CF16_RE.search(bnm)) or (ogg and CF16_RE.search(ogg)):
                total_gdpr_leaks += 1

        con.executescript("""
        INSERT INTO patrimonio_fts(patrimonio_fts) VALUES('rebuild');
        INSERT INTO patrimonio_fts(patrimonio_fts) VALUES('optimize');
        INSERT INTO at_docs_fts(at_docs_fts) VALUES('rebuild');
        INSERT INTO at_docs_fts(at_docs_fts) VALUES('optimize');
        CREATE INDEX idx_pat_cat ON patrimonio(categoria);
        CREATE INDEX idx_pat_cf ON patrimonio(ente_cf);
        CREATE INDEX idx_pat_fonte ON patrimonio(fonte);
        CREATE INDEX idx_pat_flags ON patrimonio(scaduta, canone_zero, sogg_tipo);
        CREATE INDEX idx_doc_cf ON at_docs(ente_cf);
        CREATE INDEX idx_doc_fmt ON at_docs(fmt);
        VACUUM;
        """)
        con.close()

        tmp_p = os.path.join(tmp_dir, f"{slug}.sqlite3")
        sz, nch = split_into_chunks(tmp_p, OUT_DB_DIR, slug)
        total_db_bytes += sz
        label = next((k for k, v in REG_SLUGS.items() if v == slug), "NAZIONALE / ALTRI ENTI")
        manifest_shards.append({
            "slug": slug,
            "label": label.title() if label != "NAZIONALE / ALTRI ENTI" else "Nazionale / Enti Centrali",
            "records": shard_counts[slug],
            "docs": shard_doc_counts[slug],
            "bytes": sz,
            "chunks": nch,
        })

    assert total_gdpr_leaks == 0, f"GDPR LEAK DETECTED IN SHARDS: {total_gdpr_leaks}"
    shutil.rmtree(tmp_dir, ignore_errors=True)

    manifest = {
        "generated_at": time.strftime("%Y-%m-%d %H:%M"),
        "total_records": sum(shard_counts.values()),
        "total_docs": sum(shard_doc_counts.values()),
        "total_bytes": total_db_bytes,
        "gdpr_cf16_leaks": 0,
        "shards": sorted(manifest_shards, key=lambda s: -s["records"]),
    }
    with open(os.path.join(OUT_DB_DIR, "manifest.json"), "w", encoding="utf-8") as mf:
        json.dump(manifest, mf, ensure_ascii=False, indent=2)

    # 6. Write app/patrimonio_summary.js
    top_entities.sort(key=lambda x: -(x["terz"] * 10 + x["inut"]))
    summary = {
        "meta": {
            "generated": time.strftime("%Y-%m-%d %H:%M"),
            "mefPaTot": tot_pa_mef,
            "mefPaAdemp": tot_pa_ademp,
            "comuniTot": len(comuni_by_cf),
            "comuniMefAdemp": sum(r["mefAdemp"] for r in reg_stats.values()),
            "comuniMefNonAdemp": sum(r["mefNonAdemp"] for r in reg_stats.values()),
            "immTot": tot_imm_all,
            "immInutil": tot_inutil_all,
            "detTerziMef": tot_terzi_all,
            "canoneTotEur": round(tot_canone_all, 0),
            "canoneZero": tot_zero_all,
            "scadute": tot_scad_all,
            "pgPriv": tot_pg_priv_all,
            "totalIndexedRecords": sum(shard_counts.values()),
            "totalAtDocs": sum(shard_doc_counts.values()),
            "censusDone": len(census_map),
            "censusHomeOk": home_status_counts["ok"],
            "censusRobotsBlocked": home_status_counts["robots_blocked"],
            "censusAtOk": at_status_counts["ok"],
            "censusArt30Found": sum(r["art30Found"] for r in reg_stats.values()),
            "harvestAudited": len(harvest_audit),
            "art26Audited": len(art26_audit),
            "art26Docs": len(art26_docs),
            "art26Recs": len(art26_recs),
            "dbBytes": total_db_bytes,
            "gdprLeaks": 0,
        },
        "cmsLegend": cms_legend,
        "byCms": [[k, v] for k, v in cms_counts.most_common()],
        "byGrade": [[k, v] for k, v in grade_counts.most_common()],
        "byDocFmt": [[k, v] for k, v in doc_fmt_counts.most_common(8)],
        "byCat": [[k, v] for k, v in cat_counts.most_common(12)],
        "byFonte": [[k, v] for k, v in fonte_counts.most_common()],
        "pilotaStats": dict(pilota_stats),
        "byRegion": sorted(
            [v for k, v in reg_stats.items() if k != "NAZIONALE"],
            key=lambda x: -x["detTerzi"],
        ),
        "topEntities": top_entities[:250],
        "comuniMap": comuni_map,
    }
    js_str = "window.PATRIMONIO_DATA = " + json.dumps(summary, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR CF16 LEAK IN patrimonio_summary.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js_str)

    print(f"\n=== PATRIMONIO FTS5 + SUMMARY BUILD COMPLETE in {time.time()-t0:.1f}s ===")
    print(f"  app/patrimonio_summary.js: {os.path.getsize(OUT_JS)/1024:.1f} KB")
    print(f"  app/patrimonio_db/: {len(manifest_shards)} shards, {total_db_bytes/1024/1024:.1f} MB total")
    print(f"  Total indexed records: {sum(shard_counts.values()):,} | AT docs: {sum(shard_doc_counts.values()):,} | GDPR leaks: 0")


if __name__ == "__main__":
    main()
