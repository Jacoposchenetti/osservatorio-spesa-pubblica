#!/usr/bin/env python3
"""
Build `app/sanita_lea.js` — Regional Healthcare (SSN), ASL/Hospitals & NSG-LEA Quality Module
=============================================================================================
Combines 100% official public datasets:
  1. Bank of Italy / MEF-RGS SIOPE (`SIOPE_USCITE.2019..2025.zip` + `SIOPE_ANAGRAFICHE.zip`)
     for all active SSN provider entities (ASL, Aziende Ospedaliere, Policlinici Universitari,
     IRCCS, Agenzie Regionali Sanitarie, Centrali Acquisti Sanita').
     Breaks down real cash expenditure into:
       - Personnel (11xx-15xx)
       - Pharmaceuticals & Vaccines (2101, 2102, 2104)
       - Medical Devices, Prosthetics & Diagnostics (2105-2109, 2112)
       - Accredited Private Healthcare (3109, 3112, 3115, 3118, 3121, 3124, 3127, 3130, 3133)
         including Private Residential Psychiatry (3121)
       - External Medical Contractors / "Gettonisti" & Temp Agencies (3136)
       - Primary Care & Convenzioni Farmacie/MMG (3101-3108)
       - Self-Insured Malpractice / Damages Settlements (5597)
       - Bank/Supplier Late-Payment Interest (5304, 5306)
       - Health Capital Investments & Equipment (61xx, 62xx)
  2. MEF-RGS PCC 2024-2025 (`app/public_finance.js`) — Commercial payment delays & overdue debts.
  3. ANAC BDNCP 2019-2026 (`app/anac_radar.js`) — Procurement volumes, direct awards & risk scores.
  4. Ministry of Health NSG-LEA Monitoring 2023 & 2024 (Prevenzione, Distrettuale, Ospedaliera;
     guarantee threshold 60/100 in all 3 macro-areas) + Piano di Rientro status.
  5. Interregional Healthcare Mobility 2023 (Ministry of Health / GIMBE / Corte dei Conti, EUR 5.15B
     total flows; net active/passive balances in EUR millions for all 21 Regions / Autonomous Provinces).
  6. Resident population per Region / Autonomous Province computed directly from `app/data.js`.

GDPR 0-CF compliant: strictly 11-digit public legal entities only.
"""

from __future__ import annotations
import csv
import io
import json
import pathlib
import re
import zipfile
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parent
APP_DIR = ROOT / "app"
SIOPE_BULK = ROOT / "data" / "siope_bulk"
OUT_JS = APP_DIR / "sanita_lea.js"

YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]

# Active SSN provider sub-compartments (excludes REG_GEST_SAN regional pass-through transfers to avoid double-counting)
EROG_SUBCOMPS = {
    "ASL",
    "AZ_OSPEDALIERE",
    "POLICLINICI_UN",
    "GESTIONI_IRCCS",
    "GESTIONI",
    "GESTIONI_AZ_OSP",
    "GESTIONI_POL_UN",
    "AG_REG_SAN",
    "CENTRALI_ACQUIS",
}

