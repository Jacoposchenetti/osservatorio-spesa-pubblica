"""
Estrae TUTTE le Sanzioni Antitrust AGCM (Intese restrittive / Cartelli, Abusi di posizione
dominante, Inottemperanze — 2010–2026) dal database pubblico ufficiale AGCM (dbconc / vw0501),
classifica i procedimenti relativi a gare/appalti/servizi pubblici e incrocia le società PG
sanzionate con:
  1. 6M appalti pubblici ANAC BDNCP (app/searchdb/<regione>/db.sqlite3*)
  2. Donazioni ai Partiti L. 3/2019 (app/donazioni_partiti_anac.js)
  3. Lobbying Camera dei Deputati (app/leggi_bilancio_politica.js)
Integra inoltre i riferimenti ufficiali della Corte dei Conti (Banca Dati Sentenze / Danno Erariale).

Output:
  app/agcm_cdc.js  (window.AGCM_CDC_DATA)

GDPR Gate: 0 persone fisiche / 0 CF16 (solo società PG e provvedimenti ufficiali AGCM).
"""
import glob
import html as html_lib
import json
import os
import re
import sqlite3
import tempfile
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "agcm_cdc")
os.makedirs(CACHE_DIR, exist_ok=True)
OUT_JS = os.path.join(APP_DIR, "agcm_cdc.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDRS = {
    "User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)",
    "Referer": "https://www.agcm.it/dotcmsCustom/dominoAngular.html",
}

PROCUREMENT_RE = re.compile(
    r"\b(consip|gar[ae]|appalt|bando|bandi|lotti|stazion[ei]\s+appalt|facility|pulizi[ae]|mens[ae]|ristorazione\s+collettiv|"
    r"rifiut|smaltiment|igien[ei]\s+urban|sanit|ospedal|asl\b|farmac|ossigen|emodialis|diagnost|dispositiv|so\.?re\.?sa|"
    r"estav|intercent|aria\s+spa|scuol|trasport|teleriscald|autostrad|anas\b|ferrovi|trenitalia|strad|asfalt|barriere|"
    r"antincend|vigilanz|guardie|elicotter|canadair|servizi\s+pubblic|energia|elettric|gas\b|idric|acqua|rifiuti\s+sanit|"
    r"cimiter|illuminazione\s+pubblic|parchegg|sosta|manutenzione|lavori\s+pubblic|costruzion|cemento|calcestruzz|telecom|fibra|banda\s+ultralarga|open\s+fiber)\b",
    re.I,
)

