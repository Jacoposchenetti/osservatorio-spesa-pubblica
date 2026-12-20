import glob
import json
import os
import statistics
from collections import defaultdict

DATA_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope"
TARGETS_PATH = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\targets.json"

with open(TARGETS_PATH, encoding="utf-8") as f:
    targets_map = {t["istat"]: t for t in json.load(f)}

def fascia(pop):
    if pop < 5000:
        return "<5k"
    elif pop < 20000:
        return "5k-20k"
    elif pop < 60000:
        return "20k-60k"
    else:
        return ">=60k"

def eur(x):
    return f"€ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

# Load 2025 closed-year data
rows = []
code_descs = {}
for fp in sorted(glob.glob(os.path.join(DATA_DIR, "*.json"))):
    istat = os.path.splitext(os.path.basename(fp))[0]
    meta = targets_map.get(istat, {"nome": istat, "provincia": "?", "regione": "?"})
    with open(fp, encoding="utf-8") as f:
        d = json.load(f)
    yd = d.get("per_anno", {}).get("2025")
    if not yd or yd.get("parziale"):
        continue
    pop = yd.get("popolazione") or meta.get("popolazione") or 0
    if pop <= 0:
        continue
    ente = yd.get("ente_siope") or meta["nome"]
    voci = yd.get("voci", [])
    u1_tot = sum(float(v.get("importo_cumulato") or 0) for v in voci if (v.get("codice_titolo") or "").startswith("U1"))
    if u1_tot <= 0:
        continue
    by_code = {}
    for v in voci:
        cg = v.get("codice_gestionale") or ""
        desc = v.get("desc_gestionale") or ""
        imp = float(v.get("importo_cumulato") or 0)
        by_code[cg] = by_code.get(cg, 0.0) + imp
        if cg and desc:
            code_descs[cg] = desc
    rows.append({
        "istat": istat, "ente": ente, "provincia": meta["provincia"],
        "pop": int(pop), "fascia": fascia(pop), "u1_tot": u1_tot, "by_code": by_code
    })

print(f"Loaded {len(rows)} municipalities for closed year 2025, {len(code_descs)} distinct spending codes.\n")

# Define thematic baskets using keyword matching on desc_gestionale (only U1 current expenses)
BASKETS = {
    "RIFIUTI": lambda cg, d: cg.startswith("U1") and ("rifiut" in d.lower() or "smaltimento" in d.lower()),
    "CONSULENZE_INCARICHI": lambda cg, d: cg.startswith("U1") and any(k in d.lower() for k in ["consulen", "incarichi libero professionali", "patrocinio legale", "collaborazioni coordinate"]),
    "EVENTI_RAPPRESENTANZA_PUBBL": lambda cg, d: cg.startswith("U1") and any(k in d.lower() for k in ["rappresentanza", "manifestazioni", "convegni", "pubblicit"]),
    "LITI_RISARCIMENTI_SANZIONI": lambda cg, d: cg.startswith("U1") and any(k in d.lower() for k in ["risarciment", "liti", "arbitrag", "contenzios", "sanzioni amministrative", "indennizzi", "spese legali"]),
    "SPESE_OPACHE_NAC": lambda cg, d: cg.startswith("U1") and ("n.a.c." in d.lower() or "non altrimenti" in d.lower()),
    "ORGANI_ISTITUZIONALI": lambda cg, d: cg.startswith("U1") and "organi istituzionali" in d.lower(),
}

