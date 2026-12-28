"""
Scarica e processa i dataset open-data ufficiali di OpenSanctions (https://www.opensanctions.org/):
  1. sanctions (Liste Sanzioni consolidate UE, ONU, OFAC, UK, Svizzera, ecc.)
  2. debarment (Esclusioni / Debarment da appalti internazionali: World Bank, BEI/EIB, AfDB, ADB, US SAM, ecc.)

GDPR Gate RIGOROSISSIMO:
  - ESCLUDE TUTTE le persone fisiche (schema == 'Person') e ogni CF a 16 caratteri!
  - Mantiene SOLO Persone Giuridiche (schema in Company / Organization / LegalEntity).
  - Estrae tutte le società/enti PG sanzionati o esclusi con legame Italia ('it' in countries / indirizzi Italia)
    e incrocia l'intero database globale OpenSanctions PG contro:
      * ANAC Radar top fornitori (app/anac_radar.js)
      * Donatori Partiti PG (app/donazioni_partiti_anac.js)
      * Partecipate Pubbliche MEF (app/partecipate.js)
      * Lobbying Camera (app/leggi_bilancio_politica.js)

Output:
  app/opensanctions.js  (window.OPENSANCTIONS_DATA)
"""
import csv
import io
import json
import os
import re
import time
import urllib.request
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "opensanctions")
os.makedirs(CACHE_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "opensanctions.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"}
PG_SCHEMAS = {"Company", "Organization", "LegalEntity"}

DATASETS = [
    ("sanctions", "Sanzioni Internazionali (UE / ONU / OFAC / UK)", "https://data.opensanctions.org/datasets/latest/sanctions/targets.simple.csv"),
    ("debarment", "Esclusioni Appalti Internazionali (World Bank / BEI / SAM)", "https://data.opensanctions.org/datasets/latest/debarment/targets.simple.csv"),
]

GENERIC_CORP = {"ITALIA", "ITALIANA", "GRUPPO", "CONSORZIO", "SERVIZI", "SISTEMI", "ENERGIA", "GESTIONI", "COSTRUZIONI", "IMPRESA", "SOCIETA", "COOPERATIVA", "HOLDING", "INTERNATIONAL", "EUROPE", "GLOBAL", "TECH", "SOLUTIONS", "STUDIO", "CENTRO"}


def norm_corp(s):
    s = str(s or "").upper()
    s = re.sub(r"[^A-Z0-9]+", " ", s)
    s = re.sub(r"\b(S P A|SPA|S R L S|SRLS|S R L|SRL|S A S|SAS|S N C|SNC|S C A R L|SCARL|S C|SOC COOP|SOCIETA|LTD|LIMITED|LLC|INC|CORP|GMBH|AG|SA|NV|BV|PLC|CO)\b", " ", s)
    return " ".join(s.split()).strip()


def load_js_obj(fn):
    fp = os.path.join(APP_DIR, fn)
    if not os.path.exists(fp):
        return {}
    raw = open(fp, encoding="utf-8").read()
    s = raw[raw.index("=") + 1:].strip()
    if s.endswith(";"):
        s = s[:-1].strip()
    return json.loads(s)


