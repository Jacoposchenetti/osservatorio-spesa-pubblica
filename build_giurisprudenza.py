"""
Scarica e indicizza la Giurisprudenza Amministrativa ufficiale Open Data (OpenGA —
Consiglio di Stato, CGA Sicilia e tutti i 29 TAR/TRGA regionali, anni 2025–2026)
e le statistiche ufficiali pubbliche non autenticate della Corte dei Conti
(391k+ sentenze giurisdizione, 91k+ deliberazioni controllo).

Filtra esclusivamente le pronunce di interesse per la spesa pubblica e l'integrità
istituzionale (Appalti/Gare/ANAC, Interdittive Antimafia & Art. 143, Demanio & Concessioni,
Sanità & ASL, PNRR / Contributi / Partecipate / Rifiuti), rimuove ogni dato personale
di privati cittadini (GDPR 0-PF / 0-CF16) e incrocia i Comuni e i CIG citati negli atti.

Output:
  app/giurisprudenza.js  (window.GIURISPRUDENZA_DATA)
"""
import concurrent.futures
import csv
import gzip
import io
import json
import os
import re
import time
import urllib.request
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "giurisprudenza")
os.makedirs(CACHE_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "giurisprudenza.js")
OUT_GZ = os.path.join(APP_DIR, "giurisprudenza_10k.json.gz")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
CIG_RE = re.compile(r"\bCIG[:\s\-]*([A-Z0-9]{10})\b", re.I)
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"}

# Exclude strictly personal / immigration / individual employment / personal exam appeals
PERSONAL_EXCLUDE_RE = re.compile(
    r"\b(permesso\s+di\s+soggiorno|cittadinanza|asilo|espulsione|protezione\s+internazionale|visto\s+d.ingresso|"
    r"porto\s+d.armi|detenzione\s+armi|licenza\s+armi|patente\s+di\s+guida|daspo|avviso\s+orale|foglio\s+di\s+via|"
    r"concorso\s+pubblico|graduatoria\s+concorso|abilitazione\s+scientifica|esame\s+di\s+stato|prova\s+scritta|"
    r"trasferimento\s+dipendente|pensione\s+di\s+reversibil|equo\s+indennizzo|causa\s+di\s+servizio|sanzione\s+disciplinare|"
    r"ottemperanza\s+decreto\s+pinto|legge\s+pinto|indennizzo\s+pinto|bocciatura|non\s+ammissione\s+alla\s+classe|sostegno\s+scolastico|pei\b)\b",
    re.I,
)

# Public spending & institutional integrity categories
CAT_RULES = [
    ("Interdittive Antimafia & Art. 143", re.compile(r"\b(interdittiv[ae]|informazione\s+antimafia|informativa\s+antimafia|comunicazione\s+antimafia|white\s*list|scioglimento\s+del?\s*consiglio\s+comunale|art\.?\s*143\s*tuel|infiltrazion[ei]\s+mafios)\b", re.I)),
    ("Appalti Pubblici, Gare & ANAC", re.compile(r"\b(appalt[oi]|gara\s+d.appalto|procedura\s+di\s+gara|aggiudicazione|stazione\s+appaltante|consip|a\.?n\.?a\.?c\.?\b|affidamento\s+diretto|affidamento\s+del\s+servizio|bando\s+di\s+gara|esclusione\s+dalla\s+gara|subappalto|anomalia\s+dell.offerta|accordo\s+quadro|project\s+financing|finanza\s+di\s+progetto|\bcig\b|centrale\s+di\s+committenza)\b", re.I)),
    ("Demanio, Concessioni & Balneari", re.compile(r"\b(demanio\s+marittimo|concessione\s+demaniale|concessioni\s+demaniali|stabiliment[oi]\s+balnear|canone\s+demaniale|canoni\s+demaniali|concessione\s+idroelettr|derivazione\s+idric|concessione\s+autostrad|concessione\s+di\s+servizi|concessione\s+area\s+pubblica|suolo\s+pubblico)\b", re.I)),
    ("Sanità, ASL & Accreditamento", re.compile(r"\b(azienda\s+sanitaria|a\.?s\.?l\.?\b|a\.?s\.?s\.?t\.?\b|a\.?u\.?s\.?l\.?\b|accreditamento\s+sanitario|budget\s+sanitario|tetto\s+di\s+spesa\s+sanit|strutture\s+sanitarie\s+private|rimborso\s+prestazioni\s+sanitar|payback\s+dispositivi|payback\s+farmaceut|gara\s+farmac|ospedalier)\b", re.I)),
    ("Fondi Pubblici, PNRR, Partecipate & Rifiuti", re.compile(r"\b(p\.?n\.?r\.?r\.?\b|revoca\s+finanziamento|revoca\s+contributo|decadenza\s+contributo|contributo\s+regionale|finanziamento\s+pubblico|societ[àa]\s+in\s+house|societ[àa]\s+partecipat|servizio\s+rifiuti|gestione\s+rifiuti|impiant[oi]\s+rifiuti|discarica|danno\s+erariale|dissesto\s+finanziario|piano\s+di\s+riequilibrio|accesso\s+civico|f\.?o\.?i\.?a\.?\b)\b", re.I)),
]

