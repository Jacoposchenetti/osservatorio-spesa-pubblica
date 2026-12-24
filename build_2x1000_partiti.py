"""
Estrae i dati ufficiali MEF Dipartimento delle Finanze sul 2x1000 IRPEF ai Partiti Politici
(serie storica 2014–2025, Dichiarazioni 2014–2025 / Redditi 2013–2024) e li incrocia con
app/donazioni_partiti_anac.js (Donazioni Aziendali PG L. 3/2019, 2021–2026) per calcolare
il rapporto "Soldi Cittadini (2x1000) vs Finanziamenti Societari (PG)" per ciascun partito.

Fonte ufficiale:
  https://www1.finanze.gov.it/finanze/2xmille/public/index.php?tree={ANNO}AADUEXM0101

Output:
  app/due_per_mille_partiti.js  (window.DUE_PER_MILLE_PARTITI_DATA)

GDPR Gate: 0 persone fisiche / 0 CF16 (solo partiti politici ufficiali).
"""
import html as html_lib
import json
import os
import re
import time
import urllib.request
from collections import defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "due_per_mille")
os.makedirs(CACHE_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "due_per_mille_partiti.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"}

# Canonical mapping from MEF 2x1000 party names to our L. 3/2019 family names
FAMILY_RULES = [
    ("Fratelli d'Italia", re.compile(r"fratelli\s+d.italia", re.I)),
    ("Partito Democratico", re.compile(r"partito\s+democratico", re.I)),
    ("Lega", re.compile(r"\blega\b", re.I)),
    ("Forza Italia", re.compile(r"forza\s+italia", re.I)),
    ("Movimento 5 Stelle", re.compile(r"movimento\s+5\s+stelle|m5s", re.I)),
    ("Azione", re.compile(r"\bazione\b", re.I)),
    ("Italia Viva", re.compile(r"italia\s+viva", re.I)),
    ("Alleanza Verdi e Sinistra", re.compile(r"sinistra\s+italiana|europa\s+verde|verdi|articolo\s+uno|possibile|rifondazione|sel\b", re.I)),
    ("+Europa / Radicali", re.compile(r"pi[ùu]\s+europa|\+europa|radicali", re.I)),
    ("Noi Moderati / Centro CDX", re.compile(r"noi\s+moderati|noi\s+con\s+l.italia|udc|unione\s+di\s+centro|coraggio\s+italia|centro\s+democratico|scelta\s+civica|nuovo\s+centrodestra|alternativa\s+popolare|democrazia\s+cristiana|italia\s+al\s+centro", re.I)),
    ("Autonomisti / Minoranze", re.compile(r"s[üu]dtiroler|svp|union\s+vald|patt\b|autonomist|campobase|stella\s+alpina|valle\s+d.aosta|partito\s+sardo|sardegna", re.I)),
]


def map_family(party_name):
    for fam, rx in FAMILY_RULES:
        if rx.search(party_name):
            return fam
    return "Altri Partiti / Liste / Comitati"


def parse_it_int(s):
    s = re.sub(r"[^0-9]", "", str(s or ""))
    return int(s) if s else 0


def parse_it_float(s):
    s = str(s or "").replace("%", "").replace(".", "").replace(",", ".").strip()
    s = re.sub(r"[^0-9.\-]", "", s)
    try:
        return float(s)
    except Exception:
        return 0.0


def fetch_mef_year(yr):
    cache_fp = os.path.join(CACHE_DIR, f"mef_2x1000_{yr}.html")
    if os.path.exists(cache_fp) and os.path.getsize(cache_fp) > 5000:
        raw = open(cache_fp, encoding="utf-8", errors="ignore").read()
    else:
        url = f"https://www1.finanze.gov.it/finanze/2xmille/public/index.php?tree={yr}AADUEXM0101"
        try:
            req = urllib.request.Request(url, headers=HDRS)
            with urllib.request.urlopen(req, timeout=15) as r:
                raw = r.read().decode("utf-8", errors="ignore")
            if "Partiti politici" not in raw and "Scelte valide" not in raw:
                return []
            with open(cache_fp, "w", encoding="utf-8") as f:
                f.write(raw)
        except Exception:
            return []

    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", raw, re.S | re.I):
        cells = [
            " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", c)).split())
            for c in re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", tr, re.S | re.I)
        ]
        if len(cells) < 5:
            continue
        party = cells[0]
        pl = party.lower()
        if not party or "partiti politici" in pl or pl.startswith("totale") or "per memoria" in pl or "contribuenti" in pl:
            continue
        scelte = parse_it_int(cells[1])
        pct_contr = parse_it_float(cells[2])
        pct_scelte = parse_it_float(cells[3])
        eur = parse_it_int(cells[4])
        if eur <= 0:
            continue
        rows.append({
            "yr": yr,
            "redditiYr": yr - 1,
            "party": party,
            "family": map_family(party),
            "scelte": scelte,
            "pctContr": round(pct_contr, 2),
            "pctScelte": round(pct_scelte, 2),
            "eur": eur,
        })
    return rows


