"""
Fase 3 — Harvester Federato CMS-Aware per Amministrazione Trasparente art. 30
(Beni immobili e gestione patrimonio / Canoni di locazione o affitto / Concessioni).

Legge i Comuni con art30_url da data/at_census/census.sqlite (ordinati per popolazione DESC),
esegue navigazione educata 2-hop (max 1 req/host, User-Agent trasparente, riprendibile) e salva in
data/at_harvest/harvest.sqlite:
  1. at_comune_audit: stato reale di conformita' art. 30 per ogni Comune (formato OPEN_DATA / HTML_TABLE /
     PDF_ONLY / EMPTY, ultimo anno trovato, conteggio documenti aperti vs PDF, record estratti).
  2. at_documents: catalogo ricercabile di tutti i documenti ufficiali (ODS/CSV/XLSX/PDF) con titolo,
     sotto-sezione, anno, formato e link diretto ufficiale al portale del Comune.
  3. at_records: record strutturati estratti da tabelle HTML e file aperti CSV/ODS/XLSX con filtro
     GDPR 0-CF rigoroso (zero persone fisiche, solo enti/aziende/associazioni o dati aggregati).

Uso:
  python harvest_at_art30.py --limit 100   # test sui primi 100 Comuni con art30_url
  python harvest_at_art30.py               # scalata completa su tutti i Comuni censiti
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
HARVEST_DB = os.path.join(OUT_DIR, "harvest.sqlite")

UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"
MAX_HTML = 400_000
MAX_DOC_BYTES = 2_500_000

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
YEAR_RE = re.compile(r"\b(201[5-9]|202[0-6])\b")
EUR_BAD = re.compile(r"[^\d,.\-]")

SUB_RE = re.compile(
    r"(canoni[\s\-_]+di[\s\-_]+locazione|locazione[\s\-_]+o[\s\-_]+affitto|patrimonio[\s\-_]+immobiliare|"
    r"beni[\s\-_]+immobili|concession[ei]|affitti[\s\-_]+(?:attivi|passivi)|impianti[\s\-_]+sportivi|"
    r"dettaglio-trasparenza)",
    re.I,
)
DOC_EXT_RE = re.compile(r"\.(csv|ods|xlsx|xls|pdf|json|xml)(?:$|\?|#)", re.I)
DOC_HINT_RE = re.compile(r"(vediAllegato|ServeAttachment|download\.php|getFile|scaricaAllegato|allegat[oi]/|cms/documents/|\.ods|\.csv|\.xlsx|\.pdf)", re.I)

LEGAL_ENTITY_RE = re.compile(
    r"\b(s\.?r\.?l\.?|s\.?p\.?a\.?|s\.?a\.?s\.?|s\.?n\.?c\.?|s\.?c\.?a\.?r\.?l\.?|onlus|aps|odv|ets|"
    r"asd|ssd|fondazione|associazione|cooperativa|coop\.?|consorzio|circolo|istituto|ente|azienda|"
    r"comune|regione|ministero|agenzia|asl|ater|aler|fondo|banca|immobiliare|societa|società|gruppo|"
    r"comitato|federazione|unione|parrocchia|diocesi|chiesa|croce rossa|caritas|arci|acli|uisp|csi|"
    r"universita|università|teatro|museo|inps|inail|demanio|enel|acea|poste|ferrovie|rfi|pro loco|"
    r"polisportiva|sportiva|club|ditta|impresa|gestione|servizi|s\.r\.l\.s\.?)\b",
    re.I,
)

T_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
P_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"


def parse_num(v):
    s = (v or "").strip()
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
        val = float(s)
        return val if abs(val) < 1e9 else 0.0
    except ValueError:
        return 0.0


def sanitize_ben(raw):
    nm = " ".join((raw or "").split())
    if not nm or nm.lower() in ("-", "n.d.", "nd", "none", "omissis"):
        return "ND", "", "[Non indicato]"
    if CF16_RE.search(nm) or "persona fisica" in nm.lower():
        return "PF", "", "[Persona fisica — dato oscurato GDPR]"
    if LEGAL_ENTITY_RE.search(nm):
        return "PG", "", nm[:180]
    return "PF", "", "[Soggetto privato — vedi atto ufficiale]"


def detect_fmt(url, title):
    m = DOC_EXT_RE.search(url)
    if m:
        return m.group(1).upper()
    m2 = DOC_EXT_RE.search(title)
    if m2:
        return m2.group(1).upper()
    return "DOC"


def detect_subcat(text):
    t = (text or "").lower()
    if any(k in t for k in ("sport", "palestr", "piscin", "calcio", "stadio")):
        return "Impianti Sportivi"
    if any(k in t for k in ("passiv", "versat", "pagat")):
        return "Canoni Passivi PA"
    if any(k in t for k in ("concession", "demani", "chiosc", "litorale", "spiagg")):
        return "Concessioni Patrimoniali"
    if any(k in t for k in ("canoni", "locazion", "affitt", "percepit", "attiv")):
        return "Canoni Attivi / Locazioni"
    if any(k in t for k in ("confiscat", "mafia")):
        return "Beni Confiscati"
    return "Patrimonio Immobiliare"


def extract_years(text):
    yrs = [int(y) for y in YEAR_RE.findall(text or "")]
    return max(yrs) if yrs else 0


def init_db():
    os.makedirs(OUT_DIR, exist_ok=True)
    con = sqlite3.connect(HARVEST_DB)
    con.execute("PRAGMA journal_mode=WAL")
    con.executescript("""
    CREATE TABLE IF NOT EXISTS at_comune_audit (
        cf TEXT PRIMARY KEY,
        nome TEXT,
        regione TEXT,
        provincia TEXT,
        pop INTEGER,
        cms_at TEXT,
        art30_url TEXT,
        status TEXT,
        format_grade TEXT,
        n_pages_checked INTEGER,
        n_docs INTEGER,
        n_open_docs INTEGER,
        n_pdf_docs INTEGER,
        n_html_tables INTEGER,
        n_records INTEGER,
        latest_year INTEGER,
        checked_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS at_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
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
        page_url TEXT,
        UNIQUE(ente_cf, doc_url)
    );
    CREATE TABLE IF NOT EXISTS at_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ente_cf TEXT,
        ente_nome TEXT,
        regione TEXT,
        provincia TEXT,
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
        url_fonte TEXT,
        anno INTEGER
    );
    """)
    con.commit()
    return con


def parse_tabular_rows(rows, meta, page_url, subcat, anno_hint):
    """Generic heuristic table mapper (works for HTML tables, CSV, ODS) with strict GDPR filtering."""
    if not rows or len(rows) < 2:
        return []
    # Find header row among first 4 rows
    hdr_idx = -1
    col_map = {}
    for idx, r in enumerate(rows[:4]):
        low = [c.lower().strip() for c in r]
        joined = " ".join(low)
        if any(k in joined for k in ("canone", "importo", "locazion", "concession", "immobile", "ubicaz", "indirizz", "foglio", "catast", "affitt")):
            hdr_idx = idx
            for ci, h in enumerate(low):
                if "indirizz" in h or "ubicaz" in h or "via" == h or "localit" in h or "toponim" in h:
                    col_map.setdefault("ind", ci)
                elif "canone" in h or "importo" in h or "annuo" in h or "corrispettiv" in h or "affitto" in h:
                    col_map.setdefault("can", ci)
                elif any(k in h for k in ("beneficiar", "concessionar", "conduttor", "locatar", "locatore", "soggetto", "utilizzat", "intestatar", "gestore", "contraent")):
                    col_map.setdefault("ben", ci)
                elif any(k in h for k in ("descriz", "tipolog", "destinaz", "uso", "oggetto", "immobile", "denominaz", "bene")):
                    col_map.setdefault("ogg", ci)
                elif "superf" in h or "mq" in h or "consistenz" in h:
                    col_map.setdefault("mq", ci)
                elif "scadenz" in h or "termine" in h or "durata" in h or "fine" in h:
                    col_map.setdefault("scad", ci)
            break
    if hdr_idx < 0 or not (("ind" in col_map or "ogg" in col_map) and ("can" in col_map or "ben" in col_map or "mq" in col_map)):
        return []

    out = []
    for r in rows[hdr_idx + 1:hdr_idx + 2501]:
        def gv(key):
            ci = col_map.get(key, -1)
            return " ".join(r[ci].split()) if 0 <= ci < len(r) else ""
        ind = gv("ind")
        ogg = gv("ogg")
        if not ind and not ogg:
            continue
        if (ind + ogg).lower().startswith(("totale", "subtotale", "somma")):
            continue
        can = parse_num(gv("can"))
        mq = parse_num(gv("mq"))
        scad = gv("scad")[:40]
        ben_raw = gv("ben")
        st, bcf, bnm = sanitize_ben(ben_raw)
        # Never allow CF16 anywhere in oggetto/indirizzo either!
        if CF16_RE.search(ogg):
            ogg = CF16_RE.sub("[CF-OSCURATO]", ogg)
        if CF16_RE.search(ind):
            ind = CF16_RE.sub("[CF-OSCURATO]", ind)
        scaduta = 1 if ("scadut" in scad.lower() or any(f"20{y}" in scad for y in range(15, 25))) else 0
        out.append((
            meta["cf"], meta["nome"], meta["regione"], meta["provincia"],
            subcat, f"AT art. 30 ({subcat})", (ogg or subcat)[:220], ind[:180],
            round(mq, 1), st, bcf, bnm, round(can, 2), scad, scaduta,
            page_url[:240], anno_hint or 2024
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
        first = txt.splitlines()[0] if txt else ""
        sep = ";" if first.count(";") >= first.count(",") else ","
        return list(csv.reader(io.StringIO(txt), delimiter=sep))[:2000]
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
    async with sem:
        docs = {}      # doc_url -> tuple
        records = []   # list of tuples
        pages_checked = 0
        n_html_tables = 0
        latest_yr = 0

        st, fin, raw, ctype = await fetch_bytes(session, m["art30_url"], MAX_HTML, 12)
        if st != 200 or not raw:
            return (
                (m["cf"], m["nome"], m["regione"], m["provincia"], m["pop"], m["cms_at"],
                 m["art30_url"], f"http_{st}" if st else "err", "ERROR", 0, 0, 0, 0, 0, 0, 0, now),
                [], [],
            )

        pages_to_scan = [(fin, raw.decode("utf-8", "replace"))]
        pages_checked = 1

        # Discover up to 3 relevant child pages (Patrimonio immobiliare, Canoni di locazione o affitto, Concessioni)
        soup0 = BeautifulSoup(pages_to_scan[0][1], "lxml")
        child_urls = []
        seen_p = {fin.split("#")[0]}
        for a in soup0.find_all("a", href=True):
            href = (a.get("href") or "").strip()
            if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
                continue
            full = urljoin(fin, href)
            clean_u = full.split("#")[0]
            txt = " ".join(a.get_text(" ", strip=True).split())
            if DOC_EXT_RE.search(full) or (DOC_HINT_RE.search(full) and any(e in txt.lower() for e in (".pdf", ".ods", ".csv", ".xls"))):
                continue
            if clean_u not in seen_p and urlparse(clean_u).netloc == urlparse(fin).netloc:
                if SUB_RE.search(txt) or SUB_RE.search(clean_u):
                    # Prioritize Canoni / Patrimonio over generic links
                    prio = 0
                    if re.search(r"canoni|locazion|affitt", txt + clean_u, re.I):
                        prio += 5
                    if re.search(r"patrimonio[\s\-_]+immobiliare|concession", txt + clean_u, re.I):
                        prio += 4
                    if prio > 0:
                        seen_p.add(clean_u)
                        child_urls.append((prio, clean_u))

        child_urls.sort(key=lambda x: -x[0])
        for _, cu in child_urls[:3]:
            await asyncio.sleep(0.25)
            stc, finc, rawc, ctypec = await fetch_bytes(session, cu, MAX_HTML, 10)
            if stc == 200 and rawc and "html" in (ctypec or "html"):
                pages_checked += 1
                pages_to_scan.append((finc, rawc.decode("utf-8", "replace")))

        # Inspect all collected pages (root + children) for documents & HTML tables
        open_doc_candidates = []
        for p_url, html in pages_to_scan:
            soup = BeautifulSoup(html, "lxml")
            page_yr = extract_years(html[:40000])
            if page_yr > latest_yr:
                latest_yr = page_yr

            # 1. Extract HTML tables
            for tbl in soup.find_all("table"):
                t_rows = []
                for tr in tbl.find_all("tr"):
                    cells = [" ".join(td.get_text(" ", strip=True).split()) for td in tr.find_all(["th", "td"])]
                    if any(cells):
                        t_rows.append(cells)
                if len(t_rows) >= 2:
                    n_html_tables += 1
                    parsed = parse_tabular_rows(t_rows, m, p_url, detect_subcat(p_url + " " + " ".join(t_rows[0])), page_yr)
                    if parsed:
                        records.extend(parsed)

            # 2. Extract document links (CSV/ODS/XLSX/XLS/PDF)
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
                if fmt == "DOC" and not any(k in (txt + full).lower() for k in ("canoni", "locaz", "patrimon", "immobi", "concess", "affitt", "sport", "fitti", "allegat", "serveattachment", "vediallegato")):
                    continue
                if fmt == "XML" and "rss" in full.lower():
                    continue
                if full in docs:
                    continue
                yr = extract_years(txt + " " + full) or page_yr
                if yr > latest_yr:
                    latest_yr = yr
                subcat = detect_subcat(txt + " " + full + " " + p_url)
                docs[full] = (
                    m["cf"], m["nome"], m["regione"], m["provincia"], m["cms_at"],
                    subcat, txt[:200], fmt, yr, full[:260], p_url[:240]
                )
                if fmt in ("CSV", "ODS", "XLSX") and len(open_doc_candidates) < 2:
                    open_doc_candidates.append((fmt, full, subcat, yr))

        # 3. Parse up to 2 open-format attachments (CSV/ODS/XLSX) per Comune directly!
        for fmt, d_url, subcat, yr in open_doc_candidates:
            await asyncio.sleep(0.25)
            std, _, dbytes, _ = await fetch_bytes(session, d_url, MAX_DOC_BYTES, 12)
            if std != 200 or not dbytes:
                continue
            rows = []
            if fmt == "ODS":
                rows = parse_ods_bytes(dbytes)
            elif fmt == "CSV":
                rows = parse_csv_bytes(dbytes)
            elif fmt == "XLSX":
                rows = parse_xlsx_bytes(dbytes)
            if rows:
                parsed = parse_tabular_rows(rows, m, d_url, subcat, yr)
                if parsed:
                    records.extend(parsed)

        doc_list = list(docs.values())
        n_open = sum(1 for d in doc_list if d[7] in ("CSV", "ODS", "XLSX", "XLS", "JSON"))
        n_pdf = sum(1 for d in doc_list if d[7] == "PDF")
        if n_open > 0:
            grade = "OPEN_DATA"
        elif len(records) > 0 or n_html_tables > 0:
            grade = "HTML_TABLE"
        elif n_pdf > 0:
            grade = "PDF_ONLY"
        else:
            grade = "EMPTY"

        audit = (
            m["cf"], m["nome"], m["regione"], m["provincia"], m["pop"], m["cms_at"],
            m["art30_url"], "ok", grade, pages_checked, len(doc_list), n_open, n_pdf,
            n_html_tables, len(records), latest_yr, now
        )
        return audit, doc_list, records


async def run_harvest(limit=0, concurrency=45, reset=False):
    hcon = init_db()
    if reset:
        hcon.executescript("DELETE FROM at_comune_audit; DELETE FROM at_documents; DELETE FROM at_records;")
        hcon.commit()

    done_cfs = {r[0] for r in hcon.execute("SELECT cf FROM at_comune_audit").fetchall()}

    ccon = sqlite3.connect(CENSUS_DB, timeout=15)
    rows = ccon.execute("""
        SELECT cf, nome, regione, provincia, pop, cms_at, art30_url
        FROM census
        WHERE art30_url != '' AND at_status = 'ok'
        ORDER BY pop DESC
    """).fetchall()
    ccon.close()

    todo = [
        {"cf": r[0], "nome": r[1], "regione": r[2], "provincia": r[3], "pop": r[4], "cms_at": r[5], "art30_url": r[6]}
        for r in rows if r[0] not in done_cfs
    ]
    if limit > 0:
        todo = todo[:limit]

    print(f"Art. 30 harvest targets={len(rows):,}, already done={len(done_cfs):,}, todo now={len(todo):,}", flush=True)
    if not todo:
        return

    t0 = time.time()
    sem = asyncio.Semaphore(concurrency)
    connector = aiohttp.TCPConnector(limit=concurrency * 2, limit_per_host=1, ttl_dns_cache=300, enable_cleanup_closed=True)
    done = 0
    tot_docs = 0
    tot_recs = 0

    async with aiohttp.ClientSession(connector=connector) as session:
        for i in range(0, len(todo), 120):
            chunk = todo[i:i + 120]
            tasks = [asyncio.create_task(harvest_one(session, sem, m)) for m in chunk]
            audits, docs_b, recs_b = [], [], []
            for fut in asyncio.as_completed(tasks):
                aud, dcs, rcs = await fut
                audits.append(aud)
                docs_b.extend(dcs)
                recs_b.extend(rcs)
                done += 1
                tot_docs += len(dcs)
                tot_recs += len(rcs)
            hcon.executemany("""
                INSERT OR REPLACE INTO at_comune_audit VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, audits)
            if docs_b:
                hcon.executemany("""
                    INSERT OR IGNORE INTO at_documents
                    (ente_cf, ente_nome, regione, provincia, cms_at, subcat, title, fmt, anno, doc_url, page_url)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?)
                """, docs_b)
            if recs_b:
                hcon.executemany("""
                    INSERT INTO at_records
                    (ente_cf, ente_nome, regione, provincia, categoria, tipo_titolo, oggetto, indirizzo,
                     mq, sogg_tipo, beneficiario_cf, beneficiario_nome, canone_eur, data_scadenza,
                     scaduta, url_fonte, anno)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                """, recs_b)
            hcon.commit()
            el = time.time() - t0
            print(f"  [{done:,}/{len(todo):,}] {el:.1f}s ({done/el:.1f}/s) | docs={tot_docs:,} | parsed_recs={tot_recs:,}", flush=True)

    # GDPR 0-CF16 audit
    leaks = 0
    for bcf, bnm in hcon.execute("SELECT beneficiario_cf, beneficiario_nome FROM at_records"):
        if (bcf and CF16_RE.search(bcf)) or (bnm and CF16_RE.search(bnm)):
            leaks += 1
    assert leaks == 0, f"GDPR LEAK in harvest: {leaks}"

    print("\n=== HARVEST SUMMARY ===")
    print("  Format grades:", hcon.execute("SELECT format_grade, COUNT(*) FROM at_comune_audit GROUP BY format_grade ORDER BY COUNT(*) DESC").fetchall())
    print("  Docs by format:", hcon.execute("SELECT fmt, COUNT(*) FROM at_documents GROUP BY fmt ORDER BY COUNT(*) DESC LIMIT 10").fetchall())
    print("  Total docs:", hcon.execute("SELECT COUNT(*) FROM at_documents").fetchone()[0],
          "| Total structured records:", hcon.execute("SELECT COUNT(*) FROM at_records").fetchone()[0],
          "| GDPR leaks: 0")
    hcon.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--concurrency", type=int, default=45)
    ap.add_argument("--reset", action="store_true")
    args = ap.parse_args()
    asyncio.run(run_harvest(limit=args.limit, concurrency=args.concurrency, reset=args.reset))
