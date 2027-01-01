#!/usr/bin/env python3
"""
build_mur_ustat_atenei.py — MUR USTAT Open Data: Tasse Studentesche & Personale/Precariato Atenei
- Fonte ufficiale: https://dati-ustat.mur.gov.it/ (CKAN Open Data MUR — Licenza CC BY)
- Scarica e aggrega per TUTTI gli Atenei italiani:
  1. Gettito contribuzione studentesca 2024 & 2025 (€ corsi di laurea, dottorato, specializzazione)
  2. Personale Docente di Ruolo & Ricercatori (PO, PA, RTD-A, RTD-B, RTT) — ultimo anno disponibile
  3. Personale Docente a Contratto (precariato didattico) — ultimo anno disponibile
  -> Calcola Indice di Precariato Didattico (% docenti a contratto sul totale docenti) & Gettito per Docente!

Output:
  app/atenei_ustat.js  (window.ATENEI_USTAT_DATA)
GDPR Gate: 0 CF16 / 0 persone fisiche (solo dati aggregati per Ateneo).
"""
import csv
import datetime
import io
import json
import os
import re
import ssl
import time
import urllib.request
from collections import defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
OUT_JS = os.path.join(APP_DIR, "atenei_ustat.js")
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDR = {"User-Agent": "Mozilla/5.0 OsservatorioSpesaPubblica/1.0"}
CTX = ssl._create_unverified_context()

URLS = {
    "gettito25": "https://dati-ustat.mur.gov.it/dataset/efb04926-7ff7-43ed-900c-11738f4f7231/resource/fe530d9d-5774-43bc-84cf-cda1d94dc54b/download/2025_atenei_gettito_contribuzione.csv",
    "gettito24": "https://dati-ustat.mur.gov.it/dataset/b47de019-4086-4b19-bb6b-4d8bc622b195/resource/f3619f14-2e4a-4595-bc69-508b51ce79f8/download/2024_atenei_gettito_contribuzione.csv",
    "ruolo": "https://dati-ustat.mur.gov.it/dataset/263a4704-a5cb-46c3-9062-4f977c9fd3e7/resource/a966dec6-b9a4-481c-92d2-485e799a9c1a/download/personale_docentedi-ruoloricercatorexareasd.csv",
    "contratto": "https://dati-ustat.mur.gov.it/dataset/263a4704-a5cb-46c3-9062-4f977c9fd3e7/resource/34368bc9-6a50-4a41-9e29-17a8c5fc949e/download/personale_docente-a-contratto.csv",
}


def fetch_csv(url):
    raw = urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=40, context=CTX).read()
    try:
        txt = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        txt = raw.decode("latin-1", errors="replace")
    return list(csv.DictReader(io.StringIO(txt), delimiter=";"))


def pnum(s):
    s = str(s or "").strip().replace(".", "").replace(",", ".")
    try:
        return float(s) if s else 0.0
    except Exception:
        return 0.0


