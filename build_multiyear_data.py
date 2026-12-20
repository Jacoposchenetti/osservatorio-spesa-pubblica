import csv
import io
import json
import os
import time
import zipfile
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, as_completed

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
BULK_DIR = os.path.join(BASE_DIR, "data", "siope_bulk")
APP_DIR = os.path.join(BASE_DIR, "app")
YEARS = list(range(2017, 2027))  # 9 closed years (2017..2025) + 2026 in-progress
CLOSED_YEARS = set(range(2017, 2026))

def load_anag_codes():
    anag_zip = zipfile.ZipFile(os.path.join(BULK_DIR, "SIOPE_ANAGRAFICHE.zip"))
    def find_member(substr):
        return [n for n in anag_zip.namelist() if substr in n][0]

    # Active municipalities in 2025 (plus pop lookup)
    comuni_pop = {}
    with anag_zip.open(find_member("ANAG_ENTI_SIOPE")) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            if len(r) >= 9 and r[8].strip() == "COMUNE":
                cod = r[0].strip()
                df = r[2].strip()
                if df < "2025-01-01":
                    continue
                try:
                    pop = int(r[7].strip())
                except Exception:
                    pop = 0
                if cod not in comuni_pop or df >= "9999":
                    comuni_pop[cod] = pop

    u_desc = {}
    with anag_zip.open(find_member("ANAG_CODGEST_USCITE")) as f:
        for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
            if len(r) >= 3 and r[1].strip() == "PRO":
                u_desc[r[0].strip()] = r[2].strip()

    nac_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.03.") and ("n.a.c." in d.lower() or "non altrimenti" in d.lower())}
    rif_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.") and ("rifiut" in d.lower() or "smaltimento" in d.lower())}
    cont_codes = {cg for cg, d in u_desc.items() if cg.startswith("1.") and any(k in d.lower() for k in ["risarciment", "contenzios", "liti", "arbitrag", "spese legali"])}
    return comuni_pop, nac_codes, rif_codes, cont_codes

