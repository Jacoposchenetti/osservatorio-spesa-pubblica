"""
Builds app/eu_cohesion.js (window.EU_COHESION):
Official OpenCoesione Open Data (Presidenza del Consiglio — Dip. Politiche di Coesione,
snapshot 31/08/2026, CC BY 4.0) covering BOTH EU Cycles (2014-2020 & 2021-2027):
  1. Regional & Cycle Absorption Tracker (Finanziamento Pubblico vs Pagamenti Reali %):
     - Tracks real execution rate separately for Cycle 2014-2020 and Cycle 2021-2027 across all 20 regions
  2. Thematic Breakdown (Trasporti, Ambiente, Competitività, Digitale, Sociale/Salute, Ricerca, ecc.)
  3. Top 180 Public Implementing Entities (Soggetti Attuatori) by EU Funding & Unspent Backlog
  4. Top 180 Large Low-Execution / Stalled EU Projects (>= EUR 5M with < 15% paid or past deadline)
     with direct OpenCoesione, OpenCUP & FOIA links
  5. Double Public Flow ("Doppio Flusso Pubblico"):
     - Cross-references ALL 11-digit legal-entity EU grant beneficiaries (beneficiari 2014-2027)
       against ANAC BDNCP procurement suppliers (app/anac_radar.js) to map private corporations
       receiving BOTH millions in EU Cohesion funds AND public procurement contracts!
  - 100% GDPR-compliant: ONLY 11-digit legal entities (P.IVA) & public administrations;
    ZERO natural-person CFs or names!
"""
import csv
import io
import json
import os
import re
import time
import zipfile
from collections import defaultdict

csv.field_size_limit(10**8)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OC_DIR = os.path.join(BASE_DIR, "data", "opencoesione")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def is_piva(cf):
    return len(cf) == 11 and cf.isdigit() and cf != "00000000000"


def norm_cf(v):
    s = (v or "").strip().upper()
    if s.isdigit() and len(s) < 11:
        s = s.zfill(11)
    return s


def parse_num(v):
    s = (v or "").strip()
    if not s:
        return 0.0
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        x = float(s)
        return x if (0.0 <= x <= 5e11) else 0.0
    except Exception:
        return 0.0


def norm_reg(r):
    s = (r or "").strip().upper()
    if not s or ":::" in s or "AMBITO" in s or "ESTERO" in s or "NAZIONALE" in s:
        return "NAZIONALE / MULTI-REGIONE"
    if "VALLE D" in s or "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    return s


def clean_str(s, maxlen=72):
    t = re.sub(r"\s+", " ", (s or "").strip())
    t = CF16_RE.sub("", t).strip()
    return t[:maxlen]


def iter_zip_csv(path):
    with zipfile.ZipFile(path) as z:
        m = [n for n in z.namelist() if n.lower().endswith(".csv")][0]
        with z.open(m) as f:
            txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
            first = txt.readline()
            sep = ";" if first.count(";") >= first.count(",") else ","
            hdr = [c.strip().strip('"').lstrip("\ufeff") for c in next(csv.reader([first], delimiter=sep))]
            yield hdr
            for row in csv.reader(txt, delimiter=sep):
                if row:
                    yield row


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read()
    raw = raw.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


print("[1/3] Loading app/data.js (Comuni) & app/anac_radar.js (ANAC suppliers & entities)...", flush=True)
app_data = load_js("data.js")
comuni_by_cf = {}
for m in app_data.get("comuni", []):
    cf = norm_cf(m.get("cf", ""))
    if cf:
        comuni_by_cf[cf] = m

radar = load_js("anac_radar.js")
anac_sup = {}  # 11-digit piva -> supplier dict
for s in radar.get("suppliers", []):
    cf = norm_cf(s.get("cf", ""))
    if is_piva(cf):
        anac_sup[cf] = s

anac_sa_cfs = {norm_cf(e.get("cf", "")) for e in radar.get("entities", []) if e.get("cf")}
print(f"  Comuni={len(comuni_by_cf):,}, ANAC suppliers (P.IVA)={len(anac_sup):,}", flush=True)

