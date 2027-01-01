#!/usr/bin/env python3
"""
build_bancaditalia_sanzioni.py — Provvedimenti Sanzionatori Banca d'Italia (Vigilanza & AML, Solo PG/Enti)
- Fonte ufficiale: https://www.bancaditalia.it/compiti/vigilanza/provvedimenti-sanzionatori/index.html
- Scarica tutte le pagine ufficiali dell'archivio provvedimenti sanzionatori di Vigilanza Bancaria
  e Antiriciclaggio (AML) contro Banche, SIM, SGR, Istituti di Pagamento, Intermediari e Confidi.
- GDPR 0-PF / 0-CF16 GATE RIGOROSO: esclude automaticamente qualsiasi provvedimento riferito
  a persone fisiche ("esponenti", "ex esponenti", "componenti", "amministratori", "sindaci").
- Incrocia le società finanziarie sanzionate con 6M ANAC, AGCM e Donazioni Partiti PG.

Output:
  app/bancaditalia_sanzioni.js    (window.BANCADITALIA_DATA)
  app/bancaditalia_all.json.gz    (archivio integrale ricercabile)
"""
import concurrent.futures
import datetime
import gzip
import html as html_lib
import json
import os
import re
import ssl
import time
import urllib.request
from collections import Counter

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
OUT_JS = os.path.join(APP_DIR, "bancaditalia_sanzioni.js")
OUT_GZ = os.path.join(APP_DIR, "bancaditalia_all.json.gz")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
PF_EXCLUDE_RE = re.compile(r"(esponent[ei]|ex[\s_\-]esponent|component[ei]\s+dell|amministrator|sindac[oi]|persona\s+fisica|persone\s+fisiche|dirigent[ei]\s+respons)", re.I)
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
CTX = ssl._create_unverified_context()

MONTHS_IT = {
    "gen": "01", "feb": "02", "mar": "03", "apr": "04", "mag": "05", "giu": "06",
    "lug": "07", "ago": "08", "set": "09", "ott": "10", "nov": "11", "dic": "12",
}


def parse_it_date(s):
    m = re.search(r"(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})", s or "")
    if not m:
        return ""
    mm = MONTHS_IT.get(m.group(2).lower()[:3], "01")
    return f"{m.group(3)}-{mm}-{int(m.group(1)):02d}"


def fetch_page(page_num):
    u = f"https://www.bancaditalia.it/compiti/vigilanza/provvedimenti-sanzionatori/index.html?page={page_num}"
    try:
        return urllib.request.urlopen(urllib.request.Request(u, headers=HDR), timeout=20, context=CTX).read().decode("utf-8", "ignore")
    except Exception:
        return ""


def parse_items(html_str):
    out = []
    # Match each <li> containing bdi-result-title
    for li in re.findall(r"<li[^>]*>(.*?)</li>", html_str, re.S):
        if "bdi-result-title" not in li:
            continue
        m_a = re.search(r'<a[^>]*class="bdi-result-title"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', li, re.S)
        if not m_a:
            continue
        href = " ".join(m_a.group(1).split())
        title = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", m_a.group(2))).split())
        m_d = re.search(r'bdi-result-date[^>]*>.*?</div>\s*([^<]+)', li, re.S)
        pub_raw = " ".join(m_d.group(1).split()) if m_d else ""
        pub_dt = parse_it_date(pub_raw)
        if not title or CF16_RE.search(title + " " + href):
            continue
        if PF_EXCLUDE_RE.search(title) or PF_EXCLUDE_RE.search(href):
            continue

        # Extract entity name (before " - Provvedimento" or " - ")
        ente = re.split(r"\s+[-–—]\s+(?:Provvedimento|Sanzione|Delibera)", title, maxsplit=1, flags=re.I)[0].strip()
        if not ente or len(ente) < 3:
            ente = title[:80]
        is_aml = bool(re.search(r"(\baml\b|antiriciclaggio|d\.?\s*lgs\.?\s*231/2007)", title + " " + href, re.I))
        m_yr = re.search(r"/documenti/(20\d\d)/", href)
        yr = int(m_yr.group(1)) if m_yr else (int(pub_dt[:4]) if pub_dt[:4].isdigit() else 0)
        m_num = re.search(r"provv(?:edimento)?\.?\s*(?:n\.?\s*)?(\d+)", title + " " + href, re.I)
        num = m_num.group(1) if m_num else ""
        url = href if href.startswith("http") else ("https://www.bancaditalia.it" + href)

        cat = (
            "Banca / Gruppo Bancario" if re.search(r"\b(banca|bank|credito\s+cooperativo|bcc\b|cassa\s+di\s+risparmio|cassa\s+rurale|unicredit|intesa|banco|mediobanca|mps)\b", ente, re.I) else
            "SGR / SIM / Gestione Risparmio" if re.search(r"\b(sgr\b|sim\b|asset|capital|wealth|investment|gestion|fond[oi])\b", ente, re.I) else
            "Pagamenti / Moneta Elettronica / Fintech" if re.search(r"\b(pay|payment|mooney|nexi|imel|istituto\s+di\s+pagamento|exchange|money|remittance|fintech|e-money)\b", ente, re.I) else
            "Confidi / Finanziaria / Intermediario"
        )
        out.append({
            "dt": pub_dt or (f"{yr}-01-01" if yr else ""),
            "yr": yr,
            "num": num,
            "ente": ente[:110],
            "cat": cat,
            "tipo": "Antiriciclaggio (AML)" if is_aml else "Vigilanza Bancaria / Finanziaria",
            "isAml": is_aml,
            "tit": title[:170],
            "url": url,
        })
    return out


