"""
Parsa TUTTI i 1.655 Ordini del Giorno Camera scaricati sulle 10 Manovre 2016–2025:
  1. Estrae i sub-beneficiari dei maxi-OdG Omnibus della Manovra 2025 (L. 207/2024 c.898/c.900:
     Pella 211, Ottaviani 239, 235, 223, ecc.) in data/leggi_bilancio/odg_storici/omnibus_2025_rows.json
     per l'integrazione in build_tesoretto_odg.py (con incrocio 5x1000, RUNTS 175k & Abbonati multi-anno!).
  2. Costruisce l'archivio storico integrale 2016–2025 di TUTTI gli OdG Camera accolti:
     - app/odg_storici_2016_2025.json.gz (tutti i ~1.450 OdG accolti con firmatario, gruppo, anno, importi, testo)
     - data/leggi_bilancio/odg_storici/summary_2016_2025.json (statistiche per anno, per gruppo, top 150)

GDPR Gate: 0 CF16 (i firmatari sono parlamentari in carica che firmano atti legislativi pubblici).
"""
import gzip
import json
import os
import re
import time
from collections import Counter, defaultdict
from bs4 import BeautifulSoup

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
ODG_DIR = os.path.join(BASE, "data", "leggi_bilancio", "odg_storici")
MAN_FP = os.path.join(ODG_DIR, "manifest.json")
OUT_GZ = os.path.join(APP_DIR, "odg_storici_2016_2025.json.gz")
OUT_OMNI25 = os.path.join(ODG_DIR, "omnibus_2025_rows.json")
OUT_SUM = os.path.join(ODG_DIR, "summary_2016_2025.json")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
CF11_RE = re.compile(r"\b(\d{11})\b")

AMT_MLN_RE = re.compile(r"(\d[\d.]*(?:,\d+)?)\s*(milioni|milione|miliardi|miliardo|mila)\s+di\s+euro", re.I)
AMT_EUR_RE = re.compile(r"(?:euro|€)\s*(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{4,9})|(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?)\s*(?:euro|€)", re.I)

GOV_BY_YR = {
    2016: "Renzi", 2017: "Gentiloni", 2018: "Gentiloni",
    2019: "Conte I", 2020: "Conte II", 2021: "Conte II",
    2022: "Draghi", 2023: "Meloni", 2024: "Meloni", 2025: "Meloni",
}


def parse_num_it(s):
    s = str(s or "").strip()
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    elif s.count(".") >= 1 and len(s.split(".")[-1]) == 3:
        s = s.replace(".", "")
    try:
        return float(s)
    except Exception:
        return 0.0


def extract_amounts(txt):
    amts = []
    for m in AMT_MLN_RE.finditer(txt):
        v = parse_num_it(m.group(1))
        u = m.group(2).lower()
        if "miliard" in u:
            v *= 1e9
        elif "milion" in u:
            v *= 1e6
        elif "mila" in u:
            v *= 1e3
        if 1000 <= v <= 1e10:
            amts.append(v)
    for m in AMT_EUR_RE.finditer(txt):
        v = parse_num_it(m.group(1) or m.group(2))
        if 1000 <= v <= 5e8:
            amts.append(v)
    return amts


def extract_tab1_text(html):
    m1 = re.search(r'<div[^>]+id="tab1"[^>]*>', html, re.I)
    m2 = re.search(r'<div[^>]+id="tab2"[^>]*>', html, re.I)
    if m1:
        end = m2.start() if (m2 and m2.start() > m1.start()) else len(html)
        part = html[m1.start():end]
    else:
        part = html
    return " ".join(BeautifulSoup(part, "html.parser").get_text(" ").split())


def extract_meta(full_txt, doc_id):
    # Primo firmatario & Gruppo
    firm = ""
    grp = ""
    m_f = re.search(r"Primo\s+firmatario:\s*([A-ZÀ-Ü'\s\-]{3,50}?)\s+Gruppo:\s*([A-ZÀ-Ü0-9'\s\-\(\)\.]{2,65}?)\s+Data\s+firma", full_txt)
    if m_f:
        firm = " ".join(m_f.group(1).split()).title()
        grp = " ".join(m_f.group(2).split())
    else:
        m_f2 = re.search(r"presentato\s+da\s+([A-ZÀ-Üa-zà-ü'\s\-]{3,45}?)\s+(?:testo|il|mercoledì|giovedì|venerdì|sabato|domenica|lunedì|martedì)", full_txt, re.I)
        if m_f2:
            firm = " ".join(m_f2.group(1).split())
    m_dt = re.search(r"Data\s+firma:\s*(\d{2}/\d{2}/\d{4})|Seduta.*?del\s+(\d{2}/\d{2}/\d{4})", full_txt)
    dt = (m_dt.group(1) or m_dt.group(2)) if m_dt else ""
    # Normalize short party label
    gu = grp.upper()
    if "FRATELLI" in gu: grp_short = "Fratelli d'Italia"
    elif "LEGA" in gu: grp_short = "Lega"
    elif "FORZA ITALIA" in gu: grp_short = "Forza Italia"
    elif "PARTITO DEMOCRATICO" in gu or gu == "PD": grp_short = "Partito Democratico"
    elif "5 STELLE" in gu or "CINQUE STELLE" in gu or "M5S" in gu: grp_short = "Movimento 5 Stelle"
    elif "NOI MODERATI" in gu: grp_short = "Noi Moderati"
    elif "AZIONE" in gu or "ITALIA VIVA" in gu: grp_short = "Azione / Italia Viva"
    elif "VERDI" in gu or "SINISTRA" in gu: grp_short = "AVS / Sinistra"
    elif "MISTO" in gu: grp_short = "Gruppo Misto"
    else: grp_short = grp[:38] if grp else "Parlamentare"
    return firm[:55], grp_short, dt


