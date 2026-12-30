#!/usr/bin/env python3
"""
build_tesoretto_odg.py — Costruisce app/tesoretto_odg.js dai decreti attuativi
ufficiali del "Fondo Mancette / Tesoretto Parlamentare":
  - Legge 30 dicembre 2025, n. 199, art. 1 commi 772–773 (Manovra 2026)
    - DAIT Ministero dell'Interno, DM 21/07/2026 Allegato 1 (Tabella A DM MEF 10/04/2026)
    - DAIT Ministero dell'Interno, DM 21/07/2026 Allegato 2 (Tabella A DM MEF 23/04/2026)
  - Legge 30 dicembre 2024, n. 207, art. 1 commi 898–900 (Manovra 2025)
    - DAIT Ministero dell'Interno, DM 08/10/2025 Allegato A (DPCM 30/05/2025 + rettifica DPCM 27/11/2025)

Incrocia ogni beneficiario (non Comune) con:
  1) Elenco integrale Agenzia delle Entrate 5x1000 2023 (80.610 enti) -> flag € 0 di 5x1000
  2) ANAC Radar (app/anac_radar.js) -> appalti/forniture pubbliche
  3) Donazioni ai partiti (app/donazioni_partiti_anac.js)

GDPR 0-CF16 GATE: assert 0 codici fiscali di persona fisica (16 caratteri) nell'output.
"""

import csv
import glob
import json
import os
import re
import urllib.request
from datetime import datetime, timezone

import pymupdf

ROOT = os.path.dirname(os.path.abspath(__file__))
PDF_DIR = os.path.join(ROOT, "data", "leggi_bilancio", "odg_tesoretto")
OUT_JS = os.path.join(ROOT, "app", "tesoretto_odg.js")

SOURCES = [
    {
        "id": "L199_2025_c772_DAIT_all1",
        "file": "decreto-fl-21-07-2026-all-1_31-08-26.pdf",
        "url": "https://dait.interno.gov.it/documenti/decreto-fl-21-07-2026-all-1_31-08-26.pdf",
        "law": "L. 199/2025 c.772 (Manovra 2026)",
        "act": "DM Interno 21/07/2026 All. 1 · Tab. A DM MEF 10/04/2026",
        "odg": "OdG Senato G/1689/137-140/5 · G/1718/2/8",
        "ministry": "Ministero dell'Interno (DAIT)",
    },
    {
        "id": "L199_2025_c772_DAIT_all2",
        "file": "decreto-fl-21-07-2026-all-2.pdf",
        "url": "https://dait.interno.gov.it/documenti/decreto-fl-21-07-2026-all-2.pdf",
        "law": "L. 199/2025 c.772 (Manovra 2026)",
        "act": "DM Interno 21/07/2026 All. 2 · Tab. A DM MEF 23/04/2026",
        "odg": "OdG Senato G/1689/137-140/5 · G/1718/2/8",
        "ministry": "Ministero dell'Interno (DAIT)",
    },
    {
        "id": "L207_2024_c898_DAIT_allA",
        "file": "decreto-fl-08-10-2025-all-a.pdf",
        "url": "https://dait.interno.gov.it/documenti/decreto-fl-08-10-2025-all-a.pdf",
        "law": "L. 207/2024 c.898 (Manovra 2025)",
        "act": "DM Interno 08/10/2025 All. A · DPCM 30/05/2025 (+ rett. DPCM 27/11/2025)",
        "odg": "Atti di indirizzo parlamentari Manovra 2025",
        "ministry": "Ministero dell'Interno (DAIT)",
    },
]

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
CF11_RE = re.compile(r"\b(\d{11})\b")