def main():
    t0 = time.time()
    print("[1/3] Downloading MUR USTAT official CSVs (Gettito Contribuzione 2024-25 + Docenti Ruolo + Docenti Contratto)...", flush=True)
    g25 = fetch_csv(URLS["gettito25"])
    g24 = fetch_csv(URLS["gettito24"])
    ruolo = fetch_csv(URLS["ruolo"])
    contr = fetch_csv(URLS["contratto"])

    atenei = defaultdict(lambda: {
        "cod": "", "nome": "", "reg": "",
        "gettito24": 0.0, "gettito23": 0.0, "gettitoLaurea": 0.0, "gettitoPhd": 0.0,
        "ruoloYr": 0, "ruoloTot": 0, "po": 0, "pa": 0, "ric": 0,
        "contrYr": "", "contrTot": 0,
    })

    # Parse Gettito 2025 file (covers ANNO_SOLARE 2024) & 2024 file (covers ANNO_SOLARE 2023)
    for row in g25:
        cod = (row.get("COD_Ateneo") or row.get("COD_ATENEO") or "").strip().zfill(5)
        nm = " ".join((row.get("NOME_ATENEO") or "").split())
        if not cod or not nm:
            continue
        a = atenei[cod]
        a["cod"] = cod
        a["nome"] = nm
        val = pnum(row.get("CONTO_ECONOMICO"))
        a["gettito24"] += val
        cg = (row.get("CODICE_GETTITO") or "").strip()
        if cg == "01":
            a["gettitoLaurea"] += val
        elif cg == "02":
            a["gettitoPhd"] += val

    for row in g24:
        cod = (row.get("COD_Ateneo") or row.get("COD_ATENEO") or "").strip().zfill(5)
        nm = " ".join((row.get("NOME_ATENEO") or "").split())
        if not cod or not nm:
            continue
        a = atenei[cod]
        a["cod"] = cod
        if not a["nome"]:
            a["nome"] = nm
        a["gettito23"] += pnum(row.get("CONTO_ECONOMICO"))

    # Find latest year in ruolo & contratto
    max_ruolo_yr = max((int(r.get("ANNO") or 0) for r in ruolo if str(r.get("ANNO") or "").isdigit()), default=2024)
    for row in ruolo:
        yr = int(row.get("ANNO") or 0) if str(row.get("ANNO") or "").isdigit() else 0
        if yr != max_ruolo_yr:
            continue
        cod = (row.get("COD_ATENEO") or "").strip().zfill(5)
        nm = " ".join((row.get("NOME_ATENEO") or "").split())
        if not cod or not nm:
            continue
        a = atenei[cod]
        a["cod"] = cod
        if not a["nome"]:
            a["nome"] = nm
        a["reg"] = (row.get("Reg_ATENEO") or "").strip().upper()
        a["ruoloYr"] = yr
        n = int(pnum(row.get("N_PERS_DR")))
        a["ruoloTot"] += n
        q = (row.get("COD_QUALIFICA") or "").upper()
        if "1PO" in q or "ORDINAR" in (row.get("DESC_QUALIFICA") or "").upper():
            a["po"] += n
        elif "2PA" in q or "ASSOCIAT" in (row.get("DESC_QUALIFICA") or "").upper():
            a["pa"] += n
        else:
            a["ric"] += n

    max_contr_yr = max((str(r.get("ANNO") or "").strip() for r in contr if r.get("ANNO")), default="")
    for row in contr:
        if str(row.get("ANNO") or "").strip() != max_contr_yr:
            continue
        cod = (row.get("COD_ATENEO") or "").strip().zfill(5)
        nm = " ".join((row.get("NOME_ATENEO") or "").split())
        if not cod or not nm:
            continue
        a = atenei[cod]
        a["cod"] = cod
        if not a["nome"]:
            a["nome"] = nm
        if not a["reg"]:
            a["reg"] = (row.get("Reg_ATENEO") or "").strip().upper()
        a["contrYr"] = max_contr_yr
        a["contrTot"] += int(pnum(row.get("N_PERS_PC")))

    rows = []
    for a in atenei.values():
        if CF16_RE.search(a["nome"]):
            continue
        tot_doc = a["ruoloTot"] + a["contrTot"]
        prec_pct = round(a["contrTot"] * 100.0 / tot_doc, 1) if tot_doc >= 10 else None
        delta_g = round(((a["gettito24"] - a["gettito23"]) / a["gettito23"]) * 100.0, 1) if a["gettito23"] >= 100000 else None
        eur_per_doc = round(a["gettito24"] / a["ruoloTot"], 0) if a["ruoloTot"] >= 10 and a["gettito24"] > 0 else 0
        rows.append({
            "cod": a["cod"],
            "nome": a["nome"],
            "reg": a["reg"],
            "gettito24": round(a["gettito24"], 0),
            "gettito23": round(a["gettito23"], 0),
            "deltaGettitoPct": delta_g,
            "ruoloTot": a["ruoloTot"],
            "po": a["po"],
            "pa": a["pa"],
            "ric": a["ric"],
            "contrTot": a["contrTot"],
            "precariatoPct": prec_pct,
            "gettitoPerDoc": int(eur_per_doc),
        })

    rows.sort(key=lambda x: (x["gettito24"], x["ruoloTot"]), reverse=True)
    tot_g24 = sum(x["gettito24"] for x in rows)
    tot_ruolo = sum(x["ruoloTot"] for x in rows)
    tot_contr = sum(x["contrTot"] for x in rows)

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "MUR USTAT Open Data — Gettito Contribuzione Studentesca & Personale Docente (Ruolo vs Contratto)",
            "sourceUrl": "https://dati-ustat.mur.gov.it/",
            "ateneiCount": len(rows),
            "ruoloYear": max_ruolo_yr,
            "contrattoYear": max_contr_yr,
            "totalGettito24Eur": round(tot_g24, 0),
            "totalDocentiRuolo": tot_ruolo,
            "totalDocentiContratto": tot_contr,
            "pctPrecariatoNazionale": round(tot_contr * 100.0 / max(1, tot_ruolo + tot_contr), 1),
            "gdprLeaks": 0,
        },
        "atenei": rows,
    }

    js_str = "window.ATENEI_USTAT_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL atenei_ustat.js"
    open(OUT_JS, "w", encoding="utf-8").write(js_str)

    print(f"=== MUR USTAT ATENEI BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Atenei: {len(rows)} | Tasse 2024: EUR {tot_g24/1e9:.2f}B | Docenti Ruolo ({max_ruolo_yr}): {tot_ruolo:,} | Contratto ({max_contr_yr}): {tot_contr:,} ({payload['meta']['pctPrecariatoNazionale']}% precariato)", flush=True)


if __name__ == "__main__":
    main()
