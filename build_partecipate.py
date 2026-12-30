"""
Builds app/partecipate.js (window.MEF_PARTECIPATE):
Official MEF (Dipartimento dell'Economia / Tesoro) Open Data on Italian Public-Owned Companies
(Partecipazioni delle Pubbliche Amministrazioni — anno 2023, 53,656 PA-company links)
cross-referenced with:
  - 7,896 Italian municipalities (app/data.js)
  - ANAC BDNCP Radar (app/anac_radar.js: both as contracting authority & as public supplier)
  - Statutory TUSP criteria (D.Lgs. 175/2016 art. 20 co. 2):
      * TUSP lett. b: Active companies with 0 employees OR more board members than employees
      * TUSP lett. e: Chronic losses (>= 4 negative financial years out of 5, 2019-2023) or negative equity
      * Liquidation / insolvency procedures (including multi-year "stalled liquidations")
      * Off-budget procurement volume & ANAC RF1-RF6 signals on participated companies
  - 100% GDPR-compliant: ONLY public administrations and legal entities (0 personal CFs/names).
"""
import csv
import json
import os
import re
import time
from collections import Counter, defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "data", "mef_partecipate", "dati_partecipazioni_anno_2023.csv")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def clean_cf(v):
    s = (v or "").strip().strip("[]").strip().upper()
    if s.isdigit() and len(s) < 11:
        s = s.zfill(11)
    return s


def parse_num(v):
    s = (v or "").strip()
    if not s or s.upper() in ("ND", "N.D.", "NA", "-", "NULL"):
        return None
    # Italian numbers may use ',' as decimal separator
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except Exception:
        return None


def norm_reg(r):
    s = (r or "").strip().upper()
    if not s:
        return "NAZIONALE / CENTRALE"
    if "VALLE D" in s or "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    return s


def clean_str(s, maxlen=68):
    t = re.sub(r"\s+", " ", (s or "").strip())
    t = CF16_RE.sub("", t).strip()
    return t[:maxlen]


def load_js(rel):
    raw = open(os.path.join(APP_DIR, rel), encoding="utf-8").read()
    raw = raw.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


print("[1/3] Loading app/data.js (7,896 comuni) & app/anac_radar.js (ANAC cross-reference)...", flush=True)
app_data = load_js("data.js")
comuni_by_cf = {}
for m in app_data.get("comuni", []):
    cf = clean_cf(m.get("cf", ""))
    if cf:
        comuni_by_cf[cf] = m

radar = load_js("anac_radar.js")
anac_ent_by_cf = {}  # participated company as contracting authority (SA)
for e in radar.get("entities", []):
    cf = clean_cf(e.get("cf", ""))
    if cf:
        anac_ent_by_cf[cf] = {
            "eur": e.get("eur", 0),
            "cnt": e.get("cnt", 0),
            "sc": e.get("sc", 0),
            "mask": e.get("mask", 0),
        }

anac_sup_by_cf = {}  # participated company as public supplier
for s in radar.get("suppliers", []):
    cf = clean_cf(s.get("cf", "") or s.get("p", ""))
    if cf:
        anac_sup_by_cf[cf] = {
            "eur": s.get("eur", 0),
            "cnt": s.get("cnt", 0),
            "nEnt": s.get("nEnt", 0),
        }

print(f"  comuni={len(comuni_by_cf):,}, anac_SA={len(anac_ent_by_cf):,}, anac_SUP={len(anac_sup_by_cf):,}", flush=True)

print("[2/3] Parsing MEF Partecipazioni PA 2023 CSV (53,656 links)...", flush=True)

# Unique companies keyed by P.IVA (or fallback cleaned name if foreign/missing)
# comp[pcf] = dict of best financial & status fields + shareholders list
comps = {}
# PA entities keyed by PA CF
pa_map = {}
# Links per PA
pa_links = defaultdict(list)

tot_links = 0
tot_oneri_imp = 0.0
tot_oneri_pag = 0.0

