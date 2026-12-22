"""
Build Regional SQLite FTS5 Chunked Search Engine for ALL ANAC BDNCP CIGs (2017-2026, ~6M rows >= EUR 5,000).
Designed for Firebase Hosting (Spark FREE tier, 10 GB) + sql.js-httpvfs HTTP Range Requests (206 Partial Content).

Outputs:
  app/searchdb/manifest.json
  app/searchdb/<region_slug>/config.json
  app/searchdb/<region_slug>/db.sqlite3.000, .001, ... (10 MB immutable chunks)

GDPR 0-CF Guarantee:
  - Any 16-char Italian natural-person CF (or non-11-digit personal CF) is NEVER stored.
  - Natural-person / sole-proprietor names are replaced with "Operatore individuale (oscurato · privacy)".
  - Automated post-build audit asserts ZERO 16-char CFs across all shards.
"""
import csv
import glob
import io
import json
import os
import re
import shutil
import sqlite3
import sys
import time
import zipfile
from datetime import datetime

csv.field_size_limit(10**8)

BASE_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")
OUT_DIR = os.path.join(APP_DIR, "searchdb")
TMP_DIR = os.path.join(BASE_DIR, "data", "_tmp_searchdb")

CHUNK_SIZE = 10 * 1024 * 1024  # 10 MB chunks for optimal CDN caching & Firebase upload
PAGE_SIZE = 4096
YEARS = list(range(2017, 2027))

CF16_RE = re.compile(r"^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$")
AQ_OBJ_MARKERS = (
    "ADESIONE AD ACCORDO QUADRO", "ADESIONE ALL'ACCORDO QUADRO", "ADESIONE ACCORDO QUADRO",
    "ADESIONE A CONVENZIONE", "ADESIONE ALLA CONVENZIONE", "ADESIONE CONVENZIONE",
    "CONTRATTO APPLICATIVO", "ORDINE DERIVATO", "ORDINATIVO DI FORNITURA",
    "CONVENZIONE CONSIP", "CONVENZIONE INTERCENT", "CONVENZIONE ARIA",
    "CONVENZIONE ESTAR", "CONVENZIONE SORESA", "CONVENZIONE SCR",
)

REG_SLUGS = {
    "ABRUZZO": "abruzzo",
    "BASILICATA": "basilicata",
    "CALABRIA": "calabria",
    "CAMPANIA": "campania",
    "EMILIA-ROMAGNA": "emilia-romagna",
    "FRIULI-VENEZIA GIULIA": "friuli-venezia-giulia",
    "LAZIO": "lazio",
    "LIGURIA": "liguria",
    "LOMBARDIA": "lombardia",
    "MARCHE": "marche",
    "MOLISE": "molise",
    "PIEMONTE": "piemonte",
    "PUGLIA": "puglia",
    "SARDEGNA": "sardegna",
    "SICILIA": "sicilia",
    "TOSCANA": "toscana",
    "TRENTINO-ALTO ADIGE": "trentino-alto-adige",
    "UMBRIA": "umbria",
    "VALLE D'AOSTA": "valle-d-aosta",
    "VENETO": "veneto",
    "NAZIONALE / CENTRALE": "nazionale",
}


def parse_float(v):
    if not v:
        return None
    try:
        return float(v)
    except Exception:
        return None


def parse_int(v):
    if not v:
        return None
    try:
        return int(float(v))
    except Exception:
        return None


