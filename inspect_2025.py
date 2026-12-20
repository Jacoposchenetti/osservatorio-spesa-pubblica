import json

with open(r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\anomalies.json", encoding="utf-8") as f:
    data = json.load(f)

anom = data["anomalies"]

def eur(c):
    return f"€ {c/100:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

for yr in [2025, 2026]:
    print(f"\n================ ANNO {yr} ================")
    for k in sorted(anom.keys()):
        items = [x for x in anom[k] if x["anno"] == yr]
        print(f"  {k}: {len(items)} casi")

print("\n=== DETTAGLIO ANNO CHIUSO 2025 ===")
print("\n-- L1 (2025): Top 10 Anticipazioni tesoreria non restituite (art. 222 TUEL) --")
l1_25 = sorted([x for x in anom["L1_ANTICIPAZIONI_NON_RESTITUITE"] if x["anno"] == 2025], key=lambda x: -x["non_restituite_cents"])
for x in l1_25[:10]:
    print(f"  {x['ente']} ({x['provincia']}): incassate={eur(x['e_anticip'])}, chiuse={eur(x['u_anticip'])}, NON restituite={eur(x['non_restituite_cents'])}")

print("\n-- L2 (2025): Top 10 Partite di giro squilibrate (E9 vs U7, D.Lgs. 118/2011) --")
l2_25 = sorted([x for x in anom["L2_PARTITE_GIRO_SQUILIBRATE"] if x["anno"] == 2025], key=lambda x: -abs(x["pg_diff_cents"]))
for x in l2_25[:10]:
    print(f"  {x['ente']} ({x['provincia']}): E9={eur(x['e_partite_giro'])}, U7={eur(x['u_partite_giro'])}, diff={eur(x['pg_diff_cents'])} ({x['pg_pct']}%)")

print("\n-- L3 (2025): Top 10 Squilibrio di cassa parte corrente (E1+E2+E3 < U1+U4) --")
l3_25 = sorted([x for x in anom["L3_SQUILIBRIO_PARTE_CORRENTE"] if x["anno"] == 2025], key=lambda x: -x["deficit_corrente_cents"])
for x in l3_25[:10]:
    print(f"  {x['ente']} ({x['provincia']}): E_corr={eur(x['e_correnti'])}, U_corr+rimb={eur(x['u_correnti']+x['u_rimb_prestiti'])}, deficit={eur(x['deficit_corrente_cents'])}")

print("\n-- L4 (2025): Interessi passivi > 10% entrate correnti (art. 204 TUEL) --")
for x in [x for x in anom["L4_LIMITE_INTERESSI_ART204"] if x["anno"] == 2025]:
    print(f"  {x['ente']} ({x['provincia']}): interessi={eur(x['interessi_passivi'])} / E_corr={eur(x['e_correnti'])} ({x['pct_interessi']}%)")
