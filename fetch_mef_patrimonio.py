"""
Fase 0 — Acquisizione ufficiale Open Data MEF Dipartimento dell'Economia
"Patrimonio della PA" 2024 (CC-BY 4.0, ex art. 2 co. 222 L. 191/2009 e art. 9-bis D.Lgs. 33/2013).
Scarica in data/patrimonio_mef/:
  - Dati_Adempimento_Anno_2024.csv (enti adempienti e non adempienti)
  - opendata_det/*.zip (Detenzioni a favore di terzi — concessioni, locazioni, comodati, canoni, scadenze)
  - opendata_imm/*.zip (Censimento completo beni immobili PA)
"""
import os
import re
import ssl
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "data", "patrimonio_mef")
os.makedirs(os.path.join(OUT_DIR, "det"), exist_ok=True)
os.makedirs(os.path.join(OUT_DIR, "imm"), exist_ok=True)

UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"
BASE_URL = "https://www.de.mef.gov.it/it/attivita_istituzionali/patrimonio_pubblico/censimento_immobili_pubblici/open_data_immobili/"
CTX = ssl.create_default_context()


def fetch_text(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30, context=CTX) as r:
        return r.read().decode("utf-8", "replace")


def download_file(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 100:
        return ("skip", dest, os.path.getsize(dest))
    tmp = dest + ".part"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60, context=CTX) as r, open(tmp, "wb") as f:
        while True:
            chunk = r.read(65536)
            if not chunk:
                break
            f.write(chunk)
    os.replace(tmp, dest)
    return ("ok", dest, os.path.getsize(dest))


def discover_links(page, ext_re):
    html = fetch_text(BASE_URL + page)
    out = []
    seen = set()
    for m in re.finditer(r'href=["\']([^"\']+)["\']', html, re.I):
        href = m.group(1)
        if not re.search(ext_re, href, re.I):
            continue
        if href.startswith("/"):
            href = "https://www.de.mef.gov.it" + href
        if href not in seen:
            seen.add(href)
            out.append(href)
    return out


def main():
    t0 = time.time()
    jobs = []

    # 1. Adempimento CSV + Dizionario
    for url in discover_links("enti_adempienti_e_non_adempienti_2024.html", r"\.(?:csv)$"):
        fn = os.path.basename(url)
        jobs.append((url, os.path.join(OUT_DIR, fn)))

    # 2. Detenzioni a favore di terzi (all ZIPs)
    for url in discover_links("detenzioni_favore_di_terzi_2024.html", r"opendata_det/[^/]+\.zip$"):
        fn = os.path.basename(url)
        jobs.append((url, os.path.join(OUT_DIR, "det", fn)))

    # 3. Immobili (all ZIPs)
    for url in discover_links("dati_immobili_2024.html", r"opendata_imm/[^/]+\.zip$"):
        fn = os.path.basename(url)
        jobs.append((url, os.path.join(OUT_DIR, "imm", fn)))

    print(f"Found {len(jobs)} MEF Patrimonio PA 2024 files to download...")
    ok = skip = err = 0
    total_bytes = 0
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(download_file, u, d): (u, d) for u, d in jobs}
        for fut in as_completed(futs):
            u, d = futs[fut]
            try:
                status, path, sz = fut.result()
                total_bytes += sz
                if status == "ok":
                    ok += 1
                else:
                    skip += 1
            except Exception as e:
                err += 1
                print(f"  ERR {os.path.basename(d)}: {e}")

    print(f"Done in {time.time()-t0:.1f}s: ok={ok}, skip={skip}, err={err}, total={total_bytes/1024/1024:.1f} MB")


if __name__ == "__main__":
    main()
