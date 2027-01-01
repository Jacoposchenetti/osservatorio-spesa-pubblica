"""
Scarica e analizza gli ultimi 24 mesi ufficiali del Registro Nazionale degli Aiuti di Stato
(MiMIT / Incentivitalia — OpenData_Misura_2025_01..2026_12.xml):
  - Misure regionali, ministeriali e comunali di aiuto alle imprese/cooperative/fondazioni
  - Focus specifico sugli "Aiuti ad hoc" (COD_TIPO_MISURA=2: aiuti individuali assegnati
    fuori regime/bando generale a singoli beneficiari o progetti mirati)

Output:
  app/rna_misure_adhoc.js  (window.RNA_MISURE_DATA)
GDPR Gate: 0 CF16 / 0 persone fisiche (solo autorità pubbliche e beneficiari PG).
"""
import concurrent.futures
import json
import os
import re
import time
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
RNA_DIR = os.path.join(BASE, "data", "rna_misure")
OUT_JS = os.path.join(APP_DIR, "rna_misure_adhoc.js")
os.makedirs(RNA_DIR, exist_ok=True)

HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (civic open-data)"}
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
ORG_RE = re.compile(
    r"\b(S\.?R\.?L\.?S?\.?|S\.?P\.?A\.?|S\.?A\.?S\.?|S\.?N\.?C\.?|S\.?C\.?A\.?R\.?L\.?|SOC\.?\s+COOP|SOCIETA|SOCIETÀ|"
    r"COOPERATIVA|CONSORZIO|FONDAZIONE|ASSOCIAZIONE|COMITATO|ISTITUTO|ENTE|COMUNE|REGIONE|UNIVERSITA|OSPEDALE|"
    r"CONSORZIO|IMPRESA|AZIENDA|GRUPPO|HOLDING|BANCA|ONLUS|ETS|APS|ODV|ASD|PRO\s*LOCO|PARROCCHIA|DIOCESI|TEATRO|MUSEO)\b",
    re.I,
)


def fetch_month(ym):
    dst = os.path.join(RNA_DIR, f"OpenData_Misura_{ym}.xml")
    if os.path.exists(dst) and os.path.getsize(dst) > 500:
        return dst
    u = f"http://www.incentivitalia.gov.it/open-data/misura/OpenData_Misura_{ym}.xml"
    try:
        data = urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=20).read()
        if b"<MISURA>" in data:
            open(dst, "wb").write(data)
            return dst
    except Exception:
        pass
    return None