with open(CSV_PATH, encoding="latin-1", newline="") as f:
    reader = csv.reader(f, delimiter=";")
    hdr = next(reader)
    idx = {h.strip(): i for i, h in enumerate(hdr)}

    def g(row, col):
        i = idx.get(col, -1)
        return row[i].strip() if 0 <= i < len(row) else ""

    for row in reader:
        if len(row) < 60:
            continue
        pa_cf = clean_cf(g(row, "Amministrazione Codice Fiscale"))
        p_cf = clean_cf(g(row, "Partecipata Codice Fiscale"))
        if not pa_cf or CF16_RE.search(pa_cf):
            continue
        if not p_cf or CF16_RE.search(p_cf):
            continue
        # Only still held or active reporting rows (keep all in census, track active vs dismissed)
        tot_links += 1

        pa_name = clean_str(g(row, "Amministrazione Denominazione"), 66)
        pa_cat = clean_str(g(row, "Amministrazione Categoria"), 36)
        pa_reg = norm_reg(g(row, "Amministrazione Regione Sede"))

        p_name = clean_str(g(row, "Partecipata Denominazione"), 68)
        p_reg = norm_reg(g(row, "Partecipata Regione Sede")) or pa_reg
        stato = clean_str(g(row, "Partecipata Stato Giuridico"), 44)
        st_lo = stato.lower()
        is_liq = any(k in st_lo for k in ("liquidaz", "scioglim", "fallim", "concordat", "cessat", "cancell", "insolven", "amministraz. straord"))
        anno_proc = int(parse_num(g(row, "Partecipata Anno inizio procedura")) or 0)
        forma = clean_str(g(row, "Partecipata Forma Giuridica"), 40)
        ateco = clean_str(g(row, "Partecipata Divisione ATECO"), 56)
        quotata = (g(row, "Emittente Azioni Quotate").upper() == "SI") or (g(row, "Società controllata da una quotata").upper() == "SI")
        is_gal = (g(row, "GAL").upper() == "SI")
        tusp = (g(row, "Appartenenza perimetro TUSP").upper() == "SI")

        quota = parse_num(g(row, "Quota partecipazione diretta (%)")) or 0.0
        controllo = clean_str(g(row, "Tipo controllo"), 28)
        on_imp = parse_num(g(row, "Totale oneri - Importo impegnato")) or 0.0
        on_pag = (parse_num(g(row, "Totale oneri - Importo pagato c/competenza")) or 0.0) + (parse_num(g(row, "Totale oneri - Importo pagato c/residui")) or 0.0)
        if on_imp < 0 or on_imp > 1e11:
            on_imp = 0.0
        if on_pag < 0 or on_pag > 1e11:
            on_pag = 0.0
        tot_oneri_imp += on_imp
        tot_oneri_pag += on_pag

        addetti = parse_num(g(row, "Partecipata Numero di addetti"))
        n_amm = parse_num(g(row, "Nr. amministratori"))
        pn = parse_num(g(row, "Partecipata Patrimonio Netto - CO.E.P."))
        if pn is None:
            pn = parse_num(g(row, "Partecipata Patrimonio netto - CO.F."))
        vp = parse_num(g(row, "Partecipata Valore della produzione - CO.E.P."))
        r23 = parse_num(g(row, "Risultato d'esercizio 2023"))
        if r23 is None:
            r23 = parse_num(g(row, "Partecipata Risultato d'esercizio - CO.E.P."))
        r22 = parse_num(g(row, "Risultato d'esercizio 2022"))
        r21 = parse_num(g(row, "Risultato d'esercizio 2021"))
        r20 = parse_num(g(row, "Risultato d'esercizio 2020"))
        r19 = parse_num(g(row, "Risultato d'esercizio 2019"))
        f23 = parse_num(g(row, "Fatturato 2023"))
        f22 = parse_num(g(row, "Fatturato 2022"))
        f21 = parse_num(g(row, "Fatturato 2021"))
        esito = clean_str(g(row, "Esito della ricognizione"), 44)
        servizi = (g(row, "Servizi affidati").upper() == "SI")

        # Update unique company record (merge best non-null financial info across shareholders)
        c = comps.get(p_cf)
        if c is None:
            c = {
                "cf": p_cf, "n": p_name, "r": p_reg, "stato": stato, "isLiq": is_liq,
                "yrProc": anno_proc, "forma": forma, "ateco": ateco,
                "quotata": quotata, "gal": is_gal, "tusp": tusp,
                "add": addetti, "amm": n_amm, "pn": pn, "vp": vp,
                "res": [r19, r20, r21, r22, r23],
                "fat": [f21, f22, f23],
                "nSoci": 0, "sumQuota": 0.0, "oneri": 0.0,
                "topSocio": "", "topSocioQ": -1.0, "servizi": False,
                "esiti": Counter(),
            }
            comps[p_cf] = c
        else:
            if not c["ateco"] and ateco:
                c["ateco"] = ateco
            if is_liq:
                c["isLiq"] = True
                if not c["stato"] or "attiv" in c["stato"].lower():
                    c["stato"] = stato
            if anno_proc and (not c["yrProc"] or anno_proc < c["yrProc"]):
                c["yrProc"] = anno_proc
            if c["add"] is None and addetti is not None:
                c["add"] = addetti
            if c["amm"] is None and n_amm is not None:
                c["amm"] = n_amm
            if c["pn"] is None and pn is not None:
                c["pn"] = pn
            if c["vp"] is None and vp is not None:
                c["vp"] = vp
            for k, val in enumerate((r19, r20, r21, r22, r23)):
                if c["res"][k] is None and val is not None:
                    c["res"][k] = val
            for k, val in enumerate((f21, f22, f23)):
                if c["fat"][k] is None and val is not None:
                    c["fat"][k] = val
            if quotata:
                c["quotata"] = True
            if is_gal:
                c["gal"] = True

        c["nSoci"] += 1
        c["sumQuota"] = min(100.0, c["sumQuota"] + quota)
        c["oneri"] += max(on_imp, on_pag)
        if servizi:
            c["servizi"] = True
        if esito:
            c["esiti"][esito] += 1
        if quota > c["topSocioQ"]:
            c["topSocioQ"] = quota
            c["topSocio"] = pa_name

        if pa_cf not in pa_map:
            pa_map[pa_cf] = {"cf": pa_cf, "n": pa_name, "cat": pa_cat, "r": pa_reg}
        pa_links[pa_cf].append((p_cf, round(quota, 2), round(max(on_imp, on_pag)), controllo))

