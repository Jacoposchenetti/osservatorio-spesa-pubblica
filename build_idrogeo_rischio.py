#!/usr/bin/env python3
"""
build_idrogeo_rischio.py — ISPRA IdroGEO: Rischio Frane & Alluvioni su TUTTI i 7.896 Comuni Italiani
- Fonte ufficiale: ISPRA — Piattaforma Nazionale IdroGEO (https://idrogeo.isprambiente.it/api/pir/comuni/{pro_com})
- Estrae per ogni Comune italiano (ISTAT pro_com):
  * Superficie comunale (kmq)
  * Rischio Frane elevato/molto elevato (P3+P4): % superficie, popolazione esposta, edifici esposti, imprese esposte
  * Rischio Alluvioni medio (P2) & elevato (P3): % superficie, popolazione esposta, edifici esposti, imprese esposte
  * Indice composito di esposizione idrogeologica (popolazione esposta frane P3+P4 + alluvioni P2)
  -> Incrociabile nella Scheda Comune con Spesa SIOPE Infrastrutture/Ambiente e Somme Urgenze ANAC RF4!

Output:
  app/idrogeo_rischio.js       (window.IDROGEO_SUMMARY — top comuni & stats regionali)
  app/idrogeo_comuni.json.gz   (lookup compatto per tutti i 7.896 Comuni per codice ISTAT)
GDPR Gate: 0 CF16 / 0 persone fisiche (solo indicatori territoriali ISPRA).
"""
import concurrent.futures
import datetime
import gzip
import json
import os
import re
import ssl
import time
import urllib.request
from collections import defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_FP = os.path.join(BASE, "data", "idrogeo_comuni_cache.json")
OUT_JS = os.path.join(APP_DIR, "idrogeo_rischio.js")
OUT_GZ = os.path.join(APP_DIR, "idrogeo_comuni.json.gz")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDR = {"User-Agent": "Mozilla/5.0 OsservatorioSpesaPubblica/1.0"}
CTX = ssl._create_unverified_context()


def fetch_one(pro_com_int):
    u = f"https://idrogeo.isprambiente.it/api/pir/comuni/{pro_com_int}"
    for attempt in range(3):
        try:
            d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=HDR), timeout=14, context=CTX).read().decode("utf-8"))
            return pro_com_int, {
                "kmq": round(float(d.get("ar_kmq") or 0), 2),
                "frP34Pct": round(float(d.get("ar_frp3p4p") or 0), 1),
                "frPop": int(round(float(d.get("popfr_p3p4") or 0))),
                "frEd": int(round(float(d.get("ed_fr_p3p4") or 0))),
                "frImp": int(round(float(d.get("im_fr_p3p4") or 0))),
                "allP2Pct": round(float(d.get("aridp2_p") or 0), 1),
                "allP3Pct": round(float(d.get("aridp3_p") or 0), 1),
                "allPopP2": int(round(float(d.get("pop_idr_p2") or 0))),
                "allPopP3": int(round(float(d.get("pop_idr_p3") or 0))),
                "allEdP2": int(round(float(d.get("ed_idr_p2") or 0))),
                "allImpP2": int(round(float(d.get("im_idr_p2") or 0))),
            }
        except Exception:
            if attempt < 2:
                time.sleep(0.4 * (attempt + 1))
    return pro_com_int, None


