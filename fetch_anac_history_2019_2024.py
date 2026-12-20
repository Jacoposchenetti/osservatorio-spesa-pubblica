"""
Scarica gli archivi mensili CIG storici ANAC BDNCP 2019-2024 (72 file zip) in data/anac_bdncp/.
Skip automatico per i file già scaricati e validati.
"""
import os
import time
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = "https://dati.anticorruzione.it/opendata/download/dataset"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
OUT_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\anac_bdncp"
os.makedirs(OUT_DIR, exist_ok=True)


def download_one(args):
    fn, url = args
    dst = os.path.join(OUT_DIR, fn)
    if os.path.exists(dst) and os.path.getsize(dst) > 1000:
        try:
            with zipfile.ZipFile(dst) as z:
                if z.namelist():
                    return fn, os.path.getsize(dst), "SKIP"
        except Exception:
            os.remove(dst)
    part = dst + ".part"
    t0 = time.time()
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=180) as r, open(part, "wb") as f:
            while True:
                chunk = r.read(1 << 20)
                if not chunk:
                    break
                f.write(chunk)
        with open(part, "rb") as f:
            sig = f.read(2)
        if sig != b"PK":
            os.remove(part)
            return fn, 0, "NOT_ZIP"
        os.replace(part, dst)
        return fn, os.path.getsize(dst), f"OK ({time.time()-t0:.1f}s)"
    except Exception as e:
        if os.path.exists(part):
            try:
                os.remove(part)
            except Exception:
                pass
        return fn, 0, f"ERR: {e}"


if __name__ == "__main__":
    t_all = time.time()
    targets = []
    for y in range(2019, 2025):
        for m in range(1, 13):
            fn = f"cig_csv_{y}_{m:02d}.zip"
            u = f"{BASE}/cig-{y}/filesystem/{fn}"
            targets.append((fn, u))
    print(f"Downloading {len(targets)} historical ANAC CIG archives (2019-2024) with 6 workers...", flush=True)
    ok_cnt = 0
    tot_b = 0
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(download_one, t) for t in targets]
        for fut in as_completed(futs):
            fn, sz, st = fut.result()
            if sz > 0:
                ok_cnt += 1
                tot_b += sz
            if not st.startswith("SKIP"):
                print(f"  {fn:26s} {sz/1e6:6.2f} MB  {st}", flush=True)
    print(f"DONE in {time.time()-t_all:.1f}s: {ok_cnt}/{len(targets)} valid archives ({tot_b/1e6:.1f} MB total)", flush=True)
