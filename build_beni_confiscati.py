#!/usr/bin/env python3
"""
build_beni_confiscati.py — Beni Immobili & Aziende Confiscate alle Mafie (ANBSC + Unioncamere)
Sources (100% official open data):
  1. ANBSC Piattaforma Unica Destinazioni (benidestinati.anbsc.it/infoweb):
     - anbsc_immobili_destinati.xlsx (26,294 destined real-estate assets)
     - anbsc_immobili_gestione.xlsx  (18,068 real-estate assets still in ANBSC management)
     - anbsc_aziende_destinate.xlsx  (1,998 destined companies)
     - anbsc_aziende_gestione.xlsx   (3,283 companies still in ANBSC management)
  2. Unioncamere / ANBSC Open Data Aziende Confiscate (aziendeconfiscate.camcom.gov.it):
     - aziende-confiscate-anbsc.json + aziende-confiscate-unioncamere.json (3,422 companies with ATECO & status)
Cross-matches every Comune against:
  - Art. 143 TUEL Mafia dissolutions (app/mafia_tuel_amministratori.js)
  - 7,896 Comuni + Dissesti OSL (app/data.js)
Strict GDPR 0-PF / 0-CF16:
  - Aggregate counts cover ALL 49,643 assets (Immobili + Aziende).
  - Individual company rows ONLY include legal entities (Società di capitali/persone, Cooperative,
    Consorzi — strictly excluding 'Impresa individuale' and any personal-name / CF16 entries).
Outputs:
  - app/beni_confiscati.js (KPIs, byRegion, byComune top 250, byDestinazione, bySettore, corporateCompanies)
  - app/beni_confiscati_all.json.gz (full searchable archive of ALL Comuni with confiscated assets + ALL PG companies)
"""
import datetime, gzip, json, os, re, time
from collections import Counter, defaultdict
import openpyxl

ROOT = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(ROOT, "app")
DATA_DIR = os.path.join(ROOT, "data", "beni_confiscati")

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b")
CORP_RE = re.compile(
    r"\b(S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*P\.?\s*A\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|"
    r"S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*R\.?\s*L\.?|SOC\.?\s*COOP|COOPERATIVA|CONSORZIO|"
    r"SOCIETA|SOCIETÀ|IMPRESA\s+SOCIALE|A\s+RESPONSABILITA|PER\s+AZIONI|IN\s+NOME\s+COLLETTIVO|IN\s+ACCOMANDITA)\b",
    re.I,
)
INDIV_RE = re.compile(r"\b(IMPRESA\s+INDIVIDUALE|DITTA\s+INDIVIDUALE|PERSONA\s+FISICA|\bDI\s+[A-Z][a-z]+\s+[A-Z][a-z]+)\b", re.I)


def norm_key(s):
    return re.sub(r"[^A-Z0-9]+", " ", str(s or "").upper()).strip()


def norm_reg(r):
    u = " ".join(str(r or "").upper().split())
    if not u:
        return "NON SPECIFICATA"
    if "EMILIA" in u:
        return "EMILIA-ROMAGNA"
    if "FRIULI" in u:
        return "FRIULI-VENEZIA GIULIA"
    if "TRENTINO" in u or "BOLZANO" in u or "TRENTO" in u:
        return "TRENTINO-ALTO ADIGE"
    if "AOSTA" in u:
        return "VALLE D'AOSTA"
    return u


