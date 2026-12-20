import os
import time
import requests

BASE = "https://www.siope.it/documenti/siope2/open/last"
OUT_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope_bulk"
os.makedirs(OUT_DIR, exist_ok=True)

FILES = [
    "SIOPE_ANAGRAFICHE.zip",
    "SIOPE_USCITE.2025.zip",
    "SIOPE_ENTRATE.2025.zip",
    "SIOPE_USCITE.2026.zip",
    "SIOPE_ENTRATE.2026.zip",
]

headers = {"User-Agent": "Mozilla/5.0 (BilanciComuniLean/1.0)", "Accept": "*/*"}

for fname in FILES:
    out_path = os.path.join(OUT_DIR, fname)
    url = f"{BASE}/{fname}"
    t0 = time.time()
    print(f"Downloading {fname}...", flush=True)
    with requests.get(url, headers=headers, stream=True, timeout=(30, 300)) as r:
        r.raise_for_status()
        total = int(r.headers.get("Content-Length") or 0)
        got = 0
        with open(out_path, "wb") as f:
            for chunk in r.iter_content(chunk_size=1 << 20):
                if chunk:
                    f.write(chunk)
                    got += len(chunk)
    print(f"  OK {fname}: {got/1e6:.2f} MB in {time.time()-t0:.1f}s (header={total/1e6:.2f} MB)", flush=True)
