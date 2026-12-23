"""
Harvester Nazionale CMS-Aware per Amministrazione Trasparente art. 26–27 D.Lgs. 33/2013
(Sovvenzioni, contributi, sussidi, vantaggi economici > € 1.000 ad associazioni, enti, cooperative, fondazioni).

Politica etica e sicurezza:
  - Interroga ESCLUSIVAMENTE i Comuni aperti dal censimento (status='ok', at_status='ok', robots_ok=1,
    escludendo ogni host WAF-bloccato incluso comune.roma.it e comune.milano.it).
  - Max 1 richiesta concorrente per host, User-Agent trasparente, checkpoint SQLite riprendibile.
  - Filtro GDPR 0-CF rigorosissimo: ogni persona fisica, sussidio sociale, bonus, borsa individuale
    o codice fiscale 16 caratteri viene oscurato automaticamente. Solo enti/associazioni/imprese
    (persone giuridiche) restano in chiaro.
"""
import argparse
import asyncio
import csv
import io
import os
import re
import sqlite3
import time
import warnings
import zipfile
import xml.etree.ElementTree as ET
from urllib.parse import urljoin, urlparse

import aiohttp
from bs4 import BeautifulSoup, XMLParsedAsHTMLWarning

warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CENSUS_DB = os.path.join(BASE_DIR, "data", "at_census", "census.sqlite")
OUT_DIR = os.path.join(BASE_DIR, "data", "at_harvest")
HARVEST_DB = os.path.join(OUT_DIR, "harvest_art26.sqlite")

UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"
MAX_HTML = 400_000
MAX_DOC_BYTES = 2_500_000

SKIP_HOSTS = ("comune.roma.it", "comune.milano.it")

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
YEAR_RE = re.compile(r"\b(201[6-9]|202[0-6])\b")
EUR_BAD = re.compile(r"[^\d,.\-]")

SUB_RE = re.compile(
    r"(atti[\s\-_]+di[\s\-_]+concessione|elenco[\s\-_]+beneficiari|sovvenzion|contribut|"
    r"vantaggi[\s\-_]+economici|albo[\s\-_]+beneficiari|dettaglio-trasparenza)",
    re.I,
)
DOC_EXT_RE = re.compile(r"\.(csv|ods|xlsx|xls|pdf|json|xml)(?:$|\?|#)", re.I)
DOC_HINT_RE = re.compile(r"(vediAllegato|ServeAttachment|download\.php|getFile|scaricaAllegato|allegat[oi]/|cms/documents/)", re.I)

LEGAL_ENTITY_RE = re.compile(
    r"\b(s\.?r\.?l\.?|s\.?p\.?a\.?|s\.?a\.?s\.?|s\.?n\.?c\.?|s\.?c\.?a\.?r\.?l\.?|onlus|aps|odv|ets|"
    r"asd|ssd|fondazione|associazione|cooperativa|coop\.?|consorzio|circolo|istituto|ente|azienda|"
    r"comune|regione|ministero|agenzia|asl|ater|aler|banca|societa|società|gruppo|comitato|"
    r"federazione|unione|parrocchia|diocesi|chiesa|croce rossa|caritas|arci|acli|uisp|csi|avis|"
    r"aido|anpi|alpini|protezione civile|misericordia|pro\s+loco|polisportiva|sportiva|club|"
    r"teatro|museo|orchestra|banda|coro|accademia|scuola|asilo|universit|oratorio|s\.r\.l\.s\.?|"
    r"impresa|ditta|confraternita|compagnia|cral|sindacato|confcommercio|confesercenti|coldiretti)\b",
    re.I,
)

# Welfare/individual-subsidy indicators -> always mask beneficiary for GDPR!
WELFARE_RE = re.compile(
    r"\b(sussidio|indigen|disagio|affitto|morosit|bollett|buoni?\s+spesa|buoni?\s+libro|borse?\s+di\s+studio|"
    r"reddito|isee|disabil|handicap|legge\s+104|minore|famigli|nucleo\s+familiare|assegno\s+maternit|"
    r"bonus\s+(?:idrico|elettrico|gas|sociale|affitto|nido)|emergenza\s+abitativa|persona\s+fisica|omissis|privacy)\b",
    re.I,
)

T_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
P_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"


def parse_num(v):
    s = EUR_BAD.sub("", (v or "").strip())
    if not s or s in ("-", ".", ","):
        return 0.0
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".") if s.rfind(",") > s.rfind(".") else s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        val = float(s)
        return val if 0 <= val < 5e8 else 0.0
    except ValueError:
        return 0.0