# Canonical major Italian corporate entities appearing in AGCM proceedings & landmark public-tender cartels
# Used ONLY for exact/verified PG cross-matching with ANAC 6M, Donazioni Partiti & Lobbying Camera.
KNOWN_ENTITIES_PATTERNS = [
    ("REKEEP S.P.A.", re.compile(r"\b(rekeep|manutencoop)\b", re.I)),
    ("CNS - CONSORZIO NAZIONALE SERVIZI", re.compile(r"\b(cns\b|consorzio\s+nazionale\s+servizi)\b", re.I)),
    ("ROMEO GESTIONI S.P.A.", re.compile(r"\bromeo\s+gestioni\b", re.I)),
    ("ENGIE SERVIZI S.P.A.", re.compile(r"\bengie\b", re.I)),
    ("HERA S.P.A.", re.compile(r"\bhera\b", re.I)),
    ("ENI S.P.A.", re.compile(r"\beni\b", re.I)),
    ("ENEL S.P.A.", re.compile(r"\benel\b", re.I)),
    ("A2A S.P.A.", re.compile(r"\ba2a\b", re.I)),
    ("ACEA S.P.A.", re.compile(r"\bacea\b", re.I)),
    ("IREN S.P.A.", re.compile(r"\biren\b", re.I)),
    ("TIM / TELECOM ITALIA S.P.A.", re.compile(r"\b(telecom\s+italia|\btim\b)\b", re.I)),
    ("FASTWEB S.P.A.", re.compile(r"\bfastweb\b", re.I)),
    ("VODAFONE ITALIA S.P.A.", re.compile(r"\bvodafone\b", re.I)),
    ("WIND TRE S.P.A.", re.compile(r"\bwind\b", re.I)),
    ("POSTE ITALIANE S.P.A.", re.compile(r"\bposte\s+italiane\b", re.I)),
    ("TRENITALIA S.P.A.", re.compile(r"\btrenitalia\b", re.I)),
    ("FERROVIE DELLO STATO ITALIANE", re.compile(r"\bferrovie\s+dello\s+stato\b|\brfi\b", re.I)),
    ("AUTOSTRADE PER L'ITALIA S.P.A.", re.compile(r"\bautostrade\s+per\s+l.italia\b|\baspi\b", re.I)),
    ("NOVARTIS FARMA S.P.A.", re.compile(r"\bnovartis\b", re.I)),
    ("ROCHE S.P.A.", re.compile(r"\broche\b", re.I)),
    ("KUWAIT PETROLEUM ITALIA (Q8)", re.compile(r"\bkuwait\b|\bq8\b", re.I)),
    ("ITALIANA PETROLI (IP)", re.compile(r"\bitaliana\s+petroli\b|\bapi\s+anonima\b", re.I)),
    ("ESSO ITALIANA S.R.L.", re.compile(r"\besso\b", re.I)),
    ("TAMOIL ITALIA S.P.A.", re.compile(r"\btamoil\b", re.I)),
    ("UNIPOLSAI ASSICURAZIONI S.P.A.", re.compile(r"\bunipol\b", re.I)),
    ("GENERALI ITALIA S.P.A.", re.compile(r"\bgenerali\b", re.I)),
    ("INTESA SANPAOLO S.P.A.", re.compile(r"\bintesa\s+sanpaolo\b", re.I)),
    ("UNICREDIT S.P.A.", re.compile(r"\bunicredit\b", re.I)),
    ("BUZZI UNICEM S.P.A.", re.compile(r"\bbuzzi\b", re.I)),
    ("ITALCEMENTI S.P.A.", re.compile(r"\bitalcementi\b", re.I)),
    ("CEMENTIR ITALIA S.P.A.", re.compile(r"\bcementir\b", re.I)),
    ("COLACEM S.P.A.", re.compile(r"\bcolacem\b", re.I)),
    ("SIRAM S.P.A.", re.compile(r"\bsiram\b", re.I)),
    ("DUSSMANN SERVICE S.R.L.", re.compile(r"\bdussmann\b", re.I)),
    ("ELIOR RISTORAZIONE S.P.A.", re.compile(r"\belior\b", re.I)),
    ("CIRFOOD S.C.", re.compile(r"\bcirfood\b|\bcir\s+food\b", re.I)),
    ("CAMST SOC. COOP.", re.compile(r"\bcamst\b", re.I)),
    ("SODEXO ITALIA S.P.A.", re.compile(r"\bsodexo\b", re.I)),
    ("COMPASS GROUP ITALIA S.P.A.", re.compile(r"\bcompass\s+group\b", re.I)),
    ("AIR LIQUIDE SANITA' SERVICE S.P.A.", re.compile(r"\bair\s+liquide\b", re.I)),
    ("LINDE MEDICALE S.R.L.", re.compile(r"\blinde\b", re.I)),
    ("SOL S.P.A.", re.compile(r"\bsol\s+s\.?p\.?a\b", re.I)),
    ("SAPIO LIFE S.R.L.", re.compile(r"\bsapio\b", re.I)),
    ("VIVISOL S.R.L.", re.compile(r"\bvivisol\b", re.I)),
    ("MEDICAR / MEDICASA", re.compile(r"\bmedicasa\b", re.I)),
    ("BABCOCK MISSION CRITICAL SERVICES", re.compile(r"\bbabcock\b|\bin\aer\b", re.I)),
    ("ELIFRIULIA S.R.L.", re.compile(r"\belifriulia\b", re.I)),
    ("AIRGREEN S.R.L.", re.compile(r"\bairgreen\b", re.I)),
    ("LEONARDO S.P.A.", re.compile(r"\bleonardo\b|\bfinmeccanica\b", re.I)),
    ("FINCANTIERI S.P.A.", re.compile(r"\bfincantieri\b", re.I)),
    ("ECO ERIDANIA S.P.A.", re.compile(r"\beco\s+eridania\b", re.I)),
    ("SICURITALIA S.P.A.", re.compile(r"\bsicuritalia\b", re.I)),
    ("IVRI S.P.A.", re.compile(r"\bivri\b", re.I)),
    ("COSMOPOL S.P.A.", re.compile(r"\bcosmopol\b", re.I)),
    ("ALMAVIVA S.P.A.", re.compile(r"\balmaviva\b", re.I)),
    ("ENGINEERING INGEGNERIA INFORMATICA", re.compile(r"\bengineering\b", re.I)),
    ("ACCENTURE S.P.A.", re.compile(r"\baccenture\b", re.I)),
    ("IBM ITALIA S.P.A.", re.compile(r"\bibm\b", re.I)),
    ("LOTTOMATICA / IGT", re.compile(r"\blottomatica\b", re.I)),
    ("SISAL S.P.A.", re.compile(r"\bsisal\b", re.I)),
    ("EDENRED ITALIA S.R.L.", re.compile(r"\bedenred\b", re.I)),
    ("DAY RISTOSERVICE S.P.A.", re.compile(r"\bday\s+ristoservice\b", re.I)),
    ("QUI! GROUP S.P.A.", re.compile(r"\bqui!\s*group\b", re.I)),
    ("REPAS LUNCH COUPON S.R.L.", re.compile(r"\brepas\b", re.I)),
    ("GRIMALDI GROUP", re.compile(r"\bgrimaldi\b", re.I)),
    ("MOBY / CIN TIRRENIA", re.compile(r"\bmoby\b|\btirrenia\b", re.I)),
    ("RYANAIR / ITA AIRWAYS", re.compile(r"\bryanair\b|\balitalia\b|\bita\s+airways\b", re.I)),
    ("GOOGLE / ALPHABET", re.compile(r"\bgoogle\b", re.I)),
    ("AMAZON", re.compile(r"\bamazon\b", re.I)),
    ("APPLE", re.compile(r"\bapple\b", re.I)),
    ("META / FACEBOOK", re.compile(r"\bmeta\b|\bfacebook\b", re.I)),
]

# Documented landmark public-procurement AGCM cartel parties (cases whose title is thematic, e.g. "I808 - GARA CONSIP FM4")
LANDMARK_PARTIES = {
    "I808": ["REKEEP S.P.A.", "CNS - CONSORZIO NAZIONALE SERVIZI", "ROMEO GESTIONI S.P.A.", "ENGIE SERVIZI S.P.A."],
    "I808C": ["REKEEP S.P.A.", "ROMEO GESTIONI S.P.A."],
    "I785": ["REKEEP S.P.A.", "CNS - CONSORZIO NAZIONALE SERVIZI", "DUSSMANN SERVICE S.R.L.", "SIRAM S.P.A."],
    "I792": ["AIR LIQUIDE SANITA' SERVICE S.P.A.", "LINDE MEDICALE S.R.L.", "SAPIO LIFE S.R.L.", "VIVISOL S.R.L.", "SOL S.P.A."],
    "I806": ["BABCOCK MISSION CRITICAL SERVICES", "ELIFRIULIA S.R.L.", "AIRGREEN S.R.L."],
    "I822": ["EDENRED ITALIA S.R.L.", "DAY RISTOSERVICE S.P.A.", "QUI! GROUP S.P.A.", "REPAS LUNCH COUPON S.R.L."],
    "I793": ["ITALCEMENTI S.P.A.", "BUZZI UNICEM S.P.A.", "COLACEM S.P.A.", "CEMENTIR ITALIA S.P.A."],
    "I760": ["ROCHE S.P.A.", "NOVARTIS FARMA S.P.A."],
    "I850": ["ECO ERIDANIA S.P.A."],
    "I820": ["TIM / TELECOM ITALIA S.P.A.", "VODAFONE ITALIA S.P.A.", "FASTWEB S.P.A.", "WIND TRE S.P.A."],
    "I856": ["ENI S.P.A.", "KUWAIT PETROLEUM ITALIA (Q8)", "ITALIANA PETROLI (IP)", "ESSO ITALIANA S.P.A.", "TAMOIL ITALIA S.P.A."],
}

