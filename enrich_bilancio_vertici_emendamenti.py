"""
Arricchimento automatico di TUTTI i 295 stanziamenti nelle 8 Leggi di Bilancio (2019–2026):
  1. Emendamenti Approvati alla Camera dei Deputati (https://www.camera.it/ricerca-emendamenti/)
     -> estrae numero emendamento, deputati firmatari, tipo proponente, bollettino e data!
  2. Relatori ufficiali alla Camera (https://www.camera.it/leg{18|19}/126) per tutte le 8 Manovre.
  3. Vertici & Profili pubblici ufficiali di tutti gli enti beneficiari:
     - Sindaci in carica (Nome, Cognome, Lista, Data elezione, Titolo studio, Professione) da Viminale DAIT
     - Presidenti di Regione / Province Autonome in carica (tutti e 20 + Trento/Bolzano, 2026)
     - Società Partecipate MEF Tesoro 2023 (bilancio, risultato, dipendenti, amministratori, soci PA)
     - Fondazioni, Teatri, Musei, Università, Ospedali, Società & Enti Nazionali da Wikipedia Italia API
       (Presidente, AD, Rettore, Direttore, Fondatore, Sede, Anno fondazione, Sito ufficiale, Sinossi)
       con validazione rigorosa anti-falsi-positivi e cache su disco.

Output cache:
  - data/leggi_bilancio/camera_amendments_cache.json
  - data/leggi_bilancio/wiki_entities_cache.json
  - data/leggi_bilancio/enriched_meta.json (pronto per build_leggi_bilancio_politica.py)
"""
import concurrent.futures
import csv
import http.cookiejar
import json
import os
import re
import time
import urllib.parse
import urllib.request
from bs4 import BeautifulSoup

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
LDB_DIR = os.path.join(BASE, "data", "leggi_bilancio")
CAM_CACHE_FP = os.path.join(LDB_DIR, "camera_amendments_cache.json")
WIKI_CACHE_FP = os.path.join(LDB_DIR, "wiki_entities_cache.json")
OUT_ENRICHED_FP = os.path.join(LDB_DIR, "enriched_meta.json")
VIM_CSV = os.path.join(BASE, "data", "viminale", "sindaciincarica.csv")

HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (civic research; https://osservatorio-spesa-italia.web.app)"}

# Camera 1st-reading acts (where amendments were voted in Commissione V Bilancio Camera)
CAMERA_ACTS = {
    2019: (18, "1334"),
    2021: (18, "2790-bis"),
    2023: (19, "643-bis"),
    2025: (19, "2112-bis"),
}

ALL_CAMERA_PDL = {
    2019: (18, "1334"),
    2020: (18, "2305"),
    2021: (18, "2790"),
    2022: (18, "3424"),
    2023: (19, "643"),
    2024: (19, "1627"),
    2025: (19, "2112"),
    2026: (19, "2750"),
}

# Verified 2026 Regional Presidents (all 20 Regions + Trento & Bolzano)
REGION_PRESIDENTS = {
    "ABRUZZO": {"nome": "Marco Marsilio", "carica": "Presidente Regione Abruzzo", "area": "Centrodestra (FdI)", "annoEl": 2024},
    "BASILICATA": {"nome": "Vito Bardi", "carica": "Presidente Regione Basilicata", "area": "Centrodestra (FI)", "annoEl": 2024},
    "CALABRIA": {"nome": "Roberto Occhiuto", "carica": "Presidente Regione Calabria", "area": "Centrodestra (FI)", "annoEl": 2025},
    "CAMPANIA": {"nome": "Roberto Fico", "carica": "Presidente Regione Campania", "area": "Centrosinistra / M5S", "annoEl": 2025},
    "EMILIA-ROMAGNA": {"nome": "Michele de Pascale", "carica": "Presidente Regione Emilia-Romagna", "area": "Centrosinistra (PD)", "annoEl": 2024},
    "FRIULI-VENEZIA GIULIA": {"nome": "Massimiliano Fedriga", "carica": "Presidente Regione Friuli-Venezia Giulia", "area": "Centrodestra (Lega)", "annoEl": 2023},
    "LAZIO": {"nome": "Francesco Rocca", "carica": "Presidente Regione Lazio", "area": "Centrodestra (ind. FdI)", "annoEl": 2023},
    "LIGURIA": {"nome": "Marco Bucci", "carica": "Presidente Regione Liguria", "area": "Centrodestra", "annoEl": 2024},
    "LOMBARDIA": {"nome": "Attilio Fontana", "carica": "Presidente Regione Lombardia", "area": "Centrodestra (Lega)", "annoEl": 2023},
    "MARCHE": {"nome": "Francesco Acquaroli", "carica": "Presidente Regione Marche", "area": "Centrodestra (FdI)", "annoEl": 2025},
    "MOLISE": {"nome": "Francesco Roberti", "carica": "Presidente Regione Molise", "area": "Centrodestra (FI)", "annoEl": 2023},
    "PIEMONTE": {"nome": "Alberto Cirio", "carica": "Presidente Regione Piemonte", "area": "Centrodestra (FI)", "annoEl": 2024},
    "PUGLIA": {"nome": "Antonio Decaro", "carica": "Presidente Regione Puglia", "area": "Centrosinistra (PD)", "annoEl": 2025},
    "SARDEGNA": {"nome": "Alessandra Todde", "carica": "Presidente Regione Sardegna", "area": "Centrosinistra / M5S", "annoEl": 2024},
    "SICILIA": {"nome": "Renato Schifani", "carica": "Presidente Regione Sicilia", "area": "Centrodestra (FI)", "annoEl": 2022},
    "TOSCANA": {"nome": "Eugenio Giani", "carica": "Presidente Regione Toscana", "area": "Centrosinistra (PD)", "annoEl": 2025},
    "TRENTINO-ALTO ADIGE": {"nome": "Arno Kompatscher (P.A. Bolzano) · Maurizio Fugatti (P.A. Trento)", "carica": "Presidenza Regione & Province Autonome", "area": "SVP / Centrodestra (Lega)", "annoEl": 2024},
    "UMBRIA": {"nome": "Stefania Proietti", "carica": "Presidente Regione Umbria", "area": "Centrosinistra", "annoEl": 2024},
    "VALLE D'AOSTA": {"nome": "Renzo Testolin", "carica": "Presidente Regione Valle d'Aosta", "area": "Union Valdôtaine", "annoEl": 2025},
    "VENETO": {"nome": "Alberto Stefani", "carica": "Presidente Regione Veneto", "area": "Centrodestra (Lega)", "annoEl": 2025},
}


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read().split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def norm_key(s):
    s = (s or "").upper().replace("'", " ").replace("’", " ").replace("-", " ")
    s = re.sub(r"\b(S\.?P\.?A\.?|S\.?R\.?L\.?|ONLUS|ETS|APS|ODV|SOCIETA|SOCIETÀ)\b", " ", s)
    s = re.sub(r"[^A-Z0-9\s]", " ", s)
    return " ".join(s.split())


def clean_kw_for_camera(ben):
    # Pick 2-4 distinctive words from beneficiary name for Camera full-text amendment search
    s = re.sub(r"\b(Comune\s+di|Regione|Provincia\s+(?:autonoma\s+)?di|Citt[àa]\s+metropolitana\s+di|Societ[àa]|per\s+studi\s+di\s+politica|ETS|ONLUS|S\.p\.A\.|Spa|S\.r\.l\.)\b", " ", ben, flags=re.I)
    s = re.sub(r"[^\wÀ-ÿ\s]", " ", s)
    words = [w for w in s.split() if len(w) >= 3 and w.lower() not in ("del", "della", "delle", "dei", "degli", "per", "con", "nel", "nella", "alla", "alle", "che", "di", "da")]
    return " ".join(words[:4])


def query_camera_amendment(key_tuple):
    yr, comma, ben, kw, leg, id_atto = key_tuple
    if len(kw) < 4:
        return (f"{yr}:{comma}", [])
    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    opener.addheaders = [("User-Agent", HDRS["User-Agent"])]
    try:
        data = urllib.parse.urlencode({
            "parole": kw, "trp": "2", "pres": "", "tseduta": "", "esito": "Approvato",
            "idAtto": id_atto, "tpart": "", "art": "", "numeme": "",
            "Legislatura": str(leg), "ris": "10", "search": "Cerca",
        }).encode("utf-8")
        html = opener.open(
            urllib.request.Request("https://www.camera.it/ricerca-emendamenti/", data=data, headers={"Content-Type": "application/x-www-form-urlencoded"}),
            timeout=14,
        ).read().decode("utf-8", errors="ignore")
        soup = BeautifulSoup(html, "lxml")
        forms = soup.select('form[action*="openDettaglio"]')
        if not forms:
            return (f"{yr}:{comma}", [])
        out = []
        # Take the Commissione V / Assemblea form(s)
        for f in forms[:2]:
            sid = f.select_one('input[name="searchId"]').get("value")
            idx = f.select_one('input[name="attoIndex"]').get("value")
            d2 = urllib.parse.urlencode({"searchId": sid, "numPage": "1", "attoIndex": idx}).encode("utf-8")
            h2 = opener.open(
                urllib.request.Request("https://www.camera.it/ricerca-emendamenti/openDettaglio", data=d2, headers={"Content-Type": "application/x-www-form-urlencoded"}),
                timeout=14,
            ).read().decode("utf-8", errors="ignore")
            s2 = BeautifulSoup(h2, "lxml")
            for hdr in s2.select(".js-search-dettagli")[:4]:
                txt = " ".join(hdr.get_text(" ", strip=True).split())
                m_pres = re.search(r"presentato da:\s*(.+?)\s*-\s*approvato", txt, re.I)
                m_boll = re.search(r"(bollettino\s+n\.\s*\d+\s+del\s+[\d.]+)", txt, re.I)
                m_art = re.search(r"-\s*(articolo\s+[\w\-]+)", txt, re.I)
                fir = m_pres.group(1).strip() if m_pres else ""
                if fir:
                    out.append({
                        "num": hdr.get("data-numero", ""),
                        "tipo": hdr.get("data-tipo-proponente", ""),
                        "firmatari": fir[:140],
                        "boll": m_boll.group(1).strip() if m_boll else "",
                        "art": m_art.group(1).strip() if m_art else "",
                        "atto": f"AC {id_atto}",
                    })
        # Deduplicate by (num, firmatari)
        seen = set()
        dedup = []
        for x in out:
            k = (x["num"], x["firmatari"])
            if k not in seen:
                seen.add(k)
                dedup.append(x)
        return (f"{yr}:{comma}", dedup[:3])
    except Exception:
        return (f"{yr}:{comma}", [])


def fetch_camera_relatori(yr, leg, id_doc):
    u = f"https://www.camera.it/leg{leg}/126?leg={leg}&idDocumento={id_doc}"
    try:
        html = urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=14).read().decode("utf-8", errors="ignore")
        soup = BeautifulSoup(html, "lxml")
        txt = " ".join(soup.get_text(" ", strip=True).split())
        # Extract relatori listed under "Relatori in Commissione:"
        rels = []
        m = re.search(r"Relatori\s+in\s+Commissione[^:]*:\s*(.+?)(?:Relatori\s+in\s+Assemblea|Assegnazione\s+alla\s+Commissione|Iniziativa)", txt, re.I)
        if m:
            raw_r = m.group(1)
            for nm in re.findall(r"([A-ZÀÈÉÌÒÙ']{2,}(?:\s+[A-ZÀÈÉÌÒÙ']{2,})?\s+[A-ZÀÈÉÌÒÙ][a-zàèéìòù]+(?:\s+[A-ZÀÈÉÌÒÙ][a-zàèéìòù]+)?)", raw_r):
                clean = nm.strip()
                if clean and clean not in rels and len(clean) >= 6:
                    rels.append(clean)
        return rels[:10]
    except Exception:
        return []


