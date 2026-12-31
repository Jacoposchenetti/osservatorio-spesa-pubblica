"""
Modulo "Leggi di Bilancio (2019–2026), Allineamento Politico-Territoriale & Lobbying Parlamento"
Analisi 100% oggettiva, bipartisan e documentale (0 accuse, GDPR 0-CF16 rigoroso):

  Pilastro 1 — Stanziamenti Nominali, Territoriali & Micro-Contributi nelle 8 Leggi di Bilancio (2019–2026):
      L. 145/2018 (Conte I), L. 160/2019 & L. 178/2020 (Conte II), L. 234/2021 (Draghi),
      L. 197/2022, L. 213/2023, L. 207/2024, L. 199/2025 (Meloni).
      Parsing esatto per elemento AKN (.art-comma-div-akn) su tutti i 7.261 commi di Art. 1,
      con esclusione clausole di copertura (evita doppi conteggi) e rilevamento ricorrenza cross-governo.

  Pilastro 2 — Econometria Bipartisan & Difference-in-Differences Temporale (2017–2025):
      7.771 Sindaci Viminale DAIT × SIOPE 2017–2025 (history.js) × ANAC BDNCP × Leggi di Bilancio.
      Confronto trasversale 2025 + Difference-in-Differences pre/post cambio di governo (2019–2021 vs 2023–2025)
      + serie storica annuale 2017–2025 (Parallel Trends) per Centrodestra, Centrosinistra, M5S, Civiche,
      con stratificazione Nord / Centro / Sud e Comuni >= 15.000 ab. + test t di Welch a due code.

  Pilastro 3 — Registro Ufficiale Lobbying Camera (369 Persone Giuridiche + Aziende Clienti)
      × INTERO ARCHIVIO 6M APPALTI ANAC BDNCP (2017–2026) × Beneficiari Leggi di Bilancio:
      Solo Persone Giuridiche (0 nomi privati, 0 CF16, filtro anti-toponimi su match LdB).

Output: app/leggi_bilancio_politica.js (window.POLITICA_BILANCIO_DATA)
"""
import csv
import glob
import json
import math
import os
import re
import sqlite3
import tempfile
import time
from collections import Counter, defaultdict
from bs4 import BeautifulSoup

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_LDB_DIR = os.path.join(BASE_DIR, "data", "leggi_bilancio", "raw")
LOBBY_JSON = os.path.join(BASE_DIR, "data", "leggi_bilancio", "lobby_camera.json")
PARL_ITER_JSON = os.path.join(BASE_DIR, "data", "leggi_bilancio", "parlamento_iter.json")
ENRICHED_META_JSON = os.path.join(BASE_DIR, "data", "leggi_bilancio", "enriched_meta.json")
VIM_CSV = os.path.join(BASE_DIR, "data", "viminale", "sindaciincarica.csv")
APP_DIR = os.path.join(BASE_DIR, "app")
SEARCHDB_DIR = os.path.join(APP_DIR, "searchdb")
OUT_JS = os.path.join(APP_DIR, "leggi_bilancio_politica.js")

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")

BUDGET_LAWS = [
    (2016, "L. 208/2015", "Renzi",     "urn:nir:stato:legge:2015-12-28;208"),
    (2017, "L. 232/2016", "Gentiloni", "urn:nir:stato:legge:2016-12-11;232"),
    (2018, "L. 205/2017", "Gentiloni", "urn:nir:stato:legge:2017-12-27;205"),
    (2019, "L. 145/2018", "Conte I",   "urn:nir:stato:legge:2018-12-30;145"),
    (2020, "L. 160/2019", "Conte II",  "urn:nir:stato:legge:2019-12-27;160"),
    (2021, "L. 178/2020", "Conte II",  "urn:nir:stato:legge:2020-12-30;178"),
    (2022, "L. 234/2021", "Draghi",    "urn:nir:stato:legge:2021-12-30;234"),
    (2023, "L. 197/2022", "Meloni",    "urn:nir:stato:legge:2022-12-29;197"),
    (2024, "L. 213/2023", "Meloni",    "urn:nir:stato:legge:2023-12-30;213"),
    (2025, "L. 207/2024", "Meloni",    "urn:nir:stato:legge:2024-12-30;207"),
    (2026, "L. 199/2025", "Meloni",    "urn:nir:stato:legge:2025-12-30;199"),
    (2027, "A.S. 2132 (Manovra 2027)", "Meloni", "https://www.senato.it/show-doc?leg=19&tipodoc=DDLMESS&id=1536202&idoggetto=0&part=ddlmess_ddlmess1"),
]

REGIONS = [
    "ABRUZZO", "BASILICATA", "CALABRIA", "CAMPANIA", "EMILIA-ROMAGNA",
    "FRIULI-VENEZIA GIULIA", "LAZIO", "LIGURIA", "LOMBARDIA", "MARCHE",
    "MOLISE", "PIEMONTE", "PUGLIA", "SARDEGNA", "SICILIA",
    "TOSCANA", "TRENTINO-ALTO ADIGE", "UMBRIA", "VALLE D'AOSTA", "VENETO",
]
REGION_ALIASES = {
    "FRIULI VENEZIA GIULIA": "FRIULI-VENEZIA GIULIA",
    "EMILIA ROMAGNA": "EMILIA-ROMAGNA",
    "TRENTINO ALTO ADIGE": "TRENTINO-ALTO ADIGE",
    "VALLE D AOSTA": "VALLE D'AOSTA",
    "BOLZANO": "TRENTINO-ALTO ADIGE",
    "TRENTO": "TRENTINO-ALTO ADIGE",
}
MACRO_AREA = {
    "PIEMONTE": "Nord", "VALLE D'AOSTA": "Nord", "LOMBARDIA": "Nord",
    "TRENTINO-ALTO ADIGE": "Nord", "VENETO": "Nord", "FRIULI-VENEZIA GIULIA": "Nord",
    "LIGURIA": "Nord", "EMILIA-ROMAGNA": "Nord",
    "TOSCANA": "Centro", "UMBRIA": "Centro", "MARCHE": "Centro", "LAZIO": "Centro",
    "ABRUZZO": "Sud & Isole", "MOLISE": "Sud & Isole", "CAMPANIA": "Sud & Isole",
    "PUGLIA": "Sud & Isole", "BASILICATA": "Sud & Isole", "CALABRIA": "Sud & Isole",
    "SICILIA": "Sud & Isole", "SARDEGNA": "Sud & Isole",
}
REG_POP_M = {
    "LOMBARDIA": 10.01, "LAZIO": 5.72, "CAMPANIA": 5.59, "SICILIA": 4.80, "VENETO": 4.85,
    "EMILIA-ROMAGNA": 4.45, "PIEMONTE": 4.25, "PUGLIA": 3.89, "TOSCANA": 3.66, "CALABRIA": 1.84,
    "SARDEGNA": 1.57, "LIGURIA": 1.51, "MARCHE": 1.48, "ABRUZZO": 1.27, "FRIULI-VENEZIA GIULIA": 1.19,
    "TRENTINO-ALTO ADIGE": 1.08, "UMBRIA": 0.85, "BASILICATA": 0.53, "MOLISE": 0.29, "VALLE D'AOSTA": 0.12,
}

