"""
Builds app/forensics_cup.js (window.ANAC_FORENSICS_CUP):
3 Pure Forensic / Statistical Audit Modules on ANAC BDNCP Open Data (2019-2026):
  1. Benford's First-Digit Law (Nigrini 2012 MAD standard):
     - Observed vs theoretical log10(1 + 1/d) across all non-AQ procurement amounts >= EUR 1,000
     - National, Regional, and per-Entity Nigrini MAD (>= 150 contracts):
       <0.006 Conforme | 0.006-0.012 Accettabile | 0.012-0.015 Marginale | >0.015 Non conforme
     - Flags the most over-represented leading digit per entity (e.g., digit 1 for EUR 139k/149k)
  2. Surgical Threshold Index ("Soglia Chirurgica" 97%-100% of direct-award limits):
     - Servizi/Forniture 2023-2026: EUR 135,800 - 139,999 (97%-100% of EUR 140k)
     - Lavori 2020-2026:            EUR 145,500 - 149,999 (97%-100% of EUR 150k)
     - Storico 2019:                EUR 38,800  - 39,999  (97%-100% of EUR 40k)
     - Fine-grained EUR 1,000 histogram (EUR 130k..155k) revealing exact razor spikes at 139k & 149k
     - Top 180 public entities ranked by surgical-band direct awards with verifiable sample CIGs
  3. Cumulative CUP Project Aggregation (ANAC cup_csv.zip <-> 93 CIG archives):
     - Joins every CIG to its 15-char CUP (Codice Unico di Progetto)
     - Measures true cumulative project cost across multiple CIGs sharing the same CUP
     - Highlights Multi-CIG Fragmented CUPs (>= 4 below-threshold direct awards on the same CUP
       whose combined direct-award value exceeds EUR 300k)
  - 100% GDPR-compliant: ZERO natural-person names or 16-char CFs!
"""
import csv
import glob
import io
import json
import math
import os
import re
import time
import zipfile
from collections import defaultdict

from entity_taxonomy import classify_granular, load_reference_maps

csv.field_size_limit(10**8)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
CUP_VALID_RE = re.compile(r"^[A-Z][A-Z0-9]{14}$")
AQ_CONV_RE = re.compile(r"ADESIONE|CONVENZION|ACCORDO QUADRO|SISTEMA DINAMICO", re.I)
DIRECT_RE = re.compile(r"AFFIDAMENTO DIRETTO", re.I)

BENFORD_THEO = [math.log10(1.0 + 1.0 / d) for d in range(1, 10)]  # d=1..9


def parse_float(v):
    if not v:
        return None
    try:
        return float(v.replace(",", "."))
    except Exception:
        return None


def first_digit(val):
    if val <= 0:
        return 0
    s = f"{val:.2f}".lstrip("0.")
    if not s or not s[0].isdigit():
        return 0
    d = int(s[0])
    return d if 1 <= d <= 9 else 0


