#!/usr/bin/env python3
"""
build_eu_fts.py — Fondi UE Diretti gestiti dalla Commissione Europea (FTS 2023–2025, Italia, PG only)
Source: European Commission Financial Transparency System (DG Budget)
  https://ec.europa.eu/budget/financial-transparency-system/download/{2023,2024,2025}_FTS_dataset_en.xlsx
Filters Beneficiary country == 'Italy', legal entities only (strict GDPR 0-PF / 0-CF16:
strips natural persons & any 16-char Italian CF, keeps VAT IT11 / public entities / universities /
research centers / firms / NGOs / foundations).
Cross-matches against:
  - ANAC 6M Suppliers & Entities (app/anac_radar.js)
  - RNA State Aids PG (app/rna_aiuti_pg.json.gz)
  - Party Donations PG (app/donazioni_3k.json.gz)
  - Partecipate MEF (app/partecipate_8k.json.gz)
Outputs:
  - app/eu_fts.js (KPIs, byYear, byProgramme, byRegion/NUTS2, topBeneficiaries, topGrants, crossMatches)
  - app/eu_fts_all.json.gz (full searchable archive of all Italian PG beneficiaries 2023–2025)
"""
import datetime, gzip, json, os, re, ssl, time, urllib.request
from collections import Counter, defaultdict
import openpyxl

ROOT = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(ROOT, "app")
CACHE_DIR = os.path.join(ROOT, "data", "eu_fts")
os.makedirs(CACHE_DIR, exist_ok=True)

YEARS = list(range(2014, 2026))
CF11_RE = re.compile(r"^\d{11}$")
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b")

NUTS2_TO_REG = {
    "PIEMONTE": "PIEMONTE", "VALLE D'AOSTA": "VALLE D'AOSTA", "LIGURIA": "LIGURIA",
    "LOMBARDIA": "LOMBARDIA", "BOLZANO": "TRENTINO-ALTO ADIGE", "TRENTO": "TRENTINO-ALTO ADIGE",
    "VENETO": "VENETO", "FRIULI": "FRIULI-VENEZIA GIULIA", "EMILIA": "EMILIA-ROMAGNA",
    "TOSCANA": "TOSCANA", "UMBRIA": "UMBRIA", "MARCHE": "MARCHE", "LAZIO": "LAZIO",
    "ABRUZZO": "ABRUZZO", "MOLISE": "MOLISE", "CAMPANIA": "CAMPANIA", "PUGLIA": "PUGLIA",
    "BASILICATA": "BASILICATA", "CALABRIA": "CALABRIA", "SICILIA": "SICILIA", "SARDEGNA": "SARDEGNA",
}

ORG_RE = re.compile(
    r"\b(S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*P\.?\s*A\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|"
    r"S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*R\.?\s*L\.?|COOP|CONSORZIO|FONDAZIONE|ASSOCIAZIONE|"
    r"UNIVERSIT|POLITECNICO|ISTITUTO|CONSIGLIO\s+NAZIONALE|CNR|INFN|ENEA|INGV|INAF|ASI|ISS|"
    r"COMUNE|REGIONE|PROVINCIA|MINISTERO|AGENZIA|CAMERA\s+DI\s+COMMERCIO|AZIENDA|OSPEDAL|IRCCS|ASL|"
    r"SCUOLA|ACCADEMIA|CONSERVATORIO|TEATRO|MUSEO|ENTE|SOCIETA|SOCIETÀ|IMPRESA|ETS|APS|ODV|ONLUS|"
    r"GROUP|HOLDING|BANCA|BANK|ENERGY|TECH|SYSTEMS|SOLUTIONS|ENGINEERING|CONSULTING|LABS|RESEARCH|"
    r"ITALIA|EUROPE|EUROPEAN|CENTRO|CENTER|CENTRE|NETWORK|UNION|FEDERAZIONE|CONFEDERAZIONE|ISTITUZIONE)\b",
    re.I,
)


def norm_reg(nuts2):
    u = str(nuts2 or "").upper()
    for k, v in NUTS2_TO_REG.items():
        if k in u:
            return v
    return "ITALIA / NON SPEC."


