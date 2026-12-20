import json
import re

IN_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\italy_level2a_full.json"
OUT_LEAN = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\lean\BilanciComuni\CertificatesLevel2A.lean"

with open(IN_JSON, encoding="utf-8") as f:
    data = json.load(f)

def slug(name, code):
    s = re.sub(r"[^a-zA-Z0-9]+", "_", name.lower()).strip("_")
    c = re.sub(r"[^a-zA-Z0-9]+", "", str(code))
    return f"{s}_{c}"

anoms = [r for r in data.get("anac_anom_top30", []) if int(round(r["anac_anom_imp"] * 100)) > int(round(r["siope_tot_u"] * 100))][:25]

lines = [
    "import BilanciComuni.Rules",
    "",
    "/-!",
    "# Certificati formali Livello 2A: ANAC BDNCP vs SIOPE (Italia 2025-2026)",
    f"Top {len(anoms)} comuni (su {data.get('anac_anom_count')} nazionali) in cui le aggiudicazioni anomale ANAC",
    "superano l'intera spesa annua di cassa SIOPE del Comune (in centesimi di euro, `Int`).",
    "Zero `sorry`: verificati dal kernel di Lean 4.24.0.",
    "-/",
    "",
    "namespace BilanciComuni.Level2A",
    "",
]

for r in anoms:
    s = slug(r["ente"], r["cod_ente"])
    anac_c = int(round(r["anac_anom_imp"] * 100))
    siope_c = int(round(r["siope_tot_u"] * 100))
    ta = r.get("top_anom") or {}
    cig = ta.get("cig", "?")
    obj = (ta.get("oggetto") or "")[:60].replace("-/", "").replace("/-", "")
    lines.append(f"/-- {r['ente']} ({r['provincia']}, {r['regione']}): ANAC={r['anac_anom_imp']:,.2f} EUR vs SIOPE={r['siope_tot_u']:,.2f} EUR ({r['ratio_vs_siope']}x) | CIG {cig}: {obj} -/")
    lines.append(f"theorem anac_anom_{s} : ¬ aggiudicazioneAnacEntroBilancio {anac_c} {siope_c} := by")
    lines.append(f"  exact violazione_anac_oltre_bilancio (by decide)\n")

lines.append("end BilanciComuni.Level2A\n")

with open(OUT_LEAN, "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print(f"Generated {OUT_LEAN} with {len(anoms)} Lean 4 ANAC-vs-SIOPE theorems.")