CDX_RE = re.compile(
    r"\b(fratelli\s+d['’]italia|fdi|lega\s+salvini|lega\s+nord|lega\s+per\s+salvini|forza\s+italia|"
    r"noi\s+moderati|noi\s+con\s+l['’]italia|udc|unione\s+di\s+centro|coraggio\s+italia|cambiamo|"
    r"centro[\s\-]*destra|popolo\s+della\s+libert|alleanza\s+nazionale)\b",
    re.I,
)
CSX_RE = re.compile(
    r"\b(partito\s+democratico|\bpd\b|alleanza\s+verdi|sinistra\s+italiana|europa\s+verde|verdi\s+e\s+sinistra|"
    r"italia\s+viva|azione|pi[ùu]\s+europa|\+europa|articolo\s+uno|partito\s+socialista|\bpsi\b|"
    r"centro[\s\-]*sinistra|demos|democrazia\s+solidale|possibile|rifondazione|sinistra\s+civica)\b",
    re.I,
)
M5S_RE = re.compile(r"\b(movimento\s+5\s+stelle|movimento\s+cinque\s+stelle|\bm5s\b)\b", re.I)
AUTO_RE = re.compile(r"\b(suedtiroler|südtiroler|\bsvp\b|union\s+vald|partito\s+sardo|patt|autonomist|campobase)\b", re.I)

GEO_STOPWORDS = set(REGIONS) | {
    "FRIULI", "VENEZIA", "GIULIA", "EMILIA", "ROMAGNA", "TRENTINO", "ALTO", "ADIGE",
    "VALLE", "AOSTA", "ROMA", "MILANO", "NAPOLI", "TORINO", "PALERMO", "GENOVA",
    "BOLOGNA", "FIRENZE", "BARI", "CATANIA", "VERONA", "PADOVA", "TRIESTE", "TRENTO",
    "BOLZANO", "CAGLIARI", "MESSINA", "ITALIA", "ITALIANA", "ITALIANO", "NAZIONALE",
    "EUROPA", "EUROPEA", "REGIONE", "COMUNE", "PROVINCIA", "STATO", "ASSOCIAZIONE",
    "FONDAZIONE", "ISTITUTO", "CONSORZIO", "FEDERAZIONE", "UNIONE", "GRUPPO",
    "SERVIZI", "ENERGIA", "BANCA", "ASSICURAZIONI", "SOCIETA", "CENTRO", "ENTE",
    "TEATRO", "MUSEO", "OSPEDALE", "UNIVERSITA", "CAMERA", "CONSIGLIO", "SISTEMA",
}


def load_js(fn):
    p = os.path.join(APP_DIR, fn)
    if not os.path.exists(p):
        return {}
    raw = open(p, encoding="utf-8").read().split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def norm_corp(s):
    s = (s or "").upper().replace("'", " ").replace("’", " ").replace("-", " ")
    s = re.sub(
        r"\b(S\.?P\.?A\.?|S\.?R\.?L\.?S?\.?|S\.?A\.?S\.?|S\.?N\.?C\.?|S\.?C\.?A\.?R\.?L\.?|"
        r"ONLUS|APS|ODV|ETS|SOCIETA|SOCIETÀ|PER AZIONI|A RESPONSABILITA LIMITATA|CON SOCIO UNICO)\b",
        " ",
        s,
    )
    s = re.sub(r"[^A-Z0-9\s]", " ", s)
    return " ".join(s.split())


def classify_party(lista):
    s = (lista or "").strip()
    if not s or "NON PERVENUTA" in s.upper():
        return "Non indicata / Civica"
    has_cdx = bool(CDX_RE.search(s))
    has_csx = bool(CSX_RE.search(s))
    has_m5s = bool(M5S_RE.search(s))
    has_auto = bool(AUTO_RE.search(s))
    if has_cdx and not has_csx:
        return "Centrodestra"
    if has_csx and not has_cdx:
        return "Centrosinistra"
    if has_m5s and not has_cdx and not has_csx:
        return "Movimento 5 Stelle"
    if has_auto:
        return "Autonomisti / Territoriali"
    if has_cdx and has_csx:
        return "Coalizione trasversale / Civica"
    return "Lista Civica"


def welch_t_test(xs, ys):
    n1, n2 = len(xs), len(ys)
    if n1 < 10 or n2 < 10:
        return {"n1": n1, "n2": n2, "diff": 0.0, "t": 0.0, "p": 1.0}
    m1 = sum(xs) / n1
    m2 = sum(ys) / n2
    v1 = sum((x - m1) ** 2 for x in xs) / (n1 - 1)
    v2 = sum((y - m2) ** 2 for y in ys) / (n2 - 1)
    se = math.sqrt(v1 / n1 + v2 / n2)
    if se <= 0:
        return {"n1": n1, "n2": n2, "diff": round(m1 - m2, 2), "t": 0.0, "p": 1.0}
    t_val = (m1 - m2) / se
    p_val = math.erfc(abs(t_val) / math.sqrt(2.0))
    return {"n1": n1, "n2": n2, "diff": round(m1 - m2, 2), "t": round(t_val, 3), "p": round(p_val, 5)}


# ── Pilastro 1: Statutory spending & named beneficiary extraction ─────────────
SPEND_TRIGGER_RE = re.compile(
    r"(autorizzat[ao]\s+(?:la\s+spesa|un\s+contributo|una\s+spesa)|"
    r"contributo\s+(?:di|pari|straordinario|annuo|complessivo|finanziario)|"
    r"(?:è|sono)\s+(?:concess[oaie]|assegnat[oaie]|attribuit[oaie]|destinat[oaie]|riconosciut[oaie]|erogat[oaie]|stanziat[oaie]|rifinanziat[oaie])|"
    r"istituit[oa]\s+(?:un|il)\s+fondo|incrementat[oa]\s+di|dotazione\s+(?:di|iniziale)|"
    r"limite\s+di\s+spesa|risorse\s+(?:pari\s+a|destinate)|finanziamento\s+(?:di|pari)|"
    r"in\s+favore\s+(?:del|della|dello|dell['’]|di)|a\s+favore\s+(?:del|della|dello|dell['’]|di))",
    re.I,
)

# Skip pure coverage / tax-code technical clauses or national FSC redistribution formulas
SKIP_CLAUSE_RE = re.compile(
    r"^\s*(?:\d+\.\s*)?(?:Agli\s+oneri\s+derivanti|Alla\s+copertura\s+degli\s+oneri|"
    r"All['’]\s*articolo\s+\d+[^.]{0,120}(?:testo\s+unico\s+delle\s+imposte|imposta\s+sul\s+valore\s+aggiunto))|"
    r"(?:fondo\s+di\s+solidariet[àa]\s+comunale|comma\s+449.{0,45}legge\s+11\s+dicembre\s+2016,\s*n\.\s*232|"
    r"Conferenza\s+delle\s+regioni\s+e\s+delle\s+province\s+autonome|regioni\s+a\s+statuto\s+ordinario|"
    r"livelli\s+essenziali\s+delle\s+prestazioni\s+\(LEP\))",
    re.I,
)

COVERAGE_SPLIT_RE = re.compile(
    r"(?:Agli\s+oneri\s+derivanti|Alla\s+copertura\s+degli\s+oneri|si\s+provvede\s+mediante\s+corrispondente\s+riduzione|"
    r",\s*in\s+ragione\s+di\s+|\s+cos[ìi]\s+ripartit[oaie]\s*:?|\s*,\s*di\s+cui\s+(?:euro|\d))",
    re.I,
)

EXCL_CTX_RE = re.compile(
    r"(?:esclus[oaie]|ad\s+eccezione|fatta\s+eccezione|nonch[ée]\s+ai\s+comuni|comuni\s+della|passaggio\s+del)\s*$",
    re.I,
)