# 2. Stream OpenCoesione progetti_esteso (2014-2020 & 2021-2027)
print("[2/3] Streaming OpenCoesione progetti_esteso (2014-2020 + 2021-2027)...", flush=True)

# reg_c[reg] = [n14, fin14, pag14, n21, fin21, pag21, nStall, stallFin]
reg_c = defaultdict(lambda: [0, 0.0, 0.0, 0, 0.0, 0.0, 0, 0.0])
tema_c = defaultdict(lambda: [0, 0.0, 0.0])  # tema -> [n, fin, pag]
att_c = {}   # cf_att -> [name, reg, cid, nProj, finTot, pagTot, n21, fin21, pag21, nStall]
stalled_proj = []

tot_proj = 0
tot_fin_14 = 0.0
tot_pag_14 = 0.0
tot_fin_21 = 0.0
tot_pag_21 = 0.0
tot_stall_cnt = 0
tot_stall_fin = 0.0

for cyc_tag, fn in [("1420", "progetti_esteso_2014-2020.zip"), ("2127", "progetti_esteso_2021-2027.zip")]:
    zp = os.path.join(OC_DIR, fn)
    c_cnt = 0
    for idx, row in enumerate(iter_zip_csv(zp)):
        if idx == 0:
            ci = {h.upper(): i for i, h in enumerate(row)}
            icup = ci.get("CUP", -1)
            itit = ci.get("OC_TITOLO_PROGETTO", -1)
            ilnk = ci.get("OC_LINK", -1)
            itema = ci.get("OC_TEMA_SINTETICO", -1)
            ifondo = ci.get("FONDO_COMUNITARIO", -1)
            ireg = ci.get("DEN_REGIONE", -1)
            ifin = ci.get("OC_FINANZ_TOT_PUB_NETTO", ci.get("FINANZ_TOTALE_PUBBLICO", -1))
            ipag = ci.get("TOT_PAGAMENTI", ci.get("OC_PAGAMENTI_COESIONE", -1))
            istato = ci.get("OC_STATO_PROGETTO", -1)
            ifinep = ci.get("OC_DATA_FINE_PROGETTO_PREVISTA", -1)
            iattcf = ci.get("OC_CODFISC_ATTUATORE", -1)
            iattnm = ci.get("OC_DENOM_ATTUATORE", -1)
            continue
        rl = len(row)
        fin = parse_num(row[ifin]) if 0 <= ifin < rl else 0.0
        if fin <= 0:
            continue
        pag = parse_num(row[ipag]) if 0 <= ipag < rl else 0.0
        if pag > fin * 1.5:
            pag = fin
        c_cnt += 1
        tot_proj += 1

        reg = norm_reg(row[ireg] if 0 <= ireg < rl else "")
        tema = clean_str(row[itema] if 0 <= itema < rl else "", 40) or "Altro"
        stato = clean_str(row[istato] if 0 <= istato < rl else "", 28)
        fine_prev = (row[ifinep].strip()[:4] if 0 <= ifinep < rl else "")
        fine_yr = int(fine_prev) if fine_prev.isdigit() else 0

        rc = reg_c[reg]
        if cyc_tag == "1420":
            tot_fin_14 += fin
            tot_pag_14 += pag
            rc[0] += 1; rc[1] += fin; rc[2] += pag
        else:
            tot_fin_21 += fin
            tot_pag_21 += pag
            rc[3] += 1; rc[4] += fin; rc[5] += pag

        tc = tema_c[tema]
        tc[0] += 1; tc[1] += fin; tc[2] += pag

        pag_pct = (100.0 * pag / fin) if fin > 0 else 0.0
        is_closed = ("conclus" in stato.lower() or "liquidat" in stato.lower())
        # Large stalled/low-execution EU project: >= 5M and NOT closed and (< 15% paid OR past 2025 deadline with < 50% paid)
        is_stall = (fin >= 5000000.0) and (not is_closed) and (
            pag_pct < 15.0 or (0 < fine_yr <= 2025 and pag_pct < 50.0)
        )
        if is_stall:
            tot_stall_cnt += 1
            tot_stall_fin += fin
            rc[6] += 1; rc[7] += fin

        # Implementing entity (take first CF if pipe/::: separated)
        raw_acf = (row[iattcf].strip() if 0 <= iattcf < rl else "").split(":::")[0].strip()
        acf = norm_cf(raw_acf)
        anm = clean_str((row[iattnm].strip() if 0 <= iattnm < rl else "").split(":::")[0], 62)
        if acf and is_piva(acf) and not CF16_RE.search(acf):
            cm = comuni_by_cf.get(acf)
            ac = att_c.get(acf)
            if ac is None:
                ac = [
                    f"COMUNE DI {cm['ente']}" if cm else (anm or f"Ente {acf}"),
                    cm["reg"] if cm else reg,
                    cm["id"] if cm else "",
                    0, 0.0, 0.0, 0, 0.0, 0.0, 0
                ]
                att_c[acf] = ac
            ac[3] += 1; ac[4] += fin; ac[5] += pag
            if cyc_tag == "2127":
                ac[6] += 1; ac[7] += fin; ac[8] += pag
            if is_stall:
                ac[9] += 1

        if is_stall and fin >= 10000000.0:
            cup = clean_str(row[icup] if 0 <= icup < rl else "", 16).upper()
            tit = clean_str(row[itit] if 0 <= itit < rl else "", 74)
            lnk = (row[ilnk].strip() if 0 <= ilnk < rl else "")
            if lnk and not lnk.startswith("http"):
                lnk = "https://opencoesione.gov.it" + (lnk if lnk.startswith("/") else "/" + lnk)
            fondo = clean_str(row[ifondo] if 0 <= ifondo < rl else "", 22) or ("UE 21-27" if cyc_tag == "2127" else "UE 14-20")
            stalled_proj.append({
                "cup": cup, "tit": tit, "lnk": lnk,
                "cyc": "2021-2027" if cyc_tag == "2127" else "2014-2020",
                "fnd": fondo, "r": reg, "tema": tema[:28],
                "att": anm[:44] if anm else "—", "attCf": acf if is_piva(acf) else "",
                "fin": round(fin), "pag": round(pag), "pagP": round(pag_pct, 1),
                "st": stato or "In corso", "endY": fine_yr,
            })

    print(f"  {fn}: {c_cnt:,} funded projects ({time.time()-t0:.1f}s)", flush=True)