def extract_cf11(vat, regno):
    for s in (vat, regno):
        t = re.sub(r"[^0-9A-Za-z]", "", str(s or "")).upper()
        if t.startswith("IT"):
            t = t[2:]
        if CF11_RE.match(t):
            return t
    return ""


def load_cross():
    anac, don, rna, part = {}, {}, {}, set()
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
    dp = os.path.join(APP_DIR, "donazioni_3k.json.gz")
    if os.path.exists(dp):
        d = json.loads(gzip.open(dp, "rt", encoding="utf-8").read())
        for r in d.get("rows", []):
            if isinstance(r, list) and len(r) >= 7 and CF11_RE.match(str(r[6] or "")):
                don[str(r[6])] = max(don.get(str(r[6]), 0.0), float(r[2] or 0))
    rp = os.path.join(APP_DIR, "rna_aiuti_pg.json.gz")
    if os.path.exists(rp):
        d = json.loads(gzip.open(rp, "rt", encoding="utf-8").read())
        for r in d.get("rows", []):
            if isinstance(r, list) and len(r) >= 6 and CF11_RE.match(str(r[0] or "")):
                rna[str(r[0])] = float(r[5] or 0)
    pp = os.path.join(APP_DIR, "partecipate_8k.json.gz")
    if os.path.exists(pp):
        d = json.loads(gzip.open(pp, "rt", encoding="utf-8").read())
        for r in d.get("rows", []):
            c = str(r[0] if isinstance(r, list) else r.get("cf", "")).strip()
            if CF11_RE.match(c):
                part.add(c)
    return anac, don, rna, part


def ensure_file(yr):
    dst = os.path.join(CACHE_DIR, f"{yr}_FTS_dataset_en.xlsx")
    if os.path.exists(dst) and os.path.getsize(dst) > 100000:
        return dst
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    u = f"https://ec.europa.eu/budget/financial-transparency-system/download/{yr}_FTS_dataset_en.xlsx"
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=90, context=ctx) as r:
        b = r.read()
    if b[:2] == b"PK":
        open(dst, "wb").write(b)
        return dst
    return None