# Official Ministry of Health NSG-LEA scores (2022, 2023 & 2024 — all 3 statutory binding NSG years:
# [Prevenzione, Distrettuale, Ospedaliera]), Official 2023 Interregional Healthcare Mobility Net Balance
# (EUR millions, Ministry of Health / GIMBE), and Piano di Rientro status (7 Regions).
OFFICIAL_REG_HEALTH = {
    "PIEMONTE":              {"lea22": [88.8, 86.6, 87.1], "lea23": [93, 90, 87], "lea24": [95, 90, 87], "mob23": -20.7,  "pdr": 0, "area": "N"},
    "VALLE D'AOSTA":         {"lea22": [48.5, 47.3, 55.2], "lea23": [77, 35, 53], "lea24": [86, 64, 63], "mob23": -12.8,  "pdr": 0, "area": "N"},
    "LOMBARDIA":             {"lea22": [90.2, 94.7, 86.1], "lea23": [95, 76, 86], "lea24": [96, 89, 85], "mob23": 645.8,  "pdr": 0, "area": "N"},
    "P.A. BOLZANO":          {"lea22": [54.1, 77.0, 75.2], "lea23": [58, 82, 62], "lea24": [59, 83, 64], "mob23": -3.9,   "pdr": 0, "area": "N"},
    "P.A. TRENTO":           {"lea22": [94.3, 76.5, 98.4], "lea23": [98, 83, 97], "lea24": [98, 79, 94], "mob23": 8.0,    "pdr": 0, "area": "N"},
    "VENETO":                {"lea22": [94.1, 96.4, 91.4], "lea23": [98, 96, 94], "lea24": [96, 95, 97], "mob23": 212.1,  "pdr": 0, "area": "N"},
    "FRIULI-VENEZIA GIULIA": {"lea22": [71.2, 73.3, 75.3], "lea23": [81, 81, 73], "lea24": [88, 85, 75], "mob23": -10.0,  "pdr": 0, "area": "N"},
    "LIGURIA":               {"lea22": [61.4, 86.8, 77.5], "lea23": [54, 85, 80], "lea24": [93, 84, 73], "mob23": -74.4,  "pdr": 0, "area": "N"},
    "EMILIA-ROMAGNA":        {"lea22": [96.1, 95.6, 93.5], "lea23": [97, 89, 92], "lea24": [97, 94, 91], "mob23": 564.9,  "pdr": 0, "area": "N"},
    "TOSCANA":               {"lea22": [86.6, 96.4, 91.2], "lea23": [95, 95, 96], "lea24": [96, 94, 90], "mob23": 47.2,   "pdr": 0, "area": "C"},
    "UMBRIA":                {"lea22": [79.6, 83.9, 84.4], "lea23": [93, 80, 84], "lea24": [95, 82, 77], "mob23": -55.8,  "pdr": 0, "area": "C"},
    "MARCHE":                {"lea22": [91.0, 89.4, 91.3], "lea23": [74, 83, 91], "lea24": [65, 85, 87], "mob23": -54.7,  "pdr": 0, "area": "C"},
    "LAZIO":                 {"lea22": [74.1, 77.6, 81.3], "lea23": [63, 68, 85], "lea24": [81, 75, 81], "mob23": -191.7, "pdr": 1, "area": "C"},
    "ABRUZZO":               {"lea22": [49.3, 62.2, 73.1], "lea23": [54, 45, 83], "lea24": [80, 74, 75], "mob23": -86.9,  "pdr": 1, "area": "S"},
    "MOLISE":                {"lea22": [53.2, 65.4, 74.1], "lea23": [58, 73, 62], "lea24": [70, 62, 60], "mob23": 18.6,   "pdr": 1, "area": "S"},
    "CAMPANIA":              {"lea22": [68.4, 57.5, 76.2], "lea23": [62, 72, 72], "lea24": [61, 80, 68], "mob23": -306.3, "pdr": 1, "area": "S"},
    "PUGLIA":                {"lea22": [76.0, 70.0, 79.7], "lea23": [74, 69, 85], "lea24": [85, 76, 81], "mob23": -253.2, "pdr": 1, "area": "S"},
    "BASILICATA":            {"lea22": [68.1, 64.2, 72.5], "lea23": [68, 52, 69], "lea24": [70, 64, 71], "mob23": -77.9,  "pdr": 0, "area": "S"},
    "CALABRIA":              {"lea22": [36.6, 34.9, 63.8], "lea23": [68, 40, 69], "lea24": [66, 52, 71], "mob23": -326.9, "pdr": 1, "area": "S"},
    "SICILIA":               {"lea22": [47.2, 58.0, 78.4], "lea23": [49, 58, 74], "lea24": [49, 73, 74], "mob23": -246.7, "pdr": 1, "area": "S"},
    "SARDEGNA":              {"lea22": [46.6, 50.5, 69.1], "lea23": [68, 65, 60], "lea24": [81, 65, 66], "mob23": -101.9, "pdr": 0, "area": "S"},
}


def load_window_js(path: pathlib.Path) -> dict:
    txt = path.read_text(encoding="utf-8")
    return json.loads(txt[txt.find("{") : txt.rfind("}") + 1])


def norm_reg_name(reg: str, prov_code: str = "", prov_sigla: str = "") -> str:
    r = (reg or "").strip().upper()
    if prov_code == "021" or prov_sigla == "BZ":
        return "P.A. BOLZANO"
    if prov_code == "022" or prov_sigla == "TN":
        return "P.A. TRENTO"
    if "VALLE" in r and "AOSTA" in r:
        return "VALLE D'AOSTA"
    if "FRIULI" in r:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in r:
        return "EMILIA-ROMAGNA"
    if "TRENTINO" in r:
        return "P.A. TRENTO"
    return r