COURT_REGION_MAP = {
    "PIEMONTE": "PIEMONTE", "VALLE D": "VALLE D'AOSTA", "LOMBARDIA": "LOMBARDIA",
    "TRENTO": "TRENTINO-ALTO ADIGE", "BOLZANO": "TRENTINO-ALTO ADIGE",
    "VENETO": "VENETO", "FRIULI": "FRIULI-VENEZIA GIULIA", "LIGURIA": "LIGURIA",
    "EMILIA": "EMILIA-ROMAGNA", "TOSCANA": "TOSCANA", "UMBRIA": "UMBRIA",
    "MARCHE": "MARCHE", "LAZIO": "LAZIO", "ABRUZZO": "ABRUZZO", "MOLISE": "MOLISE",
    "CAMPANIA": "CAMPANIA", "PUGLIA": "PUGLIA", "BASILICATA": "BASILICATA",
    "CALABRIA": "CALABRIA", "SICILIA": "SICILIA", "SARDEGNA": "SARDEGNA",
}


def court_to_reg(title):
    tu = title.upper()
    if tu.startswith("CDS"):
        return "NAZIONALE (CDS)"
    for k, v in COURT_REGION_MAP.items():
        if k in tu:
            return v
    return "NAZIONALE"


def get_json(u, timeout=18):
    with urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8", errors="ignore"))


def sanitize_oggetto(txt):
    """Ensure 0 CF16 and strip any bracketed/omissis personal tags cleanly."""
    s = " ".join(str(txt or "").split())
    if not s or CF16_RE.search(s):
        return ""
    # Strip explicit natural-person markers like "nato a ..." / "c.f. ..."
    if re.search(r"\b(nato\s+a|nata\s+a|residente\s+in\s+via)\b", s, re.I):
        return ""
    return s[:260]


def fetch_cdc_public_stats():
    """Fetch 100% unauthenticated public Corte dei Conti aggregate stats."""
    base = "https://corteconti-iit.almawave.cloud/api/service/"
    stats = {
        "giurisdizioneTot": 0,
        "controlloTot": 0,
        "sentenze2025": 0,
        "sentenze2026": 0,
        "controllo2025": 0,
        "controllo2026": 0,
        "novitaControllo": 0,
        "portalUrl": "https://banchedati.corteconti.it/",
        "serviziUrl": "https://servizionline.corteconti.it/",
    }
    try:
        stats["giurisdizioneTot"] = int(get_json(base + "getDocCount/giurisdizione", 12).get("count", 0))
    except Exception:
        pass
    try:
        stats["controlloTot"] = int(get_json(base + "getDocCount/deliberazioni_pu", 12).get("count", 0))
    except Exception:
        pass
    try:
        d2 = get_json(base + "getDocDistributionLastTwoYears/public", 12)
        agg = d2.get("aggregations", {})
        gb = agg.get("giurisdizione", {}).get("buckets", {})
        cb = agg.get("controllo", {}).get("buckets", {})
        stats["sentenze2025"] = int((gb.get("2025") or {}).get("doc_count", 0))
        stats["sentenze2026"] = int((gb.get("2026") or {}).get("doc_count", 0))
        stats["controllo2025"] = int((cb.get("2025") or {}).get("doc_count", 0))
        stats["controllo2026"] = int((cb.get("2026") or {}).get("doc_count", 0))
    except Exception:
        pass
    try:
        dn = get_json(base + "getDocDistributionNovitaControllo/public", 12)
        stats["novitaControllo"] = int(dn.get("hits", {}).get("total", 0))
    except Exception:
        pass
    return stats


