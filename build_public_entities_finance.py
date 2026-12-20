"""
Costruisce app/public_finance.js (window.PUBLIC_FINANCE) integrando:
1. Gestioni Commissariali / OSL Dissesto Comuni (SIOPE GESTIONI_CO_COM, 291 enti)
   abbinate per Codice Fiscale ai 7.896 Comuni
2. MEF-RGS PCC 2025/2024 (Tempi di pagamento TMP/TMR + Stock Debito commerciale scaduto)
   su TUTTI gli enti pubblici italiani (ASL, Ospedali, Regioni, Province, Citta Metr.,
   Ministeri, Universita, Altri Enti) abbinati tramite IndicePA (Codice_IPA <-> CF)
3. Bilanci SIOPE 2025 (Entrate, Uscite, Anticipazioni scoperte L1, Opacita n.a.c. %,
   Contenziosi 2025) su TUTTE le Regioni, ASL, Aziende Ospedaliere, Province,
   Citta Metropolitane, Universita e Unioni di Comuni (da SIOPE_USCITE/ENTRATE.2025.zip)
"""
import csv
import io
import json
import os
import re
import time
import unicodedata
import zipfile
from collections import defaultdict

import openpyxl

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
BULK_DIR = os.path.join(BASE_DIR, "data", "siope_bulk")
PCC_DIR = os.path.join(BASE_DIR, "data", "pcc")
PUB_DIR = os.path.join(BASE_DIR, "data", "public_entities")
APP_DIR = os.path.join(BASE_DIR, "app")

t0 = time.time()


def to_float(v):
    if v is None or v == "" or v == "-":
        return None
    try:
        return float(v)
    except Exception:
        return None


def norm_name(s):
    s = unicodedata.normalize("NFD", str(s or "").lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"\([^)]*\)\s*$", "", s).strip()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def norm_reg_ipa(r):
    u = (r or "").upper().strip()
    if "VALLE D" in u or "AOSTA" in u: return "VALLE D'AOSTA"
    if "TRENTINO" in u or "TRENTO" in u or "BOLZANO" in u: return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in u: return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in u: return "EMILIA-ROMAGNA"
    return u or "NAZIONALE / CENTRALE"


# ============================================================================
# 1. Load Comuni CF/ISTAT map & ANAC Radar entities FIRST (for exact Region/Prov)
# ============================================================================
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as f:
    raw = f.read()
app_data = json.loads(raw[raw.index("{") : raw.rindex("}") + 1])
comune_by_cf = {}
reg_prov_by_ist = {}
for m in app_data["comuni"]:
    cf = (m.get("cf") or "").strip()
    if cf:
        comune_by_cf[cf] = m
        if cf.isdigit():
            comune_by_cf[cf.zfill(11)] = m
    ist = (m.get("ist") or "").strip().zfill(6)
    if ist:
        reg_prov_by_ist[ist] = (m["reg"], m["sigla"] or m["prov"])

with open(os.path.join(APP_DIR, "anac_radar.js"), encoding="utf-8") as f:
    araw = f.read()
anac_radar = json.loads(araw[araw.index("{") : araw.rindex("}") + 1])
anac_ent_by_cf = {}
for e in anac_radar["entities"]:
    cf = e["cf"].strip()
    anac_ent_by_cf[cf] = e
    if cf.isdigit():
        anac_ent_by_cf[cf.zfill(11)] = e

# ============================================================================
# 2. Load IndicePA (Codice_IPA <-> Codice Fiscale + exact Regione/Prov via ISTAT)
# ============================================================================
print("1. Loading IndicePA official registry (IPA <-> CF)...", flush=True)
cf_by_ipa = {}
ipa_info_by_cf = {}
ipa_csv = os.path.join(PUB_DIR, "indicepa_amministrazioni.csv")
with open(ipa_csv, encoding="utf-8", errors="replace", newline="") as f:
    for r in csv.DictReader(f):
        ipa = (r.get("Codice_IPA") or "").strip().lower()
        cf = (r.get("Codice_fiscale_ente") or "").strip().upper()
        if cf.isdigit() and len(cf) < 11:
            cf = cf.zfill(11)
        if ipa and cf:
            cf_by_ipa[ipa] = cf
        if cf and cf not in ipa_info_by_cf:
            cist = (r.get("Codice_comune_ISTAT") or "").strip().zfill(6)
            rp = reg_prov_by_ist.get(cist)
            ipa_info_by_cf[cf] = {
                "ipa": ipa,
                "name": (r.get("Denominazione_ente") or "").strip(),
                "reg": rp[0] if rp else "",
                "prov": rp[1] if rp else "",
                "cat": (r.get("Codice_Categoria") or "").strip(),
                "liq": (r.get("Ente_in_liquidazione") or "").strip().upper() == "S",
                "web": (r.get("Sito_istituzionale") or "").strip(),
            }
