"""
Scarica l'elenco pubblico ufficiale delle PERSONE GIURIDICHE iscritte al
Registro dei Rappresentanti di Interessi (Lobbying) della Camera dei Deputati:
  https://rappresentantidiinteressi.camera.it/sito/

Conformita' GDPR rigorosa:
  - Estrae ESCLUSIVAMENTE dati di persone giuridiche (ragione sociale, categoria, citta'/sede,
    data accredito, titolari di interessi giuridici per cui opera, descrizione attivita' di lobbying).
  - Esclude rigorosamente tutti i nominativi di persone fisiche (rappresentanti legali,
    dipendenti autorizzati all'accesso) e qualunque CF16.
Output: data/leggi_bilancio/lobby_camera.json
"""
import asyncio
import json
import os
import re
import time
import warnings
from urllib.parse import urljoin

import aiohttp
from bs4 import BeautifulSoup, XMLParsedAsHTMLWarning

warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "data", "leggi_bilancio")
os.makedirs(OUT_DIR, exist_ok=True)
OUT_JSON = os.path.join(OUT_DIR, "lobby_camera.json")

BASE = "https://rappresentantidiinteressi.camera.it"
UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


async def fetch(session, url, sem):
    async with sem:
        await asyncio.sleep(0.08)
        try:
            async with session.get(url, timeout=aiohttp.ClientTimeout(total=15), ssl=False, headers={"User-Agent": UA}) as r:
                if r.status != 200:
                    return ""
                return (await r.content.read(300_000)).decode("utf-8", "replace")
        except Exception:
            return ""


def parse_legal_card(html, url):
    soup = BeautifulSoup(html, "lxml")
    lines = [l.strip() for l in soup.get_text("\n", strip=True).splitlines() if l.strip()]
    # Name is right before "Dati anagrafici"
    nome = ""
    categoria = ""
    data_acc = ""
    sede = ""
    clienti = []
    descrizioni = []

    for i, ln in enumerate(lines):
        low = ln.lower()
        if low == "dati anagrafici" and i > 0:
            nome = lines[i - 1]
        elif low == "categoria:" and i + 1 < len(lines):
            categoria = lines[i + 1]
        elif low == "data accredito:" and i + 1 < len(lines):
            data_acc = lines[i + 1]
        elif low == "sede:" and i + 1 < len(lines):
            sede = lines[i + 1]
        elif low == "titolare di interessi per cui opera:" and i + 1 < len(lines):
            c = lines[i + 1]
            if c not in clienti and not CF16_RE.search(c):
                clienti.append(c[:180])
        elif "descrizione dell'attività di rappresentanza" in low and i + 1 < len(lines):
            d = lines[i + 1]
            if d not in descrizioni and not CF16_RE.search(d):
                descrizioni.append(d[:260])

    if not nome or CF16_RE.search(nome):
        return None
    # Extract province/city only (no private residential details)
    m_prov = re.search(r"\(([A-Z]{2})\)", sede)
    prov = m_prov.group(1) if m_prov else ""
    return {
        "nome": nome[:160],
        "categoria": categoria[:100],
        "data_accredito": data_acc[:20],
        "prov": prov,
        "clienti": clienti[:8],
        "descrizione": " | ".join(descrizioni)[:360],
        "url": url,
    }


async def main():
    t0 = time.time()
    sem = asyncio.Semaphore(10)
    connector = aiohttp.TCPConnector(limit=12, limit_per_host=8)
    async with aiohttp.ClientSession(connector=connector) as session:
        # Step 1: crawl pagination pages to discover all legal_X cards
        seen_pages = set()
        queue = [1]
        legal_urls = set()
        while queue:
            batch_p = queue[:10]
            queue = queue[10:]
            tasks = [fetch(session, f"{BASE}/sito/{p}/registro.html", sem) for p in batch_p]
            htmls = await asyncio.gather(*tasks)
            for p, h in zip(batch_p, htmls):
                seen_pages.add(p)
                if not h:
                    continue
                for m in re.findall(r"/sito/(legal_\d+/scheda-persona-giuridica\.html)", h):
                    legal_urls.add(f"{BASE}/sito/{m}")
                for pn in re.findall(r"/sito/(\d+)/registro\.html", h):
                    pni = int(pn)
                    if pni not in seen_pages and pni not in queue and pni <= 120:
                        queue.append(pni)
        print(f"Discovered {len(legal_urls):,} legal-person lobbying cards across {len(seen_pages)} pages in {time.time()-t0:.1f}s", flush=True)

        # Step 2: fetch all legal-person cards
        sorted_urls = sorted(legal_urls)
        records = []
        for i in range(0, len(sorted_urls), 50):
            chunk = sorted_urls[i:i + 50]
            htmls = await asyncio.gather(*[fetch(session, u, sem) for u in chunk])
            for u, h in zip(chunk, htmls):
                if h:
                    rec = parse_legal_card(h, u)
                    if rec:
                        records.append(rec)
            print(f"  [LOBBY {min(i+50, len(sorted_urls)):,}/{len(sorted_urls):,}] parsed={len(records):,} ({time.time()-t0:.1f}s)", flush=True)

    # GDPR 0-CF16 check
    raw_js = json.dumps(records, ensure_ascii=False)
    assert not CF16_RE.search(raw_js), "CF16 leak in lobby_camera.json"
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(records):,} corporate lobbying entities to {OUT_JSON} (GDPR leaks=0)")


if __name__ == "__main__":
    asyncio.run(main())
