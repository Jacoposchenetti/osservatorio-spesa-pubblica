import csv
import io
import json
import os
import time
import zipfile
from collections import defaultdict

BULK_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope_bulk"
OUT_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\italy_audit_2025.json"

def eur(c):
    return f"€ {c/100:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

def fascia(pop):
    if pop < 5000:
        return "<5k"
    elif pop < 20000:
        return "5k-20k"
    elif pop < 60000:
        return "20k-60k"
    return ">=60k"

t0 = time.time()
print("1. Loading SIOPE_ANAGRAFICHE.zip...", flush=True)
anag_zip = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ANAGRAFICHE.zip"))

def find_member(z, substr):
    return [n for n in z.namelist() if substr in n][0]

# Regions / provinces
reg_prov = {}
with anag_zip.open(find_member(anag_zip, "ANAG_REG_PROV")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 5:
            reg_prov[r[3].strip()] = (r[2].strip(), r[4].strip(), r[0].strip())

# Active municipalities (COMUNE) in 2025
comuni = {}
with anag_zip.open(find_member(anag_zip, "ANAG_ENTI_SIOPE")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 9 and r[8].strip() == "COMUNE":
            cod_ente = r[0].strip()
            data_fine = r[2].strip()
            if data_fine < "2025-01-01":
                continue
            # Prefer 9999-12-31 if duplicate cod_ente
            if cod_ente in comuni and comuni[cod_ente]["data_fine"] >= data_fine:
                continue
            cod_com = r[5].strip()
            cod_prov = r[6].strip()
            reg, prov, ripar = reg_prov.get(cod_prov, ("?", "?", "?"))
            try:
                pop = int(r[7].strip())
            except Exception:
                pop = 0
            comuni[cod_ente] = {
                "cod_ente": cod_ente,
                "cf": r[3].strip(),
                "ente": r[4].strip(),
                "istat": cod_prov + cod_com,
                "provincia": prov,
                "regione": reg,
                "ripartizione": ripar,
                "pop": pop,
                "data_fine": data_fine,
            }

# Spending codes for comparto PRO
u_desc = {}
with anag_zip.open(find_member(anag_zip, "ANAG_CODGEST_USCITE")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 3 and r[1].strip() == "PRO":
            u_desc[r[0].strip()] = r[2].strip()

e_desc = {}
with anag_zip.open(find_member(anag_zip, "ANAG_CODGEST_ENTRATE")) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 3 and r[1].strip() == "PRO":
            e_desc[r[0].strip()] = r[2].strip()

# Pre-classify dotted U1 spending codes for speed
NAC_U103_CODES = set()
RIFIUTI_CODES = set()
CONTENZIOSO_CODES = set()
CONSULENZE_CODES = set()
EVENTI_CODES = set()

for cg, desc in u_desc.items():
    dl = desc.lower()
    if cg.startswith("1.03.") and ("n.a.c." in dl or "non altrimenti" in dl):
        NAC_U103_CODES.add(cg)
    if cg.startswith("1.") and ("rifiut" in dl or "smaltimento" in dl):
        RIFIUTI_CODES.add(cg)
    if cg.startswith("1.") and any(k in dl for k in ["risarciment", "contenzios", "liti", "arbitrag", "spese legali"]):
        CONTENZIOSO_CODES.add(cg)
    if cg.startswith("1.") and any(k in dl for k in ["consulen", "incarichi libero professionali", "patrocinio legale", "collaborazioni coordinate"]):
        CONSULENZE_CODES.add(cg)
    if cg.startswith("1.") and any(k in dl for k in ["rappresentanza", "manifestazioni", "convegni", "pubblicit"]):
        EVENTI_CODES.add(cg)

print(f"  Loaded {len(comuni)} municipalities, {len(u_desc)} PRO spending codes ({len(NAC_U103_CODES)} U103 n.a.c., {len(RIFIUTI_CODES)} rifiuti, {len(CONTENZIOSO_CODES)} contenzioso).", flush=True)

# Accumulators per cod_ente for 2025
def new_acc():
    return {
        "tot_u": 0, "tot_e": 0,
        "u_tit": [0]*10, "e_tit": [0]*10,
        "interessi": 0, "nac_u103": 0, "altri_serv_nac": 0,
        "rifiuti": 0, "utenze": 0, "manut": 0, "personale": 0,
        "contenzioso": 0, "consulenze": 0, "patrocinio": 0,
        "indennita_org": 0, "rimborsi_org": 0, "eventi": 0,
        "rimb_stato": 0,
        "months_u": set(), "months_e": set(),
    }

acc25 = defaultdict(new_acc)
neg_flows_25 = []
neg_flows_26 = []

def stream_csv_zip(zip_name, side, year):
    zpath = os.path.join(BULK_DIR, zip_name)
    z = zipfile.ZipFile(zpath)
    member = z.namelist()[0]
    n_rows = 0
    n_muni = 0
    with z.open(member) as f:
        reader = csv.reader(io.TextIOWrapper(f, encoding="latin1"))
        for r in reader:
            n_rows += 1
            cod_ente = r[0]
            if cod_ente not in comuni:
                continue
            n_muni += 1
            mese = r[2]
            cg = r[3]
            imp = int(r[4])
            if imp < 0:
                target_neg = neg_flows_25 if year == 2025 else neg_flows_26
                cmeta = comuni[cod_ente]
                desc = (u_desc if side == "U" else e_desc).get(cg, "")
                target_neg.append({
                    "cod_ente": cod_ente, "istat": cmeta["istat"], "ente": cmeta["ente"],
                    "provincia": cmeta["provincia"], "regione": cmeta["regione"],
                    "anno": year, "mese": mese, "side": side, "cod": cg, "desc": desc, "cents": imp
                })
            if year != 2025:
                continue
            a = acc25[cod_ente]
            t_char = cg[0] if cg else "0"
            t_idx = int(t_char) if t_char.isdigit() else 0
            if side == "U":
                a["tot_u"] += imp
                a["u_tit"][t_idx] += imp
                a["months_u"].add(mese)
                if t_idx == 1:
                    if cg.startswith("1.07."):
                        a["interessi"] += imp
                    if cg in NAC_U103_CODES:
                        a["nac_u103"] += imp
                    if cg == "1.03.02.99.999":
                        a["altri_serv_nac"] += imp
                    if cg in RIFIUTI_CODES:
                        a["rifiuti"] += imp
                    if cg.startswith("1.03.02.05."):
                        a["utenze"] += imp
                    if cg.startswith("1.03.02.09."):
                        a["manut"] += imp
                    if cg.startswith("1.01."):
                        a["personale"] += imp
                    if cg in CONTENZIOSO_CODES:
                        a["contenzioso"] += imp
                    if cg in CONSULENZE_CODES:
                        a["consulenze"] += imp
                    if cg == "1.03.02.11.006":
                        a["patrocinio"] += imp
                    if cg == "1.03.02.01.001":
                        a["indennita_org"] += imp
                    if cg == "1.03.02.01.002":
                        a["rimborsi_org"] += imp
                    if cg in EVENTI_CODES:
                        a["eventi"] += imp
                    if cg == "1.09.99.01.001":
                        a["rimb_stato"] += imp
            else:
                a["tot_e"] += imp
                a["e_tit"][t_idx] += imp
                a["months_e"].add(mese)
    print(f"  Streamed {zip_name}: {n_rows:,} rows ({n_muni:,} municipal rows) in {time.time()-t0:.1f}s", flush=True)

print("2. Streaming 2025 national SIOPE CSVs...", flush=True)
stream_csv_zip("SIOPE_USCITE.2025.zip", "U", 2025)
stream_csv_zip("SIOPE_ENTRATE.2025.zip", "E", 2025)

print("3. Streaming 2026 national SIOPE USCITE for chronicity & negative-flow audit...", flush=True)
cont26_map = defaultdict(int)
pat26_map = defaultdict(int)
rimb_org26_map = defaultdict(int)
eventi26_map = defaultdict(int)
z26 = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_USCITE.2026.zip"))
with z26.open(z26.namelist()[0]) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        cod_ente = r[0]
        if cod_ente not in comuni:
            continue
        cg = r[3]
        imp = int(r[4])
        if imp < 0:
            cmeta = comuni[cod_ente]
            neg_flows_26.append({
                "cod_ente": cod_ente, "istat": cmeta["istat"], "ente": cmeta["ente"],
                "provincia": cmeta["provincia"], "regione": cmeta["regione"],
                "anno": 2026, "mese": r[2], "side": "U", "cod": cg, "desc": u_desc.get(cg, ""), "cents": imp
            })
        if cg in CONTENZIOSO_CODES:
            cont26_map[cod_ente] += imp
        if cg == "1.03.02.11.006":
            pat26_map[cod_ente] += imp
        if cg == "1.03.02.01.002":
            rimb_org26_map[cod_ente] += imp
        if cg in EVENTI_CODES:
            eventi26_map[cod_ente] += imp

z26e = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ENTRATE.2026.zip"))
with z26e.open(z26e.namelist()[0]) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        cod_ente = r[0]
        if cod_ente not in comuni:
            continue
        imp = int(r[4])
        if imp < 0:
            cmeta = comuni[cod_ente]
            neg_flows_26.append({
                "cod_ente": cod_ente, "istat": cmeta["istat"], "ente": cmeta["ente"],
                "provincia": cmeta["provincia"], "regione": cmeta["regione"],
                "anno": 2026, "mese": r[2], "side": "E", "cod": r[3], "desc": e_desc.get(r[3], ""), "cents": imp
            })

print(f"  2026 chronicity & negative-flow scan done at {time.time()-t0:.1f}s.", flush=True)

# Evaluate ALL rules on 2025 closed fiscal year
anomalies = defaultdict(list)
region_stats = defaultdict(lambda: {
    "n": 0, "L1": 0, "L1_cents": 0, "L2": 0, "L3": 0, "L4": 0, "L5": 0,
    "O1_buchi": 0, "O2_pura": 0, "all3_zero": 0
})
records = []

for cod_ente, a in acc25.items():
    if a["tot_u"] == 0 and a["tot_e"] == 0:
        continue
    m = comuni[cod_ente]
    reg = m["regione"]
    rs = region_stats[reg]
    rs["n"] += 1

    e_corr = a["e_tit"][1] + a["e_tit"][2] + a["e_tit"][3]
    u_corr = a["u_tit"][1]
    u_rimb = a["u_tit"][4]
    e_ant = a["e_tit"][7]
    u_ant = a["u_tit"][5]
    e_pg = a["e_tit"][9]
    u_pg = a["u_tit"][7]
    saldo = a["tot_e"] - a["tot_u"]

    missing_core = []
    if a["rifiuti"] == 0:
        missing_core.append("RIFIUTI=0")
    if a["utenze"] == 0:
        missing_core.append("UTENZE=0")
    if a["manut"] == 0:
        missing_core.append("MANUTENZIONI=0")

    nac_pct = round(100.0 * a["nac_u103"] / max(u_corr, 1), 2)

    rec = {
        "cod_ente": cod_ente, "istat": m["istat"], "cf": m["cf"],
        "ente": m["ente"], "provincia": m["provincia"], "regione": reg,
        "pop": m["pop"], "fascia": fascia(m["pop"]), "anno": 2025,
        "tot_entrate": a["tot_e"], "tot_uscite": a["tot_u"], "saldo_cassa": saldo,
        "e_correnti": e_corr, "u_correnti": u_corr, "u_rimb_prestiti": u_rimb,
        "interessi_passivi": a["interessi"],
        "e_anticip": e_ant, "u_anticip": u_ant,
        "e_partite_giro": e_pg, "u_partite_giro": u_pg,
        "nac_u103": a["nac_u103"], "altri_serv_nac": a["altri_serv_nac"], "nac_pct": nac_pct,
        "rifiuti": a["rifiuti"], "utenze": a["utenze"], "manutenzioni": a["manut"],
        "missing_core": missing_core,
        "contenzioso": a["contenzioso"], "contenzioso_2026": cont26_map.get(cod_ente, 0),
        "consulenze": a["consulenze"], "patrocinio": a["patrocinio"], "patrocinio_2026": pat26_map.get(cod_ente, 0),
        "rimborsi_org": a["rimborsi_org"], "rimborsi_org_2026": rimb_org26_map.get(cod_ente, 0),
        "eventi": a["eventi"], "eventi_2026": eventi26_map.get(cod_ente, 0),
        "rimb_stato": a["rimb_stato"],
    }

    flags = []

    # L1: Art. 222 TUEL (Anticipazioni non restituite > € 1.000)
    if e_ant > u_ant and (e_ant - u_ant) > 100000:
        diff = e_ant - u_ant
        anomalies["L1_ANTICIPAZIONI_NON_RESTITUITE"].append({**rec, "non_restituite_cents": diff})
        rs["L1"] += 1
        rs["L1_cents"] += diff
        flags.append("L1_ANTICIP")

    # L2: Partite di giro squilibrate (> € 50k AND > 5%)
    pg_diff = abs(e_pg - u_pg)
    pg_base = max(e_pg, u_pg, 1)
    if pg_diff > 5000000 and (pg_diff * 100 > 5 * pg_base):
        anomalies["L2_PARTITE_GIRO_SQUILIBRATE"].append({
            **rec, "pg_diff_cents": e_pg - u_pg, "pg_pct": round(100.0 * pg_diff / pg_base, 2)
        })
        rs["L2"] += 1
        flags.append("L2_PARTITE_GIRO")

    # L3: Squilibrio cassa corrente
    if e_corr < (u_corr + u_rimb):
        anomalies["L3_SQUILIBRIO_PARTE_CORRENTE"].append({
            **rec, "deficit_corrente_cents": (u_corr + u_rimb) - e_corr
        })
        rs["L3"] += 1
        flags.append("L3_DEFICIT_CORR")

    # L4: Art. 204 TUEL proxy cassa (> 10% entrate correnti, requiring e_corr >= € 100k to avoid empty/inactive entities)
    if e_corr >= 10000000 and a["interessi"] * 10 > e_corr:
        anomalies["L4_LIMITE_INTERESSI_ART204"].append({
            **rec, "pct_interessi": round(100.0 * a["interessi"] / e_corr, 2)
        })
        rs["L4"] += 1
        flags.append("L4_ART204")

    # L5: Disavanzo di cassa annuo
    if saldo < 0:
        anomalies["L5_DISAVANZO_CASSA"].append(rec)
        rs["L5"] += 1

    # O1 / O2: Opacita' contabile SIOPE (U103 n.a.c. >= 20% U1 OR >= 10% with >= 2 core zero)
    if u_corr >= 10000000 and (a["nac_u103"] * 100 >= 20 * u_corr or (len(missing_core) >= 2 and a["nac_u103"] * 100 >= 10 * u_corr)):
        if missing_core:
            anomalies["O1_OPACITA_BUCHI_CORE"].append(rec)
            rs["O1_buchi"] += 1
            if len(missing_core) == 3:
                rs["all3_zero"] += 1
            flags.append("O1_OPACITA_BUCHI")
        else:
            anomalies["O2_OPACITA_PURA"].append(rec)
            rs["O2_pura"] += 1
            flags.append("O2_OPACITA_PURA")

    # Chronic high litigation (>= 3% U1 in 2025 AND >= € 50k in 2026)
    if u_corr > 0 and a["contenzioso"] * 100 >= 3 * u_corr and cont26_map.get(cod_ente, 0) >= 5000000:
        flags.append("CHRONIC_CONTENZIOSO")

    rec["flags"] = flags
    rec["risk_score"] = (
        (3 if "L1_ANTICIP" in flags else 0)
        + (3 if "L4_ART204" in flags else 0)
        + (2 if "CHRONIC_CONTENZIOSO" in flags else 0)
        + (1 if "L2_PARTITE_GIRO" in flags else 0)
        + (1 if "L3_DEFICIT_CORR" in flags else 0)
        + (1 if ("O1_OPACITA_BUCHI" in flags or "O2_OPACITA_PURA" in flags) else 0)
    )
    records.append(rec)

N = len(records)
l1_sorted = sorted(anomalies["L1_ANTICIPAZIONI_NON_RESTITUITE"], key=lambda x: -x["non_restituite_cents"])
l4_sorted = sorted(anomalies["L4_LIMITE_INTERESSI_ART204"], key=lambda x: -x["pct_interessi"])
l2_sorted = sorted(anomalies["L2_PARTITE_GIRO_SQUILIBRATE"], key=lambda x: -abs(x["pg_diff_cents"]))
l3_sorted = sorted(anomalies["L3_SQUILIBRIO_PARTE_CORRENTE"], key=lambda x: -x["deficit_corrente_cents"])
o1_sorted = sorted(anomalies["O1_OPACITA_BUCHI_CORE"], key=lambda x: (-len(x["missing_core"]), -x["nac_pct"]))
o2_sorted = sorted(anomalies["O2_OPACITA_PURA"], key=lambda x: -x["nac_pct"])
all3_zero = sorted([x for x in anomalies["O1_OPACITA_BUCHI_CORE"] if len(x["missing_core"]) == 3], key=lambda x: -x["nac_pct"])
tot_l1_cents = sum(x["non_restituite_cents"] for x in l1_sorted)

print(f"\n================ ITALIA 2025: {N} COMUNI ANALIZZATI ({time.time()-t0:.1f}s) ================")
for k in sorted(anomalies.keys()):
    print(f"  {k}: {len(anomalies[k]):,} comuni ({100.0*len(anomalies[k])/N:.2f}%)")
print(f"  ALL3_CORE_ZERO (Rifiuti=Utenze=Manut.=0 con n.a.c.>=10%): {len(all3_zero):,} comuni")
print(f"  TOTALE NAZIONALE ANTICIPAZIONI NON RESTITUITE 2025: {eur(tot_l1_cents)}")
print(f"  STORNI/FLUSSI MENSILI NEGATIVI SIOPE: 2025={len(neg_flows_25):,} righe | 2026={len(neg_flows_26):,} righe")

print("\n=== BREAKDOWN REGIONALE (ordinato per % L1 Anticipazioni non restituite) ===")
reg_rows = []
for reg, st in region_stats.items():
    n = max(st["n"], 1)
    op = st["O1_buchi"] + st["O2_pura"]
    reg_rows.append((reg, st["n"], st["L1"], 100*st["L1"]/n, st["L1_cents"], st["L2"], st["L3"], 100*st["L3"]/n, st["L4"], op, 100*op/n, st["all3_zero"]))
reg_rows.sort(key=lambda x: -x[3])
print(f"{'Regione':22s} | {'N':>4s} | {'L1':>4s} ({'%':>5s}) | {'L1 Euro':>16s} | {'L3':>4s} ({'%':>5s}) | {'L4':>2s} | {'Opac':>4s} ({'%':>5s}) | {'3Zero':>5s}")
for r in reg_rows:
    print(f"{r[0]:22s} | {r[1]:4d} | {r[2]:4d} ({r[3]:4.1f}%) | {eur(r[4]):>16s} | {r[6]:4d} ({r[7]:4.1f}%) | {r[8]:2d} | {r[9]:4d} ({r[10]:4.1f}%) | {r[11]:5d}")

print("\n=== TOP 15 L1 ANTICIPAZIONI NON RESTITUITE (ITALIA 2025) ===")
for x in l1_sorted[:15]:
    print(f"  - {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): {eur(x['non_restituite_cents'])} (E7={eur(x['e_anticip'])}, U5={eur(x['u_anticip'])})")

print(f"\n=== TOP 15 L4 ART. 204 TUEL > 10% (su {len(l4_sorted)} comuni, ITALIA 2025) ===")
for x in l4_sorted[:15]:
    print(f"  - {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): {x['pct_interessi']:.2f}% ({eur(x['interessi_passivi'])} / {eur(x['e_correnti'])})")

print("\n=== TOP 15 COMPOSITE RISK SCORE (ITALIA 2025) ===")
risk_sorted = sorted(records, key=lambda x: (-x["risk_score"], -(x["e_anticip"] - x["u_anticip"]), -x["contenzioso"]))
for x in risk_sorted[:15]:
    print(f"  - [score {x['risk_score']}] {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): flags={','.join(x['flags'])}")

# National outliers (>= 10,000 inhabitants)
big = [r for r in records if r["pop"] >= 10000 and r["u_correnti"] > 0]
print(f"\n=== TOP OUTLIER NAZIONALI 2025 (Comuni >= 10.000 ab., N={len(big)}) ===")
for label, field, min_cents, chronic_field in [
    ("CONTENZIOSI + RISARCIMENTI CRONICI (2025 & 2026 >= € 50k)", "contenzioso", 20000000, "contenzioso_2026"),
    ("PATROCINIO LEGALE ESTERNO CRONICO (2025 & 2026 >= € 50k)", "patrocinio", 10000000, "patrocinio_2026"),
    ("RIMBORSI ORGANI ISTITUZIONALI (U1030201002)", "rimborsi_org", 3000000, None),
    ("EVENTI / MANIFESTAZIONI / RAPPRESENTANZA", "eventi", 10000000, None),
    ("OPACITA' CONTABILE U103 n.a.c. (% U1)", "nac_u103", 50000000, None),
]:
    print(f"\n  -- {label} --")
    cand = [x for x in big if x[field] >= min_cents and (chronic_field is None or x[chronic_field] >= 5000000)]
    if field == "nac_u103":
        cand.sort(key=lambda x: -x["nac_pct"])
    else:
        cand.sort(key=lambda x: -(x[field] / x["pop"]))
    for x in cand[:10]:
        pc = (x[field] / 100.0) / x["pop"]
        extra = ""
        if chronic_field:
            extra = f" | 2026={eur(x[chronic_field])}"
        elif field == "nac_u103":
            extra = f" | {','.join(x['missing_core']) or 'voci core presenti'}"
        print(f"    - {x['ente']} ({x['provincia']}, {x['regione']}, {x['pop']:,} ab.): {eur(x[field])} = € {pc:,.2f}/ab. ({100*x[field]/x['u_correnti']:.1f}% U1){extra}")

# Worst negative flows (T1)
neg_25_worst = sorted(neg_flows_25, key=lambda x: x["cents"])[:20]
neg_26_worst = sorted(neg_flows_26, key=lambda x: x["cents"])[:20]
print("\n=== TOP 10 FLUSSI MENSILI NEGATIVI / STORNI SIOPE (2025) ===")
for x in neg_25_worst[:10]:
    print(f"  - {x['ente']} ({x['provincia']}) 2025/{x['mese']} [{x['side']} {x['cod']}]: {eur(x['cents'])} ({x['desc'][:50]})")

out_payload = {
    "n_comuni_2025": N,
    "tot_l1_cents": tot_l1_cents,
    "summary_counts_2025": {k: len(v) for k, v in anomalies.items()},
    "all3_zero_count": len(all3_zero),
    "neg_flows_2025_count": len(neg_flows_25),
    "neg_flows_2026_count": len(neg_flows_26),
    "region_stats": dict(region_stats),
    "anomalies_2025": {
        "L1_ANTICIPAZIONI_NON_RESTITUITE": l1_sorted,
        "L4_LIMITE_INTERESSI_ART204": l4_sorted,
        "L2_TOP50": l2_sorted[:50],
        "L3_TOP50": l3_sorted[:50],
        "O1_TOP50": o1_sorted[:50],
        "O2_TOP50": o2_sorted[:50],
        "ALL3_CORE_ZERO": all3_zero,
        "NEG_FLOWS_TOP20": neg_25_worst,
    },
    "anomalies_2026_tech": {
        "NEG_FLOWS_TOP20": neg_26_worst,
    },
    "top_risk_30": risk_sorted[:30],
}

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(out_payload, f, ensure_ascii=False, indent=2)
print(f"\nSaved national results to {OUT_JSON}", flush=True)
