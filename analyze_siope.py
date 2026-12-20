import glob
import json
import os
from collections import defaultdict

DATA_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope"
TARGETS_PATH = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\targets.json"
OUT_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\anomalies.json"

def cents(x):
    if x is None:
        return 0
    return int(round(float(x) * 100))

with open(TARGETS_PATH, encoding="utf-8") as f:
    targets_map = {t["istat"]: t for t in json.load(f)}

files = sorted(glob.glob(os.path.join(DATA_DIR, "*.json")))
print(f"Loaded {len(files)} municipality SIOPE files.")

anomalies = defaultdict(list)
municipality_records = []

for fp in files:
    istat = os.path.splitext(os.path.basename(fp))[0]
    meta = targets_map.get(istat, {"nome": istat, "provincia": "?", "regione": "?"})
    with open(fp, encoding="utf-8") as f:
        d = json.load(f)

    for year_str, yd in sorted(d.get("per_anno", {}).items()):
        year = int(year_str)
        if yd.get("parziale"):
            continue
        ente = yd.get("ente_siope") or meta["nome"]
        uscite_voci = yd.get("voci", [])
        entrate_obj = yd.get("entrate", {}) or {}
        entrate_voci = entrate_obj.get("voci", [])

        tot_u_decl = cents(yd.get("totale_anno"))
        tot_e_decl = cents(entrate_obj.get("totale_anno"))
        saldo_decl = cents(yd.get("saldo_cassa"))

        sum_u = sum(cents(v.get("importo_cumulato")) for v in uscite_voci)
        sum_e = sum(cents(v.get("importo_cumulato")) for v in entrate_voci)

        # Q1: Uscite sum vs totale_anno
        if abs(sum_u - tot_u_decl) > 1:
            anomalies["Q1_USCITE_SUM"].append({
                "istat": istat, "ente": ente, "provincia": meta["provincia"], "anno": year,
                "sum_cents": sum_u, "decl_cents": tot_u_decl, "diff_cents": sum_u - tot_u_decl,
            })

        # Q2: Entrate sum vs totale_anno
        if abs(sum_e - tot_e_decl) > 1:
            anomalies["Q2_ENTRATE_SUM"].append({
                "istat": istat, "ente": ente, "provincia": meta["provincia"], "anno": year,
                "sum_cents": sum_e, "decl_cents": tot_e_decl, "diff_cents": sum_e - tot_e_decl,
            })

        # Q3: Saldo cassa identity
        if abs((tot_e_decl - tot_u_decl) - saldo_decl) > 1:
            anomalies["Q3_SALDO_CASSA"].append({
                "istat": istat, "ente": ente, "provincia": meta["provincia"], "anno": year,
                "entrate_cents": tot_e_decl, "uscite_cents": tot_u_decl,
                "saldo_decl_cents": saldo_decl, "diff_cents": (tot_e_decl - tot_u_decl) - saldo_decl,
            })

        # T1 & T2 & Q4 on individual lines
        non_mono_count = 0
        worst_drop = None
        neg_lines = []
        q4_mismatches = 0
        for side, voci in [("U", uscite_voci), ("E", entrate_voci)]:
            for v in voci:
                imp = cents(v.get("importo_cumulato"))
                cod = v.get("codice_gestionale", "")
                desc = v.get("desc_gestionale", "")
                if imp < 0:
                    neg_lines.append({"side": side, "cod": cod, "desc": desc, "cents": imp})
                mens = v.get("mensili") or {}
                um = v.get("ultimo_mese")
                if um and um in mens:
                    if abs(cents(mens[um]) - imp) > 1:
                        q4_mismatches += 1
                months = sorted(mens.keys())
                for m1, m2 in zip(months, months[1:]):
                    v1, v2 = cents(mens[m1]), cents(mens[m2])
                    if v2 < v1:
                        non_mono_count += 1
                        drop = v2 - v1
                        if worst_drop is None or drop < worst_drop["drop_cents"]:
                            worst_drop = {
                                "side": side, "cod": cod, "desc": desc,
                                "m1": m1, "v1_cents": v1, "m2": m2, "v2_cents": v2, "drop_cents": drop
                            }

        if q4_mismatches > 0:
            anomalies["Q4_ULTIMO_MESE"].append({
                "istat": istat, "ente": ente, "provincia": meta["provincia"], "anno": year,
                "count": q4_mismatches
            })
        if neg_lines:
            anomalies["T2_IMPORTO_NEGATIVO"].append({
                "istat": istat, "ente": ente, "provincia": meta["provincia"], "anno": year,
                "count": len(neg_lines), "sample": neg_lines[0]
            })
        if non_mono_count > 0:
            anomalies["T1_NON_MONOTONA"].append({
                "istat": istat, "ente": ente, "provincia": meta["provincia"], "anno": year,
                "count": non_mono_count, "worst": worst_drop
            })

        # Aggregate by Titolo (prefix of codice_titolo or codice_gestionale)
        u_by_tit = defaultdict(int)
        e_by_tit = defaultdict(int)
        interessi_passivi = 0

        for v in uscite_voci:
            ct = (v.get("codice_titolo") or v.get("codice_gestionale") or "")[:2]
            cg = v.get("codice_gestionale") or ""
            imp = cents(v.get("importo_cumulato"))
            u_by_tit[ct] += imp
            if cg.startswith("U107"):
                interessi_passivi += imp

        for v in entrate_voci:
            ct = (v.get("codice_titolo") or v.get("codice_gestionale") or "")[:2]
            imp = cents(v.get("importo_cumulato"))
            e_by_tit[ct] += imp

        e_correnti = e_by_tit["E1"] + e_by_tit["E2"] + e_by_tit["E3"]
        u_correnti = u_by_tit["U1"]
        u_rimb_prestiti = u_by_tit["U4"]
        e_anticip = e_by_tit["E7"]
        u_anticip = u_by_tit["U5"]
        e_partite_giro = e_by_tit["E9"]
        u_partite_giro = u_by_tit["U7"]

        rec = {
            "istat": istat, "ente": ente, "provincia": meta["provincia"],
            "regione": meta["regione"], "anno": year,
            "tot_entrate": tot_e_decl, "tot_uscite": tot_u_decl, "saldo_cassa": saldo_decl,
            "sum_entrate": sum_e, "sum_uscite": sum_u,
            "e_correnti": e_correnti, "u_correnti": u_correnti, "u_rimb_prestiti": u_rimb_prestiti,
            "interessi_passivi": interessi_passivi,
            "e_anticip": e_anticip, "u_anticip": u_anticip,
            "e_partite_giro": e_partite_giro, "u_partite_giro": u_partite_giro,
        }
        municipality_records.append(rec)

        # L1: Anticipazioni di tesoreria non restituite (art. 222 TUEL)
        if e_anticip > u_anticip and (e_anticip - u_anticip) > 100000:  # > 1.000 euro
            anomalies["L1_ANTICIPAZIONI_NON_RESTITUITE"].append({
                **rec, "non_restituite_cents": e_anticip - u_anticip
            })

        # L2: Partite di giro squilibrate (E9 vs U7)
        pg_diff = abs(e_partite_giro - u_partite_giro)
        pg_base = max(e_partite_giro, u_partite_giro, 1)
        if pg_diff > 5000000 and (pg_diff * 100 > 5 * pg_base):  # > 50k euro and > 5%
            anomalies["L2_PARTITE_GIRO_SQUILIBRATE"].append({
                **rec, "pg_diff_cents": e_partite_giro - u_partite_giro,
                "pg_pct": round(100.0 * pg_diff / pg_base, 2)
            })

        # L3: Squilibrio di cassa parte corrente (E1+E2+E3 < U1+U4)
        if e_correnti < (u_correnti + u_rimb_prestiti):
            anomalies["L3_SQUILIBRIO_PARTE_CORRENTE"].append({
                **rec, "deficit_corrente_cents": (u_correnti + u_rimb_prestiti) - e_correnti
            })

        # L4: Limite interessi passivi art. 204 TUEL (> 10% entrate correnti)
        if e_correnti > 0 and interessi_passivi * 10 > e_correnti:
            anomalies["L4_LIMITE_INTERESSI_ART204"].append({
                **rec, "pct_interessi": round(100.0 * interessi_passivi / e_correnti, 2)
            })

        # L5: Disavanzo di cassa annuo
        if saldo_decl < 0:
            anomalies["L5_DISAVANZO_CASSA"].append(rec)

print(f"\nAnalyzed {len(municipality_records)} municipality-year records.\n")
print("=== SUMMARY OF ANOMALIES ===")
for k, items in sorted(anomalies.items()):
    print(f"  {k}: {len(items)} cases")

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump({"records_count": len(municipality_records), "anomalies": anomalies, "records": municipality_records}, f, ensure_ascii=False, indent=2)
print(f"\nSaved full results to {OUT_JSON}")