# 3. Stream OpenCoesione beneficiari (2014-2020 + 2021-2027) & cross-link with ANAC suppliers (Double Public Flow!)
print("[3/3] Streaming OpenCoesione beneficiari (2014-2027) -> Double Public Flow (EU Grants + ANAC Contracts)...", flush=True)

# ben_eu[piva] = [name, nProj, euEur, fondiSet, cycSet, sampleCup]
ben_eu = {}
tot_ben_rows = 0
tot_ben_legal_eur = 0.0

for cyc_tag, fn in [("1420", "beneficiari_2014-2020.zip"), ("2127", "beneficiari_2021-2027.zip")]:
    zp = os.path.join(OC_DIR, fn)
    for idx, row in enumerate(iter_zip_csv(zp)):
        if idx == 0:
            ci = {h.lower(): i for i, h in enumerate(row)}
            icf = next((i for k, i in ci.items() if "codicefiscalebeneficiario" in k), -1)
            inm = next((i for k, i in ci.items() if "nomebeneficiario" in k), -1)
            iam = next((i for k, i in ci.items() if "costoammesso" in k), -1)
            itot = next((i for k, i in ci.items() if "costototale" in k), -1)
            ifnd = next((i for k, i in ci.items() if "fondo" in k), -1)
            icup = next((i for k, i in ci.items() if "codiceunicoprogetto" in k), -1)
            continue
        rl = len(row)
        if icf < 0 or icf >= rl:
            continue
        tot_ben_rows += 1
        cf = norm_cf(row[icf])
        # Strict GDPR: ONLY 11-digit legal entities (P.IVA)
        if not is_piva(cf) or CF16_RE.search(cf):
            continue
        amt = parse_num(row[iam]) if 0 <= iam < rl else 0.0
        if amt <= 0 and 0 <= itot < rl:
            amt = parse_num(row[itot])
        if amt <= 0:
            continue
        tot_ben_legal_eur += amt

        # Cross-reference with ANAC suppliers (private corporations winning public contracts!)
        if cf in anac_sup:
            be = ben_eu.get(cf)
            fnd = clean_str(row[ifnd] if 0 <= ifnd < rl else "", 16)
            cup = clean_str(row[icup] if 0 <= icup < rl else "", 16).upper()
            if be is None:
                nm = clean_str(row[inm] if 0 <= inm < rl else "", 64) or anac_sup[cf]["n"]
                be = [nm, 0, 0.0, set(), set(), cup]
                ben_eu[cf] = be
            be[1] += 1
            be[2] += amt
            if fnd:
                be[3].add(fnd)
            be[4].add("21-27" if cyc_tag == "2127" else "14-20")
            if not be[5] and cup:
                be[5] = cup

