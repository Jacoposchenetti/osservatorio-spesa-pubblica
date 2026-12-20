import json
import os
import time
from collections import defaultdict

ITALY_L1_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\italy_audit_2025.json"
ANAC_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\national_2a\anac-aggregato.json"
BDAP_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\national_2a\bdap-aggregato.json"
BULK_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope_bulk"
OUT_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\italy_level2a_full.json"

import csv, io, zipfile

def eur(x):
    return f"€ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

t0 = time.time()
print("Loading national datasets (ANAC, BDAP-MOP, SIOPE 2025)...", flush=True)

with open(ANAC_JSON, encoding="utf-8") as f:
    anac_raw = json.load(f)["data"]

with open(BDAP_JSON, encoding="utf-8") as f:
    bdap_raw = json.load(f)["data"]

with open(ITALY_L1_JSON, encoding="utf-8") as f:
    l1_data = json.load(f)

# Also rebuild full 7,896 municipality summary from SIOPE_ANAGRAFICHE + 2025 totals (fast via streaming or reuse L1 + anag)
# Let's quickly stream SIOPE_ANAGRAFICHE + USCITE.2025 to get CF, U1, U2, tot_u for all 7,896 municipalities
anag_zip = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ANAGRAFICHE.zip"))
def find_member(z, substr):
    return [n for n in z.namelist() if substr in n][0]

