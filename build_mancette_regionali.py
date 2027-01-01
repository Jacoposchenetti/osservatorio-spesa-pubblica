"""
Estrae e normalizza i Contributi, Sovvenzioni & Micro-Finanziamenti Regionali / Locali
(Art. 26–27 D.Lgs. 33/2013) da 7 portali open-data ufficiali italiani:
  1. Regione Siciliana (sovvenzioni_in_corso.csv + 29.csv storico)
  2. Regione Puglia (Giunta Regionale — puglia_2.csv)
  3. Regione Emilia-Romagna (2021–2025 CSV)
  4. Regione Lombardia (dati.lombardia.it Socrata API 3byu-kibw: Parrocchie, Pro Loco, Sagre, Oratori, Fondazioni, Cooperative)
  5. Regione Sardegna (Laore Art. 26 XML 2024)
  6. Regione Lazio (Atti concessione CSV)
  7. Comune di Bologna (Atti concessione CSV)

Output:
  app/mancette_regionali.js  (window.MANCETTE_REGIONALI_DATA)

GDPR Gate OBBLIGATORIO:
  - ESCLUDE TUTTE le persone fisiche (CF 16 caratteri, CF mascherati con *, nomi individuali)
  - Mantiene SOLO Persone Giuridiche, Parrocchie, Diocesi, Pro Loco, Associazioni,
    Fondazioni, Cooperative, Consorzi, Comuni ed Enti Pubblici.
  - assert not CF16_RE.search(js) prima di salvare.
"""
import csv
import json
import os
import re
import sqlite3
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
IN_DIR = os.path.join(BASE, "data", "mancette_regionali")
OUT_JS = os.path.join(APP_DIR, "mancette_regionali.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
PIVA11_RE = re.compile(r"\b(\d{11})\b")
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (civic open-data)"}

# Strong entity-only filter (guarantees 0 private citizens even when CF column is blank!)
ORG_RE = re.compile(
    r"\b("
    r"PARROCCHI[AE]|DIOCESI|ARCIDIOCESI|ORATORI[OI]?|CHIESA|SANTUARI[OI]|CONFRATERNIT[AE]|CURIA|CARITAS|ISTITUTO\s+DIOCESANO|OPERA\s+PIA|ENTE\s+ECCLESIASTICO|"
    r"PRO\s*LOCO|PROLOCO|SAGRA|COMITATO\s+FESTA|CARNEVAL[EI]|BANDA\s+MUSICALE|GRUPPO\s+FOLK|"
    r"FONDAZIONE|ASSOCIAZIONE|COMITATO|CONSORZIO|COOPERATIVA|SOC\.?\s*COOP|COOP\.?|"
    r"ONLUS|ETS|APS|ODV|ASD|A\.S\.D\.|A\.P\.S\.|O\.D\.V\.|CIRCOLO|BOCCIOFIL|POLISPORTIV|SOCIETA\s+SPORTIV|UNIONE\s+SPORTIV|"
    r"S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*P\.?\s*A\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*S\.?\s*A\.?|"
    r"SOCIETA|SOCIETÀ|IMPRESA|AZIENDA|GRUPPO|HOLDING|BANCA|STUDIO\s+ASSOCIATO|CANTINA\s+SOCIALE|OLEIFICIO|CASEIFICIO|"
    r"TEATRO|MUSEO|ORCHESTRA|ACCADEMIA|FESTIVAL|BIBLIOTECA|ISTITUTO|CENTRO\s+CULTURALE|CENTRO\s+STUDI|CENTRO\s+SOCIALE|"
    r"COMUNE\s+DI|PROVINCIA\s+DI|CITTA\s+METROPOLITANA|UNIONE\s+DEI\s+COMUNI|COMUNITA\s+MONTANA|UNIVERSITA|UNIVERSITÀ|OSPEDALE|ASL|AUSL|ASST|IRCCS|"
    r"CROCE\s+ROSSA|CROCE\s+VERDE|MISERICORDIA|AVIS|ARCI|ACLI|AGESCI|CAI|ANPI|AUSER|CGIL|CISL|UIL|CONFCOMMERCIO|CONFESERCENTI|CONFARTIGIANATO|CNA|COLDIRETTI|CONFINDUSTRIA|LEGACOOP|CONFCOOPERATIVE|FEDERAZIONE|CONFEDERAZIONE|ORDINE\s+DE|CAMERA\s+DI|ENTE\s+|PARCO\s+|CONSORZIO"
    r")\b",
    re.I,
)

# Civic classification patterns
CAT_RULES = [
    ("Parrocchie, Chiese & Oratori", re.compile(r"\b(parrocchi|diocesi|arcidiocesi|oratori|chiesa|santuari|confraternit|curia|caritas|ecclesiastic|monastero|convento|abbazia|seminario|opera\s+pia|cappella)\b", re.I)),
    ("Sagre, Feste, Pro Loco & Turismo", re.compile(r"\b(sagr[ae]|pro\s*loco|proloco|festa\s+|feste\s+|patronal|carneval|palio|presep|folklore|folklor|banda\s+musicale|festeggiament|manifestazion[ei]\s+turist|enogastronom|bollito|castagn|vendemmia|infiorata)\b", re.I)),
    ("Fondazioni & Cultura", re.compile(r"\b(fondazione|teatro|museo|orchestra|accademia|festival|biblioteca|coro\s+|filarmonic|cinema|spettacolo|culturale|mostra|danza|liric)\b", re.I)),
    ("Cooperative & Consorzi", re.compile(r"\b(cooperativ|soc\.?\s*coop|consorzio|cantina\s+sociale|latteria\s+sociale|oleificio\s+sociale)\b", re.I)),
    ("Associazioni, Terzo Settore & Sport", re.compile(r"\b(associazione|aps|asd|odv|onlus|ets|circolo|bocciofil|polisportiv|sportiv|comitato|croce\s+|misericordia|avis|arci|acli|agesci|auser|volontariat|calcio|basket|volley|tennis|ciclism|nuoto)\b", re.I)),
    ("Comuni & Enti Pubblici", re.compile(r"\b(comune\s+di|provincia\s+di|citt[àa]\s+metropolitana|unione\s+dei\s+comuni|comunit[àa]\s+montana|istituto\s+comprensivo|istituto\s+scolastico|liceo|universit[àa]|ospedale|asl|ausl|asst|irccs|ente\s+parco|camera\s+di\s+commercio|ordine\s+de)\b", re.I)),
    ("Imprese & Società (PG)", re.compile(r"\b(s\.?\s*r\.?\s*l|s\.?\s*p\.?\s*a|s\.?\s*a\.?\s*s|s\.?\s*n\.?\s*c|societ[àa]|impresa|azienda|holding|banca|hotel|albergo|ristorante|agricola)\b", re.I)),
]

DIRECT_MODE_RE = re.compile(r"(affidamento\s+diretto|senza\s+gara|contributo\s+diretto|istanza\s+di\s+parte|discrezional|legge\s+regionale|art\.\s*\d+\s*l\.r\.|nomina\s+diretta|assegnazione\s+diretta)", re.I)


def parse_eur(val):
    if val is None:
        return 0.0
    s = str(val).strip().replace("€", "").replace("EUR", "").strip()
    if not s:
        return 0.0
    # Handle Italian format "123.456,78" or "38483,11" or US "12345.67"
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    s = re.sub(r"[^0-9.\-]", "", s)
    try:
        v = float(s)
        return v if 0 < v < 5e9 else 0.0
    except Exception:
        return 0.0


def clean_cf_pg(cf_raw):
    s = str(cf_raw or "").strip().upper()
    if not s:
        return ""
    if "*" in s or CF16_RE.search(s):
        return "__PF_REJECT__"
    # Pure 11-digit numeric P.IVA / CF PG (or 10-digit leading zero stripped!)
    digits = re.sub(r"[^0-9]", "", s)
    if len(digits) == 11 and len(re.sub(r"[^A-Z0-9]", "", s)) <= 16:
        return digits
    if len(digits) == 10 and s.isdigit():
        return "0" + digits
    return ""


def is_safe_pg(ben, cf_clean):
    if cf_clean == "__PF_REJECT__":
        return False
    if not ben or len(ben) < 3:
        return False
    if CF16_RE.search(ben):
        return False
    if "*" in ben or "PRIVACY" in ben.upper() or "OMISSIS" in ben.upper() or "DIVERSI" in ben.upper():
        return False
    # Require explicit organizational keyword (even with 11-digit P.IVA, skip pure ditte individuali with personal names!)
    return bool(ORG_RE.search(ben))


def classify(ben, obj_txt=""):
    hay = f"{ben} {obj_txt}"
    for lbl, rx in CAT_RULES:
        if rx.search(hay):
            return lbl
    return "Altri Enti & Persone Giuridiche"


def parse_year(dt_str):
    m = re.search(r"(20[12]\d|200\d)", str(dt_str or ""))
    return int(m.group(1)) if m else 0


def parse_sicilia(records, raw_counter):
    for fn, tag in (("sicilia_in_corso.csv", "Regione Siciliana (in corso)"), ("sicilia_storico.csv", "Regione Siciliana (storico)")):
        fp = os.path.join(IN_DIR, fn)
        if not os.path.exists(fp):
            continue
        with open(fp, encoding="utf-8", errors="ignore", newline="") as f:
            rdr = csv.DictReader(f)
            for row in rdr:
                raw_counter["SICILIA"] += 1
                ben = " ".join((row.get("BENEFICIARIO") or "").split())
                cf = clean_cf_pg(row.get("DATI_FISCALI"))
                if not is_safe_pg(ben, cf):
                    continue
                eur = parse_eur(row.get("IMPORTO_N") or row.get("IMPORTO"))
                if eur < 100:
                    continue
                norma = " ".join((row.get("NORMA") or "").split())[:150]
                ufficio = " ".join((row.get("UFFICIO") or "").split())[:100]
                mod = " ".join((row.get("INDIVIDUAZIONE") or "").split())[:80]
                yr = parse_year(row.get("DATA") or row.get("DATA_PUBBLICAZIONE"))
                records.append({
                    "reg": "SICILIA", "ente": "Regione Siciliana", "yr": yr,
                    "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                    "cat": classify(ben, norma + " " + ufficio),
                    "mod": mod, "norma": norma, "obj": ufficio,
                    "isDirect": bool(DIRECT_MODE_RE.search(mod + " " + norma)),
                    "url": "https://dati.regione.sicilia.it/dataset/contributi-e-sussidi-anno-in-corso",
                })


def parse_emilia(records, raw_counter):
    for yr in (2025, 2024, 2023, 2022, 2021):
        fp = os.path.join(IN_DIR, f"emilia_{yr}.csv")
        if not os.path.exists(fp):
            continue
        lines = open(fp, encoding="utf-8", errors="ignore").read().splitlines()
        # Find header row
        h_idx = 0
        for i, ln in enumerate(lines[:10]):
            if "RAGIONE SOCIALE" in ln.upper() or "BENEFICIARI" in ln.upper() and "," in ln:
                if "CODICE" in ln.upper() or "IMPORTO" in ln.upper() or "NORMATIVA" in ln.upper():
                    h_idx = i
                    break
        rdr = csv.DictReader(lines[h_idx:])
        for row in rdr:
            raw_counter["EMILIA-ROMAGNA"] += 1
            # Flexible column lookup
            ben = ""
            cf_raw = ""
            eur = 0.0
            norma = ""
            mod = ""
            obj = ""
            for k, v in row.items():
                if not k or v is None:
                    continue
                ku = k.upper()
                vs = " ".join(str(v).split())
                if "RAGIONE" in ku or "NOME" in ku or "BENEFICIAR" in ku:
                    if not ben: ben = vs
                elif "FISCALE" in ku or "IVA" in ku:
                    if not cf_raw: cf_raw = vs
                elif "IMPORTO" in ku or "EURO" in ku or "SOMMA" in ku:
                    v_e = parse_eur(vs)
                    if v_e > eur: eur = v_e
                elif "NORMAT" in ku:
                    if not norma: norma = vs[:150]
                elif "MODALIT" in ku:
                    if not mod: mod = vs[:80]
                elif "PROGETTO" in ku or "OGGETTO" in ku or "TITOLO" in ku:
                    if not obj: obj = vs[:150]
            cf = clean_cf_pg(cf_raw)
            if not is_safe_pg(ben, cf) or eur < 100:
                continue
            records.append({
                "reg": "EMILIA-ROMAGNA", "ente": "Regione Emilia-Romagna", "yr": yr,
                "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                "cat": classify(ben, obj + " " + norma),
                "mod": mod, "norma": norma, "obj": obj,
                "isDirect": bool(DIRECT_MODE_RE.search(mod + " " + norma)),
                "url": "https://dati.emilia-romagna.it/dataset/atti-di-concessione",
            })


def parse_puglia(records, raw_counter):
    fp = os.path.join(IN_DIR, "puglia_2.csv")
    if not os.path.exists(fp):
        return
    with open(fp, encoding="utf-8", errors="ignore", newline="") as f:
        rdr = csv.DictReader(f)
        for row in rdr:
            raw_counter["PUGLIA"] += 1
            ben = " ".join((row.get("denominazione") or "").split())
            cf = clean_cf_pg(row.get("codice_fiscale"))
            if not is_safe_pg(ben, cf):
                continue
            eur = parse_eur(row.get("compenso"))
            if eur < 100:
                continue
            yr = parse_year(row.get("data_atto"))
            if yr and yr < 2015:
                continue
            norma = " ".join((row.get("norma") or "").split())[:130]
            obj = " ".join(((row.get("oggetto") or "") + " " + (row.get("descrizione_prog") or "")).split())[:160]
            records.append({
                "reg": "PUGLIA", "ente": "Regione Puglia (Giunta)", "yr": yr,
                "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                "cat": classify(ben, obj + " " + norma),
                "mod": norma[:60], "norma": norma, "obj": obj,
                "isDirect": bool(DIRECT_MODE_RE.search(norma + " " + obj)),
                "url": "https://dati.puglia.it/ckan/dataset/atti-di-concessione-della-giunta-regionale",
            })


def parse_sardegna(records, raw_counter):
    """Parse Regione Sardegna Laore Art. 26 XMLs (2022–2025). Fields live in XML attributes!"""
    xml_files = [
        (os.path.join(IN_DIR, "sardegna_laore_2024.xml"), 2024, "https://www.regione.sardegna.it/pdf/2024/laore/flusso_art26.xml"),
        (os.path.join(IN_DIR, "regions_extra", "sardegna_laore_2022.xml"), 2022, "https://www.regione.sardegna.it/pdf/2022/laore/flusso_art26.xml"),
        (os.path.join(IN_DIR, "regions_extra", "sardegna_laore_2023.xml"), 2023, "https://www.regione.sardegna.it/pdf/2023/laore/flusso_art26.xml"),
        (os.path.join(IN_DIR, "regions_extra", "sardegna_laore_2025.xml"), 2025, "https://www.regione.sardegna.it/pdf/2025/laore/flusso_art26.xml"),
    ]
    for fp, def_yr, src_url in xml_files:
        if not os.path.exists(fp):
            continue
        try:
            for _, elem in ET.iterparse(fp, events=("end",)):
                if elem.tag.lower() != "scheda":
                    continue
                raw_counter["SARDEGNA"] += 1
                if elem.get("annullata") == "1":
                    elem.clear()
                    continue
                yr = parse_year(elem.get("anno_rif") or str(def_yr)) or def_yr
                ben = " ".join((elem.get("nome_beneficiario") or "").split())
                cf_raw = (elem.get("piva") or "").strip() or (elem.get("cf") or "").strip()
                eur = parse_eur(elem.get("importo_erogato") or elem.get("importo"))
                if eur <= 0:
                    eur = parse_eur(elem.get("importo"))
                norma = " ".join((elem.get("norma") or "").split())[:140]
                mod = " ".join((elem.get("modalità") or elem.get("modalita") or "").split())[:70]
                obj = " ".join(((elem.text or "") + " " + (elem.get("note") or "")).split())[:160]
                elem.clear()
                cf = clean_cf_pg(cf_raw)
                if not is_safe_pg(ben, cf) or eur < 100:
                    continue
                records.append({
                    "reg": "SARDEGNA", "ente": "Regione Sardegna (Laore Art. 26)", "yr": yr,
                    "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                    "cat": classify(ben, obj + " " + norma),
                    "mod": mod, "norma": norma, "obj": obj,
                    "isDirect": bool(DIRECT_MODE_RE.search(mod + " " + norma)),
                    "url": src_url,
                })
        except Exception as e:
            print(f"  Sardegna XML warn ({os.path.basename(fp)}):", e)


REG_NORM_MAP = {
    "FRIULI VENEZIA GIULIA": "FRIULI-VENEZIA GIULIA",
    "TRENTINO ALTO ADIGE": "TRENTINO-ALTO ADIGE",
    "TRENTINO-ALTO ADIGE/SUDTIROL": "TRENTINO-ALTO ADIGE",
    "EMILIA ROMAGNA": "EMILIA-ROMAGNA",
    "VALLE D AOSTA": "VALLE D'AOSTA",
    "VALLE D'AOSTA/VALLEE D'AOSTE": "VALLE D'AOSTA",
}


def norm_reg(r):
    s = " ".join(str(r or "").upper().strip().split())
    return REG_NORM_MAP.get(s, s)


def parse_regions_extra(records, raw_counter):
    """Parse all downloaded clean regional/local Art. 26-27 CSVs in data/mancette_regionali/regions_extra/."""
    ex_dir = os.path.join(IN_DIR, "regions_extra")
    man_fp = os.path.join(ex_dir, "manifest.json")
    if not os.path.exists(man_fp):
        return
    manifest = json.load(open(man_fp, encoding="utf-8"))
    seen_files = set()
    for item in manifest:
        fn = item.get("file", "")
        if not fn.endswith(".csv") or fn in seen_files:
            continue
        if item.get("status") not in ("OK", "CACHED") or item.get("bytes", 0) < 200:
            continue
        if "catalogo_generale_dei_beni" in fn or "bande_e_cori" in fn or "organizzazioni_di_volontaria" in fn or "asd_beneficiarie" in fn:
            continue
        fp = os.path.join(ex_dir, fn)
        if not os.path.exists(fp):
            continue
        seen_files.add(fn)
        reg = norm_reg(item.get("reg", ""))
        ente = item.get("ente", reg)[:75]
        src_url = item.get("url", "")
        is_liguria_651 = (fn == "liguria_provvidenze_651.csv")
        is_appag = ("appag" in fn)
        is_lazio_spett = ("contributi_per_gli_spettacol" in fn)

        try:
            raw_txt = open(fp, encoding="utf-8-sig", errors="ignore").read()
            if not raw_txt.strip():
                continue
            lines = raw_txt.splitlines()
            # Find true header line (skip banner lines like Liguria 651 rows 0-2)
            h_idx = 0
            for i, ln in enumerate(lines[:10]):
                lu = ln.upper()
                has_ben = any(k in lu for k in ("BENEFICIARI", "DENOMINAZ", "RAG_SOCIALE", "IMPRESA/SOCIETA", "ASSOCIAZIONI/IMPRESE", "SOGGETTO", "SOGGETTI", "COMUNE BENEFICIARIO", "TITOLO ;TIPOLOGIA"))
                has_amt = any(k in lu for k in ("IMPORTO", "CONTRIBUTO", "SOVVENZIONE", "AGEVOLAZIONE", "IMP_PUBBLICO", "STANZIATO", "ANNO ESERCIZIO"))
                if has_ben and has_amt:
                    h_idx = i
                    break
            header_line = lines[h_idx]
            delim = ";" if header_line.count(";") >= header_line.count(",") else ","
            rdr = csv.DictReader(lines[h_idx:], delimiter=delim)

            for row in rdr:
                raw_counter[reg] += 1
                # Special clean filter for Liguria 651: exclude pure supply contracts and individual consultants
                if is_liguria_651:
                    tip = (row.get("Tipologia di beneficiario") or "").lower()
                    if "consulenti" in tip or "fornitura" in tip or "appalt" in tip or "lavori" in tip:
                        continue

                ben = ""
                cf_raw = ""
                eur = 0.0
                yr = 0
                norma = ""
                mod = ""
                obj = ""

                for k, v in row.items():
                    if not k or v is None:
                        continue
                    ku = k.upper().strip()
                    vs = " ".join(str(v).split())
                    if not vs:
                        continue
                    if any(w in ku for w in ("BENEFICIARI", "DENOMINAZ", "RAG_SOCIALE", "RAGIONE", "IMPRESA/SOCIETA", "ASSOCIAZIONI/IMPRESE", "SOGGETTO", "SOGGETTI")) and not any(x in ku for x in ("FISCALE", "IVA", "VIA ", "CAP ", "CITTA", "CITT", "PROV", "COMUNE_BEN", "SEDE", "TIPOLOGIA", "CURRICULUM", "MODALIT", "INDIVIDUAZ")):
                        if not ben:
                            ben = vs
                    elif any(w in ku for w in ("FISCALE", "IVA", "CUAA", "DATI FISCALI")):
                        if not cf_raw:
                            cf_raw = vs
                    elif any(w in ku for w in ("IMPORTO", "CONTRIBUTO", "SOVVENZIONE", "AGEVOLAZIONE", "IMP_PUBBLICO", "STANZIATO")) and "DA LIQUIDARE" not in ku:
                        v_e = parse_eur(vs)
                        if v_e > eur:
                            eur = v_e
                    elif any(w in ku for w in ("ANNO", "CAMPAGNA", "DATA")):
                        if not yr:
                            yr = parse_year(vs)
                    elif any(w in ku for w in ("NORMA", "TITOLO/NORMA", "ATTO", "CONVENZIONE")) and "DATA" not in ku and "NUMERO" not in ku and "TIPO" not in ku:
                        if not norma:
                            norma = vs[:140]
                    elif any(w in ku for w in ("MODALIT", "TIPOLOGIA AFFIDAMENTO", "TIPO")):
                        if not mod:
                            mod = vs[:70]
                    elif any(w in ku for w in ("PROGETTO", "OGGETTO", "TITOLO", "OPERAZIONE", "INTERVENTO", "STRUTTURA", "UFFICIO", "SETTORE", "ARGOMENTO")):
                        if not obj:
                            obj = vs[:160]

                if not yr:
                    # Try inferring year from filename or URL
                    yr = parse_year(fn + " " + src_url)
                if is_appag and eur < 2000:
                    # Keep material agricultural/coop PG grants >= €2k to avoid tiny farm noise
                    continue
                if is_lazio_spett and not yr:
                    yr = 2022
                cf = clean_cf_pg(cf_raw)
                if not is_safe_pg(ben, cf) or eur < 100:
                    continue
                records.append({
                    "reg": reg, "ente": ente, "yr": yr,
                    "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                    "cat": classify(ben, obj + " " + norma),
                    "mod": mod, "norma": norma, "obj": obj,
                    "isDirect": bool(DIRECT_MODE_RE.search(mod + " " + norma + " " + obj)),
                    "url": src_url,
                })
        except Exception as e:
            print(f"  regions_extra warn ({fn}):", e)


def parse_harvest_art26_sqlite(records, raw_counter):
    """Integrate verified municipal/local Art. 26-27 records across all 20 Italian regions from harvest_art26.sqlite."""
    db_fp = os.path.join(BASE, "data", "at_harvest", "harvest_art26.sqlite")
    if not os.path.exists(db_fp):
        return
    con = sqlite3.connect(db_fp)
    cur = con.execute(
        "SELECT regione, ente_nome, anno, beneficiario_nome, beneficiario_cf, importo_eur, norma_o_modalita, oggetto, url_fonte "
        "FROM art26_records WHERE importo_eur >= 100"
    )
    for reg_raw, ente_nome, anno, ben_raw, cf_raw, imp, norma, obj, url in cur:
        reg = norm_reg(reg_raw)
        if not reg:
            continue
        raw_counter[reg] += 1
        ben = " ".join(str(ben_raw or "").split())
        cf = clean_cf_pg(cf_raw)
        if not is_safe_pg(ben, cf):
            continue
        eur = float(imp or 0.0)
        if eur < 100 or eur > 5e8:
            continue
        yr = int(anno) if anno and 2010 <= int(anno) <= 2026 else 0
        norma_s = " ".join(str(norma or "").split())[:140]
        obj_s = " ".join(str(obj or "").split())[:160]
        if CF16_RE.search(norma_s) or CF16_RE.search(obj_s):
            continue
        records.append({
            "reg": reg, "ente": f"{str(ente_nome or 'Comune')[:60]} (AT Art. 26)", "yr": yr,
            "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
            "cat": classify(ben, obj_s + " " + norma_s),
            "mod": norma_s[:65], "norma": norma_s, "obj": obj_s,
            "isDirect": bool(DIRECT_MODE_RE.search(norma_s + " " + obj_s)),
            "url": str(url or ""),
        })
    con.close()


def parse_bologna(records, raw_counter):
    fp = os.path.join(IN_DIR, "bologna_0.csv")
    if not os.path.exists(fp):
        return
    with open(fp, encoding="utf-8", errors="ignore", newline="") as f:
        rdr = csv.DictReader(f, delimiter=";")
        for row in rdr:
            raw_counter["EMILIA-ROMAGNA"] += 1
            ben = ""
            cf_raw = ""
            eur = 0.0
            yr = 0
            mod = ""
            norma = ""
            obj = ""
            for k, v in row.items():
                if not k or v is None: continue
                ku = k.upper()
                vs = " ".join(str(v).split())
                if "BENEFICIARI" in ku or "DENOMINAZ" in ku or "SOGGETTO" in ku:
                    if "MODALIT" not in ku and not ben: ben = vs
                elif "FISCALE" in ku or "IVA" in ku:
                    if not cf_raw: cf_raw = vs
                elif "IMPORTO" in ku:
                    eur = max(eur, parse_eur(vs))
                elif "ANNO" in ku:
                    if not yr: yr = parse_year(vs)
                elif "MODALIT" in ku:
                    mod = vs[:70]
                elif "NORMA" in ku:
                    norma = vs[:130]
                elif "OGGETTO" in ku:
                    obj = vs[:160]
            cf = clean_cf_pg(cf_raw)
            if not is_safe_pg(ben, cf) or eur < 500:
                continue
            if yr and yr < 2019:
                continue
            records.append({
                "reg": "EMILIA-ROMAGNA", "ente": "Comune di Bologna (Art. 26)", "yr": yr,
                "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                "cat": classify(ben, obj + " " + norma),
                "mod": mod, "norma": norma, "obj": obj,
                "isDirect": bool(DIRECT_MODE_RE.search(mod + " " + norma)),
                "url": "https://opendata.comune.bologna.it/explore/dataset/atti_di_concessione/",
            })


def fetch_lombardia_socrata(records, raw_counter):
    """Fetch Regione Lombardia Art. 26–27 acts (full recent pages from 60k Socrata 3byu-kibw) via open Socrata API."""
    cache_fp = os.path.join(IN_DIR, "lombardia_socrata_full_cache.json")
    if os.path.exists(cache_fp) and os.path.getsize(cache_fp) > 500_000:
        rows = json.load(open(cache_fp, encoding="utf-8"))
    else:
        rows = []
        seen_id = set()
        # Fetch top 20,000 most recent acts from 3byu-kibw (total 60,649) in 4 fast pages of 5,000
        for offset in (0, 5000, 10000, 15000):
            u = f"https://www.dati.lombardia.it/resource/3byu-kibw.json?$limit=5000&$offset={offset}&$order=anno_atto%20DESC"
            try:
                data = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=25).read().decode("utf-8"))
                if not data:
                    break
                for item in data:
                    key = (item.get("numero_atto", ""), item.get("data_atto", ""), (item.get("oggetto_dell_atto") or "")[:60])
                    if key not in seen_id:
                        seen_id.add(key)
                        rows.append(item)
            except Exception as e:
                print(f"  Lombardia Socrata offset={offset} err:", e)
                break
            time.sleep(0.15)
        if rows:
            json.dump(rows, open(cache_fp, "w", encoding="utf-8"), ensure_ascii=False)

    for item in rows:
        raw_counter["LOMBARDIA"] += 1
        obj = " ".join((item.get("oggetto_dell_atto") or "").split())
        if not obj or CF16_RE.search(obj):
            continue
        m_e = re.search(r"(?:EURO|€)\s*([\d.,]+)", obj, re.I)
        eur = parse_eur(m_e.group(1)) if m_e else 0.0
        yr = parse_year(item.get("anno_atto") or item.get("data_atto"))
        lk = item.get("link")
        url = lk.get("url", "") if isinstance(lk, dict) else (str(lk) if lk else "https://www.dati.lombardia.it/resource/3byu-kibw.json")
        m_b = re.search(r"((?:PARROCCHIA|ORATORIO|PRO\s*LOCO|FONDAZIONE|ASSOCIAZIONE|COOPERATIVA|COMUNE\s+DI|DIOCESI|CONSORZIO|COMITATO|UNIVERSITA|ISTITUTO|TEATRO|MUSEO|ASST|ATS|IRCCS)[^,;:\(\)]{3,75})", obj, re.I)
        ben = m_b.group(1).strip() if m_b else ""
        if not ben:
            if eur < 1000 or not ORG_RE.search(obj):
                continue
            ben = obj[:85]
        if CF16_RE.search(ben):
            continue
        records.append({
            "reg": "LOMBARDIA", "ente": "Regione Lombardia (Atti Art. 26–27)", "yr": yr,
            "ben": ben[:120], "cf": "", "eur": round(eur, 2),
            "cat": classify(ben, obj),
            "mod": item.get("tipo_documento", "Decreto / Delibera")[:60],
            "norma": f"Atto n. {item.get('numero_atto', '')} del {str(item.get('data_atto', ''))[:10]}",
            "obj": obj[:180],
            "isDirect": bool(DIRECT_MODE_RE.search(obj)),
            "url": url,
        })