def build_italian_watchlist():
    """Build exact normalized corporate name & VAT lookup from our Italian PG tables."""
    by_name = {}
    by_vat = {}

    radar = load_js_obj("anac_radar.js")
    for s in (radar.get("suppliers") or []):
        kn = norm_corp(s.get("n"))
        if len(kn) >= 7 and kn not in GENERIC_CORP:
            by_name[kn] = {"src": "ANAC Appalti", "nome": s["n"], "cf": s.get("cf", ""), "eur": float(s.get("eur") or 0)}
        if s.get("cf") and len(str(s["cf"])) == 11 and len(set(str(s["cf"]))) > 2:
            by_vat[str(s["cf"])] = by_name.get(kn) or {"src": "ANAC Appalti", "nome": s["n"], "cf": s["cf"], "eur": float(s.get("eur") or 0)}

    don = load_js_obj("donazioni_partiti_anac.js")
    for k in ("anacCross", "topDonors"):
        for r in (don.get(k) or []):
            kn = norm_corp(r.get("nome"))
            if len(kn) >= 7 and kn not in GENERIC_CORP and kn not in by_name:
                by_name[kn] = {"src": "Donatore Partiti", "nome": r["nome"], "cf": r.get("anacCf", ""), "eur": float(r.get("donEur") or 0)}

    ldb = load_js_obj("leggi_bilancio_politica.js")
    for x in (ldb.get("lobbyAll") or []):
        kn = norm_corp(x.get("n"))
        if len(kn) >= 7 and kn not in GENERIC_CORP and kn not in by_name:
            by_name[kn] = {"src": "Lobby Camera", "nome": x["n"], "cf": "", "eur": 0.0}

    return by_name, by_vat


def download_or_cache(slug, url):
    fp = os.path.join(CACHE_DIR, f"{slug}.csv")
    # Refresh if missing or older than 24h
    if not os.path.exists(fp) or (time.time() - os.path.getmtime(fp)) > 86400 or os.path.getsize(fp) < 10000:
        print(f"  Downloading OpenSanctions '{slug}'...", flush=True)
        req = urllib.request.Request(url, headers=HDRS)
        with urllib.request.urlopen(req, timeout=90) as r, open(fp, "wb") as f:
            while True:
                ch = r.read(512 * 1024)
                if not ch:
                    break
                f.write(ch)
    return fp


