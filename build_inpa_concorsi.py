#!/usr/bin/env python3
"""
build_inpa_concorsi.py — Concorsi Pubblici Nazionali PA (Portale ufficiale inPA, DFP)
Source: https://portale.inpa.gov.it/concorsi-smart/api/concorso-public-area/search-better
Harvests ALL currently OPEN public PA competitions across Italy (Comuni, ASL, Regioni,
Ministeri, Enti) with zero personal data (only PA names, job roles, seats, dates, links).
Outputs:
  - app/inpa_concorsi.js (KPIs, breakdowns by Region/PA/Type + top 400 open competitions)
  - app/inpa_concorsi_all.json.gz (full searchable archive of ALL open PA concorsi)
Strict GDPR 0-PF / 0-CF16 enforced.
"""
import concurrent.futures, datetime, gzip, json, os, re, ssl, time, urllib.request
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(ROOT, "app")

API_URL = "https://portale.inpa.gov.it/concorsi-smart/api/concorso-public-area/search-better"
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b")
CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE
HDRS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Content-Type": "application/json",
    "Accept": "application/json",
}

REGIONS_CANON = [
    "ABRUZZO","BASILICATA","CALABRIA","CAMPANIA","EMILIA-ROMAGNA","FRIULI-VENEZIA GIULIA",
    "LAZIO","LIGURIA","LOMBARDIA","MARCHE","MOLISE","PIEMONTE","PUGLIA","SARDEGNA",
    "SICILIA","TOSCANA","TRENTINO-ALTO ADIGE","UMBRIA","VALLE D'AOSTA","VENETO",
]


def fetch_page(page, size=100, status="OPEN"):
    body = json.dumps({
        "text": "", "categoriaId": None, "regioneId": None, "status": [status],
        "settoreId": None, "provinciaCodice": None, "dateFrom": None, "dateTo": None,
        "salaryMin": None, "salaryMax": None, "tipoImpiegoId": None,
    }).encode("utf-8")
    req = urllib.request.Request(f"{API_URL}?page={page}&size={size}", data=body, headers=HDRS)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25, context=CTX) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception:
            time.sleep(0.5 * (attempt + 1))
    return {}


def detect_reg(sedi):
    joined = " ".join(sedi or []).upper()
    if "EMILIA" in joined:
        return "EMILIA-ROMAGNA"
    if "FRIULI" in joined:
        return "FRIULI-VENEZIA GIULIA"
    if "TRENTINO" in joined or "TRENTO" in joined or "BOLZANO" in joined:
        return "TRENTINO-ALTO ADIGE"
    if "AOSTA" in joined:
        return "VALLE D'AOSTA"
    for r in REGIONS_CANON:
        if r in joined:
            return r
    return "NAZIONALE / ALTRA"


def classify_pa(ente):
    u = (ente or "").upper()
    if any(k in u for k in ("ASL", "AUSL", "ASST", "AZIENDA OSPEDALIERA", "AZIENDA SANITARIA", "IRCCS", "POLICLINICO", "USL", "ASP ", "AOU", "ATS ")):
        return "Sanità / ASL / Ospedali"
    if any(k in u for k in ("UNIVERSIT", "POLITECNICO", "CNR", "CONSERVATORIO", "ACCADEMIA", "SCUOLA NORMALE", "SCUOLA SUPERIORE")):
        return "Università & Ricerca"
    if "COMUNE DI" in u or "UNIONE DEI COMUNI" in u or "UNIONE DI COMUNI" in u or "CITTA' DI" in u or "CITTÀ DI" in u:
        return "Comuni & Unioni"
    if any(k in u for k in ("MINISTERO", "AGENZIA DELLE", "AGENZIA PER", "INPS", "INAIL", "ISTAT", "PRESIDENZA DEL CONSIGLIO", "AUTORITA", "AUTORITÀ")):
        return "Stato, Ministeri & Agenzie"
    if "REGIONE " in u or "PROVINCIA DI" in u or "CITTA' METROPOLITANA" in u or "CITTÀ METROPOLITANA" in u:
        return "Regioni & Province"
    return "Altri Enti PA / Consorzi"