def main():
    t0 = time.time()
    raw_data = open(os.path.join(APP_DIR, "data.js"), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";")
    comuni = json.loads(raw_data).get("comuni", [])
    com_meta = {}
    targets = []
    for c in comuni:
        cid = str(c.get("id") or "").strip()
        ist = re.sub(r"\D", "", str(c.get("ist") or ""))
        if ist.isdigit():
            pc = int(ist)
            com_meta[pc] = {
                "cid": cid,
                "ist": ist.zfill(6),
                "n": str(c.get("ente") or c.get("n") or "").strip(),
                "p": str(c.get("sigla") or c.get("prov") or c.get("p") or "").strip(),
                "r": str(c.get("reg") or c.get("r") or "").strip(),
                "pop": int(c.get("pop") or 0),
            }
            targets.append(pc)

    cache = {}
    if os.path.exists(CACHE_FP):
        try:
            cache = {int(k): v for k, v in json.load(open(CACHE_FP, encoding="utf-8")).items()}
        except Exception:
            cache = {}

    missing = [pc for pc in targets if pc not in cache]
    print(f"[1/2] ISPRA IdroGEO: {len(targets):,} Comuni total | cached={len(cache):,} | fetching={len(missing):,} (20 threads)...", flush=True)
    if missing:
        done = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=20) as ex:
            for pc, rec in ex.map(fetch_one, missing):
                done += 1
                if rec:
                    cache[pc] = rec
                if done % 1000 == 0 or done == len(missing):
                    print(f"  Progress {done:,}/{len(missing):,} | matched={len(cache):,} ({time.time()-t0:.1f}s)", flush=True)
        os.makedirs(os.path.dirname(CACHE_FP), exist_ok=True)
        json.dump({str(k): v for k, v in cache.items()}, open(CACHE_FP, "w", encoding="utf-8"), separators=(",", ":"))

    by_reg = defaultdict(lambda: {"cnt": 0, "frPop": 0, "allPopP2": 0, "allPopP3": 0, "frEd": 0, "allEdP2": 0})
    ranked = []
    by_cid = {}
    for pc, r in cache.items():
        cm = com_meta.get(pc)
        if not cm:
            continue
        tot_exp = r["frPop"] + r["allPopP2"]
        pop = max(1, cm["pop"])
        exp_pct = min(100.0, round(tot_exp * 100.0 / pop, 1))
        br = by_reg[cm["r"] or "ALTRO"]
        br["cnt"] += 1
        br["frPop"] += r["frPop"]
        br["allPopP2"] += r["allPopP2"]
        br["allPopP3"] += r["allPopP3"]
        br["frEd"] += r["frEd"]
        br["allEdP2"] += r["allEdP2"]
        # Compact lookup array by cid: [frP34Pct, frPop, allP2Pct, allPopP2, allPopP3, frEd, allEdP2, expPct]
        by_cid[cm["cid"]] = [r["frP34Pct"], r["frPop"], r["allP2Pct"], r["allPopP2"], r["allPopP3"], r["frEd"], r["allEdP2"], exp_pct]
        ranked.append({
            "cid": cm["cid"], "n": cm["n"], "p": cm["p"], "r": cm["r"], "pop": cm["pop"],
            "frP34Pct": r["frP34Pct"], "frPop": r["frPop"], "allP2Pct": r["allP2Pct"],
            "allPopP2": r["allPopP2"], "allPopP3": r["allPopP3"], "totExpPop": tot_exp, "expPct": exp_pct,
        })

    ranked.sort(key=lambda x: x["totExpPop"], reverse=True)
    tot_fr_pop = sum(x["frPop"] for x in ranked)
    tot_all_p2 = sum(x["allPopP2"] for x in ranked)
    tot_all_p3 = sum(x["allPopP3"] for x in ranked)

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "ISPRA — Piattaforma Nazionale IdroGEO (Rischio Frane P3+P4 & Alluvioni P2/P3)",
            "sourceUrl": "https://idrogeo.isprambiente.it/",
            "comuniMatched": len(by_cid),
            "totalFranePopP34": tot_fr_pop,
            "totalAlluvPopP2": tot_all_p2,
            "totalAlluvPopP3": tot_all_p3,
            "gdprLeaks": 0,
        },
        "byRegion": [{"reg": k, **v} for k, v in sorted(by_reg.items(), key=lambda kv: -(kv[1]["frPop"] + kv[1]["allPopP2"]))],
        "topExposed": ranked[:150],
    }

    js_str = "window.IDROGEO_SUMMARY = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL idrogeo_rischio.js"
    open(OUT_JS, "w", encoding="utf-8").write(js_str)

    gz_raw = json.dumps({"n": len(by_cid), "byCid": by_cid}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL idrogeo_comuni.json.gz"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== ISPRA IDROGEO BUILT in {time.time()-t0:.1f}s (GDPR=0) ===", flush=True)
    print(f"  Comuni matched: {len(by_cid):,}/7,896 | Pop Frane P3+P4: {tot_fr_pop:,} | Pop Alluvioni P2: {tot_all_p2:,} (P3: {tot_all_p3:,})", flush=True)
    print(f"  app/idrogeo_rischio.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | app/idrogeo_comuni.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB", flush=True)


if __name__ == "__main__":
    main()