def norm_reg_anac(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s:
        return "NAZIONALE / CENTRALE"
    return s


def clean_str(s, maxlen=68):
    t = re.sub(r"\s+", " ", (s or "").strip())
    t = CF16_RE.sub("", t).strip()
    return t[:maxlen]


def iter_csv_zip_rows(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems:
            return
        with z.open(mems[0]) as f:
            txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
            first = txt.readline()
            if not first:
                return
            sep = ";" if first.count(";") >= first.count(",") else ","
            header = [c.strip().strip('"') for c in next(csv.reader([first], delimiter=sep))]
            yield header
            for row in csv.reader(txt, delimiter=sep):
                if row:
                    yield row


def benford_metrics(counts):
    tot = sum(counts)
    if tot == 0:
        return 0.0, 0.0, 1, 0.0, [0.0] * 9
    obs = [c / tot for c in counts]
    mad = sum(abs(obs[i] - BENFORD_THEO[i]) for i in range(9)) / 9.0
    chi2 = sum(((counts[i] - tot * BENFORD_THEO[i]) ** 2) / (tot * BENFORD_THEO[i]) for i in range(9))
    diffs = [(obs[i] - BENFORD_THEO[i]) * 100.0 for i in range(9)]
    top_i = max(range(9), key=lambda i: diffs[i])
    return round(mad, 4), round(chi2, 1), top_i + 1, round(diffs[top_i], 2), [round(o * 100.0, 2) for o in obs]


print("[1/3] Loading entity maps + ANAC cup_csv.zip...", flush=True)
ipa_map, anac_sa_map = load_reference_maps(BASE_DIR)
comuni_cf = {}
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as _f:
    _d = json.loads(_f.read().split("=", 1)[1].strip().rstrip(";"))
    for _m in _d.get("comuni", []):
        _cf = str(_m.get("cf", "")).strip().upper()
        if _cf:
            comuni_cf[_cf] = _m
            if _cf.isdigit():
                comuni_cf[_cf.zfill(11)] = _m

cig_to_cup = {}
cup_rows = 0
for idx, row in enumerate(iter_csv_zip_rows(os.path.join(ANAC_DIR, "cup_csv.zip"))):
    if idx == 0:
        ci = {c.lower(): i for i, c in enumerate(row)}
        ic = ci.get("cig", 0)
        icup = ci.get("cup", 1)
        continue
    if len(row) <= max(ic, icup):
        continue
    cup_rows += 1
    cig = row[ic].strip()
    cup = row[icup].strip().upper()
    if cig and len(cup) == 15 and CUP_VALID_RE.match(cup) and not cup.startswith("000000"):
        if cig not in cig_to_cup:
            cig_to_cup[cig] = cup
print(f"  cup_csv.zip: {cup_rows:,} rows -> {len(cig_to_cup):,} unique valid CIG->CUP links ({time.time()-t0:.1f}s)", flush=True)

print("[2/3] Single-pass streaming of 93 CIG archives (2019-2026) for Benford, Surgical Thresholds & CUPs...", flush=True)
cig_files = sorted(glob.glob(os.path.join(ANAC_DIR, "cig_csv_*.zip"))) + sorted(
    glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip"))
)

seen_cigs = set()
sa_meta = {}

nat_benf = [0] * 9
reg_benf = defaultdict(lambda: [0] * 9)
sa_benf = defaultdict(lambda: [0] * 9)

hist_1k_serv = [0] * 25  # 130k..154k
hist_1k_lav = [0] * 25
surg_tot = {"s140": 0, "l150": 0, "h40": 0, "dir40k": 0, "surgEur": 0.0}
reg_surg = defaultdict(lambda: [0, 0, 0.0])  # [dir40k, surgCnt, surgEur]
sa_surg = {}  # cf_sa -> [dir40k, surgCnt, surgEur, maxPct, sampleCigs]

cup_agg = {}  # cup -> [nCigs, nDir, totEur, dirEur, nSubDir, cfSa, reg, minYr, maxYr, ogg, sampleCigs]

tot_scanned = 0
tot_valid = 0

for fi, zp in enumerate(cig_files):
    for idx, row in enumerate(iter_csv_zip_rows(zp)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            ic = ci.get("cig", -1)
            iaq = ci.get("cig_accordo_quadro", -1)
            isa = ci.get("cf_amministrazione_appaltante", -1)
            inam = ci.get("denominazione_amministrazione_appaltante", -1)
            ilotto = ci.get("importo_lotto", -1)
            igara = ci.get("importo_complessivo_gara", -1)
            ioggp = ci.get("oggetto_principale_contratto", -1)
            iproc = ci.get("tipo_scelta_contraente", -1)
            ianno = ci.get("anno_pubblicazione", -1)
            isez = ci.get("sezione_regionale", -1)
            iobj = ci.get("oggetto_lotto", ci.get("oggetto_gara", -1))
            continue
        rl = len(row)
        if ic < 0 or ic >= rl:
            continue
        tot_scanned += 1
        cig = row[ic].strip()
        if not cig or cig in seen_cigs:
            continue
        seen_cigs.add(cig)

        yr = 0
        if 0 <= ianno < rl and row[ianno].strip()[:4].isdigit():
            yr = int(row[ianno].strip()[:4])
        if yr < 2019 or yr > 2026:
            continue

        imp = parse_float(row[ilotto]) if 0 <= ilotto < rl else None
        if not imp or imp <= 0:
            imp = parse_float(row[igara]) if 0 <= igara < rl else None
        if not imp or imp < 1000.0 or imp > 2e9:
            continue

        cf_sa = row[isa].strip().upper() if 0 <= isa < rl else ""
        if not cf_sa or CF16_RE.search(cf_sa):
            continue
        reg = norm_reg_anac(row[isez] if 0 <= isez < rl else "")
        if cf_sa not in sa_meta and 0 <= inam < rl and row[inam].strip():
            sa_meta[cf_sa] = [clean_str(row[inam], 68), reg]

        proc = row[iproc].strip() if 0 <= iproc < rl else ""
        has_aq = (0 <= iaq < rl and bool(row[iaq].strip())) or (bool(proc) and bool(AQ_CONV_RE.search(proc)))
        is_dir = (not has_aq) and bool(proc) and bool(DIRECT_RE.search(proc))
        oggp = (row[ioggp].strip().upper() if 0 <= ioggp < rl else "")
        is_lav = ("LAVOR" in oggp)

        tot_valid += 1

        # A. Benford (exclude AQ/Consip orders)
        if not has_aq:
            d = first_digit(imp)
            if 1 <= d <= 9:
                nat_benf[d - 1] += 1
                reg_benf[reg][d - 1] += 1
                sa_benf[cf_sa][d - 1] += 1

        # B. Surgical Threshold 97%-100% on pure Direct Awards
        if is_dir:
            if 130000.0 <= imp < 155000.0:
                bidx = int((imp - 130000.0) // 1000.0)
                if 0 <= bidx < 25:
                    if is_lav and yr >= 2020:
                        hist_1k_lav[bidx] += 1
                    elif (not is_lav) and yr >= 2023:
                        hist_1k_serv[bidx] += 1

            if imp >= 40000.0:
                surg_tot["dir40k"] += 1
                reg_surg[reg][0] += 1
                ss = sa_surg.get(cf_sa)
                if ss is None:
                    ss = [0, 0, 0.0, 0.0, []]
                    sa_surg[cf_sa] = ss
                ss[0] += 1

            hit_pct = 0.0
            if (not is_lav) and yr >= 2023 and 135800.0 <= imp < 140000.0:
                hit_pct = 100.0 * imp / 140000.0
                surg_tot["s140"] += 1
            elif is_lav and yr >= 2020 and 145500.0 <= imp < 150000.0:
                hit_pct = 100.0 * imp / 150000.0
                surg_tot["l150"] += 1
            elif yr == 2019 and 38800.0 <= imp < 40000.0:
                hit_pct = 100.0 * imp / 40000.0
                surg_tot["h40"] += 1

            if hit_pct > 0.0:
                surg_tot["surgEur"] += imp
                reg_surg[reg][1] += 1
                reg_surg[reg][2] += imp
                ss = sa_surg.get(cf_sa)
                if ss is None:
                    ss = [0, 0, 0.0, 0.0, []]
                    sa_surg[cf_sa] = ss
                ss[1] += 1
                ss[2] += imp
                if hit_pct > ss[3]:
                    ss[3] = hit_pct
                if len(ss[4]) < 3:
                    ss[4].append(cig)

        # C. Cumulative CUP Aggregation
        cup = cig_to_cup.get(cig)
        if cup is not None:
            ca = cup_agg.get(cup)
            if ca is None:
                obj = clean_str(row[iobj] if 0 <= iobj < rl else "", 72)
                ca = [0, 0, 0.0, 0.0, 0, cf_sa, reg, yr, yr, obj, []]
                cup_agg[cup] = ca
            ca[0] += 1
            ca[2] += imp
            if is_dir:
                ca[1] += 1
                ca[3] += imp
                if imp < (150000.0 if is_lav else 140000.0):
                    ca[4] += 1
            if yr < ca[7]:
                ca[7] = yr
            if yr > ca[8]:
                ca[8] = yr
            if len(ca[10]) < 4:
                ca[10].append(cig)

    if (fi + 1) % 30 == 0 or fi == len(cig_files) - 1:
        print(f"  ... {fi+1}/{len(cig_files)} CIG ZIPs ({tot_valid:,} valid contracts, {len(cup_agg):,} CUPs, {time.time()-t0:.1f}s)", flush=True)

print("[3/3] Computing Benford MAD rankings, Surgical rankings, Fragmented CUPs & GDPR Gate...", flush=True)

_res_cache = {}
def resolve_ent(cf_sa):
    hit = _res_cache.get(cf_sa)
    if hit is not None:
        return hit
    nm, reg = sa_meta.get(cf_sa, [f"Ente {cf_sa}", "NAZIONALE / CENTRALE"])
    if cf_sa in comuni_cf:
        cm = comuni_cf[cf_sa]
        res = (f"COMUNE DI {cm['ente']}", cm["reg"], "Comuni", cm["id"])
    else:
        _, _, lbl = classify_granular(cf_sa, nm, "", comuni_cf, ipa_map, anac_sa_map)
        res = (nm[:66], reg, lbl, "")
    _res_cache[cf_sa] = res
    return res

nat_mad, nat_chi2, nat_topd, nat_topdiff, nat_obs = benford_metrics(nat_benf)
benf_ents = []
benf_nonconf_cnt = 0
for cf_sa, cnts in sa_benf.items():
    tot_n = sum(cnts)
    if tot_n < 150:
        continue
    mad, chi2, topd, topdiff, obs = benford_metrics(cnts)
    if mad > 0.015:
        benf_nonconf_cnt += 1
        nm, reg, lbl, cid = resolve_ent(cf_sa)
        benf_ents.append({
            "sa": nm, "cf": cf_sa, "r": reg, "t": lbl, "cid": cid,
            "n": tot_n, "mad": mad, "chi2": chi2, "topD": topd,
            "topDiff": topdiff, "obs": obs,
        })
benf_ents.sort(key=lambda x: (-x["mad"], -x["n"]))

benf_regs = []
for reg, cnts in reg_benf.items():
    tot_n = sum(cnts)
    if tot_n < 500:
        continue
    mad, chi2, topd, topdiff, obs = benford_metrics(cnts)
    rs = reg_surg[reg]
    benf_regs.append({
        "r": reg, "n": tot_n, "mad": mad, "topD": topd, "topDiff": topdiff, "obs": obs,
        "dir40k": rs[0], "surgCnt": rs[1], "surgPct": round(100.0 * rs[1] / max(rs[0], 1), 1),
        "surgEur": round(rs[2]),
    })
benf_regs.sort(key=lambda x: (-x["surgPct"], -x["mad"]))

surg_ents = []
for cf_sa, ss in sa_surg.items():
    dir40, scnt, seur, mpct, cigs = ss
    if scnt < 5:
        continue
    nm, reg, lbl, cid = resolve_ent(cf_sa)
    spct = round(100.0 * scnt / max(dir40, scnt), 1)
    surg_ents.append({
        "sa": nm, "cf": cf_sa, "r": reg, "t": lbl, "cid": cid,
        "dir40": dir40, "sCnt": scnt, "sPct": spct,
        "sEur": round(seur), "maxP": round(mpct, 2), "cigs": cigs,
    })
surg_ents.sort(key=lambda x: (-x["sCnt"], -x["sPct"], -x["sEur"]))

frag_cups = []
tot_cups_multi = 0
tot_cups_frag_dir = 0
for cup, ca in cup_agg.items():
    n_c, n_d, tot_e, dir_e, n_sub, cf_sa, reg, y0, y1, obj, cigs = ca
    if n_c >= 5:
        tot_cups_multi += 1
    if n_sub >= 4 and dir_e >= 300000.0:
        tot_cups_frag_dir += 1
        nm, reg2, lbl, cid = resolve_ent(cf_sa)
        frag_cups.append({
            "cup": cup, "sa": nm, "r": reg2, "t": lbl, "cid": cid,
            "nC": n_c, "nD": n_d, "nSub": n_sub,
            "totE": round(tot_e), "dirE": round(dir_e),
            "dirP": round(100.0 * dir_e / max(tot_e, 1.0), 1),
            "yrs": f"{y0}" if y0 == y1 else f"{y0}-{y1}",
            "ogg": obj, "cigs": cigs,
        })
frag_cups.sort(key=lambda x: (-x["nSub"], -x["dirE"], -x["nC"]))

payload = {
    "meta": {
        "source": "ANAC BDNCP Open Data 2019-2026 (93 archivi CIG + archivio cup_csv.zip — CC BY 4.0)",
        "totValidContracts": tot_valid,
        "natBenfObs": nat_obs,
        "natBenfTheo": [round(x * 100.0, 2) for x in BENFORD_THEO],
        "natBenfMad": nat_mad,
        "natBenfTopD": nat_topd,
        "benfNonConfEnts": benf_nonconf_cnt,
        "surgTotalCnt": surg_tot["s140"] + surg_tot["l150"] + surg_tot["h40"],
        "surgS140": surg_tot["s140"],
        "surgL150": surg_tot["l150"],
        "surgH40": surg_tot["h40"],
        "surgDir40k": surg_tot["dir40k"],
        "surgPctNat": round(100.0 * (surg_tot["s140"] + surg_tot["l150"]) / max(surg_tot["dir40k"], 1), 1),
        "surgEur": round(surg_tot["surgEur"]),
        "hist1kLabels": [f"{130+i}k" for i in range(25)],
        "hist1kServ": hist_1k_serv,
        "hist1kLav": hist_1k_lav,
        "totCupsMapped": len(cup_agg),
        "totCupsMulti5": tot_cups_multi,
        "totCupsFragDir": tot_cups_frag_dir,
    },
    "regions": benf_regs,
    "benfordEnts": benf_ents[:180],
    "surgicalEnts": surg_ents[:180],
    "fragCups": frag_cups[:200],
}

js_text = "window.ANAC_FORENSICS_CUP = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

# Mandatory GDPR 0-CF gate
cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} 16-char CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "forensics_cup.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

print(f"\n[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"Summary:")
print(f"  Contracts analyzed (Benford):       {tot_valid:,} | National MAD={nat_mad} (top over-rep digit: {nat_topd})")
print(f"  Non-conforming entities (MAD>.015): {benf_nonconf_cnt:,}")
print(f"  Surgical Threshold 97-100% hits:    {surg_tot['s140']+surg_tot['l150']+surg_tot['h40']:,} (Serv 140k={surg_tot['s140']:,}, Lav 150k={surg_tot['l150']:,}, 2019 40k={surg_tot['h40']:,} | EUR {surg_tot['surgEur']/1e9:.2f}B)")
print(f"  CUPs mapped:                        {len(cup_agg):,} | Multi-CIG (>=5): {tot_cups_multi:,} | Fragmented direct (>=4 sub-thr & >=300k): {tot_cups_frag_dir:,}")
print("\nTop 5 Surgical Threshold entities:")
for x in surg_ents[:5]:
    print(f"  {x['sa'][:38]:38s} ({x['r'][:10]:10s}) | {x['sCnt']}/{x['dir40']} ({x['sPct']}%) | max={x['maxP']}% | EUR {x['sEur']/1e6:.2f}M")
print("\nTop 5 Fragmented Multi-CIG Direct CUPs:")
for x in frag_cups[:5]:
    print(f"  CUP {x['cup']} | {x['sa'][:30]:30s} ({x['r'][:10]:10s}) | {x['nSub']} dir.sotto / {x['nC']} CIG | dir=EUR {x['dirE']/1e6:.2f}M / tot=EUR {x['totE']/1e6:.2f}M")
