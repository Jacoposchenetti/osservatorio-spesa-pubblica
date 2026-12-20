import json
import os
import time
import requests

OUT_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\national_2a"
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "*/*",
}

TARGETS = [
    ("comuni-index.json", "https://cruscotto-italia.dati.gov.it/data/lookup/comuni-index.json"),
    ("anac-aggregato.json", "https://cruscotto-italia.dati.gov.it/data/lookup/anac-aggregato.json"),
    ("PNRR_Progetti.csv", "https://www.italiadomani.gov.it/content/dam/sogei-ng/opendata/PNRR_Progetti.csv"),
]

for fname, url in TARGETS:
    path = os.path.join(OUT_DIR, fname)
    t0 = time.time()
    print(f"Downloading {fname}...", flush=True)
    try:
        with requests.get(url, headers=HEADERS, stream=True, timeout=(30, 300)) as r:
            r.raise_for_status()
            got = 0
            with open(path, "wb") as f:
                for chunk in r.iter_content(chunk_size=1 << 20):
                    if chunk:
                        f.write(chunk)
                        got += len(chunk)
        print(f"  OK {fname}: {got/1e6:.2f} MB in {time.time()-t0:.1f}s", flush=True)
    except Exception as e:
        print(f"  ERR {fname}: {e}", flush=True)

# Inspect schemas quickly
anac_path = os.path.join(OUT_DIR, "anac-aggregato.json")
if os.path.exists(anac_path):
    with open(anac_path, encoding="utf-8") as f:
        ad = json.load(f)
    print("\nANAC keys:", list(ad.keys())[:10])
    # find container of CF records
    for k, v in ad.items():
        if isinstance(v, dict) and len(v) > 100:
            sample_k = next(iter(v.keys()))
            print(f"  Container '{k}': {len(v)} entries, sample[{sample_k}]: {json.dumps(v[sample_k], ensure_ascii=False)[:400]}")
            break

pnrr_path = os.path.join(OUT_DIR, "PNRR_Progetti.csv")
if os.path.exists(pnrr_path):
    with open(pnrr_path, encoding="utf-8-sig", errors="replace") as f:
        print("\nPNRR header:", f.readline().strip()[:400])
        print("PNRR row 1:", f.readline().strip()[:400])