def sanitize_ben_art26(raw_name, raw_cf="", context=""):
    nm = " ".join((raw_name or "").split())
    cf = (raw_cf or "").strip().upper()
    if CF16_RE.search(cf) or CF16_RE.search(nm) or WELFARE_RE.search(nm + " " + context):
        return "PF", "", "[Persona fisica / sussidio — dato oscurato GDPR]"
    clean_cf = cf.zfill(11) if (cf.isdigit() and 8 <= len(cf) <= 11) else ""
    if not nm or nm.lower() in ("-", "n.d.", "nd", "none", "vari", "beneficiari vari"):
        return "ND", "", "Beneficiari vari / non indicato"
    if clean_cf or LEGAL_ENTITY_RE.search(nm):
        return "PG", clean_cf, nm[:180]
    return "PF", "", "[Persona fisica / soggetto privato — vedi atto ufficiale]"


def detect_fmt(url, title):
    m = DOC_EXT_RE.search(url) or DOC_EXT_RE.search(title)
    return m.group(1).upper() if m else "DOC"


def extract_years(text):
    yrs = [int(y) for y in YEAR_RE.findall(text or "")]
    return max(yrs) if yrs else 0


def init_db():
    os.makedirs(OUT_DIR, exist_ok=True)
    con = sqlite3.connect(HARVEST_DB)
    con.execute("PRAGMA journal_mode=WAL")
    con.executescript("""
    CREATE TABLE IF NOT EXISTS art26_audit (
        cf TEXT PRIMARY KEY,
        nome TEXT,
        regione TEXT,
        provincia TEXT,
        pop INTEGER,
        cms_at TEXT,
        art26_url TEXT,
        status TEXT,
        format_grade TEXT,
        n_pages INTEGER,
        n_docs INTEGER,
        n_open_docs INTEGER,
        n_pdf_docs INTEGER,
        n_html_tables INTEGER,
        n_records INTEGER,
        latest_year INTEGER,
        checked_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS art26_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ente_cf TEXT,
        ente_nome TEXT,
        regione TEXT,
        provincia TEXT,
        cms_at TEXT,
        title TEXT,
        fmt TEXT,
        anno INTEGER,
        doc_url TEXT,
        page_url TEXT,
        UNIQUE(ente_cf, doc_url)
    );
    CREATE TABLE IF NOT EXISTS art26_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ente_cf TEXT,
        ente_nome TEXT,
        regione TEXT,
        provincia TEXT,
        oggetto TEXT,
        ufficio TEXT,
        norma_o_modalita TEXT,
        sogg_tipo TEXT,
        beneficiario_cf TEXT,
        beneficiario_nome TEXT,
        importo_eur REAL,
        url_fonte TEXT,
        anno INTEGER
    );
    """)
    con.commit()
    return con


def parse_tabular_art26(rows, meta, page_url, anno_hint):
    if not rows or len(rows) < 2:
        return []
    hdr_idx = -1
    cm = {}
    for idx, r in enumerate(rows[:4]):
        low = [c.lower().strip() for c in r]
        joined = " ".join(low)
        if any(k in joined for k in ("beneficiar", "importo", "contribut", "sovvenzion", "vantagg", "erogaz", "soggetto")):
            hdr_idx = idx
            for ci, h in enumerate(low):
                if any(k in h for k in ("beneficiar", "soggetto", "ragione", "denominaz", "destinatar", "ente", "associaz", "percettor")):
                    cm.setdefault("ben", ci)
                elif any(k in h for k in ("codice fiscale", "p.iva", "partita iva", "cf/piva", "c.f.")):
                    cm.setdefault("cf", ci)
                elif any(k in h for k in ("importo", "somma", "contribut", "erogat", "euro", "valore", "ammontare")):
                    cm.setdefault("imp", ci)
                elif any(k in h for k in ("oggetto", "motiv", "finalit", "progetto", "descriz", "titolo", "iniziativa")):
                    cm.setdefault("ogg", ci)
                elif any(k in h for k in ("ufficio", "settore", "area", "servizio", "struttura")):
                    cm.setdefault("uff", ci)
                elif any(k in h for k in ("norma", "modalit", "criter", "atto", "determina", "delibera")):
                    cm.setdefault("norma", ci)
                elif "anno" in h or "data" in h:
                    cm.setdefault("dt", ci)
            break
    if hdr_idx < 0 or not ("ben" in cm and ("imp" in cm or "ogg" in cm)):
        return []

    out = []
    for r in rows[hdr_idx + 1:hdr_idx + 2001]:
        def gv(k):
            ci = cm.get(k, -1)
            return " ".join(r[ci].split()) if 0 <= ci < len(r) else ""
        ben_raw = gv("ben")
        ogg = gv("ogg")
        if not ben_raw and not ogg:
            continue
        if (ben_raw + ogg).lower().startswith(("totale", "subtotale", "somma")):
            continue
        imp = parse_num(gv("imp"))
        uff = gv("uff")[:100]
        norma = gv("norma")[:120]
        cf_raw = gv("cf")
        st, bcf, bnm = sanitize_ben_art26(ben_raw, cf_raw, ogg + " " + uff)
        ogg = CF16_RE.sub("[CF-OSCURATO]", ogg)[:220]
        if st == "PF" and WELFARE_RE.search(ogg):
            # Keep neutral category only for sensitive welfare rows
            ogg = "Contributo/sussidio sociale individuale (dettaglio oscurato GDPR)"
        yr = extract_years(gv("dt")) or anno_hint or 2024
        out.append((
            meta["cf"], meta["nome"], meta["regione"], meta["provincia"],
            ogg or "Contributo / vantaggio economico art. 26", uff, norma,
            st, bcf, bnm, round(imp, 2), page_url[:240], yr,
        ))
    return out


