import json
import re

IN_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\italy_audit_2025.json"
OUT_LEAN = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\lean\BilanciComuni\CertificatesItaly2025.lean"

with open(IN_JSON, encoding="utf-8") as f:
    data = json.load(f)

anom = data["anomalies_2025"]
tech26 = data.get("anomalies_2026_tech", {})

def slug(name, code, year):
    s = re.sub(r"[^a-zA-Z0-9]+", "_", name.lower()).strip("_")
    c = re.sub(r"[^a-zA-Z0-9]+", "", str(code))
    return f"{s}_{c}_{year}"

def emit_struct(var_name, r):
    ente_clean = r["ente"].replace('"', "'")
    prov_clean = r["provincia"].replace('"', "'")
    return f"""def {var_name} : BilancioSiope := {{
  istat            := "{r['istat']}"
  ente             := "{ente_clean}"
  provincia        := "{prov_clean}"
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
    f"# Certificati formali nazionali Italia 2025 (universo: {data['n_comuni_2025']} comuni)",
    "Generati automaticamente dagli archivi bulk ufficiali SIOPE di Banca d'Italia / MEF-RGS.",
    "Zero `sorry`: ogni teorema è verificato dal kernel di Lean 4.24.0 in aritmetica esatta (centesimi di euro).",
    "-/",
    "",
    "namespace BilanciComuni.Italy2025",
    "",
]

defined = set()
def ensure_def(r):
    v = "b_" + slug(r["ente"], r["cod_ente"], r["anno"])
    if v not in defined:
        defined.add(v)
        lines.append(emit_struct(v, r))
        lines.append("")
    return v

thm_count = 0

# 1. TOP 50 L1 (Art. 222 TUEL: Anticipazioni tesoreria non restituite 2025)
l1_all = anom.get("L1_ANTICIPAZIONI_NON_RESTITUITE", [])
l1_list = l1_all[:50]
lines.append(f"-- 1. ART. 222 TUEL: TOP {len(l1_list)} ANTICIPAZIONI NON RESTITUITE (su {len(l1_all)} nazionali, 2025)\n")
for r in l1_list:
    v = ensure_def(r)
    diff = r["non_restituite_cents"]
    lines.append(f"/-- {r['ente']} ({r['provincia']}, {r['regione']}): non restituite = {diff/100:.2f} EUR -/")
    lines.append(f"theorem l1_art222_{v} : ¬ anticipazioniRestituite {v} ∧ {v}.eAnticip - {v}.uAnticip = {diff} := by")
    lines.append(f"  exact ⟨violazione_anticipazioni (by decide), by decide⟩\n")
    thm_count += 1

# 2. ALL L4 (Art. 204 TUEL: Interessi passivi > 10% entrate correnti 2025, up to 100)
l4_all = anom.get("L4_LIMITE_INTERESSI_ART204", [])
l4_list = l4_all[:100]
lines.append(f"-- 2. ART. 204 TUEL (PROXY CASSA): INTERESSI PASSIVI > 10% ENTRATE CORRENTI ({len(l4_list)} su {len(l4_all)} nazionali, 2025)\n")
for r in l4_list:
    v = ensure_def(r)
    lines.append(f"/-- {r['ente']} ({r['provincia']}, {r['regione']}): interessi = {r['pct_interessi']}% E_corr -/")
    lines.append(f"theorem l4_art204_{v} : ¬ limiteInteressiArt204 {v} := by")
    lines.append(f"  exact violazione_art204 (by decide)\n")
    thm_count += 1

# 3. TOP 20 L2 (D.Lgs. 118/2011: Partite di giro squilibrate > 5%, 2025)
l2_list = anom.get("L2_TOP50", [])[:20]
lines.append(f"-- 3. D.LGS. 118/2011: TOP {len(l2_list)} PARTITE DI GIRO SQUILIBRATE > 5% (2025)\n")
for r in l2_list:
    v = ensure_def(r)
    lines.append(f"/-- {r['ente']} ({r['provincia']}): scarto E9/U7 = {r['pg_diff_cents']/100:.2f} EUR ({r['pg_pct']}%) -/")
    lines.append(f"theorem l2_pg_{v} : ¬ partiteGiroEntro5Pct {v} := by")
    lines.append(f"  unfold partiteGiroEntro5Pct; decide\n")
    thm_count += 1

# 4. TOP 40 ALL3_CORE_ZERO (Opacita' estrema: Rifiuti=0, Utenze=0, Manutenzioni=0)
a3_all = anom.get("ALL3_CORE_ZERO", [])
a3_list = a3_all[:40]
lines.append(f"-- 4. D.LGS. 118/2011 OPACITA' ESTREMA: RIFIUTI=0, UTENZE=0, MANUTENZIONI=0 ({len(a3_list)} su {len(a3_all)} nazionali, 2025)\n")
for r in a3_list:
    s = slug(r["ente"], r["cod_ente"], 2025)
    lines.append(f"/-- {r['ente']} ({r['provincia']}, {r['regione']}): U103 n.a.c. = {r['nac_pct']}% U1, Rifiuti=Utenze=Manut.=0 -/")
    lines.append(f"theorem o1_buco_totale_{s} : ¬ classificazioneSiopeTrasparente {r['u_correnti']} {r['nac_u103']} 0 0 0 := by")
    lines.append(f"  exact violazione_buco_voci_essenziali\n")
    thm_count += 1

# 5. TOP 25 O2 (Opacita' pura >= 20% U103 n.a.c. con voci core presenti)
o2_list = anom.get("O2_TOP50", [])[:25]
lines.append(f"-- 5. D.LGS. 118/2011 OPACITA' PURA: U103 n.a.c. >= 20% U1 CON VOCI CORE PRESENTI (TOP {len(o2_list)}, 2025)\n")
for r in o2_list:
    s = slug(r["ente"], r["cod_ente"], 2025)
    lines.append(f"/-- {r['ente']} ({r['provincia']}, {r['regione']}): U103 n.a.c. = {r['nac_pct']}% U1 -/")
    lines.append(f"theorem o2_opacita_pura_{s} : ¬ classificazioneSiopeTrasparente {r['u_correnti']} {r['nac_u103']} {r['rifiuti']} {r['utenze']} {r['manutenzioni']} := by")
    lines.append(f"  exact violazione_trasparenza_nac (by decide)\n")
    thm_count += 1

# 6. TOP 15 negative monthly flows (2025)
neg_list = anom.get("NEG_FLOWS_TOP20", [])[:15]
lines.append(f"-- 6. ANOMALIE TEMPORALI SIOPE: TOP {len(neg_list)} FLUSSI MENSILI NEGATIVI / STORNI (2025)\n")
for i, r in enumerate(neg_list, 1):
    s = slug(r["ente"], r["cod_ente"], 2025) + f"_{i}"
    lines.append(f"/-- {r['ente']} ({r['provincia']}) 2025/{r['mese']} [{r['side']} {r['cod']}]: flusso mensile = {r['cents']/100:.2f} EUR -/")
    lines.append(f"theorem t1_storno_neg_{s} : ¬ serieCumulataMonotona 0 ({r['cents']}) := by")
    lines.append(f"  exact violazione_monotonicita (by decide)\n")
    thm_count += 1

# 7. Positive sanity check: quadratura saldo cassa on every defined municipality
lines.append(f"-- 7. CONTROLLO POSITIVO: QUADRATURA SALDO DI CASSA (E - U = SALDO) SU TUTTI I {len(defined)} COMUNI CERTIFICATI\n")
for v in sorted(defined):
    lines.append(f"theorem q_saldo_ok_{v} : quadraturaSaldoCassa {v} := by unfold quadraturaSaldoCassa; decide")
    thm_count += 1

lines.append("\nend BilanciComuni.Italy2025\n")

with open(OUT_LEAN, "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print(f"Generated {OUT_LEAN} with {len(defined)} municipality structs and {thm_count} Lean 4 theorems.")