reg_prov = {}
with anag_zip.open(find_member(anag_zip, "ANAG_REG_PROV")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 5:
            reg_prov[r[3].strip()] = (r[2].strip(), r[4].strip())

comuni_by_cod = {}
comuni_by_cf = {}
with anag_zip.open(find_member(anag_zip, "ANAG_ENTI_SIOPE")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 9 and r[8].strip() == "COMUNE":
            cod_ente = r[0].strip()
            df = r[2].strip()
            if df < "2025-01-01":
                continue
            if cod_ente in comuni_by_cod and comuni_by_cod[cod_ente]["data_fine"] >= df:
                continue
            cf = r[3].strip()
            reg, prov = reg_prov.get(r[6].strip(), ("?", "?"))
            try:
                pop = int(r[7].strip())
            except Exception:
                pop = 0
            rec = {
                "cod_ente": cod_ente, "cf": cf, "ente": r[4].strip(),
                "istat": r[6].strip() + r[5].strip(),
                "provincia": prov, "regione": reg, "pop": pop, "data_fine": df,
                "tot_u_eur": 0.0, "u1_eur": 0.0, "u2_eur": 0.0, "u103_eur": 0.0
            }
            comuni_by_cod[cod_ente] = rec
            if cf:
                comuni_by_cf[cf] = rec

# Fast scan of SIOPE_USCITE.2025 for U1/U2/U103/tot_u per municipality
z25 = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_USCITE.2025.zip"))
with z25.open(z25.namelist()[0]) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        c = comuni_by_cod.get(r[0])
        if c is None:
            continue
        imp = int(r[4]) / 100.0
        cg = r[3]
        c["tot_u_eur"] += imp
        if cg.startswith("1."):
            c["u1_eur"] += imp
            if cg.startswith("1.03."):
                c["u103_eur"] += imp
        elif cg.startswith("2."):
            c["u2_eur"] += imp

# Index Level 1 flags from italy_audit_2025.json
l1_by_cod = {}
for x in l1_data["anomalies_2025"]["L1_ANTICIPAZIONI_NON_RESTITUITE"]:
    l1_by_cod[x["cod_ente"]] = x
l4_set = {x["cod_ente"] for x in l1_data["anomalies_2025"]["L4_LIMITE_INTERESSI_ART204"]}
risk_map = {x["cod_ente"]: x for x in l1_data["top_risk_30"]}

# Join all 7,896 municipalities with ANAC & BDAP-MOP by CF
joined_anac = 0
joined_bdap = 0
anac_anom_cases = []
anac_legal_top = []
bdap_stalled_top = []
l1_with_bdap_context = []
low_anac_high_spend = []

# Inspect BDAP per_stato keys across dataset
stati_seen = defaultdict(int)
for v in bdap_raw.values():
    for st in (v.get("per_stato") or {}).keys():
        stati_seen[st] += 1
print("BDAP-MOP stati presenti:", dict(stati_seen), flush=True)

for cod_ente, c in comuni_by_cod.items():
    if c["tot_u_eur"] <= 0:
        continue
    cf = c["cf"]
    anac = anac_raw.get(cf)
    bdap = bdap_raw.get(cf)

    anac_count = 0
    anac_imp = 0.0
    anac_anom_cnt = 0
    anac_anom_imp = 0.0
    anac_legal_imp = 0.0
    anac_legal_cnt = 0

    if anac:
        joined_anac += 1
        anac_count = int(anac.get("count") or 0)
        anac_imp = float(anac.get("importo_totale") or 0.0)
        anac_anom_cnt = int(anac.get("count_anomalie") or 0)
        anac_anom_imp = float(anac.get("importo_anomalie") or 0.0)
        for cpv in (anac.get("cpv") or []):
            code = str(cpv.get("code") or "")
            if code.startswith("791"):  # Servizi giuridici / legali
                anac_legal_imp += float(cpv.get("importo") or 0.0)
                anac_legal_cnt += int(cpv.get("count") or 0)

        if anac_anom_cnt > 0:
            top_a = (anac.get("anomalie") or [{}])[0]
            anac_anom_cases.append({
                "cod_ente": cod_ente, "cf": cf, "ente": c["ente"], "provincia": c["provincia"],
                "regione": c["regione"], "pop": c["pop"],
                "siope_tot_u": round(c["tot_u_eur"], 2),
                "anac_anom_cnt": anac_anom_cnt, "anac_anom_imp": round(anac_anom_imp, 2),
                "ratio_vs_siope": round(anac_anom_imp / max(c["tot_u_eur"], 1.0), 2),
                "top_anom": top_a,
            })

        if anac_legal_imp >= 100000 and c["pop"] >= 5000:
            anac_legal_top.append({
                "cod_ente": cod_ente, "cf": cf, "ente": c["ente"], "provincia": c["provincia"],
                "regione": c["regione"], "pop": c["pop"],
                "legal_imp": round(anac_legal_imp, 2), "legal_cnt": anac_legal_cnt,
                "legal_pc": round(anac_legal_imp / max(c["pop"], 1), 2),
            })

    # Check high SIOPE U103+U2 spend (>= € 5M) with suspiciously tiny ANAC (< 5% of U103+U2)
    spend_proc = c["u103_eur"] + c["u2_eur"]
    if c["pop"] >= 10000 and spend_proc >= 5_000_000 and anac is not None and anac_imp < 0.03 * spend_proc:
        low_anac_high_spend.append({
            "cod_ente": cod_ente, "cf": cf, "ente": c["ente"], "provincia": c["provincia"],
            "regione": c["regione"], "pop": c["pop"],
            "siope_u103_u2": round(spend_proc, 2), "anac_imp": round(anac_imp, 2),
            "anac_count": anac_count, "ratio_pct": round(100.0 * anac_imp / spend_proc, 2)
        })

    bdap_tot_opere = 0
    bdap_fin_pub = 0.0
    bdap_in_corso = 0
    bdap_fin_eu = 0.0
    if bdap:
        joined_bdap += 1
        tot = bdap.get("totale") or {}
        bdap_tot_opere = int(tot.get("count") or 0)
        bdap_fin_eu = float(tot.get("finanz_europei") or 0.0)
        bdap_fin_pub = float(tot.get("finanz_statali") or 0.0) + bdap_fin_eu + float(tot.get("finanz_enti_terr") or 0.0)
        ps = bdap.get("per_stato") or {}
        for st_name, st_val in ps.items():
            if st_name.upper() not in ("CHIUSO", "CONCLUSO", "COMPLETATO"):
                bdap_in_corso += int(st_val.get("count") or 0)

    # Enrich L1 (all 186 unrepaid treasury advances) with BDAP + ANAC context!
    if cod_ente in l1_by_cod:
        x = l1_by_cod[cod_ente]
        l1_eur = x["non_restituite_cents"] / 100.0
        # Ratio of EU/State public works funding vs unrepaid treasury advance
        l1_with_bdap_context.append({
            "cod_ente": cod_ente, "cf": cf, "ente": c["ente"], "provincia": c["provincia"],
            "regione": c["regione"], "pop": c["pop"],
            "l1_non_rest_eur": round(l1_eur, 2),
            "siope_u2_cap": round(c["u2_eur"], 2),
            "bdap_opere": bdap_tot_opere, "bdap_in_corso": bdap_in_corso,
            "bdap_fin_pub_eur": round(bdap_fin_pub, 2), "bdap_fin_eu_eur": round(bdap_fin_eu, 2),
            "anac_count": anac_count, "anac_imp_eur": round(anac_imp, 2),
            "anac_anom_cnt": anac_anom_cnt,
            "flags_l1": x.get("flags", []),
            "risk_score_l1": x.get("risk_score", 0),
        })

anac_anom_cases.sort(key=lambda x: -x["anac_anom_imp"])
anac_legal_top.sort(key=lambda x: -x["legal_pc"])
low_anac_high_spend.sort(key=lambda x: x["ratio_pct"])
l1_with_bdap_context.sort(key=lambda x: -x["l1_non_rest_eur"])

print(f"\n================ LIVELLO 2A NAZIONALE COMPLETATO ({time.time()-t0:.1f}s) ================")
print(f"Comuni SIOPE 2025 incrociati con ANAC BDNCP: {joined_anac:,}")
print(f"Comuni SIOPE 2025 incrociati con BDAP-MOP Opere: {joined_bdap:,}")
print(f"Comuni con ANOMALIE AGGIUDICAZIONE ANAC (singolo appalto > intero bilancio SIOPE!): {len(anac_anom_cases)}")
print(f"Comuni >= 10k ab. con spesa U103+U2 >= €5M ma ANAC < 3% (gap appalti/stazione unica): {len(low_anac_high_spend)}")

print("\n=== TOP 15 ANOMALIE AGGIUDICAZIONI ANAC (singolo contratto > spesa annua SIOPE) ===")
for x in anac_anom_cases[:15]:
    ta = x["top_anom"] or {}
    cig = ta.get("cig", "?")
    obj = (ta.get("oggetto") or ta.get("desc_cpv") or str(ta.get("cpv", "")))[:55]
    print(f"  - {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): ANAC anom={eur(x['anac_anom_imp'])} vs SIOPE anno={eur(x['siope_tot_u'])} ({x['ratio_vs_siope']}x) | CIG {cig} {obj}")

print("\n=== TOP 15 COMUNI PER APPALTI ANAC SERVIZI LEGALI (CPV 791*, pop >= 5k) ===")
for x in anac_legal_top[:15]:
    print(f"  - {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): {eur(x['legal_imp'])} ({x['legal_cnt']} CIG) = € {x['legal_pc']:,.2f}/ab.")

print("\n=== TOP 15 L1 ANTICIPAZIONI NON RESTITUITE ARRICCHITE CON BDAP-MOP & ANAC ===")
for x in l1_with_bdap_context[:15]:
    print(f"  - {x['ente']} ({x['provincia']}, {x['regione']}): L1={eur(x['l1_non_rest_eur'])} | U2 cap={eur(x['siope_u2_cap'])} | BDAP opere={x['bdap_opere']} (aperte {x['bdap_in_corso']}, fin.pub={eur(x['bdap_fin_pub_eur'])}) | ANAC={x['anac_count']} CIG ({eur(x['anac_imp_eur'])})")

print("\n=== TOP 10 GAP SIOPE vs ANAC (comuni >= 10k ab., spesa U103+U2 >= €5M ma ANAC < 3%) ===")
for x in low_anac_high_spend[:10]:
    print(f"  - {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): SIOPE U103+U2={eur(x['siope_u103_u2'])} vs ANAC={eur(x['anac_imp'])} ({x['ratio_pct']}%, {x['anac_count']} CIG)")

out_payload = {
    "joined_anac": joined_anac,
    "joined_bdap": joined_bdap,
    "anac_anom_count": len(anac_anom_cases),
    "low_anac_high_spend_count": len(low_anac_high_spend),
    "anac_anom_top30": anac_anom_cases[:30],
    "anac_legal_top30": anac_legal_top[:30],
    "low_anac_high_spend_top30": low_anac_high_spend[:30],
    "l1_all_186_enriched": l1_with_bdap_context,
}
with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(out_payload, f, ensure_ascii=False, indent=2)
print(f"\nSaved Level 2A national join to {OUT_JSON}", flush=True)