def parse_ods_bytes(data):
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            root = ET.fromstring(z.read("content.xml"))
        sh = root.findall(f".//{T_NS}table")[0]
        rows = []
        for tr in sh.findall(f"{T_NS}table-row"):
            cells = []
            for tc in tr.findall(f"{T_NS}table-cell"):
                crep = int(tc.attrib.get(f"{T_NS}number-columns-repeated", "1"))
                txt = " ".join("".join(p.itertext()).strip() for p in tc.findall(f"{P_NS}p")).strip()
                if crep > 25 and not txt:
                    break
                cells.extend([txt] * min(crep, 25))
            while cells and not cells[-1]:
                cells.pop()
            if cells:
                rows.append(cells)
            if len(rows) >= 2000:
                break
        return rows
    except Exception:
        return []


def parse_csv_bytes(data):
    try:
        txt = data.decode("utf-8-sig", errors="replace")
        if "\ufffd" in txt[:1000]:
            txt = data.decode("latin-1", errors="replace")
        txt = txt.replace("\r\n", "\n").replace("\r", " ")
        first = txt.splitlines()[0] if txt else ""
        sep = ";" if first.count(";") >= first.count(",") else ","
        return list(csv.reader(io.StringIO(txt, newline=""), delimiter=sep))[:2000]
    except Exception:
        return []


def parse_xlsx_bytes(data):
    try:
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True)
        ws = wb.active
        rows = []
        for row in ws.iter_rows(values_only=True):
            vals = ["" if v is None else str(v).strip() for v in row]
            if any(vals):
                rows.append(vals)
            if len(rows) >= 2000:
                break
        wb.close()
        return rows
    except Exception:
        return []


async def fetch_bytes(session, url, max_b=MAX_HTML, timeout_s=12):
    try:
        async with session.get(
            url,
            timeout=aiohttp.ClientTimeout(total=timeout_s, connect=6),
            allow_redirects=True,
            ssl=False,
            headers={"User-Agent": UA},
        ) as resp:
            if resp.status != 200:
                return resp.status, str(resp.url), b"", ""
            ctype = (resp.headers.get("Content-Type") or "").lower()
            data = await resp.content.read(max_b)
            return resp.status, str(resp.url), data, ctype
    except Exception:
        return 0, url, b"", ""