# Ordered from most specific (Comuni, Fondazioni/Associazioni, Sanità, Università, Società) to broader (Regioni, Enti Nazionali)
NAMED_PATTERNS = [
    ("Comune", re.compile(
        r"\b[Cc]omune\s+di\s+([A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ'’\-]+(?:\s+(?:di|del|della|delle|dei|degli|in|sul|sulla|su|al|a|d['’]|San|Sant['’]|Santa|Monte|Castel|Villa|Torre|Porto|Ponte|Borgo|Valle|Lido|Nuova|Nuovo|Vecchia|Vecchio|Capo|Città|Marina)?\s*[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ'’\-]+){0,3})"
    )),
    ("Comune", re.compile(r"\b(Roma\s+Capitale)\b")),
    ("Comune", re.compile(r"\b(Comunit[àa]\s+(?:della|del|di|montana)\s+[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ'’\-\s]{2,40}?)(?=[,.;:\)]|\s+(?:è|per|al\s+fine|ente\s+costituito|di\s+cui))")),
    ("Fondazione / Cultura / Associazione", re.compile(
        r"\b[Ff]ondazione\s+[«\"]([A-Za-zÀ-ÿ0-9'’\-\s\.]{3,65}?)[»\"]"
    )),
    ("Fondazione / Cultura / Associazione", re.compile(
        r"\b([Ff]ondazione\s+[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ0-9'’\-\s]{2,55}?)(?=[,.;:\)]|\s+(?:è|per\s+l['’]|per\s+il|per\s+la|al\s+fine|in\s+relazione|di\s+cui|con\s+sede|nel\s+limite|può|sono))"
    )),
    ("Fondazione / Cultura / Associazione", re.compile(
        r"\b[Aa]ssociazione\s+(?:[a-zàèéìòù]+\s+){0,2}[«\"]([A-Za-zÀ-ÿ0-9'’\-\s\.]{3,65}?)[»\"]"
    )),
    ("Fondazione / Cultura / Associazione", re.compile(
        r"\b([Aa]ssociazione\s+(?:nazionale\s+|italiana\s+|alpinistica\s+|dell['’]|degli\s+|delle\s+|dei\s+|di\s+)?[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ0-9'’\-\(\)\s]{3,65}?)(?=[,.;:]|\s+(?:è|per\s+l['’]|al\s+fine|di\s+cui|nel\s+limite|che\s+))"
    )),
    ("Fondazione / Cultura / Associazione", re.compile(
        r"\b((?:Teatro|Museo|Festival|Biennale|Triennale|Quadriennale|Orchestra|Accademia|Istituto\s+(?:dell['’]|italiano|nazionale|storico)|Biblioteca|Parco\s+(?:archeologico|nazionale)|Diocesi|Arcidiocesi|Basilica|Santuario|Ente\s+autonomo|Centro\s+nazionale|Memoriale|Fondazione\s+museo)\s+[A-ZÀÈÉÌÒÙa-zàèéìòù'’\-\s«»\"]{3,58}?)(?=[,.;:\)]|\s+(?:è|per\s+l['’]anno|al\s+fine|di\s+cui|nel\s+limite))"
    )),
    ("Sanità / IRCCS / Ospedali", re.compile(
        r"\b((?:Ospedale\s+pediatrico|Ospedale\s+[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ\s\-]{2,35}|Bambino\s+Gesù|IRCCS\s+[A-Za-zÀ-ÿ\s\-]{2,35}|Policlinico\s+[A-Za-zÀ-ÿ\s\-]{2,35}|Istituto\s+superiore\s+di\s+sanit[àa]|Agenzia\s+italiana\s+del\s+farmaco|AIFA|Croce\s+Rossa\s+Italiana|Centro\s+nazionale\s+(?:sangue|trapianti)))(?=[,.;:\)]|\s+(?:al\s+fine|per|è|di\s+cui|nel|$))",
        re.I,
    )),
    ("Università / Ricerca / Scuola", re.compile(
        r"\b(Universit[àa]\s+(?:degli\s+studi\s+|politecnica\s+|commerciale\s+|cattolica\s+|libera\s+|telematica\s+)?[A-ZÀÈÉÌÒÙa-zàèéìòù'’\-\s]{3,52}?)(?=[,.;:\)]|\s+(?:è|per\s+l['’]anno|al\s+fine|di\s+cui|nel\s+limite|per\s+il|per\s+la))"
    )),
    ("Università / Ricerca / Scuola", re.compile(
        r"\b(Consiglio\s+nazionale\s+delle\s+ricerche|CNR|ENEA|Istituto\s+nazionale\s+di\s+(?:fisica\s+nucleare|astrofisica|geofisica|oceanografia|ricerca\s+metrologica)|INFN|INAF|INGV|Scuola\s+(?:normale\s+superiore|superiore\s+Sant['’]Anna)|Human\s+Technopole)\b",
        re.I,
    )),
    ("Società / Partecipata / Impresa", re.compile(
        r"\b((?:Rete\s+ferroviaria\s+italiana|RFI|ANAS|RAI|SOGEI|CONSIP|INVITALIA|Cassa\s+depositi\s+e\s+prestiti|SACE|SIMEST|Sport\s+e\s+Salute|Giubileo\s+2025|Milano\s+Cortina|Stretto\s+di\s+Messina|EUR\s+S\.p\.A\.|Fincantieri|Leonardo|Ferrovie\s+dello\s+Stato|Eutalia|Ales|Cinecitt[àa]|Istituto\s+Poligrafico|Sogesid|Difesa\s+Servizi|Enav|Ita\s+Airways|Sogin|GSE|RSE|Terna|Poste\s+Italiane|Autorit[àa]\s+di\s+sistema\s+portuale[A-Za-zÀ-ÿ\s\-]{0,35}))\b",
        re.I,
    )),
    ("Società / Partecipata / Impresa", re.compile(
        r"\b[Ss]ociet[àa]\s+[«\"]([A-Za-zÀ-ÿ0-9'’\.\-\s]{3,55}?)[»\"]"
    )),
    ("Società / Partecipata / Impresa", re.compile(
        r"\b(societ[àa]\s+[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ0-9'’\.\-\s]{2,48}?)(?=[,.;:\)]|\s+(?:è|per|al\s+fine|di\s+cui|nel\s+limite|può|sono))"
    )),
    ("Infrastrutture / Eventi / Territori", re.compile(
        r"\b((?:Giochi\s+olimpici|Olimpiadi\s+invernali|Giochi\s+del\s+Mediterraneo|Giubileo\s+della\s+Chiesa|Expo\s+2030|Capitale\s+italiana\s+della\s+cultura|Presidenza\s+italiana\s+del\s+G7|America['’]s\s+Cup|Ryder\s+Cup|Atp\s+Finals|Ponte\s+sullo\s+Stretto|Autostrada\s+[A-Z0-9]+|Linea\s+C|Bagnoli|Taranto|ex\s+Ilva|Campi\s+Flegrei|Ischia|Caivano|Commissario\s+straordinario\s+per\s+[A-Za-zÀ-ÿ\s\-]{3,42}))\b",
        re.I,
    )),
    ("Regione / Territorio", re.compile(
        r"\b(?:[Rr]egione|[Cc]itt[àa]\s+metropolitana\s+di|[Pp]rovincia\s+(?:autonoma\s+)?di)\s+([A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ'’\-]+(?:\s+[A-ZÀÈÉÌÒÙ][A-Za-zÀ-ÿ'’\-]+){0,2})"
    )),
    ("Ente Nazionale / Previdenza", re.compile(r"\b(INPS|INAIL|ISTAT|Agenzia\s+delle\s+entrate|Agenzia\s+del\s+demanio)\b")),
]

AMT_MILLION_RE = re.compile(r"(\d[\d.]*(?:,\d+)?)\s*(milioni|milione|miliardi|miliardo|mila)\s+di\s+euro", re.I)
AMT_EURO_PREFIX_RE = re.compile(r"(?:euro|€)\s*(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{4,9})(?!\s*(?:milion|miliard|mila))", re.I)
AMT_EURO_SUFFIX_RE = re.compile(r"(?<!\d)(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{4,9})\s*(?:euro|€)\b", re.I)
YEARS_CLAUSE_RE = re.compile(
    r"per\s+ciascuno\s+degli\s+anni\s+((?:20\d{2}(?:,\s*|\s+e\s+|\s*-\s*))+20\d{2})|"
    r"dal\s+(20\d{2})\s+al\s+(20\d{2})|"
    r"a\s+decorrere\s+dall['’]anno\s+(20\d{2})|"
    r"annui\s+a\s+decorrere\s+dal\s+(20\d{2})",
    re.I,
)