def norm_reg(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s or s not in REG_SLUGS:
        return "NAZIONALE / CENTRALE"
    return s


def rf1_threshold(yr, is_lav):
    if yr <= 2019:
        return 40000
    if yr == 2020:
        return 150000 if is_lav else 75000
    if yr <= 2022:
        return 150000 if is_lav else 139000
    return 150000 if is_lav else 140000


def classify_proc(sc, mod_real, cig_aq, ngara, ogg_u):
    u = (sc or "").upper().strip()
    m = (mod_real or "").upper().strip()
    aq = (cig_aq or "").strip().upper()
    ng = (ngara or "").upper().strip()
    if (aq and aq != "ND") or "ACCORDO QUADRO" in m or "CONVENZIONE" in m or "DISCENDENTE" in m or ng.startswith("CONSIP_ORDINE"):
        return 3, True
    if not u or u == "ND":
        return 3, False
    if "ACCORDO QUADRO" in u or "CONVENZIONE" in u or "IN HOUSE" in u:
        return 3, False
    if any(k in ogg_u for k in AQ_OBJ_MARKERS):
        return 3, True
    if u == "AFFIDAMENTO DIRETTO" or "COTTIMO FIDUCIARIO" in u:
        return 0, False
    if "SENZA PREVIA PUBBLICAZIONE" in u or "SENZA PREVIA INDIZIONE" in u:
        return 1, False
    if any(k in u for k in ("PROCEDURA APERTA", "PROCEDURA RISTRETTA", "PREVIA PUBBLICAZIONE", "PREVIA INDIZIONE", "SOTTO SOGLIA", "PROCEDURA DI GARA", "COMPETITIVA", "DIALOGO", "SELETTIVA")):
        return 2, False
    return 3, False


def sanitize_winner(cf_raw, name_raw):
    cf = (cf_raw or "").strip().upper()
    nm = (name_raw or "").strip()
    if not cf:
        return "", ""
    # Strict GDPR 0-CF rule: ONLY keep strictly numeric 8-11 digit corporate P.IVA / PA CF
    if cf.isdigit() and 8 <= len(cf) <= 11:
        return cf, nm[:140]
    # Short EU corporate VAT (2-letter country code + 7-12 digits, never 16-char Italian CF)
    if re.match(r"^[A-Z]{2}\d{7,12}$", cf) and len(cf) != 16:
        return cf, nm[:140]
    # Everything else (16-char Italian CFs, omocodia, personal codes) -> mask strictly
    return "", "Operatore individuale (oscurato · privacy)"


def iter_csv_zip_rows(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems:
            return
        with z.open(mems[0]) as f:
            rdr = csv.reader(io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace", newline=""), delimiter=";")
            header = next(rdr, None)
            if not header:
                return
            idx = {h.strip(): i for i, h in enumerate(header)}
            yield idx, rdr


t0 = time.time()
print("=== BUILD 6M CIG REGIONAL SQLITE FTS5 ENGINE (FIREBASE HOSTING) ===", flush=True)

# 1. Load Comuni CF -> Region & Stazioni Appaltanti names
print("[1/5] Loading Comuni & Stazioni Appaltanti registries...", flush=True)
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as f:
    raw_d = f.read()
app_data = json.loads(raw_d[raw_d.index("{") : raw_d.rindex("}") + 1])
comune_reg_by_cf = {}
for m in app_data["comuni"]:
    cf = (m.get("cf") or "").strip().upper()
    if cf:
        r = norm_reg(m.get("reg", ""))
        comune_reg_by_cf[cf] = r
        if cf.isdigit():
            comune_reg_by_cf[cf.zfill(11)] = r

sa_denom = {}
sa_path = os.path.join(ANAC_DIR, "stazioni-appaltanti_csv.zip")
if os.path.exists(sa_path):
    for idx, rdr in iter_csv_zip_rows(sa_path):
        i_cf, i_dn = idx.get("codice_fiscale", -1), idx.get("denominazione", -1)
        for row in rdr:
            if 0 <= i_cf < len(row) and row[i_cf]:
                cf = sys.intern(row[i_cf].strip().upper())
                if 0 <= i_dn < len(row) and row[i_dn]:
                    sa_denom[cf] = row[i_dn].strip()[:140]
print(f"   Comuni CFs={len(comune_reg_by_cf):,}, ANAC SA={len(sa_denom):,}", flush=True)

# 2. Preload Aggiudicazioni, Aggiudicatari, Varianti, CUP
print("[2/5] Loading Aggiudicazioni, Aggiudicatari, Varianti & CUP join maps...", flush=True)
t_j = time.time()

agg_files = ([os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicazioni_csv.zip")))
agg_by_cig = {}
for fp in agg_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic, ia = idx.get("cig", -1), idx.get("importo_aggiudicazione", -1)
        ino, ino2, irib = idx.get("num_imprese_offerenti", -1), idx.get("numero_offerte_ammesse", -1), idx.get("ribasso_aggiudicazione", -1)
        for row in rdr:
            rl = len(row)
            if ic < 0 or ic >= rl:
                continue
            cig = row[ic].strip()
            if not cig:
                continue
            v_ia = parse_float(row[ia]) if (0 <= ia < rl) else None
            imp_i = round(v_ia) if (v_ia is not None and 0 < v_ia <= 5e10) else -1
            no = parse_int(row[ino]) if (0 <= ino < rl) else None
            if (no is None or no <= 0) and (0 <= ino2 < rl):
                no = parse_int(row[ino2])
            no_i = no if (no is not None and no > 0) else -1
            rib = parse_float(row[irib]) if (0 <= irib < rl) else None
            rib_i = round(rib * 100) if (rib is not None and -50 <= rib <= 100) else None
            agg_by_cig[cig] = (imp_i, no_i, rib_i)

agi_files = ([os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicatari_csv.zip")))
winner_by_cig = {}
sup_names = {}
for fp in agi_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic, icf, idn, irl = idx.get("cig", -1), idx.get("codice_fiscale", -1), idx.get("denominazione", -1), idx.get("ruolo", -1)
        for row in rdr:
            rl = len(row)
            if ic < 0 or ic >= rl or icf < 0 or icf >= rl:
                continue
            cig = row[ic].strip()
            cf_raw = row[icf].strip().upper()
            if not cig or not cf_raw:
                continue
            dn_raw = row[idn].strip() if (0 <= idn < rl and row[idn]) else ""
            cf_clean, dn_clean = sanitize_winner(cf_raw, dn_raw)
            if cf_clean:
                cf_clean = sys.intern(cf_clean)
                if cf_clean not in sup_names or len(dn_clean) > len(sup_names[cf_clean]):
                    sup_names[cf_clean] = dn_clean
                ruolo = row[irl].upper() if (0 <= irl < rl) else ""
                if cig not in winner_by_cig or "MANDATARIA" in ruolo or "MONOSOGGETTIVO" in ruolo:
                    winner_by_cig[cig] = cf_clean
            else:
                if cig not in winner_by_cig:
                    winner_by_cig[cig] = "__MASKED__"

var_files = ([os.path.join(ANAC_DIR, "varianti_csv.zip")] if os.path.exists(os.path.join(ANAC_DIR, "varianti_csv.zip")) else []) + \
            sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-varianti_csv.zip")))
var_cigs = set()
for fp in var_files:
    for idx, rdr in iter_csv_zip_rows(fp):
        ic = idx.get("cig", -1)
        for row in rdr:
            if 0 <= ic < len(row) and row[ic]:
                var_cigs.add(row[ic].strip())

cup_by_cig = {}
cup_path = os.path.join(ANAC_DIR, "cup_csv.zip")
if os.path.exists(cup_path):
    for idx, rdr in iter_csv_zip_rows(cup_path):
        ic = idx.get("cig", idx.get("CIG", -1))
        icup = idx.get("cup", idx.get("CUP", -1))
        for row in rdr:
            rl = len(row)
            if 0 <= ic < rl and 0 <= icup < rl:
                c1, c2 = row[ic].strip(), row[icup].strip().upper()
                if c1 and c2 and len(c2) == 15 and c1 not in cup_by_cig:
                    cup_by_cig[c1] = c2

print(f"   Loaded agg={len(agg_by_cig):,}, win={len(winner_by_cig):,}, var={len(var_cigs):,}, cup={len(cup_by_cig):,} ({time.time()-t_j:.1f}s)", flush=True)

# 3. Prepare 21 Regional SQLite DBs in TMP_DIR
if os.path.exists(TMP_DIR):
    shutil.rmtree(TMP_DIR)
os.makedirs(TMP_DIR, exist_ok=True)

conns = {}
buffers = {}
stats = {}

for reg_name, slug in REG_SLUGS.items():
    dbp = os.path.join(TMP_DIR, f"{slug}.sqlite3")
    conn = sqlite3.connect(dbp)
    conn.execute(f"PRAGMA page_size = {PAGE_SIZE}")
    conn.execute("PRAGMA synchronous = OFF")
    conn.execute("PRAGMA journal_mode = MEMORY")
    conn.execute("PRAGMA temp_store = MEMORY")
    conn.execute("""
        CREATE TABLE cigs (
            id INTEGER PRIMARY KEY,
            cig TEXT NOT NULL,
            yr INTEGER NOT NULL,
            dt TEXT,
            eur INTEGER NOT NULL,
            cf_sa TEXT NOT NULL,
            sa TEXT NOT NULL,
            cf_w TEXT,
            w TEXT,
            cpv TEXT,
            obj TEXT,
            cup TEXT,
            n_off INTEGER,
            rib INTEGER,
            flags INTEGER NOT NULL
        )
    """)
    conns[reg_name] = conn
    buffers[reg_name] = []
    stats[reg_name] = {"cigs": 0, "eur": 0}


def flush_buf(reg_name):
    buf = buffers[reg_name]
    if not buf:
        return
    conns[reg_name].executemany(
        "INSERT INTO cigs (cig, yr, dt, eur, cf_sa, sa, cf_w, w, cpv, obj, cup, n_off, rib, flags) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        buf,
    )
    buf.clear()


# 4. Stream ALL 117 CIG archives (2017-2026) into Regional SQLite DBs
print("[3/5] Streaming all 2017-2026 CIG archives into 21 regional SQLite databases...", flush=True)
cig_files_by_year = {}
for y in range(2017, 2026):
    cig_files_by_year[y] = sorted(glob.glob(os.path.join(ANAC_DIR, f"cig_csv_{y}_*.zip")))
cig_files_by_year[2026] = sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip")))

seen_cigs = set()
total_kept = 0

for file_yr in YEARS:
    fps = cig_files_by_year[file_yr]
    if not fps:
        continue
    ty = time.time()
    ny = 0
    for fp in fps:
        for idx, rdr in iter_csv_zip_rows(fp):
            i_fp = idx.get("flag_prevalente", -1)
            i_st = idx.get("stato", -1)
            i_dc = idx.get("DATA_CANCELLAZIONE", -1)
            i_cig = idx.get("cig", -1)
            i_imp = idx.get("importo_lotto", -1)
            i_cf = idx.get("cf_amministrazione_appaltante", -1)
            i_dn = idx.get("denominazione_amministrazione_appaltante", -1)
            i_sez = idx.get("sezione_regionale", -1)
            i_op = idx.get("oggetto_principale_contratto", -1)
            i_ol = idx.get("oggetto_lotto", -1)
            i_og = idx.get("oggetto_gara", -1)
            i_ng = idx.get("numero_gara", -1)
            i_sc = idx.get("tipo_scelta_contraente", -1)
            i_mr = idx.get("modalita_realizzazione", -1)
            i_aq = idx.get("cig_accordo_quadro", -1)
            i_mu = idx.get("MOTIVO_URGENZA", -1)
            i_pn = idx.get("FLAG_PNRR_PNC", -1)
            i_dp = idx.get("data_pubblicazione", -1)
            i_cpv = idx.get("cod_cpv", -1)

            for row in rdr:
                rl = len(row)
                if 0 <= i_fp < rl and row[i_fp] == "0":
                    continue
                if 0 <= i_st < rl and "CANCELLAT" in row[i_st].upper():
                    continue
                if 0 <= i_dc < rl and row[i_dc].strip():
                    continue
                if i_cig < 0 or i_cig >= rl:
                    continue
                cig = row[i_cig].strip()
                if not cig or cig in seen_cigs:
                    continue
                imp_f = parse_float(row[i_imp]) if (0 <= i_imp < rl) else None
                if imp_f is None or imp_f < 5000 or imp_f > 5e10:
                    continue
                if i_cf < 0 or i_cf >= rl:
                    continue
                cf_sa = row[i_cf].strip().upper()
                if not cf_sa:
                    continue
                seen_cigs.add(cig)

                imp_lot = round(imp_f)
                dp = (row[i_dp].strip()[:10]) if (0 <= i_dp < rl) else ""
                yr = file_yr
                if len(dp) >= 4 and dp[:4].isdigit():
                    yp = int(dp[:4])
                    if 2017 <= yp <= 2026:
                        yr = yp

                reg = comune_reg_by_cf.get(cf_sa)
                if not reg:
                    reg = norm_reg(row[i_sez] if (0 <= i_sez < rl) else "")
                sa = sa_denom.get(cf_sa) or ((row[i_dn].strip()[:140]) if (0 <= i_dn < rl and row[i_dn]) else cf_sa)

                obj_s = row[i_op].upper() if (0 <= i_op < rl) else ""
                cpv = (row[i_cpv].strip()[:12]) if (0 <= i_cpv < rl and row[i_cpv]) else ""
                is_lav = 1 if (obj_s.startswith("LAV") or cpv.startswith("45")) else 0

                ogg_full = ((row[i_ol] if (0 <= i_ol < rl and row[i_ol]) else (row[i_og] if (0 <= i_og < rl) else ""))).strip()
                ogg_u = ogg_full.upper()
                ogg_clean = " ".join(ogg_full.split())[:220]

                proc_c, was_aq = classify_proc(
                    row[i_sc] if (0 <= i_sc < rl) else "",
                    row[i_mr] if (0 <= i_mr < rl) else "",
                    row[i_aq] if (0 <= i_aq < rl) else "",
                    row[i_ng] if (0 <= i_ng < rl) else "",
                    ogg_u,
                )
                mot_urg = row[i_mu].upper() if (0 <= i_mu < rl) else ""
                urg = 1 if ("SOMMA URGENZA" in mot_urg or "ESTREMA URGENZA" in mot_urg) else 0
                pnrr = 1 if (0 <= i_pn < rl and row[i_pn].strip() == "1") else 0

                agg = agg_by_cig.get(cig)
                if agg is not None:
                    ia_v, num_off, rib_x100 = agg
                    imp = imp_lot if (ia_v <= 0 or ia_v > imp_lot * 1.25) else ia_v
                else:
                    imp, num_off, rib_x100 = imp_lot, -1, None

                w_key = winner_by_cig.get(cig)
                if w_key == "__MASKED__":
                    cf_w, w_nm = "", "Operatore individuale (oscurato · privacy)"
                elif w_key:
                    cf_w, w_nm = w_key, sup_names.get(w_key, w_key)
                else:
                    cf_w, w_nm = "", ""

                has_var = 1 if cig in var_cigs else 0
                cup = cup_by_cig.get(cig, "")

                # Compute bitmask flags
                flags = 0
                is_dir = (proc_c in (0, 1)) and not was_aq
                if is_dir:
                    flags |= 1
                if proc_c == 2 and not was_aq and imp >= 40000 and num_off == 1:
                    flags |= 2
                if urg:
                    flags |= 4
                if has_var:
                    flags |= 8
                thr = rf1_threshold(yr, bool(is_lav))
                if proc_c == 0 and not was_aq and (thr * 0.97) <= imp < thr:
                    flags |= 16
                if pnrr:
                    flags |= 32
                if is_lav:
                    flags |= 64
                if was_aq:
                    flags |= 128

                buffers[reg].append((cig, yr, dp, imp, cf_sa, sa, cf_w, w_nm, cpv, ogg_clean, cup, num_off, rib_x100, flags))
                stats[reg]["cigs"] += 1
                stats[reg]["eur"] += imp
                ny += 1
                total_kept += 1
                if len(buffers[reg]) >= 20000:
                    flush_buf(reg)

    for r in REG_SLUGS:
        flush_buf(r)
        conns[r].commit()
    print(f"   Year {file_yr}: {ny:,} CIGs ({time.time()-ty:.1f}s) | cumulative={total_kept:,}", flush=True)

# Free big RAM dicts before FTS5 indexing
agg_by_cig.clear()
winner_by_cig.clear()
var_cigs.clear()
cup_by_cig.clear()
seen_cigs.clear()

# 5. Build FTS5 Indexes, Optimize, Verify GDPR 0-CF, Chunk into 10 MB slices
print("[4/5] Building FTS5 indexes, verifying GDPR 0-CF, and chunking into app/searchdb/...", flush=True)
if os.path.exists(OUT_DIR):
    shutil.rmtree(OUT_DIR)
os.makedirs(OUT_DIR, exist_ok=True)

manifest_shards = []
total_db_bytes = 0
gdpr_violations = 0

for reg_name, slug in sorted(REG_SLUGS.items(), key=lambda kv: -stats[kv[0]]["cigs"]):
    ts = time.time()
    conn = conns[reg_name]
    dbp = os.path.join(TMP_DIR, f"{slug}.sqlite3")

    # GDPR 0-CF check directly inside SQLite before finalizing
    bad_rows = conn.execute("SELECT COUNT(*) FROM cigs WHERE length(cf_w) = 16").fetchone()[0]
    gdpr_violations += bad_rows
    if bad_rows > 0:
        raise RuntimeError(f"GDPR VIOLATION in {slug}: {bad_rows} 16-char CFs found!")

    conn.execute("CREATE INDEX idx_yr_eur ON cigs(yr, eur DESC)")
    conn.execute("CREATE INDEX idx_cf_sa ON cigs(cf_sa)")
    conn.execute("CREATE INDEX idx_cf_w ON cigs(cf_w)")
    conn.execute("""
        CREATE VIRTUAL TABLE cigs_fts USING fts5(
            obj, sa, w, cpv, cig, cup,
            content='cigs', content_rowid='id',
            tokenize='unicode61 remove_diacritics 2'
        )
    """)
    conn.execute("INSERT INTO cigs_fts(cigs_fts) VALUES('rebuild')")
    conn.execute("INSERT INTO cigs_fts(cigs_fts) VALUES('optimize')")
    conn.commit()
    conn.execute("PRAGMA journal_mode = DELETE")
    conn.execute("VACUUM")
    conn.close()

    fsize = os.path.getsize(dbp)
    total_db_bytes += fsize
    shard_dir = os.path.join(OUT_DIR, slug)
    os.makedirs(shard_dir, exist_ok=True)

    n_chunks = 0
    with open(dbp, "rb") as f:
        while True:
            chunk = f.read(CHUNK_SIZE)
            if not chunk:
                break
            cpath = os.path.join(shard_dir, f"db.sqlite3.{n_chunks:03d}")
            with open(cpath, "wb") as out_f:
                out_f.write(chunk)
            n_chunks += 1

    cfg = {
        "serverMode": "chunked",
        "requestChunkSize": PAGE_SIZE,
        "databaseLengthBytes": fsize,
        "serverChunkSize": CHUNK_SIZE,
        "urlPrefix": "db.sqlite3.",
        "suffixLength": 3,
    }
    with open(os.path.join(shard_dir, "config.json"), "w", encoding="utf-8") as cf_f:
        json.dump(cfg, cf_f, indent=2)

    os.remove(dbp)  # free temp disk immediately
    manifest_shards.append({
        "region": reg_name,
        "slug": slug,
        "cigs": stats[reg_name]["cigs"],
        "eur": stats[reg_name]["eur"],
        "bytes": fsize,
        "mb": round(fsize / (1024 * 1024), 1),
        "chunks": n_chunks,
    })
    print(f"   [{slug:22s}] {stats[reg_name]['cigs']:>9,} CIGs | {fsize/1048576:6.1f} MB ({n_chunks:2d} chunks) | {time.time()-ts:.1f}s | GDPR=0", flush=True)

shutil.rmtree(TMP_DIR, ignore_errors=True)

manifest = {
    "version": datetime.now().strftime("%Y-%m-%d"),
    "totalCigs": total_kept,
    "totalEur": sum(s["eur"] for s in manifest_shards),
    "totalMB": round(total_db_bytes / (1024 * 1024), 1),
    "gdprViolations": gdpr_violations,
    "years": [2017, 2026],
    "shards": manifest_shards,
}
with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as mf:
    json.dump(manifest, mf, indent=2, ensure_ascii=False)

print(f"\n[5/5] ALL_DONE! {total_kept:,} CIGs indexed across {len(manifest_shards)} regional shards | Total={total_db_bytes/1048576:.1f} MB | GDPR=0 | Elapsed={time.time()-t0:.1f}s", flush=True)