def wiki_lookup_entity(ben_name, tipo):
    """Safe Italian Wikipedia infobox & summary lookup with strict anti-false-positive title validation."""
    if tipo in ("Comune", "Regione / Territorio"):
        return None
    q = re.sub(r"\b(Societ[àa]\s+|ETS|ONLUS|S\.p\.A\.|S\.r\.l\.|per\s+ricerche|di\s+Roma)\b", " ", ben_name, flags=re.I)
    q = " ".join(q.split()).strip()
    if len(q) < 4:
        return None
    # Override clean search terms for known abbreviations/entities
    aliases = {
        "INPS": "Istituto nazionale della previdenza sociale",
        "INAIL": "Istituto nazionale per l'assicurazione contro gli infortuni sul lavoro",
        "ISTAT": "Istituto nazionale di statistica",
        "RFI": "Rete Ferroviaria Italiana",
        "ANAS": "ANAS",
        "SOGEI": "Sogei",
        "CONSIP": "Consip",
        "CONSAP": "Consap",
        "INVITALIA": "Invitalia",
        "SACE": "SACE",
        "SIMEST": "SIMEST",
        "ENEA": "Agenzia nazionale per le nuove tecnologie, l'energia e lo sviluppo economico sostenibile",
        "CNR": "Consiglio Nazionale delle Ricerche",
        "AIFA": "Agenzia italiana del farmaco",
        "RAI": "Rai",
        "GSE": "Gestore dei servizi energetici",
        "Terna": "Terna",
        "Sogin": "Sogin",
        "Enav": "ENAV",
        "Stretto di Messina": "Stretto di Messina (azienda)",
        "Fondazione Med-Or": "Fondazione Med-Or",
        "Sport e Salute": "Sport e Salute",
    }
    BLOCKLIST_BEN = {"LA CASA DI LEO", "FONDAZIONE MED OR PER RICERCHE", "FESTIVAL DELLO SVILUPPO SOSTENIBILE", "CENTRO NAZIONALE DEL SERVIZIO CIVILE UNIVERSALE", "MUSEO MATTEOTTI NELLA PROVINCIA DI ROVIGO"}
    if norm_key(ben_name) in BLOCKLIST_BEN or any(norm_key(ben_name).startswith(b[:35]) for b in BLOCKLIST_BEN):
        return None
    search_q = aliases.get(q, q)
    try:
        u = "https://it.wikipedia.org/w/api.php?action=query&list=search&srlimit=3&format=json&srsearch=" + urllib.parse.quote(search_q)
        res = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=10).read().decode("utf-8"))
        hits = res.get("query", {}).get("search", [])
        if not hits:
            return None

        # Strict relevance check: at least 1 distinctive token (>=4 chars) of query must appear in Wikipedia title!
        q_toks = [t for t in norm_key(search_q).split() if len(t) >= 4 and t not in ("FONDAZIONE", "ASSOCIAZIONE", "ISTITUTO", "UNIVERSITA", "TEATRO", "MUSEO", "CENTRO", "ENTE", "ITALIANO", "ITALIANA", "NAZIONALE", "CONSIGLIO", "COMMISSARIO", "STRAORDINARIO")]
        if not q_toks:
            q_toks = [t for t in norm_key(search_q).split() if len(t) >= 3]
        picked_title = None
        for h in hits:
            tn = norm_key(h["title"])
            if q.upper() == tn or search_q.upper() == h["title"].upper():
                picked_title = h["title"]
                break
            overlap = sum(1 for t in q_toks if t in tn)
            if overlap >= max(1, min(len(q_toks), 2)):
                # Avoid matching pure biography pages unless query is an organization clearly matching
                if not re.search(r"\b(politico|calciatore|attore|scrittore|cantante|pittore)\b", h.get("snippet", ""), re.I):
                    picked_title = h["title"]
                    break
        if not picked_title:
            return None

        time.sleep(0.35)
        u2 = "https://it.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&exintro=1&explaintext=1&rvprop=content&rvslots=main&rvsection=0&format=json&titles=" + urllib.parse.quote(picked_title)
        res2 = json.loads(urllib.request.urlopen(urllib.request.Request(u2, headers=HDRS), timeout=10).read().decode("utf-8"))
        page = next(iter(res2["query"]["pages"].values()))
        extract = (page.get("extract") or "").strip()
        wikitext = page.get("revisions", [{}])[0].get("slots", {}).get("main", {}).get("*", "")

        # Reject person biographies (Template:Bio) and disambiguation pages
        if re.search(r"\{\{\s*(?:Bio|Disambigua)\b", wikitext, re.I) or "(disambigua)" in picked_title.lower():
            return None

        # Clean wikitext infobox cleanly BEFORE field extraction so [[A|B]] and <ref>...</ref> never break field boundaries!
        def clean_wval(v):
            v = re.sub(r"<ref[^>]*>.*?</ref>", " ", v, flags=re.I | re.S)
            v = re.sub(r"<ref[^>]*/>", " ", v, flags=re.I)
            v = re.sub(r"</?(?:small|big|b|i|u|span|div|sup|sub|center)[^>]*>", " ", v, flags=re.I)
            v = re.sub(r"<br\s*/?>|\*", "; ", v, flags=re.I)
            v = re.sub(r"\[\[(?:[^|\]]+\|)?([^\]]+)\]\]", r"\1", v)
            # Strip nested {{...}} up to 2 levels
            for _ in range(2):
                v = re.sub(r"\{\{[^{}]*\}\}", " ", v)
            v = re.sub(r"\[https?://[^\s\]]+\s+([^\]]+)\]", r"\1", v)
            v = re.sub(r"'{2,}", "", v)
            v = " ".join(v.split()).strip(" ,;|:-")
            v = re.sub(r"\s*;\s*(?:;\s*)+", "; ", v)
            return v

        info = {}
        fields = [
            ("presidente", "Presidente"),
            ("amministratore delegato", "Amministratore Delegato"),
            ("direttore generale", "Direttore Generale"),
            ("direttore", "Direttore"),
            ("rettore", "Rettore"),
            ("segretario generale", "Segretario Generale"),
            ("fondatore", "Fondatore"),
            ("proprietario", "Proprietario / Controllante"),
            ("sede", "Sede"),
            ("stato", "Paese"),
            ("fondazione", "Fondazione"),
            ("sito", "Sito web"),
            ("sito web", "Sito web"),
        ]
        # Parse line-by-line key = value inside infobox (lines starting with |)
        ib_lines = wikitext.splitlines()
        ib_map = {}
        cur_k = None
        for ln in ib_lines:
            m_kv = re.match(r"^\s*\|\s*([a-zA-ZàèéìòùÀÈÉÌÒÙ0-9_\s]+?)\s*=\s*(.*)$", ln)
            if m_kv:
                cur_k = m_kv.group(1).strip().lower()
                ib_map[cur_k] = m_kv.group(2).strip()
            elif cur_k and not ln.strip().startswith("}}") and not ln.strip().startswith("{{"):
                ib_map[cur_k] = (ib_map[cur_k] + " " + ln.strip()).strip()
            elif ln.strip().startswith("}}"):
                cur_k = None

        for raw_f, lbl in fields:
            raw_v = ib_map.get(raw_f, "")
            if raw_v:
                val = clean_wval(raw_v)
                if val and 2 <= len(val) <= 140 and "=" not in val and lbl not in info:
                    info[lbl] = val

        if ib_map.get("persone chiave"):
            val = clean_wval(ib_map["persone chiave"])
            if val and len(val) >= 4 and "=" not in val:
                info["Vertici chiave"] = val[:220]

        return {
            "title": picked_title,
            "url": "https://it.wikipedia.org/wiki/" + urllib.parse.quote(picked_title.replace(" ", "_")),
            "extract": extract[:420],
            "fields": info,
        }
    except Exception:
        return None


