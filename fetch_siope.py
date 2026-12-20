import json
import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

OUT_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope"
os.makedirs(OUT_DIR, exist_ok=True)

# Fetch official list of Italian municipalities from matteocontrini/comuni-json (ISTAT codes)
COMUNI_URL = "https://raw.githubusercontent.com/matteocontrini/comuni-json/master/comuni.json"
print("Downloading ISTAT municipalities list...")
req = urllib.request.Request(COMUNI_URL, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=20) as r:
    comuni = json.loads(r.read().decode("utf-8"))

print(f"Total Italian municipalities in ISTAT list: {len(comuni)}")

# Select all provincial capitals (capoluoghi) + all municipalities in Provincia di Roma (codice provincia 058)
targets = []
seen = set()
for c in comuni:
    code = c["codice"]
    # provincial capitals have capoluogo == True or we can pick all Lazio (regione 12) + big cities (>50k pop)
    is_lazio = c.get("regione", {}).get("codice") == "12"
    is_big = (c.get("popolazione") or 0) >= 60000
    if (is_lazio or is_big) and code not in seen:
        seen.add(code)
        targets.append({
            "istat": code,
            "nome": c["nome"],
            "provincia": c.get("sigla", ""),
            "regione": c.get("regione", {}).get("nome", ""),
            "popolazione": c.get("popolazione", 0),
        })

print(f"Selected {len(targets)} municipalities (all Lazio + all Italian cities >= 60k pop)")

with open(r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\targets.json", "w", encoding="utf-8") as f:
    json.dump(targets, f, ensure_ascii=False, indent=2)

def fetch_one(item):
    code = item["istat"]
    out_path = os.path.join(OUT_DIR, f"{code}.json")
    if os.path.exists(out_path):
        return code, "cached"
    url = f"https://cruscotto-italia.dati.gov.it/data/siope/{code}.json"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as r:
            raw = r.read()
        with open(out_path, "wb") as f:
            f.write(raw)
        return code, "ok"
    except Exception as e:
        return code, f"err:{e}"

ok = cached = err = 0
with ThreadPoolExecutor(max_workers=12) as ex:
    futs = [ex.submit(fetch_one, t) for t in targets]
    for i, fut in enumerate(as_completed(futs), 1):
        code, status = fut.result()
        if status == "ok":
            ok += 1
        elif status == "cached":
            cached += 1
        else:
            err += 1
        if i % 50 == 0 or i == len(targets):
            print(f"Progress {i}/{len(targets)}: ok={ok}, cached={cached}, err={err}", flush=True)