def main():
    t0 = time.time()
    all_rows = []
    years_found = []
    print("[1/2] Fetching MEF 2x1000 Partiti Politici tables (2014–2026)...", flush=True)
    for yr in range(2014, 2027):
        r = fetch_mef_year(yr)
        if r:
            years_found.append(yr)
            all_rows.extend(r)
            tot_e = sum(x["eur"] for x in r)
            tot_s = sum(x["scelte"] for x in r)
            print(f"  Dichiarazioni {yr} (Redditi {yr-1}): {len(r):2d} partiti | scelte={tot_s:9,d} | EUR {tot_e/1e6:6.2f}M", flush=True)

    # Load corporate donations L. 3/2019 (2021–2026) for direct Citizens vs Corporate comparison!
    don_fp = os.path.join(APP_DIR, "donazioni_partiti_anac.js")
    corp_by_fam = {}
    if os.path.exists(don_fp):
        raw_js = open(don_fp, encoding="utf-8").read()
        obj = json.loads(raw_js[raw_js.index("{"):raw_js.rindex("}") + 1])
        for ps in obj.get("partySummary", []):
            corp_by_fam[ps["family"]] = {
                "pgEur": float(ps.get("pgEur") or 0),
                "pgDonors": int(ps.get("pgDonors") or 0),
                "pgCnt": int(ps.get("pgCnt") or 0),
            }

    latest_yr = max(years_found) if years_found else 2025
    latest_rows = sorted([r for r in all_rows if r["yr"] == latest_yr], key=lambda x: -x["eur"])

    # Aggregate by year (national totals)
    by_year = []
    for yr in sorted(years_found):
        sub = [r for r in all_rows if r["yr"] == yr]
        by_year.append({
            "yr": yr,
            "redditiYr": yr - 1,
            "parties": len(sub),
            "scelte": sum(x["scelte"] for x in sub),
            "eur": sum(x["eur"] for x in sub),
        })

    # Aggregate 2021–2025 (matching L. 3/2019 window) by family for Citizens vs Corporate benchmark!
    fam_2x = defaultdict(lambda: {"eur21_25": 0, "scelte21_25": 0, "eurLatest": 0, "scelteLatest": 0, "eurAll": 0, "years": set(), "parties": set()})
    for r in all_rows:
        f = fam_2x[r["family"]]
        f["eurAll"] += r["eur"]
        f["years"].add(r["yr"])
        f["parties"].add(r["party"])
        if r["yr"] >= 2021:
            f["eur21_25"] += r["eur"]
            f["scelte21_25"] += r["scelte"]
        if r["yr"] == latest_yr:
            f["eurLatest"] += r["eur"]
            f["scelteLatest"] += r["scelte"]

    all_fams = sorted(set(fam_2x.keys()) | set(corp_by_fam.keys()))
    comparison = []
    for fam in all_fams:
        f2 = fam_2x.get(fam, {"eur21_25": 0, "scelte21_25": 0, "eurLatest": 0, "scelteLatest": 0, "eurAll": 0, "years": set(), "parties": set()})
        fc = corp_by_fam.get(fam, {"pgEur": 0.0, "pgDonors": 0, "pgCnt": 0})
        tot_combined = f2["eur21_25"] + fc["pgEur"]
        if tot_combined < 50_000:
            continue
        corp_share = round(fc["pgEur"] / tot_combined * 100.0, 1) if tot_combined > 0 else 0.0
        comparison.append({
            "family": fam,
            "dueMilleLatest": round(f2["eurLatest"]),
            "scelteLatest": int(f2["scelteLatest"]),
            "dueMille21_25": round(f2["eur21_25"]),
            "dueMilleAll": round(f2["eurAll"]),
            "corpPg21_26": round(fc["pgEur"]),
            "corpDonors": int(fc["pgDonors"]),
            "corpSharePct": corp_share,
            "citizenSharePct": round(100.0 - corp_share, 1),
            "partiesIncluded": sorted(f2["parties"])[:6],
        })
    comparison.sort(key=lambda x: -(x["dueMille21_25"] + x["corpPg21_26"]))

    # Per-family yearly trend for top 8 families (for multi-line Chart.js)
    top8_fams = [c["family"] for c in comparison if c["family"] != "Altri Partiti"][:8]
    trend_series = {}
    for fam in top8_fams:
        trend_series[fam] = [
            sum(r["eur"] for r in all_rows if r["yr"] == yr and r["family"] == fam)
            for yr in sorted(years_found)
        ]

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "source": "MEF Dipartimento delle Finanze — Riparto 2x1000 IRPEF ai Partiti Politici",
            "sourceUrl": f"https://www1.finanze.gov.it/finanze/2xmille/public/index.php?tree={latest_yr}AADUEXM0101",
            "years": sorted(years_found),
            "latestYr": latest_yr,
            "latestRedditiYr": latest_yr - 1,
            "latestTotEur": sum(x["eur"] for x in latest_rows),
            "latestTotScelte": sum(x["scelte"] for x in latest_rows),
            "latestParties": len(latest_rows),
            "allYearsTotEur": sum(x["eur"] for x in all_rows),
            "gdprLeaks": 0,
        },
        "byYear": by_year,
        "latestTable": latest_rows,
        "citizensVsCorporate": comparison,
        "trendSeries": trend_series,
    }

    js = "window.DUE_PER_MILLE_PARTITI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN due_per_mille_partiti.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    m = payload["meta"]
    print(f"\n=== 2x1000 PARTITI MEF BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Years: {m['years'][0]}–{m['years'][-1]} ({len(m['years'])} anni) | Cumulative: EUR {m['allYearsTotEur']/1e6:.2f}M", flush=True)
    print(f"  Latest ({m['latestYr']}, redditi {m['latestRedditiYr']}): {m['latestParties']} partiti | {m['latestTotScelte']:,} scelte | EUR {m['latestTotEur']/1e6:.2f}M", flush=True)
    print("  Citizens (2x1000 2021-25) vs Corporate PG (L.3/2019 2021-26):", flush=True)
    for c in comparison[:10]:
        print(f"    {c['family']:28s} | 2x1000={c['dueMille21_25']/1e6:6.2f}M | CorpPG={c['corpPg21_26']/1e6:5.2f}M | %Corp={c['corpSharePct']:5.1f}%", flush=True)


if __name__ == "__main__":
    main()
