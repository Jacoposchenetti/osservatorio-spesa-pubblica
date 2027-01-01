"""
Scarica tutti i 6 file CSV ufficiali dell'Agenzia delle Entrate — 5 per mille
(Elenco complessivo enti destinatari ammessi al contributo, AF 2023 agg. 08/10/2026),
indicizza tutti gli ~80.000 enti italiani e li incrocia automaticamente contro:
  1. Tutti gli enti/fondazioni/associazioni/ospedali/università nelle 8 Leggi di Bilancio (2019–2026)
     -> Calcola automaticamente il "Test di Sproporzione" (Contributo Manovra / 5x1000)!
  2. Le Fondazioni, Associazioni, Parrocchie & Cooperative nelle Sovvenzioni Regionali Art. 26–27
  3. Link diretto al Registro Unico Nazionale del Terzo Settore (RUNTS — Ministero del Lavoro)

Output:
  app/cinque_per_mille.js  (window.CINQUE_PER_MILLE_DATA)
GDPR Gate: 0 CF16 / 0 persone fisiche (solo enti ammessi al 5x1000).
"""
import concurrent.futures
import csv
import json
import os
import re
import time
import urllib.request
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
IN_DIR = os.path.join(BASE, "data", "cinque_per_mille")
OUT_JS = os.path.join(APP_DIR, "cinque_per_mille.js")
os.makedirs(IN_DIR, exist_ok=True)

HDRS = {"User-Agent": "Mozilla/5.0 OsservatorioSpesaPubblica/1.0"}
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")

URLS_2024 = [
    f"https://www.agenziaentrate.gov.it/portale/documents/d/guest/5x1000-af-2024-elenco-destinatari-ammessi-al-contributo-{i}-agg-15-10-2026"
    for i in range(1, 8)
]
URLS_2023 = [
    f"https://www.agenziaentrate.gov.it/portale/documents/d/guest/5x1000-af-2023-elenco-destinatari-ammessi-al-contributo-{i}-agg-08-10-2026"
    for i in range(1, 7)
]

STOP_ENT = {
    "ONLUS", "ETS", "APS", "ODV", "ASD", "DI", "DEL", "DELLA", "DELLE", "DEI", "DEGLI",
    "PER", "IN", "E", "ED", "A", "CON", "ROMA", "MILANO", "TORINO", "NAPOLI", "ITALIA", "ITALIANA",
    "STUDIO", "STUDI", "POLITICA", "ECONOMIA", "STORIA", "RICERCHE", "PRIVATA", "SENZA", "FINI", "LUCRO",
}


def norm_ent(s):
    u = (s or "").upper().replace("’", " ").replace("'", " ").replace("-", " ")
    u = u.replace("À", "A").replace("È", "E").replace("É", "E").replace("Ì", "I").replace("Ò", "O").replace("Ù", "U")
    u = re.sub(r"[^A-Z0-9\s]", " ", u)
    toks = [t for t in u.split() if len(t) >= 2 and t not in STOP_ENT]
    return " ".join(toks)


def parse_it_num(s):
    s = str(s or "").strip().replace(".", "").replace(",", ".")
    s = re.sub(r"[^0-9.\-]", "", s)
    try:
        return float(s) if s else 0.0
    except Exception:
        return 0.0


def fetch_part(args):
    yr, idx, u = args
    dst = os.path.join(IN_DIR, f"5x1000_{yr}_p{idx}.csv")
    if os.path.exists(dst) and os.path.getsize(dst) > 5000:
        return dst
    data = urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=35).read()
    assert not data.startswith(b"%PDF"), f"Unexpected PDF at {u}"
    open(dst, "wb").write(data)
    return dst