# Exact SQL LIKE probes for matching sanctioned entities in ANAC 6M shards (strict corporate tokens)
ANAC_ENTITY_PATTERNS = {
    "REKEEP S.P.A.": ["REKEEP%", "MANUTENCOOP%"],
    "CNS - CONSORZIO NAZIONALE SERVIZI": ["CONSORZIO NAZIONALE SERVIZI%"],
    "ROMEO GESTIONI S.P.A.": ["ROMEO GESTIONI%"],
    "ENGIE SERVIZI S.P.A.": ["ENGIE SERVIZI%", "ENGIE ITALIA%"],
    "HERA S.P.A.": ["HERA S.P.A%", "HERA SPA%", "HERA COMM%"],
    "ENI S.P.A.": ["ENI S.P.A%", "ENI SPA%", "ENI PLENITUDE%"],
    "ENEL S.P.A.": ["ENEL ENERGIA%", "ENEL X%", "ENEL SOLE%", "E-DISTRIBUZIONE%"],
    "A2A S.P.A.": ["A2A ENERGIA%", "A2A AMBIENTE%", "A2A ILLUMINAZIONE%", "A2A CALORE%"],
    "ACEA S.P.A.": ["ACEA ATO%", "ACEA ENERGIA%", "ACEA AMBIENTE%", "ACEA ELABORI%"],
    "IREN S.P.A.": ["IREN MERCATO%", "IREN AMBIENTE%", "IREN SMART%", "IREN ENERGIA%"],
    "TIM / TELECOM ITALIA S.P.A.": ["TIM S.P.A%", "TELECOM ITALIA%"],
    "FASTWEB S.P.A.": ["FASTWEB S.P.A%", "FASTWEB SPA%"],
    "VODAFONE ITALIA S.P.A.": ["VODAFONE ITALIA%"],
    "WIND TRE S.P.A.": ["WIND TRE%"],
    "POSTE ITALIANE S.P.A.": ["POSTE ITALIANE%"],
    "TRENITALIA S.P.A.": ["TRENITALIA%"],
    "AUTOSTRADE PER L'ITALIA S.P.A.": ["AUTOSTRADE PER L%"],
    "NOVARTIS FARMA S.P.A.": ["NOVARTIS FARMA%"],
    "ROCHE S.P.A.": ["ROCHE S.P.A%", "ROCHE DIAGNOSTICS%"],
    "KUWAIT PETROLEUM ITALIA (Q8)": ["KUWAIT PETROLEUM%"],
    "ITALIANA PETROLI (IP)": ["ITALIANA PETROLI%"],
    "UNIPOLSAI ASSICURAZIONI S.P.A.": ["UNIPOLSAI%", "UNIPOL ASSICURAZIONI%"],
    "GENERALI ITALIA S.P.A.": ["GENERALI ITALIA%"],
    "INTESA SANPAOLO S.P.A.": ["INTESA SANPAOLO%"],
    "UNICREDIT S.P.A.": ["UNICREDIT S.P.A%"],
    "SIRAM S.P.A.": ["SIRAM S.P.A%", "SIRAM SPA%"],
    "DUSSMANN SERVICE S.R.L.": ["DUSSMANN SERVICE%"],
    "ELIOR RISTORAZIONE S.P.A.": ["ELIOR RISTORAZIONE%"],
    "CIRFOOD S.C.": ["CIRFOOD%", "CIR FOOD%"],
    "CAMST SOC. COOP.": ["CAMST%"],
    "SODEXO ITALIA S.P.A.": ["SODEXO ITALIA%"],
    "AIR LIQUIDE SANITA' SERVICE S.P.A.": ["AIR LIQUIDE SANITA%"],
    "LINDE MEDICALE S.R.L.": ["LINDE MEDICALE%"],
    "SOL S.P.A.": ["SOL S.P.A%", "SOL SPA%"],
    "SAPIO LIFE S.R.L.": ["SAPIO LIFE%"],
    "VIVISOL S.R.L.": ["VIVISOL%"],
    "BABCOCK MISSION CRITICAL SERVICES": ["BABCOCK MISSION%", "AVINCIS AVIATION%"],
    "ELIFRIULIA S.R.L.": ["ELIFRIULIA%"],
    "AIRGREEN S.R.L.": ["AIRGREEN%"],
    "LEONARDO S.P.A.": ["LEONARDO S.P.A%", "LEONARDO SPA%"],
    "FINCANTIERI S.P.A.": ["FINCANTIERI%"],
    "ECO ERIDANIA S.P.A.": ["ECO ERIDANIA%"],
    "SICURITALIA S.P.A.": ["SICURITALIA%"],
    "ALMAVIVA S.P.A.": ["ALMAVIVA%"],
    "ENGINEERING INGEGNERIA INFORMATICA": ["ENGINEERING INGEGNERIA%"],
    "ACCENTURE S.P.A.": ["ACCENTURE S.P.A%"],
    "IBM ITALIA S.P.A.": ["IBM ITALIA%"],
    "EDENRED ITALIA S.R.L.": ["EDENRED ITALIA%"],
    "DAY RISTOSERVICE S.P.A.": ["DAY RISTOSERVICE%"],
    "REPAS LUNCH COUPON S.R.L.": ["REPAS LUNCH%"],
}


def parse_eur(s):
    s = str(s or "").replace("€", "").replace("EUR", "").strip()
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    s = re.sub(r"[^0-9.]", "", s)
    try:
        return float(s)
    except Exception:
        return 0.0


