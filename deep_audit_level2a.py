import json
import os
import urllib.request
import urllib.parse

DATA_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope"
OUT_PATH = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\level2a_external.json"

TARGETS = [
    ("083048", "Messina"),
    ("060019", "Cassino"),
    ("058079", "Pomezia"),
    ("057033", "Leonessa"),
    ("060034", "Filettino"),
    ("058097", "Santa Marinella"),
    ("058048", "Jenne"),
    ("060077", "Terelle"),
]

def fetch_json(url, timeout=15):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception as e:
        return {"_error": str(e)}

def eur(x):
    return f"€ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

results = {}

for istat, nome in TARGETS:
    print(f"\n=== {nome.upper()} ({istat}) ===")
    dash = fetch_json(f"https://cruscotto-italia.dati.gov.it/data/dashboard/{istat}.json")
    anag = dash.get("anagrafica", {}) if isinstance(dash, dict) else {}
    cf = anag.get("codice_fiscale", "")
    ipa = anag.get("codice_ipa", "")
    print(f"  CF: {cf} | IPA: {ipa}")

    pnrr = fetch_json(f"https://cruscotto-italia.dati.gov.it/data/pnrr/{istat}.json")
    pnrr_summary = {}
    if isinstance(pnrr, dict) and "_error" not in pnrr:
        # Inspect keys/totals
        progetti = pnrr.get("progetti") or pnrr.get("interventi") or []
        tot_fin = pnrr.get("totale_finanziamento") or pnrr.get("finanziamento_totale") or sum(float(p.get("finanziamento_pnrr") or p.get("importo") or 0) for p in progetti if isinstance(p, dict))
        pnrr_summary = {"keys": list(pnrr.keys())[:10], "n_progetti": len(progetti) if isinstance(progetti, list) else pnrr.get("n_progetti"), "tot_fin": tot_fin}
        print(f"  PNRR: {pnrr_summary}")
    else:
        print(f"  PNRR err: {pnrr}")

    # Check Jenne / Filettino / Terelle top E3 revenues in SIOPE too!
    with open(os.path.join(DATA_DIR, f"{istat}.json"), encoding="utf-8") as f:
        sdata = json.load(f)
    e25 = (sdata.get("per_anno", {}).get("2025", {}).get("entrate") or {}).get("voci", [])
    top_e3 = sorted([v for v in e25 if (v.get("codice_titolo") or "").startswith("E3")], key=lambda v: -float(v.get("importo_cumulato") or 0))[:3]
    if nome in ("Jenne", "Filettino", "Terelle", "Santa Marinella", "Leonessa"):
        print("  Top 3 Entrate Extratributarie (E3) 2025:")
        for v in top_e3:
            print(f"    + [{v.get('codice_gestionale')}] {v.get('desc_gestionale')}: {eur(float(v.get('importo_cumulato') or 0))}")

    # Query ANAC BDNCP public API (if reachable) by CF stazione appaltante
    anac_info = None
    if cf:
        # ANAC OCDS / BDNCP public search endpoint
        anac_url = f"https://dati.anticorruzione.it/opendata/ocds/api/v1/releases?buyer.id={urllib.parse.quote(cf)}&limit=5"
        anac_resp = fetch_json(anac_url, timeout=10)
        if "_error" not in anac_resp:
            anac_info = {"ok": True, "sample_keys": list(anac_resp.keys())[:5]}
            print(f"  ANAC OCDS API: OK ({anac_info})")
        else:
            anac_info = {"ok": False, "error": anac_resp["_error"]}
            print(f"  ANAC OCDS API: {anac_resp['_error']}")

    results[istat] = {
        "nome": nome, "cf": cf, "ipa": ipa,
        "pnrr": pnrr_summary,
        "top_e3_2025": [(v.get("codice_gestionale"), v.get("desc_gestionale"), v.get("importo_cumulato")) for v in top_e3],
        "anac": anac_info
    }

with open(OUT_PATH, "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)
print(f"\nSaved Level 2A results to {OUT_PATH}")
