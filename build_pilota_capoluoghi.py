"""
Fase 2 — Pilota ad Alta Densita': Roma Capitale + Capoluoghi & Enti Open Data
Estrae e normalizza nello schema canonico unificato (con filtro GDPR 0-CF rigoroso):
  1. Roma Capitale (AT art. 30 ufficiale, Ott-Nov 2025):
     - Concessioni patrimoniali & canoni (1.388 record)
     - Canoni patrimonio disponibile non-ERP (785 record)
     - Beni confiscati alla criminalita' organizzata (15 Municipi)
     - Concessioni demaniali Litorale di Ostia 2025 (PDF tabellare)
     - Fitti passivi istituzionali e altre strutture (indennita' occupazione su contratti scaduti)
  2. Bologna Open Data (atti_di_concessione CSV)
  3. Citta' Metropolitana di Napoli (locazioni attive CSV)
  4. Perugia, Rimini, Regione Puglia (canoni/concessioni Open Data)

Output: data/pilota_comuni/pilota_records.json (pronto per l'unione nel master SQLite & FTS5).
"""
import csv
import io
import json
import os
import re
import ssl
import urllib.request
import zipfile
import xml.etree.ElementTree as ET
import pdfplumber

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PILOTA_DIR = os.path.join(BASE_DIR, "data", "pilota_comuni")
ROMA_DIR = os.path.join(PILOTA_DIR, "roma")
EXTRA_DIR = os.path.join(PILOTA_DIR, "altri_capoluoghi")
os.makedirs(EXTRA_DIR, exist_ok=True)
OUT_JSON = os.path.join(PILOTA_DIR, "pilota_records.json")

CTX = ssl.create_default_context()
UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"

T_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
P_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
EUR_BAD = re.compile(r"[^\d,.\-]")

# Legal-entity markers so we NEVER accidentally expose natural-person names in fitti passivi / concessioni
LEGAL_ENTITY_RE = re.compile(
    r"\b(s\.?r\.?l\.?|s\.?p\.?a\.?|s\.?a\.?s\.?|s\.?n\.?c\.?|s\.?c\.?a\.?r\.?l\.?|s\.?c\.?r\.?l\.?|"
    r"onlus|aps|odv|ets|asd|ssd|fondazione|associazione|cooperativa|coop\.?|consorzio|circolo|"
    r"istituto|ente|azienda|comune|regione|ministero|agenzia|asl|ater|a\.t\.e\.r\.?|fondo|banca|"
    r"immobiliare|societa|società|gruppo|comitato|federazione|unione|parrocchia|diocesi|"
    r"chiesa|ordine|congregazione|croce rossa|caritas|legambiente|arci|acli|uisp|csi|libera|"
    r"r\.t\.i\.|rti|universita|università|teatro|museo|polizia|carabinieri|inps|inail|demanio|"
    r"enel|acea|atac|ama|eur|cassa|poste|ferrovie|rfi|anas|rai|confindustria|confcommercio|"
    r"sindacato|cgil|cisl|uil|partito|movimento|pro loco|centro sociale|centro culturale|"
    r"polisportiva|sportiva|club|stabilimento|bagni|lido|beach|mare|nautica|vela|tennis|calcio|"
    r"basket|nuoto|equitazione|golf|ippica|s\.r\.l\.s\.?|ditta|impresa|gestione|servizi)\b",
    re.I,
)


def parse_num(v):
    s = (v or "").strip()
    if not s:
        return 0.0
    s = EUR_BAD.sub("", s)
    if not s or s in ("-", ".", ","):
        return 0.0
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


def sanitize_name(raw_name, force_pf=False):
    nm = " ".join((raw_name or "").split())
    if not nm or nm.lower() in ("-", "n.d.", "nd", "none", "dato omesso", "in corso di verifica"):
        return "ND", "", "[Non indicato]"
    if force_pf or "persona fisica" in nm.lower() or CF16_RE.search(nm):
        return "PF", "", "[Persona fisica — dato oscurato GDPR]"
    if "persona giuridica" in nm.lower():
        return "PG", "", "Persona Giuridica (denominazione non pubblicata dall'ente)"
    if LEGAL_ENTITY_RE.search(nm):
        return "PG", "", nm[:180]
    # Conservative GDPR rule: if no clear legal-entity marker, mask as private individual/subject
    return "PF", "", "[Soggetto privato — vedi atto ufficiale]"


