"""
Fase 0 — ETL MEF "Patrimonio della PA" 2024 -> data/patrimonio_unified/patrimonio_master.sqlite
Processa tutti i 63 file ufficiali MEF (CC-BY 4.0):
  - Dati_Adempimento_Anno_2024.csv (11.228 PA, tutti i 7.896 Comuni)
  - 31 archivi Imm_*_2024.zip (3.368.022 unita' immobiliari pubbliche -> aggregati per PA + lookup indirizzi)
  - 31 archivi Det_*_2024.zip (578.189 detenzioni/concessioni/locazioni a terzi -> 100% join con Imm)

GDPR 0-CF rigoroso:
  - Ogni record con Sogg. ricevente (tipo) == 'PF' oppure CF a 16 caratteri viene oscurato
    (beneficiario_nome = '[Persona fisica - vedi MEF]', beneficiario_cf = '').
  - Solo le Persone Giuridiche (PG) con CF/P.IVA numerico <=11 cifre mantengono denominazione e CF.
"""
import csv
import glob
import io
import os
import re
import sqlite3
import time
import zipfile
from collections import defaultdict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MEF_DIR = os.path.join(BASE_DIR, "data", "patrimonio_mef")
OUT_DIR = os.path.join(BASE_DIR, "data", "patrimonio_unified")
DB_PATH = os.path.join(OUT_DIR, "patrimonio_master.sqlite")

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
EUR_BAD = re.compile(r"[^\d,.\-]")


def norm_cf(v):
    s = (v or "").strip("[] \t\r\n").upper()
    if s.isdigit() and len(s) < 11:
        s = s.zfill(11)
    return s


def parse_num(v):
    s = (v or "").strip()
    if not s:
        return 0.0
    s = EUR_BAD.sub("", s)
    if not s:
        return 0.0
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


def parse_year(dt_str):
    s = (dt_str or "").strip()
    if len(s) >= 4:
        if s[-4:].isdigit():
            return int(s[-4:])
        if s[:4].isdigit():
            return int(s[:4])
    return 0


def sanitize_beneficiary(sogg_tipo, nome, cf_raw, is_pa):
    st = (sogg_tipo or "").strip().upper()
    cf = norm_cf(cf_raw)
    nm = " ".join((nome or "").split())
    if st == "PF" or CF16_RE.search(cf) or CF16_RE.search(nm):
        return "PF", "", "[Persona fisica — dato oscurato GDPR]"
    if cf and not (cf.isdigit() and 8 <= len(cf) <= 11):
        cf = ""
    if not nm:
        nm = "[Soggetto non indicato]"
    return ("PA" if (is_pa or "").strip().lower().startswith("s") else "PG"), cf, nm


def norm_region(r):
    s = (r or "").strip().upper()
    s = s.replace("'", "'").replace("  ", " ")
    if "VALLE" in s and "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTINO" in s or "BOLZANO" in s or "TRENTO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    return s


def init_db():
    os.makedirs(OUT_DIR, exist_ok=True)
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    con = sqlite3.connect(DB_PATH)
    con.execute("PRAGMA journal_mode=WAL")
    con.execute("PRAGMA synchronous=OFF")
    con.executescript("""
    CREATE TABLE mef_enti (
        cf TEXT PRIMARY KEY,
        denominazione TEXT,
        tipologia TEXT,
        macrocategoria TEXT,
        regione TEXT,
        provincia TEXT,
        comune TEXT,
        cod_catastale TEXT,
        adempiente INTEGER,
        dich_negativa INTEGER,
        dich_completezza INTEGER,
        n_prop INTEGER,
        n_det_passiva INTEGER,
        n_det_terzi INTEGER,
        n_imm_totali INTEGER DEFAULT 0,
        n_imm_inutilizzati INTEGER DEFAULT 0,
        n_imm_terzi INTEGER DEFAULT 0,
        mq_totali REAL DEFAULT 0,
        mq_inutilizzati REAL DEFAULT 0,
        canone_attivo_tot REAL DEFAULT 0,
        n_canone_zero INTEGER DEFAULT 0,
        n_concessioni_gratuite INTEGER DEFAULT 0,
        n_scadute INTEGER DEFAULT 0,
        n_pg_private INTEGER DEFAULT 0
    );

    CREATE TABLE records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fonte TEXT,
        ente_cf TEXT,
        ente_nome TEXT,
        tipologia_ente TEXT,
        regione TEXT,
        provincia TEXT,
        comune TEXT,
        categoria TEXT,
        tipo_titolo TEXT,
        oggetto TEXT,
        indirizzo TEXT,
        mq REAL,
        sogg_tipo TEXT,
        beneficiario_cf TEXT,
        beneficiario_nome TEXT,
        canone_eur REAL,
        data_inizio TEXT,
        data_scadenza TEXT,
        scaduta INTEGER,
        canone_zero INTEGER,
        lat REAL,
        lon REAL,
        url_fonte TEXT,
        anno INTEGER
    );
    """)
    return con