def parse_5x1000_csvs(files):
    entities = []
    by_cf = {}
    for fp in sorted(files):
        raw = open(fp, encoding="utf-8-sig", errors="ignore").read()
        lines = raw.splitlines()
        h_idx = 0
        for i, ln in enumerate(lines[:10]):
            if "CODICE FISCALE" in ln.upper() and ";" in ln:
                h_idx = i
                break
        rdr = csv.DictReader(lines[h_idx:], delimiter=";")
        for row in rdr:
            cf = ""
            nome = ""
            reg = ""
            pr = ""
            com = ""
            cats = []
            scelte = 0
            eur = 0.0
            for k, v in row.items():
                if not k or v is None:
                    continue
                ku = k.upper().strip()
                vs = " ".join(str(v).split())
                if "CODICE FISCALE" in ku:
                    cf = vs.strip(" '\"")
                elif "DENOMINAZ" in ku:
                    nome = vs
                elif ku == "REGIONE":
                    reg = vs.upper()
                elif ku in ("PR", "PROVINCIA", "PROV"):
                    pr = vs.upper()
                elif ku == "COMUNE":
                    com = vs
                elif vs.upper() == "X" and ku in ("ETS E ONLUS", "ASD", "RICERCA SCIENTIFICA", "RICERCA SANITARIA", "COMUNI", "BENI CULTURALI E PAESAGGISTICI", "ENTI GESTORI DELLE AREE PROTETTE"):
                    cats.append(k.strip())
                elif "NUMERO" in ku and "SCELTE" in ku:
                    scelte = int(parse_it_num(vs))
                elif "TOTALE" in ku and "EROG" in ku:
                    eur = max(eur, parse_it_num(vs))
                elif "IMPORTO" in ku and "TOTALE" in ku:
                    eur = max(eur, parse_it_num(vs))
            cat = " · ".join(cats[:2]) if cats else "Altro"
            if not cf or not nome or CF16_RE.search(cf) or CF16_RE.search(nome):
                continue
            if cf.isdigit() and len(cf) < 11:
                cf = cf.zfill(11)
            if not (cf.isdigit() and len(cf) == 11):
                continue
            if cf in by_cf:
                by_cf[cf]["scelte"] += scelte
                by_cf[cf]["eur"] = round(by_cf[cf]["eur"] + eur, 2)
            else:
                rec = {
                    "cf": cf,
                    "nome": nome[:110],
                    "reg": reg,
                    "pr": pr,
                    "com": com[:40],
                    "cat": cat[:45],
                    "scelte": scelte,
                    "eur": round(eur, 2),
                }
                entities.append(rec)
                by_cf[cf] = rec
    return entities, by_cf


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read().split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def main():
    t0 = time.time()
    print("[1/3] Downloading official Agenzia delle Entrate 5x1000 CSVs (AF 2024 [7 parts] + AF 2023 [6 parts])...", flush=True)
    jobs24 = [(2024, i, u) for i, u in enumerate(URLS_2024, 1)]
    jobs23 = [(2023, i, u) for i, u in enumerate(URLS_2023, 1)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=7) as ex:
        files24 = list(ex.map(fetch_part, jobs24))
        files23 = list(ex.map(fetch_part, jobs23))
    print(f"  AF 2024: {len(files24)} CSV parts ({sum(os.path.getsize(f) for f in files24)/1e6:.2f} MB) | AF 2023: {len(files23)} CSV parts ({sum(os.path.getsize(f) for f in files23)/1e6:.2f} MB)", flush=True)

    print("[2/3] Parsing ALL Italian 5x1000 beneficiaries (AF 2024 + YoY delta vs AF 2023)...", flush=True)
    entities, by_cf = parse_5x1000_csvs(files24)
    ent23, by_cf23 = parse_5x1000_csvs(files23)
    by_norm = defaultdict(list)
    by_reg = defaultdict(lambda: {"cnt": 0, "scelte": 0, "eur": 0.0})
    by_cat = defaultdict(lambda: {"cnt": 0, "scelte": 0, "eur": 0.0})

    for rec in entities:
        p23 = by_cf23.get(rec["cf"])
        e23 = p23["eur"] if p23 else 0.0
        s23 = p23["scelte"] if p23 else 0
        rec["scelte23"] = s23
        rec["eur23"] = round(e23, 2)
        rec["deltaEur"] = round(rec["eur"] - e23, 2)
        rec["deltaPct"] = round(((rec["eur"] - e23) / e23) * 100.0, 1) if e23 >= 500 else None
        kn = norm_ent(rec["nome"])
        if len(kn) >= 5:
            by_norm[kn].append(rec)
        br = by_reg[rec["reg"] or "ALTRO"]
        br["cnt"] += 1
        br["scelte"] += rec["scelte"]
        br["eur"] += rec["eur"]
        bc = by_cat[rec["cat"] or "Altro"]
        bc["cnt"] += 1
        bc["scelte"] += rec["scelte"]
        bc["eur"] += rec["eur"]

    print(
        f"  AF 2024: {len(entities):,} entities | scelte={sum(e['scelte'] for e in entities):,} | EUR={sum(e['eur'] for e in entities)/1e6:.2f}M "
        f"(vs AF 2023: {len(ent23):,} entities | EUR={sum(e['eur'] for e in ent23)/1e6:.2f}M)",
        flush=True,
    )

    import gzip as _gzip
    # ── 3. AUTO-MATCH AGAINST BUDGET LAW + TESORETTO OdG & ALL 59.646 REGIONAL GRANTS ──
    print("[3/3] Auto-matching 5x1000 against Budget Law (2019–2026), Tesoretto OdG & ALL 59.646 Regional Grants...", flush=True)
    P_LDB = load_js("leggi_bilancio_politica.js")
    M_REG = load_js("mancette_regionali.js")
    T_ODG = load_js("tesoretto_odg.js") if os.path.exists(os.path.join(APP_DIR, "tesoretto_odg.js")) else {"rows": []}
    I_IND = load_js("indagine_politica_fondi.js") if os.path.exists(os.path.join(APP_DIR, "indagine_politica_fondi.js")) else {"adHocGrants": []}

    # Collect unique nonprofit/foundation/research/hospital entities from Budget Laws + adHocGrants
    # (Exclude commercial companies S.p.A., infrastructure bodies, and generic geos!)
    SKIP_TIPOS = ("Comune", "Regione / Territorio", "Ente Nazionale / Previdenza", "Società / Partecipata / Impresa", "Infrastrutture / Eventi / Territori")
    CANON_MAP = [
        ("FONDAZIONE LUIGI EINAUDI", "Fondazione Luigi Einaudi ETS (Roma)", "80213770581"),
        ("CENSIS", "Fondazione CENSIS", "01158690584"),
        ("SUSSIDIARIET", "Fondazione per la Sussidiarietà", "03558260968"),
        ("EBRI", "Fondazione EBRI (European Brain Research Institute)", "97272740586"),
        ("ZEFFIRELLI", "Fondazione Franco Zeffirelli ONLUS", "94249340483"),
        ("SANT'EGIDIO", "Comunità di Sant'Egidio - ACAP ONLUS", "80191770587"),
        ("SANT EGIDIO", "Comunità di Sant'Egidio - ACAP ONLUS", "80191770587"),
        ("BAMBINO GES", "Ospedale / Fondazione Bambino Gesù", "97531780589"),
    ]
    ldb_ents = defaultdict(lambda: {"ben": "", "tipo": "", "totEur": 0.0, "yrs": set(), "commi": [], "cf": ""})

    def add_ldb_ent(ben_raw, tipo_raw, eur_val, yr_val, comma_val, cf_raw=""):
        bu = ben_raw.upper()
        canon_cf = cf_raw
        kn = norm_ent(ben_raw)
        disp = ben_raw
        for needle, cname, ccf in CANON_MAP:
            if needle in bu:
                kn = norm_ent(cname)
                disp = cname
                canon_cf = ccf
                break
        if len(kn) < 4:
            return
        e = ldb_ents[kn]
        if not e["ben"] or disp == e["ben"] or canon_cf:
            e["ben"] = disp
        if not e["tipo"]:
            e["tipo"] = tipo_raw
        if canon_cf:
            e["cf"] = canon_cf
        tag = f"{yr_val} c.{comma_val}"
        if tag not in e["commi"]:
            e["totEur"] += float(eur_val or 0)
            e["yrs"].add(yr_val)
            e["commi"].append(tag)

    for x in P_LDB.get("allocs", []):
        if x["tipo"] in SKIP_TIPOS:
            continue
        add_ldb_ent(x["ben"], x["tipo"], x.get("eur"), x["yr"], x["comma"], x.get("anacCf", ""))

    for x in I_IND.get("adHocGrants", []):
        if x.get("cat") in ("Ente Locale / Territorio", "Comma Omnibus Misto"):
            continue
        add_ldb_ent(x["ben"], x.get("cat", ""), x.get("eur"), x["yr"], x["comma"])

    # Include Tesoretto & Fondo Mancette OdG (DAIT Interno: L. 199/2025 c.772 & L. 207/2024 c.898)
    # Exclude Comuni/Enti Pubblici territoriali so the benchmark focuses on Terzo Settore, Fondazioni, Associazioni, Parrocchie, Scuole/Ricerca
    for t in T_ODG.get("rows", []):
        if t.get("cat") == "Comune / Ente Pubblico":
            continue
        cfs = t.get("cfs") or []
        cf_hit = next((c for c in cfs if c in by_cf), cfs[0] if cfs else "")
        law_short = "OdG c.772" if "772" in str(t.get("law", "")) else ("OdG c.898" if "898" in str(t.get("law", "")) else "OdG DAIT")
        yr_v = 2026 if (t.get("y26") or "772" in str(t.get("law", ""))) else 2025
        add_ldb_ent(t.get("ben", ""), f"Tesoretto ({t.get('cat', 'Ente')})", t.get("tot", 0), yr_v, law_short, cf_hit)

    # Smart fuzzy-safe lookup against 5x1000 (exact CF -> exact norm_ent -> distinctive substring with >=2 tokens)
    def lookup_5x1000(name, cf=""):
        if cf and cf in by_cf:
            return by_cf[cf]
        kn = norm_ent(name)
        if kn in by_norm:
            return max(by_norm[kn], key=lambda r: r["eur"])
        # Try clean known name stems (requiring ALL tokens >= 4 chars of query to appear in target!)
        toks = [t for t in kn.split() if len(t) >= 4]
        if len(toks) >= 2:
            cands = []
            for k2, lst in by_norm.items():
                if all(t in k2 for t in toks):
                    cands.extend(lst)
            if cands:
                # Prefer Rome for Einaudi Roma, otherwise highest 5x1000
                if "EINAUDI" in kn and "ROMA" in name.upper():
                    rm = [c for c in cands if c["pr"] == "RM"]
                    if rm:
                        return max(rm, key=lambda r: r["eur"])
                return max(cands, key=lambda r: r["eur"])
        return None

    ldb_benchmark = []
    for kn, e in ldb_ents.items():
        if e["totEur"] <= 0:
            continue
        hit = lookup_5x1000(e["ben"], e["cf"])
        if not hit:
            continue
        n_yrs = max(1, len(e["yrs"]))
        avg_yr_ldb = e["totEur"] / n_yrs
        ratio = round(avg_yr_ldb / hit["eur"], 1) if hit["eur"] >= 500 else None
        ldb_benchmark.append({
            "ben": e["ben"],
            "tipo": e["tipo"],
            "ldbTotEur": round(e["totEur"], 0),
            "ldbYrs": sorted(e["yrs"]),
            "commi": e["commi"][:6],
            "cf5": hit["cf"],
            "nome5": hit["nome"],
            "cat5": hit["cat"],
            "pr5": hit["pr"],
            "com5": hit["com"],
            "scelte5": hit["scelte"],
            "eur5": round(hit["eur"], 0),
            "ratioLdbTo5": ratio,
        })
    ldb_benchmark.sort(key=lambda r: (-(r["ratioLdbTo5"] or 0), -r["ldbTotEur"]))

    # Cross-match ALL 59.646 Regional Grants (sovvenzioni_60k.json.gz) against ALL 80.610 5x1000 entities!
    reg_benchmark = []
    sov_gz_path = os.path.join(APP_DIR, "sovvenzioni_60k.json.gz")
    if os.path.exists(sov_gz_path):
        with _gzip.open(sov_gz_path, "rt", encoding="utf-8") as fz:
            sov_all = json.load(fz)
        sov_regs = sov_all.get("regs", [])
        sov_cats = sov_all.get("cats", [])
        grp_reg = defaultdict(lambda: {"nome": "", "reg": "", "cat": "", "cf": "", "eur": 0.0, "cnt": 0})
        for row in sov_all.get("rows", []):
            reg_s = sov_regs[row[0]] if row[0] < len(sov_regs) else ""
            cat_s = sov_cats[row[1]] if row[1] < len(sov_cats) else ""
            nome_s = str(row[3] or "").strip()
            cf_s = str(row[4] or "").strip()
            eur_s = float(row[5] or 0)
            if eur_s <= 0:
                continue
            key_s = cf_s if (len(cf_s) == 11 and cf_s.isdigit()) else norm_ent(nome_s)
            if not key_s or len(key_s) < 6:
                continue
            g = grp_reg[key_s]
            if not g["nome"]:
                g["nome"] = nome_s
                g["reg"] = reg_s
                g["cat"] = cat_s
                g["cf"] = cf_s if (len(cf_s) == 11 and cf_s.isdigit()) else ""
            g["eur"] += eur_s
            g["cnt"] += 1
        seen_reg_cf = set()
        for g in grp_reg.values():
            hit = by_cf.get(g["cf"]) if g["cf"] else None
            if not hit and len(norm_ent(g["nome"])) >= 10:
                cands = by_norm.get(norm_ent(g["nome"]))
                if cands:
                    hit = max(cands, key=lambda x: x["eur"])
            if not hit or hit["eur"] < 500 or hit["cf"] in seen_reg_cf:
                continue
            # Exclude municipalities (comuni) so the regional benchmark focuses on Terzo Settore/Associazioni/Fondazioni/IRCCS/Parrocchie
            if "comune" in str(hit.get("cat", "")).lower():
                continue
            seen_reg_cf.add(hit["cf"])
            ratio = round(g["eur"] / hit["eur"], 1)
            reg_benchmark.append({
                "ben": g["nome"],
                "reg": g["reg"],
                "cat": g["cat"],
                "regEur": round(g["eur"], 0),
                "regCnt": g["cnt"],
                "cf5": hit["cf"],
                "scelte5": hit["scelte"],
                "eur5": round(hit["eur"], 0),
                "ratioRegTo5": ratio,
            })
    else:
        for r in M_REG.get("topRecurring", []):
            hit = by_cf.get(r.get("cf", "")) if r.get("cf") else None
            if not hit and len(norm_ent(r["nome"])) >= 10:
                cands = by_norm.get(norm_ent(r["nome"]))
                if cands:
                    hit = max(cands, key=lambda x: x["eur"])
            if hit and hit["eur"] >= 500:
                ratio = round(r["eur"] / hit["eur"], 1)
                reg_benchmark.append({
                    "ben": r["nome"],
                    "reg": r["reg"],
                    "cat": r["cat"],
                    "regEur": r["eur"],
                    "regCnt": r["cnt"],
                    "cf5": hit["cf"],
                    "scelte5": hit["scelte"],
                    "eur5": round(hit["eur"], 0),
                    "ratioRegTo5": ratio,
                })
    reg_benchmark.sort(key=lambda x: (-x["ratioRegTo5"], -x["regEur"]))

    top_national = sorted(entities, key=lambda e: -e["eur"])[:200]
    top_fondazioni = sorted([e for e in entities if "FONDAZIONE" in e["nome"].upper()], key=lambda e: -e["eur"])[:120]
    top_growth = sorted([e for e in entities if e.get("eur23", 0) >= 10000 and e.get("deltaEur", 0) > 0], key=lambda e: -e["deltaEur"])[:60]

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "annoFinanziario": 2024,
            "yearsCovered": [2023, 2024],
            "updatedSource": "15/10/2026",
            "totalEntities": len(entities),
            "totalScelte": sum(e["scelte"] for e in entities),
            "totalEur": round(sum(e["eur"] for e in entities), 0),
            "totalEntities2023": len(ent23),
            "totalScelte2023": sum(e["scelte"] for e in ent23),
            "totalEur2023": round(sum(e["eur"] for e in ent23), 0),
            "ldbMatched": len(ldb_benchmark),
            "regMatched": len(reg_benchmark),
            "sourceUrl": "https://www.agenziaentrate.gov.it/portale/elenco-complessivo-dei-beneficiari",
            "runtsUrl": "https://servizi.lavoro.gov.it/runts/it-it/Ricerca-enti",
            "gdprLeaks": 0,
        },
        "byRegion": [
            {"reg": k, "cnt": v["cnt"], "scelte": v["scelte"], "eur": round(v["eur"], 0)}
            for k, v in sorted(by_reg.items(), key=lambda kv: -kv[1]["eur"])
        ],
        "byCategory": [
            {"cat": k, "cnt": v["cnt"], "scelte": v["scelte"], "eur": round(v["eur"], 0)}
            for k, v in sorted(by_cat.items(), key=lambda kv: -kv[1]["eur"])
        ],
        "ldbBenchmark": ldb_benchmark,
        "regBenchmark": reg_benchmark[:100],
        "topNational": top_national,
        "topFondazioni": top_fondazioni,
        "topGrowth2324": top_growth,
    }

    js = "window.CINQUE_PER_MILLE_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN cinque_per_mille.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    m = payload["meta"]
    print(f"\n=== 5x1000 NAZIONALE BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Entities: {m['totalEntities']:,} | Scelte: {m['totalScelte']:,} | Tot EUR: {m['totalEur']/1e6:.2f}M", flush=True)
    print(f"  AUTO-BENCHMARK LdB vs 5x1000: {m['ldbMatched']} entities matched! Top 10 by Ratio:", flush=True)
    for r in ldb_benchmark[:10]:
        print(f"    {r['ben'][:38]:38s} | LdB EUR {r['ldbTotEur']/1e6:6.2f}M ({len(r['ldbYrs'])}y) | 5x1000 EUR {r['eur5']:9,.0f} ({r['scelte5']:5d} firme) | ratio={r['ratioLdbTo5']}x", flush=True)
    print(f"  AUTO-BENCHMARK Regional vs 5x1000: {m['regMatched']} entities matched!", flush=True)


if __name__ == "__main__":
    main()