def read_ods_sheets(path):
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("content.xml"))
    out = {}
    for sh in root.findall(f".//{T_NS}table"):
        name = sh.attrib.get(f"{T_NS}name", "Sheet")
        rows = []
        for tr in sh.findall(f"{T_NS}table-row"):
            cells = []
            for tc in tr.findall(f"{T_NS}table-cell"):
                crep = int(tc.attrib.get(f"{T_NS}number-columns-repeated", "1"))
                txt = " ".join("".join(p.itertext()).strip() for p in tc.findall(f"{P_NS}p")).strip()
                if crep > 30 and not txt:
                    break
                cells.extend([txt] * min(crep, 30))
            while cells and not cells[-1]:
                cells.pop()
            if cells:
                rows.append(cells)
        out[name] = rows
    return out


def make_rec(**kw):
    base = {
        "fonte": "",
        "ente_cf": "",
        "ente_nome": "",
        "tipologia_ente": "Comuni",
        "regione": "",
        "provincia": "",
        "comune": "",
        "categoria": "",
        "tipo_titolo": "",
        "oggetto": "",
        "indirizzo": "",
        "mq": 0.0,
        "sogg_tipo": "PG",
        "beneficiario_cf": "",
        "beneficiario_nome": "",
        "canone_eur": 0.0,
        "data_inizio": "",
        "data_scadenza": "",
        "scaduta": 0,
        "canone_zero": 0,
        "lat": 0.0,
        "lon": 0.0,
        "url_fonte": "",
        "anno": 2025,
    }
    base.update(kw)
    if base["canone_eur"] <= 0:
        base["canone_zero"] = 1
    return base