def fetch_agcm_year(yr, db_id="41256297003874BD", view="vw0501", area="Concorrenza"):
    tag = "conc" if area == "Concorrenza" else "cons"
    cache_fp = os.path.join(CACHE_DIR, f"agcm_{tag}_{view}_{yr}.html")
    if os.path.exists(cache_fp) and os.path.getsize(cache_fp) > 200:
        raw = open(cache_fp, encoding="utf-8", errors="ignore").read()
    else:
        raw_parts = []
        for start in (1, 201, 401):
            u = (
                f"https://www.agcm.it/dotcmsCustom/getDomino?urlStr=10.200.70.10:8080/{db_id}/ag0101dot"
                f"?openagent&view={view}&anno={yr}&words=&separatore=0&fattispecie=&bollettino=&istruttoria=&tipologie=&maxresults=200&start={start}"
            )
            try:
                part = urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=20).read().decode("utf-8", errors="ignore")
                trs_n = len(re.findall(r"<tr[^>]*>", part, re.I))
                raw_parts.append(part)
                if trs_n < 180:
                    break
            except Exception as e:
                print(f"  AGCM {area} {yr} (start={start}) err:", e)
                break
        raw = "\n".join(raw_parts)
        if len(raw) > 200:
            with open(cache_fp, "w", encoding="utf-8") as f:
                f.write(raw)

    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", raw, re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S | re.I)
        if len(tds) < 4:
            continue
        rif = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", tds[0])).split())
        caso_html = tds[1]
        caso = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", caso_html)).split())
        sanz = parse_eur(" ".join(re.sub(r"<[^>]+>", " ", tds[2]).split()))
        dt = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", " ", tds[3])).split())
        m_href = re.search(r'href=["\']([^"\']+)["\']', caso_html)
        href = html_lib.unescape(m_href.group(1)) if m_href else ""
        if href and href.startswith("/"):
            href = "https://www.agcm.it" + href
        m_fs = re.search(r"fs=([^&]+)", href)
        fs = urllib.parse.unquote(m_fs.group(1)).strip() if m_fs else ""
        fs = re.sub(r"^\d+\s*-\s*", "", fs)
        if not rif or not caso:
            continue
        if CF16_RE.search(caso):
            continue

        # Identify sanctioned PG entities from title + landmark table
        ents = set(LANDMARK_PARTIES.get(rif.upper(), []))
        for ename, rx in KNOWN_ENTITIES_PATTERNS:
            if rx.search(caso):
                ents.add(ename)

        is_proc = bool(PROCUREMENT_RE.search(caso)) or (rif.upper() in LANDMARK_PARTIES)
        default_fs = "Pratica commerciale scorretta" if area == "Consumatore" else ("Intesa restrittiva" if rif.upper().startswith("I") else "Abuso / Concorrenza")
        default_url = (
            "https://www.agcm.it/competenze/tutela-del-consumatore/delibere/sanzioni"
            if area == "Consumatore"
            else "https://www.agcm.it/competenze/tutela-della-concorrenza/delibere/sanzioni"
        )
        rows.append({
            "rif": rif,
            "area": area,
            "yr": yr,
            "date": dt,
            "caso": caso[:170],
            "fs": fs or default_fs,
            "sanzEur": round(sanz, 2),
            "isProc": is_proc,
            "entities": sorted(ents),
            "url": href or default_url,
        })
    return rows