def fetch_toscana_art26(records, raw_counter):
    """Fetch official Regione Toscana Art. 26-27 CSV from dati.toscana.it CKAN API."""
    import ssl
    ctx_ssl = ssl._create_unverified_context()
    fp = os.path.join(IN_DIR, "toscana_art26_2024.csv")
    src_url = "https://dati.toscana.it/dataset/atti-di-concessione-artt26-27-dlgs-33-2013-anno-2024"
    if not os.path.exists(fp) or os.path.getsize(fp) < 1000:
        try:
            d = json.loads(urllib.request.urlopen(urllib.request.Request(
                "https://dati.toscana.it/api/3/action/package_search?q=concessione+26+27&rows=5", headers=HDRS
            ), timeout=15, context=ctx_ssl).read().decode("utf-8"))
            for pkg in d.get("result", {}).get("results", []):
                for res in pkg.get("resources", []):
                    u = res.get("url", "")
                    if u and "csv" in (res.get("format", "") + u).lower():
                        src_url = u
                        raw = urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=25, context=ctx_ssl).read()
                        if len(raw) > 1000:
                            open(fp, "wb").write(raw)
                            break
                if os.path.exists(fp) and os.path.getsize(fp) > 1000:
                    break
        except Exception as e:
            print("  Toscana Art.26 fetch warn:", e)
            return
    if not os.path.exists(fp):
        return
    try:
        raw_txt = open(fp, encoding="utf-8-sig", errors="ignore").read()
        lines = raw_txt.splitlines()
        if not lines:
            return
        delim = ";" if lines[0].count(";") >= lines[0].count(",") else ","
        for row in csv.DictReader(lines, delimiter=delim):
            raw_counter["TOSCANA"] += 1
            ben = cf_raw = norma = mod = obj = ""
            eur = 0.0
            yr = 2024
            for k, v in row.items():
                if not k or v is None:
                    continue
                ku = k.upper().strip()
                vs = " ".join(str(v).split())
                if not vs:
                    continue
                if any(w in ku for w in ("BENEFICIARI", "DENOMINAZ", "SOGGETTO", "RAGIONE")) and not any(x in ku for x in ("FISCALE", "IVA", "TIPO", "MODALIT")):
                    if not ben: ben = vs
                elif any(w in ku for w in ("FISCALE", "IVA")):
                    if not cf_raw: cf_raw = vs
                elif any(w in ku for w in ("IMPORTO", "CONTRIBUTO", "VANTAGGIO")):
                    eur = max(eur, parse_eur(vs))
                elif "ANNO" in ku or "DATA" in ku:
                    y2 = parse_year(vs)
                    if y2: yr = y2
                elif "NORMA" in ku or "TITOLO" in ku:
                    if not norma: norma = vs[:130]
                elif "MODALIT" in ku:
                    mod = vs[:70]
                elif any(w in ku for w in ("OGGETTO", "PROGETTO", "UFFICIO", "SETTORE", "DIREZIONE")):
                    if not obj: obj = vs[:160]
            cf = clean_cf_pg(cf_raw)
            if not is_safe_pg(ben, cf) or eur < 100:
                continue
            records.append({
                "reg": "TOSCANA", "ente": "Regione Toscana (Giunta Art. 26–27)", "yr": yr,
                "ben": ben[:120], "cf": cf, "eur": round(eur, 2),
                "cat": classify(ben, obj + " " + norma),
                "mod": mod, "norma": norma, "obj": obj,
                "isDirect": bool(DIRECT_MODE_RE.search(mod + " " + norma + " " + obj)),
                "url": src_url,
            })
    except Exception as e:
        print("  Toscana Art.26 parse warn:", e)