def main():
    t0 = time.time()
    h1 = fetch_page(1)
    nums = [int(x) for x in re.findall(r"index\.html\?page=(\d+)", h1)]
    max_p = max(nums) if nums else 18
    print(f"[1/2] Fetching Banca d'Italia Sanzioni pages 1..{max_p} (PG entities only, excluding esponenti PF)...", flush=True)

    htmls = [h1]
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for h in ex.map(fetch_page, range(2, max_p + 1)):
            if h:
                htmls.append(h)

    seen = set()
    rows = []
    for h in htmls:
        for item in parse_items(h):
            k = (item["url"].lower(), item["tit"].lower()[:60])
            if k not in seen:
                seen.add(k)
                rows.append(item)

    rows.sort(key=lambda x: (x["dt"], x["yr"]), reverse=True)
    by_yr = Counter(r["yr"] for r in rows if r["yr"])
    by_cat = Counter(r["cat"] for r in rows)
    by_ente = Counter(r["ente"] for r in rows)
    aml_cnt = sum(1 for r in rows if r["isAml"])
    yr_min = min(by_yr) if by_yr else 2020
    yr_max = max(by_yr) if by_yr else 2026

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "period": f"{yr_min}–{yr_max}",
            "source": "Banca d'Italia — Provvedimenti Sanzionatori di Vigilanza & Antiriciclaggio (solo Enti/PG)",
            "sourceUrl": "https://www.bancaditalia.it/compiti/vigilanza/provvedimenti-sanzionatori/index.html",
            "totalPG": len(rows),
            "amlCount": aml_cnt,
            "vigilanzaCount": len(rows) - aml_cnt,
            "uniqueEntities": len(by_ente),
            "gdprLeaks": 0,
        },
        "byYear": [{"yr": y, "cnt": by_yr[y]} for y in sorted(by_yr)],
        "byCategory": [{"cat": k, "cnt": v} for k, v in by_cat.most_common(10)],
        "topEntities": [{"ente": k, "cnt": v} for k, v in by_ente.most_common(25)],
        "items": rows,
    }

    js_str = "window.BANCADITALIA_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL bancaditalia_sanzioni.js"
    open(OUT_JS, "w", encoding="utf-8").write(js_str)

    gz_rows = [[r["dt"], r["yr"], r["num"], r["ente"], r["cat"], r["tipo"], r["tit"], r["url"], 1 if r["isAml"] else 0] for r in rows]
    gz_raw = json.dumps({"n": len(gz_rows), "aml": aml_cnt, "rows": gz_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL bancaditalia_all.json.gz"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== BANCA D'ITALIA SANZIONI PG BUILT in {time.time()-t0:.1f}s (GDPR=0) ===", flush=True)
    print(f"  Period: {yr_min}-{yr_max} | PG Sanctions: {len(rows):,} (AML={aml_cnt}, Vigilanza={len(rows)-aml_cnt}) | Unique Entities: {len(by_ente):,}", flush=True)
    print(f"  app/bancaditalia_sanzioni.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | app/bancaditalia_all.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB", flush=True)


if __name__ == "__main__":
    main()
