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
import gzip
import html as htmllib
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

CAMERA_ODG_2027 = [
    {"id": "AC3174_odg_201", "doc": "9/03174-BIS-AR/201", "firmatario": "Ottaviani N. (Lega)", "gruppo": "Lega"},
    {"id": "AC3174_odg_034", "doc": "9/03174-BIS-AR/34",  "firmatario": "Pella R. (Forza Italia)", "gruppo": "Forza Italia"},
    {"id": "AC3174_odg_220", "doc": "9/03174-BIS-AR/220", "firmatario": "Romano F. S. (Noi Moderati)", "gruppo": "Noi Moderati"},
    {"id": "AC3174_odg_228", "doc": "9/03174-BIS-AR/228", "firmatario": "Patriarca A. (Misto)", "gruppo": "Misto"},
    {"id": "AC3174_odg_073", "doc": "9/03174-BIS-AR/73",  "firmatario": "Cattoi V. (Lega)", "gruppo": "Lega"},
    {"id": "AC3174_odg_111", "doc": "9/03174-BIS-AR/111", "firmatario": "Bignami G. (Fratelli d'Italia)", "gruppo": "Fratelli d'Italia"},
    {"id": "AC3174_odg_194", "doc": "9/03174-BIS-AR/194", "firmatario": "Cortelazzo P. (Forza Italia)", "gruppo": "Forza Italia"},
    {"id": "AC3174_odg_172", "doc": "9/03174-BIS-AR/172", "firmatario": "Matteoni N. (Fratelli d'Italia)", "gruppo": "Fratelli d'Italia"},
]

for _o in CAMERA_ODG_2027:
    _o["file"] = f"{_o['id']}.html"
    _o["url"] = f"https://documenti.camera.it/apps/CommonServices/getDocumento.ashx?sezione=lavori&idLegislatura=19&tipoDoc=odg&idDocumento={_o['doc']}&http_referer=null"
    _o["law"] = "Manovra 2027 · OdG Camera (A.C. 3174)"
    _o["act"] = f"OdG Camera {_o['doc']} (Accolto 22/12/2026) · {_o['firmatario']}"
    _o["odg"] = f"{_o['doc']} · {_o['firmatario']}"
    _o["ministry"] = "Tutti i Ministeri (OdG Camera accolto)"

SENATO_ODG_2026 = [
    {"id": "AS1689_odg_137", "doc": "G/1689/137/5", "file": "G_1689_137_5.html", "url": "https://www.senato.it/show-doc?leg=19&tipodoc=EMENDC&id=1487544&idoggetto=1477272"},
    {"id": "AS1689_odg_138", "doc": "G/1689/138/5", "file": "G_1689_138_5.html", "url": "https://www.senato.it/show-doc?leg=19&tipodoc=EMENDC&id=1487545&idoggetto=1477272"},
    {"id": "AS1689_odg_139", "doc": "G/1689/139/5", "file": "G_1689_139_5.html", "url": "https://www.senato.it/show-doc?leg=19&tipodoc=EMENDC&id=1487546&idoggetto=1477272"},
    {"id": "AS1689_odg_140", "doc": "G/1689/140/5", "file": "G_1689_140_5.html", "url": "https://www.senato.it/show-doc?leg=19&tipodoc=EMENDC&id=1487548&idoggetto=1477272"},
]
for _s in SENATO_ODG_2026:
    _s["law"] = "L. 199/2025 c.772 · OdG Senato (Manovra 2026)"
    _s["act"] = f"OdG Senato {_s['doc']} (Relatori · Accolto 20/12/2025)"
    _s["odg"] = f"{_s['doc']} · Relatori (Senato)"
    _s["ministry"] = "Altri Ministeri (MUR / MiC / MIT / Sport / Lavoro)"

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
CF11_RE = re.compile(r"\b(\d{11})\b")


def ensure_pdfs():
    os.makedirs(PDF_DIR, exist_ok=True)
    for s in SOURCES + CAMERA_ODG_2027:
        p = os.path.join(PDF_DIR, s["file"])
        if not os.path.exists(p) or os.path.getsize(p) < 1000:
            req = urllib.request.Request(
                s["url"],
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36"},
            )
            with urllib.request.urlopen(req, timeout=30) as r:
                with open(p, "wb") as f:
                    f.write(r.read())
            print(f"Downloaded {s['file']}")