print(f"  parsed {tot_links:,} PA-company links across {len(pa_map):,} PAs and {len(comps):,} unique companies ({time.time()-t0:.1f}s)", flush=True)

# 3. Compute TUSP statutory indicators & ANAC cross-links per unique company
print("[3/3] Computing TUSP art. 20 red flags, ANAC cross-links & per-municipality profiles...", flush=True)

loss_companies = []
shell_companies = []
anac_part_companies = []
liq_companies = []
reg_stats = defaultdict(lambda: [0, 0, 0, 0, 0, 0, 0.0])  # [nComp, nLoss4, nNegEq, nShell, nLiq, nAnac, totLoss23]
ateco_cnt = Counter()

comp_flags = {}  # p_cf -> (loss_yrs, is_loss4, is_neg_eq, is_shell, is_liq, anac_sc, anac_eur)

for p_cf, c in comps.items():
    res_valid = [x for x in c["res"] if x is not None]
    loss_yrs = sum(1 for x in res_valid if x < -1000)
    r23 = c["res"][4]
    pn = c["pn"]
    add = int(c["add"]) if c["add"] is not None else None
    amm = int(c["amm"]) if c["amm"] is not None else None
    fat_valid = [x for x in c["fat"] if x is not None]
    avg_fat = (sum(fat_valid) / len(fat_valid)) if fat_valid else None

    is_loss4 = (loss_yrs >= 4)
    is_neg_eq = (pn is not None and pn < -10000)
    # TUSP art. 20 co. 2 lett. b: active (non-liquidated, non-listed, non-GAL) with 0 employees OR amm > add
    is_shell = (
        not c["isLiq"] and not c["quotata"] and not c["gal"] and c["tusp"]
        and add is not None and (
            (add == 0 and (amm or 0) > 0)
            or (amm is not None and amm > add and add <= 20)
        )
    )
    a_sa = anac_ent_by_cf.get(p_cf)
    a_sp = anac_sup_by_cf.get(p_cf)
    anac_eur = (a_sa["eur"] if a_sa else 0) + (a_sp["eur"] if a_sp else 0)
    anac_sc = a_sa["sc"] if a_sa else 0
    anac_mask = a_sa["mask"] if a_sa else 0
    has_anac = bool(a_sa or a_sp)

    comp_flags[p_cf] = (loss_yrs, is_loss4, is_neg_eq, is_shell, c["isLiq"], anac_sc, anac_eur, r23, add, amm, pn)

    rs = reg_stats[c["r"]]
    rs[0] += 1
    if is_loss4:
        rs[1] += 1
    if is_neg_eq:
        rs[2] += 1
    if is_shell:
        rs[3] += 1
    if c["isLiq"]:
        rs[4] += 1
    if has_anac:
        rs[5] += 1
    if r23 is not None and r23 < 0:
        rs[6] += abs(r23)

    if c["ateco"]:
        ateco_cnt[c["ateco"][:46]] += 1

    # Lists for explorer tables
    if (is_loss4 or is_neg_eq or (r23 is not None and r23 <= -500000)) and not c["quotata"]:
        loss_companies.append({
            "cf": p_cf, "n": c["n"], "r": c["r"], "st": c["stato"][:30],
            "ateco": c["ateco"][:36], "soci": c["nSoci"], "topS": c["topSocio"][:36],
            "lYrs": loss_yrs, "r23": round(r23) if r23 is not None else None,
            "pn": round(pn) if pn is not None else None,
            "add": add, "amm": amm, "on": round(c["oneri"]),
            "aSc": anac_sc, "aEur": round(anac_eur),
        })

    if is_shell:
        shell_companies.append({
            "cf": p_cf, "n": c["n"], "r": c["r"], "ateco": c["ateco"][:36],
            "soci": c["nSoci"], "topS": c["topSocio"][:36],
            "add": add, "amm": amm, "fat": round(avg_fat) if avg_fat is not None else None,
            "r23": round(r23) if r23 is not None else None,
            "on": round(c["oneri"]), "esito": c["esiti"].most_common(1)[0][0][:32] if c["esiti"] else "—",
        })

    if c["isLiq"]:
        liq_companies.append({
            "cf": p_cf, "n": c["n"], "r": c["r"], "st": c["stato"][:32],
            "yrP": c["yrProc"], "soci": c["nSoci"], "topS": c["topSocio"][:36],
            "pn": round(pn) if pn is not None else None,
            "r23": round(r23) if r23 is not None else None,
            "on": round(c["oneri"]),
        })

    if a_sa or (a_sp and a_sp["eur"] >= 500000):
        anac_part_companies.append({
            "cf": p_cf, "n": c["n"], "r": c["r"], "soci": c["nSoci"], "topS": c["topSocio"][:36],
            "role": "SA + Forn." if (a_sa and a_sp) else ("Staz. Appaltante" if a_sa else "Fornitore PA"),
            "saEur": round(a_sa["eur"]) if a_sa else 0,
            "spEur": round(a_sp["eur"]) if a_sp else 0,
            "aSc": anac_sc, "aMask": anac_mask,
            "lYrs": loss_yrs, "r23": round(r23) if r23 is not None else None,
            "add": add, "amm": amm, "isLiq": 1 if c["isLiq"] else 0,
        })