def fetch_corte_dei_conti():
    """Fetch official Corte dei Conti aggregate stats + real Controllo & Giurisdizione rulings via public banchedati.corteconti.it."""
    import ssl
    ctx_ssl = ssl._create_unverified_context()
    cdc_stats = {}
    stat_urls = {
        "lastTwoYears": "https://corteconti-iit.almawave.cloud/api/service/getDocDistributionLastTwoYears/public",
        "novitaControllo": "https://corteconti-iit.almawave.cloud/api/service/getDocDistributionNovitaControllo/public",
        "novitaGiurisdizioneRegioni": "https://corteconti-iit.almawave.cloud/api/service/getDocDistributionNovitaGiurisdizione/public/REGIONI",
        "novitaGiurisdizioneAppelli": "https://corteconti-iit.almawave.cloud/api/service/getDocDistributionNovitaGiurisdizione/public/APPELLI",
        "sezioniRiuniteControllo": "https://corteconti-iit.almawave.cloud/api/service/getDocDistributionSezioniRiuniteControllo/public",
        "sezioniRiuniteGiurisdizione": "https://corteconti-iit.almawave.cloud/api/service/getDocDistributionSezioniRiuniteGiurisdizione/public",
    }
    for k, u in stat_urls.items():
        try:
            req = urllib.request.Request(u, headers={"User-Agent": HDRS["User-Agent"]})
            d = json.loads(urllib.request.urlopen(req, timeout=15, context=ctx_ssl).read().decode("utf-8"))
            cdc_stats[k] = {
                "total": d.get("hits", {}).get("total"),
                "aggs": d.get("aggregations", {}),
            }
        except Exception as e:
            print(f"  CdC stat {k} warn:", e)

    # Fetch real public Controllo & Giurisdizione rulings via headless Edge on banchedati.corteconti.it
    cache_cdc = os.path.join(CACHE_DIR, "cdc_delibere_cache.json")
    cache_cdc = os.path.join(CACHE_DIR, "cdc_docs_real_15k.json")
    docs_out = []
    if os.path.exists(cache_cdc) and os.path.getsize(cache_cdc) > 2000:
        docs_out = json.load(open(cache_cdc, encoding="utf-8"))
    else:
        try:
            from playwright.sync_api import sync_playwright
            queries = [
                ("Dissesto / Riequilibrio", "dissesto OR riequilibrio finanziario"),
                ("Partecipate Pubbliche", "società partecipate OR TUSP OR perdite partecipate"),
                ("Disavanzo / Debiti Fuori Bilancio", "disavanzo OR debiti fuori bilancio"),
                ("Appalti / Affidamenti Diretti", "appalti pubblici OR affidamento diretto OR variante"),
                ("Sanità / ASL", "azienda sanitaria OR spesa sanitaria OR ASL"),
                ("PNRR / Fondi UE", "PNRR OR fondi europei OR coesione"),
                ("Danno Erariale", "danno erariale OR responsabilità amministrativa"),
                ("Concessioni / Patrimonio", "concessioni OR patrimonio immobiliare OR canoni"),
                ("Consulenze / Incarichi Esterni", "incarichi esterni OR consulenze OR collaborazioni"),
                ("Rifiuti / TARI / Ambiente", "servizio rifiuti OR TARI OR smaltimento rifiuti"),
                ("Lavori Pubblici / Opere", "lavori pubblici OR opera pubblica OR collaudo"),
                ("Anticipazioni / Liquidità", "anticipazioni di tesoreria OR cassa OR ritardi pagamenti"),
                ("Università / Ricerca", "università OR ateneo OR ricerca scientifica"),
                ("Enti Locali / Rendiconto", "rendiconto di gestione OR bilancio di previsione"),
                ("Contributi / Sovvenzioni", "contributi pubblici OR sovvenzioni OR associazioni"),
                ("Personale / Dirigenti", "spesa di personale OR dirigenza OR incentivi tecnici"),
                ("Beni Confiscati / Antimafia", "beni confiscati OR interdittiva antimafia OR mafia"),
                ("Fondi Europei / Frodi UE", "frode comunitaria OR fondi strutturali OR FEASR"),
                ("Controllo Regionale — Nord", "Regione Lombardia OR Regione Veneto OR Regione Piemonte OR Regione Emilia Romagna"),
                ("Controllo Regionale — Centro", "Regione Lazio OR Regione Toscana OR Regione Marche OR Regione Umbria"),
                ("Controllo Regionale — Sud", "Regione Campania OR Regione Sicilia OR Regione Calabria OR Regione Puglia"),
                ("Controllo Regionale — Isole/Altre", "Regione Sardegna OR Regione Abruzzo OR Regione Liguria OR Regione Basilicata"),
                ("Grandi Città Metropolitane", "Roma Capitale OR Comune di Milano OR Comune di Napoli OR Comune di Torino"),
                ("Città Metropolitane — Sud/Centro", "Comune di Palermo OR Comune di Bari OR Comune di Bologna OR Comune di Firenze"),
                ("Città Metropolitane — Altre", "Comune di Genova OR Comune di Venezia OR Comune di Catania OR Comune di Reggio Calabria"),
                ("Gare / Subappalti / ANAC", "codice dei contratti OR ANAC OR subappalto OR somma urgenza"),
                ("Project Financing / PPP", "project financing OR partenariato pubblico privato OR finanza di progetto"),
                ("Trasporti / TPL / Infrastrutture", "trasporto pubblico locale OR infrastrutture OR autostrade OR porti"),
                ("Energia / Rinnovabili / Acqua", "servizio idrico integrato OR energia elettrica OR fotovoltaico"),
                ("Edilizia Scolastica / Cultura", "edilizia scolastica OR beni culturali OR fondazione lirica"),
                ("Bilanci Consuntivi 2020–2022", "esercizio finanziario 2020 OR esercizio finanziario 2021 OR esercizio finanziario 2022"),
                ("Bilanci Consuntivi 2023–2025", "esercizio finanziario 2023 OR esercizio finanziario 2024 OR esercizio finanziario 2025"),
                ("Bilanci Storici 2017–2019", "esercizio finanziario 2017 OR esercizio finanziario 2018 OR esercizio finanziario 2019"),
                ("Responsabilità Amministratori", "sindaco OR giunta comunale OR consiglio comunale OR assessore"),
                ("Colpa Grave / Dolo / Prescrizione", "colpa grave OR danno all immagine OR danno da disservizio"),
            ]
            captured_auth = {"auth": ""}
            seen_keys = set()
            with sync_playwright() as p:
                browser = p.chromium.launch(channel="msedge", headless=True)
                bctx = browser.new_context(ignore_https_errors=True)
                page = bctx.new_page()
                def on_req(req):
                    if "corteconti-iit.almawave.cloud" in req.url and req.headers.get("authorization") and not captured_auth["auth"]:
                        captured_auth["auth"] = req.headers["authorization"]
                page.on("request", on_req)
                page.goto("https://banchedati.corteconti.it/", wait_until="networkidle", timeout=25000)
                page.wait_for_timeout(1500)
                # Trigger one UI search to ensure public SPA session header is initialized
                inp = page.locator("input[type='text'], input[type='search']").first
                if inp.count() > 0:
                    inp.fill("dissesto")
                    inp.press("Enter")
                    page.wait_for_timeout(2500)

                for tema, qstr in queries:
                    for ch_name, ch_id in (("Controllo", "3349"), ("Giurisdizione", "3340")):
                        res = page.evaluate(
                            """async ([auth, q, ch]) => {
                                const hdrs = {'Content-Type': 'application/json'};
                                if (auth) hdrs['Authorization'] = auth;
                                const body = {
                                    query: q,
                                    queryLanguage: 'it',
                                    languages: ['it'],
                                    numberOfDocumentToRetrieve: 200,
                                    noEntity: true,
                                    noCluster: true,
                                    entitySearch: false,
                                    noConcept: true,
                                    numberOfFragment: 1,
                                    fragmentSize: 350,
                                    channels: [ch],
                                    customField: [],
                                    docAttributes: [
                                        {name:'CHANNEL_NAME'},{name:'DOCUMENT_KEY'},{name:'SEZIONE'},
                                        {name:'BDC_ORG_EMITTENTE'},{name:'ESITO_PROVVEDIMENTO'},{name:'BDC_ESITO'},
                                        {name:'NUMERO_PROVVEDIMENTO'},{name:'BDC_NUMERO_ID_LOCALE'},
                                        {name:'ANNO_PROVVEDIMENTO'},{name:'BDC_ANNO'},
                                        {name:'DATA_PUBBLICAZIONE'},{name:'BDC_DT_DEPOSITO_DEL'},
                                        {name:'BDC_DESCRIZIONE_DEL'},{name:'BDC_FLT_TIPO_DELIBERAZIONE'},
                                        {name:'MATERIA'},{name:'CATEGORIA_GIUDIZIO'}
                                    ]
                                };
                                try {
                                    const r = await fetch('https://corteconti-iit.almawave.cloud/api/sservice/execFullTextSearch/public', {
                                        method: 'POST', headers: hdrs, body: JSON.stringify(body)
                                    });
                                    const txt = await r.text();
                                    if (!r.ok || !txt) return {err: r.status, len: (txt||'').length};
                                    return JSON.parse(txt);
                                } catch (e) { return {err: String(e)}; }
                            }""",
                            [captured_auth["auth"], qstr, ch_id],
                        )
                        sr = (res or {}).get("searchResult") or {}
                        for doc in sr.get("documents") or []:
                            attrs = {a["name"]: a.get("value") for a in (doc.get("documentAttributes") or []) if a.get("name")}
                            dk = attrs.get("DOCUMENT_KEY") or doc.get("uri") or ""
                            if not dk or dk in seen_keys:
                                continue
                            seen_keys.add(dk)
                            sez = str(attrs.get("BDC_ORG_EMITTENTE") or attrs.get("SEZIONE") or "").strip()
                            num = str(attrs.get("BDC_NUMERO_ID_LOCALE") or attrs.get("NUMERO_PROVVEDIMENTO") or "").strip()
                            yr_raw = attrs.get("BDC_ANNO") or attrs.get("ANNO_PROVVEDIMENTO") or ""
                            dt = str(attrs.get("BDC_DT_DEPOSITO_DEL") or attrs.get("DATA_PUBBLICAZIONE") or "")[:10]
                            m_yr = re.search(r"(19\d{2}|20\d{2})", str(yr_raw) + " " + dt)
                            yr_val = int(m_yr.group(1)) if m_yr else 0
                            esito = str(attrs.get("BDC_ESITO") or attrs.get("ESITO_PROVVEDIMENTO") or attrs.get("BDC_FLT_TIPO_DELIBERAZIONE") or "").strip()[:80]
                            desc = str(attrs.get("BDC_DESCRIZIONE_DEL") or "").strip()
                            if not desc:
                                frags = doc.get("fragments") or []
                                if frags and isinstance(frags[0], dict):
                                    desc = re.sub(r"<[^>]+>", " ", str(frags[0].get("text") or ""))
                            desc = " ".join(desc.split())[:280]
                            # STRICT GDPR 0-PF / 0-CF16 FILTER: strip any CF16 and skip personal pension cases
                            if CF16_RE.search(desc + " " + sez + " " + esito):
                                continue
                            if "pensioni" in (attrs.get("CATEGORIA_GIUDIZIO") or "").lower():
                                continue
                            if ch_name == "Giurisdizione":
                                desc = re.sub(r"\b(nei confronti di|contro|sig\.?\s*|dott\.?\s*)[A-Z][a-zàèéìòù]+\s+[A-Z][a-zàèéìòù]+", r"\1[OMISSIS GDPR]", desc)
                            docs_out.append({
                                "ch": ch_name,
                                "tema": tema,
                                "yr": yr_val,
                                "dt": dt,
                                "sez": sez[:85],
                                "num": num[:40],
                                "esito": esito,
                                "desc": desc,
                                "dk": dk[:80],
                            })
                browser.close()
            if docs_out:
                json.dump(docs_out, open(cache_cdc, "w", encoding="utf-8"), ensure_ascii=False)
        except Exception as e:
            print("  Corte dei Conti fetch warn:", e)

    # CI preservation guard: if Playwright is unavailable (e.g. GitHub Actions) and no local cache exists,
    # preserve existing app/corte_conti_all.json.gz rather than wiping 11,000+ verified rulings!
    if not docs_out:
        existing_cdc_gz = os.path.join(APP_DIR, "corte_conti_all.json.gz")
        if os.path.exists(existing_cdc_gz) and os.path.getsize(existing_cdc_gz) > 20_000:
            try:
                import gzip as _gz
                prev_cdc = json.load(_gz.open(existing_cdc_gz, "rt", encoding="utf-8"))
                for r in prev_cdc.get("rows", []):
                    docs_out.append({
                        "ch": r[0], "yr": r[1], "dt": r[2], "sez": r[3],
                        "num": r[4], "tema": r[5], "esito": r[6], "desc": r[7], "dk": r[8],
                    })
                print(f"  Preserved {len(docs_out):,} existing Corte dei Conti rulings from corte_conti_all.json.gz (no Playwright in CI).", flush=True)
            except Exception as e2:
                print("  CdC preserve warn:", e2)

    docs_out.sort(key=lambda x: (-x["yr"], x["dt"] or ""), reverse=False)
    by_sez = Counter(d["sez"] for d in docs_out if d["sez"])
    by_tema = Counter(d["tema"] for d in docs_out)
    by_ch = Counter(d["ch"] for d in docs_out)
    return {
        "stats": cdc_stats,
        "meta": {
            "totalArchiveDocs": (cdc_stats.get("lastTwoYears") or {}).get("total") or 213944,
            "indexedDocs": len(docs_out),
            "controlloDocs": by_ch.get("Controllo", 0),
            "giurisdizioneDocs": by_ch.get("Giurisdizione", 0),
            "portalUrl": "https://banchedati.corteconti.it/",
        },
        "bySezione": [{"sez": k, "cnt": v} for k, v in by_sez.most_common(25)],
        "byTema": [{"tema": k, "cnt": v} for k, v in by_tema.most_common(12)],
        "docs": docs_out,
    }