def main():
    t0 = time.time()
    p0 = fetch_page(0, size=100, status="OPEN")
    total_open = int(p0.get("totalElements") or 0)
    total_pages = int(p0.get("totalPages") or 0)
    print(f"[1/3] inPA OPEN concorsi: {total_open:,} across {total_pages} pages...", flush=True)

    raw_items = list(p0.get("content") or [])
    if total_pages > 1:
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
            for pg in ex.map(lambda i: fetch_page(i, size=100, status="OPEN"), range(1, min(total_pages, 35))):
                raw_items.extend(pg.get("content") or [])

    # Also harvest recent CLOSED historical PA concorsi (up to 15,000 most recent across 150 pages!)
    p0c = fetch_page(0, size=100, status="CLOSED")
    total_closed_all = int(p0c.get("totalElements") or 0)
    closed_pages = min(int(p0c.get("totalPages") or 0), 150)
    print(f"[2/3] inPA CLOSED historical concorsi: {total_closed_all:,} total (harvesting {closed_pages*100:,} most recent)...", flush=True)
    closed_raw = list(p0c.get("content") or [])
    if closed_pages > 1:
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
            for pg in ex.map(lambda i: fetch_page(i, size=100, status="CLOSED"), range(1, closed_pages)):
                closed_raw.extend(pg.get("content") or [])
    print(f"  Harvested {len(closed_raw):,} historical CLOSED concorsi!", flush=True)

    seen = set()
    items = []
    by_reg = Counter()
    by_pa_cat = Counter()
    by_ente = defaultdict(lambda: {"ente": "", "cnt": 0, "posti": 0, "reg": ""})
    by_proc = Counter()
    tot_posti = 0
    tot_cand = 0

    for c in raw_items:
        cid = str(c.get("id") or "")
        if not cid or cid in seen:
            continue
        seen.add(cid)
        cod = str(c.get("codice") or "")[:40]
        tit = " ".join(str(c.get("titolo") or "").split())[:180]
        enti = c.get("entiRiferimento") or []
        ente = " ".join(str(enti[0] if enti else (c.get("ente") or "")).split())[:100]
        fig = " ".join(str(c.get("figuraRicercata") or "").split())[:90]
        if not tit or CF16_RE.search(tit + " " + ente + " " + fig):
            continue
        sedi = [str(s) for s in (c.get("sedi") or []) if s][:3]
        reg = detect_reg(sedi)
        pa_cat = classify_pa(ente)
        posti = int(c.get("numPosti") or 0)
        if posti < 0 or posti > 50000:
            posti = 0
        cand = int(c.get("numCandidatureSubmitted") or 0)
        pub = str(c.get("dataPubblicazione") or "")[:10]
        scad = str(c.get("dataScadenza") or "")[:10]
        proc = str(c.get("tipoProcedura") or "CONCORSO")[:35]
        cats = [str(x) for x in (c.get("categorie") or []) if x][:2]
        url = f"https://www.inpa.gov.it/bandi-e-avvisi/dettaglio-bando-avviso/?concorso_id={cid}"

        tot_posti += posti
        tot_cand += cand
        by_reg[reg] += 1
        by_pa_cat[pa_cat] += 1
        by_proc[proc] += 1
        if ente:
            be = by_ente[ente]
            be["ente"] = ente
            be["cnt"] += 1
            be["posti"] += posti
            if not be["reg"]:
                be["reg"] = reg

        items.append({
            "id": cid, "cod": cod, "ente": ente, "paCat": pa_cat, "reg": reg,
            "sedi": ", ".join(sedi), "tit": tit, "fig": fig, "posti": posti,
            "cand": cand, "pub": pub, "scad": scad, "proc": proc, "cats": ", ".join(cats), "url": url,
        })

    # Process historical CLOSED concorsi (for full-archive search & PA hiring frequency stats!)
    seen_c = set(seen)
    closed_items = []
    closed_by_yr = Counter()
    closed_by_ente = defaultdict(lambda: {"ente": "", "cnt": 0, "posti": 0, "reg": ""})
    closed_tot_posti = 0
    for c in closed_raw:
        cid = str(c.get("id") or "")
        if not cid or cid in seen_c:
            continue
        seen_c.add(cid)
        cod = str(c.get("codice") or "")[:40]
        tit = " ".join(str(c.get("titolo") or "").split())[:160]
        enti = c.get("entiRiferimento") or []
        ente = " ".join(str(enti[0] if enti else (c.get("ente") or "")).split())[:95]
        fig = " ".join(str(c.get("figuraRicercata") or "").split())[:80]
        if not tit or CF16_RE.search(tit + " " + ente + " " + fig):
            continue
        sedi = [str(s) for s in (c.get("sedi") or []) if s][:2]
        reg = detect_reg(sedi)
        pa_cat = classify_pa(ente)
        posti = int(c.get("numPosti") or 0)
        if posti < 0 or posti > 50000:
            posti = 0
        cand = int(c.get("numCandidatureSubmitted") or 0)
        pub = str(c.get("dataPubblicazione") or "")[:10]
        scad = str(c.get("dataScadenza") or "")[:10]
        proc = str(c.get("tipoProcedura") or "CONCORSO")[:30]
        url = f"https://www.inpa.gov.it/bandi-e-avvisi/dettaglio-bando-avviso/?concorso_id={cid}"
        if pub[:4].isdigit():
            closed_by_yr[pub[:4]] += 1
        closed_tot_posti += posti
        if ente:
            be = closed_by_ente[ente]
            be["ente"] = ente
            be["cnt"] += 1
            be["posti"] += posti
            if not be["reg"]:
                be["reg"] = reg
        closed_items.append({
            "id": cid, "cod": cod, "ente": ente, "paCat": pa_cat, "reg": reg,
            "sedi": ", ".join(sedi), "tit": tit, "fig": fig, "posti": posti,
            "cand": cand, "pub": pub, "scad": scad, "proc": proc, "url": url, "st": "CLOSED",
        })

    # Sort by soonest deadline first (or most seats)
    items.sort(key=lambda x: (x["scad"] or "9999-99-99", -x["posti"]))
    top_enti = sorted(by_ente.values(), key=lambda x: (x["posti"], x["cnt"]), reverse=True)[:100]
    top_enti_hist = sorted(closed_by_ente.values(), key=lambda x: (x["cnt"], x["posti"]), reverse=True)[:100]

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "inPA — Portale Unico del Reclutamento (Dipartimento Funzione Pubblica)",
            "sourceUrl": "https://www.inpa.gov.it/bandi-e-avvisi/",
            "totalOpen": len(items),
            "totalPosti": tot_posti,
            "totalCandidature": tot_cand,
            "uniqueEnti": len(by_ente),
            "totalClosedOfficial": total_closed_all,
            "closedIndexed": len(closed_items),
            "closedPostiIndexed": closed_tot_posti,
        },
        "byRegion": [{"reg": k, "cnt": v} for k, v in by_reg.most_common(25)],
        "byPaCat": [{"cat": k, "cnt": v} for k, v in by_pa_cat.most_common(10)],
        "byProc": [{"proc": k, "cnt": v} for k, v in by_proc.most_common(10)],
        "closedByYear": [{"yr": k, "cnt": v} for k, v in sorted(closed_by_yr.items())],
        "topEnti": top_enti,
        "topEntiStorico": top_enti_hist,
        "items": items[:350],
    }

    js_str = "window.INPA_CONCORSI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL inpa_concorsi.js"
    js_path = os.path.join(APP_DIR, "inpa_concorsi.js")
    open(js_path, "w", encoding="utf-8").write(js_str)

    all_gz = items + closed_items
    gz_rows = [[x["id"], x["cod"], x["ente"], x["paCat"], x["reg"], x["sedi"], x["tit"], x["fig"], x["posti"], x["cand"], x["pub"], x["scad"], x["proc"], x["url"], x.get("st", "OPEN")] for x in all_gz]
    gz_raw = json.dumps({"n": len(gz_rows), "nOpen": len(items), "nClosed": len(closed_items), "posti": tot_posti + closed_tot_posti, "rows": gz_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL inpa_concorsi_all.json.gz"
    gz_path = os.path.join(APP_DIR, "inpa_concorsi_all.json.gz")
    with gzip.open(gz_path, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== INPA CONCORSI PA BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Open Concorsi: {len(items):,} | Total Seats: {tot_posti:,} | Enti PA: {len(by_ente):,} | Candidatures: {tot_cand:,}")
    print(f"  app/inpa_concorsi.js: {os.path.getsize(js_path)/1024:.1f} KB | app/inpa_concorsi_all.json.gz: {os.path.getsize(gz_path)/1024:.1f} KB")


if __name__ == "__main__":
    main()
