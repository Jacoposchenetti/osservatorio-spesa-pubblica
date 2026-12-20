"""
Arricchisce app/anac_radar.js e app/public_finance.js con la tassonomia granulare a 2 livelli
(g = macro-gruppo, st = sotto-tipologia, t = etichetta pulita) usando IndicePA + ANAC Stazioni Appaltanti.
Esecuzione rapida (~2 secondi, senza rilanciare la scansione dei 5,47M CIG).
"""
import json
import os
from collections import Counter

from entity_taxonomy import TAXONOMY, classify_granular, load_reference_maps

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
APP_DIR = os.path.join(BASE_DIR, "app")

# Load Comuni CFs
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as f:
    raw_d = f.read()
app_data = json.loads(raw_d[raw_d.index("{") : raw_d.rindex("}") + 1])
comune_cfs = set()
for m in app_data["comuni"]:
    cf = (m.get("cf") or "").strip().upper()
    if cf:
        comune_cfs.add(cf)
        if cf.isdigit():
            comune_cfs.add(cf.zfill(11))

ipa_map, sa_map = load_reference_maps(BASE_DIR)
print(f"Loaded reference maps: IndicePA={len(ipa_map):,}, ANAC SA={len(sa_map):,}, Comuni CFs={len(comune_cfs):,}")

# 1. Enrich app/anac_radar.js
anac_path = os.path.join(APP_DIR, "anac_radar.js")
raw_a = open(anac_path, encoding="utf-8").read()
anac = json.loads(raw_a[raw_a.index("{") : raw_a.rindex("}") + 1])

ent_sub_counts = Counter()
for e in anac["entities"]:
    g, st, lbl = classify_granular(e["cf"], e["n"], e.get("t", ""), comune_cfs, ipa_map, sa_map)
    e["g"] = g
    e["st"] = st
    e["t"] = lbl
    ent_sub_counts[(g, st)] += 1

for s in anac["splits"]:
    g, st, lbl = classify_granular(s["cfSa"], s["sa"], s.get("t", ""), comune_cfs, ipa_map, sa_map)
    s["g"] = g
    s["st"] = st
    s["t"] = lbl

for c in anac["cases"]:
    g, st, lbl = classify_granular(c["cfSa"], c["sa"], c.get("t", ""), comune_cfs, ipa_map, sa_map)
    c["g"] = g
    c["st"] = st
    c["t"] = lbl

anac["taxonomy"] = TAXONOMY

with open(anac_path, "w", encoding="utf-8") as f:
    f.write("window.ANAC_RADAR = ")
    json.dump(anac, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

# 2. Enrich app/public_finance.js
pf_path = os.path.join(APP_DIR, "public_finance.js")
raw_pf = open(pf_path, encoding="utf-8").read()
pf = json.loads(raw_pf[raw_pf.index("{") : raw_pf.rindex("}") + 1])

macro_sub_counts = Counter()
for x in pf["macro"]:
    g, st, lbl = classify_granular(x["cf"], x["n"], x.get("t", ""), comune_cfs, ipa_map, sa_map)
    x["g"] = g
    x["st"] = st
    x["t"] = lbl
    macro_sub_counts[(g, st)] += 1

with open(pf_path, "w", encoding="utf-8") as f:
    f.write("window.PUBLIC_FINANCE = ")
    json.dump(pf, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

print(f"\nUpdated {anac_path} ({os.path.getsize(anac_path)/1e6:.2f} MB) and {pf_path} ({os.path.getsize(pf_path)/1e6:.2f} MB)")
print("\n=== DISTRIBUTION IN ANAC TOP 1,500 ENTITIES ===")
for (g, st), cnt in ent_sub_counts.most_common():
    print(f"  {g:12s} / {st:22s}: {cnt:4d}")
print("\n=== DISTRIBUTION IN PUBLIC FINANCE MACRO (725 ENTITIES) ===")
for (g, st), cnt in macro_sub_counts.most_common():
    print(f"  {g:12s} / {st:22s}: {cnt:4d}")