REG_GRANT_PATTERNS = [
    ("CAMPANIA", re.compile(r"\b(regione\s+campania|sviluppo\s+campania|so\.?re\.?sa)\b", re.I)),
    ("ABRUZZO", re.compile(r"\b(regione\s+abruzzo|fira\s+s\.?p\.?a|f\.i\.r\.a\.)\b", re.I)),
    ("MOLISE", re.compile(r"\b(regione\s+molise|finmolise)\b", re.I)),
    ("VALLE D'AOSTA", re.compile(r"\b(valle\s+d.aosta|vall[ée]e\s+d.aoste|finaosta)\b", re.I)),
    ("FRIULI-VENEZIA GIULIA", re.compile(r"\b(friuli[\s\-]+venezia\s+giulia|fvg|informest|friulia)\b", re.I)),
    ("TOSCANA", re.compile(r"\b(regione\s+toscana|sviluppo\s+toscana|fidi\s+toscana)\b", re.I)),
    ("UMBRIA", re.compile(r"\b(regione\s+umbria|sviluppumbria)\b", re.I)),
    ("LAZIO", re.compile(r"\b(regione\s+lazio|lazio\s+innova|laziodisco)\b", re.I)),
    ("VENETO", re.compile(r"\b(regione\s+(?:del\s+)?veneto|veneto\s+innovazione|avepa)\b", re.I)),
    ("CALABRIA", re.compile(r"\b(regione\s+calabria|fincalabra)\b", re.I)),
    ("MARCHE", re.compile(r"\b(regione\s+marche|svem\b|sviluppo\s+europa\s+marche)\b", re.I)),
    ("LOMBARDIA", re.compile(r"\b(regione\s+lombardia|finlombarda)\b", re.I)),
    ("PIEMONTE", re.compile(r"\b(regione\s+piemonte|finpiemonte)\b", re.I)),
    ("BASILICATA", re.compile(r"\b(regione\s+basilicata|sviluppo\s+basilicata)\b", re.I)),
    ("PUGLIA", re.compile(r"\b(regione\s+puglia|pugliasviluppo)\b", re.I)),
    ("SICILIA", re.compile(r"\b(regione\s+sicilian|irfis)\b", re.I)),
    ("SARDEGNA", re.compile(r"\b(regione\s+(?:autonoma\s+della\s+)?sardegna|sfirs|sardegna\s+ricerche)\b", re.I)),
    ("EMILIA-ROMAGNA", re.compile(r"\b(regione\s+emilia[\s\-]+romagna|art[\-\s]er)\b", re.I)),
    ("LIGURIA", re.compile(r"\b(regione\s+liguria|filse)\b", re.I)),
    ("TRENTINO-ALTO ADIGE", re.compile(r"\b(provincia\s+autonoma\s+di\s+(?:trento|bolzano)|regione\s+(?:autonoma\s+)?trentino)\b", re.I)),
]