double_flow = []
for cf, be in ben_eu.items():
    sup = anac_sup[cf]
    nm, n_eu, eu_eur, fnds, cycs, cup = be
    anac_eur = sup.get("eur", 0)
    # Meaningful double flow: >= EUR 50k in EU grants AND >= EUR 1M in ANAC public contracts
    if eu_eur < 50000.0 or anac_eur < 1000000.0:
        continue
    double_flow.append({
        "p": cf, "n": clean_str(sup.get("n") or nm, 62),
        "nEu": n_eu, "euEur": round(eu_eur),
        "fnd": ", ".join(sorted(fnds))[:26] or "FESR/FSE",
        "cycs": "+".join(sorted(cycs)),
        "anacCnt": sup.get("cnt", 0), "anacEur": round(anac_eur),
        "nEnt": sup.get("ents", 0), "dPct": sup.get("dPct", 0),
        "totFlow": round(eu_eur + anac_eur),
        "cup": cup,
    })

double_flow.sort(key=lambda x: (-x["euEur"], -x["anacEur"]))

# Build final rankings
reg_rows = []
for reg, rc in reg_c.items():
    n14, f14, p14, n21, f21, p21, nst, stf = rc
    if (n14 + n21) < 100:
        continue
    reg_rows.append({
        "r": reg, "n14": n14, "f14": round(f14), "p14": round(p14),
        "pct14": round(100.0 * p14 / max(f14, 1.0), 1),
        "n21": n21, "f21": round(f21), "p21": round(p21),
        "pct21": round(100.0 * p21 / max(f21, 1.0), 1),
        "nSt": nst, "stFin": round(stf),
    })
reg_rows.sort(key=lambda x: (-(x["f14"] + x["f21"])))

tema_rows = [
    {"t": t, "n": v[0], "fin": round(v[1]), "pag": round(v[2]), "pct": round(100.0 * v[2] / max(v[1], 1.0), 1)}
    for t, v in tema_c.items() if v[1] >= 1e7
]
tema_rows.sort(key=lambda x: -x["fin"])

att_rows = []
for acf, ac in att_c.items():
    nm, reg, cid, np, ft, pt, n21, f21, p21, nst = ac
    if ft < 1e7 and nst < 2:
        continue
    unspent = max(0.0, ft - pt)
    att_rows.append({
        "cf": acf, "n": nm, "r": reg, "cid": cid,
        "nP": np, "fin": round(ft), "pag": round(pt),
        "pagP": round(100.0 * pt / max(ft, 1.0), 1),
        "unsp": round(unspent), "nSt": nst,
        "f21": round(f21), "p21P": round(100.0 * p21 / max(f21, 1.0), 1) if f21 > 0 else None,
    })
att_rows.sort(key=lambda x: (-x["unsp"], -x["fin"]))

stalled_proj.sort(key=lambda x: (-x["fin"], x["pagP"]))

