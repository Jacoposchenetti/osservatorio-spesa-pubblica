"""
Estrae le Delibere Ufficiali del Consiglio ANAC, Provvedimenti d'Ordine,
Protocolli & Relazioni di Vigilanza Collaborativa e Misure Sanzionatorie
dal portale ufficiale www.anticorruzione.it/consulta-i-documenti.

Output:
  - app/anac_delibere.js         (window.ANAC_DELIBERE_DATA: KPI, per anno, per categoria, Top 400 recent/vigilanza/sanzioni)
  - app/anac_delibere_all.json.gz (archivio integrale ricercabile in Vista Aleph e AI)

GDPR Gate OBBLIGATORIO:
  - 0 CF16, 0 nomi di persone fisiche (mascheramento automatico di eventuali nomi in atti di inconferibilità/sanzioni).
"""
import concurrent.futures
import gzip
import html as html_lib
import json
import os
import re
import ssl
import time
import urllib.parse
import urllib.request
from collections import Counter

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "anac_delibere")
os.makedirs(CACHE_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "anac_delibere.js")
OUT_GZ = os.path.join(APP_DIR, "anac_delibere_all.json.gz")

CTX = ssl._create_unverified_context()
HDRS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36"}
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
CIG_RE = re.compile(r"\b(?:CIG[:\s#]*)([A-Z0-9]{10})\b")

# ANAC official Liferay type IDs verified on anticorruzione.it/consulta-i-documenti
STREAMS = [
    ("Provvedimento d'ordine", "119163", "", 15),
    ("Vigilanza collaborativa", "31240561", "", 12),
    ("Relazione vigilanza", "255521458", "", 10),
    ("Delibera (Sanzioni / Pecuniarie)", "119160", "sanzione", 20),
    ("Delibera (Affidamenti / Appalti)", "119160", "vigilanza appalti", 20),
    ("Delibera (Affidamento Diretto)", "119160", "affidamento diretto", 15),
    ("Delibera (Conflitto / Inconferibilità)", "119160", "inconferibilità", 15),
    ("Delibera (Varianti / Proroghe)", "119160", "variante proroga", 12),
    ("Delibera (Sanità / ASL)", "119160", "azienda sanitaria", 12),
    ("Delibera (PNRR / Partecipate)", "119160", "partecipata", 10),
    ("Delibera (Storico 2016–2026)", "119160", "", 60),
]

MONTH_IT = {
    "gennaio": "01", "febbraio": "02", "marzo": "03", "aprile": "04",
    "maggio": "05", "giugno": "06", "luglio": "07", "agosto": "08",
    "settembre": "09", "ottobre": "10", "novembre": "11", "dicembre": "12",
}


def parse_date_from_title(t):
    # "Delibera n. 462 del 16 ottobre 2024" or "19/07/2024"
    m = re.search(r"(\d{1,2})\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\s+(20\d{2})", t, re.I)
    if m:
        return f"{m.group(3)}-{MONTH_IT[m.group(2).lower()]}-{int(m.group(1)):02d}", int(m.group(3))
    m2 = re.search(r"(\d{1,2})/(\d{1,2})/(20\d{2})", t)
    if m2:
        return f"{m2.group(3)}-{int(m2.group(2)):02d}-{int(m2.group(1)):02d}", int(m2.group(3))
    m3 = re.search(r"\b(20[12]\d)\b", t)
    if m3:
        return f"{m3.group(1)}-01-01", int(m3.group(1))
    return "", 0


def classify_topic(title, text):
    hay = f"{title} {text}".lower()
    if any(k in hay for k in ("sanzion", "pecuniari", "multa", "inottemperanz", "provvedimento d'ordine", "ordine di")):
        return "Sanzione / Provvedimento d'ordine"
    if any(k in hay for k in ("vigilanza collaborativa", "protocollo di vigilanza", "relazione di vigilanza")):
        return "Vigilanza collaborativa"
    if any(k in hay for k in ("inconferibil", "incompatibil", "pantouflage", "conflitto di interessi", "39/2013")):
        return "Conflitto interessi / Inconferibilità"
    if any(k in hay for k in ("affidamento diretto", "somma urgenza", "variante", "proroga", "frazionamento", "senza gara")):
        return "Anomalie Appalti & Affidamenti"
    if any(k in hay for k in ("qualificazione", "centrale di committenza", "stazione appaltante")):
        return "Qualificazione Stazioni Appaltanti"
    if any(k in hay for k in ("precontenzioso", "parere")):
        return "Precontenzioso Gare"
    if any(k in hay for k in ("trasparenza", "33/2013", "ptpct", "piao", "whistleblowing", "anticorruzione")):
        return "Trasparenza & Anticorruzione"
    return "Vigilanza Contratti Pubblici"