def main():
    import gzip
    t0 = time.time()
    yms = [f"{yr}_{m:02d}" for yr in range(2017, 2027) for m in range(1, 13) if (yr, m) >= (2017, 8)]
    print(f"[1/2] Downloading {len(yms)} monthly MiMIT RNA OpenData_Misura XML files (2017–2026 · 10 years)...", flush=True)
    files = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        for res in ex.map(fetch_month, yms):
            if res:
                files.append(res)
    print(f"  Available monthly XML files: {len(files)} / {len(yms)}", flush=True)

    print("[2/2] Parsing RNA State Aid Measures & Ad-Hoc Individual Aids (GDPR 0-PF/0-CF16)...", flush=True)
    seen_car = set()
    all_measures = []
    by_tipo = Counter()
    by_auth = Counter()
    ad_hoc_named = []
    regimes_top = []

    for fp in sorted(files):
        try:
            tree = ET.parse(fp)
            root = tree.getroot()
        except Exception:
            continue
        for m in root.iter():
            if not m.tag.endswith("MISURA"):
                continue
            def g(tag):
                for ch in m:
                    if ch.tag.endswith(tag):
                        return " ".join((ch.text or "").split())
                return ""
            car = g("CAR")
            if not car or car in seen_car:
                continue
            seen_car.add(car)
            auth = g("DES_AUTORITA")[:90]
            uff = g("DENOMINAZIONE_UFF_GESTORE")[:70]
            tit = g("TITOLO_MISURA")[:170]
            tipo = g("DES_TIPO_MISURA") or "Altro"
            ben = g("DENOMINAZIONE_BENEFICIARIO")[:110]
            dt = g("DATA_CONCESSIONE")[:10] or g("DATA_INIZIO_MISURA")[:10]
            lk = g("LINK_AIUTO")
            if not lk.startswith("http"):
                lk = f"https://www.rna.gov.it/rna/rna-trasparenza/misure"

            # Strip/reject any CF16
            if CF16_RE.search(tit + " " + ben + " " + auth):
                continue

            by_tipo[tipo] += 1
            if auth:
                by_auth[auth] += 1

            is_adhoc = "ad hoc" in tipo.lower()
            is_multi_msg = "più beneficiari" in ben.lower() or not ben
            rec = {
                "car": car,
                "dt": dt,
                "auth": auth,
                "uff": uff,
                "tit": tit,
                "tipo": tipo,
                "ben": "" if is_multi_msg else (ben if ORG_RE.search(ben) else "Beneficiario singolo (omesso GDPR)"),
                "hasNamedPg": bool(not is_multi_msg and ORG_RE.search(ben)),
                "url": lk,
            }
            all_measures.append(rec)
            if is_adhoc:
                ad_hoc_named.append(rec)
            elif "regione" in auth.lower() or "ministero" in auth.lower() or "provincia autonoma" in auth.lower():
                regimes_top.append(rec)

    ad_hoc_named.sort(key=lambda r: r["dt"], reverse=True)
    regimes_top.sort(key=lambda r: r["dt"], reverse=True)

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "monthsLoaded": len(files),
            "period": "2017–2026 (10 anni completi)",
            "totalMeasures": len(all_measures),
            "adHocTotal": sum(v for k, v in by_tipo.items() if "ad hoc" in k.lower()),
            "adHocNamedPg": len(ad_hoc_named),
            "uniqueAuthorities": len(by_auth),
            "sourceUrl": "https://www.rna.gov.it/open-data",
            "gdprLeaks": 0,
        },
        "byTipo": [[k, v] for k, v in by_tipo.most_common(10)],
        "topAuthorities": [[k, v] for k, v in by_auth.most_common(35)],
        "adHocNamed": ad_hoc_named[:350],
        "regionalRegimes": regimes_top[:250],
    }

    js = "window.RNA_MISURE_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN rna_misure_adhoc.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    # Full 10-year gzipped searchable archive of ALL RNA measures & ad-hoc aids
    all_measures.sort(key=lambda r: (0 if "ad hoc" in r["tipo"].lower() else 1, r["dt"]), reverse=False)
    all_measures.sort(key=lambda r: r["dt"], reverse=True)
    gz_rows = [[r["car"], r["dt"], r["auth"], r["uff"], r["tit"], r["tipo"], r["ben"], r["url"]] for r in all_measures]
    gz_raw = json.dumps({"n": len(gz_rows), "adHoc": payload["meta"]["adHocTotal"], "rows": gz_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR CF16 LEAK IN rna_misure_all.json.gz!"
    out_gz = os.path.join(APP_DIR, "rna_misure_all.json.gz")
    with gzip.open(out_gz, "wt", encoding="utf-8", compresslevel=9) as gz:
        gz.write(gz_raw)

    m = payload["meta"]
    print(f"\n=== RNA MISURE & AIUTI AD HOC (2017–2026) BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB JS + {os.path.getsize(out_gz)/1024:.1f} KB GZ, GDPR=0) ===", flush=True)
    print(f"  Total Measures (2017–2026): {m['totalMeasures']:,} across {m['uniqueAuthorities']:,} authorities | Ad-Hoc Total: {m['adHocTotal']:,} | Named PG Ad-Hoc: {m['adHocNamedPg']:,}", flush=True)
    print("  Top 8 Authorities:", payload["topAuthorities"][:8], flush=True)
    print("  Sample Named PG Ad-Hoc:", [(x["dt"], x["auth"][:25], x["ben"][:35]) for x in ad_hoc_named[:6]], flush=True)


if __name__ == "__main__":
    main()
