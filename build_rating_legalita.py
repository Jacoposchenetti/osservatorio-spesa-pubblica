#!/usr/bin/env python3
"""
build_rating_legalita.py — AGCM Rating di Legalità & Revoche / Sospensioni (PG only)
Source: https://www.agcm.it/risorse/elenco_rating.xlsx (official AGCM public list, ~18k PG firms)
Cross-matches against:
  - ANAC 6M Suppliers (app/anac_radar.js)
  - AGCM Antitrust/Consumer sanctions (app/agcm_cdc.js)
  - Party Donations PG (app/donazioni_3k.json.gz)
  - Partecipate MEF (app/partecipate_8k.json.gz)
  - RNA State Aids PG (app/rna_aiuti_pg.json.gz)
Outputs:
  - app/rating_legalita.js (summary + revocations/suspensions + top cross-matched firms)
  - app/rating_legalita_all.json.gz (full searchable archive of all ~18k PG ratings)
Strict GDPR 0-PF / 0-CF16 enforced.
"""
import datetime, gzip, json, os, re, ssl, time, urllib.request
from collections import Counter
import openpyxl

ROOT = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(ROOT, "app")
CACHE_DIR = os.path.join(ROOT, "data", "rating_legalita")
os.makedirs(CACHE_DIR, exist_ok=True)

XLSX_URL = "https://www.agcm.it/risorse/elenco_rating.xlsx"
XLSX_PATH = os.path.join(CACHE_DIR, "elenco_rating.xlsx")

CF11_RE = re.compile(r"^\d{11}$")
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b")

PROV_TO_REG = {
    "TO":"PIEMONTE","VC":"PIEMONTE","NO":"PIEMONTE","CN":"PIEMONTE","AT":"PIEMONTE","AL":"PIEMONTE","BI":"PIEMONTE","VB":"PIEMONTE",
    "AO":"VALLE D'AOSTA",
    "VA":"LOMBARDIA","CO":"LOMBARDIA","SO":"LOMBARDIA","MI":"LOMBARDIA","BG":"LOMBARDIA","BS":"LOMBARDIA","PV":"LOMBARDIA","CR":"LOMBARDIA","MN":"LOMBARDIA","LC":"LOMBARDIA","LO":"LOMBARDIA","MB":"LOMBARDIA",
    "BZ":"TRENTINO-ALTO ADIGE","TN":"TRENTINO-ALTO ADIGE",
    "VR":"VENETO","VI":"VENETO","BL":"VENETO","TV":"VENETO","VE":"VENETO","PD":"VENETO","RO":"VENETO",
    "UD":"FRIULI-VENEZIA GIULIA","GO":"FRIULI-VENEZIA GIULIA","TS":"FRIULI-VENEZIA GIULIA","PN":"FRIULI-VENEZIA GIULIA",
    "IM":"LIGURIA","SV":"LIGURIA","GE":"LIGURIA","SP":"LIGURIA",
    "PC":"EMILIA-ROMAGNA","PR":"EMILIA-ROMAGNA","RE":"EMILIA-ROMAGNA","MO":"EMILIA-ROMAGNA","BO":"EMILIA-ROMAGNA","FE":"EMILIA-ROMAGNA","RA":"EMILIA-ROMAGNA","FC":"EMILIA-ROMAGNA","RN":"EMILIA-ROMAGNA",
    "MS":"TOSCANA","LU":"TOSCANA","PT":"TOSCANA","FI":"TOSCANA","LI":"TOSCANA","PI":"TOSCANA","AR":"TOSCANA","SI":"TOSCANA","GR":"TOSCANA","PO":"TOSCANA",
    "PG":"UMBRIA","TR":"UMBRIA",
    "PU":"MARCHE","AN":"MARCHE","MC":"MARCHE","AP":"MARCHE","FM":"MARCHE",
    "VT":"LAZIO","RI":"LAZIO","RM":"LAZIO","LT":"LAZIO","FR":"LAZIO",
    "AQ":"ABRUZZO","TE":"ABRUZZO","PE":"ABRUZZO","CH":"ABRUZZO",
    "CB":"MOLISE","IS":"MOLISE",
    "CE":"CAMPANIA","BN":"CAMPANIA","NA":"CAMPANIA","AV":"CAMPANIA","SA":"CAMPANIA",
    "FG":"PUGLIA","BA":"PUGLIA","TA":"PUGLIA","BR":"PUGLIA","LE":"PUGLIA","BT":"PUGLIA",
    "PZ":"BASILICATA","MT":"BASILICATA",
    "CS":"CALABRIA","CZ":"CALABRIA","RC":"CALABRIA","KR":"CALABRIA","VV":"CALABRIA",
    "TP":"SICILIA","PA":"SICILIA","ME":"SICILIA","AG":"SICILIA","CL":"SICILIA","EN":"SICILIA","CT":"SICILIA","RG":"SICILIA","SR":"SICILIA",
    "SS":"SARDEGNA","NU":"SARDEGNA","CA":"SARDEGNA","OR":"SARDEGNA","SU":"SARDEGNA","OT":"SARDEGNA","OG":"SARDEGNA","VS":"SARDEGNA","CI":"SARDEGNA",
}