loss_companies.sort(key=lambda x: (-(1 if x["lYrs"] >= 4 else 0), x["r23"] if x["r23"] is not None else 0, x["pn"] if x["pn"] is not None else 0))
shell_companies.sort(key=lambda x: (-((x["amm"] or 0) - (x["add"] or 0)), -x["on"], -x["soci"]))
liq_companies.sort(key=lambda x: (x["yrP"] if x["yrP"] > 1990 else 2025, -x["soci"], -x["on"]))
anac_part_companies.sort(key=lambda x: (-x["aSc"], -(x["saEur"] + x["spEur"])))

# Aggregate per PA entity (for Top 160 PA table + compact deduplicated per-comune drawer map)
pa_rows = []
by_comune = {}  # comune_id -> [nPart, nLoss4, nShell, nLiq, nAnac, totOneri, [[compIdx, quota], ...]]
comp_dict_idx = {}
comp_dict = []  # idx -> [p_cf, name[:40], add, amm, r23_k_or_null, fmask, anac_sc]

def get_comp_idx(p_cf, add, amm, r23, fmask, anac_sc):
    idx = comp_dict_idx.get(p_cf)
    if idx is None:
        idx = len(comp_dict)
        comp_dict_idx[p_cf] = idx
        comp_dict.append([
            p_cf, comps[p_cf]["n"][:40],
            add if add is not None else -1,
            amm if amm is not None else -1,
            round(r23 / 1000.0) if r23 is not None else None,
            fmask, anac_sc
        ])
    return idx

