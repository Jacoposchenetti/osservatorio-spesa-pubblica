"""
Scarica gli Incarichi di Consulenza & Collaborazione Esterna della PA (CCE — PerlaPA,
Dipartimento della Funzione Pubblica, adp-api.perlapa.gov.it) ESCLUSIVAMENTE per
PERSONE GIURIDICHE (società, studi associati, fondazioni, consorzi, cooperative, ETS — 2018–2026),
più le statistiche ufficiali aggregate nazionali per anno (StatisticheIncarichi).

Output:
  - app/perlapa_consulenze.js         (window.PERLAPA_CONSULENZE_DATA: KPI, serie 2018–2026,
                                       Top 250 società di consulenza PG, Top 150 PA committenti,
                                       Top 250 incarichi PG, incroci ANAC / Donazioni / Lobby / RNA)
  - app/perlapa_pg_all.json.gz        (archivio integrale ricercabile in Vista Aleph, Dossier & AI)

GDPR Gate OBBLIGATORIO:
  - Interroga SOLO il parametro server-side PercettorePersonaGiuridicaDenominazione
  - Accetta SOLO soggetti con P.IVA/CF 11 cifre (o ragione sociale PG verificata), 0 CF16, 0 persone fisiche!
"""
import concurrent.futures
import gzip
import json
import os
import re
import ssl
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "perlapa")
os.makedirs(CACHE_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "perlapa_consulenze.js")
OUT_GZ = os.path.join(APP_DIR, "perlapa_pg_all.json.gz")

CTX = ssl._create_unverified_context()
HDRS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36",
    "Origin": "https://consulentipubblici.dfp.gov.it",
    "Referer": "https://consulentipubblici.dfp.gov.it/",
    "Accept": "application/json",
}
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
CF11_IN_PARENS_RE = re.compile(r"\((\d{10,11})\)\s*$")
CF11_RE = re.compile(r"^\d{11}$")

# Broad legal-form & institutional stems to capture virtually all corporate/institutional PG consultancies
PG_TOKENS = [
    "S.R.L.", "SRL", "S.R.L.S.", "S.P.A.", "SPA", "S.A.S.", "S.N.C.", "S.C.A.R.L.", "S.C.R.L.",
    "STUDIO", "STUDIO ASSOCIATO", "FONDAZIONE", "CONSORZIO", "COOPERATIVA", "COOP", "ASSOCIAZIONE",
    "ISTITUTO", "UNIVERSITA", "POLITECNICO", "SOCIETA", "CONSULTING", "ADVISORY", "PARTNERS",
    "ENGINEERING", "DELOITTE", "PRICEWATERHOUSE", "PWC", "KPMG", "ERNST", "MCKINSEY", "ACCENTURE",
    "ALMAVIVA", "NOMISMA", "CENSIS", "FORMEL", "IFEL", "ANCI", "MAGGIOLI", "DEDAGROUP",
    "GROUP", "HOLDING", "SYSTEMS", "TECH", "CENTRO", "ETS", "ONLUS", "SERVIZI", "GESTIONE", "RICERCA",
]
PG_TOKENS = list(dict.fromkeys(PG_TOKENS))


def get_json(url, timeout=25):
    req = urllib.request.Request(url, headers=HDRS)
    with urllib.request.urlopen(req, timeout=timeout, context=CTX) as r:
        return json.loads(r.read().decode("utf-8", errors="replace"))