def fmt_dt(v):
    if isinstance(v, (datetime.datetime, datetime.date)):
        return v.strftime("%Y-%m-%d")
    s = str(v or "").strip()
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", s)
    if m:
        return f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    return s[:16]


def download_xlsx():
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    req = urllib.request.Request(XLSX_URL, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
            b = r.read()
        if b[:2] == b"PK" and len(b) > 50000:
            open(XLSX_PATH, "wb").write(b)
            print(f"Downloaded fresh AGCM Rating XLSX ({len(b)/1024:.1f} KB)")
            return
    except Exception as e:
        print(f"WARN download failed ({e}), using cached file if present")
    if not os.path.exists(XLSX_PATH):
        raise SystemExit("ERROR: elenco_rating.xlsx missing")


def load_cross():
    anac = {}
    ap = os.path.join(APP_DIR, "anac_radar.js")
    if os.path.exists(ap):
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", open(ap, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            for k in ("suppliers", "entities"):
                for x in d.get(k, []) or []:
                    cf = str(x.get("cf") or "").strip()
                    if CF11_RE.match(cf):
                        anac[cf] = max(anac.get(cf, 0.0), float(x.get("eur") or 0))
    agcm_sanz = {}
    gp = os.path.join(APP_DIR, "agcm_cdc.js")
    if os.path.exists(gp):
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", open(gp, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            for x in d.get("entityCross", []) or []:
                cf = str(x.get("cf") or "").strip()
                if CF11_RE.match(cf):
                    agcm_sanz[cf] = float(x.get("totSanzEur") or 0)
    don = {}
    dp = os.path.join(APP_DIR, "donazioni_3k.json.gz")
    if os.path.exists(dp):
        d = json.loads(gzip.open(dp, "rt", encoding="utf-8").read())
        for r in d.get("rows", []):
            if isinstance(r, list) and len(r) >= 7 and CF11_RE.match(str(r[6] or "")):
                don[str(r[6])] = max(don.get(str(r[6]), 0.0), float(r[2] or 0))
    rna = {}
    rp = os.path.join(APP_DIR, "rna_aiuti_pg.json.gz")
    if os.path.exists(rp):
        d = json.loads(gzip.open(rp, "rt", encoding="utf-8").read())
        for r in d.get("rows", []):
            if isinstance(r, list) and len(r) >= 6 and CF11_RE.match(str(r[0] or "")):
                rna[str(r[0])] = float(r[5] or 0)
    return anac, agcm_sanz, don, rna


def main():
    t0 = time.time()
    download_xlsx()
    anac, agcm_sanz, don, rna = load_cross()

    wb = openpyxl.load_workbook(XLSX_PATH, read_only=True, data_only=True)
    ws = wb.active
    updated_str = ""
    rows_out = []
    by_esito = Counter()
    by_stars = Counter()
    by_reg = Counter()
    revoked_list = []
    sanz_cross = []
    anac_cross = []
    don_cross = []

    for i, r in enumerate(ws.iter_rows(values_only=True)):
        if i == 0:
            updated_str = fmt_dt(r[1]) if len(r) > 1 else ""
            continue
        if i == 1:
            continue
        if not r or len(r) < 6:
            continue
        proc = str(r[0] or "").strip()
        cf_raw = re.sub(r"\D+", "", str(r[1] or "").strip())
        if len(cf_raw) == 10:
            cf_raw = "0" + cf_raw
        if not CF11_RE.match(cf_raw):
            continue
        sede = " ".join(str(r[2] or "").split())[:70]
        nome = " ".join(str(r[3] or "").split())[:110]
        if not nome or CF16_RE.search(nome + " " + sede):
            continue
        dt_dec = fmt_dt(r[4])
        esito = " ".join(str(r[5] or "").split())[:60]
        rating = " ".join(str(r[6] or "").split())[:15] if len(r) > 6 else ""
        dt_scad = fmt_dt(r[7]) if len(r) > 7 else ""

        mp = re.search(r"\(([A-Z]{2})\)", sede)
        prov = mp.group(1) if mp else ""
        reg = PROV_TO_REG.get(prov, "ALTRO")

        is_neg = bool(re.search(r"revoc|annull|sospes|riduz", esito, re.I))
        a_eur = round(anac.get(cf_raw, 0.0), 0)
        g_eur = round(agcm_sanz.get(cf_raw, 0.0), 0)
        d_eur = round(don.get(cf_raw, 0.0), 0)
        r_eur = round(rna.get(cf_raw, 0.0), 0)

        by_esito[esito or "Altro"] += 1
        by_stars[rating or "—"] += 1
        by_reg[reg] += 1

        rec = [cf_raw, nome, reg, sede, proc, dt_dec, esito, rating, dt_scad, int(is_neg), a_eur, r_eur, d_eur, g_eur]
        rows_out.append(rec)

        obj = {
            "cf": cf_raw, "nome": nome, "reg": reg, "sede": sede, "proc": proc,
            "dt": dt_dec, "esito": esito, "rating": rating, "scad": dt_scad,
            "isNeg": is_neg, "anacEur": a_eur, "rnaEur": r_eur, "donEur": d_eur, "agcmSanzEur": g_eur,
        }
        if is_neg:
            revoked_list.append(obj)
        if g_eur > 0:
            sanz_cross.append(obj)
        if a_eur > 0:
            anac_cross.append(obj)
        if d_eur > 0:
            don_cross.append(obj)

    wb.close()
    revoked_list.sort(key=lambda x: (x["anacEur"] + x["rnaEur"], x["dt"]), reverse=True)
    sanz_cross.sort(key=lambda x: x["agcmSanzEur"], reverse=True)
    anac_cross.sort(key=lambda x: x["anacEur"], reverse=True)
    don_cross.sort(key=lambda x: x["donEur"], reverse=True)

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "sourceUpdated": updated_str,
            "source": "AGCM — Elenco Ufficiale Rating di Legalità (PG)",
            "sourceUrl": "https://www.agcm.it/competenze/rating-di-legalita/elenco-rating",
            "totalPG": len(rows_out),
            "revokedSuspendedCnt": len(revoked_list),
            "crossAnacCnt": len(anac_cross),
            "crossAgcmSanzCnt": len(sanz_cross),
            "crossDonCnt": len(don_cross),
            "crossRnaCnt": sum(1 for r in rows_out if r[11] > 0),
        },
        "byEsito": [{"esito": k, "cnt": v} for k, v in by_esito.most_common(12)],
        "byStars": [{"rating": k, "cnt": v} for k, v in by_stars.most_common(15)],
        "byRegion": [{"reg": k, "cnt": v} for k, v in by_reg.most_common(22)],
        "revokedOrSuspended": revoked_list[:250],
        "sanctionedWithRating": sanz_cross[:100],
        "topAnacCross": anac_cross[:150],
        "topDonCross": don_cross[:100],
    }

    js_str = "window.RATING_LEGALITA_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL rating_legalita.js"
    js_path = os.path.join(APP_DIR, "rating_legalita.js")
    open(js_path, "w", encoding="utf-8").write(js_str)

    gz_obj = {"n": len(rows_out), "updated": updated_str, "rows": rows_out}
    gz_raw = json.dumps(gz_obj, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL rating_legalita_all.json.gz"
    gz_path = os.path.join(APP_DIR, "rating_legalita_all.json.gz")
    with gzip.open(gz_path, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== RATING LEGALITA AGCM BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Total PG: {len(rows_out):,} | Revoked/Suspended/Reduced: {len(revoked_list):,} | Cross ANAC: {len(anac_cross)} | Cross AGCM Sanz: {len(sanz_cross)} | Cross Don: {len(don_cross)} | Cross RNA: {payload['meta']['crossRnaCnt']:,}")
    print(f"  app/rating_legalita.js: {os.path.getsize(js_path)/1024:.1f} KB | app/rating_legalita_all.json.gz: {os.path.getsize(gz_path)/1024:.1f} KB")


if __name__ == "__main__":
    main()