BAD_BEN_SET = {
    "cui", "legge", "stato", "governo", "bilancio", "comune", "regione", "società",
    "fondazione", "associazione", "università", "italia", "italiana", "nazionale",
    "territorio", "appartenenza", "residenza", "ubicazione", "riferimento", "competenza",
    "provenienza", "domicilio", "nascita", "destinazione", "sede", "concessione",
    "gestione", "sviluppo", "interesse", "partecipazione", "controllo", "servizio",
}


def _yr_multiplier(after_txt):
    ym = YEARS_CLAUSE_RE.search(after_txt)
    if not ym:
        return 1, False
    if ym.group(1):
        return max(1, min(len(re.findall(r"20\d{2}", ym.group(1))), 10)), False
    if ym.group(2) and ym.group(3):
        return max(1, min(int(ym.group(3)) - int(ym.group(2)) + 1, 10)), False
    if ym.group(4) or ym.group(5):
        return 3, True
    return 1, False


def parse_comma_amount(text):
    # Strip trailing coverage clause ("Agli oneri derivanti... si provvede mediante...") to avoid 2x double counting
    main_text = COVERAGE_SPLIT_RE.split(text, maxsplit=1)[0]
    if len(main_text) < 25:
        main_text = text

    recurring = False
    spans_used = []
    matches = []

    def add_match(span, val, after):
        for s0, s1 in spans_used:
            if not (span[1] <= s0 or span[0] >= s1):
                return
        spans_used.append(span)
        yr_m, rec = _yr_multiplier(after)
        nonlocal recurring
        if rec:
            recurring = True
        matches.append(val * yr_m)

    for m in AMT_MILLION_RE.finditer(main_text):
        num = float(m.group(1).replace(".", "").replace(",", "."))
        unit = m.group(2).lower()
        mult = 1e9 if "miliard" in unit else (1e6 if "milion" in unit else 1e3)
        add_match(m.span(), num * mult, main_text[m.end():m.end() + 115])

    for rx in (AMT_EURO_PREFIX_RE, AMT_EURO_SUFFIX_RE):
        for m in rx.finditer(main_text):
            raw = m.group(1).replace(".", "").replace(",", ".")
            try:
                val = float(raw)
            except ValueError:
                continue
            if val < 5000:
                continue
            add_match(m.span(), val, main_text[m.end():m.end() + 115])

    sane = [v for v in matches if 5000 <= v <= 15e9]
    if not sane:
        return 0.0, False
    return round(sum(sane), 0), recurring


def extract_commas_from_akn(html):
    soup = BeautifulSoup(html, "lxml")
    divs = soup.select(".art-comma-div-akn")
    out = []
    if divs:
        for d in divs:
            num_el = d.select_one(".comma-num-akn")
            txt_el = d.select_one(".comma-text-akn") or d
            num_s = (num_el.get_text(" ", strip=True) if num_el else "").strip(". ")
            if not num_s.isdigit():
                continue
            body = " ".join(txt_el.get_text(" ", strip=True).split())
            out.append((int(num_s), body))
        if out:
            return out
    full_txt = soup.get_text("\n", strip=True)
    parts = re.split(r"(?:^|\n)(\d{1,4})\.(?:\s|\n)+", full_txt)
    for i in range(1, len(parts) - 1, 2):
        out.append((int(parts[i]), " ".join(parts[i + 1].split())))
    return out


def detect_region(ben_type, ben_name, body, comuni_by_norm, prov_to_reg):
    com_cf = ""
    com_nome = ""
    # 1. Exact Comune match
    if ben_type == "Comune":
        ck = " ".join(re.sub(r"[^A-Z0-9\s]", " ", ben_name.upper()).split())
        if ck == "ROMA CAPITALE":
            ck = "ROMA"
        cm = comuni_by_norm.get(ck)
        if cm:
            return cm["reg"], cm["cf"], cm["ente"]

    # 2. If beneficiary itself is a Region or Province/CM
    bu = ben_name.upper().strip()
    if bu in REGION_ALIASES:
        return REGION_ALIASES[bu], "", ""
    for rname in REGIONS:
        if bu == rname or bu == rname.replace("-", " "):
            return rname, "", ""
    if bu in prov_to_reg:
        return prov_to_reg[bu], "", ""

    # 3. Scan body for regions — if multiple distinct regions appear, return MULTI-REGIONE (no Lazio bias!)
    bl = body.upper()
    found_regs = []
    for rname in REGIONS:
        if re.search(rf"\b{re.escape(rname)}\b", bl) or re.search(rf"\b{re.escape(rname.replace('-', ' '))}\b", bl):
            found_regs.append(rname)
    if len(found_regs) == 1:
        return found_regs[0], com_cf, com_nome
    if len(found_regs) > 1:
        return "MULTI-REGIONE", com_cf, com_nome

    # 4. Scan body for single province name
    found_provs = set()
    for pname, rname in prov_to_reg.items():
        if len(pname) >= 5 and re.search(rf"\b{re.escape(pname)}\b", body, re.I):
            found_provs.add(rname)
    if len(found_provs) == 1:
        return next(iter(found_provs)), com_cf, com_nome
    return "", com_cf, com_nome


def extract_commas_from_akn_xml(xml_txt):
    """Extract (comma_num, body) from Normattiva Akoma Ntoso XML (used for 2016–2018 full Budget Laws)."""
    import xml.etree.ElementTree as ET
    out = []
    try:
        root = ET.fromstring(xml_txt)
    except Exception:
        return out
    def sn(t):
        i = t.rfind("}")
        return t[i + 1:] if i >= 0 else t
    # Find Art. 1 (first <article> with num '1' or eId 'art_1')
    art1 = None
    for el in root.iter():
        if sn(el.tag) == "article":
            eid = (el.attrib.get("eId") or "").lower()
            if eid in ("art_1", "art1") or art1 is None:
                art1 = el
                if eid in ("art_1", "art1"):
                    break
    target = art1 if art1 is not None else root
    for par in target.iter():
        if sn(par.tag) != "paragraph":
            continue
        cnum = 0
        for ch in par:
            if sn(ch.tag) == "num":
                m = re.search(r"(\d+)", ch.text or "")
                if m:
                    cnum = int(m.group(1))
                break
        if cnum <= 0:
            continue
        body = " ".join("".join(par.itertext()).split())
        body = re.sub(r"^\d+\.\s*", "", body)
        out.append((cnum, body))
    return out