def parse_omnibus_2025_items(doc_id, leg, firm, grp, tab1_txt, url):
    """Extract individual grant rows from Manovra 2025 Omnibus OdGs (comma 898 / comma 900)."""
    idx = tab1_txt.lower().find("impegna il governo")
    if idx < 0:
        return []
    body = tab1_txt[idx:]
    # Split on numbered/lettered items like "a) prevedere...", "b) prevedere...", "1) 0,15 milioni...", "2) ..."
    chunks = re.split(r"(?:^|[\s;])((?:\d{1,3}|[a-z]{1,2})\)\s+)", body)
    items = []
    # Recombine delimiter + chunk text
    segs = []
    for i in range(1, len(chunks) - 1, 2):
        segs.append((chunks[i].strip(), chunks[i + 1].strip()))
    for lbl, seg in segs:
        if len(seg) < 25 or "euro" not in seg.lower():
            continue
        # Parse annual tranches for 2025, 2026, 2027
        y25 = y26 = y27 = 0
        # Pattern: "<num> milioni/mila di euro per l'anno 202X" or "per il 202X"
        for m in re.finditer(r"(\d[\d.]*(?:,\d+)?)\s*(milioni|milione|mila)\s+di\s+euro[^.;]{0,45}?(202[567])", seg, re.I):
            v = parse_num_it(m.group(1)) * (1e6 if "milion" in m.group(2).lower() else 1e3)
            y = int(m.group(3))
            if y == 2025: y25 += int(round(v))
            elif y == 2026: y26 += int(round(v))
            elif y == 2027: y27 += int(round(v))
        for m in re.finditer(r"(?:euro|€)\s*(\d{1,3}(?:\.\d{3})+)[^.;]{0,45}?(202[567])", seg, re.I):
            v = parse_num_it(m.group(1))
            y = int(m.group(2))
            if y == 2025: y25 += int(round(v))
            elif y == 2026: y26 += int(round(v))
            elif y == 2027: y27 += int(round(v))
        tot = y25 + y26 + y27
        if tot == 0:
            amts = extract_amounts(seg)
            if not amts:
                continue
            tot = int(round(sum(amts[:3])))
            y25 = tot
        if tot < 5000 or tot > 100_000_000:
            continue
        # Extract named beneficiary
        ben = ""
        for rx in (
            r"(?:in\s+favore\s+d(?:ell['’]|el|ella|ei|egli|elle|i)\s+|a\s+favore\s+d(?:ell['’]|el|ella|ei|egli|elle|i)\s+|contributo\s+al\s+|contributo\s+alla\s+|contributo\s+all['’]\s*|assegnare\s+al\s+|destinare\s+al\s+)([A-ZÀ-Ü][A-Za-zÀ-ÿ0-9'’\-\.\(\)\s–]{3,95}?)(?=\s+(?:finalizzat|per\s+l['’]|per\s+il|per\s+la|per\s+gli|a\s+titolo|al\s+fine|volto|destinat|con\s+sede|che\s+)|[;:]|$)",
            r"\b((?:Comune\s+di|Fondazione|Associazione|Parrocchia|Diocesi|Istituto|Ente|Universit[àa]|Ospedale|Consorzio|Cooperativa|Pro\s*Loco|Teatro|Museo|Accademia|Provincia\s+di|Citt[àa]\s+metropolitana\s+di)\s+[A-ZÀ-Üa-zà-ÿ0-9'’\-\.\(\)\s]{3,85}?)(?=\s+(?:finalizzat|per\s+l['’]|per\s+il|per\s+la|a\s+titolo|al\s+fine)|[,;:]|$)",
        ):
            mb = re.search(rx, seg, re.I)
            if mb:
                ben = " ".join(mb.group(1).split()).strip(" ,.;:()–-")
                break
        if not ben or len(ben) < 4:
            continue
        if ben[0].islower():
            ben = ben[0].upper() + ben[1:]
        cfs = [c for c in CF11_RE.findall(seg) if not c.startswith("202")]
        clean_seg = CF16_RE.sub("", seg)[:240]
        if CF16_RE.search(ben):
            continue
        items.append({
            "ben": ben[:140],
            "cfs": list(dict.fromkeys(cfs)),
            "y25": y25, "y26": y26, "y27": y27, "tot": tot,
            "fin": clean_seg,
            "odg": f"{doc_id} · {firm} ({grp})" if firm else doc_id,
            "law": "L. 207/2024 c.898 · OdG Camera (Manovra 2025)",
            "act": f"OdG Camera {doc_id} (Accolto 20/12/2024) · {firm} ({grp})",
            "min": "Fondo c. 898 / 900 L. 207/2024 (Tutti i Ministeri)",
            "url": url,
            "src_id": f"AC2112_{doc_id.split('/')[-1]}",
        })
    return items