for pa_cf, links in pa_links.items():
    pm = pa_map[pa_cf]
    seen_p = set()
    n_loss = 0
    n_negeq = 0
    n_shell = 0
    n_liq = 0
    n_anac = 0
    sum_on = 0
    sum_a_eur = 0
    scored_children = []

    for p_cf, quota, oneri, ctrl in links:
        if p_cf in seen_p:
            continue
        seen_p.add(p_cf)
        loss_yrs, is_loss4, is_neg_eq, is_shell, is_liq, anac_sc, anac_eur, r23, add, amm, pn = comp_flags[p_cf]
        if is_loss4:
            n_loss += 1
        if is_neg_eq:
            n_negeq += 1
        if is_shell:
            n_shell += 1
        if is_liq:
            n_liq += 1
        if anac_eur > 0 or anac_sc > 0:
            n_anac += 1
        sum_on += oneri
        sum_a_eur += anac_eur
        fmask = (1 if is_loss4 else 0) | (2 if is_neg_eq else 0) | (4 if is_shell else 0) | (8 if is_liq else 0) | (16 if (anac_sc > 0 or anac_eur > 0) else 0)
        prio = (anac_sc * 5) + (15 if is_loss4 else 0) + (12 if is_neg_eq else 0) + (10 if is_shell else 0) + (6 if is_liq else 0) + (quota / 10.0) + (oneri / 1e6)
        cidx = get_comp_idx(p_cf, add, amm, r23, fmask, anac_sc)
        scored_children.append((prio, [cidx, quota], comps[p_cf]["n"][:40]))

    n_part = len(seen_p)
    scored_children.sort(key=lambda x: -x[0])

    # Attach to Comune drawer map if matched
    cm = comuni_by_cf.get(pa_cf)
    if cm is not None:
        by_comune[cm["id"]] = [
            n_part, n_loss, n_shell, n_liq, n_anac, round(sum_on),
            [x[1] for x in scored_children[:5]]
        ]

    crit_cnt = n_loss + n_shell + n_liq
    if n_part >= 3 or crit_cnt >= 2 or sum_on >= 500000 or n_anac >= 1:
        pa_rows.append({
            "cf": pa_cf, "n": pm["n"], "cat": pm["cat"], "r": pm["r"],
            "cid": cm["id"] if cm else "",
            "nP": n_part, "nL": n_loss, "nNE": n_negeq, "nSh": n_shell,
            "nLq": n_liq, "nA": n_anac, "on": round(sum_on), "aEur": round(sum_a_eur),
            "top": scored_children[0][2] if scored_children else "",
        })

pa_rows.sort(key=lambda x: (-(x["nL"] * 3 + x["nSh"] * 2 + x["nLq"] + x["nA"] * 2), -x["on"], -x["nP"]))

reg_rows = []
for reg, rs in reg_stats.items():
    if rs[0] < 10:
        continue
    reg_rows.append({
        "r": reg, "n": rs[0], "loss4": rs[1], "negEq": rs[2],
        "shell": rs[3], "liq": rs[4], "anac": rs[5], "loss23Eur": round(rs[6]),
    })
reg_rows.sort(key=lambda x: (-(x["loss4"] + x["shell"] + x["liq"]), -x["n"]))

# Totals
tot_loss4 = sum(1 for v in comp_flags.values() if v[1])
tot_negeq = sum(1 for v in comp_flags.values() if v[2])
tot_shell = sum(1 for v in comp_flags.values() if v[3])
tot_liq = sum(1 for v in comp_flags.values() if v[4])
tot_anac_linked = sum(1 for v in comp_flags.values() if v[5] > 0 or v[6] > 0)
tot_loss23_eur = sum(abs(v[7]) for v in comp_flags.values() if v[7] is not None and v[7] < 0)

payload = {
    "meta": {
        "source": "MEF Dipartimento dell'Economia / Tesoro — Open Data Partecipazioni PA (censimento anno 2023, TUSP D.Lgs. 175/2016) + incrocio ANAC BDNCP",
        "totLinks": tot_links,
        "totPAs": len(pa_map),
        "comuniMatched": len(by_comune),
        "totCompanies": len(comps),
        "totLoss4": tot_loss4,
        "totNegEq": tot_negeq,
        "totShell": tot_shell,
        "totLiq": tot_liq,
        "totAnacLinked": tot_anac_linked,
        "totOneriEur": round(max(tot_oneri_imp, tot_oneri_pag)),
        "totLoss23Eur": round(tot_loss23_eur),
        "topAteco": [{"k": k, "n": n} for k, n in ateco_cnt.most_common(12)],
    },
    "regions": reg_rows,
    "topPAs": pa_rows[:180],
    "losses": loss_companies[:180],
    "shells": shell_companies[:180],
    "anacLinked": anac_part_companies[:180],
    "compDict": comp_dict,
    "byComune": by_comune,
}