def process_year(args):
    year, comuni_pop, nac_codes, rif_codes, cont_codes = args
    t0 = time.time()
    # Accumulators in integer cents
    # [totU, totE, e123, u1, u4, e7, u5, e9, u7, int107, nac, rif, ute, man, cont, pat]
    acc = {}

    u_zip = os.path.join(BULK_DIR, f"SIOPE_USCITE.{year}.zip")
    with zipfile.ZipFile(u_zip) as z:
        with z.open(z.namelist()[0]) as f:
            for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
                cod = r[0]
                if cod not in comuni_pop:
                    continue
                cg = r[3]
                imp = int(r[4])
                a = acc.get(cod)
                if a is None:
                    a = [0] * 16
                    acc[cod] = a
                a[0] += imp
                c0 = cg[0] if cg else "0"
                if c0 == "1":
                    a[3] += imp
                    if cg.startswith("1.07."): a[9] += imp
                    if cg in nac_codes: a[10] += imp
                    if cg in rif_codes: a[11] += imp
                    if cg.startswith("1.03.02.05."): a[12] += imp
                    if cg.startswith("1.03.02.09."): a[13] += imp
                    if cg in cont_codes: a[14] += imp
                    if cg == "1.03.02.11.006": a[15] += imp
                elif c0 == "4":
                    a[4] += imp
                elif c0 == "5":
                    a[6] += imp
                elif c0 == "7":
                    a[8] += imp

    e_zip = os.path.join(BULK_DIR, f"SIOPE_ENTRATE.{year}.zip")
    with zipfile.ZipFile(e_zip) as z:
        with z.open(z.namelist()[0]) as f:
            for r in csv.reader(io.TextIOWrapper(f, encoding="latin1")):
                cod = r[0]
                if cod not in comuni_pop:
                    continue
                cg = r[3]
                imp = int(r[4])
                a = acc.get(cod)
                if a is None:
                    a = [0] * 16
                    acc[cod] = a
                a[1] += imp
                c0 = cg[0] if cg else "0"
                if c0 in ("1", "2", "3"):
                    a[2] += imp
                elif c0 == "7":
                    a[5] += imp
                elif c0 == "9":
                    a[7] += imp

    # Convert to compact per-municipality record for this year:
    # [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask, missCnt]
    # All euro values rounded to integer euros (saves ~40% JSON size!)
    yr_map = {}
    nat = {"y": year, "n": 0, "l1": 0, "l1Eur": 0, "l4": 0, "op": 0, "cont": 0, "l2": 0, "l3": 0, "pat": 0}

    for cod, a in acc.items():
        if a[0] == 0 and a[1] == 0:
            continue
        nat["n"] += 1
        pop = comuni_pop.get(cod, 0)
        totU = round(a[0] / 100)
        totE = round(a[1] / 100)
        eCorr = round(a[2] / 100)
        u1 = round(a[3] / 100)
        u4 = round(a[4] / 100)
        l1_c = a[5] - a[6]
        l1 = round(l1_c / 100) if l1_c > 100000 else 0
        ePg = a[7] / 100.0
        uPg = a[8] / 100.0
        pgDiff = round(ePg - uPg)
        pgBase = max(ePg, uPg, 1.0)
        pgPct = round(100.0 * abs(pgDiff) / pgBase, 1)
        intPct = round(100.0 * a[9] / a[2], 2) if a[2] >= 10000000 else 0.0
        nacPct = round(100.0 * a[10] / a[3], 1) if a[3] > 0 else 0.0
        missCnt = (1 if a[11] == 0 else 0) + (1 if a[12] == 0 else 0) + (1 if a[13] == 0 else 0)
        cont = round(a[14] / 100)
        pat = round(a[15] / 100)

        f_l1 = 1 if l1 > 0 else 0
        f_l4 = 1 if (a[2] >= 10000000 and a[9] * 10 > a[2]) else 0
        f_op = 1 if (a[3] >= 10000000 and (a[10] * 100 >= 20 * a[3] or (missCnt >= 2 and a[10] * 100 >= 10 * a[3]))) else 0
        f_cont = 1 if (a[3] > 0 and a[14] * 100 >= 3 * a[3] and cont >= 50000) else 0
        f_l2 = 1 if (abs(pgDiff) > 50000 and pgPct > 5.0) else 0
        f_l3 = 1 if (u1 + u4) > eCorr else 0
        f_pat = 1 if (pat >= 50000 and pop > 0 and (pat / pop) >= 10.0) else 0

        mask = f_l1 | (f_l4 << 1) | (f_op << 2) | (f_cont << 3) | (f_l2 << 4) | (f_l3 << 5) | (f_pat << 6)
        if f_l1: nat["l1"] += 1; nat["l1Eur"] += l1
        if f_l4: nat["l4"] += 1
        if f_op: nat["op"] += 1
        if f_cont: nat["cont"] += 1
        if f_l2: nat["l2"] += 1
        if f_l3: nat["l3"] += 1
        if f_pat: nat["pat"] += 1

        yr_map[cod] = [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask, missCnt]

    return year, yr_map, nat, time.time() - t0