def main():
    t0 = time.time()
    man = json.load(open(MAN_FP, encoding="utf-8"))
    hist_odgs = []
    omni_2025_rows = []
    by_yr = defaultdict(lambda: {"yr": 0, "gov": "", "accolti": 0, "withEur": 0, "sumMaxEur": 0.0})
    by_grp = Counter()

    for m in man:
        if not m.get("accolto"):
            continue
        fp = os.path.join(ODG_DIR, m["file"])
        if not os.path.exists(fp):
            continue
        raw_html = open(fp, encoding="utf-8", errors="ignore").read()
        full_txt = " ".join(BeautifulSoup(raw_html, "html.parser").get_text(" ").split())
        tab1_txt = extract_tab1_text(raw_html)
        doc_id = m["doc_id"]
        yr = int(m["yr"])
        leg = int(m["leg"])
        url = f"https://documenti.camera.it/apps/CommonServices/getDocumento.ashx?sezione=lavori&idLegislatura={leg}&tipoDoc=odg&idDocumento={doc_id}&http_referer=null"
        firm, grp, dt = extract_meta(full_txt, doc_id)

        # Extract impegno text
        idx_imp = tab1_txt.lower().find("impegna il governo")
        imp_txt = tab1_txt[idx_imp:idx_imp + 380] if idx_imp >= 0 else tab1_txt[:340]
        imp_txt = CF16_RE.sub("", imp_txt).strip()
        amts = extract_amounts(tab1_txt[idx_imp:] if idx_imp >= 0 else tab1_txt)
        max_eur = round(max(amts), 0) if amts else 0
        sum_eur = round(sum(amts), 0) if amts else 0

        hist_odgs.append({
            "yr": yr,
            "gov": GOV_BY_YR.get(yr, ""),
            "leg": leg,
            "doc": doc_id,
            "dt": dt,
            "firm": firm,
            "grp": grp,
            "maxEur": int(max_eur),
            "sumEur": int(sum_eur),
            "nAmts": len(amts),
            "obj": imp_txt[:240],
            "url": url,
        })
        by_yr[yr]["yr"] = yr
        by_yr[yr]["gov"] = GOV_BY_YR.get(yr, "")
        by_yr[yr]["accolti"] += 1
        if amts:
            by_yr[yr]["withEur"] += 1
            by_yr[yr]["sumMaxEur"] += max_eur
        by_grp[grp] += 1

        # Parse Manovra 2025 Omnibus OdGs (comma 898 / 900 or >= 6 euro mentions)
        if yr == 2025 and (len(amts) >= 5 or "898" in tab1_txt or "900" in tab1_txt):
            sub_items = parse_omnibus_2025_items(doc_id, leg, firm, grp, tab1_txt, url)
            omni_2025_rows.extend(sub_items)

    hist_odgs.sort(key=lambda x: (-x["yr"], -x["sumEur"], x["doc"]))

    gz_raw = json.dumps({
        "updated": time.strftime("%Y-%m-%d"),
        "span": "2016–2025",
        "total": len(hist_odgs),
        "rows": hist_odgs,
    }, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR CF16 leak in odg_storici_2016_2025.json.gz!"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as fh:
        fh.write(gz_raw)

    open(OUT_OMNI25, "w", encoding="utf-8").write(json.dumps(omni_2025_rows, ensure_ascii=False, indent=2))
    summary = {
        "totalAccolti": len(hist_odgs),
        "withEur": sum(1 for x in hist_odgs if x["nAmts"] > 0),
        "omni2025Rows": len(omni_2025_rows),
        "byYear": [
            {"yr": k, "gov": v["gov"], "accolti": v["accolti"], "withEur": v["withEur"], "sumMaxEur": round(v["sumMaxEur"], 0)}
            for k, v in sorted(by_yr.items())
        ],
        "byGruppo": [{"grp": k, "cnt": v} for k, v in by_grp.most_common(15)],
        "topRecent": hist_odgs[:120],
    }
    open(OUT_SUM, "w", encoding="utf-8").write(json.dumps(summary, ensure_ascii=False, indent=2))

    print(f"\n=== ODG STORICI 2016–2025 BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Total Camera OdGs Accolti (2016–2025): {len(hist_odgs):,} ({summary['withEur']} con importi €)")
    print(f"  Manovra 2025 Omnibus sub-beneficiaries extracted: {len(omni_2025_rows):,} (tot € {sum(x['tot'] for x in omni_2025_rows)/1e6:.2f}M)")
    print(f"  app/odg_storici_2016_2025.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB")
    for y in summary["byYear"]:
        print(f"    {y['yr']} ({y['gov']:9s}): {y['accolti']:3d} accolti ({y['withEur']:3d} con €)")


if __name__ == "__main__":
    main()