js_text = "window.MEF_PARTECIPATE = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

# Mandatory GDPR 0-CF gate
cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} 16-char CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "partecipate.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

# Export ALL unique participated firms (~7,979) in compact gzipped JSON for lazy full-archive browser/Aleph/AI search
import gzip as _gzip
_p_regs, _p_reg_i = [], {}
_p_rows = []
for p_cf, c in comps.items():
    r_nm = c["r"] or "NAZIONALE"
    if r_nm not in _p_reg_i:
        _p_reg_i[r_nm] = len(_p_regs); _p_regs.append(r_nm)
    fl = comp_flags.get(p_cf)
    # fl = (loss_yrs, is_loss4, is_neg_eq, is_shell, is_liq, anac_sc, anac_eur, r23, add, amm, pn)
    ly = fl[0] if fl else 0
    is_liq = 1 if c["isLiq"] else 0
    a_eur = round(fl[6]) if (fl and fl[6]) else 0
    r23v = round(fl[7]) if (fl and fl[7] is not None) else None
    addv = fl[8] if fl else None
    ammv = fl[9] if fl else None
    pnv = round(fl[10]) if (fl and fl[10] is not None) else None
    _p_rows.append([p_cf, c["n"][:80], _p_reg_i[r_nm], (c["topSocio"] or "")[:48], c["nSoci"], addv, ammv, r23v, pnv, ly, is_liq, a_eur])
_p_rows.sort(key=lambda x: (-(x[11] or 0), -(x[4] or 0), x[1]))
_p_raw = json.dumps({"n": len(_p_rows), "regs": _p_regs, "rows": _p_rows}, ensure_ascii=False, separators=(",", ":"))
assert len(CF16_RE.findall(_p_raw)) == 0, "GDPR CF16 LEAK IN partecipate_8k.json.gz!"
_p_gz = os.path.join(APP_DIR, "partecipate_8k.json.gz")
with _gzip.open(_p_gz, "wb", compresslevel=9) as _gz:
    _gz.write(_p_raw.encode("utf-8"))
print(f"[OK] Wrote {_p_gz} ({len(_p_rows):,} firms, {os.path.getsize(_p_gz)/1024:.1f} KB, GDPR=0)")

print(f"\n[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"Summary:")
print(f"  PA-company links:            {tot_links:,} across {len(pa_map):,} PAs ({len(by_comune):,} Comuni matched!)")
print(f"  Unique participated firms:   {len(comps):,}")
print(f"  TUSP lett.e (>=4/5 losses):  {tot_loss4:,} (Neg equity: {tot_negeq:,}, Total 2023 losses: EUR {tot_loss23_eur/1e9:.2f}B)")
print(f"  TUSP lett.b (0 add/amm>add): {tot_shell:,} active shell/board-heavy companies")
print(f"  In liquidation/insolvency:   {tot_liq:,}")
print(f"  Cross-linked with ANAC:      {tot_anac_linked:,}")
print("\nTop 5 PA by critical participated companies:")
for x in pa_rows[:5]:
    print(f"  {x['n'][:38]:38s} ({x['r'][:10]:10s}) | part={x['nP']} loss4={x['nL']} shell={x['nSh']} liq={x['nLq']} anac={x['nA']} | oneri=EUR {x['on']/1e6:.1f}M")
print("\nTop 5 Chronic-Loss Participated Companies:")
for x in loss_companies[:5]:
    print(f"  {x['n'][:38]:38s} ({x['r'][:10]:10s}) | {x['lYrs']}/5 anni neg | ris23=EUR {(x['r23'] or 0)/1e6:.2f}M | PN=EUR {(x['pn'] or 0)/1e6:.2f}M | top={x['topS'][:24]}")
print("\nTop 5 Active Shell / More-Directors-than-Staff Companies (TUSP lett. b):")
for x in shell_companies[:5]:
    print(f"  {x['n'][:38]:38s} ({x['r'][:10]:10s}) | add={x['add']} vs amm={x['amm']} | oneri=EUR {x['on']/1e6:.2f}M | soci={x['soci']}")