def parse_roma():
    recs = []
    CF_ROMA = "02438750586"
    URL_PAT = "https://www.comune.roma.it/web/it/amministrazione-trasparente-patrimonio-immobiliare.page"
    URL_CAN = "https://www.comune.roma.it/web/it/amministrazione-trasparente-canoni-di-locazione-o-affitto.page"

    # 1. Concessioni patrimoniali & canoni (Nov 2025)
    p1 = os.path.join(ROMA_DIR, "concessioni_canoni_2025.ods")
    if os.path.exists(p1):
        rows = next(iter(read_ods_sheets(p1).values()))
        hdr = [h.strip().upper() for h in rows[0]]
        ci = {h: i for i, h in enumerate(hdr)}
        def g(r, k):
            i = ci.get(k, -1)
            return r[i].strip() if 0 <= i < len(r) else ""
        for r in rows[1:]:
            if len(r) < 5:
                continue
            ind = " ".join(f"{g(r,'INDIRIZZO')} {g(r,'CIVICO')}".split())
            mun = g(r, "MUNICIPIO")
            if mun:
                ind = f"{ind} ({mun})" if ind else mun
            uso = g(r, "USO") or g(r, "DESTINAZIONE")
            stato = g(r, "STATO")
            dur = g(r, "DURATA CONCESSIONE")
            can = parse_num(g(r, "CANONE/INDENNITA' DI OCCUPAZIONE"))
            mq = parse_num(g(r, "CONSISTENZA (ESPRESSA IN MQ SALVO INDICAZIONE IN MC)"))
            st, bcf, bnm = sanitize_name(g(r, "INTESTATARIO"))
            scaduta = 1 if "scadut" in dur.lower() else 0
            ul = uso.lower()
            cat = "Impianto Sportivo" if any(k in ul for k in ("sport", "palestr", "piscin", "campo")) else "Concessione Immobiliare"
            recs.append(make_rec(
                fonte="ROMA_AT_ART30", ente_cf=CF_ROMA, ente_nome="ROMA CAPITALE",
                regione="LAZIO", provincia="ROMA", comune="Roma",
                categoria=cat, tipo_titolo=f"Concessione ({stato or 'n.d.'} - {dur or 'n.d.'})",
                oggetto=f"{uso} — {g(r,'STRUTTURA CONCEDENTE')}".strip(" —"),
                indirizzo=ind[:180], mq=round(mq, 1),
                sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                canone_eur=round(can, 2), data_scadenza=dur[:40], scaduta=scaduta,
                url_fonte=URL_CAN, anno=2025,
            ))

    # 2. Canoni patrimonio disponibile non-ERP (Nov 2025)
    p2 = os.path.join(ROMA_DIR, "canoni_pat_disponibile_2025.ods")
    if os.path.exists(p2):
        rows = next(iter(read_ods_sheets(p2).values()))
        hdr = [h.strip() for h in rows[0]]
        ci = {h: i for i, h in enumerate(hdr)}
        def g(r, k):
            i = ci.get(k, -1)
            return r[i].strip() if 0 <= i < len(r) else ""
        for r in rows[1:]:
            if len(r) < 10:
                continue
            ind = g(r, "Indirizzo")
            mun = g(r, "Municipio")
            if mun:
                ind = f"{ind} ({mun})" if ind else mun
            can = parse_num(g(r, "Canone Attuale"))
            d_ini = g(r, "Data Inizio contratto")
            d_scad = g(r, "Data Seconda Scadenza") or g(r, "Data Prima Scadenza")
            scad_yr = int(d_scad[-4:]) if len(d_scad) >= 4 and d_scad[-4:].isdigit() else 0
            scaduta = 1 if (1950 <= scad_yr <= 2025 and not g(r, "Data Chiusura contratto")) else 0
            st, bcf, bnm = sanitize_name(g(r, "Locatario"))
            tipo_a = g(r, "Tipo Asset Principale") or g(r, "Gruppo amministrativo")
            recs.append(make_rec(
                fonte="ROMA_AT_ART30", ente_cf=CF_ROMA, ente_nome="ROMA CAPITALE",
                regione="LAZIO", provincia="ROMA", comune="Roma",
                categoria="Locazione Immobiliare", tipo_titolo=f"Locazione Non-ERP ({g(r,'Gruppo amministrativo')})",
                oggetto=f"{tipo_a} (Contratto {g(r,'Cod. contratto')})",
                indirizzo=ind[:180], sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                canone_eur=round(can, 2), data_inizio=d_ini, data_scadenza=d_scad, scaduta=scaduta,
                url_fonte=URL_CAN, anno=2025,
            ))

    # 3. Beni confiscati alle mafie (Ott 2025)
    p3 = os.path.join(ROMA_DIR, "beni_confiscati_2025.ods")
    if os.path.exists(p3):
        sheets = read_ods_sheets(p3)
        for sh_name, rows in sheets.items():
            if not sh_name.lower().startswith("municipio"):
                continue
            hdr_idx = -1
            for idx, r in enumerate(rows[:5]):
                joined = " ".join(r).lower()
                if "toponimo" in joined or "tipologia di bene" in joined:
                    hdr_idx = idx
                    break
            if hdr_idx < 0:
                continue
            hdr = [h.strip().lower() for h in rows[hdr_idx]]
            def find_c(sub):
                for i, h in enumerate(hdr):
                    if sub in h:
                        return i
                return -1
            c_mun = find_c("municipio")
            c_tip = find_c("tipologia")
            c_top = find_c("toponimo")
            c_cons = find_c("consistenza")
            c_dest = find_c("destinazione")
            c_util = find_c("utilizzatore")
            c_atto = find_c("atto")
            for r in rows[hdr_idx + 1:]:
                def gv(c): return r[c].strip() if 0 <= c < len(r) else ""
                tip = gv(c_tip).lstrip("* ")
                top = gv(c_top)
                if not tip and not top:
                    continue
                mun = gv(c_mun) or sh_name.replace("_", " ")
                util = gv(c_util)
                st, bcf, bnm = sanitize_name(util)
                if "avviso" in util.lower() or "in corso" in util.lower() or "disponibil" in util.lower():
                    st, bnm = "PA", util[:160]
                atto = gv(c_atto)
                recs.append(make_rec(
                    fonte="ROMA_BENI_CONFISCATI", ente_cf=CF_ROMA, ente_nome="ROMA CAPITALE",
                    regione="LAZIO", provincia="ROMA", comune="Roma",
                    categoria="Bene Confiscato alle Mafie", tipo_titolo=gv(c_dest) or "Bene confiscato",
                    oggetto=f"{tip} — {gv(c_cons)} {('[' + atto[:110] + ']') if atto else ''}".strip(" —")[:240],
                    indirizzo=f"{top} ({mun})"[:180], sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                    canone_eur=0.0, url_fonte=URL_PAT, anno=2025,
                ))

    # 4. Litorale di Ostia Concessioni 2025 (PDF)
    p4 = os.path.join(ROMA_DIR, "litorale_concessioni_2025.pdf")
    if os.path.exists(p4):
        with pdfplumber.open(p4) as pdf:
            for page in pdf.pages:
                tbl = page.extract_table() or []
                for r in tbl:
                    if not r or len(r) < 7:
                        continue
                    num = (r[0] or "").strip()
                    if not num.isdigit():
                        continue
                    loc = " ".join((r[1] or "").split())
                    tit = " ".join((r[2] or "").split())
                    den = " ".join((r[3] or "").split())
                    tip = " ".join((r[4] or "").split())
                    scad = " ".join((r[6] or "").split())
                    mq = parse_num(r[7] if len(r) > 7 else "")
                    st, bcf, bnm = sanitize_name(tit)
                    scaduta = 1 if any(k in scad.lower() for k in ("scadut", "demolit", "chiuso", "2023", "2024", "decad")) else 0
                    recs.append(make_rec(
                        fonte="ROMA_LITORALE_2025", ente_cf=CF_ROMA, ente_nome="ROMA CAPITALE (Municipio X — Ostia)",
                        regione="LAZIO", provincia="ROMA", comune="Roma",
                        categoria="Concessione Demaniale Marittima", tipo_titolo=f"Concessione Litorale ({tip})",
                        oggetto=f"{den} — Conc. {(r[5] or '').strip()}",
                        indirizzo=f"{loc} (Ostia Lido - Municipio X)"[:180], mq=round(mq, 1),
                        sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                        canone_eur=0.0, data_scadenza=scad[:40], scaduta=scaduta,
                        url_fonte=URL_PAT, anno=2025,
                    ))

    # 5. Fitti passivi (istituzionali + altre strutture) — strict GDPR filter on private landlords!
    for fn, label in [
        ("fitti_passivi_istituzionali.ods", "Fitto Passivo Istituzionale"),
        ("fitti_passivi_altre_strutture.ods", "Fitto Passivo Altre Strutture"),
    ]:
        pf = os.path.join(ROMA_DIR, fn)
        if not os.path.exists(pf):
            continue
        for sh_name, rows in read_ods_sheets(pf).items():
            if "totale" in sh_name.lower():
                continue
            hdr_idx = -1
            for idx, r in enumerate(rows[:4]):
                if any("locatore" in c.lower() for c in r):
                    hdr_idx = idx
                    break
            if hdr_idx < 0:
                continue
            last_loc = ""
            for r in rows[hdr_idx + 1:]:
                if len(r) < 9:
                    continue
                if any(r[0].strip().lower().startswith(x) for x in ("totale", "subtotale")):
                    continue
                locatore = r[0].strip() or last_loc
                if r[0].strip():
                    last_loc = r[0].strip()
                ind = r[1].strip()
                if not ind:
                    continue
                ctr = r[2].strip()
                d_ini = r[3].strip()
                d_scad = r[4].strip()
                indenn = r[5].strip().upper()
                uso = r[6].strip()
                mq = parse_num(r[7])
                imp = parse_num(r[8])
                if imp <= 0 and not uso:
                    continue
                st, bcf, bnm = sanitize_name(locatore)
                scaduta = 1 if (indenn == "SI" or "disdetta" in d_scad.lower()) else 0
                recs.append(make_rec(
                    fonte="ROMA_FITTI_PASSIVI", ente_cf=CF_ROMA, ente_nome="ROMA CAPITALE",
                    regione="LAZIO", provincia="ROMA", comune="Roma",
                    categoria="Fitto Passivo PA", tipo_titolo=f"{label}{' (Indennità occupazione!)' if indenn=='SI' else ''}",
                    oggetto=f"{sh_name.replace('_',' ').title()} — {uso} ({ctr})"[:240],
                    indirizzo=ind[:180], mq=round(mq, 1),
                    sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                    canone_eur=round(imp, 2), data_inizio=d_ini, data_scadenza=d_scad, scaduta=scaduta,
                    url_fonte=URL_CAN, anno=2025,
                ))
    return recs


