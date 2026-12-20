import json
import re

with open(r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\anomalies.json", encoding="utf-8") as f:
    data = json.load(f)

anom = data["anomalies"]

def slug(name, istat, year):
    s = re.sub(r"[^a-zA-Z0-9]+", "_", name.lower()).strip("_")
    return f"{s}_{istat}_{year}"

def emit_struct(var_name, r):
    return f"""def {var_name} : BilancioSiope := {{
  istat            := "{r['istat']}"
  ente             := "{r['ente'].replace('"', '')}"
  provincia        := "{r['provincia']}"
  anno             := {r['anno']}
  totEntrate       := {r['tot_entrate']}
  totUscite        := {r['tot_uscite']}
  saldoCassa       := {r['saldo_cassa']}
  eCorrenti        := {r['e_correnti']}
  uCorrenti        := {r['u_correnti']}
  uRimbPrestiti    := {r['u_rimb_prestiti']}
  interessiPassivi := {r['interessi_passivi']}
  eAnticip         := {r['e_anticip']}
  uAnticip         := {r['u_anticip']}
  ePartiteGiro     := {r['e_partite_giro']}
  uPartiteGiro     := {r['u_partite_giro']}
}}"""

lines = [
    "import BilanciComuni.Rules",
    "",
    "/-!",
    "# Certificati formali verificati dal kernel Lean 4 (dati ufficiali SIOPE 2025-2026)",
    "Generati automaticamente dai file JSON di AgID Cruscotto Italia / MEF RGS / Banca d'Italia.",
    "Zero `sorry`: ogni teorema è verificato dal kernel di Lean 4.",
    "-/",
    "",
    "namespace BilanciComuni.Certificates",
    "",
]

defined = set()
def ensure_def(r):
    v = "b_" + slug(r["ente"], r["istat"], r["anno"])
    if v not in defined:
        defined.add(v)
        lines.append(emit_struct(v, r))
        lines.append("")
    return v

# 1. ALL 21 cases of L1 (2025): Anticipazioni non restituite (art. 222 TUEL)
lines.append("-- ============================================================================")
lines.append("-- 1. ART. 222 TUEL: ANTICIPAZIONI DI TESORERIA NON RESTITUITE (ANNO CHIUSO 2025)")
lines.append("-- ============================================================================\n")
l1_25 = sorted([x for x in anom["L1_ANTICIPAZIONI_NON_RESTITUITE"] if x["anno"] == 2025], key=lambda x: -x["non_restituite_cents"])
for r in l1_25:
    v = ensure_def(r)
    diff = r["non_restituite_cents"]
    lines.append(f"/-- {r['ente']} ({r['provincia']}) 2025: anticipazioni non restituite = {diff/100:.2f} EUR -/")
    lines.append(f"theorem l1_art222_{v} : ¬ anticipazioniRestituite {v} ∧ {v}.eAnticip - {v}.uAnticip = {diff} := by")
    lines.append(f"  exact ⟨violazione_anticipazioni (by decide), by decide⟩\n")

# 2. L4 (2025): Limite interessi passivi art. 204 TUEL (>10% entrate correnti)
lines.append("-- ============================================================================")
lines.append("-- 2. ART. 204 TUEL: INTERESSI PASSIVI > 10% ENTRATE CORRENTI (ANNO CHIUSO 2025)")
lines.append("-- ============================================================================\n")
for r in [x for x in anom["L4_LIMITE_INTERESSI_ART204"] if x["anno"] == 2025]:
    v = ensure_def(r)
    lines.append(f"/-- {r['ente']} ({r['provincia']}) 2025: interessi passivi = {r['pct_interessi']}% delle entrate correnti -/")
    lines.append(f"theorem l4_art204_{v} : ¬ limiteInteressiArt204 {v} := by")
    lines.append(f"  exact violazione_art204 (by decide)\n")

# 3. TOP 10 L2 (2025): Partite di giro squilibrate > 5% (D.Lgs. 118/2011)
lines.append("-- ============================================================================")
lines.append("-- 3. D.LGS. 118/2011: PARTITE DI GIRO SQUILIBRATE > 5% (TOP 10 ANNO CHIUSO 2025)")
lines.append("-- ============================================================================\n")
l2_25 = sorted([x for x in anom["L2_PARTITE_GIRO_SQUILIBRATE"] if x["anno"] == 2025], key=lambda x: -abs(x["pg_diff_cents"]))[:10]
for r in l2_25:
    v = ensure_def(r)
    lines.append(f"/-- {r['ente']} ({r['provincia']}) 2025: scarto E9/U7 = {r['pg_diff_cents']/100:.2f} EUR ({r['pg_pct']}%) -/")
    lines.append(f"theorem l2_partite_giro_{v} : ¬ partiteGiroEntro5Pct {v} := by")
    lines.append(f"  unfold partiteGiroEntro5Pct; decide\n")

# 4. TOP 10 L3 (2025): Squilibrio di cassa parte corrente
lines.append("-- ============================================================================")
lines.append("-- 4. SQUILIBRIO DI CASSA PARTE CORRENTE: E1+E2+E3 < U1+U4 (TOP 10 ANNO CHIUSO 2025)")
lines.append("-- ============================================================================\n")
l3_25 = sorted([x for x in anom["L3_SQUILIBRIO_PARTE_CORRENTE"] if x["anno"] == 2025], key=lambda x: -x["deficit_corrente_cents"])[:10]
for r in l3_25:
    v = ensure_def(r)
    deficit = r["deficit_corrente_cents"]
    lines.append(f"/-- {r['ente']} ({r['provincia']}) 2025: deficit cassa corrente = {deficit/100:.2f} EUR -/")
    lines.append(f"theorem l3_corrente_{v} : ¬ equilibrioCassaCorrente {v} ∧ ({v}.uCorrenti + {v}.uRimbPrestiti) - {v}.eCorrenti = {deficit} := by")
    lines.append(f"  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩\n")

# 5. T1 (2026): Serie mensile cumulata non monotona (Sassari)
lines.append("-- ============================================================================")
lines.append("-- 5. ANOMALIA TEMPORALE SIOPE: SERIE CUMULATA NON MONOTONA (2026)")
lines.append("-- ============================================================================\n")
for r in anom.get("T1_NON_MONOTONA", []):
    w = r["worst"]
    s = slug(r["ente"], r["istat"], r["anno"])
    lines.append(f"/-- {r['ente']} ({r['provincia']}) {r['anno']} voce {w['cod']}: {w['m1']}={w['v1_cents']/100:.2f} EUR -> {w['m2']}={w['v2_cents']/100:.2f} EUR -/")
    lines.append(f"theorem t1_non_monotona_{s} : ¬ serieCumulataMonotona ({w['v1_cents']}) ({w['v2_cents']}) := by")
    lines.append(f"  exact violazione_monotonicita (by decide)\n")

# 6. Positive sanity check: quadratura saldo cassa holds on all defined records
lines.append("-- ============================================================================")
lines.append("-- 6. CONTROLLO POSITIVO: QUADRATURA ARITMETICA SALDO DI CASSA (E - U = SALDO)")
lines.append("-- ============================================================================\n")
for v in sorted(defined):
    lines.append(f"theorem q_saldo_ok_{v} : quadraturaSaldoCassa {v} := by unfold quadraturaSaldoCassa; decide")

lines.append("\nend BilanciComuni.Certificates\n")

out_path = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\lean\BilanciComuni\Certificates2025.lean"
with open(out_path, "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print(f"Generated {out_path} with {len(defined)} municipalities and {len(l1_25) + 1 + len(l2_25) + len(l3_25) + len(anom.get('T1_NON_MONOTONA', [])) + len(defined)} theorems.")