def classify_siope_code(c: str) -> str | None:
    """Classify a SIOPE SAN expenditure code into economic buckets.
    Returns None for pure pass-through / treasury / intra-SSN transfers / taxes."""
    if not c:
        return None
    # Exclude treasury advances repayment (8100), pass-through / deposits (7xxx, 99xx),
    # intra-SSN transfers (4101-4112), VAT/IRAP/IRES (54xx, 5102)
    p2 = c[:2]
    if p2 in ("11", "12", "13", "14", "15"):
        return "pers"
    if c in ("2101", "2102", "2104"):
        return "farm"
    if c in ("2105", "2106", "2107", "2108", "2109", "2112"):
        return "disp"
    if c in ("2103", "2110", "2111") or p2 == "22":
        return "other_op"
    if c in ("3109", "3112", "3115", "3118", "3121", "3124", "3127", "3130", "3133"):
        return "priv"
    if c == "3136":
        return "gett"
    if c in ("3101", "3102", "3103", "3104", "3105", "3106", "3107", "3108"):
        return "conv"
    if p2 in ("31", "32", "52") or c in ("5501", "5502", "5503", "5504", "5505", "5508", "5598"):
        return "other_op"
    if c == "5597":
        return "risarc"
    if c in ("5304", "5306"):
        return "mora"
    if p2 in ("61", "62"):
        return "inv"
    return None