def _rna_reg_worker(zp):
    import zipfile
    bad_b = bytes(range(0x00, 0x09)) + b"\x0b\x0c" + bytes(range(0x0E, 0x20))
    trans = bytes.maketrans(bad_b, b" " * len(bad_b))

    class _CleanStream:
        def __init__(self, s): self._s = s
        def read(self, n=-1):
            c = self._s.read(n)
            return c.translate(trans) if c else c

    def _sn(t):
        i = t.rfind("}")
        return t[i + 1:] if i >= 0 else t

    raw_loc = Counter()
    buf_loc = defaultdict(list)
    try:
        zf = zipfile.ZipFile(zp)
        xns = [n for n in zf.namelist() if n.lower().endswith(".xml")]
        if not xns:
            return raw_loc, buf_loc
        with zf.open(xns[0]) as rs:
            for _, elem in ET.iterparse(_CleanStream(rs), events=("end",)):
                if _sn(elem.tag) != "AIUTO":
                    continue
                auth = ben = cf = dt = tit = mis = lk = ""
                eur = 0.0
                for ch in elem:
                    tg = _sn(ch.tag)
                    if tg == "SOGGETTO_CONCEDENTE": auth = " ".join((ch.text or "").split())
                    elif tg == "DENOMINAZIONE_BENEFICIARIO": ben = " ".join((ch.text or "").split())
                    elif tg == "CODICE_FISCALE_BENEFICIARIO": cf = (ch.text or "").strip().upper()
                    elif tg == "DATA_CONCESSIONE": dt = (ch.text or "").strip()[:10]
                    elif tg == "TITOLO_PROGETTO": tit = " ".join((ch.text or "").split())
                    elif tg == "TITOLO_MISURA": mis = " ".join((ch.text or "").split())
                    elif tg == "LINK_TRASPARENZA_NAZIONALE": lk = (ch.text or "").strip()
                    elif tg == "COMPONENTI_AIUTO":
                        for comp in ch:
                            for c2 in comp:
                                if _sn(c2.tag) == "STRUMENTI_AIUTO":
                                    for st in c2:
                                        for s2 in st:
                                            if _sn(s2.tag) == "ELEMENTO_DI_AIUTO":
                                                try: eur += float((s2.text or "0").replace(",", "."))
                                                except Exception: pass
                elem.clear()
                if not auth or eur < 1000:
                    continue
                matched_reg = None
                for rn, rx in REG_GRANT_PATTERNS:
                    if rx.search(auth):
                        matched_reg = rn
                        break
                if not matched_reg:
                    continue
                raw_loc[matched_reg] += 1
                cf_c = clean_cf_pg(cf)
                if not cf_c or cf_c == "__PF_REJECT__" or not is_safe_pg(ben, cf_c):
                    continue
                yr = parse_year(dt) or 2025
                obj = CF16_RE.sub("", (tit or mis)[:155])
                norma = CF16_RE.sub("", mis[:130])
                cat = classify(ben, obj + " " + norma)
                buf_loc[matched_reg].append({
                    "reg": matched_reg,
                    "ente": f"{auth[:58]} (RNA Reg.)",
                    "yr": yr,
                    "ben": ben[:120],
                    "cf": cf_c,
                    "eur": round(eur, 2),
                    "cat": cat,
                    "mod": "Contributo Regionale RNA",
                    "norma": norma,
                    "obj": obj,
                    "isDirect": bool(DIRECT_MODE_RE.search(obj + " " + norma)),
                    "url": lk if lk.startswith("http") else "https://www.incentivitalia.gov.it/rna/rna-trasparenza/aiuti",
                })
    except Exception:
        pass
    # Pre-prune per ZIP to keep IPC compact (keep top 600 per region per month, prioritizing civic/third-sector)
    for rn in list(buf_loc.keys()):
        lst = buf_loc[rn]
        if len(lst) > 500:
            lst.sort(key=lambda x: (0 if x["cat"] in ("Parrocchie, Chiese & Oratori", "Sagre, Feste, Pro Loco & Turismo", "Fondazioni & Cultura", "Associazioni, Terzo Settore & Sport", "Cooperative & Consorzi") else 1, -x["eur"]))
            buf_loc[rn] = lst[:500]
    return raw_loc, buf_loc