def main():
    t0 = time.time()
    con = init_db()

    # 1. Load Dati_Adempimento_Anno_2024.csv
    ademp_path = os.path.join(MEF_DIR, "Dati_Adempimento_Anno_2024.csv")
    enti_rows = []
    seen_cf = set()
    with open(ademp_path, encoding="latin-1", errors="replace", newline="") as f:
        r = csv.DictReader(f, delimiter=";")
        for row in r:
            cf = norm_cf(row.get("Amministrazione Codice Fiscale", ""))
            if not cf or cf in seen_cf:
                continue
            seen_cf.add(cf)
            enti_rows.append((
                cf,
                (row.get("Amministrazione Denominazione") or "").strip(),
                (row.get("Tipologia Amministrazione") or "").strip(),
                (row.get("Macrocategoria Amministrazione") or "").strip(),
                norm_region(row.get("Regione (Amministrazione)")),
                (row.get("Provincia (Amministrazione)") or "").strip(),
                (row.get("Comune (Amministrazione)") or "").strip(),
                (row.get("Cod. Comune (Amministrazione)") or "").strip(),
                1 if (row.get("Invio comunicazione") or "").strip().lower().startswith("s") else 0,
                1 if (row.get("Dichiarazione negativa") or "").strip().lower().startswith("s") else 0,
                1 if (row.get("Dich. di completezza dei dati") or "").strip().lower().startswith("s") else 0,
                int(parse_num(row.get("Numero beni in proprietà"))),
                int(parse_num(row.get("Numero beni in detenzione"))),
                int(parse_num(row.get("Numero detenzioni a terzi"))),
            ))
    con.executemany("""
        INSERT INTO mef_enti (
            cf, denominazione, tipologia, macrocategoria, regione, provincia, comune,
            cod_catastale, adempiente, dich_negativa, dich_completezza,
            n_prop, n_det_passiva, n_det_terzi
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """, enti_rows)
    con.commit()
    print(f"[1/3] Adempimento loaded: {len(enti_rows):,} PA in {time.time()-t0:.1f}s")

    # 2. Scan all 31 Imm_*_2024.zip -> build per-PA portfolio stats + ID bene -> address lookup for third-party UIs
    imm_zips = sorted(glob.glob(os.path.join(MEF_DIR, "imm", "*.zip")))
    pa_stats = defaultdict(lambda: [0, 0, 0, 0.0, 0.0])  # tot, inutil, terzi, mq_tot, mq_inutil
    imm_lookup = {}  # id_bene -> (indirizzo, comune_bene, finalita, lat, lon)
    tot_imm = 0
    for zp in imm_zips:
        with zipfile.ZipFile(zp) as z:
            for nm in z.namelist():
                if not nm.lower().endswith(".csv"):
                    continue
                with z.open(nm) as bf:
                    r = csv.DictReader(io.TextIOWrapper(bf, encoding="latin-1", errors="replace"), delimiter=";")
                    for row in r:
                        tot_imm += 1
                        cf = norm_cf(row.get("Amministrazione Codice Fiscale", ""))
                        mq = parse_num(row.get("Superficie di Riferimento (mq)") or row.get("Superficie (mq)"))
                        if mq > 5e7:
                            mq = 0.0
                        util = (row.get("Utilizzo del bene") or "").strip().lower()
                        inutil = 1 if ("non utilizzato" in util or "inutilizzat" in util) else 0
                        terzi = 1 if ((row.get("ui data interamente a terzi") or "").startswith("S") or
                                      (row.get("ui data parzialmente a terzi") or "").startswith("S")) else 0
                        st = pa_stats[cf]
                        st[0] += 1
                        st[1] += inutil
                        st[2] += terzi
                        st[3] += mq
                        if inutil:
                            st[4] += mq
                        if terzi:
                            ib = (row.get("ID bene") or "").strip()
                            if ib:
                                ind = " ".join(f"{row.get('Indirizzo','')} {row.get('Numero Civico','')}".split())
                                fin = (row.get("Altra finalità") or row.get("Finalità") or "").strip()
                                lat = parse_num(row.get("Latitudine"))
                                lon = parse_num(row.get("Longitudine"))
                                imm_lookup[ib] = (ind[:160], (row.get("Comune del bene") or "").strip(), fin[:140], lat, lon)

    con.executemany("""
        UPDATE mef_enti SET n_imm_totali=?, n_imm_inutilizzati=?, n_imm_terzi=?, mq_totali=?, mq_inutilizzati=?
        WHERE cf=?
    """, [(v[0], v[1], v[2], round(v[3], 1), round(v[4], 1), cf) for cf, v in pa_stats.items()])
    con.commit()
    print(f"[2/3] Immobili scanned: {tot_imm:,} rows, {len(imm_lookup):,} third-party addresses mapped in {time.time()-t0:.1f}s")

    # 3. Scan all 31 Det_*_2024.zip -> join with imm_lookup -> insert into unified records + update PA stats
    det_zips = sorted(glob.glob(os.path.join(MEF_DIR, "det", "*.zip")))
    det_pa = defaultdict(lambda: [0.0, 0, 0, 0, 0])  # canone_sum, n_zero, n_grat, n_scad, n_pg_priv
    batch = []
    tot_det = 0
    joined = 0
    MEF_URL = "https://www.de.mef.gov.it/it/attivita_istituzionali/patrimonio_pubblico/censimento_immobili_pubblici/open_data_immobili/detenzioni_favore_di_terzi_2024.html"

    def flush():
        if not batch:
            return
        con.executemany("""
            INSERT INTO records (
                fonte, ente_cf, ente_nome, tipologia_ente, regione, provincia, comune,
                categoria, tipo_titolo, oggetto, indirizzo, mq, sogg_tipo,
                beneficiario_cf, beneficiario_nome, canone_eur, data_inizio,
                data_scadenza, scaduta, canone_zero, lat, lon, url_fonte, anno
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, batch)
        batch.clear()

    for zp in det_zips:
        with zipfile.ZipFile(zp) as z:
            for nm in z.namelist():
                if not nm.lower().endswith(".csv"):
                    continue
                with z.open(nm) as bf:
                    r = csv.DictReader(io.TextIOWrapper(bf, encoding="latin-1", errors="replace"), delimiter=";")
                    for row in r:
                        tot_det += 1
                        cf = norm_cf(row.get("Amministrazione Codice Fiscale", ""))
                        ente_nome = (row.get("Amministrazione Denominazione") or "").strip()
                        tip_amm = (row.get("Tipologia Amministrazione") or "").strip()
                        reg = norm_region(row.get("Regione (Amministrazione)"))
                        prov = (row.get("Provincia (Amministrazione)") or "").strip()
                        com = (row.get("Comune (Amministrazione)") or "").strip()

                        tipo_det = (row.get("Tipo detenzione a terzi") or "").strip()
                        natura = (row.get("Natura del bene") or "").strip()
                        tip_bene = (row.get("Tipologia Bene Immobile") or "").strip()
                        mq = parse_num(row.get("Superficie in detenzione") or row.get("Superficie di Riferimento (mq)"))
                        canone = parse_num(row.get("Canone annuale"))
                        d_ini = (row.get("Data decorrenza") or "").strip()
                        d_scad = (row.get("Data scadenza") or "").strip()
                        scad_yr = parse_year(d_scad)
                        scaduta = 1 if (1950 <= scad_yr <= 2024) else 0
                        can_zero = 1 if canone <= 0 else 0

                        sogg_t, ben_cf, ben_nm = sanitize_beneficiary(
                            row.get("Sogg. ricevente (tipo)"),
                            row.get("Sogg. ricevente (denominaz.)"),
                            row.get("Sogg. ricevente (CF)"),
                            row.get("Soggetto ricevente PA"),
                        )

                        ib = (row.get("ID bene") or "").strip()
                        im = imm_lookup.get(ib)
                        if im:
                            joined += 1
                            ind, com_b, fin, lat, lon = im
                            if com_b and not com:
                                com = com_b
                        else:
                            ind, fin, lat, lon = "", "", 0.0, 0.0

                        oggetto = tip_bene
                        if fin and fin.lower() not in ("altro", tip_bene.lower()):
                            oggetto = f"{tip_bene} — {fin}" if tip_bene else fin
                        if natura and not oggetto:
                            oggetto = natura

                        # Categorize cleanly
                        ol = (oggetto + " " + tipo_det).lower()
                        if any(k in ol for k in ("sportiv", "palestra", "piscina", "campo calcio", "stadio")):
                            cat = "Impianto Sportivo"
                        elif "concessione" in tipo_det.lower():
                            cat = "Concessione Immobiliare"
                        elif "uso gratuito" in tipo_det.lower():
                            cat = "Comodato / Uso Gratuito"
                        elif "gestione per conto" in tipo_det.lower():
                            cat = "Gestione per Conto"
                        else:
                            cat = "Locazione Immobiliare"

                        dp = det_pa[cf]
                        dp[0] += canone
                        dp[1] += can_zero
                        if "gratuit" in tipo_det.lower():
                            dp[2] += 1
                        dp[3] += scaduta
                        if sogg_t == "PG":
                            dp[4] += 1

                        batch.append((
                            "MEF_PA_2024", cf, ente_nome, tip_amm, reg, prov, com,
                            cat, tipo_det, oggetto[:240], ind[:180], round(mq, 1),
                            sogg_t, ben_cf, ben_nm[:180], round(canone, 2),
                            d_ini, d_scad, scaduta, can_zero, lat, lon, MEF_URL, 2024
                        ))
                        if len(batch) >= 10000:
                            flush()
    flush()

    con.executemany("""
        UPDATE mef_enti SET canone_attivo_tot=?, n_canone_zero=?, n_concessioni_gratuite=?, n_scadute=?, n_pg_private=?
        WHERE cf=?
    """, [(round(v[0], 2), v[1], v[2], v[3], v[4], cf) for cf, v in det_pa.items()])

    con.executescript("""
    CREATE INDEX idx_rec_reg ON records(regione);
    CREATE INDEX idx_rec_cf ON records(ente_cf);
    CREATE INDEX idx_rec_fonte ON records(fonte);
    CREATE INDEX idx_rec_sogg ON records(sogg_tipo);
    """)
    con.commit()

    # GDPR 0-CF verification gate!
    bad = 0
    for (bcf, bnm) in con.execute("SELECT beneficiario_cf, beneficiario_nome FROM records"):
        if (bcf and CF16_RE.search(bcf)) or (bnm and CF16_RE.search(bnm)):
            bad += 1
    print(f"[3/3] Detenzioni loaded: {tot_det:,} (joined w/ address: {joined:,}, {joined*100/tot_det:.1f}%) in {time.time()-t0:.1f}s")
    print(f"      GDPR 0-CF16 audit: {bad} leaks | DB size: {os.path.getsize(DB_PATH)/1024/1024:.1f} MB")
    assert bad == 0, f"GDPR LEAK DETECTED: {bad}"
    con.close()


if __name__ == "__main__":
    main()