def clean_odg_ben_name(raw: str) -> str:
    s = CF16_RE.sub("", clean_ws(raw))
    # Strip trailing CF/P.IVA markers first
    s = re.split(r"\b(?:C\.?\s*F\.?|P\.?\s*I\.?(?:V\.?A\.?)?|CF/PI|P\.IVA\s+e\s+C\.F\.?|Codice\s+Fiscale)\b", s, maxsplit=1, flags=re.I)[0]
    # Strip street address suffixes when clearly separated
    s = re.split(r"(?:,\s*|\s+–\s+|\s+-\s+|\s+)(?:Con\s+sede|Sede\s+legale|Via\s+|Viale\s+|Piazza\s+|P\.za\s+|P\.zza\s+|Largo\s+|Corso\s+|Strada\s+|Loc\.\s+|Località\s+|Vicolo\s+|Contrada\s+|C\.da\s+|Lungotevere\s+)", s, maxsplit=1, flags=re.I)[0]
    s = re.sub(r"[\s,;:\-–]+$", "", s).strip()
    return s[:180] if s else clean_ws(raw)[:120]


def parse_camera_odg_2027(html_path: str, src: dict) -> list:
    raw_html = open(html_path, "r", encoding="utf-8", errors="replace").read()
    # CRITICAL: extract ONLY <div class="testoAtto" id="tab1"> (final accepted version, zero history duplicates!)
    m_tab1 = re.search(r'<div[^>]+class="testoAtto"[^>]+id="tab1"[^>]*>', raw_html, re.I)
    if not m_tab1:
        m_tab1 = re.search(r'<div[^>]+id="tab1"[^>]*>', raw_html, re.I)
    chunk = raw_html[m_tab1.start():] if m_tab1 else raw_html
    m_hist = re.search(r'<div[^>]+class="testoAtto\s+history"', chunk, re.I)
    if m_hist:
        chunk = chunk[:m_hist.start()]

    chunk = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", chunk, flags=re.S | re.I)
    tables = re.findall(r"<table[^>]*>(.*?)</table>", chunk, re.S | re.I)
    out = []
    cur_min = "Ministero competente (OdG)"
    for tbl in tables:
        trs = re.findall(r"<tr[^>]*>(.*?)</tr>", tbl, re.S | re.I)
        for tr in trs:
            cells = [clean_ws(htmllib.unescape(re.sub(r"<[^>]+>", " ", c))) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)]
            if not cells:
                continue
            # Single-cell ministry header row
            if len(cells) == 1 or (len(cells) >= 2 and not any(cells[1:])):
                hdr = re.sub(r"\s*\(Amministrazione\s+competente.*?\)", "", cells[0], flags=re.I).strip("() ")
                if re.search(r"(Ministero|Presidenza\s+del\s+Consiglio)", hdr, re.I):
                    cur_min = hdr[:95]
                continue
            if len(cells) < 3:
                continue
            c0_low = cells[0].lower()
            if "beneficiario" in c0_low and ("annualit" in " ".join(cells[1:]).lower() or "finalit" in " ".join(cells[1:]).lower()):
                continue
            if c0_low.startswith("totale"):
                continue

            ben_raw = CF16_RE.sub("", cells[0])
            y27 = parse_euro(cells[1]) if len(cells) >= 2 else 0
            y28 = parse_euro(cells[2]) if len(cells) >= 3 else 0
            fin = CF16_RE.sub("", cells[3]) if len(cells) >= 4 else ""
            # Some 3-col tables might have [ben, amt, fin]
            if len(cells) == 3 and not re.search(r"\d", cells[2]):
                y28 = 0
                fin = CF16_RE.sub("", cells[2])
            tot = y27 + y28
            if tot <= 0:
                continue

            cfs = sorted(set(CF11_RE.findall(ben_raw)))
            m_pr = re.search(r"\(([A-Z]{2})\)", ben_raw)
            pr = m_pr.group(1) if m_pr else ""
            ben_clean = clean_odg_ben_name(ben_raw)
            if not ben_clean or len(ben_clean) < 3:
                continue

            out.append({
                "ben": ben_clean,
                "pr": pr,
                "cat": classify_beneficiary(ben_clean),
                "cfs": cfs,
                "y25": 0,
                "y26": 0,
                "y27": y27,
                "y28": y28,
                "tot": tot,
                "fin": fin[:320],
                "law": src["law"],
                "min": cur_min,
                "odg": src["odg"],
                "src_id": src["id"],
                "url": src["url"],
            })
    print(f"Parsed {src['id']} ({src['firmatario']}): {len(out)} rows, € {sum(r['tot'] for r in out):,}")
    return out