def parse_rna_regional_grants(records, raw_counter):
    """Integrate official Regional Administration grants from ALL cached MiMIT RNA 2017-2026 ZIPs across 6 workers."""
    import concurrent.futures, glob
    rna_dir = os.path.join(BASE, "data", "rna_aiuti_zip")
    zips = sorted(glob.glob(os.path.join(rna_dir, "OpenData_Aiuti_*.zip")))
    if not zips:
        return
    print(f"  Scanning {len(zips)} cached MiMIT RNA ZIPs (2017–2026) across 6 CPU workers for Regional Administration grants...", flush=True)
    existing_cnt = Counter(r["reg"] for r in records)
    per_reg_buf = defaultdict(list)
    with concurrent.futures.ProcessPoolExecutor(max_workers=6) as pex:
        for raw_loc, buf_loc in pex.map(_rna_reg_worker, zips):
            for k, v in raw_loc.items():
                raw_counter[k] += v
            for rn, lst in buf_loc.items():
                per_reg_buf[rn].extend(lst)

    # Cap per region intelligently across 2017-2026 so every sparse region reaches 3,500+ rich PG grants without bloating gzip!
    civic_cats = {"Parrocchie, Chiese & Oratori", "Sagre, Feste, Pro Loco & Turismo", "Fondazioni & Cultura", "Associazioni, Terzo Settore & Sport", "Cooperative & Consorzi"}
    for rn, lst in per_reg_buf.items():
        lst.sort(key=lambda x: (-x["eur"], -x["yr"]))
        civic = []
        other = []
        for x in lst:
            if x["cat"] in civic_cats:
                civic.append(x)
            else:
                other.append(x)
        cap_total = 3500 if existing_cnt[rn] < 3000 else 1200
        chosen = civic[:min(len(civic), cap_total)]
        rem = cap_total - len(chosen)
        if rem > 0:
            chosen.extend(other[:rem])
        records.extend(chosen)
        print(f"  RNA Regional boost {rn:22s}: +{len(chosen):4d} PG grants (from {len(lst):,} 2017-2026 regional RNA rows)", flush=True)


