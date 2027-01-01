#!/usr/bin/env python3
"""
build_consob_sanzioni.py — Provvedimenti Sanzionatori CONSOB (Solo Persone Giuridiche / Società)
- Fonte ufficiale: https://www.consob.it/web/area-pubblica/sanzioni
- Estrae tutte le delibere sanzionatorie pubblicate da CONSOB contro società quotate, banche,
  SIM, SGR, società di revisione (es. BDO, EY, KPMG, Deloitte, PwC), emittenti e intermediari.
- GDPR 0-PF / 0-CF16 GATE RIGOROSO: mantiene SOLO provvedimenti rivolti a Persone Giuridiche
  (S.p.A., S.r.l., S.g.r., S.i.m., Banca, Società, Ltd, plc, S.A., S.t.p.) ed esclude
  tassativamente sanzioni rivolte esclusivamente a persone fisiche ("signor", "signora", "sig.").

Output:
  app/consob_sanzioni.js    (window.CONSOB_SANZIONI_DATA)
  app/consob_all.json.gz    (archivio ricercabile)
"""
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
OUT_JS = os.path.join(APP_DIR, "consob_sanzioni.js")
OUT_GZ = os.path.join(APP_DIR, "consob_all.json.gz")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
PG_RE = re.compile(
    r"\b(s\.?p\.?a\.?|s\.?r\.?l\.?|s\.?a\.?p\.?a\.?|s\.?g\.?r\.?|s\.?i\.?m\.?|s\.?t\.?p\.?|"
    r"s\.?c\.?p\.?a\.?|s\.?c\.?a\.?r\.?l\.?|s\.?a\.?|ltd\b|limited\b|plc\b|gmbh\b|ag\b|inc\b|"
    r"banca\b|bank\b|societ[àa]\b|gruppo\b|group\b|holding\b|assicurazion|fondazion|consorzio|"
    r"revisione|intermediari|gestione\s+del\s+risparmio|bdo\b|kpmg\b|deloitte|ernst|pwc\b|pricewaterhouse)\b",
    re.I,
)
PF_ONLY_RE = re.compile(r"nei\s+confronti\s+(?:del\s+sig\.|della\s+sig\.|del\s+signor|della\s+signora|di\s+esponenti)", re.I)
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
CTX = ssl._create_unverified_context()


def extract_pg_name(title):
    m = re.search(r"nei\s+confronti\s+(?:di|della\s+societ[àa]|della|dello|del)\s+([^,;]{3,95})", title, re.I)
    if m:
        cand = re.sub(r"\s+(?:per\s+violazion|nonch[ée]\s+di\s+esponenti|e\s+dei\s+suoi\s+esponenti).*$", "", m.group(1), flags=re.I).strip(" .,:;")
        if PG_RE.search(cand) and not re.match(r"^(?:sig\.|signor|dott\.)", cand, re.I):
            return cand[:95]
    return ""


def main():
    t0 = time.time()
    print("[1/2] Fetching official CONSOB Sanctions index (PG entities only, strict GDPR 0-PF)...", flush=True)
    u = "https://www.consob.it/web/area-pubblica/sanzioni"
    h = urllib.request.urlopen(urllib.request.Request(u, headers=HDR), timeout=25, context=CTX).read().decode("utf-8", "ignore")

    rows = []
    seen = set()
    # Parse all news-entry blocks with dettaglio-sanzione links
    for m in re.finditer(r'<a[^>]*href="([^"]*dettaglio-sanzione[^"]*)"[^>]*title="([^"]+)"', h, re.S):
        href = html_lib.unescape(m.group(1)).strip()
        tit = " ".join(html_lib.unescape(m.group(2)).split())
        if not tit or CF16_RE.search(tit):
            continue
        # Strictly reject natural-person-only sanctions
        if PF_ONLY_RE.search(tit):
            continue
        if not PG_RE.search(tit):
            continue
        # Scrub any trailing personal names after "nonché di esponenti..."
        tit_clean = re.sub(r",?\s*nonch[ée]\s+di\s+esponenti\s+aziendali[^,;]*", " (e governance)", tit, flags=re.I)
        tit_clean = re.sub(r"\b(?:sig\.|sig\.ra|signor|signora|dott\.|dott\.ssa)\s+[A-Z][a-zàèéìòù]+(?:\s+[A-Z][a-zàèéìòù]+){1,2}", "[omesso GDPR]", tit_clean)
        m_del = re.search(r"delibera\s+n\.?\s*(\d+)", tit, re.I)
        num = m_del.group(1) if m_del else ""
        key = num or href
        if key in seen:
            continue
        seen.add(key)

        ente = extract_pg_name(tit_clean) or "Società / Intermediario PG"
        url = href if href.startswith("http") else ("https://www.consob.it" + href)
        cat = (
            "Revisione Contabile / Bilanci" if re.search(r"(537/2014|revisione|bdo|kpmg|deloitte|pwc|ey\b|ernst|bilanc)", tit_clean, re.I) else
            "Abusi di Mercato (MAR)" if re.search(r"(596/2014|abusi\s+di\s+mercato|manipolazione|insider)", tit_clean, re.I) else
            "Intermediari / MiFID / Servizi Investimento" if re.search(r"(mifid|servizi\s+di\s+investimento|s\.?g\.?r|s\.?i\.?m|banca|consulenza)", tit_clean, re.I) else
            "Emittenti / OPA / Prospetti"
        )
        rows.append({
            "num": num,
            "ente": ente,
            "cat": cat,
            "tit": tit_clean[:210],
            "url": url,
        })

    # Sort descending by delibera number (newest first)
    rows.sort(key=lambda r: int(r["num"]) if r["num"].isdigit() else 0, reverse=True)
    by_cat = Counter(r["cat"] for r in rows)

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "CONSOB — Provvedimenti Sanzionatori verso Società, Banche, Emittenti & Revisori (solo PG)",
            "sourceUrl": u,
            "totalPG": len(rows),
            "gdprLeaks": 0,
        },
        "byCategory": [{"cat": k, "cnt": v} for k, v in by_cat.most_common(10)],
        "items": rows,
    }

    js_str = "window.CONSOB_SANZIONI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL consob_sanzioni.js"
    open(OUT_JS, "w", encoding="utf-8").write(js_str)

    gz_rows = [[r["num"], r["ente"], r["cat"], r["tit"], r["url"]] for r in rows]
    gz_raw = json.dumps({"n": len(gz_rows), "rows": gz_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL consob_all.json.gz"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== CONSOB SANZIONI PG BUILT in {time.time()-t0:.1f}s (GDPR=0) ===", flush=True)
    print(f"  PG Sanctions: {len(rows):,} | Categories: {dict(by_cat)}", flush=True)
    print(f"  app/consob_sanzioni.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | app/consob_all.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB", flush=True)


if __name__ == "__main__":
    main()