def _sig_tokens(s: str) -> set:
    stop = {"comune", "ente", "associazione", "fondazione", "istituto", "parrocchia", "chiesa", "contributo", "pianificazione", "strategica", "della", "dello", "delle", "degli", "nella", "nello", "nell", "italia", "italiana", "nazionale", "onlus", "sede", "legale", "roma", "milano", "napoli", "torino", "intervento", "progetto", "finalizzato", "svolgimento", "proprie", "attivita", "attività", "opere", "realizzazione"}
    toks = re.findall(r"[a-z0-9]{4,}", (s or "").lower())
    return {t for t in toks if t not in stop}


def _detect_ministry_2026(txt: str) -> str:
    low = (txt or "").lower()
    if re.search(r"\bmur\b|universit[àa]\s+e\s+della\s+ricerca", low):
        return "Ministero dell'Università e della Ricerca (MUR)"
    if re.search(r"\bmic\b|ministero\s+della\s+cultura", low):
        return "Ministero della Cultura (MiC)"
    if re.search(r"\bmit\b|infrastrutture\s+e\s+trasporti", low):
        return "Ministero Infrastrutture e Trasporti (MIT)"
    if re.search(r"\bsalute\b|sanitari[ao]|ospedal", low):
        return "Ministero della Salute / Sanità"
    if re.search(r"\bsport\b|impiant[io]\s+sportiv", low):
        return "Dipartimento Sport / Altri Ministeri"
    if re.search(r"\bmase\b|ambiente|sicurezza\s+energetica", low):
        return "Ministero Ambiente e Sicurezza Energetica (MASE)"
    return "Altri Ministeri (OdG Senato c.772)"


