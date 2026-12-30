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

def main():
    files = sorted(glob.glob(os.path.join(ROOT, "data", "cinque_per_mille", "5x1000_2023_p*.csv")))
    assert files, "No 5x1000 CSV files found in data/cinque_per_mille/"

    reg_list = []
    reg_idx = {}
    cat_list = []
    cat_idx = {}
    by_cf = {}

    for fp in files:
        with open(fp, "r", encoding="utf-8-sig", errors="replace") as f:
            reader = csv.reader(f, delimiter=";")
            for row in reader:
                if len(row) < 18:
                    continue
                cf = row[1].strip().strip("'").strip('"')
                if not re.fullmatch(r"\d{11}", cf):
                    continue
                nome = re.sub(r"\s+", " ", row[2].strip())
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

    rows = sorted(by_cf.values(), key=lambda x: (-x[7], -x[6]))
    payload = {
        "af": 2023,
        "n": len(rows),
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
