#!/usr/bin/env python3
"""
build_runts_index.py — Builds the complete, GDPR 0-PF / 0-CF16 lazy gzipped index
of ALL Italian Third-Sector Entities from the official Ministry of Labour RUNTS Excel files:
  - data/runts/*_iscritti_*.xlsx   (156,261 active ETS)
  - data/runts/*_cancellati_*.xlsx ( 18,869 cancelled ETS)

Output:
  app/runts_175k.json.gz  (loaded lazily via DecompressionStream('gzip') in browser)

STRICT GDPR GATE:
  - DROPS column 5 ('Cognome e nome legali rapp.') completely — 0 private person names!
  - Drops any row whose CF is not an 11-digit entity code (0 CF16!).
  - Asserts 0 CF16 matches in final serialized JSON.
"""
import glob
import gzip
import json
import os
import re
import time
import warnings
import openpyxl

warnings.filterwarnings("ignore", category=UserWarning, module="openpyxl")

ROOT = os.path.dirname(os.path.abspath(__file__))
RUNTS_DIR = os.path.join(ROOT, "data", "runts")
OUT_GZ = os.path.join(ROOT, "app", "runts_175k.json.gz")
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
CF11_RE = re.compile(r"^\d{11}$")


def norm_dt(val) -> str:
    s = str(val or "").strip()
    m = re.match(r"^(\d{2})/(\d{2})/(\d{4})$", s)
    if m:
        return f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    m2 = re.match(r"^(\d{4}-\d{2}-\d{2})", s)
    return m2.group(1) if m2 else ""


def main():
    t0 = time.time()
    isc_files = sorted(glob.glob(os.path.join(RUNTS_DIR, "*iscritti*.xlsx")))
    can_files = sorted(glob.glob(os.path.join(RUNTS_DIR, "*cancellati*.xlsx")))
    assert isc_files, "No RUNTS iscritti xlsx found in data/runts/"

    sez_list = []
    sez_idx = {}
    def get_sez(s):
        k = re.sub(r"\s+", " ", str(s or "").strip()) or "ALTRI ENTI DEL TERZO SETTORE"
        if k not in sez_idx:
            sez_idx[k] = len(sez_list)
            sez_list.append(k)
        return sez_idx[k]

    rows = []
    seen_cf = set()
    n_active = 0
    n_canc = 0

    def load_file(path, is_canc):
        nonlocal n_active, n_canc
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        ws = wb.active
        it = ws.iter_rows(values_only=True)
        next(it, None)  # header
        for r in it:
            if not r or len(r) < 10:
                continue
            cf = re.sub(r"\D+", "", str(r[0] or ""))
            if not CF11_RE.match(cf):
                continue
            if cf in seen_cf:
                continue
            rep = str(r[1] or "").strip()
            nome = CF16_RE.sub("", re.sub(r"\s+", " ", str(r[2] or "").strip()))
            if not nome:
                continue
            sez_i = get_sez(r[3])
            # STRICT GDPR: r[4] ('Cognome e nome legali rapp.') is NEVER read or stored!
            com = re.sub(r"\s+", " ", str(r[6] or "").strip())
            pr = str(r[7] or "").strip().upper()[:2]
            c5 = 1 if str(r[8] or "").strip().lower() in ("si", "sì", "yes", "1") else 0
            dt_isc = norm_dt(r[9])
            if is_canc:
                tipo_c = re.sub(r"\s+", " ", str(r[10] or "").strip()) if len(r) > 10 else "Cancellato"
                dt_c = norm_dt(r[11]) if len(r) > 11 else ""
                canc_str = f"{dt_c} {tipo_c}".strip() if dt_c else tipo_c
                n_canc += 1
            else:
                canc_str = ""
                n_active += 1
            seen_cf.add(cf)
            # Compact tuple: [cf, rep, nome, sezIdx, com, pr, c5, dtIsc, cancStr]
            rows.append([cf, rep, nome[:140], sez_i, com[:50], pr, c5, dt_isc, canc_str[:48]])
        wb.close()

    load_file(isc_files[-1], False)
    if can_files:
        load_file(can_files[-1], True)

    # Extract publication date from filename (e.g. 20261230_iscritti_v1.1.xlsx -> 2026-12-30)
    bn = os.path.basename(isc_files[-1])
    m_dt = re.match(r"(\d{4})(\d{2})(\d{2})", bn)
    pub_dt = f"{m_dt.group(1)}-{m_dt.group(2)}-{m_dt.group(3)}" if m_dt else time.strftime("%Y-%m-%d")

    payload = {
        "updated": pub_dt,
        "n": len(rows),
        "nActive": n_active,
        "nCanc": n_canc,
        "sezioni": sez_list,
        "rows": rows,
    }
    raw_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    leaks = CF16_RE.findall(raw_json)
    assert len(leaks) == 0, f"GDPR VIOLATION: CF16 leaks in runts_175k: {leaks[:5]}"

    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as fz:
        fz.write(raw_json)

    sz_mb = os.path.getsize(OUT_GZ) / (1024 * 1024)
    print(f"BUILT {OUT_GZ} in {time.time()-t0:.1f}s: {len(rows):,} entities ({n_active:,} active + {n_canc:,} cancelled) | {sz_mb:.2f} MB gz | GDPR=0")


if __name__ == "__main__":
    main()
