"""
Interroga in tempo reale l'API ufficiale europea TED v3 (Tenders Electronic Daily,
https://api.ted.europa.eu/v3/notices/search) per estrarre i bandi di gara italiani
sopra soglia UE APERTI OGGI (scadenza >= oggi) e i bandi pubblicati negli ultimi 45 giorni.

Incrocia le stazioni appaltanti con i 7.896 Comuni italiani (app/data.js) e classifica
per settore CPV (Sanità/Farmaci, Lavori/Strade, ICT/Digitale, Rifiuti/Ambiente, Energia,
Trasporti, Servizi/Consulenze).

Output:
  app/ted_bandi_aperti.js  (window.TED_BANDI_APERTI_DATA)

GDPR Gate: 0 persone fisiche / 0 CF16 (solo stazioni appaltanti PA e bandi pubblici UE).
"""
import datetime
import json
import os
import re
import time
import urllib.request
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
OUT_JS = os.path.join(APP_DIR, "ted_bandi_aperti.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDRS = {
    "User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)",
    "Content-Type": "application/json",
}

CPV_SECTORS = [
    ("Sanità, Farmaci & Dispositivi", ("33", "85")),
    ("Lavori Pubblici, Edilizia & Strade", ("45",)),
    ("ICT, Software & Telecomunicazioni", ("30", "32", "48", "72")),
    ("Rifiuti, Ambiente & Pulizie", ("90",)),
    ("Energia, Gas & Acqua", ("09", "65")),
    ("Trasporti & Mobilità", ("34", "60")),
    ("Ingegneria, Architettura & Consulenze", ("71", "79")),
    ("Ristorazione, Mense & Servizi", ("55", "70", "80", "92", "98")),
]


def cpv_to_sector(cpvs):
    for c in (cpvs or []):
        cs = str(c).strip()
        for lbl, prefs in CPV_SECTORS:
            if any(cs.startswith(p) for p in prefs):
                return lbl
    return "Altri Settori UE"


def pick_ita(val):
    if val is None:
        return ""
    if isinstance(val, str):
        return " ".join(val.split())
    if isinstance(val, list):
        return " ".join(str(val[0]).split()) if val else ""
    if isinstance(val, dict):
        for k in ("ita", "ITA", "eng", "ENG"):
            if k in val and val[k]:
                v = val[k]
                return " ".join((v[0] if isinstance(v, list) else str(v)).split())
        for v in val.values():
            if v:
                return " ".join((v[0] if isinstance(v, list) else str(v)).split())
    return ""


def pick_num(val):
    if val is None:
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, list) and val:
        return pick_num(val[0])
    try:
        return float(str(val).replace(",", "."))
    except Exception:
        return 0.0


def pick_date(val):
    if not val:
        return ""
    if isinstance(val, list):
        # For deadlines, take the latest future deadline among lots
        ds = sorted([str(x)[:10] for x in val if re.match(r"^\d{4}-\d{2}-\d{2}", str(x))])
        return ds[-1] if ds else ""
    s = str(val)
    return s[:10] if re.match(r"^\d{4}-\d{2}-\d{2}", s) else ""


def load_comuni_lu():
    fp = os.path.join(APP_DIR, "data.js")
    if not os.path.exists(fp):
        return {}
    raw = open(fp, encoding="utf-8").read()
    arr = json.loads(raw[raw.index("["):raw.rindex("]") + 1])
    return {" ".join((m.get("ente") or "").upper().split()): m["id"] for m in arr if m.get("ente")}


def fetch_ted_page(query, page, limit=100):
    body = {
        "query": query,
        "fields": [
            "publication-number",
            "publication-date",
            "notice-title",
            "buyer-name",
            "buyer-city",
            "deadline-receipt-tender-date-lot",
            "total-value",
            "estimated-value-glo",
            "estimated-value-lot",
            "classification-cpv",
            "contract-nature",
            "procedure-type",
        ],
        "limit": limit,
        "page": page,
    }
    req = urllib.request.Request(
        "https://api.ted.europa.eu/v3/notices/search",
        data=json.dumps(body).encode("utf-8"),
        headers=HDRS,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=22) as r:
        return json.loads(r.read().decode("utf-8", errors="ignore"))


