#!/usr/bin/env python3
"""
build_cinquemille_index.py — Compila l'archivio integrale di tutti gli 80.610 enti
del 5x1000 Agenzia delle Entrate (AF 2023) in app/cinquemille_80k.json.gz
(formato compatto lazy-loaded in browser via DecompressionStream('gzip')).

GDPR 0-CF16 GATE: solo CF numerici a 11 cifre (Persone Giuridiche / Enti),
assert 0 CF di persona fisica (16 caratteri).
"""

import csv
import glob
import gzip
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_GZ = os.path.join(ROOT, "app", "cinquemille_80k.json.gz")
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b")

CAT_COLS = [
    (6, "ETS/ONLUS"),
    (7, "ASD"),
    (8, "Ricerca Scientifica"),
    (9, "Ricerca Sanitaria"),
    (10, "Comuni"),
    (11, "Beni Culturali"),
    (12, "Aree Protette"),
]

def parse_year_files(files, reg_list, reg_idx, cat_list, cat_idx):
    by_cf = {}
    for fp in files:
        with open(fp, "r", encoding="utf-8-sig", errors="replace") as f:
            reader = csv.reader(f, delimiter=";")
            for row in reader:
                if len(row) < 18:
                    continue
                cf = row[1].strip().strip("'").strip('"')
                if cf.isdigit() and len(cf) < 11:
                    cf = cf.zfill(11)
                if not re.fullmatch(r"\d{11}", cf):
                    continue
                nome = re.sub(r"\s+", " ", row[2].strip())
                if not nome or CF16_RE.search(nome):
                    continue
                reg = row[3].strip()
                pr = row[4].strip()
                com = row[5].strip()
                cats = [lbl for idx, lbl in CAT_COLS if row[idx].strip().upper() == "X"]
                cat_str = " · ".join(cats) if cats else "Altro"
                try:
                    scelte = int(row[13].replace(".", "").strip() or "0")
                except ValueError:
                    scelte = 0
                try:
                    eur = round(float(row[17].replace(".", "").replace(",", ".").strip() or "0"), 2)
                except ValueError:
                    eur = 0.0

                if reg not in reg_idx:
                    reg_idx[reg] = len(reg_list)
                    reg_list.append(reg)
                if cat_str not in cat_idx:
                    cat_idx[cat_str] = len(cat_list)
                    cat_list.append(cat_str)

                if cf in by_cf:
                    by_cf[cf][6] += scelte
                    by_cf[cf][7] = round(by_cf[cf][7] + eur, 2)
                else:
                    by_cf[cf] = [cf, nome, reg_idx[reg], pr, com, cat_idx[cat_str], scelte, eur]
    return by_cf


def main():
    files24 = sorted(glob.glob(os.path.join(ROOT, "data", "cinque_per_mille", "5x1000_2024_p*.csv")))
    files23 = sorted(glob.glob(os.path.join(ROOT, "data", "cinque_per_mille", "5x1000_2023_p*.csv")))
    assert files24 or files23, "No 5x1000 CSV files found in data/cinque_per_mille/"

    reg_list = []
    reg_idx = {}
    cat_list = []
    cat_idx = {}
    by_cf24 = parse_year_files(files24, reg_list, reg_idx, cat_list, cat_idx) if files24 else {}
    by_cf23 = parse_year_files(files23, reg_list, reg_idx, cat_list, cat_idx) if files23 else {}

    # Union of AF 2024 (primary) + AF 2023 (delta comparison & entities present in 2023 only)
    # Row tuple: [cf, nome, regIdx, pr, com, catIdx, scelte24, eur24, scelte23, eur23]
    merged = []
    all_cfs = set(by_cf24.keys()) | set(by_cf23.keys())
    for cf in all_cfs:
        r24 = by_cf24.get(cf)
        r23 = by_cf23.get(cf)
        if r24:
            s23 = r23[6] if r23 else 0
            e23 = r23[7] if r23 else 0.0
            merged.append([r24[0], r24[1], r24[2], r24[3], r24[4], r24[5], r24[6], r24[7], s23, e23])
        else:
            merged.append([r23[0], r23[1], r23[2], r23[3], r23[4], r23[5], 0, 0.0, r23[6], r23[7]])

    rows = sorted(merged, key=lambda x: (-x[7], -x[9], -x[6]))
    payload = {
        "af": 2024 if files24 else 2023,
        "years": [2023, 2024] if (files24 and files23) else [2023],
        "n": len(rows),
        "n2024": len(by_cf24),
        "n2023": len(by_cf23),
        "regs": reg_list,
        "cats": cat_list,
        "rows": rows,
    }
    raw_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    leaks = CF16_RE.findall(raw_json)
    assert len(leaks) == 0, f"GDPR VIOLATION: found CF16 leaks: {leaks[:5]}"

    with gzip.open(OUT_GZ, "wb", compresslevel=9) as gz:
        gz.write(raw_json.encode("utf-8"))

    raw_mb = len(raw_json.encode("utf-8")) / (1024 * 1024)
    gz_mb = os.path.getsize(OUT_GZ) / (1024 * 1024)
    print(f"Built {OUT_GZ}: {len(rows):,} entities | raw={raw_mb:.2f} MB | gzip={gz_mb:.2f} MB | 0 CF16 leaks")

if __name__ == "__main__":
    main()