print(f"   Loaded {len(cf_by_ipa):,} IPA->CF mappings ({len(ipa_info_by_cf):,} unique CFs)", flush=True)


# ============================================================================
# 3. Parse ALL non-Comune MEF-RGS PCC 2025 & 2024 (Tempi + Debito scaduto)
# ============================================================================
print("2. Parsing ALL-PA MEF-RGS PCC Excel files (ASL, Regioni, Province, Ministeri, Altri)...", flush=True)


def parse_pcc_tempi_all(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    by_cf = {}
    by_ipa = {}
    for r in ws.iter_rows(min_row=4, values_only=True):
        if not r or len(r) < 10:
            continue
        tip = str(r[9] or "").strip().upper()
        if tip == "COMUNI":
            continue
        label = str(r[0] or "").strip()
        m_code = re.search(r"\(([^()]+)\)\s*$", label)
        ipa = m_code.group(1).strip().lower() if m_code else ""
        cf = cf_by_ipa.get(ipa, "")
        dov = to_float(r[4]) or 0.0
        tmp = to_float(r[6])
        tmr = to_float(r[7])
        pct = to_float(r[8])
        rec = {
            "ipa": ipa,
            "cf": cf,
            "label": re.sub(r"\s*\([^()]+\)\s*$", "", label).strip(),
            "tip": tip,
            "dov": round(dov),
            "tmp": round(tmp, 1) if tmp is not None else None,
            "tmr": round(tmr, 1) if tmr is not None else None,
            "pct": round(pct * 100.0, 1) if pct is not None else None,
        }
        if ipa:
            by_ipa[ipa] = rec
        if cf:
            # Keep largest dov if multiple IPA units share CF
            if cf not in by_cf or rec["dov"] > by_cf[cf]["dov"]:
                by_cf[cf] = rec
    wb.close()
    return by_cf, by_ipa


def parse_pcc_debito_all(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    by_cf = defaultdict(lambda: [0, 0])
    by_ipa = {}
    for r in ws.iter_rows(min_row=2, values_only=True):
        if not r or len(r) < 3 or not r[0]:
            continue
        ipa = str(r[1] or "").strip().lower()
        imp = to_float(r[2])
        if imp is None:
            continue
        note_s = str(r[3] or "").lower() if len(r) >= 4 else ""
        nc = 2 if "calcolat" in note_s else 1
        by_ipa[ipa] = (round(imp), nc)
        cf = cf_by_ipa.get(ipa)
        if cf:
            by_cf[cf][0] += round(imp)
            by_cf[cf][1] = max(by_cf[cf][1], nc)
    wb.close()
    return dict(by_cf), by_ipa


pt25_cf, pt25_ipa = parse_pcc_tempi_all(os.path.join(PCC_DIR, "pcc_tempi_2025.xlsx"))
pt24_cf, pt24_ipa = parse_pcc_tempi_all(os.path.join(PCC_DIR, "pcc_tempi_2024.xlsx"))
pd25_cf, pd25_ipa = parse_pcc_debito_all(os.path.join(PCC_DIR, "pcc_debito_2025.xlsx"))
pd24_cf, pd24_ipa = parse_pcc_debito_all(os.path.join(PCC_DIR, "pcc_debito_2024.xlsx"))

print(f"   Non-Comune PCC 2025 matched to CF: {len(pt25_cf):,} tempi, {len(pd25_cf):,} debito", flush=True)


# ============================================================================
# 4. Extract 2025 SIOPE Cash Flows for Major Non-Comune Entities + OSL Comuni
# ============================================================================
print("3. Extracting 2025 SIOPE budgets for ASL, Ospedali, Regioni, Province, Atenei & OSL Comuni...", flush=True)
anag_zip = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ANAGRAFICHE.zip"))
e_mem = [n for n in anag_zip.namelist() if "ANAG_ENTI_SIOPE" in n][0]
u_mem = [n for n in anag_zip.namelist() if "ANAG_CODGEST_USCITE" in n][0]

u_desc = {}
with anag_zip.open(u_mem) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) >= 3 and r[1].strip() == "PRO":
            u_desc[r[0].strip()] = r[2].strip()
nac_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.03.") and ("n.a.c." in d.lower() or "non altrimenti" in d.lower())}
cont_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.") and any(k in d.lower() for k in ["risarciment", "contenzios", "liti", "arbitrag", "spese legali"])}

MACRO_SIOPE_TYPES = {
    "ASL": "SANITA / ASL",
    "AZ_OSPEDALIERE": "SANITA / ASL",
    "REGIONE": "REGIONE / PROV. AUT.",
    "PROVINCIA": "PROVINCIA / CITTA METR.",
    "CITTA_METROPOLIT": "PROVINCIA / CITTA METR.",
    "ATENEO": "UNIVERSITA / SCUOLA",
    "UNIONE_COMUNI": "UNIONE COMUNI",
    "CAM_COMMERCIO": "CAMERA COMMERCIO",
}

siope_cod_info = {}  # cod_ente -> (cf, name, cat_label, is_osl)
osl_cod_to_com = {}  # cod_ente -> (comune_id, osl_name)

with anag_zip.open(e_mem) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
        if len(r) < 9 or r[2].strip() < "2025-01-01":
            continue
        cod = r[0].strip()
        cf = r[3].strip().upper()
        if cf.isdigit() and len(cf) < 11:
            cf = cf.zfill(11)
        nm = r[4].strip()
        tp = r[8].strip()
        if tp == "GESTIONI_CO_COM":
            cm = comune_by_cf.get(cf)
            if cm:
                osl_cod_to_com[cod] = (cm["id"], nm)
                siope_cod_info[cod] = (cf, nm, "OSL", True)
        elif tp in MACRO_SIOPE_TYPES:
            siope_cod_info[cod] = (cf, nm, MACRO_SIOPE_TYPES[tp], False)

print(f"   Tracked {len(siope_cod_info):,} non-Comune SIOPE codes (incl. {len(osl_cod_to_com)} active OSL/Commissariali Comuni)", flush=True)

# Accumulate 2025 SIOPE in cents: [totU, totE, u1, e7, u5, nac, cont]
s_acc = {cod: [0] * 7 for cod in siope_cod_info}

with zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_USCITE.2025.zip")) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            a = s_acc.get(cod)
            if a is None:
                continue
            cg = r[3]
            imp = int(r[4])
            a[0] += imp
            if cg.startswith("1."):
                a[2] += imp
                if cg in nac_codes: a[5] += imp
                if cg in cont_codes: a[6] += imp
            elif cg.startswith("5."):
                a[4] += imp

with zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ENTRATE.2025.zip")) as z:
    with z.open(z.namelist()[0]) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            cod = r[0]
            a = s_acc.get(cod)
            if a is None:
                continue
            cg = r[3]
            imp = int(r[4])
            a[1] += imp
            if cg.startswith("7."):
                a[3] += imp

# Aggregate OSL by comuneId
osl_by_comune = {}
for cod, (cid, nm) in osl_cod_to_com.items():
    a = s_acc[cod]
    totU = round(a[0] / 100)
    totE = round(a[1] / 100)
    if cid not in osl_by_comune or totU > osl_by_comune[cid][2]:
        osl_by_comune[cid] = [nm, totE, totU]

# Aggregate non-OSL SIOPE by CF (since an ASL or Regione can have 1+ sub-codes)
siope_by_cf = defaultdict(lambda: {"name": "", "cat": "", "totU": 0, "totE": 0, "u1": 0, "e7": 0, "u5": 0, "nac": 0, "cont": 0})
for cod, (cf, nm, cat, is_osl) in siope_cod_info.items():
    if is_osl:
        continue
    a = s_acc[cod]
    if a[0] == 0 and a[1] == 0:
        continue
    rec = siope_by_cf[cf]
    if not rec["name"] or len(nm) < len(rec["name"]):
        rec["name"] = nm
    rec["cat"] = cat
    rec["totU"] += round(a[0] / 100)
    rec["totE"] += round(a[1] / 100)
    rec["u1"] += round(a[2] / 100)
    rec["e7"] += round(a[3] / 100)
    rec["u5"] += round(a[4] / 100)
    rec["nac"] += round(a[5] / 100)
    rec["cont"] += round(a[6] / 100)


# ============================================================================
# 5. Build Unified Non-Municipal Public Finance Table (ASL, Regioni, Province,
#    Citta Metr., Ministeri, Universita, Unioni Comuni) + pccByCf for Radar
# ============================================================================
pcc_by_cf = {}  # for ANY entity in ANAC_RADAR.entities (non-Comune)
for e in anac_radar["entities"]:
    cf = e["cf"].strip()
    cf11 = cf.zfill(11) if cf.isdigit() else cf
    t25 = pt25_cf.get(cf) or pt25_cf.get(cf11)
    t24 = pt24_cf.get(cf) or pt24_cf.get(cf11)
    d25 = pd25_cf.get(cf) or pd25_cf.get(cf11)
    d24 = pd24_cf.get(cf) or pd24_cf.get(cf11)
    if t25 or d25:
        pcc_by_cf[cf] = [
            t25["tmp"] if t25 else None,
            t25["tmr"] if t25 else None,
            t25["pct"] if t25 else None,
            d25[0] if d25 else None,
            t24["tmp"] if t24 else None,
            t24["tmr"] if t24 else None,
            d24[0] if d24 else None,
            d25[1] if d25 else 0,
        ]

# Unified macroEntities list (all Regioni, ASL/Ospedali, Province/Citta Metr., Ministeri, Universita)
PCC_TIP_MAP = {
    "ENTI SANITARI LOCALI": "SANITA / ASL",
    "REGIONI E PROVINCE AUTONOME": "REGIONE / PROV. AUT.",
    "PROVINCE": "PROVINCIA / CITTA METR.",
    "CITTA' METROPOLITANE": "PROVINCIA / CITTA METR.",
    "MINISTERI E PCM": "STATO / MINISTERI",
}

macro_cfs = set(siope_by_cf.keys())
for cf, rec in pt25_cf.items():
    if rec["tip"] in PCC_TIP_MAP:
        macro_cfs.add(cf)

macro_entities = []
nat_pcc_noncom_deb = 0
nat_pcc_sanita_deb = 0
nat_pcc_late_noncom = 0

for cf in macro_cfs:
    s = siope_by_cf.get(cf)
    t25 = pt25_cf.get(cf)
    t24 = pt24_cf.get(cf)
    d25 = pd25_cf.get(cf)
    d24 = pd24_cf.get(cf)
    info = ipa_info_by_cf.get(cf, {})
    an = anac_ent_by_cf.get(cf)

    # Determine category
    cat = (
        (PCC_TIP_MAP.get(t25["tip"]) if t25 else None)
        or (s["cat"] if s else None)
        or "ALTRO ENTE"
    )
    if cat in ("UNIONE COMUNI", "CAMERA COMMERCIO") and (not d25 or d25[0] < 100000) and (not t25 or (t25["tmr"] or 0) < 10) and (not s or s["totU"] < 5000000):
        continue

    name = (info.get("name") or (s["name"] if s else "") or (t25["label"] if t25 else cf))[:75]
    reg = info.get("reg") or (an["r"] if an else "NAZIONALE / CENTRALE")
    prov = info.get("prov") or (an["p"] if an else "")

    totU = s["totU"] if s else 0
    totE = s["totE"] if s else 0
    l1 = max(0, s["e7"] - s["u5"]) if s else 0
    if l1 <= 1000:
        l1 = 0
    nacPct = round(100.0 * s["nac"] / max(s["u1"], 1), 1) if (s and s["u1"] > 0) else 0.0
    cont = s["cont"] if s else 0

    tmp25 = t25["tmp"] if t25 else None
    tmr25 = t25["tmr"] if t25 else None
    pct25 = t25["pct"] if t25 else None
    deb25 = d25[0] if d25 else None
    deb_note = d25[1] if d25 else 0
    tmr24 = t24["tmr"] if t24 else None
    deb24 = d24[0] if d24 else None

    if deb25 and deb25 > 0:
        nat_pcc_noncom_deb += deb25
        if cat == "SANITA / ASL":
            nat_pcc_sanita_deb += deb25
    if tmr25 is not None and tmr25 >= 15:
        nat_pcc_late_noncom += 1

    # Risk score combining PCC + SIOPE + ANAC
    risk = 0
    if tmr25 is not None and tmr25 >= 30: risk += 4
    elif tmr25 is not None and tmr25 >= 15: risk += 2
    elif tmr25 is not None and tmr25 > 0: risk += 1
    if deb25 is not None and deb25 >= 20000000: risk += 3
    elif deb25 is not None and deb25 >= 5000000: risk += 2
    elif deb25 is not None and deb25 >= 1000000: risk += 1
    if l1 > 0: risk += 3
    if nacPct >= 20.0: risk += 1
    if an and an["sc"] >= 6: risk += 2

    macro_entities.append({
        "cf": cf, "n": name, "t": cat, "r": reg, "p": prov,
        "totU": totU, "totE": totE, "l1": l1, "nacPct": nacPct, "cont": cont,
        "tmp25": tmp25, "tmr25": tmr25, "pct25": pct25, "deb25": deb25, "debNote": deb_note,
        "tmr24": tmr24, "deb24": deb24,
        "anacSc": an["sc"] if an else 0, "anacMask": an["mask"] if an else 0,
        "risk": risk,
    })

macro_entities.sort(key=lambda x: (x["risk"], x["deb25"] or 0, x["tmr25"] or -999, x["totU"]), reverse=True)

meta = {
    "oslComuniCount": len(osl_by_comune),
    "macroCount": len(macro_entities),
    "pccMatchedAnacEntities": len(pcc_by_cf),
    "macroDeb25Tot": nat_pcc_noncom_deb,
    "sanitaDeb25Tot": nat_pcc_sanita_deb,
    "macroLateGe15": nat_pcc_late_noncom,
}

out_obj = {
    "meta": meta,
    "oslByComune": osl_by_comune,
    "pccByCf": pcc_by_cf,
    "macro": macro_entities,
}

out_js = os.path.join(APP_DIR, "public_finance.js")
with open(out_js, "w", encoding="utf-8") as f:
    f.write("window.PUBLIC_FINANCE = ")
    json.dump(out_obj, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

print(f"\nDONE in {time.time()-t0:.1f}s -> {out_js} ({os.path.getsize(out_js)/1e6:.2f} MB)", flush=True)
print("META:", json.dumps(meta, indent=2))
print("\n=== TOP 10 ASL / REGIONI / PROVINCE / MINISTERI PER DEBITO SCADUTO PCC 31/12/2025 ===")
for x in sorted(macro_entities, key=lambda r: r["deb25"] or 0, reverse=True)[:10]:
    print(f"  [{x['t']:20s}] {x['n'][:42]:42s} ({x['r'][:15]}): Deb. EUR {x['deb25'] or 0:>13,d} | TMR {x['tmr25']}gg | SIOPE U {x['totU']:,}")
print("\n=== TOP 10 ASL / ENTI PER RITARDO PAGAMENTO FORNITORI (TMR 2025) ===")
for x in sorted([r for r in macro_entities if r["tmr25"] is not None], key=lambda r: r["tmr25"], reverse=True)[:10]:
    print(f"  [{x['t']:20s}] {x['n'][:42]:42s} ({x['r'][:15]}): TMP {x['tmp25']}gg | TMR +{x['tmr25']}gg | Deb. EUR {x['deb25'] or 0:>12,d}")