async def harvest_one(session, sem, m):
    now = int(time.time())
    host = urlparse(m["art26_url"]).netloc.lower()
    if any(sh in host for sh in SKIP_HOSTS):
        return (
            (m["cf"], m["nome"], m["regione"], m["provincia"], m["pop"], m["cms_at"],
             m["art26_url"], "skipped_waf", "ERROR", 0, 0, 0, 0, 0, 0, 0, now),
            [], [],
        )
    async with sem:
        docs = {}
        records = []
        n_html_tables = 0
        latest_yr = 0

        st, fin, raw, _ = await fetch_bytes(session, m["art26_url"], MAX_HTML, 12)
        if st != 200 or not raw:
            return (
                (m["cf"], m["nome"], m["regione"], m["provincia"], m["pop"], m["cms_at"],
                 m["art26_url"], f"http_{st}" if st else "err", "ERROR", 0, 0, 0, 0, 0, 0, 0, now),
                [], [],
            )

        pages = [(fin, raw.decode("utf-8", "replace"))]
        soup0 = BeautifulSoup(pages[0][1], "lxml")
        child_urls = []
        seen_p = {fin.split("#")[0]}
        for a in soup0.find_all("a", href=True):
            href = (a.get("href") or "").strip()
            if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
                continue
            full = urljoin(fin, href)
            clean_u = full.split("#")[0]
            txt = " ".join(a.get_text(" ", strip=True).split())
            if DOC_EXT_RE.search(full):
                continue
            if clean_u not in seen_p and urlparse(clean_u).netloc == urlparse(fin).netloc:
                if SUB_RE.search(txt) or SUB_RE.search(clean_u):
                    prio = 5 if re.search(r"atti[\s\-_]+di[\s\-_]+concessione|albo[\s\-_]+beneficiari", txt + clean_u, re.I) else 2
                    seen_p.add(clean_u)
                    child_urls.append((prio, clean_u))

        child_urls.sort(key=lambda x: -x[0])
        for _, cu in child_urls[:2]:
            await asyncio.sleep(0.25)
            stc, finc, rawc, ctypec = await fetch_bytes(session, cu, MAX_HTML, 10)
            if stc == 200 and rawc and "html" in (ctypec or "html"):
                pages.append((finc, rawc.decode("utf-8", "replace")))

        open_cands = []
        for p_url, html in pages:
            soup = BeautifulSoup(html, "lxml")
            pyr = extract_years(html[:40000])
            if pyr > latest_yr:
                latest_yr = pyr

            for tbl in soup.find_all("table"):
                t_rows = []
                for tr in tbl.find_all("tr"):
                    cells = [" ".join(td.get_text(" ", strip=True).split()) for td in tr.find_all(["th", "td"])]
                    if any(cells):
                        t_rows.append(cells)
                if len(t_rows) >= 2:
                    n_html_tables += 1
                    parsed = parse_tabular_art26(t_rows, m, p_url, pyr)
                    if parsed:
                        records.extend(parsed)

            for a in soup.find_all("a", href=True):
                href = (a.get("href") or "").strip()
                if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
                    continue
                full = urljoin(p_url, href)
                txt = " ".join(a.get_text(" ", strip=True).split()) or os.path.basename(urlparse(full).path)
                is_doc = bool(DOC_EXT_RE.search(full)) or bool(DOC_HINT_RE.search(full))
                if not is_doc:
                    continue
                fmt = detect_fmt(full, txt)
                if fmt == "XML" and "rss" in full.lower():
                    continue
                if fmt == "DOC" and not any(k in (txt + full).lower() for k in ("contribut", "sovvenzion", "concess", "benefici", "albo", "allegat", "serveattachment", "vediallegato")):
                    continue
                if full in docs:
                    continue
                yr = extract_years(txt + " " + full) or pyr
                if yr > latest_yr:
                    latest_yr = yr
                docs[full] = (
                    m["cf"], m["nome"], m["regione"], m["provincia"], m["cms_at"],
                    CF16_RE.sub("[CF-OSCURATO]", txt)[:200], fmt, yr, full[:260], p_url[:240],
                )
                if fmt in ("CSV", "ODS", "XLSX") and len(open_cands) < 2:
                    open_cands.append((fmt, full, yr))

        for fmt, d_url, yr in open_cands:
            await asyncio.sleep(0.25)
            std, _, dbytes, _ = await fetch_bytes(session, d_url, MAX_DOC_BYTES, 12)
            if std != 200 or not dbytes:
                continue
            rows = parse_ods_bytes(dbytes) if fmt == "ODS" else (parse_csv_bytes(dbytes) if fmt == "CSV" else parse_xlsx_bytes(dbytes))
            if rows:
                parsed = parse_tabular_art26(rows, m, d_url, yr)
                if parsed:
                    records.extend(parsed)

        doc_list = list(docs.values())
        n_open = sum(1 for d in doc_list if d[6] in ("CSV", "ODS", "XLSX", "XLS", "JSON"))
        n_pdf = sum(1 for d in doc_list if d[6] == "PDF")
        grade = "OPEN_DATA" if n_open > 0 else ("HTML_TABLE" if (len(records) > 0 or n_html_tables > 0) else ("PDF_ONLY" if n_pdf > 0 else "EMPTY"))
        audit = (
            m["cf"], m["nome"], m["regione"], m["provincia"], m["pop"], m["cms_at"],
            m["art26_url"], "ok", grade, len(pages), len(doc_list), n_open, n_pdf,
            n_html_tables, len(records), latest_yr, now,
        )
        return audit, doc_list, records