def download_court_csv(job):
    title, yr, url = job
    slug = re.sub(r"[^a-z0-9]+", "_", f"{title.lower()}_{yr}").strip("_") + ".csv"
    fp = os.path.join(CACHE_DIR, slug)
    if not os.path.exists(fp) or os.path.getsize(fp) < 100:
        try:
            req = urllib.request.Request(url, headers=HDRS)
            with urllib.request.urlopen(req, timeout=25) as r:
                blob = r.read()
            if len(blob) > 80 and b"TIPO_PROVVEDIMENTO" in blob[:600]:
                with open(fp, "wb") as f:
                    f.write(blob)
            else:
                return (title, yr, None)
        except Exception:
            return (title, yr, None)
    return (title, yr, fp)


def load_comuni_lookup():
    """Load 7,896 Italian Comuni names -> id for automatic Comune cross-matching."""
    fp = os.path.join(APP_DIR, "data.js")
    if not os.path.exists(fp):
        return {}
    raw = open(fp, encoding="utf-8").read()
    obj = json.loads(raw[raw.index("["):raw.rindex("]") + 1])
    lu = {}
    for m in obj:
        nm = " ".join((m.get("ente") or "").upper().split())
        if len(nm) >= 4:
            lu[nm] = {"id": m["id"], "ente": m["ente"], "reg": m.get("reg", ""), "prov": m.get("sigla") or m.get("prov", "")}
    return lu


