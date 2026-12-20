import json
import os
from collections import defaultdict

DATA_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope"
TARGETS_PATH = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\targets.json"
OUT_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\level1_audit.json"

TARGET_NAMES = [
    "Messina", "Cassino", "Pomezia", "Leonessa",
    "Filettino", "Santa Marinella", "Jenne", "Terelle"
]

def eur(x):
    return f"€ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

def monthly_deltas(mensili_dict):
    """Convert cumulative monthly dict {'2025/01': v1, ...} into incremental monthly deltas."""
    if not mensili_dict:
        return []
    months = sorted(mensili_dict.keys())
    deltas = []
    prev = 0.0
    for m in months:
        val = float(mensili_dict[m] or 0.0)
        deltas.append((m, round(val - prev, 2)))
        prev = val
    return deltas

def concentration_stats(deltas):
    """Return max month, max share %, count of active months (>1% of total), total."""
    tot = sum(d for _, d in deltas)
    if tot <= 0:
        return {"tot": tot, "max_m": None, "max_val": 0.0, "max_pct": 0.0, "active_months": 0, "pattern": "zero/neg"}
    max_m, max_v = max(deltas, key=lambda x: x[1])
    max_pct = 100.0 * max_v / tot
    active = sum(1 for _, v in deltas if v > 0.01 * tot)
    if max_pct >= 65.0:
        pattern = f"PICCO UNA TANTUM ({max_m}: {max_pct:.0f}%)"
    elif active >= 8:
        pattern = f"STILLICIDIO CONTINUO ({active}/12 mesi attivi, max {max_m}: {max_pct:.0f}%)"
    else:
        pattern = f"CONCENTRATO ({active}/12 mesi attivi, max {max_m}: {max_pct:.0f}%)"
    return {"tot": tot, "max_m": max_m, "max_val": max_v, "max_pct": round(max_pct, 1), "active_months": active, "pattern": pattern}

with open(TARGETS_PATH, encoding="utf-8") as f:
    all_targets = json.load(f)

selected = []
for name in TARGET_NAMES:
    matches = [t for t in all_targets if t["nome"].lower() == name.lower()]
    if matches:
        selected.append(matches[0])
    else:
        print(f"WARNING: {name} not found in targets.json")

audit_results = []

