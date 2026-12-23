"""
Importer Universale per i file scaricati manualmente dall'utente in data/manual_import/<COMUNE>_<CF>/.
Supporta .csv, .ods, .xlsx, .pdf (con estrazione tabelle/testo) e applica filtro GDPR 0-CF rigoroso.
Salva i record estratti in data/manual_import/manual_records.json pronto per l'integrazione nei build FTS5.
"""
import csv
import glob
import io
import json
import os
import re
import time
import zipfile
import xml.etree.ElementTree as ET
from pypdf import PdfReader

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
IN_DIR = os.path.join(BASE_DIR, "data", "manual_import")
OUT_JSON = os.path.join(IN_DIR, "manual_records.json")

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
EUR_BAD = re.compile(r"[^\d,.\-]")
LEGAL_RE = re.compile(
    r"\b(s\.?r\.?l\.?|s\.?p\.?a\.?|s\.?a\.?s\.?|s\.?n\.?c\.?|onlus|aps|odv|ets|asd|ssd|"
    r"fondazione|associazione|cooperativa|coop\.?|consorzio|circolo|istituto|ente|azienda|"
    r"comune|regione|ministero|agenzia|asl|ater|immobiliare|societa|società|comitato|"
    r"federazione|parrocchia|pro loco|polisportiva|club|stabilimento|lido|ditta|impresa)\b",
    re.I,
)
T_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
P_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"


def scrub(s):
    if not s:
        return ""
    return " ".join(CF16_RE.sub("[CF-OSCURATO]", str(s)).split())


def parse_num(v):
    s = EUR_BAD.sub("", str(v or "").strip())
    if not s or s in ("-", ".", ","):
        return 0.0
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".") if s.rfind(",") > s.rfind(".") else s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


def sanitize_ben(raw):
    nm = scrub(raw)
    if not nm or nm.lower() in ("-", "n.d.", "nd", "none"):
        return "ND", "[Non indicato]"
    if "[CF-OSCURATO]" in nm or "persona fisica" in nm.lower():
        return "PF", "[Persona fisica — dato oscurato GDPR]"
    if LEGAL_RE.search(nm):
        return "PG", nm[:180]
    return "PF", "[Soggetto privato — vedi documento originale]"


def read_ods(path):
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("content.xml"))
    rows = []
    for sh in root.findall(f".//{T_NS}table"):
        for tr in sh.findall(f"{T_NS}table-row"):
            cells = []
            for tc in tr.findall(f"{T_NS}table-cell"):
                crep = int(tc.attrib.get(f"{T_NS}number-columns-repeated", "1"))
                txt = " ".join("".join(p.itertext()).strip() for p in tc.findall(f"{P_NS}p")).strip()
                if crep > 25 and not txt:
                    break
                cells.extend([txt] * min(crep, 25))
            while cells and not cells[-1]:
                cells.pop()
            if cells:
                rows.append(cells)
    return rows


def read_xlsx(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    rows = []
    for ws in wb.worksheets:
        for r in ws.iter_rows(values_only=True):
            vals = ["" if v is None else str(v).strip() for v in r]
            if any(vals):
                rows.append(vals)
    wb.close()
    return rows


def read_csv_file(path):
    raw = open(path, "rb").read()
    txt = raw.decode("utf-8-sig", errors="replace")
    if "\ufffd" in txt[:1000]:
        txt = raw.decode("latin-1", errors="replace")
    first = txt.splitlines()[0] if txt else ""
    sep = ";" if first.count(";") >= first.count(",") else ","
    return list(csv.reader(io.StringIO(txt, newline=""), delimiter=sep))


def parse_folder(folder_path):
    base = os.path.basename(folder_path)
    m = re.match(r"^(.+)_(\d{8,11})$", base)
    ente_nome = m.group(1).replace("_", " ").strip() if m else base
    ente_cf = m.group(2).zfill(11) if m else ""
    records = []

    for fn in sorted(os.listdir(folder_path)):
        fp = os.path.join(folder_path, fn)
        if not os.path.isfile(fp) or fn.startswith(".") or fn == "Comuni_Da_Verificare_Manualmente.xlsx":
            continue
        ext = os.path.splitext(fn)[1].lower()
        if ext in (".csv", ".ods", ".xlsx"):
            rows = read_csv_file(fp) if ext == ".csv" else (read_ods(fp) if ext == ".ods" else read_xlsx(fp))
            if len(rows) < 2:
                continue
            hdr = [c.lower() for c in rows[0]]
            for rw in rows[1:]:
                if not any(rw):
                    continue
                d = dict(zip(hdr, rw))
                ogg = scrub(" | ".join(f"{k}: {v}" for k, v in d.items() if v and len(str(v)) < 120))[:260]
                can = 0.0
                ben_raw = ""
                for k, v in d.items():
                    if any(w in k for w in ("canone", "importo", "contribut", "valore")) and can == 0:
                        can = parse_num(v)
                    if any(w in k for w in ("benefic", "concess", "locatar", "gestor", "sogg", "ditta", "intestat")) and not ben_raw:
                        ben_raw = str(v)
                st, bnm = sanitize_ben(ben_raw)
                records.append({
                    "fonte": "MANUAL_IMPORT",
                    "ente_cf": ente_cf,
                    "ente_nome": ente_nome,
                    "file": fn,
                    "oggetto": ogg,
                    "sogg_tipo": st,
                    "beneficiario_nome": bnm,
                    "importo_eur": round(can, 2),
                    "imported_at": time.strftime("%Y-%m-%d"),
                })
        elif ext == ".pdf":
            try:
                reader = PdfReader(fp)
                txt = scrub(" ".join((pg.extract_text() or "") for pg in reader.pages[:8]))[:3000]
                records.append({
                    "fonte": "MANUAL_IMPORT_PDF",
                    "ente_cf": ente_cf,
                    "ente_nome": ente_nome,
                    "file": fn,
                    "oggetto": f"{fn} — {txt[:260]}",
                    "sogg_tipo": "ND",
                    "beneficiario_nome": "[Vedi PDF originale]",
                    "importo_eur": 0.0,
                    "imported_at": time.strftime("%Y-%m-%d"),
                })
            except Exception as e:
                print(f"  [WARN] PDF {fn}: {e}")
    return records


def main():
    os.makedirs(IN_DIR, exist_ok=True)
    all_recs = []
    for entry in sorted(os.listdir(IN_DIR)):
        p = os.path.join(IN_DIR, entry)
        if os.path.isdir(p):
            recs = parse_folder(p)
            if recs:
                print(f"  {entry}: {len(recs):,} records extracted")
                all_recs.extend(recs)
    # GDPR 0-CF16 audit
    for r in all_recs:
        assert not CF16_RE.search(r["oggetto"] or ""), "CF16 leak in oggetto"
        assert not CF16_RE.search(r["beneficiario_nome"] or ""), "CF16 leak in beneficiario"
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(all_recs, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(all_recs):,} manual records to {OUT_JSON} (GDPR leaks=0)")


if __name__ == "__main__":
    main()