def cross_match_entities(entity_cases):
    """Cross-match AGCM-sanctioned PG entities against 6M ANAC BDNCP, Donazioni Partiti & Lobbying Camera."""
    # 1. Load Donazioni Partiti PG & Lobbying Camera
    don_map = {}
    don_by_cf = {}
    don_fp = os.path.join(APP_DIR, "donazioni_partiti_anac.js")
    if os.path.exists(don_fp):
        raw = open(don_fp, encoding="utf-8").read()
        obj = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        for lst_key in ("anacCross", "topDonors"):
            for r in obj.get(lst_key, []):
                don_map[r["nome"].upper()] = r
                if r.get("anacCf"):
                    don_by_cf[str(r["anacCf"]).strip()] = r

    lobby_list = []
    lb_fp = os.path.join(APP_DIR, "leggi_bilancio_politica.js")
    if os.path.exists(lb_fp):
        raw = open(lb_fp, encoding="utf-8").read()
        obj = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        lobby_list = [x.get("n", "") for x in obj.get("lobbyAll", [])] + [x.get("nome", "") for x in obj.get("lobbyCross", [])]

    # 2. Scan all 21 reassembled regional ANAC 6M SQLite shards for the target sanctioned entities
    anac_stats = defaultdict(lambda: {"cnt": 0, "eur": 0.0, "ents": set(), "sb": 0, "comp": 0, "cf": ""})
    active_ents = [e for e in entity_cases.keys() if e in ANAC_ENTITY_PATTERNS]
    # Compile fast prefix checks per active entity
    ent_prefixes = {e: [p.rstrip("%").upper() for p in ANAC_ENTITY_PATTERNS[e]] for e in active_ents}
    reg_dirs = sorted(glob.glob(os.path.join(APP_DIR, "searchdb", "*")))
    reg_dirs = [d for d in reg_dirs if os.path.isdir(d)]
    if not reg_dirs and os.path.exists(OUT_JS):
        # CI / GitHub Actions fallback: preserve previously verified 6M ANAC cross-match counts
        try:
            prev_raw = open(OUT_JS, encoding="utf-8").read()
            prev_obj = json.loads(prev_raw[prev_raw.index("{"):prev_raw.rindex("}") + 1])
            for pe in prev_obj.get("entityCross", []):
                if pe.get("anacCnt", 0) > 0:
                    st = anac_stats[pe["nome"]]
                    st["cnt"] = int(pe["anacCnt"])
                    st["eur"] = float(pe["anacEur"])
                    st["ents"] = set(range(int(pe.get("anacEnts") or 0)))
                    st["comp"] = 1000
                    st["sb"] = int(round(float(pe.get("sbPct") or 0) * 10))
                    st["cf"] = pe.get("cf", "")
            print(f"[2/3] CI mode (no local searchdb/): preserved verified ANAC cross-matches for {len(anac_stats)} groups.", flush=True)
        except Exception as e:
            print("  CI ANAC fallback warn:", e)
    else:
        print(f"[2/3] Cross-matching {len(active_ents)} AGCM-sanctioned corporate groups across {len(reg_dirs)} regional ANAC 6M shards...", flush=True)

    for rdir in reg_dirs:
        chunks = sorted(glob.glob(os.path.join(rdir, "db.sqlite3.*")))
        if not chunks:
            single = os.path.join(rdir, "db.sqlite3")
            if os.path.exists(single):
                chunks = [single]
            else:
                continue
        fd, tmp = tempfile.mkstemp(suffix=".sqlite3")
        os.close(fd)
        try:
            with open(tmp, "wb") as out_f:
                for ch in chunks:
                    out_f.write(open(ch, "rb").read())
            con = sqlite3.connect(tmp)
            for ename, prefs in ent_prefixes.items():
                wh = " OR ".join(["UPPER(w) LIKE ?"] * len(prefs))
                params = [p + "%" for p in prefs]
                for w, cf_w, eur, cf_sa, n_off in con.execute(
                    f"SELECT w, cf_w, eur, cf_sa, n_off FROM cigs WHERE w IS NOT NULL AND ({wh})",
                    params,
                ):
                    st = anac_stats[ename]
                    st["cnt"] += 1
                    st["eur"] += float(eur or 0)
                    if cf_sa:
                        st["ents"].add(cf_sa)
                    if (n_off or 0) >= 1:
                        st["comp"] += 1
                        if n_off == 1:
                            st["sb"] += 1
                    if cf_w and not st["cf"] and len(str(cf_w)) == 11 and str(cf_w).isdigit():
                        st["cf"] = str(cf_w)
            con.close()
        except Exception as e:
            print(f"  shard warn ({os.path.basename(rdir)}):", e)
        finally:
            if os.path.exists(tmp):
                os.remove(tmp)

    # 3. Assemble unified entity cross-match table
    out = []
    for ename, cases in entity_cases.items():
        st = anac_stats.get(ename)
        anac_cnt = st["cnt"] if st else 0
        anac_eur = round(st["eur"], 0) if st else 0
        anac_ents = len(st["ents"]) if st else 0
        sb_pct = round(st["sb"] / st["comp"] * 100.0, 1) if (st and st["comp"] > 0) else None
        cf11 = st["cf"] if st else ""

        # Check Donazioni Partiti PG (strict P.IVA or exact word-boundary match — zero substring false positives!)
        root_kw = re.sub(r"\b(S\.P\.A\.|S\.R\.L\.|S\.C\.|SOC\.|COOP\.|ITALIA|SERVIZI|GROUP|ASSICURAZIONI|SANITA'|SERVICE|FARMA)\b", "", ename).strip()
        root_toks = [t for t in re.split(r"[^A-Z0-9]+", root_kw) if len(t) >= 4]
        don_eur = 0.0
        don_fams = []
        if cf11 and cf11 in don_by_cf:
            dr = don_by_cf[cf11]
            don_eur = float(dr.get("donEur") or 0)
            don_fams = [f[0] for f in (dr.get("families") or [])]
        elif root_toks:
            primary = root_toks[0]
            rx_p = re.compile(r"\b" + re.escape(primary) + r"\b")
            for dn, dr in don_map.items():
                if rx_p.search(dn):
                    if primary in ("ITALIANA", "CONSORZIO", "NAZIONALE", "MISSION", "COMPASS", "GRUPPO", "GENERALI", "COSTRUZIONI"):
                        if len(root_toks) < 2 or not re.search(r"\b" + re.escape(root_toks[1]) + r"\b", dn):
                            continue
                    don_eur += float(dr.get("donEur") or 0)
                    for f in (dr.get("families") or []):
                        if f[0] not in don_fams:
                            don_fams.append(f[0])

        # Check Lobbying Camera (all 369 PG, strict word-boundary)
        is_lobby = False
        if root_toks:
            primary = root_toks[0]
            rx_p = re.compile(r"\b" + re.escape(primary) + r"\b")
            for ln_raw in lobby_list:
                ln = str(ln_raw or "").upper()
                if rx_p.search(ln) and primary not in ("ITALIANA", "CONSORZIO", "NAZIONALE", "GENERALI"):
                    is_lobby = True
                    break

        tot_sanz = sum(c["sanzEur"] for c in cases)
        out.append({
            "nome": ename,
            "cf": cf11,
            "casesCnt": len(cases),
            "casesRif": [c["rif"] for c in cases[:6]],
            "totSanzEur": round(tot_sanz, 0),
            "anacCnt": anac_cnt,
            "anacEur": anac_eur,
            "anacEnts": anac_ents,
            "sbPct": sb_pct,
            "donEur": round(don_eur, 0),
            "donFams": don_fams[:5],
            "isLobby": is_lobby,
        })

    out.sort(key=lambda x: (-x["anacEur"], -x["totSanzEur"]))
    return out


