"""
Fase 1 — Censimento & Fingerprinting CMS dei 7.896 Portali Comunali
(Amministrazione Trasparente ex D.Lgs. 33/2013).

Caratteristiche:
  - Seed autoritativo: app/data.js (7.896 Comuni) + data/public_entities/indicepa_amministrazioni.csv.
  - Politica etica: User-Agent trasparente, rispetto robots.txt, max 1 richiesta concorrente per host,
    nessun aggiramento WAF/CAPTCHA, timeout rigidi, checkpoint SQLite riprendibile.
  - Rileva per ogni Comune:
      * raggiungibilita' sito + HTTPS/SSL
      * URL reale Amministrazione Trasparente (inclusi iframe embedded)
      * piattaforma/CMS del sito e della sezione AT (PA33/Gazzetta Amm., Halley, DigitalPA/TVM,
        PA Digitale/Urbi, ISWeb/eTrasparenza, Maggioli/J-City/Sikuel, Dedagroup/Civilia, Kibernetes,
        Designers Italia PNRR 1.4.1, WordPress AT, Plone/Drupal/Liferay, Custom)
      * presenza link diretti a art. 30 (Beni immobili / Canoni), art. 26-27 (Sovvenzioni/Contributi),
        art. 23 (Provvedimenti), art. 37 (Bandi di gara) e Open Data.
"""
import argparse
import asyncio
import csv
import json
import os
import re
import sqlite3
import time
from urllib.parse import urljoin, urlparse
from urllib.robotparser import RobotFileParser

import aiohttp
from bs4 import BeautifulSoup

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_JS = os.path.join(BASE_DIR, "app", "data.js")
IPA_CSV = os.path.join(BASE_DIR, "data", "public_entities", "indicepa_amministrazioni.csv")
OUT_DIR = os.path.join(BASE_DIR, "data", "at_census")
DB_PATH = os.path.join(OUT_DIR, "census.sqlite")

UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"
MAX_HTML_BYTES = 400_000

# Ordered from most specific dedicated AT SaaS platforms -> general PA CMS -> generic web CMS
CMS_PATTERNS = [
    ("PA33 / Gazzetta Amministrativa", [
        r"gazzettaamministrativa\.it", r"\bpa33\.", r"/pa33/", r"trasparenza-pa\.net",
        r"amm-trasparente\.it", r"gazzetta-amministrativa", r"ww2\.gazzettaamministrativa",
        r"amministrazionetrasparente\.pa33",
    ]),
    ("Halley Informatica", [
        r"halleyweb\.com", r"halleyegov", r"halleysardegna", r"halley\.it",
        r"/c0\d{5}/", r"/hh/index\.php", r"halley-egov", r"servizionline\.hspid",
        r"egov\.halley",
    ]),
    ("DigitalPA / Trasparenza-VM", [
        r"trasparenza-valutazione-merito\.it", r"digitalpa\.it", r"acquistitelematici\.it",
        r"/web/trasparenza/trasparenza", r"portale\.trasparenza-valutazione-merito",
    ]),
    ("PA Digitale / Urbi", [
        r"urbi\.it", r"/urbi/progs/", r"padigitale\.it", r"cloud\.urbi",
        r"portaleamministrazionetrasparente\.it", r"amministrazionetrasparente\.it",
    ]),
    ("ISWeb / eTrasparenza", [
        r"etrasparenza\.it", r"isweb", r"/archivio/pagine/", r"/archivio\d+_",
        r"dgegovpa\.it", r"trasparenza\.cloud", r"servizipubblicaamministrazione\.it",
        r"apkappa", r"parsec326", r"cedepp", r"studiok\.it", r"e-pal\.it",
    ]),
    ("Maggioli / J-City / Sikuel", [
        r"maggioli\.it", r"jcitygov", r"sikuel", r"soluzionipa\.it", r"municipiumapp",
        r"trasparenzapa\.net", r"/ServiziOnLine/AmministrazioneTrasparente",
        r"portale-trasparenza", r"comuni\.maggioli", r"cityportal",
    ]),
    ("Dedagroup / Civilia / OpenWeb", [
        r"dedagroup", r"civilia", r"openweb", r"cityware", r"comuneweb\.it",
        r"open-web", r"civilianext",
    ]),
    ("Kibernetes", [
        r"kibernetes", r"k-trasparenza", r"/L190/", r"klink",
    ]),
    ("Designers Italia (PNRR 1.4.1)", [
        r"bootstrap-italia", r"design-comuni", r"it-header-wrapper", r"designers\.italia",
        r"agid-design",
    ]),
    ("WordPress (AT)", [
        r"wp-content/", r"wp-includes/", r"amministrazione-trasparente.*wp",
    ]),
    ("Plone / Drupal / Liferay / Joomla", [
        r"liferay", r"drupal", r"plone", r"portal_css", r"joomla", r"/media/jui/",
    ]),
]