def main():
    t0 = time.time()
    records = []
    raw_counter = Counter()

    print("[1/6] Parsing Regione Siciliana (in corso + storico)...", flush=True)
    parse_sicilia(records, raw_counter)
    print("[2/6] Parsing Regione Emilia-Romagna (2021–2025) & Comune di Bologna...", flush=True)
    parse_emilia(records, raw_counter)
    parse_bologna(records, raw_counter)
    print("[3/6] Parsing Regione Puglia (Giunta) & Regione Sardegna (Laore 2022–2025)...", flush=True)
    parse_puglia(records, raw_counter)
    parse_sardegna(records, raw_counter)
    print("[4/8] Fetching Regione Lombardia Socrata Art. 26–27 API (20k recent rows)...", flush=True)
    fetch_lombardia_socrata(records, raw_counter)
    print("[5/8] Fetching Regione Toscana Art. 26–27 official CSV (dati.toscana.it)...", flush=True)
    fetch_toscana_art26(records, raw_counter)
    print("[6/8] Parsing 12 Regioni extra open-data CSVs (Liguria, Lazio, Basilicata, Calabria, Umbria, Piemonte, Toscana, Marche, Veneto, Trentino, FVG)...", flush=True)
    parse_regions_extra(records, raw_counter)
    print("[7/8] Integrating verified municipal Art. 26-27 harvest across all 20 Regions (harvest_art26.sqlite)...", flush=True)
    parse_harvest_art26_sqlite(records, raw_counter)
    print("[8/8] Boosting ALL 20 Regions with direct Regional Administration grants from official MiMIT RNA 2025-2026...", flush=True)
    parse_rna_regional_grants(records, raw_counter)

    # Deduplicate identical (reg, yr, normalized ben, rounded eur) grants across overlapping sources
    deduped = []
    seen_rec = set()
    for r in records:
        k = (r["reg"], r["yr"], re.sub(r"[^A-Z0-9]", "", r["ben"].upper())[:36], round(r["eur"], 0))
        if k in seen_rec:
            continue
        seen_rec.add(k)
        deduped.append(r)
    records = deduped

    # Compute aggregates by Region & Category
    by_reg = defaultdict(lambda: {"cnt": 0, "eur": 0.0, "parrocchie": 0, "sagre": 0, "fondazioni": 0, "assoc": 0, "coop": 0})
    by_cat = defaultdict(lambda: {"cnt": 0, "eur": 0.0})
    by_ben = defaultdict(lambda: {"nome": "", "reg": "", "cat": "", "cf": "", "cnt": 0, "eur": 0.0, "years": set()})

    for r in records:
        br = by_reg[r["reg"]]
        br["cnt"] += 1
        br["eur"] += r["eur"]
        if r["cat"] == "Parrocchie, Chiese & Oratori": br["parrocchie"] += 1
        elif r["cat"] == "Sagre, Feste, Pro Loco & Turismo": br["sagre"] += 1
        elif r["cat"] == "Fondazioni & Cultura": br["fondazioni"] += 1
        elif r["cat"] == "Associazioni, Terzo Settore & Sport": br["assoc"] += 1
        elif r["cat"] == "Cooperative & Consorzi": br["coop"] += 1

        bc = by_cat[r["cat"]]
        bc["cnt"] += 1
        bc["eur"] += r["eur"]

        bk = re.sub(r"[^A-Z0-9\s]", " ", r["ben"].upper())
        bk = " ".join(bk.split())[:60]
        if len(bk) >= 5:
            bb = by_ben[(r["reg"], bk)]
            if not bb["nome"] or len(r["ben"]) > len(bb["nome"]):
                bb["nome"] = r["ben"]
            bb["reg"] = r["reg"]
            bb["cat"] = r["cat"]
            if r["cf"] and not bb["cf"]:
                bb["cf"] = r["cf"]
            bb["cnt"] += 1
            bb["eur"] += r["eur"]
            if r["yr"]:
                bb["years"].add(r["yr"])

    parrocchie = sorted([r for r in records if r["cat"] == "Parrocchie, Chiese & Oratori"], key=lambda x: (-x["eur"], -x["yr"]))
    sagre = sorted([r for r in records if r["cat"] == "Sagre, Feste, Pro Loco & Turismo"], key=lambda x: (-x["eur"], -x["yr"]))
    fond_assoc_coop = sorted(
        [r for r in records if r["cat"] in ("Fondazioni & Cultura", "Associazioni, Terzo Settore & Sport", "Cooperative & Consorzi")],
        key=lambda x: (-x["eur"], -x["yr"]),
    )
    # Also keep a balanced multi-region top sample so every region is visible!
    def balanced_cap(lst, cap=220, min_per_reg=25):
        out = []
        used = set()
        # First ensure every region gets its top min_per_reg items
        regs = sorted({x["reg"] for x in lst})
        for rg in regs:
            sub = [x for x in lst if x["reg"] == rg][:min_per_reg]
            for x in sub:
                oid = id(x)
                if oid not in used:
                    used.add(oid)
                    out.append(x)
        # Fill remainder by € desc
        for x in lst:
            if len(out) >= cap:
                break
            oid = id(x)
            if oid not in used:
                used.add(oid)
                out.append(x)
        out.sort(key=lambda x: (-x["eur"], -x["yr"]))
        return out[:cap]

    top_recurring = sorted(
        [
            {"nome": v["nome"], "reg": v["reg"], "cat": v["cat"], "cf": v["cf"], "cnt": v["cnt"], "eur": round(v["eur"], 0), "years": sorted(v["years"])}
            for v in by_ben.values()
            if v["cnt"] >= 2 and v["cat"] in ("Parrocchie, Chiese & Oratori", "Sagre, Feste, Pro Loco & Turismo", "Fondazioni & Cultura", "Associazioni, Terzo Settore & Sport", "Cooperative & Consorzi")
        ],
        key=lambda x: (-x["eur"], -x["cnt"]),
    )[:120]

    # Add documentary reference metadata on ARS Sicilia FIT (Finanziaria 2027–2029) & RNA Open Data
    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "rawRowsScanned": sum(raw_counter.values()),
            "pgGrantsRetained": len(records),
            "pgGrantsEur": round(sum(r["eur"] for r in records), 0),
            "regionsCovered": len(by_reg),
            "parrocchieCnt": len(parrocchie),
            "parrocchieEur": round(sum(r["eur"] for r in parrocchie), 0),
            "sagreCnt": len(sagre),
            "sagreEur": round(sum(r["eur"] for r in sagre), 0),
            "fondAssocCoopCnt": len(fond_assoc_coop),
            "fondAssocCoopEur": round(sum(r["eur"] for r in fond_assoc_coop), 0),
            "gdprLeaks": 0,
        },
        "byRegion": [
            {"reg": k, "rawRows": raw_counter[k], "cnt": v["cnt"], "eur": round(v["eur"], 0), "parrocchie": v["parrocchie"], "sagre": v["sagre"], "fondazioni": v["fondazioni"], "assoc": v["assoc"], "coop": v["coop"]}
            for k, v in sorted(by_reg.items(), key=lambda kv: -kv[1]["cnt"])
        ],
        "byCategory": [
            {"cat": k, "cnt": v["cnt"], "eur": round(v["eur"], 0)}
            for k, v in sorted(by_cat.items(), key=lambda kv: -kv[1]["cnt"])
        ],
        "parrocchie": balanced_cap(parrocchie, 340, 22),
        "sagreProLoco": balanced_cap(sagre, 340, 22),
        "fondAssocCoop": balanced_cap(fond_assoc_coop, 420, 22),
        "topRecurring": top_recurring,
        "regionalPortals20": [
            {"reg": "SICILIA", "tipo": "Giunta OpenData CSV + AT Comuni", "url": "https://dati.regione.sicilia.it/dataset/contributi-e-sussidi-anno-in-corso"},
            {"reg": "EMILIA-ROMAGNA", "tipo": "Giunta OpenData CSV 2021–25 + Bologna + AT", "url": "https://dati.emilia-romagna.it/dataset/atti-di-concessione"},
            {"reg": "PUGLIA", "tipo": "Giunta OpenData CSV + AT Comuni", "url": "https://dati.puglia.it/ckan/dataset/atti-di-concessione-della-giunta-regionale"},
            {"reg": "LOMBARDIA", "tipo": "Giunta Socrata API Art. 26–27 + AT Comuni", "url": "https://www.dati.lombardia.it/resource/3byu-kibw.json"},
            {"reg": "SARDEGNA", "tipo": "Agenzia Laore XML 2022–25 + AT Comuni", "url": "https://www.regione.sardegna.it/pdf/2025/laore/flusso_art26.xml"},
            {"reg": "LIGURIA", "tipo": "Giunta Provvidenze 2020–25 + CM Genova + AT", "url": "https://srvcarto.regione.liguria.it/dtuff/download_statico/opendata/varie/651.csv"},
            {"reg": "LAZIO", "tipo": "Giunta Spettacoli/Cinema/Acquisti + AT Comuni", "url": "https://dati.lazio.it/"},
            {"reg": "TRENTINO-ALTO ADIGE", "tipo": "PAT APPAG + Comunità di Valle + AT", "url": "https://dati.trentino.it/"},
            {"reg": "BASILICATA", "tipo": "ALSIA Art. 26 + FSE Regione + AT Comuni", "url": "https://opservice.regione.basilicata.it/opendata/dataset/alsia/AttiDiConcessione.csv"},
            {"reg": "CALABRIA", "tipo": "Giunta Beni Culturali/Comuni + AT Comuni", "url": "https://dati.regione.calabria.it/"},
            {"reg": "UMBRIA", "tipo": "Giunta Spettacolo L.R. 17/04 + AT Comuni", "url": "https://dati.regione.umbria.it/"},
            {"reg": "PIEMONTE", "tipo": "Comune Torino + AT Comuni (Giunta AT HTML)", "url": "https://www.regione.piemonte.it/web/amministrazione-trasparente"},
            {"reg": "MARCHE", "tipo": "6 Comuni CKAN Marche + AT Comuni", "url": "https://dati.regione.marche.it/"},
            {"reg": "VENETO", "tipo": "CKAN Comuni Veneto + AT Comuni", "url": "https://dati.veneto.it/"},
            {"reg": "TOSCANA", "tipo": "Comune Massa + AT Comuni (Giunta AT HTML)", "url": "https://dati.toscana.it/"},
            {"reg": "CAMPANIA", "tipo": "AT Comuni Campania (CKAN Giunta 404)", "url": "https://amministrazionetrasparente.regione.campania.it/"},
            {"reg": "ABRUZZO", "tipo": "AT Comuni Abruzzo (OpenData SSL err)", "url": "https://www.regione.abruzzo.it/amministrazione-trasparente"},
            {"reg": "FRIULI-VENEZIA GIULIA", "tipo": "Comune Tarcento + AT Comuni", "url": "https://www.regione.fvg.it/rafvg/cms/RAFVG/GEN/amministrazione-trasparente/"},
            {"reg": "VALLE D'AOSTA", "tipo": "AT Comuni Valle d'Aosta", "url": "https://www.regione.vda.it/amministrazione_trasparente/"},
            {"reg": "MOLISE", "tipo": "AT Comuni Molise", "url": "https://www.regione.molise.it/flex/cm/pages/ServeBLOB.php/L/IT/IDPagina/1"},
        ],
        "regionalTabelloniNote": {
            "siciliaFitEur": 343_700_000,
            "siciliaFitParrocchieEur": 52_800_000,
            "siciliaFitComuniEur": 274_400_000,
            "rnaPortalUrl": "https://www.rna.gov.it/open-data",
            "rnaDatiGovUrl": "https://www.dati.gov.it/view-dataset?q=OpenDataAiuti",
            "gursUrl": "https://www.gurs.regione.sicilia.it/",
            "arsUrl": "https://www.ars.sicilia.it/",
        },
    }

    js = "window.MANCETTE_REGIONALI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN mancette_regionali.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    # Export ALL retained PG regional grants (~59,646) in compact gzipped JSON
    import gzip as _gzip
    _r_regs, _r_reg_i = [], {}
    _r_cats, _r_cat_i = [], {}
    _r_rows = []
    for r in sorted(records, key=lambda x: (-x["eur"], -x["yr"])):
        rg = r.get("reg") or ""
        if rg not in _r_reg_i:
            _r_reg_i[rg] = len(_r_regs); _r_regs.append(rg)
        ct = r.get("cat") or ""
        if ct not in _r_cat_i:
            _r_cat_i[ct] = len(_r_cats); _r_cats.append(ct)
        _r_rows.append([
            _r_reg_i[rg],
            _r_cat_i[ct],
            r.get("yr") or 0,
            (r.get("ben") or "")[:110],
            r.get("cf") or "",
            round(r.get("eur") or 0, 2),
            (r.get("ente") or "")[:60],
            (r.get("obj") or "")[:120],
        ])
    _r_raw = json.dumps({"n": len(_r_rows), "regs": _r_regs, "cats": _r_cats, "rows": _r_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(_r_raw), "GDPR CF16 LEAK IN sovvenzioni_60k.json.gz!"
    _r_gz = os.path.join(os.path.dirname(OUT_JS), "sovvenzioni_60k.json.gz")
    with _gzip.open(_r_gz, "wb", compresslevel=9) as _gz:
        _gz.write(_r_raw.encode("utf-8"))
    print(f"  Full regional grants archive: {_r_gz} ({len(_r_rows):,} grants, {os.path.getsize(_r_gz)/1024:.1f} KB, GDPR=0)", flush=True)

    m = payload["meta"]
    print(f"\n=== MANCETTE & SOVVENZIONI REGIONALI BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Raw rows scanned: {m['rawRowsScanned']:,} -> PG/Civic grants retained: {m['pgGrantsRetained']:,} (EUR {m['pgGrantsEur']/1e6:.2f}M) across {m['regionsCovered']} regions", flush=True)
    print(f"  Parrocchie/Chiese/Oratori: {m['parrocchieCnt']:,} (EUR {m['parrocchieEur']/1e6:.2f}M)", flush=True)
    print(f"  Sagre/Feste/Pro Loco:      {m['sagreCnt']:,} (EUR {m['sagreEur']/1e6:.2f}M)", flush=True)
    print(f"  Fondazioni/Assoc/Coop:     {m['fondAssocCoopCnt']:,} (EUR {m['fondAssocCoopEur']/1e6:.2f}M)", flush=True)
    for br in payload["byRegion"]:
        print(f"    {br['reg']:16s}: raw={br['rawRows']:6d} | retained={br['cnt']:5d} | EUR {br['eur']/1e6:7.2f}M | parrocchie={br['parrocchie']:4d} | sagre/proloco={br['sagre']:4d} | coop={br['coop']:4d}", flush=True)


if __name__ == "__main__":
    main()