if __name__ == "__main__":
    t_all = time.time()
    print("Loading SIOPE_ANAGRAFICHE.zip...", flush=True)
    comuni_pop, nac_codes, rif_codes, cont_codes = load_anag_codes()
    print(f"Processing {len(YEARS)} years (2017-2025) across {len(comuni_pop)} municipalities in parallel (5 workers)...", flush=True)

    yearly_maps = {}
    nat_yearly = []
    with ProcessPoolExecutor(max_workers=5) as ex:
        futs = [ex.submit(process_year, (y, comuni_pop, nac_codes, rif_codes, cont_codes)) for y in YEARS]
        for fut in as_completed(futs):
            y, ym, nat, dt = fut.result()
            yearly_maps[y] = ym
            nat_yearly.append(nat)
            print(f"  Year {y}: {nat['n']} comuni | L1={nat['l1']} (€ {nat['l1Eur']/1e6:.1f}M) | L4={nat['l4']} | Opac={nat['op']} | Cont={nat['cont']} ({dt:.1f}s)", flush=True)

    nat_yearly.sort(key=lambda x: x["y"])

    # Load app/data.js municipality list so we align IDs cleanly
    dp = os.path.join(APP_DIR, "data.js")
    raw = open(dp, encoding="utf-8").read()
    app_payload = json.loads(raw.replace("window.APP_DATA = ", "", 1).rstrip(";\n"))
    ids = [c["id"] for c in app_payload["comuni"]]
    name_map = {c["id"]: f"{c['ente']} ({c['sigla'] or c['prov']}, {c['reg']})" for c in app_payload["comuni"]}

    by_id = {}
    rec_map = {}
    rec_summary = []

    for cod in ids:
        series = []
        r_any = r_l1 = r_op = r_cont = r_l3 = r_l4 = 0
        for y in YEARS:
            row = yearly_maps[y].get(cod)
            if row is None:
                series.append(None)
            else:
                series.append(row)
                if y in CLOSED_YEARS:
                    mask = row[12]
                    if mask & 1: r_l1 += 1
                    if mask & 2: r_l4 += 1
                    if mask & 4: r_op += 1
                    if mask & 8: r_cont += 1
                    if mask & 32: r_l3 += 1
                    if mask & (1 | 2 | 4 | 8):  # serious core flags (L1, L4, Opacity, Contenzioso)
                        r_any += 1
        by_id[cod] = series
        rec_map[cod] = [r_any, r_l1, r_op, r_cont, r_l3, r_l4]
        if r_any >= 4 or r_l1 >= 4:
            rec_summary.append((r_l1, r_any, r_op, r_cont, cod, name_map[cod]))

    rec_summary.sort(reverse=True)
    print(f"\n=== SERIE STORICA NAZIONALE 2017-2025 ===")
    for n in nat_yearly:
        print(f"  {n['y']}: N={n['n']} | L1={n['l1']:3d} (€ {n['l1Eur']/1e6:6.1f}M) | L4={n['l4']:2d} | L2={n['l2']:4d} | L3={n['l3']:4d} | Opac={n['op']:4d} | Cont={n['cont']:3d}")

    print(f"\nComuni con RECIDIVA GRAVE (>= 4 anni su 9): {len([x for x in rec_summary if x[1] >= 4])}")
    print("Top 15 recidivi art. 222 TUEL (anticipazioni non restituite su 9 anni 2017-2025):")
    for r_l1, r_any, r_op, r_cont, cod, nm in rec_summary[:15]:
        print(f"  - {nm}: L1={r_l1}/9 anni | Opac={r_op}/9 | Cont={r_cont}/9 | Qualsiasi grave={r_any}/9")

    hist_js = os.path.join(APP_DIR, "history.js")
    hist_payload = {
        "years": YEARS,
        "natYearly": nat_yearly,
        "byId": by_id,
        "rec": rec_map,
    }
    with open(hist_js, "w", encoding="utf-8") as f:
        f.write("window.ITALY_HISTORY = ")
        json.dump(hist_payload, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    # Save top recidivi JSON for Lean 4 multi-year certification!
    rec_json = os.path.join(BASE_DIR, "data", "italy_recidiva_2017_2025.json")
    with open(rec_json, "w", encoding="utf-8") as f:
        json.dump({
            "years": YEARS,
            "natYearly": nat_yearly,
            "top_recidivi_l1": [
                {"id": cod, "name": nm, "l1_years": r_l1, "any_years": r_any, "op_years": r_op, "cont_years": r_cont,
                 "l1_series": [yearly_maps[y][cod][5] if cod in yearly_maps[y] else 0 for y in YEARS]}
                for r_l1, r_any, r_op, r_cont, cod, nm in rec_summary[:40]
            ]
        }, f, ensure_ascii=False, indent=2)

    sz_mb = os.path.getsize(hist_js) / (1024 * 1024)
    print(f"\nDONE in {time.time()-t_all:.1f}s! Wrote {hist_js} ({sz_mb:.2f} MB)", flush=True)