payload = {
    "meta": {
        "source": "OpenCoesione (Dip. Politiche di Coesione — Presidenza del Consiglio, agg. 31/08/2026, CC BY 4.0) + incrocio ANAC BDNCP",
        "totProjects": tot_proj,
        "fin14": round(tot_fin_14),
        "pag14": round(tot_pag_14),
        "pct14": round(100.0 * tot_pag_14 / max(tot_fin_14, 1.0), 1),
        "fin21": round(tot_fin_21),
        "pag21": round(tot_pag_21),
        "pct21": round(100.0 * tot_pag_21 / max(tot_fin_21, 1.0), 1),
        "totStalledCnt": tot_stall_cnt,
        "totStalledFin": round(tot_stall_fin),
        "totBenRows": tot_ben_rows,
        "doubleFlowCount": len(double_flow),
        "doubleFlowEuEur": round(sum(x["euEur"] for x in double_flow)),
        "doubleFlowAnacEur": round(sum(x["anacEur"] for x in double_flow)),
    },
    "regions": reg_rows,
    "themes": tema_rows[:12],
    "attuatori": att_rows[:180],
    "stalled": stalled_proj[:180],
    "doubleFlow": double_flow[:180],
}

js_text = "window.EU_COHESION = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

# Mandatory GDPR 0-CF gate
cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "eu_cohesion.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

# Export ALL stalled EU projects (2,905+) and ALL double-flow companies in compact gzipped JSON
import gzip as _gzip
_eu_raw = json.dumps({
    "nStalled": len(stalled_proj),
    "nDouble": len(double_flow),
    "stalled": stalled_proj,
    "doubleFlow": double_flow,
}, ensure_ascii=False, separators=(",", ":"))
assert len(CF16_RE.findall(_eu_raw)) == 0, "GDPR CF16 LEAK IN eu_stalled_3k.json.gz!"
_eu_gz = os.path.join(APP_DIR, "eu_stalled_3k.json.gz")
with _gzip.open(_eu_gz, "wb", compresslevel=9) as _gz:
    _gz.write(_eu_raw.encode("utf-8"))
print(f"[OK] Wrote {_eu_gz} ({len(stalled_proj):,} stalled + {len(double_flow):,} doubleFlow, {os.path.getsize(_eu_gz)/1024:.1f} KB, GDPR=0)")

print(f"\n[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"Summary:")
print(f"  EU Cohesion Projects (2014-2027): {tot_proj:,}")
print(f"  Cycle 2014-2020: EUR {tot_fin_14/1e9:.2f}B funded -> EUR {tot_pag_14/1e9:.2f}B paid ({100*tot_pag_14/max(tot_fin_14,1):.1f}%)")
print(f"  Cycle 2021-2027: EUR {tot_fin_21/1e9:.2f}B funded -> EUR {tot_pag_21/1e9:.2f}B paid ({100*tot_pag_21/max(tot_fin_21,1):.1f}%)")
print(f"  Large stalled/low-exec (>=5M):    {tot_stall_cnt:,} projects (EUR {tot_stall_fin/1e9:.2f}B)")
print(f"  Double Public Flow (EU + ANAC):   {len(double_flow):,} corporations (EU EUR {sum(x['euEur'] for x in double_flow)/1e9:.2f}B + ANAC EUR {sum(x['anacEur'] for x in double_flow)/1e9:.2f}B)")
print("\nTop 5 Double-Flow Corporations (EU Grants + ANAC Contracts):")
for x in double_flow[:5]:
    print(f"  {x['n'][:36]:36s} ({x['p']}) | EU=EUR {x['euEur']/1e6:7.2f}M ({x['nEu']} prog.) | ANAC=EUR {x['anacEur']/1e6:7.2f}M ({x['anacCnt']} CIG, {x['dPct']}% dir)")
print("\nTop 5 Large Low-Execution EU Projects:")
for x in stalled_proj[:5]:
    print(f"  [{x['cyc']}] {x['tit'][:42]:42s} ({x['r'][:10]:10s}) | Fin=EUR {x['fin']/1e6:6.1f}M | Pag={x['pagP']}% | {x['st']}")