def fetch_csv(url, dest_name):
    dest = os.path.join(EXTRA_DIR, dest_name)
    if not os.path.exists(dest):
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=25, context=CTX) as r, open(dest, "wb") as f:
            f.write(r.read())
    return dest


def parse_bologna():
    recs = []
    try:
        p = fetch_csv(
            "https://opendata.comune.bologna.it/api/v2/catalog/datasets/atti_di_concessione/exports/csv?use_labels=true",
            "bologna_atti_concessione.csv",
        )
        with open(p, encoding="utf-8-sig", errors="replace", newline="") as f:
            first = f.readline()
            sep = ";" if first.count(";") >= first.count(",") else ","
            f.seek(0)
            r = csv.DictReader(f, delimiter=sep)
            cols = r.fieldnames or []
            print(f"  Bologna atti_di_concessione cols: {cols[:10]}")
            for row in r:
                ben = (row.get("Beneficiario") or "").strip()
                piva = (row.get("Partita Iva") or "").strip().upper()
                cf_b = (row.get("Codice Fiscale") or "").strip().upper()
                imp = parse_num(row.get("Importo (Euro)"))
                ogg = (row.get("Oggetto") or "").strip()
                ufficio = (row.get("Settore/Dipartimento/Area") or "").strip()
                anno_s = (row.get("Anno Pg") or row.get("Prov. concessione: Anno") or "").strip()
                link_det = (row.get("Prov. concessione: Link doc. determina pubblica") or "").strip()
                tipo_rap = (row.get("Tipo rapporto") or "Atto di concessione art. 26").strip()
                yr = int(anno_s) if anno_s.isdigit() and 2010 <= int(anno_s) <= 2026 else 2024

                # Strict GDPR check: 11-digit PIVA/CF -> legal entity (PG); CF16 -> mask!
                clean_cf = ""
                if piva.isdigit() and 8 <= len(piva) <= 11:
                    clean_cf = piva.zfill(11)
                elif cf_b.isdigit() and 8 <= len(cf_b) <= 11:
                    clean_cf = cf_b.zfill(11)

                if ben.lower() in ("beneficiari vari", "vari", "diversi", ""):
                    st, bcf, bnm = "ND", "", "Beneficiari vari (elenco cumulativo)"
                elif CF16_RE.search(cf_b) or CF16_RE.search(piva) or CF16_RE.search(ben):
                    st, bcf, bnm = "PF", "", "[Persona fisica — dato oscurato GDPR]"
                elif clean_cf:
                    st, bcf, bnm = "PG", clean_cf, ben[:180]
                else:
                    st, bcf, bnm = sanitize_name(ben)

                recs.append(make_rec(
                    fonte="BOLOGNA_OPENDATA", ente_cf="01232710374", ente_nome="COMUNE DI BOLOGNA",
                    regione="EMILIA-ROMAGNA", provincia="BOLOGNA", comune="Bologna",
                    categoria="Sovvenzione / Concessione AT", tipo_titolo=tipo_rap[:60],
                    oggetto=f"{ogg} ({ufficio})".strip(" ()")[:240],
                    sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                    canone_eur=round(imp, 2), data_inizio=str(yr),
                    url_fonte=link_det if link_det.startswith("http") else "https://opendata.comune.bologna.it/explore/dataset/atti_di_concessione/",
                    anno=yr,
                ))
    except Exception as e:
        print(f"  Bologna ERR: {e}")
    return recs