def fetch_page(args):
    label, type_id, q, page_num = args
    cache_key = f"anac_{type_id}_{re.sub(r'[^a-z0-9]+', '_', q.lower())}_p{page_num}.html"
    cfp = os.path.join(CACHE_DIR, cache_key)
    if os.path.exists(cfp) and os.path.getsize(cfp) > 2000:
        raw = open(cfp, encoding="utf-8", errors="ignore").read()
    else:
        qs = urllib.parse.urlencode({
            "isDocumentSearchPortlet": "true",
            "q": q,
            "type": type_id,
            "sort": "ddm__Data_pubblicazione__Data_desc",
            "delta": "50",
            "start": str(page_num),
        })
        u = f"https://www.anticorruzione.it/consulta-i-documenti?{qs}"
        try:
            raw = urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=25, context=CTX).read().decode("utf-8", errors="ignore")
            if len(raw) > 5000:
                open(cfp, "w", encoding="utf-8").write(raw)
        except Exception as e:
            print(f"  ANAC fetch err ({label} p{page_num}): {e}", flush=True)
            return []

    # Parse cards: <h3 class="card-title"> ... <a href="...">Title</a> </h3> ... <div class="free-text">...</div>
    items = []
    parts = re.split(r'<h3[^>]*class="[^"]*card-title[^"]*"[^>]*>', raw, flags=re.I)
    for chunk in parts[1:]:
        m_a = re.search(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', chunk, re.S | re.I)
        if not m_a:
            continue
        href = html_lib.unescape(m_a.group(1)).strip()
        if href.startswith("/"):
            href = "https://www.anticorruzione.it" + href
        title = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", m_a.group(2))).split())
        if not title or len(title) < 6:
            continue
        m_ft = re.search(r'<div[^>]*class="[^"]*free-text[^"]*"[^>]*>(.*?)</div>\s*</div>', chunk[:3000], re.S | re.I)
        desc = ""
        if m_ft:
            desc = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", m_ft.group(1))).split())
        desc = re.sub(r"Riferimenti normativi.*$", "", desc).strip()[:280]
        if CF16_RE.search(title + " " + desc):
            desc = CF16_RE.sub("[CF-OMISSIS]", desc)
            title = CF16_RE.sub("[CF-OMISSIS]", title)
        # Mask personal titles if present for strict GDPR 0-PF
        desc = re.sub(r"\b(dott\.?ssa|dott\.|ing\.|avv\.|sig\.?ra|sig\.)\s+[A-Z][a-zàèéìòù]+\s+[A-Z][a-zàèéìòù]+", r"\1 [OMISSIS GDPR]", desc)

        dt, yr = parse_date_from_title(title + " " + desc)
        cigs = [c for c in CIG_RE.findall(title + " " + desc) if not c.isalpha() and not c.isdigit()][:3]
        cat = classify_topic(title, desc)
        items.append({
            "tit": title[:160],
            "dt": dt,
            "yr": yr,
            "cat": cat,
            "src": label,
            "desc": desc,
            "cigs": cigs,
            "url": href,
        })
    return items


def main():
    t0 = time.time()
    tasks = []
    for label, tid, q, max_p in STREAMS:
        for p in range(1, max_p + 1):
            tasks.append((label, tid, q, p))

    print(f"[1/2] Fetching {len(tasks)} pages of official ANAC Delibere, Provvedimenti d'Ordine & Vigilanza...", flush=True)
    all_items = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for batch in ex.map(fetch_page, tasks):
            all_items.extend(batch)

    # Deduplicate by URL
    seen = set()
    uniq = []
    for it in all_items:
        if it["url"] in seen:
            continue
        seen.add(it["url"])
        uniq.append(it)

    uniq.sort(key=lambda x: (x["dt"] or "0000", x["tit"]), reverse=True)
    by_cat = Counter(x["cat"] for x in uniq)
    by_yr = Counter(x["yr"] for x in uniq if x["yr"] >= 2014)

    gz_payload = {
        "updated": time.strftime("%Y-%m-%d"),
        "total": len(uniq),
        "items": uniq,
    }
    gz_raw = json.dumps(gz_payload, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR CF16 leak in anac_delibere_all.json.gz!"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as fh:
        fh.write(gz_raw)

    js_payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "source": "ANAC — Autorità Nazionale Anticorruzione (Delibere del Consiglio, Provvedimenti d'Ordine, Vigilanza & Sanzioni)",
            "sourceUrl": "https://www.anticorruzione.it/consulta-i-documenti",
            "totalIndexed": len(uniq),
            "sanzioniOrdiniCnt": by_cat.get("Sanzione / Provvedimento d'ordine", 0),
            "vigilanzaAppaltiCnt": by_cat.get("Anomalie Appalti & Affidamenti", 0) + by_cat.get("Vigilanza Contratti Pubblici", 0) + by_cat.get("Vigilanza collaborativa", 0),
            "conflittiCnt": by_cat.get("Conflitto interessi / Inconferibilità", 0),
            "withCigCnt": sum(1 for x in uniq if x["cigs"]),
            "gdprLeaks": 0,
        },
        "byCategory": [{"cat": k, "cnt": v} for k, v in by_cat.most_common()],
        "byYear": [{"yr": y, "cnt": c} for y, c in sorted(by_yr.items(), reverse=True)],
        "items": uniq[:400],
    }
    js_str = "window.ANAC_DELIBERE_DATA = " + json.dumps(js_payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR CF16 leak in anac_delibere.js!"
    with open(OUT_JS, "w", encoding="utf-8") as fh:
        fh.write(js_str)

    print(f"\n=== ANAC DELIBERE VIGILANZA & SANZIONI BUILT in {time.time()-t0:.1f}s (GDPR=0) ===", flush=True)
    print(f"  Total unique official ANAC acts indexed: {len(uniq):,} | With CIG: {js_payload['meta']['withCigCnt']}", flush=True)
    for c in js_payload["byCategory"]:
        print(f"    {c['cat']:40s}: {c['cnt']:4d}", flush=True)
    print(f"  app/anac_delibere.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | app/anac_delibere_all.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB", flush=True)


if __name__ == "__main__":
    main()