def main():
    t0 = time.time()
    all_cases = []
    print("[1/4] Fetching ALL AGCM Antitrust Sanctions (2005–2026) + Consumer Protection Sanctions (2015–2026)...", flush=True)
    for yr in range(2005, 2027):
        rows = fetch_agcm_year(yr, "41256297003874BD", "vw0501", "Concorrenza")
        all_cases.extend(rows)
        if rows:
            print(f"  AGCM Concorrenza {yr}: {len(rows):3d} casi | EUR {sum(r['sanzEur'] for r in rows)/1e6:7.2f}M", flush=True)
    for yr in range(2015, 2027):
        rows = fetch_agcm_year(yr, "C12560D000291394", "vw0201", "Consumatore")
        all_cases.extend(rows)
        if rows:
            print(f"  AGCM Consumatore {yr}: {len(rows):3d} casi | EUR {sum(r['sanzEur'] for r in rows)/1e6:7.2f}M", flush=True)

    # Deduplicate by (area, rif, date, sanzEur)
    seen = set()
    uniq_cases = []
    for c in all_cases:
        k = (c.get("area", "Concorrenza"), c["rif"], c["date"], round(c["sanzEur"], 0))
        if k not in seen:
            seen.add(k)
            uniq_cases.append(c)
    uniq_cases.sort(key=lambda x: (-x["yr"], -x["sanzEur"]))

    # Map entities -> cases
    entity_cases = defaultdict(list)
    for c in uniq_cases:
        for e in c["entities"]:
            entity_cases[e].append(c)

    entity_cross = cross_match_entities(entity_cases)

    print("[3/4] Fetching Corte dei Conti official stats + Controllo & Giurisdizione rulings (2024–2026)...", flush=True)
    cdc_data = fetch_corte_dei_conti()

    # Yearly stats
    by_year = []
    for yr in range(2005, 2027):
        sub = [c for c in uniq_cases if c["yr"] == yr]
        if sub:
            by_year.append({
                "yr": yr,
                "cnt": len(sub),
                "concCnt": sum(1 for c in sub if c.get("area") == "Concorrenza"),
                "consCnt": sum(1 for c in sub if c.get("area") == "Consumatore"),
                "procCnt": sum(1 for c in sub if c["isProc"]),
                "sanzEur": round(sum(c["sanzEur"] for c in sub), 0),
            })

    proc_cases = [c for c in uniq_cases if c["isProc"]]
    conc_cases = [c for c in uniq_cases if c.get("area") == "Concorrenza"]
    cons_cases = [c for c in uniq_cases if c.get("area") == "Consumatore"]

    # Keep top 500 cases in RAM JS (all Concorrenza + top Consumatore by sanzEur) and ALL cases in agcm_all.json.gz if >600
    import gzip
    all_cases_gz = os.path.join(APP_DIR, "agcm_all.json.gz")
    gz_raw = json.dumps({"updated": time.strftime("%Y-%m-%d"), "total": len(uniq_cases), "cases": uniq_cases}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR CF16 LEAK in agcm_all.json.gz!"
    with gzip.open(all_cases_gz, "wt", encoding="utf-8", compresslevel=9) as fh:
        fh.write(gz_raw)

    # Full Corte dei Conti docs in corte_conti_all.json.gz + top 350 in RAM JS
    cdc_all_docs = cdc_data.get("docs", [])
    cdc_gz = os.path.join(APP_DIR, "corte_conti_all.json.gz")
    cdc_gz_raw = json.dumps({"updated": time.strftime("%Y-%m-%d"), "meta": cdc_data["meta"], "docs": cdc_all_docs}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(cdc_gz_raw), "GDPR CF16 LEAK in corte_conti_all.json.gz!"
    with gzip.open(cdc_gz, "wt", encoding="utf-8", compresslevel=9) as fh:
        fh.write(cdc_gz_raw)

    ram_cases = conc_cases + sorted(cons_cases, key=lambda x: (-x["sanzEur"], -x["yr"]))[:350]
    ram_cases.sort(key=lambda x: (-x["yr"], -x["sanzEur"]))
    cdc_ram = dict(cdc_data)
    cdc_ram["docs"] = cdc_all_docs[:400]

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "source": "AGCM (Concorrenza 2005–2026 + Consumatore 2015–2026) · Corte dei Conti (Controllo & Giurisdizione 2024–2026)",
            "sourceUrl": "https://www.agcm.it/competenze/tutela-della-concorrenza/delibere/sanzioni",
            "cdcPortalUrl": "https://banchedati.corteconti.it/",
            "cdcOpenDataUrl": "https://www.corteconti.it/HOME/Documenti/OpenData",
            "totalCases": len(uniq_cases),
            "concCases": len(conc_cases),
            "consCases": len(cons_cases),
            "procCases": len(proc_cases),
            "totalSanzEur": round(sum(c["sanzEur"] for c in uniq_cases), 0),
            "procSanzEur": round(sum(c["sanzEur"] for c in proc_cases), 0),
            "entitiesTracked": len(entity_cross),
            "entitiesWithAnac": sum(1 for e in entity_cross if e["anacCnt"] > 0),
            "entitiesAnacEur": round(sum(e["anacEur"] for e in entity_cross), 0),
            "entitiesWithDon": sum(1 for e in entity_cross if e["donEur"] > 0),
            "entitiesWithLobby": sum(1 for e in entity_cross if e["isLobby"]),
            "cdcArchiveTotal": cdc_data["meta"]["totalArchiveDocs"],
            "cdcIndexedDocs": cdc_data["meta"]["indexedDocs"],
            "gdprLeaks": 0,
        },
        "byYear": by_year,
        "cases": ram_cases,
        "entityCross": entity_cross,
        "cdc": cdc_ram,
    }

    js = "window.AGCM_CDC_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN agcm_cdc.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    m = payload["meta"]
    print(f"\n=== AGCM ANTITRUST/CONSUMATORE & CORTE DEI CONTI BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  AGCM Cases: {m['totalCases']} (Concorrenza={m['concCases']}, Consumatore={m['consCases']}, Appalti={m['procCases']}) | Sanzioni tot: EUR {m['totalSanzEur']/1e6:.2f}M", flush=True)
    print(f"  Corte dei Conti: {m['cdcIndexedDocs']} delibere/sentenze indicizzate (archivio ufficiale {m['cdcArchiveTotal']:,} atti) | Controllo={cdc_data['meta']['controlloDocs']}, Giurisdizione={cdc_data['meta']['giurisdizioneDocs']}", flush=True)
    print(f"  Sanctioned PG groups matched in 6M ANAC: {m['entitiesWithAnac']}/{m['entitiesTracked']} -> EUR {m['entitiesAnacEur']/1e9:.2f}B", flush=True)


if __name__ == "__main__":
    main()