def parse_napoli_cm():
    recs = []
    try:
        p = fetch_csv(
            "https://dati.cittametropolitana.na.it/dataset/8a9a1747-9e9a-45c0-bd1e-ff00bb99ac14/resource/015b7ac1-10cc-47ad-aa96-edbb412b5862/download/immobili-locazione-attiva-31.12.22.csv",
            "napoli_cm_locazioni.csv",
        )
        with open(p, encoding="latin-1", errors="replace", newline="") as f:
            first = f.readline()
            sep = ";" if first.count(";") >= first.count(",") else ","
            f.seek(0)
            r = csv.DictReader(f, delimiter=sep)
            cols = r.fieldnames or []
            print(f"  Napoli CM cols: {cols[:10]}")
            for row in r:
                vals = [v.strip() for v in row.values() if v]
                if not vals:
                    continue
                def findv(*keys):
                    for k in keys:
                        for c in cols:
                            if k in c.lower():
                                v = (row.get(c) or "").strip()
                                if v:
                                    return v
                    return ""
                ind = findv("ubicaz", "indirizz", "immobil", "comune")
                can = parse_num(findv("canone", "importo", "annuo"))
                ben = findv("conduttore", "locatario", "concessionario", "soggetto")
                d_scad = findv("scadenza", "fine")
                st, bcf, bnm = sanitize_name(ben)
                recs.append(make_rec(
                    fonte="NAPOLI_CM_OPENDATA", ente_cf="01263370635", ente_nome="CITTÀ METROPOLITANA DI NAPOLI",
                    tipologia_ente="Citta' Metropolitane e Province",
                    regione="CAMPANIA", provincia="NAPOLI", comune="Napoli",
                    categoria="Locazione Immobiliare", tipo_titolo="Locazione attiva",
                    oggetto=findv("uso", "destinazione", "tipologia", "descrizione")[:220] or "Immobile in locazione attiva",
                    indirizzo=ind[:180], sogg_tipo=st, beneficiario_cf=bcf, beneficiario_nome=bnm,
                    canone_eur=round(can, 2), data_scadenza=d_scad[:30],
                    url_fonte="https://dati.cittametropolitana.na.it/dataset/8a9a1747-9e9a-45c0-bd1e-ff00bb99ac14",
                    anno=2022,
                ))
    except Exception as e:
        print(f"  Napoli CM ERR: {e}")
    return recs


def main():
    all_recs = []
    roma = parse_roma()
    print(f"Roma Capitale parsed: {len(roma):,} records")
    all_recs.extend(roma)

    bo = parse_bologna()
    print(f"Bologna Open Data parsed: {len(bo):,} records")
    all_recs.extend(bo)

    na = parse_napoli_cm()
    print(f"Napoli CM Open Data parsed: {len(na):,} records")
    all_recs.extend(na)

    # GDPR 0-CF16 audit
    leaks = 0
    for rec in all_recs:
        if CF16_RE.search(rec["beneficiario_cf"] or "") or CF16_RE.search(rec["beneficiario_nome"] or ""):
            leaks += 1
    assert leaks == 0, f"GDPR LEAK in pilota: {leaks}"

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(all_recs, f, ensure_ascii=False)
    print(f"Saved {len(all_recs):,} pilota records to {OUT_JSON} (GDPR leaks=0)")

    # Breakdown by fonte
    from collections import Counter
    print("By fonte:", Counter(r["fonte"] for r in all_recs).most_common())
    print("By sogg_tipo:", Counter(r["sogg_tipo"] for r in all_recs).most_common())


if __name__ == "__main__":
    main()
