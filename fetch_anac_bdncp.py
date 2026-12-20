"""
Scarica gli archivi ufficiali ANAC BDNCP (Open Data CC BY 4.0) in data/anac_bdncp/:
- stazioni-appaltanti_csv.zip (tutte le stazioni appaltanti d'Italia)
- varianti_csv.zip + mensili 2026 (tutte le varianti in corso d'opera)
- aggiudicazioni_csv.zip + mensili 2026 (offerenti, ribassi, importi aggiudicazione)
- aggiudicatari_csv.zip + mensili 2026 (CF/P.IVA e denominazioni vincitori)
- cig mensili 2026 + cig-2025 (procedure, soglie, CPV, date bando/scadenza, CF ente)
"""
import os
import sys
import time
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = "https://dati.anticorruzione.it/opendata/download/dataset"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "anac_bdncp")
os.makedirs(OUT_DIR, exist_ok=True)


def check_zip_exists(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Range": "bytes=0-1"})
        with urllib.request.urlopen(req, timeout=15) as r:
            sig = r.read(2)
            cr = r.headers.get("Content-Range", "")
            tot = int(cr.split("/")[-1]) if "/" in cr else 0
            return sig == b"PK", tot
    except Exception:
        return False, 0


def download_file(name, url):
    dst = os.path.join(OUT_DIR, name)
    if os.path.exists(dst) and os.path.getsize(dst) > 1000:
        try:
            with zipfile.ZipFile(dst) as z:
                if z.namelist():
                    return name, os.path.getsize(dst), "SKIP"
        except Exception:
            os.remove(dst)
    part = dst + ".part"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    t0 = time.time()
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
        return name, 0, "NOT_ZIP"
    os.replace(part, dst)
    return name, os.path.getsize(dst), f"OK ({time.time()-t0:.1f}s)"


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "full"

    # Discover available monthly files in 2026 (rolling ~7 month window) and 2025 annual CIGs
    targets = [
        ("stazioni-appaltanti_csv.zip", f"{BASE}/stazioni-appaltanti/filesystem/stazioni-appaltanti_csv.zip"),
        ("varianti_csv.zip", f"{BASE}/varianti/filesystem/varianti_csv.zip"),
    ]
    if mode == "sample":
        targets += [
            ("20261201-aggiudicazioni_csv.zip", f"{BASE}/aggiudicazioni/filesystem/20261201-aggiudicazioni_csv.zip"),
            ("20261201-aggiudicatari_csv.zip", f"{BASE}/aggiudicatari/filesystem/20261201-aggiudicatari_csv.zip"),
            ("20261201-cig_csv.zip", f"{BASE}/cig/filesystem/20261201-cig_csv.zip"),
        ]
    else:
        # Full 2025-2026 national window: storico aggiudicazioni/aggiudicatari/varianti/fine-contratto/subappalti + all available 2026 monthly + 2025 CIGs
        targets += [
            ("aggiudicazioni_csv.zip", f"{BASE}/aggiudicazioni/filesystem/aggiudicazioni_csv.zip"),
            ("aggiudicatari_csv.zip", f"{BASE}/aggiudicatari/filesystem/aggiudicatari_csv.zip"),
            ("fine-contratto_csv.zip", f"{BASE}/fine-contratto/filesystem/fine-contratto_csv.zip"),
            ("subappalti_csv.zip", f"{BASE}/subappalti/filesystem/subappalti_csv.zip"),
        ]
        # Probe monthly files 202604..202612 for cig, aggiudicazioni, aggiudicatari, varianti
        for ds in ("cig", "aggiudicazioni", "aggiudicatari", "varianti"):
            for m in range(1, 13):
                fn = f"2026{m:02d}01-{ds}_csv.zip"
                u = f"{BASE}/{ds}/filesystem/{fn}"
                ok, sz = check_zip_exists(u)
                if ok:
                    targets.append((fn, u))
        # Probe 2025 monthly CIGs (cig-2025/filesystem/cig_csv_2025_MM.zip)
        for m in range(1, 13):
            fn = f"cig_csv_2025_{m:02d}.zip"
            u = f"{BASE}/cig-2025/filesystem/{fn}"
            ok, sz = check_zip_exists(u)
            if ok:
                targets.append((fn, u))

    print(f"Downloading {len(targets)} ANAC BDNCP archives ({mode} mode)...", flush=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(download_file, n, u): n for n, u in targets}
        for fut in as_completed(futs):
            name, sz, st = fut.result()
            print(f"  [{st:12s}] {name:38s} {sz/1e6:7.2f} MB", flush=True)


if __name__ == "__main__":
    main()