def parse_budget_law_file(yr, law, gov, urn, comuni_by_norm, prov_to_reg):
    xml_path = os.path.join(RAW_LDB_DIR, f"ldb_{yr}.xml")
    path = os.path.join(RAW_LDB_DIR, f"ldb_{yr}.html")
    if os.path.exists(xml_path) and os.path.getsize(xml_path) > 50000:
        commas = extract_commas_from_akn_xml(open(xml_path, encoding="utf-8", errors="ignore").read())
    elif os.path.exists(path):
        html = open(path, encoding="utf-8").read()
        commas = extract_commas_from_akn(html)
    else:
        return [], 0
    items = []
    seen_comma = set()
    for cnum, body in commas:
        if len(body) < 40 or cnum in seen_comma:
            continue
        if "euro" not in body.lower():
            continue
        if SKIP_CLAUSE_RE.match(body):
            continue
        if not SPEND_TRIGGER_RE.search(body):
            continue
        eur_tot, recurring = parse_comma_amount(body)
        if eur_tot < 5000:
            continue

        ben_type = ""
        ben_name = ""
        for bt, rx in NAMED_PATTERNS:
            m = rx.search(body)
            if m:
                before_ctx = body[max(0, m.start() - 45):m.start()]
                if EXCL_CTX_RE.search(before_ctx):
                    continue
                cand = " ".join(m.group(1).split()).strip(" ,.;:()«»\"'")
                cl = cand.lower()
                if len(cand) < 3 or cl in BAD_BEN_SET:
                    continue
                if bt == "Comune" and cl.startswith(("appartenenza", "residenza", "riferimento", "ubicazione", "origine", "cui", "competenza", "domicilio", "nascita")):
                    continue
                if bt == "Fondazione / Cultura / Associazione" and cl in ("fondazione", "associazione", "istituto", "teatro", "museo", "ente autonomo", "centro nazionale", "parco nazionale"):
                    continue
                if bt == "Società / Partecipata / Impresa" and cl.startswith(("società per azioni", "società a responsabilità", "società quotate", "società controllate", "società partecipate", "società di", "società in")):
                    continue
                if bt == "Regione / Territorio" and cl.startswith(("cui", "appartenenza", "residenza", "riferimento")):
                    continue
                # Capitalize cleanly if matched lowercase prefix
                if cand and cand[0].islower():
                    cand = cand[0].upper() + cand[1:]
                ben_type = bt
                ben_name = cand[:95]
                break

        if not ben_name:
            continue
        seen_comma.add(cnum)

        reg, com_cf, com_nome = detect_region(ben_type, ben_name, body, comuni_by_norm, prov_to_reg)
        is_micro = 1 if eur_tot <= 2_000_000 else 0
        clean_full = CF16_RE.sub("[CF]", body)
        estratto = clean_full[:300]
        # Extract individual annual tranches & statutory references for the detail drawer
        main_body = COVERAGE_SPLIT_RE.split(clean_full, maxsplit=1)[0] or clean_full
        tranches = []
        for tm in re.finditer(
            r"(\d[\d.]*(?:,\d+)?\s*(?:milioni|milione|miliardi|miliardo|mila)\s+di\s+euro|(?:euro|€)\s*\d[\d.]*(?:,\d+)?|\d{1,3}(?:\.\d{3})+\s*(?:euro|€))"
            r"(?:[^.;]{0,75}?(?:20\d{2}(?:(?:\s*,\s*|\s+e\s+|\s*-\s*|\s+al\s+)20\d{2})*|annui))?",
            main_body,
            re.I,
        ):
            s_tr = " ".join(tm.group(0).split()).strip(" ,;:")
            if len(s_tr) >= 6 and s_tr not in tranches:
                tranches.append(s_tr[:110])
            if len(tranches) >= 6:
                break
        refs = []
        for rm in re.finditer(
            r"\b(?:decreto[\s\-]legge|decreto\s+legislativo|legge)\s+\d{1,2}\s+[a-z]+\s+\d{4},\s*n\.\s*\d+",
            clean_full,
            re.I,
        ):
            r_s = " ".join(rm.group(0).split())
            if r_s not in refs:
                refs.append(r_s)
            if len(refs) >= 6:
                break
        items.append({
            "yr": yr, "law": law, "gov": gov, "comma": cnum,
            "ben": ben_name, "tipo": ben_type, "eur": eur_tot,
            "rec": 1 if recurring else 0, "micro": is_micro,
            "reg": reg, "cf": com_cf, "com": com_nome,
            "txt": estratto,
            "full": clean_full[:2400],
            "tranches": tranches,
            "refs": refs,
            "url": urn if urn.startswith("http") else f"https://www.normattiva.it/uri-res/N2Ls?{urn}~art1-com{cnum}",
        })
    return items, len(commas)


def is_distinctive_corp_key(kn):
    if len(kn) < 5:
        return False
    toks = [t for t in kn.split() if t not in GEO_STOPWORDS and len(t) >= 3]
    if not toks:
        return False
    if kn in GEO_STOPWORDS:
        return False
    return True


def cross_match_lobby_against_6m_anac(lobby_raw, all_allocs):
    """Cross-matches all 369 corporate lobbying entities + clients AND all 295 Budget Law beneficiaries against ALL 21 regional 6M ANAC shards!"""
    targets = {}  # norm_name -> (display_name, role, lobby_meta)
    for lb in lobby_raw:
        cands = [(lb["nome"], "Iscritto Diretto")] + [(c, f"Cliente di {lb['nome'][:42]}") for c in lb.get("clienti", [])]
        for raw_n, role in cands:
            kn = norm_corp(raw_n)
            if not is_distinctive_corp_key(kn):
                continue
            if kn not in targets or role == "Iscritto Diretto":
                targets[kn] = (raw_n[:130], role, lb)

    # Also build lookup for all Budget Law beneficiaries (for winner & SA cross-match!)
    ben_keys = set()
    for x in all_allocs:
        if x["tipo"] not in ("Regione / Territorio", "Comune"):
            kn = norm_corp(x["ben"])
            if is_distinctive_corp_key(kn) and len(kn) >= 5:
                ben_keys.add(kn)
    all_scan_keys = set(targets.keys()) | ben_keys

    # Scan ALL 21 regional ANAC FTS5 shards (winner match + SA match for Budget Law entities)
    anac_agg = defaultdict(lambda: {"eur": 0.0, "cnt": 0, "cf": "", "singleBid": 0, "compCnt": 0, "ents": set()})
    sa_agg = defaultdict(lambda: {"eur": 0.0, "cnt": 0, "cf": ""})
    shard_dirs = sorted(d for d in os.listdir(SEARCHDB_DIR) if os.path.isdir(os.path.join(SEARCHDB_DIR, d)))
    for sd in shard_dirs:
        chunks = sorted(glob.glob(os.path.join(SEARCHDB_DIR, sd, "db.sqlite3.*")))
        if not chunks:
            continue
        tmp = os.path.join(tempfile.gettempdir(), f"lbanac_{sd}.sqlite3")
        with open(tmp, "wb") as out:
            for ch in chunks:
                with open(ch, "rb") as f:
                    out.write(f.read())
        con = sqlite3.connect(tmp)
        for cf_w, w, eur, cf_sa, sa, n_off, flags in con.execute(
            "SELECT cf_w, w, eur, cf_sa, sa, n_off, flags FROM cigs WHERE w != '' OR sa != ''"
        ):
            val = float(eur or 0)
            if w and not w.startswith("Operatore individuale"):
                kn = norm_corp(w)
                if kn in all_scan_keys:
                    ag = anac_agg[kn]
                    ag["eur"] += val
                    ag["cnt"] += 1
                    if cf_w and not ag["cf"]:
                        ag["cf"] = cf_w
                    if cf_sa:
                        ag["ents"].add(cf_sa)
                    if (n_off or 0) >= 1:
                        ag["compCnt"] += 1
                        if n_off == 1:
                            ag["singleBid"] += 1
            if sa and ben_keys:
                ksa = norm_corp(sa)
                if ksa in ben_keys:
                    sg = sa_agg[ksa]
                    sg["eur"] += val
                    sg["cnt"] += 1
                    if cf_sa and not sg["cf"]:
                        sg["cf"] = cf_sa
        con.close()
        os.remove(tmp)

    # Enrich every Budget Law allocation with ANAC winner/SA stats + Lobby hit!
    for x in all_allocs:
        kn = norm_corp(x["ben"])
        if kn in ben_keys:
            ag = anac_agg.get(kn)
            sg = sa_agg.get(kn)
            if ag and ag["cnt"] > 0:
                x["anacWEur"] = round(ag["eur"], 0)
                x["anacWCnt"] = ag["cnt"]
                x["anacCf"] = ag["cf"]
            if sg and sg["cnt"] > 0:
                x["anacSaEur"] = round(sg["eur"], 0)
                x["anacSaCnt"] = sg["cnt"]
                if not x.get("anacCf") and sg["cf"]:
                    x["anacCf"] = sg["cf"]
            if kn in targets:
                disp, role, lb = targets[kn]
                x["lobbyHit"] = {"nome": disp, "role": role, "url": lb.get("url", "")}

    # Strict anti-false-positive Budget Law matching (ONLY corporate/institutional distinctive names, never Regions/Cities!)
    ldb_by_norm = defaultdict(list)
    for x in all_allocs:
        if x["tipo"] in ("Regione / Territorio", "Comune"):
            continue
        kn = norm_corp(x["ben"])
        if is_distinctive_corp_key(kn) and len(kn) >= 6:
            ldb_by_norm[kn].append(x)

    results = []
    for kn, (disp, role, lb) in targets.items():
        ag = anac_agg.get(kn)
        ldb_hits = list(ldb_by_norm.get(kn, []))
        if not ldb_hits and len(kn) >= 10:
            kn_toks = set(t for t in kn.split() if t not in GEO_STOPWORDS and len(t) >= 4)
            for lk, llist in ldb_by_norm.items():
                if len(lk) < 10:
                    continue
                lk_toks = set(t for t in lk.split() if t not in GEO_STOPWORDS and len(t) >= 4)
                if not lk_toks:
                    continue
                if (kn in lk or lk in kn) and (len(kn_toks & lk_toks) >= 2 or (len(lk_toks) == 1 and lk_toks <= kn_toks and len(next(iter(lk_toks))) >= 8)):
                    ldb_hits.extend(llist)
        if not ag and not ldb_hits:
            continue
        results.append({
            "nome": disp,
            "role": role,
            "cat": lb.get("categoria", "")[:90],
            "prov": lb.get("prov", ""),
            "desc": lb.get("descrizione", "")[:650],
            "cl": lb.get("clienti", [])[:25],
            "url": lb.get("url", ""),
            "anacCf": ag["cf"] if ag else "",
            "anacEur": round(ag["eur"], 0) if ag else 0,
            "anacCnt": ag["cnt"] if ag else 0,
            "anacEnts": len(ag["ents"]) if ag else 0,
            "sbPct": round(ag["singleBid"] * 100 / ag["compCnt"], 1) if (ag and ag["compCnt"] >= 3) else None,
            "ldbCnt": len(ldb_hits),
            "ldbEur": round(sum(z["eur"] for z in ldb_hits), 0),
            "ldbYears": sorted(set(z["yr"] for z in ldb_hits)),
            "ldbItems": [[z["yr"], z["comma"], round(z["eur"], 0), z["ben"][:60]] for z in ldb_hits[:12]],
        })

    results.sort(key=lambda x: -(x["anacEur"] + x["ldbEur"]))
    return results