COMPILED_CMS = [(name, [re.compile(p, re.I) for p in pats]) for name, pats in CMS_PATTERNS]

AT_TEXT_RE = re.compile(r"(amministrazion[ei][\s\-_]*trasparent|trasparenza\s+amministrativa|^trasparenza$)", re.I)
AT_HREF_RE = re.compile(r"(amm[\-_]?trasparent|amministrazionetrasparent|gazzettaamministrativa|etrasparenza|pa33|dgegovpa|trasparenzapa|trasparenza-valutazione-merito|/urbi/progs/urp/|/trasparenza(?:/|$|\?))", re.I)

ART30_RE = re.compile(r"(beni[\s\-_]+immobili|gestione[\s\-_]+patrimonio|canoni[\s\-_]+di[\s\-_]+locazione|patrimonio[\s\-_]+immobiliare|locazione[\s\-_]+o[\s\-_]+affitto)", re.I)
ART26_RE = re.compile(r"(sovvenzion[ei]|contributi[\s,]+sussidi|vantaggi[\s\-_]+economici|atti[\s\-_]+di[\s\-_]+concessione)", re.I)
ART23_RE = re.compile(r"(\bprovvedimenti\b|provvedimenti[\s\-_]+organi|provvedimenti[\s\-_]+dirigenti)", re.I)
ART37_RE = re.compile(r"(bandi[\s\-_]+di[\s\-_]+gara|contratti[\s\-_]+pubblici)", re.I)
OPENDATA_RE = re.compile(r"(open[\s\-_]*data|dati[\s\-_]*aperti|geoportale)", re.I)
WAF_RE = re.compile(r"(cf-browser-verification|challenge-platform|cloudflare|captcha|incapsula|imperva|datadome|access denied)", re.I)


def norm_cf(v):
    s = (v or "").strip().upper()
    if s.isdigit() and len(s) < 11:
        s = s.zfill(11)
    return s


def norm_url(raw):
    s = (raw or "").strip()
    if not s or s.lower() in ("n.d.", "nd", "none", "-", "null"):
        return ""
    s = s.split()[0].strip(";,")
    if not re.match(r"^https?://", s, re.I):
        s = "https://" + s
    p = urlparse(s)
    if not p.netloc or "." not in p.netloc:
        return ""
    return f"{p.scheme}://{p.netloc}{p.path or '/'}"


def detect_cms(url, html):
    blob = (url or "") + "\n" + (html[:150000] if html else "")
    for name, regexes in COMPILED_CMS:
        for rx in regexes:
            if rx.search(blob):
                return name
    return "Custom / Altro"


def detect_cms_at(at_url, at_html, home_cms):
    if not at_url and not at_html:
        return ""
    c = detect_cms(at_url, at_html)
    if c == "Custom / Altro" and home_cms:
        return home_cms
    return c