def main() -> None:
    # 1. Resident population per 21 Regions / P.A. from app/data.js
    app_data = load_window_js(APP_DIR / "data.js")
    pop_by_reg: dict[str, int] = defaultdict(int)
    for m in app_data.get("comuni", []):
        rk = norm_reg_name(m.get("reg", ""), "", m.get("sigla", ""))
        pop_by_reg[rk] += int(m.get("pop") or 0)

    # 2. Load MEF-RGS PCC + ANAC Radar lookups by 11-digit CF
    pf = load_window_js(APP_DIR / "public_finance.js")
    pcc_by_cf: dict[str, dict] = {}
    for x in pf.get("macro", []):
        cf = str(x.get("cf") or "").strip()
        if cf:
            pcc_by_cf[cf] = x
    for cf, arr in (pf.get("pccByCf") or {}).items():
        if cf not in pcc_by_cf and isinstance(arr, list) and len(arr) >= 5:
            pcc_by_cf[cf] = {"tmp25": arr[0], "tmr25": arr[1], "deb25": arr[2], "tmr24": arr[3], "deb24": arr[4]}

    ar = load_window_js(APP_DIR / "anac_radar.js")
    anac_by_cf: dict[str, dict] = {}
    for e in ar.get("entities", []):
        cf = str(e.get("cf") or "").strip()
        if cf:
            anac_by_cf[cf] = e

    # 3. Parse SIOPE_ANAGRAFICHE.zip (provinces -> 21 Regions, health provider entities)
    prov_to_reg: dict[str, str] = {}
    prov_to_name: dict[str, str] = {}
    erog_meta: dict[str, dict] = {}  # siope_id -> {cf, name, sub, reg, prov}
    with zipfile.ZipFile(SIOPE_BULK / "SIOPE_ANAGRAFICHE.zip") as z:
        rp_fn = [n for n in z.namelist() if "REG_PROV" in n][0]
        for row in csv.reader(io.TextIOWrapper(z.open(rp_fn), "utf-8", errors="replace")):
            if len(row) >= 5:
                prov_to_reg[row[3]] = norm_reg_name(row[2], row[3])
                prov_to_name[row[3]] = row[4]

        ae_fn = [n for n in z.namelist() if "ANAG_ENTI_SIOPE" in n][0]
        for row in csv.reader(io.TextIOWrapper(z.open(ae_fn), "utf-8", errors="replace")):
            if len(row) >= 9 and row[8] in EROG_SUBCOMPS:
                sid = row[0]
                cf = re.sub(r"\D+", "", row[3] or "")
                # Strict GDPR: only 11-digit legal entities (or keep empty if non-11)
                cf = cf if len(cf) == 11 else ""
                pcode = row[6]
                reg = prov_to_reg.get(pcode, "")
                # Keep latest record per siope_id (end_date 9999-12-31 preferred)
                prev = erog_meta.get(sid)
                if not prev or row[2] == "9999-12-31":
                    erog_meta[sid] = {
                        "sid": sid,
                        "cf": cf,
                        "name": (row[4] or "").strip(),
                        "sub": row[8],
                        "reg": reg,
                        "prov": prov_to_name.get(pcode, ""),
                    }

    print(f"Loaded {len(erog_meta)} SIOPE health provider records across {len(set(x['reg'] for x in erog_meta.values() if x['reg']))} regions.")

    # 4. Scan SIOPE_USCITE.2019..2025.zip
    yearly_nat = []
    ent_yr: dict[int, dict[str, dict[str, float]]] = {}

    for yr in YEARS:
        zp = SIOPE_BULK / f"SIOPE_USCITE.{yr}.zip"
        if not zp.exists():
            continue
        nat = defaultdict(float)
        by_ent: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
        with zipfile.ZipFile(zp) as z:
            fn = z.namelist()[0]
            for row in csv.reader(io.TextIOWrapper(z.open(fn), "utf-8", errors="replace")):
                if not row or row[0] not in erog_meta:
                    continue
                sid = row[0]
                code = row[3]
                try:
                    val = float(row[4]) / 100.0
                except Exception:
                    continue
                b = classify_siope_code(code)
                if b:
                    nat[b] += val
                    by_ent[sid][b] += val
                    if b != "inv":
                        nat["opTot"] += val
                        by_ent[sid]["opTot"] += val
                if code == "3121":
                    nat["psic"] += val
                    by_ent[sid]["psic"] += val
                if code == "8100":
                    nat["ant"] += val
                    by_ent[sid]["ant"] += val
        ent_yr[yr] = by_ent
        yearly_nat.append({
            "y": yr,
            "opTot": round(nat["opTot"] / 1e9, 2),
            "pers": round(nat["pers"] / 1e9, 2),
            "farm": round(nat["farm"] / 1e9, 2),
            "disp": round(nat["disp"] / 1e9, 2),
            "priv": round(nat["priv"] / 1e9, 2),
            "gett": round(nat["gett"] / 1e6, 1),
            "psic": round(nat["psic"] / 1e6, 1),
            "risarc": round(nat["risarc"] / 1e6, 1),
            "mora": round(nat["mora"] / 1e6, 1),
            "conv": round(nat["conv"] / 1e9, 2),
            "inv": round(nat["inv"] / 1e9, 2),
        })
        print(f"  {yr}: active={len(by_ent)} | opTot=€{nat['opTot']/1e9:.2f}B | priv=€{nat['priv']/1e9:.2f}B | gett=€{nat['gett']/1e6:.1f}M | risarc=€{nat['risarc']/1e6:.1f}M")

    # 5. Aggregate per-entity (group by CF when multiple SIOPE IDs share same legal entity, else sid)
    e25 = ent_yr.get(2025, {})
    e24 = ent_yr.get(2024, {})
    e21 = ent_yr.get(2021, {})

    grouped: dict[str, dict] = {}
    for sid, b25 in e25.items():
        if b25.get("opTot", 0) < 1_000_000:
            continue
        em = erog_meta[sid]
        key = em["cf"] or f"SID_{sid}"
        g = grouped.get(key)
        if not g:
            g = {
                "cf": em["cf"],
                "n": em["name"],
                "sub": em["sub"],
                "r": em["reg"],
                "pr": em["prov"],
                "op25": 0.0, "op24": 0.0, "pers": 0.0, "farm": 0.0, "disp": 0.0,
                "priv": 0.0, "gett": 0.0, "gett21": 0.0, "psic": 0.0,
                "risarc": 0.0, "mora": 0.0, "conv": 0.0, "inv": 0.0,
            }
            grouped[key] = g
        # Prefer cleaner official ASL/AO name over "GESTIONE ..."
        if g["sub"].startswith("GESTIONI") and not em["sub"].startswith("GESTIONI"):
            g["n"] = em["name"]
            g["sub"] = em["sub"]
        for k in ("pers", "farm", "disp", "priv", "gett", "psic", "risarc", "mora", "conv", "inv"):
            g[k] += b25.get(k, 0.0)
        g["op25"] += b25.get("opTot", 0.0)
        g["op24"] += e24.get(sid, {}).get("opTot", 0.0)
        g["gett21"] += e21.get(sid, {}).get("gett", 0.0)

    SUB_LABEL = {
        "ASL": "ASL / AUSL / ASP / ATS",
        "GESTIONI": "ASL / Gestione Sanitaria",
        "AZ_OSPEDALIERE": "Azienda Ospedaliera / ASST",
        "GESTIONI_AZ_OSP": "Azienda Ospedaliera",
        "POLICLINICI_UN": "Policlinico Universitario",
        "GESTIONI_POL_UN": "Policlinico Universitario",
        "GESTIONI_IRCCS": "IRCCS Pubblico",
        "AG_REG_SAN": "Agenzia / Centrale Sanitaria",
        "CENTRALI_ACQUIS": "Centrale Acquisti Sanità",
    }

    entities_out = []
    reg_agg: dict[str, dict] = defaultdict(lambda: defaultdict(float))
    reg_cnt: dict[str, int] = defaultdict(int)
    reg_tmr_w: dict[str, list[tuple[float, float]]] = defaultdict(list)

    for g in grouped.values():
        cf = g["cf"]
        pcc = pcc_by_cf.get(cf, {})
        anac = anac_by_cf.get(cf, {})
        tmr25 = pcc.get("tmr25")
        deb25 = pcc.get("deb25")
        anac_eur = anac.get("eur", 0) or 0
        anac_cnt = anac.get("cnt", 0) or 0
        anac_sc = anac.get("sc", 0) or 0
        anac_dir = anac.get("dPct", 0) or 0

        op25 = g["op25"]
        priv_pct = round(100.0 * g["priv"] / op25, 1) if op25 > 0 else 0.0
        gett_pct = round(100.0 * g["gett"] / max(g["pers"], 1.0), 2) if g["pers"] > 0 else 0.0
        gett_d21 = round(100.0 * (g["gett"] - g["gett21"]) / g["gett21"], 0) if g["gett21"] >= 50_000 else None

        # Composite healthcare financial/operational stress score (0-10)
        score = 0.0
        if tmr25 is not None and tmr25 >= 15:
            score += min(3.0, tmr25 / 25.0)
        if deb25 is not None and deb25 >= 10_000_000:
            score += min(2.5, (deb25 / 1e6) / 40.0)
        if g["gett"] >= 3_000_000 or gett_pct >= 2.5:
            score += min(2.0, (g["gett"] / 5e6) + (gett_pct / 4.0))
        if g["risarc"] >= 3_000_000:
            score += min(1.5, g["risarc"] / 8e6)
        if g["mora"] >= 1_000_000:
            score += min(1.0, g["mora"] / 3e6)
        if anac_sc >= 6:
            score += min(1.5, anac_sc / 8.0)
        score = round(min(10.0, score), 1)

        rec = {
            "cf": cf,
            "n": g["n"],
            "t": SUB_LABEL.get(g["sub"], g["sub"]),
            "r": g["r"],
            "pr": g["pr"],
            "op25": round(op25),
            "pers": round(g["pers"]),
            "farm": round(g["farm"] + g["disp"]),
            "priv": round(g["priv"]),
            "privP": priv_pct,
            "gett": round(g["gett"]),
            "gettP": gett_pct,
            "gettD21": int(gett_d21) if gett_d21 is not None else None,
            "psic": round(g["psic"]),
            "ris": round(g["risarc"]),
            "mora": round(g["mora"]),
            "inv": round(g["inv"]),
            "tmr": round(tmr25, 1) if tmr25 is not None else None,
            "deb": round(deb25) if deb25 is not None else None,
            "aEur": round(anac_eur),
            "aCnt": int(anac_cnt),
            "aDir": round(anac_dir, 1),
            "aSc": int(anac_sc),
            "sc": score,
        }
        entities_out.append(rec)

        rk = g["r"]
        if rk in OFFICIAL_REG_HEALTH:
            reg_cnt[rk] += 1
            for k in ("op25", "pers", "farm", "disp", "priv", "gett", "psic", "risarc", "mora", "conv", "inv"):
                reg_agg[rk][k] += g[k]
            if deb25:
                reg_agg[rk]["deb25"] += deb25
            if anac_eur:
                reg_agg[rk]["anacEur"] += anac_eur
            if tmr25 is not None:
                reg_tmr_w[rk].append((tmr25, op25))

    entities_out.sort(key=lambda x: (-x["sc"], -x["op25"]))

    # 6. Build all 21 Regions / Autonomous Provinces benchmark table
    regions_out = []
    for rk, off in OFFICIAL_REG_HEALTH.items():
        pop = max(pop_by_reg.get(rk, 0), 1)
        ra = reg_agg[rk]
        l24 = off["lea24"]
        l23 = off["lea23"]
        l22 = off["lea22"]
        avg24 = round(sum(l24) / 3.0, 1)
        avg23 = round(sum(l23) / 3.0, 1)
        avg22 = round(sum(l22) / 3.0, 1)
        ok24 = 1 if min(l24) >= 60 else 0
        ok23 = 1 if min(l23) >= 60 else 0
        ok22 = 1 if min(l22) >= 60 else 0
        mob_mln = off["mob23"]
        mob_pc = round((mob_mln * 1e6) / pop, 1)

        op_tot = ra["op25"]
        op_pc = round(op_tot / pop) if op_tot > 0 else 0
        priv_pct = round(100.0 * ra["priv"] / op_tot, 1) if op_tot > 0 else 0.0
        gett_pc = round(ra["gett"] / pop, 1)
        deb_pc = round(ra["deb25"] / pop, 1)
        tmr_list = reg_tmr_w.get(rk, [])
        tmr_avg = round(sum(t * w for t, w in tmr_list) / sum(w for _, w in tmr_list), 1) if tmr_list else None

        regions_out.append({
            "r": rk,
            "area": off["area"],
            "pop": pop,
            "pdr": off["pdr"],
            "l24": l24,
            "l23": l23,
            "l22": l22,
            "leaAvg": avg24,
            "leaDelta": round(avg24 - avg23, 1),
            "leaDelta22": round(avg24 - avg22, 1),
            "ok24": ok24,
            "ok23": ok23,
            "ok22": ok22,
            "mobM": mob_mln,
            "mobPc": mob_pc,
            "nEnt": reg_cnt[rk],
            "opM": round(op_tot / 1e6, 1),
            "opPc": op_pc,
            "persM": round(ra["pers"] / 1e6, 1),
            "farmM": round((ra["farm"] + ra["disp"]) / 1e6, 1),
            "privM": round(ra["priv"] / 1e6, 1),
            "privP": priv_pct,
            "gettM": round(ra["gett"] / 1e6, 1),
            "gettPc": gett_pc,
            "psicM": round(ra["psic"] / 1e6, 1),
            "risM": round(ra["risarc"] / 1e6, 1),
            "moraM": round(ra["mora"] / 1e6, 1),
            "debM": round(ra["deb25"] / 1e6, 1),
            "debPc": deb_pc,
            "tmr": tmr_avg,
            "anacM": round(ra["anacEur"] / 1e6, 1),
        })

    regions_out.sort(key=lambda x: (x["ok24"], x["leaAvg"]))

    tot_ok24 = sum(r["ok24"] for r in regions_out)
    tot_ok23 = sum(r["ok23"] for r in regions_out)
    avg_lea24 = round(sum(r["leaAvg"] for r in regions_out) / len(regions_out), 1)
    y25 = yearly_nat[-1] if yearly_nat else {}

    payload = {
        "meta": {
            "source": "Ministero della Salute (NSG-LEA 2022–2024 & Mobilità 2023) · Banca d'Italia SIOPE Sanità 2017–2025 · MEF-RGS PCC · ANAC BDNCP",
            "regionsCount": len(regions_out),
            "entitiesCount": len(entities_out),
            "leaOk24": tot_ok24,
            "leaOk23": tot_ok23,
            "leaAvg24": avg_lea24,
            "pdrCount": sum(r["pdr"] for r in regions_out),
            "mobTotalMld": 5.15,
            "op25Mld": y25.get("opTot", 0),
            "priv25Mld": y25.get("priv", 0),
            "gett25Mln": y25.get("gett", 0),
            "psic25Mln": y25.get("psic", 0),
            "risarc25Mln": y25.get("risarc", 0),
            "mora25Mln": y25.get("mora", 0),
            "deb25Mld": round(sum(r["debM"] for r in regions_out) / 1000.0, 2),
        },
        "yearly": yearly_nat,
        "regions": regions_out,
        "entities": entities_out,
    }

    js = "window.SANITA_LEA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    OUT_JS.write_text(js, encoding="utf-8")

    # GDPR 0-CF verification
    cf_pat = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
    cf_hits = cf_pat.findall(js)
    print(f"\nWrote {OUT_JS} ({len(js)/1024:.1f} KB) | regions={len(regions_out)} | entities={len(entities_out)} | GDPR_CF_HITS={len(cf_hits)}")
    print("META:", payload["meta"])
    if cf_hits:
        raise SystemExit(f"GDPR GATE FAILED: {cf_hits[:5]}")


if __name__ == "__main__":
    main()