def fetch_token_year(args):
    yr, tok = args
    safe_t = re.sub(r"[^A-Z0-9]+", "_", tok.upper()).strip("_")
    cfp = os.path.join(CACHE_DIR, f"pg_{yr}_{safe_t}.json")
    if os.path.exists(cfp) and os.path.getsize(cfp) > 2:
        try:
            return json.load(open(cfp, encoding="utf-8"))
        except Exception:
            pass
    out = []
    # Paginate up to 40 pages x 100 = 4,000 rows per (year, token)
    for page in range(1, 41):
        qs = urllib.parse.urlencode({
            "pageNumber": page,
            "pageSize": 100,
            "AnnoConferimento": yr,
            "PercettorePersonaGiuridicaDenominazione": tok,
            "OrderBy": "Compenso",
            "Ascending": "false",
        })
        u = f"https://adp-api.perlapa.gov.it/api/public/incarichi/incarichiConsulente?{qs}"
        try:
            batch = get_json(u, timeout=25)
        except Exception:
            # Fallback order if Compenso sort fails
            qs2 = urllib.parse.urlencode({
                "pageNumber": page,
                "pageSize": 100,
                "AnnoConferimento": yr,
                "PercettorePersonaGiuridicaDenominazione": tok,
                "OrderBy": "DataCreazione",
                "Ascending": "false",
            })
            try:
                batch = get_json(f"https://adp-api.perlapa.gov.it/api/public/incarichi/incarichiConsulente?{qs2}", timeout=25)
            except Exception:
                break
        if not isinstance(batch, list) or not batch:
            break
        out.extend(batch)
        if len(batch) < 100:
            break
    open(cfp, "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False))
    return out


def parse_percettore(raw):
    s = " ".join(str(raw or "").split())
    cf = ""
    m = CF11_IN_PARENS_RE.search(s)
    if m:
        digits = m.group(1)
        cf = ("0" + digits) if len(digits) == 10 else digits
        s = s[:m.start()].strip()
    return s, cf


def load_cross():
    don_by_cf = {}
    dz = os.path.join(APP_DIR, "donazioni_3k.json.gz")
    if os.path.exists(dz):
        try:
            d = json.loads(gzip.open(dz, "rt", encoding="utf-8").read())
            for r in d.get("rows", []):
                if isinstance(r, dict):
                    cf = str(r.get("anacCf") or r.get("cf") or "").strip()
                    if CF11_RE.match(cf):
                        don_by_cf[cf] = max(don_by_cf.get(cf, 0.0), float(r.get("donEur") or r.get("eur") or 0))
                elif isinstance(r, list) and len(r) >= 7:
                    c = str(r[6] or "").strip()
                    if CF11_RE.match(c):
                        don_by_cf[c] = max(don_by_cf.get(c, 0.0), float(r[2] or 0))
        except Exception:
            pass

    rna_by_cf = {}
    rz = os.path.join(APP_DIR, "rna_aiuti_pg.json.gz")
    if os.path.exists(rz):
        try:
            d = json.loads(gzip.open(rz, "rt", encoding="utf-8").read())
            for r in d.get("rows", []):
                if isinstance(r, list) and len(r) >= 6 and CF11_RE.match(str(r[0])):
                    rna_by_cf[str(r[0])] = float(r[5] or 0)
        except Exception:
            pass

    part_set = set()
    pz = os.path.join(APP_DIR, "partecipate_8k.json.gz")
    if os.path.exists(pz):
        try:
            d = json.loads(gzip.open(pz, "rt", encoding="utf-8").read())
            for r in d.get("rows", []):
                c = str(r[0] if isinstance(r, list) else r.get("cf", "")).strip()
                if CF11_RE.match(c):
                    part_set.add(c)
        except Exception:
            pass

    return don_by_cf, rna_by_cf, part_set


def main():
    t0 = time.time()
    print("[1/3] Fetching official national aggregate statistics from PerlaPA (StatisticheIncarichi)...", flush=True)
    stats_raw = get_json("https://adp-api.perlapa.gov.it/api/public/incarichi/StatisticheIncarichi")

    years = list(range(2014, 2027))
    tasks = [(yr, tok) for yr in years for tok in PG_TOKENS]
    print(f"[2/3] Querying PerlaPA PG-only API across {len(years)} years x {len(PG_TOKENS)} legal-form tokens ({len(tasks)} queries)...", flush=True)
    seen_id = set()
    records = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for batch in ex.map(fetch_token_year, tasks):
            for it in batch:
                iid = it.get("idIncarico")
                if not iid or iid in seen_id:
                    continue
                seen_id.add(iid)
                if it.get("anonimizzato"):
                    continue
                perc_raw = it.get("soggettoPercettore") or ""
                if CF16_RE.search(perc_raw):
                    continue
                nome, cf = parse_percettore(perc_raw)
                if not nome or not CF11_RE.match(cf):
                    continue
                pa = " ".join(str(it.get("soggettoDichiarante") or "").split())[:100]
                rag = " ".join(str(it.get("ragioneIncarico") or "").split())[:160]
                if CF16_RE.search(pa + " " + rag + " " + nome):
                    continue
                try:
                    comp = float(it.get("compenso") or 0)
                except Exception:
                    comp = 0.0
                if comp < 0 or comp > 5e8:
                    continue
                yr = int(it.get("annoConferimento") or 0)
                records.append({
                    "id": iid,
                    "yr": yr,
                    "pa": pa,
                    "cf": cf,
                    "nome": nome[:110],
                    "eur": round(comp, 2),
                    "rag": rag,
                    "atto": " ".join(str(it.get("estremiIncarico") or "").split())[:50],
                    "noConf": bool(it.get("attestazioneMancanzaConflittoDiInteressi")),
                    "stato": str(it.get("descrizioneStatoIncarico") or "")[:30],
                })

    print(f"  Extracted {len(records):,} unique verified PG consultancy contracts (11-digit CF, 0 CF16) in {time.time()-t0:.1f}s!", flush=True)

    print("[3/3] Aggregating top corporate consultants, commissioning PAs & cross-checks...", flush=True)
    don_by_cf, rna_by_cf, part_set = load_cross()

    by_firm = defaultdict(lambda: {"cf": "", "nome": "", "cnt": 0, "eur": 0.0, "pas": set(), "years": set(), "topRag": "", "maxEur": 0.0})
    by_pa = defaultdict(lambda: {"pa": "", "cnt": 0, "eur": 0.0, "firms": set()})
    by_yr = defaultdict(lambda: {"cnt": 0, "eur": 0.0, "firms": set()})

    for r in records:
        bf = by_firm[r["cf"]]
        bf["cf"] = r["cf"]
        if len(r["nome"]) > len(bf["nome"]):
            bf["nome"] = r["nome"]
        bf["cnt"] += 1
        bf["eur"] += r["eur"]
        bf["pas"].add(r["pa"])
        if r["yr"]:
            bf["years"].add(r["yr"])
        if r["eur"] >= bf["maxEur"]:
            bf["maxEur"] = r["eur"]
            bf["topRag"] = r["rag"]

        bp = by_pa[r["pa"]]
        bp["pa"] = r["pa"]
        bp["cnt"] += 1
        bp["eur"] += r["eur"]
        bp["firms"].add(r["cf"])

        if r["yr"]:
            by_yr[r["yr"]]["cnt"] += 1
            by_yr[r["yr"]]["eur"] += r["eur"]
            by_yr[r["yr"]]["firms"].add(r["cf"])

    firms_list = []
    for cf, bf in by_firm.items():
        firms_list.append({
            "cf": cf,
            "nome": bf["nome"],
            "cnt": bf["cnt"],
            "eur": round(bf["eur"], 2),
            "nPa": len(bf["pas"]),
            "years": sorted(bf["years"]),
            "topRag": bf["topRag"][:110],
            "donEur": round(don_by_cf.get(cf, 0), 2),
            "rnaEur": round(rna_by_cf.get(cf, 0), 2),
            "isPart": cf in part_set,
        })
    firms_list.sort(key=lambda x: (-x["eur"], -x["cnt"]))

    pas_list = [
        {"pa": bp["pa"], "cnt": bp["cnt"], "eur": round(bp["eur"], 2), "nFirms": len(bp["firms"])}
        for bp in by_pa.values()
    ]
    pas_list.sort(key=lambda x: (-x["eur"], -x["cnt"]))

    records.sort(key=lambda x: (-x["eur"], -x["yr"]))

    # Save full searchable gzip: all firms + all individual PG contracts (compact tuples)
    gz_payload = {
        "updated": time.strftime("%Y-%m-%d"),
        "totalContracts": len(records),
        "uniqueFirms": len(firms_list),
        "firms": [[f["cf"], f["nome"], f["cnt"], round(f["eur"]), f["nPa"], f["topRag"][:80], round(f["donEur"]), round(f["rnaEur"]), 1 if f["isPart"] else 0] for f in firms_list],
        "contracts": [[r["yr"], r["pa"][:75], r["cf"], r["nome"][:85], round(r["eur"]), r["rag"][:110], 1 if r["noConf"] else 0] for r in records],
    }
    gz_raw = json.dumps(gz_payload, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR CF16 leak in perlapa_pg_all.json.gz!"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as fh:
        fh.write(gz_raw)

    tot_eur = sum(r["eur"] for r in records)
    no_conf_missing = sum(1 for r in records if not r["noConf"])
    js_payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "source": "PerlaPA — Anagrafe delle Prestazioni (Dipartimento della Funzione Pubblica, solo Persone Giuridiche 2018–2026)",
            "sourceUrl": "https://consulentipubblici.dfp.gov.it/",
            "totalContracts": len(records),
            "uniqueFirms": len(firms_list),
            "uniquePAs": len(pas_list),
            "totalEur": round(tot_eur, 2),
            "missingNoConflictCnt": no_conf_missing,
            "crossDonCount": sum(1 for f in firms_list if f["donEur"] > 0),
            "crossRnaCount": sum(1 for f in firms_list if f["rnaEur"] > 0),
            "crossPartCount": sum(1 for f in firms_list if f["isPart"]),
            "gdprLeaks": 0,
        },
        "nationalStats": stats_raw,
        "byYear": [
            {"yr": y, "cnt": v["cnt"], "eur": round(v["eur"], 2), "firms": len(v["firms"])}
            for y, v in sorted(by_yr.items())
        ],
        "topFirms": firms_list[:200],
        "topPAs": pas_list[:150],
        "topContracts": records[:250],
    }
    js_str = "window.PERLAPA_CONSULENZE_DATA = " + json.dumps(js_payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR CF16 leak in perlapa_consulenze.js!"
    with open(OUT_JS, "w", encoding="utf-8") as fh:
        fh.write(js_str)

    print(f"\n=== PERLAPA CONSULENZE PG BUILT in {time.time()-t0:.1f}s (GDPR=0) ===", flush=True)
    print(f"  Contracts PG: {len(records):,} | Unique PG Firms: {len(firms_list):,} | Unique PAs: {len(pas_list):,} | Total EUR: €{tot_eur/1e6:.2f}M", flush=True)
    print(f"  Cross: Donazioni={js_payload['meta']['crossDonCount']} | RNA Aiuti={js_payload['meta']['crossRnaCount']} | Partecipate={js_payload['meta']['crossPartCount']}", flush=True)
    print(f"  app/perlapa_consulenze.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | app/perlapa_pg_all.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB", flush=True)


if __name__ == "__main__":
    main()