def parse_senato_odg_2026(html_path: str, src: dict, existing_dait_2026: list) -> list:
    if not os.path.exists(html_path):
        print(f"Skipping missing {html_path}")
        return []
    raw_html = open(html_path, "r", encoding="utf-8", errors="replace").read()
    body = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw_html, flags=re.S | re.I)
    tables = re.findall(r"<table[^>]*>(.*?)</table>", body, re.S | re.I)

    # Pre-index DAIT 2026 rows by (y26, y27) for zero-double-count deduplication
    dait_by_amt = {}
    for dr in existing_dait_2026:
        k = (dr["y26"], dr["y27"])
        dait_by_amt.setdefault(k, []).append((set(dr.get("cfs") or []), _sig_tokens(dr["ben"] + " " + dr.get("fin", ""))))

    out = []
    skipped_dup = 0
    for tbl in tables:
        trs = re.findall(r"<tr[^>]*>(.*?)</tr>", tbl, re.S | re.I)
        for tr in trs:
            cells = [clean_ws(htmllib.unescape(re.sub(r"<[^>]+>", " ", c))) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)]
            if len(cells) < 3:
                continue
            c0_low = cells[0].lower()
            if "beneficiario" in c0_low and ("2026" in cells[1] or "finalit" in c0_low):
                continue
            if c0_low.startswith("totale"):
                continue

            raw_txt = CF16_RE.sub("", cells[0])
            y26 = parse_euro(cells[1])
            y27 = parse_euro(cells[2])
            tot = y26 + y27
            if tot <= 0:
                continue

            cfs = sorted(set(CF11_RE.findall(raw_txt)))
            row_toks = _sig_tokens(raw_txt)
            # Check if already present in DAIT Interno 2026 (same tranche + shared CF or >=1 distinctive token overlap)
            is_dup = False
            for d_cfs, d_toks in dait_by_amt.get((y26, y27), []):
                if cfs and d_cfs and (set(cfs) & d_cfs):
                    is_dup = True
                    break
                if row_toks and d_toks and len(row_toks & d_toks) >= (1 if min(len(row_toks), len(d_toks)) <= 2 else 2):
                    is_dup = True
                    break
            if is_dup:
                skipped_dup += 1
                continue

            # Split beneficiary name vs purpose
            ben_part = re.sub(r"^(?:PIANIFICAZIONE\s+STRATEGICA\s+DI\s+|Contributo\s+(?:al|alla|all'|ai|alle|a\s+favore\s+di|a\s+favore\s+del(?:la|lo)?|per\s+(?:il|la|l'))\s+)", "", raw_txt, flags=re.I)
            parts = re.split(r"\s+(?:[-–]\s+|per\s+la\s+|per\s+il\s+|per\s+lo\s+|per\s+contribuire\s+|per\s+l'|al\s+fine\s+di\s+|finalizzato\s+)", ben_part, maxsplit=1, flags=re.I)
            ben_clean = clean_odg_ben_name(parts[0])
            fin_clean = raw_txt[:320]
            m_pr = re.search(r"\(([A-Z]{2})\)", raw_txt)
            pr = m_pr.group(1) if m_pr else ""
            if not ben_clean or len(ben_clean) < 3:
                continue

            out.append({
                "ben": ben_clean,
                "pr": pr,
                "cat": classify_beneficiary(ben_clean),
                "cfs": cfs,
                "y25": 0,
                "y26": y26,
                "y27": y27,
                "y28": 0,
                "tot": tot,
                "fin": fin_clean,
                "law": src["law"],
                "min": _detect_ministry_2026(raw_txt),
                "odg": src["odg"],
                "src_id": src["id"],
                "url": src["url"],
            })
    print(f"Parsed {src['id']} ({src['doc']}): +{len(out)} non-DAIT rows (€ {sum(r['tot'] for r in out):,}) | deduped {skipped_dup} already in DAIT")
    return out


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
    dait_2026_rows = []
    dait_2026_rows.extend(parse_dait_all1(os.path.join(PDF_DIR, SOURCES[0]["file"]), SOURCES[0]))
    dait_2026_rows.extend(parse_dait_all2(os.path.join(PDF_DIR, SOURCES[1]["file"]), SOURCES[1]))
    rows.extend(dait_2026_rows)
    rows.extend(parse_dait_898(os.path.join(PDF_DIR, SOURCES[2]["file"]), SOURCES[2]))
    for s_odg in SENATO_ODG_2026:
        rows.extend(parse_senato_odg_2026(os.path.join(PDF_DIR, s_odg["file"]), s_odg, dait_2026_rows))
    for odg_src in CAMERA_ODG_2027:
        rows.extend(parse_camera_odg_2027(os.path.join(PDF_DIR, odg_src["file"]), odg_src))

    # Integrate Manovra 2025 Camera Omnibus OdGs (L. 207/2024 c.898/c.900: Pella 211, Ottaviani 239, 235, 223, etc.)
    omni25_fp = os.path.join(ROOT, "data", "leggi_bilancio", "odg_storici", "omnibus_2025_rows.json")
    if os.path.exists(omni25_fp):
        omni25 = json.load(open(omni25_fp, encoding="utf-8"))
        for idx_o, o in enumerate(omni25, start=1):
            rows.append({
                "n": idx_o,
                "ben": o["ben"],
                "cfs": o.get("cfs") or [],
                "cat": classify_beneficiary(o["ben"]),
                "pr": extract_prov(o["ben"]),
                "y25": int(o.get("y25") or 0),
                "y26": int(o.get("y26") or 0),
                "y27": int(o.get("y27") or 0),
                "tot": int(o.get("tot") or 0),
                "fin": o.get("fin") or "",
                "src_id": o.get("src_id") or "AC2112_omni",
                "law": o.get("law") or "L. 207/2024 c.898 · OdG Camera (Manovra 2025)",
                "act": o.get("act") or "OdG Camera Manovra 2025",
                "odg": o.get("odg") or "",
                "min": o.get("min") or "Fondo c. 898 L. 207/2024",
                "url": o.get("url") or "https://documenti.camera.it/",
            })
        print(f"Integrated {len(omni25)} Manovra 2025 Camera Omnibus OdG rows")

    # Tag each row with its Manovra year (2025 / 2026 / 2027) for customizable Da -> A range filtering!
    for r in rows:
        lw = r.get("law", "")
        if "2027" in lw:
            r["manYr"] = 2027
        elif "199/2025" in lw or "2026" in lw:
            r["manYr"] = 2026
        else:
            r["manYr"] = 2025

    # Cross-check 5x1000 (all 80,610 entities)
    idx5 = load_5x1000_all()

    # Cross-check RUNTS (all 175,130 active + cancelled ETS, GDPR 0-PF)
    runts_map = {}
    runts_gz = os.path.join(ROOT, "app", "runts_175k.json.gz")
    if os.path.exists(runts_gz):
        with gzip.open(runts_gz, "rt", encoding="utf-8") as fz:
            rd = json.load(fz)
        sezs = rd.get("sezioni") or []
        for rr in (rd.get("rows") or []):
            # [cf, rep, nome, sezIdx, com, pr, c5, dtIsc, cancStr]
            runts_map[rr[0]] = {
                "rep": rr[1],
                "sez": sezs[rr[3]] if rr[3] < len(sezs) else "",
                "dt": rr[7] or "",
                "c5": bool(rr[6]),
                "canc": rr[8] or "",
            }
        print(f"Loaded {len(runts_map):,} CFs from official RUNTS registry ({rd.get('updated')})")

    # Cross-check ANAC Radar (entities + suppliers)
    anac_map = {}
    anac = load_js_object(os.path.join(ROOT, "app", "anac_radar.js"), "window.ANAC_RADAR")
    if anac:
        for e in (anac.get("entities") or []):
            cf = str(e.get("cf") or "").strip()
            if cf:
                anac_map[cf] = max(anac_map.get(cf, 0), float(e.get("eur") or e.get("v") or e.get("tot") or 0))
        for s in (anac.get("suppliers") or []):
            cf = str(s.get("cf") or "").strip()
            if cf:
                anac_map[cf] = max(anac_map.get(cf, 0), float(s.get("eur") or s.get("v") or s.get("tot") or 0))

    # Cross-check Donazioni Partiti (PG)
    don_map = {}
    don = load_js_object(os.path.join(ROOT, "app", "donazioni_partiti_anac.js"), "window.DONAZIONI_PARTITI_DATA")
    if don:
        for d in (don.get("anacCross") or []) + (don.get("topDonors") or []):
            cf = str(d.get("anacCf") or d.get("cf") or d.get("piva") or "").strip()
            if cf:
                don_map[cf] = max(don_map.get(cf, 0), float(d.get("donEur") or d.get("tot") or d.get("eur") or 0))

    # Enrich each row
    tot_eur = 0
    cat_counts = {}
    cat_eur = {}
    non_comuni_with_cf = 0
    zero_5x_count = 0
    zero_5x_eur = 0
    matched_5x_count = 0
    high_ratio_count = 0
    runts_matched_count = 0
    runts_neo_count = 0
    runts_canc_count = 0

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
        runts_hit = None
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
            if not is_public and not runts_hit and cf in runts_map:
                runts_hit = runts_map[cf]

        if runts_hit:
            r["runts"] = runts_hit
            runts_matched_count += 1
            if runts_hit.get("canc"):
                runts_canc_count += 1
            elif str(runts_hit.get("dt", "")).startswith(("2025-", "2026-")):
                runts_neo_count += 1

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

    # Compute multi-year recurring beneficiaries ("Abbonati al Tesoretto" across 2025 / 2026 / 2027)
    def _rec_key(r):
        if r.get("cfs"):
            return "CF:" + r["cfs"][0]
        k = re.sub(r"\b(comune\s+di|associazione|fondazione|ets|aps|odv|onlus|parrocchia|diocesi|di|del|della|delle|dei|degli|la|il|lo|le|i|gli)\b", " ", (r.get("ben") or "").lower())
        k = re.sub(r"[^a-z0-9]+", "", k)
        return ("NM:" + k[:26]) if len(k) >= 6 else ""

    rec_grp = {}
    for r in rows:
        rk = _rec_key(r)
        if not rk:
            continue
        g = rec_grp.get(rk)
        if g is None:
            g = {"ben": r["ben"], "cat": r["cat"], "pr": r.get("pr", ""), "cfs": list(r.get("cfs") or []), "years": set(), "cnt": 0, "tot": 0, "eur5": r.get("eur5"), "z5": bool(r.get("z5")), "runts": r.get("runts"), "acts": []}
            rec_grp[rk] = g
        g["years"].add(r["manYr"])
        g["cnt"] += 1
        g["tot"] += r["tot"]
        if not g["cfs"] and r.get("cfs"):
            g["cfs"] = list(r["cfs"])
        if not g["runts"] and r.get("runts"):
            g["runts"] = r["runts"]
        if r.get("eur5") is not None and g["eur5"] is None:
            g["eur5"] = r["eur5"]
        g["acts"].append(f"{r['manYr']}: € {r['tot']:,}".replace(",", "."))

    recurring = [
        {
            "ben": g["ben"], "cat": g["cat"], "pr": g["pr"], "cfs": g["cfs"],
            "years": sorted(g["years"]), "nYears": len(g["years"]), "cnt": g["cnt"],
            "tot": g["tot"], "eur5": g["eur5"], "z5": g["z5"], "runts": g["runts"],
            "acts": g["acts"][:6],
        }
        for g in rec_grp.values()
        if len(g["years"]) >= 2
    ]
    recurring.sort(key=lambda x: (-x["nYears"], -x["tot"]))

    hist_sum_fp = os.path.join(ROOT, "data", "leggi_bilancio", "odg_storici", "summary_2016_2025.json")
    hist_odgs = json.load(open(hist_sum_fp, encoding="utf-8")) if os.path.exists(hist_sum_fp) else {}

    payload = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "summary": {
            "total_rows": len(rows),
            "total_eur": tot_eur,
            "l199_2025_rows": sum(1 for r in rows if "199/2025" in r["law"]),
            "l199_2025_eur": sum(r["tot"] for r in rows if "199/2025" in r["law"]),
            "l207_2024_rows": sum(1 for r in rows if "207/2024" in r["law"]),
            "l207_2024_eur": sum(r["tot"] for r in rows if "207/2024" in r["law"]),
            "manovra_2027_rows": sum(1 for r in rows if "2027" in r["law"]),
            "manovra_2027_eur": sum(r["tot"] for r in rows if "2027" in r["law"]),
            "recurring_multi_year": len(recurring),
            "historical_odg_accolti_2016_2025": hist_odgs.get("totalAccolti", 0),
            "non_comuni_with_cf": non_comuni_with_cf,
            "zero_5x1000_count": zero_5x_count,
            "zero_5x1000_eur": zero_5x_eur,
            "matched_5x1000_count": matched_5x_count,
            "high_ratio_5x_count": high_ratio_count,
            "runts_matched_count": runts_matched_count,
            "runts_neo_count": runts_neo_count,
            "runts_canc_count": runts_canc_count,
            "by_cat": [
                {"cat": k, "n": cat_counts[k], "eur": cat_eur[k]}
                for k in sorted(cat_counts.keys(), key=lambda c: -cat_eur[c])
            ],
        },
        "coverage_note": (
            "Copertura integrata 2016–2027: (1) tutti gli 8 OdG Omnibus accolti dalla Camera sulla Manovra 2027 (A.C. 3174-bis-AR); "
            "(2) tutti i 4 OdG Senato Manovra 2026 (G/1689/137–140/5 = 96,3% del fondo c. 772 su tutti i Ministeri) + DAIT Interno; "
            "(3) OdG Omnibus Camera Manovra 2025 (9/02112-bis-A/211, 239, 235, 223) + DAIT c. 898; "
            "(4) Archivio storico completo di tutti i 1.450 OdG Camera accolti sulle 10 Manovre 2016–2025 (odg_storici_2016_2025.json.gz)."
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
            for s in (SOURCES + SENATO_ODG_2026 + CAMERA_ODG_2027)
        ],
        "recurring": recurring,
        "historicalOdgs": hist_odgs,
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