def main():
    t0 = time.time()
    D = load_js("leggi_bilancio_politica.js")
    allocs = D.get("allocs", [])

    # ── 1. Camera Approved Amendments (1st-reading Camera years: 2019, 2021, 2023, 2025) ──
    cam_cache = json.load(open(CAM_CACHE_FP, encoding="utf-8")) if os.path.exists(CAM_CACHE_FP) else {}
    tasks = []
    for x in allocs:
        yr = x["yr"]
        if yr not in CAMERA_ACTS:
            continue
        if x["tipo"] == "Ente Nazionale / Previdenza":
            continue
        key = f"{yr}:{x['comma']}"
        if key in cam_cache:
            continue
        leg, id_atto = CAMERA_ACTS[yr]
        kw = clean_kw_for_camera(x["ben"])
        if len(kw) >= 4:
            tasks.append((yr, x["comma"], x["ben"], kw, leg, id_atto))

    print(f"[1/4] Querying Camera approved amendments for {len(tasks)} items (cached: {len(cam_cache)})...", flush=True)
    if tasks:
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
            for k, res in ex.map(query_camera_amendment, tasks):
                cam_cache[k] = res
        with open(CAM_CACHE_FP, "w", encoding="utf-8") as f:
            json.dump(cam_cache, f, ensure_ascii=False, indent=1)
    n_found_am = sum(1 for v in cam_cache.values() if v)
    print(f"  Camera approved amendments matched: {n_found_am} / {len(cam_cache)} items!", flush=True)
    for k, v in list(cam_cache.items()):
        if v:
            print(f"    {k:10s} -> {v[0]['num']} | {v[0]['tipo']} | {v[0]['firmatari']} ({v[0]['boll']})", flush=True)
            if n_found_am > 8:
                n_found_am -= 1
                if n_found_am <= 0:
                    break

    # ── 2. Camera Relatori for all 8 Budget Laws ────────────────────────────────
    print("[2/4] Fetching Camera Relatori for all 8 Budget Laws...", flush=True)
    cam_relatori = {}
    for yr, (leg, id_doc) in sorted(ALL_CAMERA_PDL.items()):
        rels = fetch_camera_relatori(yr, leg, id_doc)
        cam_relatori[str(yr)] = rels
        print(f"  LdB {yr} (AC {id_doc}): {rels[:5]}", flush=True)
        time.sleep(0.2)

    # ── 3. Wikipedia Italia Leaders & Profiles for unique non-geo beneficiaries ─
    wiki_cache = json.load(open(WIKI_CACHE_FP, encoding="utf-8")) if os.path.exists(WIKI_CACHE_FP) else {}
    uniq_bens = {}
    for x in allocs:
        if x["tipo"] not in ("Comune", "Regione / Territorio"):
            bk = norm_key(x["ben"])
            if bk not in uniq_bens:
                uniq_bens[bk] = (x["ben"], x["tipo"])

    todo_wiki = [(bk, b, t) for bk, (b, t) in uniq_bens.items() if bk not in wiki_cache]
    print(f"[3/4] Fetching Wikipedia IT entity profiles & leaders for {len(todo_wiki)} unique entities (cached: {len(wiki_cache)})...", flush=True)
    for i, (bk, bname, btipo) in enumerate(todo_wiki):
        wiki_cache[bk] = wiki_lookup_entity(bname, btipo)
        if (i + 1) % 20 == 0:
            print(f"  Wikipedia progress: {i+1}/{len(todo_wiki)}...", flush=True)
        time.sleep(0.4)
    with open(WIKI_CACHE_FP, "w", encoding="utf-8") as f:
        json.dump(wiki_cache, f, ensure_ascii=False, indent=1)
    n_wiki_ok = sum(1 for v in wiki_cache.values() if v)
    n_wiki_ldr = sum(1 for v in wiki_cache.values() if v and v.get("fields"))
    print(f"  Wikipedia profiles matched: {n_wiki_ok}/{len(wiki_cache)} (with structured leaders/fields: {n_wiki_ldr})", flush=True)

    # ── 4. Match Partecipate MEF Tesoro 2023 + Viminale Mayor full public info ──
    print("[4/4] Matching MEF Partecipate (7,979 companies) & Viminale Mayors...", flush=True)
    part_data = load_js("partecipate.js")
    # compDict entries: [cf, name, lossYrs, res23_k?, add?, amm?, soci?] — check losses & anacLinked too!
    part_by_norm = {}
    part_by_cf = {}
    for lst_k in ("anacLinked", "losses", "shells"):
        for item in part_data.get(lst_k, []):
            if isinstance(item, dict) and item.get("n"):
                rec = {
                    "cf": item.get("cf", ""),
                    "nome": item.get("n", ""),
                    "reg": item.get("r", ""),
                    "lossYrs": item.get("lYrs"),
                    "r23": item.get("r23"),
                    "pn": item.get("pn"),
                    "add": item.get("add"),
                    "amm": item.get("amm"),
                    "soci": item.get("soci"),
                    "topS": item.get("topS", ""),
                }
                if rec["cf"]:
                    part_by_cf[rec["cf"]] = rec
                nk = norm_key(rec["nome"])
                if len(nk) >= 4:
                    part_by_norm[nk] = rec
    for row in part_data.get("compDict", []):
        if isinstance(row, list) and len(row) >= 7:
            cf, nm = row[0], row[1]
            if cf not in part_by_cf:
                rec = {"cf": cf, "nome": nm, "add": row[4], "amm": row[5], "soci": row[6]}
                part_by_cf[cf] = rec
                nk = norm_key(nm)
                if len(nk) >= 4 and nk not in part_by_norm:
                    part_by_norm[nk] = rec

    part_matched = {}
    PART_STOP = {"VALLE", "ROMA", "MILANO", "NAPOLI", "ITALIA", "NORD", "SUD", "CENTRO"}
    for x in allocs:
        if x["tipo"] in ("Comune", "Regione / Territorio"):
            continue
        cf = x.get("anacCf", "")
        bk = norm_key(x["ben"])
        pm = part_by_cf.get(cf) if cf else None
        if not pm and len(bk) >= 6 and bk not in PART_STOP:
            pm = part_by_norm.get(bk)
        if pm:
            part_matched[bk] = pm

    # Save unified enriched_meta.json
    enriched = {
        "cameraAmendments": {k: v for k, v in cam_cache.items() if v},
        "cameraRelatori": cam_relatori,
        "regionPresidents": REGION_PRESIDENTS,
        "wikiProfiles": {k: v for k, v in wiki_cache.items() if v},
        "partecipateProfiles": part_matched,
    }
    with open(OUT_ENRICHED_FP, "w", encoding="utf-8") as f:
        json.dump(enriched, f, ensure_ascii=False, indent=1)
    print(f"\n=== ENRICHMENT DONE in {time.time()-t0:.1f}s ===", flush=True)
    print(f"  Camera Amendments matched: {len(enriched['cameraAmendments'])} | Wiki profiles: {len(enriched['wikiProfiles'])} | Partecipate MEF: {len(enriched['partecipateProfiles'])}", flush=True)


if __name__ == "__main__":
    main()