def main():
    t0 = time.time()
    today = datetime.date.today()
    today_ymd = today.strftime("%Y%m%d")
    today_iso = today.strftime("%Y-%m-%d")
    since_ymd = (today - datetime.timedelta(days=60)).strftime("%Y%m%d")

    query = f"buyer-country = ITA AND notice-type = (cn-standard OR cn-social OR cn-desg) AND deadline-receipt-tender-date-lot >= {today_ymd}"
    print(f"[1/2] Querying TED EU v3 API for OPEN Italian tenders (deadline >= {today_iso})...", flush=True)

    notices = []
    tot_open = 0
    for pg in range(1, 21):  # Up to 2,000 open tenders (100% of active IT EU notices)
        try:
            d = fetch_ted_page(query, pg, limit=100)
            if pg == 1:
                tot_open = int(d.get("totalNoticeCount") or 0)
            batch = d.get("notices") or []
            if not batch:
                break
            notices.extend(batch)
            if len(notices) >= tot_open:
                break
        except Exception as e:
            print(f"  TED page {pg} warn:", e)
            break

    # Fallback if zero open (e.g. edge clock date): query recent 60 days
    if not notices:
        print(f"  Fallback to recent tenders published >= {since_ymd}...", flush=True)
        q2 = f"buyer-country = ITA AND notice-type = cn-standard AND publication-date >= {since_ymd}"
        d = fetch_ted_page(q2, 1, limit=100)
        tot_open = int(d.get("totalNoticeCount") or 0)
        notices = d.get("notices") or []

    print(f"[2/2] Normalizing {len(notices)} TED notices (total active in EU TED: {tot_open:,})...", flush=True)
    comuni_lu = load_comuni_lu()
    seen = set()
    rows = []
    by_sec = defaultdict(lambda: {"cnt": 0, "eur": 0.0})

    for n in notices:
        pnum = str(n.get("publication-number") or "").strip()
        if not pnum or pnum in seen:
            continue
        seen.add(pnum)
        buyer = pick_ita(n.get("buyer-name"))[:110]
        city = pick_ita(n.get("buyer-city"))[:50]
        title = pick_ita(n.get("notice-title"))[:170]
        if CF16_RE.search(buyer) or CF16_RE.search(title):
            continue
        pub_dt = pick_date(n.get("publication-date"))
        dead_dt = pick_date(n.get("deadline-receipt-tender-date-lot"))
        val = max(pick_num(n.get("estimated-value-glo")), pick_num(n.get("total-value")), pick_num(n.get("estimated-value-lot")))
        if val > 5e10:
            val = 0.0
        cpvs = n.get("classification-cpv") or []
        sec = cpv_to_sector(cpvs)
        nat = pick_ita(n.get("contract-nature"))[:20]
        proc = pick_ita(n.get("procedure-type"))[:25]

        # Match Comune by buyer name ("Comune di ...") or city
        cid = ""
        m_c = re.search(r"\bCOMUNE\s+DI\s+([A-ZÀ-Ù][A-ZÀ-Ù'\-\s]{2,30})", buyer, re.I)
        if m_c:
            cid = comuni_lu.get(" ".join(m_c.group(1).upper().split()), "")
        if not cid and city:
            cid = comuni_lu.get(" ".join(city.upper().split()), "")

        by_sec[sec]["cnt"] += 1
        by_sec[sec]["eur"] += val

        rows.append({
            "id": pnum,
            "pubDt": pub_dt,
            "deadDt": dead_dt,
            "buyer": buyer or "Stazione Appaltante Italiana",
            "city": city,
            "cid": cid,
            "title": title or f"Bando UE {pnum}",
            "eur": round(val, 0),
            "sec": sec,
            "cpv": str(cpvs[0]) if cpvs else "",
            "nat": nat,
            "proc": proc,
            "url": f"https://ted.europa.eu/it/notice/-/detail/{pnum}",
        })

    # Sort by estimated value desc, then soonest deadline
    rows.sort(key=lambda x: (-x["eur"], x["deadDt"] or "9999-99-99"))
    tot_val = sum(r["eur"] for r in rows)

    payload = {
        "meta": {
            "generatedAt": today_iso,
            "source": "TED — Tenders Electronic Daily (Commissione Europea API v3, bandi Italia sopra soglia UE)",
            "sourceUrl": "https://ted.europa.eu/it/search/result?buyer-country=ITA",
            "totalOpenEu": tot_open,
            "indexedCount": len(rows),
            "indexedTotEur": round(tot_val, 0),
            "withValueCnt": sum(1 for r in rows if r["eur"] > 0),
            "comuniMatched": sum(1 for r in rows if r["cid"]),
            "gdprLeaks": 0,
        },
        "bySector": [
            {"sec": k, "cnt": v["cnt"], "eur": round(v["eur"], 0)}
            for k, v in sorted(by_sec.items(), key=lambda kv: (-kv[1]["cnt"], -kv[1]["eur"]))
        ],
        "tenders": rows[:450],
    }

    js = "window.TED_BANDI_APERTI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN ted_bandi_aperti.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    # Export ALL open EU tenders (up to ~1,770+) in compact gzipped JSON
    import gzip as _gzip
    _t_raw = json.dumps({"n": len(rows), "generatedAt": today_iso, "rows": rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(_t_raw), "GDPR CF16 LEAK IN ted_all.json.gz!"
    _t_gz = os.path.join(APP_DIR, "ted_all.json.gz")
    with _gzip.open(_t_gz, "wb", compresslevel=9) as _gz:
        _gz.write(_t_raw.encode("utf-8"))
    print(f"  Full TED open archive: {_t_gz} ({len(rows):,} tenders, {os.path.getsize(_t_gz)/1024:.1f} KB, GDPR=0)", flush=True)

    m = payload["meta"]
    print(f"\n=== TED EU OPEN TENDERS BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Active IT tenders in TED: {m['totalOpenEu']:,} | Indexed: {m['indexedCount']:,} (EUR {m['indexedTotEur']/1e9:.2f}B across {m['withValueCnt']} valued tenders)", flush=True)
    for s in payload["bySector"][:6]:
        print(f"    {s['sec']:38s}: {s['cnt']:4d} bandi | EUR {s['eur']/1e6:8.1f}M", flush=True)


if __name__ == "__main__":
    main()