def init_db():
    os.makedirs(OUT_DIR, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.execute("""
    CREATE TABLE IF NOT EXISTS census (
        cf TEXT PRIMARY KEY,
        comune_id TEXT,
        nome TEXT,
        regione TEXT,
        provincia TEXT,
        pop INTEGER,
        seed_url TEXT,
        final_url TEXT,
        status TEXT,
        http_code INTEGER,
        ssl_ok INTEGER,
        robots_ok INTEGER,
        cms_portal TEXT,
        at_url TEXT,
        at_status TEXT,
        at_http_code INTEGER,
        cms_at TEXT,
        art30_url TEXT,
        art26_url TEXT,
        art23_url TEXT,
        art37_url TEXT,
        opendata_url TEXT,
        checked_at INTEGER
    )
    """)
    con.commit()
    return con


def load_targets():
    raw = open(DATA_JS, encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";")
    comuni = json.loads(raw)["comuni"]
    ipa_urls = {}
    with open(IPA_CSV, encoding="utf-8", errors="replace", newline="") as f:
        r = csv.DictReader(f)
        for row in r:
            cf = norm_cf(row.get("Codice_fiscale_ente", ""))
            u = norm_url(row.get("Sito_istituzionale", ""))
            if cf and u and cf not in ipa_urls:
                ipa_urls[cf] = u
    targets = []
    for m in comuni:
        cf = norm_cf(m.get("cf", ""))
        seed = ipa_urls.get(cf, "") or norm_url(m.get("web", ""))
        targets.append({
            "cf": cf,
            "comune_id": str(m.get("id", "")),
            "nome": m.get("ente", ""),
            "regione": m.get("reg", ""),
            "provincia": m.get("prov", ""),
            "pop": int(m.get("pop") or 0),
            "seed_url": seed,
        })
    targets.sort(key=lambda x: -x["pop"])
    return targets


async def fetch_html(session, url, timeout_s=12, ssl_verify=True):
    try:
        async with session.get(
            url,
            timeout=aiohttp.ClientTimeout(total=timeout_s, connect=7),
            allow_redirects=True,
            ssl=None if ssl_verify else False,
            headers={"User-Agent": UA, "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5"},
        ) as resp:
            ctype = (resp.headers.get("Content-Type") or "").lower()
            raw = await resp.content.read(MAX_HTML_BYTES)
            text = raw.decode("utf-8", errors="replace")
            return resp.status, str(resp.url), text, ctype, None
    except aiohttp.ClientSSLError as e:
        return 0, url, "", "", f"ssl:{type(e).__name__}"
    except asyncio.TimeoutError:
        return 0, url, "", "", "timeout"
    except Exception as e:
        return 0, url, "", "", f"err:{type(e).__name__}"


async def check_robots(session, base_url):
    p = urlparse(base_url)
    rob_url = f"{p.scheme}://{p.netloc}/robots.txt"
    try:
        async with session.get(
            rob_url,
            timeout=aiohttp.ClientTimeout(total=5),
            allow_redirects=True,
            ssl=False,
            headers={"User-Agent": UA},
        ) as resp:
            if resp.status != 200:
                return True, None
            txt = (await resp.content.read(65536)).decode("utf-8", errors="replace")
            rp = RobotFileParser()
            rp.parse(txt.splitlines())
            return rp.can_fetch(UA, base_url), rp
    except Exception:
        return True, None


def extract_links(base_url, html):
    soup = BeautifulSoup(html, "lxml")
    at_candidates = []
    iframe_at = ""
    art30 = art26 = art23 = art37 = opendata = ""

    # Check iframes (many AT portals embed PA33/Halley/Urbi inside an iframe)
    for ifr in soup.find_all("iframe", src=True):
        src = (ifr.get("src") or "").strip()
        if src and AT_HREF_RE.search(src):
            iframe_at = urljoin(base_url, src)
            break

    for a in soup.find_all("a", href=True):
        href = (a.get("href") or "").strip()
        if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
            continue
        full = urljoin(base_url, href)
        txt = " ".join(a.get_text(" ", strip=True).split())
        title = (a.get("title") or "").strip()
        comb = f"{txt} {title}"
        if AT_TEXT_RE.search(comb) or AT_HREF_RE.search(href):
            score = 0
            if re.search(r"amministrazion[ei][\s\-_]*trasparent", txt, re.I):
                score += 6
            elif AT_TEXT_RE.search(txt):
                score += 3
            if any(k in full.lower() for k in ("gazzettaamministrativa", "etrasparenza", "pa33", "dgegovpa", "trasparenzapa", "trasparenza-valutazione-merito", "/urbi/progs/urp/")):
                score += 5
            elif "amministrazione-trasparente" in full.lower() or "amministrazionetrasparente" in full.lower():
                score += 4
            if len(urlparse(full).path) < 70:
                score += 1
            at_candidates.append((score, full))
        if not art30 and (ART30_RE.search(comb) or ART30_RE.search(href)):
            art30 = full
        if not art26 and (ART26_RE.search(comb) or ART26_RE.search(href)):
            art26 = full
        if not art23 and (ART23_RE.search(comb) or ART23_RE.search(href)):
            art23 = full
        if not art37 and (ART37_RE.search(comb) or ART37_RE.search(href)):
            art37 = full
        if not opendata and (OPENDATA_RE.search(comb) or OPENDATA_RE.search(href)):
            if not any(x in full.lower() for x in ("dati.gov.it", "agid.gov.it", "italia.it")):
                opendata = full

    at_url = ""
    if at_candidates:
        at_candidates.sort(key=lambda x: (-x[0], len(x[1])))
        at_url = at_candidates[0][1]
    return at_url, iframe_at, art30, art26, art23, art37, opendata


async def scan_one(session, sem, t):
    seed = t["seed_url"]
    now = int(time.time())
    res = {
        **t,
        "final_url": "",
        "status": "no_url",
        "http_code": 0,
        "ssl_ok": 0,
        "robots_ok": 1,
        "cms_portal": "",
        "at_url": "",
        "at_status": "",
        "at_http_code": 0,
        "cms_at": "",
        "art30_url": "",
        "art26_url": "",
        "art23_url": "",
        "art37_url": "",
        "opendata_url": "",
        "checked_at": now,
    }
    if not seed:
        return res

    async with sem:
        allowed, rp = await check_robots(session, seed)
        if not allowed:
            res["robots_ok"] = 0
            res["status"] = "robots_blocked"
            return res

        ssl_ok = 1
        st, final_u, html, _, err = await fetch_html(session, seed, timeout_s=12, ssl_verify=True)
        if err and err.startswith("ssl:"):
            ssl_ok = 0
            st, final_u, html, _, err = await fetch_html(session, seed, timeout_s=12, ssl_verify=False)
        if err and seed.startswith("https://"):
            http_u = "http://" + seed[8:]
            st2, final_u2, html2, _, err2 = await fetch_html(session, http_u, timeout_s=10, ssl_verify=False)
            if not err2 and st2 > 0:
                ssl_ok = 0
                st, final_u, html, err = st2, final_u2, html2, err2

        res["ssl_ok"] = ssl_ok
        res["http_code"] = st
        res["final_url"] = final_u

        if err:
            res["status"] = err
            return res
        if st in (403, 429) or (st >= 400 and WAF_RE.search(html[:4000])):
            res["status"] = "waf_blocked"
            return res
        if st >= 400:
            res["status"] = f"http_{st}"
            return res
        if WAF_RE.search(html[:4000]) and len(html) < 25000 and "<a " not in html.lower():
            res["status"] = "waf_blocked"
            return res

        res["status"] = "ok"
        res["cms_portal"] = detect_cms(final_u, html)

        at_url, ifr_h, art30, art26, art23, art37, opendata = extract_links(final_u, html)
        res["opendata_url"] = opendata
        if not at_url and ifr_h:
            at_url = ifr_h

        # Fallback candidate paths if not found directly in homepage HTML
        fallback_paths = []
        if not at_url:
            p = urlparse(final_u)
            base_root = f"{p.scheme}://{p.netloc}"
            for suffix in ("/amministrazione-trasparente", "/it/amministrazione-trasparente", "/trasparenza"):
                cand = base_root + suffix
                if rp is None or rp.can_fetch(UA, cand):
                    fallback_paths.append(cand)
        else:
            fallback_paths.append(at_url)

        fin_a = ""
        html_a = ""
        st_a = 0
        err_a = None
        for idx, cand in enumerate(fallback_paths):
            same_host = urlparse(cand).netloc == urlparse(final_u).netloc
            if same_host and rp is not None and not rp.can_fetch(UA, cand):
                res["at_url"] = cand
                res["at_status"] = "robots_blocked"
                return res
            if same_host or idx > 0:
                await asyncio.sleep(0.25)
            st_a, fin_a, html_a, _, err_a = await fetch_html(session, cand, timeout_s=12, ssl_verify=False)
            if not err_a and st_a == 200:
                break

        res["at_url"] = fin_a or (fallback_paths[0] if fallback_paths else "")
        res["at_http_code"] = st_a
        if err_a:
            res["at_status"] = err_a
        elif st_a in (403, 429):
            res["at_status"] = "waf_blocked"
        elif st_a >= 400 or st_a == 0:
            res["at_status"] = f"http_{st_a}" if st_a else "not_found"
        else:
            res["at_status"] = "ok"
            _, ifr_a, a30, a26, a23, a37, od2 = extract_links(fin_a, html_a)
            # If the AT page embeds the real AT portal inside an iframe, follow 1 hop
            if ifr_a and not a30:
                st_i, fin_i, html_i, _, err_i = await fetch_html(session, ifr_a, timeout_s=10, ssl_verify=False)
                if not err_i and st_i == 200:
                    fin_a, html_a = fin_i, html_i
                    res["at_url"] = fin_i
                    _, _, a30, a26, a23, a37, od3 = extract_links(fin_i, html_i)
                    if not od2 and od3:
                        od2 = od3
            res["cms_at"] = detect_cms_at(fin_a, html_a, res["cms_portal"])
            res["art30_url"] = a30 or art30
            res["art26_url"] = a26 or art26
            res["art23_url"] = a23 or art23
            res["art37_url"] = a37 or art37
            if not res["opendata_url"] and od2:
                res["opendata_url"] = od2

        return res


async def run_census(limit=0, concurrency=75, reset=False):
    con = init_db()
    if reset:
        con.execute("DELETE FROM census")
        con.commit()

    done_cfs = {r[0] for r in con.execute("SELECT cf FROM census").fetchall()}
    targets = load_targets()
    todo = [t for t in targets if t["cf"] not in done_cfs]
    if limit > 0:
        todo = todo[:limit]

    print(f"Targets total={len(targets):,}, already done={len(done_cfs):,}, todo now={len(todo):,}", flush=True)
    if not todo:
        return

    t0 = time.time()
    sem = asyncio.Semaphore(concurrency)
    connector = aiohttp.TCPConnector(limit=concurrency * 2, limit_per_host=1, ttl_dns_cache=300, enable_cleanup_closed=True)
    batch = []
    done = 0
    ok_home = 0
    ok_at = 0
    has30 = 0
    has26 = 0

    def flush():
        if not batch:
            return
        con.executemany("""
            INSERT OR REPLACE INTO census (
                cf, comune_id, nome, regione, provincia, pop, seed_url, final_url,
                status, http_code, ssl_ok, robots_ok, cms_portal, at_url, at_status,
                at_http_code, cms_at, art30_url, art26_url, art23_url, art37_url,
                opendata_url, checked_at
            ) VALUES (
                :cf, :comune_id, :nome, :regione, :provincia, :pop, :seed_url, :final_url,
                :status, :http_code, :ssl_ok, :robots_ok, :cms_portal, :at_url, :at_status,
                :at_http_code, :cms_at, :art30_url, :art26_url, :art23_url, :art37_url,
                :opendata_url, :checked_at
            )
        """, batch)
        con.commit()
        batch.clear()

    async with aiohttp.ClientSession(connector=connector) as session:
        for i in range(0, len(todo), 300):
            chunk = todo[i:i + 300]
            tasks = [asyncio.create_task(scan_one(session, sem, t)) for t in chunk]
            for fut in asyncio.as_completed(tasks):
                r = await fut
                batch.append(r)
                done += 1
                if r["status"] == "ok":
                    ok_home += 1
                if r["at_status"] == "ok":
                    ok_at += 1
                if r["art30_url"]:
                    has30 += 1
                if r["art26_url"]:
                    has26 += 1
                if len(batch) >= 60:
                    flush()
            flush()
            el = time.time() - t0
            rate = done / el if el > 0 else 0
            print(f"  [{done:,}/{len(todo):,}] {el:.1f}s ({rate:.1f}/s) | home_ok={ok_home:,} | at_ok={ok_at:,} | art30={has30:,} | art26={has26:,}", flush=True)

    print("\n=== CENSUS SUMMARY ===")
    for col in ("status", "at_status", "cms_at"):
        rows = con.execute(f"SELECT {col}, COUNT(*) FROM census GROUP BY {col} ORDER BY COUNT(*) DESC LIMIT 15").fetchall()
        print(f"  By {col}:", rows)
    c30 = con.execute("SELECT COUNT(*) FROM census WHERE art30_url != ''").fetchone()[0]
    c26 = con.execute("SELECT COUNT(*) FROM census WHERE art26_url != ''").fetchone()[0]
    cod = con.execute("SELECT COUNT(*) FROM census WHERE opendata_url != ''").fetchone()[0]
    tot = con.execute("SELECT COUNT(*) FROM census").fetchone()[0]
    print(f"  Total in DB={tot:,} | art30_url={c30:,} | art26_url={c26:,} | opendata_url={cod:,}")
    con.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--concurrency", type=int, default=75)
    ap.add_argument("--reset", action="store_true")
    args = ap.parse_args()
    asyncio.run(run_census(limit=args.limit, concurrency=args.concurrency, reset=args.reset))
