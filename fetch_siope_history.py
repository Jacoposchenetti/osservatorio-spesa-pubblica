import os
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests

BASE = "https://www.siope.it/documenti/siope2/open/last"
OUT_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope_bulk"
os.makedirs(OUT_DIR, exist_ok=True)

FILES = []
for y in range(2017, 2025):
    FILES.append(f"SIOPE_USCITE.{y}.zip")
    FILES.append(f"SIOPE_ENTRATE.{y}.zip")

headers = {"User-Agent": "Mozilla/5.0 (BilanciComuniLean/1.0)", "Accept": "*/*"}

def download_one(fname):
    out_path = os.path.join(OUT_DIR, fname)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 10_000_000:
        return fname, "cached", os.path.getsize(out_path) / 1e6, 0.0
    url = f"{BASE}/{fname}"
    t0 = time.time()
    tmp = out_path + ".part"
    with requests.get(url, headers=headers, stream=True, timeout=(30, 300)) as r:
        r.raise_for_status()
        got = 0
        with open(tmp, "wb") as f:
            for chunk in r.iter_content(chunk_size=1 << 20):
                if chunk:
                    f.write(chunk)
                    got += len(chunk)
    os.replace(tmp, out_path)
    return fname, "ok", got / 1e6, time.time() - t0

t_start = time.time()
print(f"Downloading {len(FILES)} historical SIOPE archives (2017-2024) with 4 parallel workers...", flush=True)
tot_mb = 0.0
with ThreadPoolExecutor(max_workers=4) as ex:
    futs = [ex.submit(download_one, fn) for fn in FILES]
    for fut in as_completed(futs):
        fname, st, mb, dt = fut.result()
        tot_mb += mb
        print(f"  [{st}] {fname}: {mb:.1f} MB ({dt:.1f}s)", flush=True)

print(f"ALL 2017-2024 DOWNLOADS COMPLETE: {tot_mb:.1f} MB in {time.time()-t_start:.1f}s!", flush=True)