async def run_harvest(limit=0, concurrency=60, reset=False):
    hcon = init_db()
    if reset:
        hcon.executescript("DELETE FROM art26_audit; DELETE FROM art26_documents; DELETE FROM art26_records;")
        hcon.commit()

    done_cfs = {r[0] for r in hcon.execute("SELECT cf FROM art26_audit").fetchall()}
    ccon = sqlite3.connect(CENSUS_DB, timeout=15)
    rows = ccon.execute("""
        SELECT cf, nome, regione, provincia, pop, cms_at, art26_url
        FROM census
        WHERE status='ok' AND at_status='ok' AND robots_ok=1 AND art26_url != ''
        ORDER BY pop DESC
    """).fetchall()
    ccon.close()

    todo = [
        {"cf": r[0], "nome": r[1], "regione": r[2], "provincia": r[3], "pop": r[4], "cms_at": r[5], "art26_url": r[6]}
        for r in rows if r[0] not in done_cfs
    ]
    if limit > 0:
        todo = todo[:limit]

    print(f"Art. 26-27 open targets={len(rows):,}, already done={len(done_cfs):,}, todo now={len(todo):,}", flush=True)
    if not todo:
        return

    t0 = time.time()
    sem = asyncio.Semaphore(concurrency)
    connector = aiohttp.TCPConnector(limit=concurrency * 2, limit_per_host=1, ttl_dns_cache=300, enable_cleanup_closed=True)
    done = tot_docs = tot_recs = 0

    async with aiohttp.ClientSession(connector=connector) as session:
        for i in range(0, len(todo), 160):
            chunk = todo[i:i + 160]
            tasks = [asyncio.create_task(harvest_one(session, sem, m)) for m in chunk]
            auds, dcs_b, rcs_b = [], [], []
            for fut in asyncio.as_completed(tasks):
                aud, dcs, rcs = await fut
                auds.append(aud)
                dcs_b.extend(dcs)
                rcs_b.extend(rcs)
                done += 1
                tot_docs += len(dcs)
                tot_recs += len(rcs)
            hcon.executemany("INSERT OR REPLACE INTO art26_audit VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", auds)
            if dcs_b:
                hcon.executemany("""
                    INSERT OR IGNORE INTO art26_documents
                    (ente_cf, ente_nome, regione, provincia, cms_at, title, fmt, anno, doc_url, page_url)
                    VALUES (?,?,?,?,?,?,?,?,?,?)
                """, dcs_b)
            if rcs_b:
                hcon.executemany("""
                    INSERT INTO art26_records
                    (ente_cf, ente_nome, regione, provincia, oggetto, ufficio, norma_o_modalita,
                     sogg_tipo, beneficiario_cf, beneficiario_nome, importo_eur, url_fonte, anno)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
                """, rcs_b)
            hcon.commit()
            el = time.time() - t0
            print(f"  [{done:,}/{len(todo):,}] {el:.1f}s ({done/el:.1f}/s) | docs={tot_docs:,} | parsed_recs={tot_recs:,}", flush=True)

    # GDPR 0-CF16 audit
    leaks = 0
    for bcf, bnm, ogg in hcon.execute("SELECT beneficiario_cf, beneficiario_nome, oggetto FROM art26_records"):
        if CF16_RE.search(bcf or "") or CF16_RE.search(bnm or "") or CF16_RE.search(ogg or ""):
            leaks += 1
    assert leaks == 0, f"GDPR LEAK IN ART26: {leaks}"
    print("\n=== ART. 26-27 HARVEST SUMMARY ===")
    print("  Format grades:", hcon.execute("SELECT format_grade, COUNT(*) FROM art26_audit GROUP BY format_grade ORDER BY COUNT(*) DESC").fetchall())
    print("  Docs by format:", hcon.execute("SELECT fmt, COUNT(*) FROM art26_documents GROUP BY fmt ORDER BY COUNT(*) DESC LIMIT 8").fetchall())
    print("  Records by sogg_tipo:", hcon.execute("SELECT sogg_tipo, COUNT(*) FROM art26_records GROUP BY sogg_tipo").fetchall())
    print(f"  Total docs={hcon.execute('SELECT COUNT(*) FROM art26_documents').fetchone()[0]:,} | Total recs={hcon.execute('SELECT COUNT(*) FROM art26_records').fetchone()[0]:,} | GDPR leaks=0")
    hcon.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--concurrency", type=int, default=60)
    ap.add_argument("--reset", action="store_true")
    args = ap.parse_args()
    asyncio.run(run_harvest(limit=args.limit, concurrency=args.concurrency, reset=args.reset))