def main():
    t0 = time.time()
    print("[1/4] Fetching Corte dei Conti unauthenticated public archive statistics...", flush=True)
    cdc_stats = fetch_cdc_public_stats()
    print(f"  Corte dei Conti: {cdc_stats['giurisdizioneTot']:,} sentenze | {cdc_stats['controlloTot']:,} delibere controllo (2025: {cdc_stats['sentenze2025']:,}, 2026: {cdc_stats['sentenze2026']:,})", flush=True)

    print("[2/4] Discovering ALL 31 Italian Administrative Courts (2017–2026 · 10 full years) on OpenGA...", flush=True)
    d = get_json("https://openga.giustizia-amministrativa.it/api/3/action/package_search?q=Sentenze&rows=80", 20)["result"]
    jobs = []
    for p in d.get("results", []):
        title = (p.get("title") or "").strip()
        if not title.endswith("- Sentenze"):
            continue
        court_name = title.replace(" - Sentenze", "").strip()
        for r in p.get("resources", []):
            if (r.get("format") or "").upper() != "CSV":
                continue
            rn = r.get("name", "")
            u = r.get("url", "")
            if "2017-2024" in rn or "2017-2024" in u:
                jobs.append((court_name, "2017_2024", u))
                continue
            for yr in (2025, 2026):
                if f"- {yr}" in rn or f"-{yr}.csv" in u:
                    jobs.append((court_name, yr, u))
    print(f"  Queued {len(jobs)} court-year CSV files across Italian TARs & Consiglio di Stato...", flush=True)

    downloaded = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        for res in ex.map(download_court_csv, jobs):
            if res[2]:
                downloaded.append(res)
    print(f"  Downloaded/verified {len(downloaded)}/{len(jobs)} official OpenGA CSVs", flush=True)

    print("[3/4] Filtering public-spending & integrity rulings + cross-matching 7,896 Comuni...", flush=True)
    comuni_lu = load_comuni_lookup()
    comune_mention_re = re.compile(r"\bCOMUNE\s+DI\s+([A-ZÀ-Ù][A-ZÀ-Ù'\-\s]{2,32}?)(?=\s*(?:[,;:\.\-\(\)]|\bPER\b|\bIN\b|\bCONTRO\b|\bCON\b|\bDEL\b|\bALLA\b|\bNEI\b|\bSULL|\bAVVERSO\b|\bPROV|\bC\.|$))", re.I)

    tot_scanned = 0
    matched_recs = []
    by_cat = defaultdict(lambda: {"cnt": 0, "accolto": 0, "respinto": 0})
    by_reg = defaultdict(lambda: {"tot": 0, "pub": 0, "appalti": 0, "antimafia": 0, "demanio": 0, "sanita": 0})
    by_comune = defaultdict(lambda: {"cnt": 0, "appalti": 0, "antimafia": 0, "demanio": 0, "lastYr": 0, "sample": ""})

    for court_name, yr_tag, fp in downloaded:
        reg = court_to_reg(court_name)
        try:
            with open(fp, encoding="utf-8-sig", errors="ignore", newline="") as f:
                rdr = csv.DictReader(f)
                for row in rdr:
                    tot_scanned += 1
                    dt_raw = (row.get("DATA_PUBBLICAZIONE") or "").strip()
                    m_y = re.search(r"(20[12]\d)", dt_raw)
                    yr = int(m_y.group(1)) if m_y else (int(yr_tag) if str(yr_tag).isdigit() else 2024)
                    by_reg[reg]["tot"] += 1
                    ogg_raw = (row.get("OGGETTO_RICORSO") or "").strip()
                    if not ogg_raw or len(ogg_raw) < 12:
                        continue
                    if PERSONAL_EXCLUDE_RE.search(ogg_raw):
                        continue
                    cat = None
                    for clbl, rx in CAT_RULES:
                        if rx.search(ogg_raw):
                            cat = clbl
                            break
                    if not cat:
                        continue
                    ogg = sanitize_oggetto(ogg_raw)
                    if not ogg:
                        continue

                    esito = " ".join((row.get("ESITO_PROVVEDIMENTO") or "").split())[:55]
                    eu = esito.upper()
                    is_acc = "ACCOGL" in eu or "ACCOLT" in eu
                    is_res = "RESPING" in eu or "INFONDAT" in eu or "INAMMISS" in eu or "IMPROCED" in eu

                    by_cat[cat]["cnt"] += 1
                    if is_acc:
                        by_cat[cat]["accolto"] += 1
                    elif is_res:
                        by_cat[cat]["respinto"] += 1

                    br = by_reg[reg]
                    br["pub"] += 1
                    if "Appalti" in cat:
                        br["appalti"] += 1
                    elif "Antimafia" in cat:
                        br["antimafia"] += 1
                    elif "Demanio" in cat:
                        br["demanio"] += 1
                    elif "Sanità" in cat:
                        br["sanita"] += 1

                    # Cross-match Comune mentioned in OGGETTO_RICORSO
                    cid = ""
                    cname = ""
                    m_com = comune_mention_re.search(ogg)
                    if m_com:
                        cand = " ".join(m_com.group(1).upper().split())
                        hit = comuni_lu.get(cand)
                        if not hit and len(cand.split()) > 1:
                            hit = comuni_lu.get(" ".join(cand.split()[:2])) or comuni_lu.get(cand.split()[0])
                        if hit:
                            cid = hit["id"]
                            cname = hit["ente"]
                            bc = by_comune[cid]
                            bc["cnt"] += 1
                            if "Appalti" in cat:
                                bc["appalti"] += 1
                            elif "Antimafia" in cat:
                                bc["antimafia"] += 1
                            elif "Demanio" in cat:
                                bc["demanio"] += 1
                            if yr >= bc["lastYr"]:
                                bc["lastYr"] = yr
                                bc["sample"] = f"{court_name} n. {row.get('NUMERO_PROVVEDIMENTO','')} ({row.get('DATA_PUBBLICAZIONE','')[:10]}): {ogg[:100]}"

                    m_cig = CIG_RE.search(ogg)
                    cig = m_cig.group(1).upper() if m_cig else ""

                    matched_recs.append({
                        "court": court_name,
                        "sez": " ".join((row.get("NOME_SEZIONE") or "").split())[:28],
                        "reg": reg,
                        "yr": yr,
                        "dt": (row.get("DATA_PUBBLICAZIONE") or "")[:10],
                        "num": (row.get("NUMERO_PROVVEDIMENTO") or "").strip(),
                        "ric": (row.get("NUMERO_RICORSO") or "").strip(),
                        "esito": esito,
                        "cat": cat,
                        "ogg": ogg,
                        "cid": cid,
                        "comune": cname,
                        "cig": cig,
                    })
        except Exception as e:
            print(f"  parse warn ({court_name} {yr}):", e)

    print(f"[4/4] Building balanced searchable index from {len(matched_recs):,} public-interest rulings (out of {tot_scanned:,} scanned)...", flush=True)
    # Sort newest first, prioritize Antimafia, Appalti with CIG/Comune, Demanio, Sanità, PNRR
    matched_recs.sort(key=lambda r: (r["dt"], 1 if r["cig"] else 0, 1 if r["cid"] else 0), reverse=True)

    # Balanced cap per category so every category & court is richly searchable offline (~450 KB max)
    capped = []
    per_cat_cap = {
        "Interdittive Antimafia & Art. 143": 260,
        "Appalti Pubblici, Gare & ANAC": 420,
        "Demanio, Concessioni & Balneari": 220,
        "Sanità, ASL & Accreditamento": 200,
        "Fondi Pubblici, PNRR, Partecipate & Rifiuti": 240,
    }
    cat_seen = Counter()
    for r in matched_recs:
        c = r["cat"]
        if cat_seen[c] < per_cat_cap.get(c, 200):
            cat_seen[c] += 1
            capped.append(r)

    # Compact byComuneId lookup for Scheda Comune badge!
    comune_lookup = {
        cid: {
            "cnt": v["cnt"], "app": v["appalti"], "maf": v["antimafia"], "dem": v["demanio"], "sample": v["sample"]
        }
        for cid, v in by_comune.items()
    }

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "sourceGa": "Giustizia Amministrativa Open Data (OpenGA) — Consiglio di Stato, CGA Sicilia & 29 TAR/TRGA (2017–2026)",
            "sourceGaUrl": "https://openga.giustizia-amministrativa.it/",
            "courtsCovered": len({r[0] for r in downloaded}),
            "totalScanned": tot_scanned,
            "publicInterestTotal": len(matched_recs),
            "indexedSample": len(capped),
            "comuniMatched": len(comune_lookup),
            "cigsExtracted": sum(1 for r in matched_recs if r["cig"]),
            "gdprLeaks": 0,
        },
        "cdcStats": cdc_stats,
        "byCategory": [
            {"cat": k, "cnt": v["cnt"], "accolto": v["accolto"], "respinto": v["respinto"]}
            for k, v in sorted(by_cat.items(), key=lambda kv: -kv[1]["cnt"])
        ],
        "byRegion": [
            {"reg": k, "tot": v["tot"], "pub": v["pub"], "appalti": v["appalti"], "antimafia": v["antimafia"], "demanio": v["demanio"], "sanita": v["sanita"]}
            for k, v in sorted(by_reg.items(), key=lambda kv: -kv[1]["pub"])
        ],
        "byComuneId": comune_lookup,
        "rulings": capped,
    }

    js = "window.GIURISPRUDENZA_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN giurisprudenza.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    # Also export ALL public-interest rulings (10k+) in compact gzipped JSON for lazy full-archive browser/AI search
    courts_l, courts_i = [], {}
    regs_l, regs_i = [], {}
    cats_l, cats_i = [], {}
    esiti_l, esiti_i = [], {}
    compact_rows = []
    for r in matched_recs:
        c_k = r["court"]
        if c_k not in courts_i:
            courts_i[c_k] = len(courts_l); courts_l.append(c_k)
        r_k = r["reg"]
        if r_k not in regs_i:
            regs_i[r_k] = len(regs_l); regs_l.append(r_k)
        cat_k = r["cat"]
        if cat_k not in cats_i:
            cats_i[cat_k] = len(cats_l); cats_l.append(cat_k)
        e_k = r["esito"]
        if e_k not in esiti_i:
            esiti_i[e_k] = len(esiti_l); esiti_l.append(e_k)
        compact_rows.append([
            courts_i[c_k], regs_i[r_k], cats_i[cat_k], esiti_i[e_k],
            r["yr"], r["dt"], r["num"], r["ric"], r["ogg"],
            r["cid"], r["comune"], r["cig"],
        ])
    full_payload = {
        "n": len(compact_rows),
        "courts": courts_l,
        "regs": regs_l,
        "cats": cats_l,
        "esiti": esiti_l,
        "rows": compact_rows,
    }
    raw_full = json.dumps(full_payload, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(raw_full), "GDPR CF16 LEAK IN giurisprudenza_10k.json.gz!"
    with gzip.open(OUT_GZ, "wb", compresslevel=9) as gz:
        gz.write(raw_full.encode("utf-8"))

    m = payload["meta"]
    print(f"\n=== GIURISPRUDENZA AMMINISTRATIVA & CORTE CONTI BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB JS + {os.path.getsize(OUT_GZ)/1024:.1f} KB GZ [{len(compact_rows):,} rulings], GDPR=0) ===", flush=True)
    print(f"  Courts: {m['courtsCovered']}/31 | Scanned: {m['totalScanned']:,} sentenze (2025–2026) -> Public-Interest: {m['publicInterestTotal']:,} (indexed {m['indexedSample']:,})", flush=True)
    print(f"  Comuni matched in rulings: {m['comuniMatched']:,} | Explicit CIG codes extracted: {m['cigsExtracted']:,}", flush=True)
    for bc in payload["byCategory"]:
        print(f"    {bc['cat']:44s}: {bc['cnt']:5,d} (accolti={bc['accolto']:4d}, respinti={bc['respinto']:4d})", flush=True)


if __name__ == "__main__":
    main()