def main():
    t0 = time.time()
    anac, don, rna, part = load_cross()

    by_ben = {}
    by_yr = defaultdict(lambda: {"cnt": 0, "eur": 0.0})
    by_prog = defaultdict(lambda: {"cnt": 0, "eur": 0.0})
    by_reg = defaultdict(lambda: {"cnt": 0, "eur": 0.0})
    by_type = Counter()
    top_grants = []
    tot_rows_it = 0
    tot_eur = 0.0

    for yr in YEARS:
        p = ensure_file(yr)
        if not p:
            continue
        print(f"  Parsing EU FTS {yr} ({os.path.getsize(p)/1024/1024:.1f} MB)...", flush=True)
        wb = openpyxl.load_workbook(p, read_only=True, data_only=True)
        ws = wb.active
        hdr_idx = {}
        for i, r in enumerate(ws.iter_rows(values_only=True)):
            if i == 0:
                for idx, h in enumerate(r):
                    if h:
                        hdr_idx[str(h).strip().lower()] = idx
                # Resolve column indices safely
                c_yr = hdr_idx.get("year", 0)
                c_name = hdr_idx.get("name of beneficiary", 6)
                c_regno = hdr_idx.get("main registration number of beneficiary", 7)
                c_vat = hdr_idx.get("vat number of beneficiary", 8)
                c_nfpo = hdr_idx.get("not-for-profit organisation (nfpo)", 9)
                c_ngo = hdr_idx.get("non-governmental organisation (ngo)", 10)
                c_city = hdr_idx.get("city", 13)
                c_ctry = hdr_idx.get("beneficiary country", 15)
                c_nuts = hdr_idx.get("nuts2", 16)
                c_amt = next((idx for k, idx in hdr_idx.items() if "contracted amount" in k and "estimated" not in k), 17)
                c_est = next((idx for k, idx in hdr_idx.items() if "estimated contracted" in k), 18)
                c_subj = hdr_idx.get("subject of grant or contract", 29)
                c_dept = hdr_idx.get("responsible department", 30)
                c_prog = hdr_idx.get("programme name", 33)
                c_btype = hdr_idx.get("beneficiary type", 34)
                c_ctype = next((idx for k, idx in hdr_idx.items() if "type of contract" in k), 37)
                continue
            if not r or len(r) <= c_ctry:
                continue
            ctry = str(r[c_ctry] or "").strip().lower()
            if ctry != "italy":
                continue
            btype = str(r[c_btype] or "").strip() if len(r) > c_btype else ""
            if "natural person" in btype.lower() or "individual" in btype.lower():
                continue
            name = " ".join(str(r[c_name] or "").split())[:120]
            if not name or name.lower() in ("n/a", "confidential", "not published") or "natural person" in name.lower():
                continue
            if CF16_RE.search(name):
                continue
            cf = extract_cf11(r[c_vat] if len(r) > c_vat else "", r[c_regno] if len(r) > c_regno else "")
            nfpo = str(r[c_nfpo] or "").strip().lower() == "yes" if len(r) > c_nfpo else False
            ngo = str(r[c_ngo] or "").strip().lower() == "yes" if len(r) > c_ngo else False
            # Extra GDPR safeguard: require either valid VAT/CF11, public/org btype, NFPO/NGO, or ORG_RE
            is_org_type = any(w in btype.lower() for w in ("public", "private compan", "non-profit", "international", "education", "research", "other"))
            if not cf and not nfpo and not ngo and not is_org_type and not ORG_RE.search(name):
                continue
            # Also exclude 2-word person-like names when no CF and no ORG_RE
            if not cf and not ORG_RE.search(name) and len(name.split()) <= 3 and btype.lower() in ("", "other"):
                continue

            amt_v = r[c_amt] if len(r) > c_amt else None
            if amt_v in (None, "", "N/A"):
                amt_v = r[c_est] if len(r) > c_est else 0
            try:
                eur = float(amt_v or 0)
            except Exception:
                eur = 0.0
            if eur <= 0:
                continue

            city = " ".join(str(r[c_city] or "").split())[:45] if len(r) > c_city else ""
            reg = norm_reg(r[c_nuts] if len(r) > c_nuts else "")
            prog = " ".join(str(r[c_prog] or "Other EU Programme").split())[:80] if len(r) > c_prog else "Other EU Programme"
            subj = " ".join(str(r[c_subj] or "").split())[:140] if len(r) > c_subj else ""
            dept = " ".join(str(r[c_dept] or "").split())[:45] if len(r) > c_dept else ""
            ctype = " ".join(str(r[c_ctype] or "").split())[:40] if len(r) > c_ctype else ""
            if CF16_RE.search(subj):
                subj = CF16_RE.sub("[OMISSIS]", subj)

            tot_rows_it += 1
            tot_eur += eur
            by_yr[yr]["cnt"] += 1
            by_yr[yr]["eur"] += eur
            by_prog[prog]["cnt"] += 1
            by_prog[prog]["eur"] += eur
            by_reg[reg]["cnt"] += 1
            by_reg[reg]["eur"] += eur
            by_type[btype or "Altro"] += 1

            bkey = cf if cf else re.sub(r"[^A-Z0-9]+", " ", name.upper()).strip()
            rec = by_ben.get(bkey)
            if rec is None:
                rec = {
                    "cf": cf, "nome": name, "reg": reg, "city": city, "btype": btype,
                    "nfpo": nfpo, "ngo": ngo, "cnt": 0, "eur": 0.0, "years": set(),
                    "topProg": prog, "topProgEur": eur, "topSubj": subj,
                }
                by_ben[bkey] = rec
            else:
                if not rec["cf"] and cf:
                    rec["cf"] = cf
                if eur > rec["topProgEur"]:
                    rec["topProgEur"] = eur
                    rec["topProg"] = prog
                    rec["topSubj"] = subj
            rec["cnt"] += 1
            rec["eur"] += eur
            rec["years"].add(yr)

            if eur >= 1_500_000:
                top_grants.append({
                    "yr": yr, "cf": cf, "nome": name, "reg": reg, "city": city,
                    "eur": round(eur, 2), "prog": prog, "dept": dept, "ctype": ctype, "subj": subj,
                })
        wb.close()

    # Build final beneficiary rows & cross-matches
    ben_list = []
    cross_anac, cross_rna, cross_don, cross_part = 0, 0, 0, 0
    for rec in by_ben.values():
        cf = rec["cf"]
        ae = round(anac.get(cf, 0.0), 0) if cf else 0
        re_ = round(rna.get(cf, 0.0), 0) if cf else 0
        de = round(don.get(cf, 0.0), 0) if cf else 0
        ip = bool(cf and cf in part)
        if ae > 0: cross_anac += 1
        if re_ > 0: cross_rna += 1
        if de > 0: cross_don += 1
        if ip: cross_part += 1
        ben_list.append({
            "cf": cf, "nome": rec["nome"], "reg": rec["reg"], "city": rec["city"],
            "btype": rec["btype"], "nfpo": rec["nfpo"], "ngo": rec["ngo"],
            "cnt": rec["cnt"], "eur": round(rec["eur"], 2),
            "years": sorted(rec["years"]), "prog": rec["topProg"], "subj": rec["topSubj"],
            "anacEur": ae, "rnaEur": re_, "donEur": de, "isPart": ip,
        })

    ben_list.sort(key=lambda x: x["eur"], reverse=True)
    top_grants.sort(key=lambda x: x["eur"], reverse=True)

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "period": "2014–2025 (12 anni completi · Direct & Indirect EU Management)",
            "source": "Commissione Europea — Financial Transparency System (DG Budget)",
            "sourceUrl": "https://ec.europa.eu/budget/financial-transparency-system/index.html",
            "totalGrantsIT": tot_rows_it,
            "uniqueBeneficiariesPG": len(ben_list),
            "totalEur": round(tot_eur, 2),
            "crossAnacCnt": cross_anac,
            "crossRnaCnt": cross_rna,
            "crossDonCnt": cross_don,
            "crossPartCnt": cross_part,
        },
        "byYear": [{"yr": y, "cnt": by_yr[y]["cnt"], "eur": round(by_yr[y]["eur"], 2)} for y in sorted(by_yr)],
        "byProgramme": [{"prog": k, "cnt": v["cnt"], "eur": round(v["eur"], 2)} for k, v in sorted(by_prog.items(), key=lambda kv: kv[1]["eur"], reverse=True)[:20]],
        "byRegion": [{"reg": k, "cnt": v["cnt"], "eur": round(v["eur"], 2)} for k, v in sorted(by_reg.items(), key=lambda kv: kv[1]["eur"], reverse=True)],
        "byType": [{"type": k, "cnt": v} for k, v in by_type.most_common(12)],
        "topBeneficiaries": ben_list[:250],
        "topGrants": top_grants[:200],
    }

    js_str = "window.EU_FTS_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL eu_fts.js"
    js_path = os.path.join(APP_DIR, "eu_fts.js")
    open(js_path, "w", encoding="utf-8").write(js_str)

    gz_rows = [[x["cf"], x["nome"], x["reg"], x["city"], x["btype"], x["cnt"], x["eur"], ",".join(map(str, x["years"])), x["prog"], x["anacEur"], x["rnaEur"], x["donEur"]] for x in ben_list]
    gz_raw = json.dumps({"n": len(gz_rows), "totEur": round(tot_eur, 2), "rows": gz_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL eu_fts_all.json.gz"
    gz_path = os.path.join(APP_DIR, "eu_fts_all.json.gz")
    with gzip.open(gz_path, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== EU FTS DIRECT FUNDS (ITALY 2023-2025) BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Grants IT: {tot_rows_it:,} | Unique PG: {len(ben_list):,} | Total EUR: €{tot_eur/1e9:.2f}B | Cross ANAC: {cross_anac} | Cross RNA: {cross_rna} | Cross Don: {cross_don} | Cross Part: {cross_part}")
    print(f"  app/eu_fts.js: {os.path.getsize(js_path)/1024:.1f} KB | app/eu_fts_all.json.gz: {os.path.getsize(gz_path)/1024:.1f} KB")


if __name__ == "__main__":
    main()