for bname, fn in BASKETS.items():
    matched = [cg for cg, desc in code_descs.items() if fn(cg, desc)]
    print(f"=== BASKET: {bname} ({len(matched)} codici) ===")
    # Compute per-capita for each municipality
    vals_by_fascia = defaultdict(list)
    items = []
    for r in rows:
        tot = sum(r["by_code"].get(cg, 0.0) for cg in matched)
        pc = tot / r["pop"]
        pct = 100.0 * tot / r["u1_tot"]
        vals_by_fascia[r["fascia"]].append(pc)
        # find dominant code
        top_cg = max(matched, key=lambda c: r["by_code"].get(c, 0.0)) if matched else ""
        items.append({**r, "tot": tot, "pc": pc, "pct": pct, "top_desc": code_descs.get(top_cg, ""), "top_val": r["by_code"].get(top_cg, 0.0)})

    med_by_fascia = {f: statistics.median(vs) for f, vs in vals_by_fascia.items() if vs}
    print("  Mediane pro-capite per fascia:", {f: round(m, 2) for f, m in sorted(med_by_fascia.items())})

    # Top outliers among cities >= 10,000 pop (to avoid tiny-village noise) + overall top if extreme
    big = [x for x in items if x["pop"] >= 10000 and x["tot"] >= 50000]
    big.sort(key=lambda x: -x["pc"])
    print("  Top 6 (comuni >= 10.000 ab., per €/abitante):")
    for x in big[:6]:
        med = med_by_fascia.get(x["fascia"], 0.0)
        mult = f"{x['pc']/med:.1f}x" if med > 0.01 else "n/a"
        print(f"    - {x['ente']} ({x['provincia']}, {x['pop']:,} ab.): {eur(x['tot'])} = {eur(x['pc'])}/ab. ({mult} mediana fascia {x['fascia']}, {x['pct']:.1f}% U1) | top: {x['top_desc'][:55]}")

    small = [x for x in items if x["pop"] < 10000 and x["tot"] >= 50000]
    small.sort(key=lambda x: -x["pc"])
    if small:
        print("  Top 3 (piccoli comuni < 10.000 ab., con spesa >= € 50k):")
        for x in small[:3]:
            med = med_by_fascia.get(x["fascia"], 0.0)
            mult = f"{x['pc']/med:.1f}x" if med > 0.01 else "n/a"
            print(f"    - {x['ente']} ({x['provincia']}, {x['pop']:,} ab.): {eur(x['tot'])} = {eur(x['pc'])}/ab. ({mult} mediana fascia, {x['pct']:.1f}% U1) | top: {x['top_desc'][:55]}")
    print()

# Unsupervised scan: single U1 spending codes with highest % of U1 (excluding salaries/rifiuti/trasferimenti standard)
print("=== SCAN NON SUPERVISIONATO: SINGOLE VOCI U1 PIU' SPROPORZIONATE (% su spesa corrente, comuni >= 10k ab.) ===")
# Compute median % per code across >=10k cities
code_pcts = defaultdict(list)
for r in rows:
    if r["pop"] < 10000:
        continue
    for cg, val in r["by_code"].items():
        if cg.startswith("U1") and val > 0:
            code_pcts[cg].append(100.0 * val / r["u1_tot"])

code_med_pct = {cg: statistics.median(vs) for cg, vs in code_pcts.items() if len(vs) >= 20}

unusual = []
for r in rows:
    if r["pop"] < 10000:
        continue
    for cg, val in r["by_code"].items():
        if cg not in code_med_pct or val < 200000:
            continue
        pct = 100.0 * val / r["u1_tot"]
        med = code_med_pct[cg]
        if med > 0.05 and pct >= 5.0 and pct / med >= 5.0:
            unusual.append({
                "ente": r["ente"], "provincia": r["provincia"], "pop": r["pop"],
                "cg": cg, "desc": code_descs.get(cg, ""),
                "val": val, "pc": val / r["pop"], "pct": pct, "med_pct": med, "ratio": pct / med
            })

unusual.sort(key=lambda x: -x["ratio"])
for x in unusual[:15]:
    print(f"  - {x['ente']} ({x['provincia']}, {x['pop']:,} ab.): {eur(x['val'])} ({x['pct']:.1f}% U1 vs mediana {x['med_pct']:.2f}% -> {x['ratio']:.1f}x) | {x['desc']}")