for meta in selected:
    istat = meta["istat"]
    fp = os.path.join(DATA_DIR, f"{istat}.json")
    with open(fp, encoding="utf-8") as f:
        d = json.load(f)

    print("=" * 90)
    print(f"COMUNE: {meta['nome'].upper()} ({meta['provincia']}, ISTAT {istat}) | Pop: {meta['popolazione']:,}")
    print("=" * 90)

    muni_res = {"meta": meta, "anni": {}}

    for yr in ["2025", "2026"]:
        yd = d.get("per_anno", {}).get(yr)
        if not yd:
            continue
        voci = yd.get("voci", [])
        entrate_voci = (yd.get("entrate") or {}).get("voci", [])
        pop = yd.get("popolazione") or meta["popolazione"]

        u_by_tit = defaultdict(float)
        e_by_tit = defaultdict(float)
        for v in voci:
            ct = (v.get("codice_titolo") or v.get("codice_gestionale") or "")[:2]
            u_by_tit[ct] += float(v.get("importo_cumulato") or 0)
        for v in entrate_voci:
            ct = (v.get("codice_titolo") or v.get("codice_gestionale") or "")[:2]
            e_by_tit[ct] += float(v.get("importo_cumulato") or 0)

        u1 = u_by_tit["U1"]
        e_corr = e_by_tit["E1"] + e_by_tit["E2"] + e_by_tit["E3"]
        e2_trasf = e_by_tit["E2"]
        e4_cap = e_by_tit["E4"]
        u2_cap = u_by_tit["U2"]
        e7_ant = e_by_tit["E7"]
        u5_ant = u_by_tit["U5"]
        e9_pg = e_by_tit["E9"]
        u7_pg = u_by_tit["U7"]

        print(f"\n--- ANNO {yr} (ultimo mese: {yd.get('ultimo_mese')}, pop={int(pop):,}) ---")
        print(f"  Entrate correnti: {eur(e_corr)} (Tributi E1={eur(e_by_tit['E1'])}, Trasferimenti E2={eur(e2_trasf)}, Extratrib E3={eur(e_by_tit['E3'])})")
        print(f"  Spese correnti U1: {eur(u1)} | C/Capitale: E4={eur(e4_cap)}, U2={eur(u2_cap)}")
        print(f"  Anticipazioni tesoreria: E7={eur(e7_ant)}, U5={eur(u5_ant)} (netto non restituito={eur(e7_ant - u5_ant)})")
        print(f"  Partite di giro: E9={eur(e9_pg)}, U7={eur(u7_pg)} (diff={eur(e9_pg - u7_pg)})")

        # Check specific key indicators: Imposta di soggiorno, Personale U101, Rifiuti, Utenze, Trasferimenti da Stato/Regione
        soggiorno = sum(float(v.get("importo_cumulato") or 0) for v in entrate_voci if "soggiorno" in (v.get("desc_gestionale") or "").lower())
        personale = sum(float(v.get("importo_cumulato") or 0) for v in voci if (v.get("codice_gestionale") or "").startswith("U101"))
        rifiuti = sum(float(v.get("importo_cumulato") or 0) for v in voci if "rifiut" in (v.get("desc_gestionale") or "").lower() and (v.get("codice_titolo") or "").startswith("U1"))
        utenze = sum(float(v.get("importo_cumulato") or 0) for v in voci if (v.get("codice_gestionale") or "").startswith("U1030205"))
        manutenzioni = sum(float(v.get("importo_cumulato") or 0) for v in voci if (v.get("codice_gestionale") or "").startswith("U1030209"))
        print(f"  Contesto -> Personale U101: {eur(personale)} ({100*personale/max(u1,1):.1f}% U1) | Rifiuti: {eur(rifiuti)} | Utenze: {eur(utenze)} | Manut.: {eur(manutenzioni)} | Imposta sogg.: {eur(soggiorno)}")

        # Inspect targeted sensitive codes + top 5 U1 codes
        sensitive_keywords = [
            "risarciment", "contenzios", "spese legali", "patrocinio legale",
            "consulen", "incarichi libero", "organi istituzionali",
            "manifestazioni", "rappresentanza", "relazioni pubbliche",
            "altri servizi diversi n.a.c.", "somme non dovute"
        ]
        flagged_lines = []
        for v in voci:
            if not (v.get("codice_titolo") or "").startswith("U1"):
                continue
            desc = v.get("desc_gestionale") or ""
            cg = v.get("codice_gestionale") or ""
            imp = float(v.get("importo_cumulato") or 0)
            if imp < 5000:
                continue
            if any(k in desc.lower() for k in sensitive_keywords):
                deltas = monthly_deltas(v.get("mensili"))
                st = concentration_stats(deltas)
                flagged_lines.append({
                    "cg": cg, "desc": desc, "imp": imp,
                    "pc": round(imp / pop, 2), "pct_u1": round(100 * imp / max(u1, 1), 2),
                    "stats": st, "deltas": deltas
                })

        flagged_lines.sort(key=lambda x: -x["imp"])
        print("  Voci sensibili (>= € 5k) e pattern mensile:")
        for fl in flagged_lines[:8]:
            print(f"    * [{fl['cg']}] {fl['desc'][:58]}")
            print(f"      {eur(fl['imp'])} ({eur(fl['pc'])}/ab., {fl['pct_u1']:.1f}% U1) -> {fl['stats']['pattern']}")
            # Show top 3 months
            top_m = sorted(fl["deltas"], key=lambda x: -x[1])[:3]
            top_m_str = ", ".join(f"{m}: {eur(val)}" for m, val in top_m if val > 0)
            print(f"      Mesi top: {top_m_str}")

        # Also check top 5 revenue transfers in E2/E4 to explain funding
        e2_lines = [v for v in entrate_voci if (v.get("codice_titolo") or "").startswith(("E2", "E4"))]
        e2_lines.sort(key=lambda v: -float(v.get("importo_cumulato") or 0))
        if yr == "2025":
            print("  Top 4 Trasferimenti in entrata (E2/E4, per verificare fondi vincolati/PNRR/sisma):")
            for ev in e2_lines[:4]:
                print(f"    + [{ev.get('codice_gestionale')}] {(ev.get('desc_gestionale') or '')[:65]}: {eur(float(ev.get('importo_cumulato') or 0))}")

        muni_res["anni"][yr] = {
            "u1": u1, "e_corr": e_corr, "e2_trasf": e2_trasf, "e4_cap": e4_cap, "u2_cap": u2_cap,
            "e7_ant": e7_ant, "u5_ant": u5_ant, "e9_pg": e9_pg, "u7_pg": u7_pg,
            "personale": personale, "rifiuti": rifiuti, "utenze": utenze, "manutenzioni": manutenzioni,
            "soggiorno": soggiorno, "flagged_lines": flagged_lines[:10]
        }

    audit_results.append(muni_res)

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(audit_results, f, ensure_ascii=False, indent=2)
print(f"\nSaved Level 1 audit to {OUT_JSON}")