def load_cross():
    mafia_set = set()
    mp = os.path.join(APP_DIR, "mafia_tuel_amm.js")
    if os.path.exists(mp):
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", open(mp, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            for c in d.get("comuni143", []) or []:
                mafia_set.add(norm_key(c.get("comune")))
    osl_ids = set()
    pfp = os.path.join(APP_DIR, "public_finance.js")
    if os.path.exists(pfp):
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", open(pfp, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            osl_ids = set((d.get("oslByComune") or {}).keys())
    osl_set = set()
    dp = os.path.join(APP_DIR, "data.js")
    if os.path.exists(dp):
        m = re.search(r"window\.APP_DATA\s*=\s*(\{[\s\S]*\})\s*;?\s*$", open(dp, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            for c in d.get("comuni", []) or []:
                if c.get("id") in osl_ids:
                    osl_set.add(norm_key(c.get("ente")))
    return mafia_set, osl_set


def read_xlsx(fn):
    p = os.path.join(DATA_DIR, fn)
    if not os.path.exists(p):
        return [], []
    wb = openpyxl.load_workbook(p, read_only=True, data_only=True)
    ws = wb.active
    hdr = []
    rows = []
    for i, r in enumerate(ws.iter_rows(values_only=True)):
        if i == 0:
            hdr = [str(x or "").strip().lower() for x in r]
            continue
        if not r or not any(r):
            continue
        rows.append(r)
    wb.close()
    return hdr, rows


def main():
    t0 = time.time()
    mafia_set, osl_set = load_cross()

    by_reg = defaultdict(lambda: {"reg": "", "immDest": 0, "immGest": 0, "azDest": 0, "azGest": 0})
    by_com = defaultdict(lambda: {"com": "", "prov": "", "reg": "", "immDest": 0, "immGest": 0, "azDest": 0, "azGest": 0})
    by_dest = Counter()
    by_fin = Counter()
    by_destinatario = Counter()
    by_tip_imm = Counter()
    by_sett_az = Counter()
    corp_companies = []

    totals = {"immDest": 0, "immGest": 0, "azDest": 0, "azGest": 0}

    def process_file(fn, bucket, is_az, is_dest):
        hdr, rows = read_xlsx(fn)
        idx = {h: i for i, h in enumerate(hdr)}
        c_cod = idx.get("codice", 0)
        c_codm = idx.get("codice m", 1)
        c_reg = idx.get("regione", 4)
        c_prov = idx.get("provincia", 5)
        c_com = idx.get("comune", 6)
        c_tip = idx.get("tipologia", 7)
        c_dist = idx.get("distretto", 10)
        c_rs = idx.get("ragione sociale", -1)
        c_sett = idx.get("settore attivita", idx.get("settore attività", -1))
        c_tdest = idx.get("tipo di destinazione", -1)
        c_fin = idx.get("finalità", idx.get("finalita", -1))
        c_destin = idx.get("destinatario", -1)
        c_dt = idx.get("data provvedimento", -1)

        for r in rows:
            reg = norm_reg(r[c_reg] if c_reg < len(r) else "")
            prov = " ".join(str(r[c_prov] if c_prov < len(r) else "").split())[:40]
            com = " ".join(str(r[c_com] if c_com < len(r) else "").split())[:55]
            tip = " ".join(str(r[c_tip] if c_tip < len(r) else "").split())[:80]
            totals[bucket] += 1

            br = by_reg[reg]
            br["reg"] = reg
            br[bucket] += 1

            if com:
                ck = f"{norm_key(com)}|{reg}"
                bc = by_com[ck]
                bc["com"] = com
                bc["prov"] = prov
                bc["reg"] = reg
                bc[bucket] += 1

            if not is_az and tip:
                by_tip_imm[tip] += 1

            tdest = " ".join(str(r[c_tdest] if 0 <= c_tdest < len(r) and r[c_tdest] else "").split())[:70]
            fin = " ".join(str(r[c_fin] if 0 <= c_fin < len(r) and r[c_fin] else "").split())[:70]
            destin = " ".join(str(r[c_destin] if 0 <= c_destin < len(r) and r[c_destin] else "").split())[:70]
            if is_dest:
                if tdest:
                    by_dest[tdest] += 1
                if fin:
                    by_fin[fin] += 1
                if destin:
                    by_destinatario[destin] += 1

            if is_az:
                sett = " ".join(str(r[c_sett] if 0 <= c_sett < len(r) and r[c_sett] else "").split())[:75]
                if sett:
                    by_sett_az[sett] += 1
                rs = " ".join(str(r[c_rs] if 0 <= c_rs < len(r) and r[c_rs] else "").split())[:110]
                cod = str((r[c_cod] if c_cod < len(r) and r[c_cod] else None) or (r[c_codm] if c_codm < len(r) and r[c_codm] else "")).strip()[:30]
                dist = " ".join(str(r[c_dist] if 0 <= c_dist < len(r) and r[c_dist] else "").split())[:40]
                dt = str(r[c_dt] if 0 <= c_dt < len(r) and r[c_dt] else "")[:16]
                # Strict GDPR 0-PF: ONLY corporate legal entities, NEVER Impresa individuale / persona fisica
                if rs and not INDIV_RE.search(tip + " " + rs) and (CORP_RE.search(tip) or CORP_RE.search(rs)):
                    if not CF16_RE.search(rs + " " + sett):
                        corp_companies.append({
                            "cod": cod, "rs": rs, "stato": "Destinata" if is_dest else "In gestione ANBSC",
                            "tip": tip, "sett": sett or "Non specificato", "reg": reg, "prov": prov,
                            "com": com, "dist": dist, "dest": tdest or ("In gestione" if not is_dest else "Destinata"),
                            "dt": dt,
                        })

    process_file("anbsc_immobili_destinati.xlsx", "immDest", False, True)
    process_file("anbsc_immobili_gestione.xlsx", "immGest", False, False)
    process_file("anbsc_aziende_destinate.xlsx", "azDest", True, True)
    process_file("anbsc_aziende_gestione.xlsx", "azGest", True, False)

    # Also integrate Unioncamere aziende status breakdown (ATTIVA vs CESSATA vs LIQUIDAZIONE)
    union_status = Counter()
    union_ateco = Counter()
    up = os.path.join(DATA_DIR, "aziende-confiscate-unioncamere.json")
    if os.path.exists(up):
        ug = json.load(open(up, encoding="utf-8")).get("@graph", [])
        for it in ug:
            union_status[str(it.get("statoAttivita") or "NON SPEC.")] += 1
            at = it.get("ateco") or {}
            sec = str(at.get("settoreAteco") or "")[:65]
            if sec:
                union_ateco[sec] += 1

    # Enrich Comuni with Art. 143 Mafia & OSL Dissesto flags
    com_list = []
    com_mafia_cnt = 0
    com_osl_cnt = 0
    for c in by_com.values():
        tot = c["immDest"] + c["immGest"] + c["azDest"] + c["azGest"]
        dest = c["immDest"] + c["azDest"]
        nk = norm_key(c["com"])
        is_m = nk in mafia_set
        is_o = nk in osl_set
        if is_m: com_mafia_cnt += 1
        if is_o: com_osl_cnt += 1
        com_list.append({
            **c, "tot": tot, "destPct": round(100.0 * dest / tot, 1) if tot else 0.0,
            "isMafia143": is_m, "isOsl": is_o,
        })
    com_list.sort(key=lambda x: x["tot"], reverse=True)

    reg_list = []
    for r in by_reg.values():
        tot = r["immDest"] + r["immGest"] + r["azDest"] + r["azGest"]
        dest = r["immDest"] + r["azDest"]
        reg_list.append({**r, "tot": tot, "destPct": round(100.0 * dest / tot, 1) if tot else 0.0})
    reg_list.sort(key=lambda x: x["tot"], reverse=True)

    # Deduplicate corporate companies by (cod, rs)
    seen_c = set()
    corp_dedup = []
    for x in corp_companies:
        k = (x["cod"], x["rs"].upper())
        if k in seen_c:
            continue
        seen_c.add(k)
        corp_dedup.append(x)
    corp_dedup.sort(key=lambda x: (0 if x["stato"].startswith("In gest") else 1, x["reg"], x["rs"]))

    tot_all = sum(totals.values())
    tot_dest = totals["immDest"] + totals["azDest"]
    tot_gest = totals["immGest"] + totals["azGest"]

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "ANBSC (Piattaforma Unica Destinazioni) + Unioncamere Open Data Aziende Confiscate",
            "sourceUrl": "https://benidestinati.anbsc.it/infoweb",
            "totalAssets": tot_all,
            "immobiliDestinati": totals["immDest"],
            "immobiliGestione": totals["immGest"],
            "aziendeDestinate": totals["azDest"],
            "aziendeGestione": totals["azGest"],
            "destinatiPct": round(100.0 * tot_dest / tot_all, 1) if tot_all else 0.0,
            "comuniCoinvolti": len(com_list),
            "comuniAncheMafia143": com_mafia_cnt,
            "comuniAncheOsl": com_osl_cnt,
            "societaPgEstratte": len(corp_dedup),
        },
        "byRegion": reg_list,
        "byDestinazione": [{"dest": k, "cnt": v} for k, v in by_dest.most_common(12)],
        "byDestinatario": [{"ente": k, "cnt": v} for k, v in by_destinatario.most_common(12)],
        "byTipologiaImmobili": [{"tip": k, "cnt": v} for k, v in by_tip_imm.most_common(12)],
        "bySettoreAziende": [{"sett": k, "cnt": v} for k, v in by_sett_az.most_common(14)],
        "unioncamereStato": [{"stato": k, "cnt": v} for k, v in union_status.most_common(10)],
        "topComuni": com_list[:200],
        "topAziendePg": corp_dedup[:250],
    }

    js_str = "window.BENI_CONFISCATI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL beni_confiscati.js"
    js_path = os.path.join(APP_DIR, "beni_confiscati.js")
    open(js_path, "w", encoding="utf-8").write(js_str)

    gz_obj = {
        "nComuni": len(com_list),
        "nAziendePg": len(corp_dedup),
        "comuni": [[c["com"], c["prov"], c["reg"], c["immDest"], c["immGest"], c["azDest"], c["azGest"], c["tot"], c["destPct"], int(c["isMafia143"]), int(c["isOsl"])] for c in com_list],
        "aziende": [[x["cod"], x["rs"], x["stato"], x["tip"], x["sett"], x["reg"], x["com"], x["dest"], x["dt"]] for x in corp_dedup],
    }
    gz_raw = json.dumps(gz_obj, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL beni_confiscati_all.json.gz"
    gz_path = os.path.join(APP_DIR, "beni_confiscati_all.json.gz")
    with gzip.open(gz_path, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== BENI CONFISCATI ANBSC BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Total Assets: {tot_all:,} (Immobili: {totals['immDest']:,} dest + {totals['immGest']:,} gest | Aziende: {totals['azDest']:,} dest + {totals['azGest']:,} gest)")
    print(f"  Comuni: {len(com_list):,} ({com_mafia_cnt} also Art.143 Mafia · {com_osl_cnt} also OSL Dissesto) | PG Companies: {len(corp_dedup):,}")
    print(f"  app/beni_confiscati.js: {os.path.getsize(js_path)/1024:.1f} KB | app/beni_confiscati_all.json.gz: {os.path.getsize(gz_path)/1024:.1f} KB")


if __name__ == "__main__":
    main()