def ensure_pdfs():
    os.makedirs(PDF_DIR, exist_ok=True)
    for s in SOURCES:
        p = os.path.join(PDF_DIR, s["file"])
        if not os.path.exists(p) or os.path.getsize(p) < 1000:
            req = urllib.request.Request(
                s["url"],
                headers={"User-Agent": "Mozilla/5.0 (OsservatorioSpesaPubblica/1.0)"},
            )
            with urllib.request.urlopen(req, timeout=30) as r:
                with open(p, "wb") as f:
                    f.write(r.read())
            print(f"Downloaded {s['file']}")


def clean_ws(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").replace("\xa0", " ")).strip()


def parse_euro(s: str) -> int:
    s = clean_ws(s)
    if not s:
        return 0
    # Strip euro symbol, spaces, trailing ,00
    s = s.replace("€", "").replace(" ", "").strip()
    if "," in s:
        s = s.split(",")[0]
    s = s.replace(".", "")
    m = re.search(r"\d+", s)
    return int(m.group(0)) if m else 0


def classify_beneficiary(name: str) -> str:
    low = name.lower()
    if re.match(
        r"^(comune|comun\b|citt[aà] metropolit|unione dei comuni|unione di comuni|unione comuni|unione montana|provincia\b|regione\b|comunit[aà] montana|municipio|parco regionale|parco nazionale|istituzione pubblica|ipab)\b",
        low,
    ):
        return "Comune / Ente Pubblico"
    if any(k in low for k in [
        "parrocchia", "diocesi", "arcidiocesi", "santuario", "basilica", "chiesa ",
        "convento", "monastero", "oratorio", "istituto salesiano", "caritas",
        "seminario", "opera pia", "confraternita", "abbazia", "congregazione delle suore",
        "ente ecclesiastico", "missionarie di ",
    ]):
        return "Parrocchia / Ente Religioso"
    if "fondazione" in low:
        return "Fondazione"
    if any(k in low for k in [
        "associazione", "associazioni ", " ets", "(ets", "onlus", "odv", "aps",
        "asd", "ssd", "pro loco", "proloco", "croce rossa", "misericordia",
        "misericordie", "pubblica assistenza", "circolo ", "comitato ",
        "societ[aà] sportiva", "polisportiva", "gruppo sportivo",
        "comunit[aà] incontro", "federazione", "cooperativa sociale",
        "centro di aiuto alla vita", "ente morale", "unione degli istriani",
        "unione nazionale", "giostra della quintana",
    ]):
        return "Associazione / ETS / Terzo Settore"
    if any(k in low for k in [
        "universit", "istituto comprensivo", "liceo", "scuola", "conservatorio",
        "accademia", "politecnico", "ospedale", "asl", "azienda sanitaria",
        "azienda ospedaliera", "irccs",
    ]):
        return "Scuola / Università / Sanità"
    return "Altro Ente"


def extract_prov(name: str) -> str:
    # Match trailing or embedded (XX) Italian province code
    matches = re.findall(r"\(([A-Za-z]{2})\)", name)
    for m in reversed(matches):
        code = m.upper()
        if code not in {"ET", "AP", "OD", "AS", "SS", "ON", "NO", "SI", "DI"}:
            return code
    return ""


def parse_dait_all1(path: str, src: dict) -> list[dict]:
    doc = pymupdf.open(path)
    out = []
    for pno, page in enumerate(doc):
        for tab in page.find_tables():
            for row in tab.extract():
                if not row or len(row) < 7:
                    continue
                n_str = clean_ws(row[0])
                if not n_str.isdigit():
                    continue
                ben = clean_ws(row[1])
                cf_raw = clean_ws(row[2])
                cfs = list(dict.fromkeys(CF11_RE.findall(cf_raw)))
                y26 = parse_euro(row[3])
                y27 = parse_euro(row[4])
                tot = parse_euro(row[5])
                if tot == 0 and (y26 or y27):
                    tot = y26 + y27
                fin = clean_ws(row[6])
                out.append({
                    "n": int(n_str),
                    "ben": ben,
                    "cfs": cfs,
                    "cat": classify_beneficiary(ben),
                    "pr": extract_prov(ben),
                    "y25": 0,
                    "y26": y26,
                    "y27": y27,
                    "tot": tot,
                    "fin": fin,
                    "src_id": src["id"],
                    "law": src["law"],
                    "act": src["act"],
                    "odg": src["odg"],
                    "min": src["ministry"],
                    "url": src["url"],
                })
    return out


def parse_dait_all2(path: str, src: dict) -> list[dict]:
    doc = pymupdf.open(path)
    # Page 1 has merged/split columns; parse via clean text blocks/lines anchored on N. 1..6
    lines = [clean_ws(l) for l in doc[0].get_text("text").splitlines() if clean_ws(l)]
    # Find where row "1" starts after "Finalità"
    start = 0
    for i, l in enumerate(lines):
        if l == "Finalità":
            start = i + 1
            break
    body = lines[start:]
    items = []
    cur = None
    for l in body:
        expected_n = len(items) + (2 if cur is not None else 1)
        if re.fullmatch(r"\d{1,2}", l) and int(l) == expected_n:
            if cur:
                items.append(cur)
            cur = {"n": int(l), "lines": []}
        elif cur is not None:
            cur["lines"].append(l)
    if cur:
        items.append(cur)

    out = []
    for it in items:
        ben_parts = []
        cfs = []
        euros = []
        fin_parts = []
        seen_euro = False
        for l in it["lines"]:
            # Line may contain "319.000 € Rigenerazione Urbana..."
            m_ef = re.match(r"^([\d\.]+\s*€)\s+(.+)$", l)
            if m_ef:
                euros.append(parse_euro(m_ef.group(1)))
                seen_euro = True
                fin_parts.append(m_ef.group(2))
                continue
            if re.fullmatch(r"[\d\.]+\s*€", l):
                euros.append(parse_euro(l))
                seen_euro = True
                continue
            if not seen_euro and re.fullmatch(r"\d{11}", l):
                cfs.append(l)
                continue
            if not seen_euro:
                ben_parts.append(l)
            else:
                fin_parts.append(l)

        ben = clean_ws(" ".join(ben_parts))
        fin = clean_ws(" ".join(fin_parts))
        # In all-2: if 2 euro values -> [y26, tot] (single year 2026); if 3 -> [y26, y27, tot]
        y26 = y27 = tot = 0
        if len(euros) == 3:
            y26, y27, tot = euros[0], euros[1], euros[2]
        elif len(euros) == 2:
            y26, tot = euros[0], euros[1]
        elif len(euros) == 1:
            y26 = tot = euros[0]

        out.append({
            "n": it["n"],
            "ben": ben,
            "cfs": cfs,
            "cat": classify_beneficiary(ben),
            "pr": extract_prov(ben),
            "y25": 0,
            "y26": y26,
            "y27": y27,
            "tot": tot,
            "fin": fin,
            "src_id": src["id"],
            "law": src["law"],
            "act": src["act"],
            "odg": src["odg"],
            "min": src["ministry"],
            "url": src["url"],
        })
    return out


def parse_dait_898(path: str, src: dict) -> list[dict]:
    doc = pymupdf.open(path)
    p1_rows = []
    for tab in doc[0].find_tables():
        for r in tab.extract():
            b = clean_ws(r[0]) if r else ""
            if not b or b.lower().startswith("beneficiario") or b.lower() == "totale":
                continue
            y25 = parse_euro(r[1]) if len(r) > 1 else 0
            y26 = parse_euro(r[2]) if len(r) > 2 else 0
            y27 = parse_euro(r[3]) if len(r) > 3 else 0
            p1_rows.append((b, y25, y26, y27))

    p2_fins = []
    for tab in doc[1].find_tables():
        for r in tab.extract():
            f = clean_ws(r[0]) if r else ""
            if not f or f.lower().startswith("finalit"):
                continue
            p2_fins.append(f)

    # Fix well-known official typos in the DAIT scanned PDF while noting the Carmagnola DPCM 27/11/2025 correction
    typo_map = {
        "Comun di Genova": "Comune di Genova (GE)",
        "Comune di firene": "Comune di Firenze (FI)",
        "Comune di Palremo": "Comune di Palermo (PA)",
        "comune di Bologna": "Comune di Bologna (BO)",
        "Comune di Barri": "Comune di Bari (BA)",
        "Comune di Carmagnano (To)": "Comune di Carmagnola (TO) [rettifica DPCM 27/11/2025 da 'Carmagnano']",
        "Comune di Erba (Co)": "Comune di Erba (CO)",
        "Comune di Roma": "Comune di Roma (RM)",
        "Comune di Napoli": "Comune di Napoli (NA)",
        "Comune di Venezia": "Comune di Venezia (VE)",
        "Comune di Catania": "Comune di Catania (CT)",
        "Comune di Reggio di Calabria": "Comune di Reggio di Calabria (RC)",
        "Comune di Milano": "Comune di Milano (MI)",
        "Comune di Cagliari": "Comune di Cagliari (CA)",
        "Comune di Torino": "Comune di Torino (TO)",
        "Comune di Messina": "Comune di Messina (ME)",
    }

    out = []
    for idx, (b, y25, y26, y27) in enumerate(p1_rows, start=1):
        ben = typo_map.get(b, b)
        fin = p2_fins[idx - 1] if idx - 1 < len(p2_fins) else ""
        # Clean OCR typo "giornata nazionale delle periferie urbane"
        fin = fin.replace("celebrazlone", "celebrazione").replace("alia Iegge", "alla legge").replace("Ia ", "la ")
        if "Vigli del" in fin:
            fin = "Realizzazione dei lavori di ammodernamento e/o ampliamento della sede del distaccamento dei Vigili del Fuoco"
        if "coripondere" in fin:
            fin = "Canone di locazione da corrispondere all'INAIL ai sensi dell'art. 1 c. 317 L. 190/2014 (edilizia scolastica)"
        if fin.lower().startswith("copert"):
            fin = "Copertura spese per interventi comunali (DPCM 30/05/2025)"
        tot = y25 + y26 + y27
        out.append({
            "n": idx,
            "ben": ben,
            "cfs": [],
            "cat": classify_beneficiary(ben),
            "pr": extract_prov(ben),
            "y25": y25,
            "y26": y26,
            "y27": y27,
            "tot": tot,
            "fin": fin,
            "src_id": src["id"],
            "law": src["law"],
            "act": src["act"],
            "odg": src["odg"],
            "min": src["ministry"],
            "url": src["url"],
        })
    return out


def load_5x1000_all() -> dict:
    """Load all 80,610 entities from Agenzia delle Entrate 5x1000 2023 CSVs."""
    idx = {}
    files = sorted(glob.glob(os.path.join(ROOT, "data", "cinque_per_mille", "5x1000_2023_p*.csv")))
    for fp in files:
        with open(fp, "r", encoding="utf-8-sig", errors="replace") as f:
            reader = csv.reader(f, delimiter=";")
            for row in reader:
                if len(row) < 18:
                    continue
                cf = row[1].strip().strip("'").strip('"')
                if not re.fullmatch(r"\d{11}", cf):
                    continue
                try:
                    scelte = int(row[13].replace(".", "").strip() or "0")
                except ValueError:
                    scelte = 0
                try:
                    eur = float(row[17].replace(".", "").replace(",", ".").strip() or "0")
                except ValueError:
                    eur = 0.0
                if cf in idx:
                    idx[cf]["scelte"] += scelte
                    idx[cf]["eur"] = round(idx[cf]["eur"] + eur, 2)
                else:
                    idx[cf] = {
                        "name": row[2].strip(),
                        "reg": row[3].strip(),
                        "pr": row[4].strip(),
                        "scelte": scelte,
                        "eur": round(eur, 2),
                    }
    print(f"Loaded {len(idx):,} unique 11-digit CFs from 5x1000 2023 raw CSVs")
    return idx


def load_js_object(path: str, var_prefix: str):
    if not os.path.exists(path):
        return None
    txt = open(path, "r", encoding="utf-8").read()
    pos = txt.find(var_prefix)
    if pos < 0:
        return None
    eq = txt.find("=", pos)
    raw = txt[eq + 1 :].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def main():
    ensure_pdfs()
    rows = []
    rows.extend(parse_dait_all1(os.path.join(PDF_DIR, SOURCES[0]["file"]), SOURCES[0]))
    rows.extend(parse_dait_all2(os.path.join(PDF_DIR, SOURCES[1]["file"]), SOURCES[1]))
    rows.extend(parse_dait_898(os.path.join(PDF_DIR, SOURCES[2]["file"]), SOURCES[2]))

    # Cross-check 5x1000 (all 80,610 entities)
    idx5 = load_5x1000_all()

    # Cross-check ANAC Radar (entities + suppliers)
    anac_map = {}
    anac = load_js_object(os.path.join(ROOT, "app", "anac_radar.js"), "window.ANAC_RADAR")
    if anac:
        for e in (anac.get("entities") or []):
            cf = str(e.get("cf") or "").strip()
            if cf:
                anac_map[cf] = max(anac_map.get(cf, 0), float(e.get("tot") or 0))
        for s in (anac.get("suppliers") or []):
            cf = str(s.get("cf") or "").strip()
            if cf:
                anac_map[cf] = max(anac_map.get(cf, 0), float(s.get("tot") or 0))

    # Cross-check Donazioni Partiti
    don_map = {}
    don = load_js_object(os.path.join(ROOT, "app", "donazioni_partiti_anac.js"), "window.DONAZIONI_PARTITI_DATA")
    if don:
        for d in (don.get("donors") or don.get("top_donors") or []):
            cf = str(d.get("cf") or d.get("piva") or "").strip()
            if cf:
                don_map[cf] = don_map.get(cf, 0) + float(d.get("tot") or d.get("eur") or 0)

    # Enrich each row
    tot_eur = 0
    cat_counts = {}
    cat_eur = {}
    non_comuni_with_cf = 0
    zero_5x_count = 0
    zero_5x_eur = 0
    matched_5x_count = 0
    high_ratio_count = 0

    for r in rows:
        tot_eur += r["tot"]
        cat = r["cat"]
        cat_counts[cat] = cat_counts.get(cat, 0) + 1
        cat_eur[cat] = cat_eur.get(cat, 0) + r["tot"]

        is_public = cat in ("Comune / Ente Pubblico", "Scuola / Università / Sanità")
        eur5 = 0.0
        scelte5 = 0
        found5 = False
        anac_eur = 0.0
        don_eur = 0.0
        for cf in r["cfs"]:
            if cf in idx5:
                found5 = True
                eur5 += idx5[cf]["eur"]
                scelte5 += idx5[cf]["scelte"]
                if not r["pr"] and idx5[cf]["pr"]:
                    r["pr"] = idx5[cf]["pr"]
            if cf in anac_map:
                anac_eur += anac_map[cf]
            if cf in don_map:
                don_eur += don_map[cf]

        r["eur5"] = round(eur5, 2) if found5 else None
        r["sc5"] = scelte5 if found5 else None
        # z5 = true ONLY for private/third-sector entities that HAVE a published 11-digit CF and are NOT in the 80,610 5x1000 registry
        r["z5"] = (not is_public) and (len(r["cfs"]) > 0) and (not found5)
        if not is_public and len(r["cfs"]) > 0:
            non_comuni_with_cf += 1
            if not found5:
                zero_5x_count += 1
                zero_5x_eur += r["tot"]
            else:
                matched_5x_count += 1
        if found5 and eur5 > 0 and not is_public:
            r["ratio5"] = round(r["tot"] / eur5, 1)
            if r["ratio5"] >= 5.0:
                high_ratio_count += 1
        else:
            r["ratio5"] = None
        if anac_eur > 0:
            r["anac"] = round(anac_eur)
        if don_eur > 0:
            r["don"] = round(don_eur)

    # Sort descending by total amount
    rows.sort(key=lambda x: (-x["tot"], x["ben"]))

    payload = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "summary": {
            "total_rows": len(rows),
            "total_eur": tot_eur,
            "l199_2025_rows": sum(1 for r in rows if "199/2025" in r["law"]),
            "l199_2025_eur": sum(r["tot"] for r in rows if "199/2025" in r["law"]),
            "l207_2024_rows": sum(1 for r in rows if "207/2024" in r["law"]),
            "l207_2024_eur": sum(r["tot"] for r in rows if "207/2024" in r["law"]),
            "non_comuni_with_cf": non_comuni_with_cf,
            "zero_5x1000_count": zero_5x_count,
            "zero_5x1000_eur": zero_5x_eur,
            "matched_5x1000_count": matched_5x_count,
            "high_ratio_5x_count": high_ratio_count,
            "by_cat": [
                {"cat": k, "n": cat_counts[k], "eur": cat_eur[k]}
                for k in sorted(cat_counts.keys(), key=lambda c: -cat_eur[c])
            ],
        },
        "coverage_note": (
            "Copertura attuale: decreti attuativi open-access pubblicati dal Ministero dell'Interno (DAIT) per "
            "L. 199/2025 art. 1 c. 772 (Manovra 2026: fondo complessivo € 68,7M nel 2026 + € 67,75M nel 2027 = € 136,45M, "
            "ripartito via OdG Senato G/1689/137-140/5 e G/1718/2/8) e L. 207/2024 art. 1 c. 898 (Manovra 2025). "
            "Le quote affidate ad altri Ministeri (MUR Università/Ricerca, MiC Cultura, MIT Infrastrutture, Sport, Lavoro) "
            "vengono pubblicate separatamente nei rispettivi decreti ministeriali e possono essere richieste via FOIA PEC."
        ),
        "sources": [
            {
                "id": s["id"],
                "law": s["law"],
                "act": s["act"],
                "min": s["ministry"],
                "odg": s["odg"],
                "url": s["url"],
                "n": sum(1 for r in rows if r["src_id"] == s["id"]),
                "eur": sum(r["tot"] for r in rows if r["src_id"] == s["id"]),
            }
            for s in SOURCES
        ],
        "rows": rows,
    }

    js_text = "window.TESORETTO_ODG_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

    # GDPR 0-CF16 GATE
    leaks = CF16_RE.findall(js_text)
    assert len(leaks) == 0, f"GDPR VIOLATION: found 16-char CFs: {leaks[:5]}"

    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js_text)

    print(f"\nWrote {OUT_JS} ({os.path.getsize(OUT_JS)/1024:.1f} KB)")
    print(json.dumps(payload["summary"], indent=2, ensure_ascii=False))
    print("\nTop 10 Non-Comuni with € 0 in 5x1000 (z5=True):")
    z5_rows = [r for r in rows if r["z5"]][:10]
    for r in z5_rows:
        print(f"  € {r['tot']:>9,} | {r['cat']:<26} | CFs={r['cfs']} | {r['ben'][:65]}")
    print("\nTop 10 Non-Comuni matched in 5x1000 (highest grant/5x1000 ratio):")
    m5_rows = sorted([r for r in rows if r["ratio5"] is not None], key=lambda x: -x["ratio5"])[:10]
    for r in m5_rows:
        print(f"  € {r['tot']:>9,} vs 5x1000 € {r['eur5']:>10,.2f} ({r['ratio5']:>6.1f}x) | {r['ben'][:55]}")


if __name__ == "__main__":
    main()