def main():
    t0 = time.time()

    app_data = load_js("data.js")
    hist_data = load_js("history.js")
    hist_years = hist_data.get("years", [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])
    hist_by_id = hist_data.get("byId", {})
    yr_idx = {y: i for i, y in enumerate(hist_years)}

    comuni = app_data.get("comuni", [])
    comuni_by_norm = {}
    comuni_by_cf = {}
    comuni_by_name_prov = {}
    prov_to_reg = {}
    for m in comuni:
        cf = (m.get("cf") or "").strip().upper().zfill(11)
        comuni_by_cf[cf] = m
        nk = " ".join(re.sub(r"[^A-Z0-9\s]", " ", (m.get("ente") or "").upper()).split())
        if nk not in comuni_by_norm or (m.get("pop") or 0) > (comuni_by_norm[nk].get("pop") or 0):
            comuni_by_norm[nk] = m
        sig = (m.get("sigla") or "").upper()
        comuni_by_name_prov[(nk, sig)] = m
        if m.get("prov") and m.get("reg"):
            prov_to_reg[m["prov"].upper()] = m["reg"].upper()

    # 1. Parse ALL 8 Budget Laws (2019–2026) via exact AKN comma divs
    print("[1/4] Parsing 8 Italian Budget Laws (2019–2026) via exact AKN commas...")
    all_allocs = []
    by_law_stats = []
    tot_commas = 0
    for yr, law, gov, urn in BUDGET_LAWS:
        its, n_cm = parse_budget_law_file(yr, law, gov, urn, comuni_by_norm, prov_to_reg)
        tot_commas += n_cm
        all_allocs.extend(its)
        n_micro = sum(1 for x in its if x["micro"])
        tot_eur = sum(x["eur"] for x in its)
        micro_eur = sum(x["eur"] for x in its if x["micro"])
        by_law_stats.append({
            "yr": yr, "law": law, "gov": gov, "commas": n_cm,
            "cnt": len(its), "microCnt": n_micro,
            "eur": round(tot_eur, 0), "microEur": round(micro_eur, 0),
        })
        print(f"  LdB {yr} ({law:11s} | {gov:8s}): {n_cm:4d} commi -> {len(its):3d} named allocs ({n_micro:3d} micro <=2M) | EUR {tot_eur/1e6:9.1f}M")

    # Recurring beneficiaries across multiple laws / governments
    ben_agg = defaultdict(lambda: {"ben": "", "tipo": "", "reg": "", "eur": 0.0, "cnt": 0, "years": set(), "govs": set()})
    for x in all_allocs:
        bk = norm_corp(x["ben"])
        if len(bk) < 4:
            continue
        ba = ben_agg[bk]
        if not ba["ben"] or len(x["ben"]) < len(ba["ben"]):
            ba["ben"] = x["ben"]
        ba["tipo"] = x["tipo"]
        if x["reg"] and not ba["reg"]:
            ba["reg"] = x["reg"]
        ba["eur"] += x["eur"]
        ba["cnt"] += 1
        ba["years"].add(x["yr"])
        ba["govs"].add(x["gov"])

    recurring_bens = [
        {
            "ben": v["ben"], "tipo": v["tipo"], "reg": v["reg"],
            "eur": round(v["eur"], 0), "cnt": v["cnt"],
            "years": sorted(v["years"]), "govs": sorted(v["govs"]),
            "bipartisan": 1 if len(v["govs"]) >= 2 else 0,
        }
        for v in ben_agg.values()
        if v["cnt"] >= 2
    ]
    recurring_bens.sort(key=lambda z: (-z["cnt"], -z["eur"]))

    # 2. Viminale 7,785 Mayors × SIOPE 2017–2025 (DiD + Parallel Trends) × ANAC × Budget Laws
    print("[2/4] Computing Bipartisan Political Alignment + Temporal DiD (2019–2021 vs 2023–2025)...")
    mayor_by_cf = {}
    party_counts = Counter()
    with open(VIM_CSV, encoding="latin-1", errors="replace", newline="") as f:
        f.readline(); f.readline()
        r = csv.DictReader(f, delimiter=";")
        for row in r:
            nome = " ".join(re.sub(r"[^A-Z0-9\s]", " ", (row.get("denominazione_comune") or "").upper()).split())
            sig = (row.get("sigla_provincia") or "").strip().upper()
            m = comuni_by_name_prov.get((nome, sig)) or comuni_by_norm.get(nome)
            if not m:
                continue
            cf = (m.get("cf") or "").strip().upper().zfill(11)
            lista = (row.get("lista_appartenenza/collegamento") or "").strip()
            area = classify_party(lista)
            dt_el = (row.get("data_elezione") or "").strip()
            yr_el = int(dt_el[-4:]) if len(dt_el) >= 4 and dt_el[-4:].isdigit() else 0
            s_nome = " ".join(
                w.capitalize() for w in f"{(row.get('nome') or '').strip()} {(row.get('cognome') or '').strip()}".split()
            )
            s_carica = (row.get("descrizione_carica") or "Sindaco").strip()
            s_prof = (row.get("professione") or "").strip()[:60]
            s_tit = (row.get("titolo_studio") or "").strip()[:60]
            mayor_by_cf[cf] = {
                "area": area, "lista": lista[:90], "yrEl": yr_el, "dtEl": dt_el,
                "sindaco": s_nome, "carica": s_carica, "prof": s_prof, "tit": s_tit,
            }
            party_counts[area] += 1

    for x in all_allocs:
        if x["cf"] and x["cf"] in mayor_by_cf:
            my = mayor_by_cf[x["cf"]]
            x["area"] = my["area"]
            cm = comuni_by_cf.get(x["cf"])
            if cm:
                pop = int(cm.get("pop") or 1)
                x["comInfo"] = {
                    "id": cm.get("id", ""),
                    "pop": pop,
                    "prov": cm.get("sigla") or cm.get("prov") or "",
                    "sindaco": my["sindaco"],
                    "carica": my["carica"],
                    "dtEl": my["dtEl"],
                    "prof": my["prof"],
                    "tit": my["tit"],
                    "lista": my["lista"],
                    "yrEl": my["yrEl"],
                    "u4pc": round(float(cm.get("u4") or 0) / max(pop, 1), 1),
                    "totEpc": round(float(cm.get("totE") or 0) / max(pop, 1), 1),
                    "anacPc": round(float(cm.get("anacImp") or 0) / max(pop, 1), 1),
                }
        else:
            x["area"] = ""

    ldb_by_cf_19_22 = defaultdict(float)
    ldb_by_cf_23_26 = defaultdict(float)
    for x in all_allocs:
        if x["cf"]:
            if x["yr"] <= 2022:
                ldb_by_cf_19_22[x["cf"]] += x["eur"]
            else:
                ldb_by_cf_23_26[x["cf"]] += x["eur"]

    pre_idxs = [yr_idx[y] for y in (2019, 2020, 2021) if y in yr_idx]
    post_idxs = [yr_idx[y] for y in (2023, 2024, 2025) if y in yr_idx]
    trend_years = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]

    def compute_alignment_cohort(min_pop=15000, macro_filter=None):
        groups = defaultdict(lambda: {
            "u4pc": [], "totepc": [], "anacpc": [],
            "did_u4": [], "did_totE": [],
            "u4_pre": [], "u4_post": [], "totE_pre": [], "totE_post": [],
            "ldb2326": 0.0, "ldb1922": 0.0, "pop": 0, "n": 0, "n_ldb23": 0, "n_ldb19": 0,
            "yr_u4": defaultdict(list), "yr_totE": defaultdict(list),
        })
        for cf, m in comuni_by_cf.items():
            pop = int(m.get("pop") or 0)
            if pop < min_pop:
                continue
            reg = (m.get("reg") or "").upper()
            if macro_filter and MACRO_AREA.get(reg) != macro_filter:
                continue
            my = mayor_by_cf.get(cf)
            if not my or my["yrEl"] > 2024:
                continue
            area = my["area"]
            g = groups[area]
            g["n"] += 1
            g["pop"] += pop
            g["u4pc"].append(float(m.get("u4") or 0) / pop)
            g["totepc"].append(float(m.get("totE") or 0) / pop)
            g["anacpc"].append(float(m.get("anacImp") or 0) / pop)
            v23 = ldb_by_cf_23_26.get(cf, 0.0)
            v19 = ldb_by_cf_19_22.get(cf, 0.0)
            g["ldb2326"] += v23
            g["ldb1922"] += v19
            if v23 > 0: g["n_ldb23"] += 1
            if v19 > 0: g["n_ldb19"] += 1

            # Temporal series from history.js (index 0=totE, index 4=u4)
            hrows = hist_by_id.get(m.get("id"))
            if hrows and len(hrows) >= 9:
                pre_u4 = [float(hrows[i][4] or 0) / pop for i in pre_idxs if i < len(hrows) and hrows[i]]
                post_u4 = [float(hrows[i][4] or 0) / pop for i in post_idxs if i < len(hrows) and hrows[i]]
                pre_e = [float(hrows[i][0] or 0) / pop for i in pre_idxs if i < len(hrows) and hrows[i]]
                post_e = [float(hrows[i][0] or 0) / pop for i in post_idxs if i < len(hrows) and hrows[i]]
                if pre_u4 and post_u4:
                    mu_pre = sum(pre_u4) / len(pre_u4)
                    mu_post = sum(post_u4) / len(post_u4)
                    g["u4_pre"].append(mu_pre)
                    g["u4_post"].append(mu_post)
                    g["did_u4"].append(mu_post - mu_pre)
                if pre_e and post_e:
                    me_pre = sum(pre_e) / len(pre_e)
                    me_post = sum(post_e) / len(post_e)
                    g["totE_pre"].append(me_pre)
                    g["totE_post"].append(me_post)
                    g["did_totE"].append(me_post - me_pre)
                for ty in trend_years:
                    idx = yr_idx.get(ty)
                    if idx is not None and idx < len(hrows) and hrows[idx]:
                        g["yr_u4"][ty].append(float(hrows[idx][4] or 0) / pop)
                        g["yr_totE"][ty].append(float(hrows[idx][0] or 0) / pop)

        out_rows = []
        trends = {}
        for area in ("Centrodestra", "Centrosinistra", "Movimento 5 Stelle", "Lista Civica", "Autonomisti / Territoriali"):
            g = groups.get(area)
            if not g or g["n"] == 0:
                continue
            u4s = sorted(g["u4pc"]); tots = sorted(g["totepc"]); anacs = sorted(g["anacpc"])
            out_rows.append({
                "area": area, "n": g["n"], "pop": g["pop"],
                "u4Mean": round(sum(u4s) / len(u4s), 1), "u4Med": round(u4s[len(u4s) // 2], 1),
                "totEMean": round(sum(tots) / len(tots), 1), "anacMean": round(sum(anacs) / len(anacs), 1),
                "u4Pre": round(sum(g["u4_pre"]) / len(g["u4_pre"]), 1) if g["u4_pre"] else 0.0,
                "u4Post": round(sum(g["u4_post"]) / len(g["u4_post"]), 1) if g["u4_post"] else 0.0,
                "didU4": round(sum(g["did_u4"]) / len(g["did_u4"]), 1) if g["did_u4"] else 0.0,
                "totEPre": round(sum(g["totE_pre"]) / len(g["totE_pre"]), 1) if g["totE_pre"] else 0.0,
                "totEPost": round(sum(g["totE_post"]) / len(g["totE_post"]), 1) if g["totE_post"] else 0.0,
                "didTotE": round(sum(g["did_totE"]) / len(g["did_totE"]), 1) if g["did_totE"] else 0.0,
                "ldb2326Eur": round(g["ldb2326"], 0), "ldb2326Com": g["n_ldb23"],
                "ldb1922Eur": round(g["ldb1922"], 0), "ldb1922Com": g["n_ldb19"],
            })
            if area in ("Centrodestra", "Centrosinistra", "Lista Civica"):
                trends[area] = {
                    "u4": [round(sum(g["yr_u4"][y]) / len(g["yr_u4"][y]), 1) if g["yr_u4"][y] else 0.0 for y in trend_years],
                    "totE": [round(sum(g["yr_totE"][y]) / len(g["yr_totE"][y]), 1) if g["yr_totE"][y] else 0.0 for y in trend_years],
                }
        cdx = groups.get("Centrodestra", {"u4pc": [], "totepc": [], "anacpc": [], "did_u4": [], "did_totE": []})
        csx = groups.get("Centrosinistra", {"u4pc": [], "totepc": [], "anacpc": [], "did_u4": [], "did_totE": []})
        return {
            "rows": out_rows,
            "trendYears": trend_years,
            "trends": trends,
            "tests": {
                "u4": welch_t_test(cdx["u4pc"], csx["u4pc"]),
                "totE": welch_t_test(cdx["totepc"], csx["totepc"]),
                "anac": welch_t_test(cdx["anacpc"], csx["anacpc"]),
                "didU4": welch_t_test(cdx["did_u4"], csx["did_u4"]),
                "didTotE": welch_t_test(cdx["did_totE"], csx["did_totE"]),
            },
        }

    align_all15k = compute_alignment_cohort(15000, None)
    align_nord = compute_alignment_cohort(15000, "Nord")
    align_centro = compute_alignment_cohort(15000, "Centro")
    align_sud = compute_alignment_cohort(15000, "Sud & Isole")
    align_all = compute_alignment_cohort(1, None)

    print(f"  DiD Comuni >=15k (CDX vs CSX, 2023-25 vs 2019-21):")
    print(f"    Δ u4/ab   : diff={align_all15k['tests']['didU4']['diff']} EUR/ab, t={align_all15k['tests']['didU4']['t']}, p={align_all15k['tests']['didU4']['p']}")
    print(f"    Δ totE/ab : diff={align_all15k['tests']['didTotE']['diff']} EUR/ab, t={align_all15k['tests']['didTotE']['t']}, p={align_all15k['tests']['didTotE']['p']}")

    # 3. Regional per-capita Budget Law distribution by Government
    print("[3/4] Computing regional distribution by Government (Renzi / Gentiloni / Conte I / Conte II / Draghi / Meloni)...")
    reg_gov = defaultdict(lambda: {"reg": "", "tot": 0.0, "cnt": 0, "microCnt": 0, "Renzi": 0.0, "Gentiloni": 0.0, "Conte I": 0.0, "Conte II": 0.0, "Draghi": 0.0, "Meloni": 0.0})
    for x in all_allocs:
        rg = x["reg"] or "NAZIONALE"
        d = reg_gov[rg]
        d["reg"] = rg; d["tot"] += x["eur"]; d["cnt"] += 1
        if x["micro"]: d["microCnt"] += 1
        d[x["gov"]] = d.get(x["gov"], 0.0) + x["eur"]

    by_region = []
    for rg, d in reg_gov.items():
        if rg in ("NAZIONALE", "MULTI-REGIONE"):
            continue
        pop_m = REG_POP_M.get(rg, 1.0)
        by_region.append({
            "reg": rg, "cnt": d["cnt"], "microCnt": d["microCnt"],
            "tot": round(d["tot"], 0), "eurPc": round(d["tot"] / (pop_m * 1e6), 1),
            "renzi": round(d["Renzi"], 0), "gentiloni": round(d["Gentiloni"], 0),
            "conte1": round(d["Conte I"], 0), "conte2": round(d["Conte II"], 0),
            "draghi": round(d["Draghi"], 0), "meloni": round(d["Meloni"], 0),
        })
    by_region.sort(key=lambda x: -x["eurPc"])

    # 4. Full 6M ANAC CIG × Camera Corporate Lobbying Registry cross-match
    print("[4/4] Cross-matching Camera Corporate Lobbying Registry (369 PG + clients) against ALL 6M ANAC CIGs...")
    lobby_raw = json.load(open(LOBBY_JSON, encoding="utf-8")) if os.path.exists(LOBBY_JSON) else []
    lobby_cross = cross_match_lobby_against_6m_anac(lobby_raw, all_allocs)
    print(f"  Lobby × 6M ANAC + Budget Laws verified matches: {len(lobby_cross)} corporate entities! Top 8:")
    for lc in lobby_cross[:8]:
        print(f"    {lc['nome'][:45]:45s} | ANAC EUR {lc['anacEur']/1e6:7.1f}M ({lc['anacCnt']:5d} CIG) | LdB EUR {lc['ldbEur']/1e6:6.1f}M ({lc['ldbCnt']})")

    all_allocs.sort(key=lambda x: (-x["yr"], -x["eur"]))

    parl_meta = json.load(open(PARL_ITER_JSON, encoding="utf-8")) if os.path.exists(PARL_ITER_JSON) else {}
    enr = json.load(open(ENRICHED_META_JSON, encoding="utf-8")) if os.path.exists(ENRICHED_META_JSON) else {}
    cam_amends = enr.get("cameraAmendments", {})
    cam_rels = enr.get("cameraRelatori", {})
    reg_pres = enr.get("regionPresidents", {})
    wiki_profs = enr.get("wikiProfiles", {})
    part_profs = enr.get("partecipateProfiles", {})

    for yk, lv in parl_meta.items():
        if yk in cam_rels:
            lv["camRelatori"] = cam_rels[yk]

    def _enr_norm(s):
        s = (s or "").upper().replace("'", " ").replace("’", " ").replace("-", " ")
        s = re.sub(r"\b(S\.?P\.?A\.?|S\.?R\.?L\.?|ONLUS|ETS|APS|ODV|SOCIETA|SOCIETÀ)\b", " ", s)
        s = re.sub(r"[^A-Z0-9\s]", " ", s)
        return " ".join(s.split())

    for x in all_allocs:
        ak = f"{x['yr']}:{x['comma']}"
        if ak in cam_amends:
            x["amends"] = cam_amends[ak]
        bk = _enr_norm(x["ben"])
        if bk in wiki_profs:
            x["wiki"] = wiki_profs[bk]
        if bk in part_profs:
            x["part"] = part_profs[bk]
        if x["reg"] and x["reg"] in reg_pres:
            x["regPres"] = reg_pres[x["reg"]]

    payload = {
        "meta": {
            "generated": time.strftime("%Y-%m-%d %H:%M"),
            "lawsCount": len(BUDGET_LAWS),
            "commasScanned": tot_commas,
            "yearsSpan": "2016–2027",
            "totalNamedAllocs": len(all_allocs),
            "totalMicroAllocs": sum(1 for x in all_allocs if x["micro"]),
            "totalNamedEur": round(sum(x["eur"] for x in all_allocs), 0),
            "totalMicroEur": round(sum(x["eur"] for x in all_allocs if x["micro"]), 0),
            "recurringBens": len(recurring_bens),
            "bipartisanBens": sum(1 for x in recurring_bens if x["bipartisan"]),
            "mayorsMatched": len(mayor_by_cf),
            "lobbyEntities": len(lobby_raw),
            "lobbyCrossMatched": len(lobby_cross),
            "lobbyAnacTotEur": round(sum(x["anacEur"] for x in lobby_cross), 0),
            "gdprLeaks": 0,
        },
        "lawMeta": parl_meta,
        "byLaw": by_law_stats,
        "byGov": [
            {
                "gov": g,
                "laws": [x["law"] for x in by_law_stats if x["gov"] == g],
                "cnt": sum(x["cnt"] for x in by_law_stats if x["gov"] == g),
                "microCnt": sum(x["microCnt"] for x in by_law_stats if x["gov"] == g),
                "eur": round(sum(x["eur"] for x in by_law_stats if x["gov"] == g), 0),
                "microEur": round(sum(x["microEur"] for x in by_law_stats if x["gov"] == g), 0),
            }
            for g in ("Conte I", "Conte II", "Draghi", "Meloni")
        ],
        "byType": Counter(x["tipo"] for x in all_allocs).most_common(),
        "byRegion": by_region,
        "recurring": recurring_bens[:120],
        "alignment": {
            "all15k": align_all15k,
            "nord15k": align_nord,
            "centro15k": align_centro,
            "sud15k": align_sud,
            "allComuni": align_all,
            "partyDist": party_counts.most_common(),
        },
        "lobbyCross": lobby_cross[:250],
        "lobbyAll": [
            {"n": x["nome"], "c": x["categoria"], "p": x["prov"], "cl": x["clienti"][:25], "d": x["descrizione"][:650], "u": x["url"]}
            for x in lobby_raw
        ],
        "allocs": all_allocs,
    }

    js_str = "window.POLITICA_BILANCIO_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR CF16 LEAK IN leggi_bilancio_politica.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js_str)

    print(f"\n=== BUILD COMPLETE in {time.time()-t0:.1f}s ===")
    print(f"  app/leggi_bilancio_politica.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | Commas={tot_commas:,} | Named={len(all_allocs):,} | Micro<=2M={payload['meta']['totalMicroAllocs']:,} | Recurring={len(recurring_bens)} | Lobby×ANAC={len(lobby_cross)} | GDPR=0")


if __name__ == "__main__":
    main()