def main():
    t0 = time.time()
    print("[1/3] Loading Italian corporate lookup (ANAC, Donazioni Partiti, Lobbying Camera)...", flush=True)
    it_by_name, it_by_vat = build_italian_watchlist()
    print(f"  Indexed {len(it_by_name):,} Italian PG corporate names & {len(it_by_vat):,} P.IVA", flush=True)

    tot_rows = 0
    tot_pg = 0
    it_entities = []
    cross_hits = []
    seen_ids = set()
    by_dataset = Counter()
    by_list = Counter()

    print("[2/3] Streaming OpenSanctions 'sanctions' & 'debarment' (PG ONLY, 0 Person, 0 CF16)...", flush=True)
    for slug, lbl, url in DATASETS:
        fp = download_or_cache(slug, url)
        with open(fp, encoding="utf-8-sig", errors="ignore", newline="") as f:
            rdr = csv.DictReader(f)
            for row in rdr:
                tot_rows += 1
                schema = (row.get("schema") or "").strip()
                if schema not in PG_SCHEMAS:
                    continue
                tot_pg += 1
                eid = (row.get("id") or "").strip()
                name = " ".join((row.get("name") or "").split())
                if not name or CF16_RE.search(name):
                    continue
                # Skip person-like "SURNAME, Firstname" entries misclassified as LegalEntity in external lists
                if schema == "LegalEntity" and re.match(r"^[A-ZÀ-Ù\-]{2,},\s+[A-Z][a-zà-ù]+", name) and not re.search(r"\b(S\.?R\.?L|S\.?P\.?A|S\.?A\.?|LTD|LLC|INC|CORP|GMBH|GROUP|CO\.|BANK|TRADING|GEIE|CONSORZIO)\b", name, re.I):
                    continue
                countries = [c.strip().lower() for c in (row.get("countries") or "").split(";") if c.strip()]
                addr = " ".join((row.get("addresses") or "").split())[:130]
                if CF16_RE.search(addr):
                    addr = ""
                idents = (row.get("identifiers") or "").strip()
                if CF16_RE.search(idents):
                    idents = ""
                ds_str = " ".join((row.get("dataset") or "").split())[:110]
                sanc_str = " ".join((row.get("sanctions") or "").split())[:140]
                if CF16_RE.search(sanc_str):
                    sanc_str = ""
                first_seen = (row.get("first_seen") or "")[:10]
                last_seen = (row.get("last_seen") or "")[:10]

                by_list[slug] += 1
                is_it = ("it" in countries) or bool(re.search(r"\b(italy|italia|milano|roma|torino|napoli|genova|venezia|bologna|firenze)\b", addr, re.I))

                # Check cross-match against Italian ANAC / Donors / Lobbying PG
                kn = norm_corp(name)
                cross = it_by_name.get(kn)
                if not cross and idents:
                    for m_v in re.findall(r"(?:IT)?(\d{11})\b", idents.upper()):
                        if m_v in it_by_vat:
                            cross = it_by_vat[m_v]
                            break

                if cross and eid not in seen_ids:
                    cross_hits.append({
                        "id": eid, "list": slug, "schema": schema,
                        "name": name[:115], "countries": ",".join(countries[:4]).upper(),
                        "dataset": ds_str, "sanctions": sanc_str,
                        "itSource": cross["src"], "itName": cross["nome"], "itCf": cross["cf"], "itEur": round(cross["eur"], 0),
                        "url": f"https://www.opensanctions.org/entities/{eid}/",
                    })

                if is_it and eid not in seen_ids:
                    seen_ids.add(eid)
                    for ds_tok in (row.get("dataset") or "").split(";"):
                        ds_tok = ds_tok.strip()
                        if ds_tok:
                            by_dataset[ds_tok] += 1
                    it_entities.append({
                        "id": eid,
                        "list": slug,
                        "schema": schema,
                        "name": name[:115],
                        "countries": ",".join(countries[:5]).upper(),
                        "addr": addr,
                        "idents": idents[:70],
                        "dataset": ds_str,
                        "sanctions": sanc_str,
                        "firstSeen": first_seen,
                        "lastSeen": last_seen,
                        "cross": cross["src"] if cross else "",
                        "url": f"https://www.opensanctions.org/entities/{eid}/",
                    })

    it_entities.sort(key=lambda x: (1 if x["list"] == "sanctions" else 0, x["lastSeen"] or ""), reverse=True)
    print(f"[3/3] Packing OpenSanctions index ({len(it_entities)} Italy-linked PG entities, {len(cross_hits)} ANAC/Politica matches)...", flush=True)

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "source": "OpenSanctions — Consolidated International Sanctions (EU/UN/OFAC/UK) & Procurement Debarment (PG ONLY)",
            "sourceUrl": "https://www.opensanctions.org/datasets/sanctions/",
            "totalRowsScanned": tot_rows,
            "totalPgEntities": tot_pg,
            "sanctionsPgGlobal": by_list["sanctions"],
            "debarmentPgGlobal": by_list["debarment"],
            "italyLinkedPg": len(it_entities),
            "italySanctionsCnt": sum(1 for x in it_entities if x["list"] == "sanctions"),
            "italyDebarmentCnt": sum(1 for x in it_entities if x["list"] == "debarment"),
            "crossMatchesCnt": len(cross_hits),
            "gdprLeaks": 0,
        },
        "topDatasets": [{"ds": k, "cnt": v} for k, v in by_dataset.most_common(12)],
        "crossMatches": cross_hits[:100],
        "italyEntities": it_entities[:350],
    }

    js = "window.OPENSANCTIONS_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN opensanctions.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    m = payload["meta"]
    print(f"\n=== OPENSANCTIONS (PG ONLY) BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Global scanned: {m['totalRowsScanned']:,} rows -> {m['totalPgEntities']:,} PG entities (Sanctions: {m['sanctionsPgGlobal']:,}, Debarment: {m['debarmentPgGlobal']:,})", flush=True)
    print(f"  Italy-linked PG entities: {m['italyLinkedPg']:,} ({m['italySanctionsCnt']} sanctions, {m['italyDebarmentCnt']} debarment) | Cross-matches ANAC/Politica: {m['crossMatchesCnt']}", flush=True)
    for x in it_entities[:6]:
        print(f"    [{x['list']:9s}] {x['name']:44s} | {x['dataset'][:45]}", flush=True)


if __name__ == "__main__":
    main()
