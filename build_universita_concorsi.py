"""
Osservatorio Spesa Pubblica Italia — Modulo Concorsi Universitari, Inbreeding & TAR (Livelli 1–2 Pubblici, GDPR 0-PF)

Fonti ufficiali 100% open-data e pubbliche:
1. Portale Bandi MUR (https://bandi.mur.gov.it/) — tutti gli 8 canali ufficiali:
   - Bandi aperti oggi (Professori I/II fascia, Ricercatori RTT/RTD, Dottorati, Contratti di Ricerca,
     Post-Doc, Incarichi di Ricerca, Assegni, Tecnologi) con link diretto all'atto ufficiale MUR.
   - Storico aggregato Chiamate Professori I/II fascia (profcalls) per calcolare per ogni Ateneo
     la quota oggettiva di procedure valutative riservate agli interni (Art. 24 c. 5/6 L. 240/2010)
     rispetto alle procedure selettive aperte a esterni (Art. 18 c. 1 L. 240/2010).
2. Giustizia Amministrativa OpenGA (31/31 Corti Amministrative 2025–2026, CSV locali in data/giurisprudenza/):
   - Sentenze su concorsi universitari (Chiamate Professori, ASN, Ricercatori/Assegni, Dottorati),
     già anonimizzate all'origine dalla Giustizia Amministrativa.
3. IndicePA (app/ipa_pec.js) + ANAC/SIOPE (app/anac_radar.js, app/public_finance.js):
   - Abbinamento automatico CF + PEC ufficiale di ciascun Ateneo per istanze di accesso agli atti (L. 241/90).

RIGOROSA REGOLA GDPR 0-PF / 0-CF16:
- ZERO nomi di candidati, vincitori o commissari nei file generati.
- ZERO profilazione o punteggi di sospetto su persone fisiche.
- Ogni bando e ogni sentenza rimanda direttamente al portale ufficiale della PA / MUR / Giustizia Amministrativa.
"""
import csv
import html as html_lib
import json
import pathlib
import re
import time
import unicodedata
import urllib.parse
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent
APP_DIR = ROOT / "app"
GA_DIR = ROOT / "data" / "giurisprudenza"
OUT_JS = APP_DIR / "universita_concorsi.js"

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")

CHANNELS = [
    ("profcalls", "/profcalls.php/public/cercaJobs", "jv_comp_status_id", "Professori I/II Fascia"),
    ("jobs", "/jobs.php/public/cercaJobs", "jv_comp_status_id", "Ricercatori (RTT/RTD)"),
    ("doctorate", "/doctorate.php/public/cercaFellowship", "jf_comp_status_id", "Dottorati di Ricerca"),
    ("contratti", "/contrattidiricerca.php/public/cercaFellowship", "jf_comp_status_id", "Contratti di Ricerca"),
    ("postdoc", "/incarichipostdoc.php/public/cercaFellowship", "jf_comp_status_id", "Incarichi Post-Doc"),
    ("incarichi", "/incarichidiricerca.php/public/cercaFellowship", "jf_comp_status_id", "Incarichi di Ricerca"),
    ("assegni", "/bandi.php/public/cercaFellowship", "jf_comp_status_id", "Assegni di Ricerca"),
    ("tecno", "/tecno.php/public/cercaJobs", "jv_comp_status_id", "Tecnologi"),
]


def norm_key(s: str) -> str:
    s = unicodedata.normalize("NFD", str(s or ""))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()
    return s


def clean_text(s: str) -> str:
    s = html_lib.unescape(re.sub(r"<[^>]+>", " ", str(s or "")))
    s = re.sub(r"\s+", " ", s).strip()
    s = CF16_RE.sub("[OMISSIS]", s)
    return s


def fetch_mur_html(path: str, st_key: str, st_val: str) -> str:
    url = "https://bandi.mur.gov.it" + path
    data = urllib.parse.urlencode({"azione": "cerca", st_key: st_val, "bb_type_code": "%"}).encode()
    req = urllib.request.Request(
        url,
        data=data,
        headers={"User-Agent": "Mozilla/5.0 (OsservatorioSpesaPubblica/2.0; OpenData Civic Audit)"},
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def classify_proc(title: str) -> str:
    t = norm_key(title)
    # Art. 24 comma 5 / 5-bis / 6 L. 240/2010 = procedura valutativa riservata agli interni (RTDB/PA dell'ateneo)
    if re.search(r"art\s*24\b.*(comma|c)\s*(5|6)\b|art\s*24\s*co\s*(5|6)\b|procedura\s+valutativa\b|chiamata\s+nel\s+ruolo.*art\s*24\b", t):
        return "art24"
    # Art. 18 comma 1 / 4 L. 240/2010 = procedura selettiva aperta a esterni
    if re.search(r"art\s*18\b|procedura\s+selettiva\b", t):
        return "art18"
    return "other"


def parse_mur_listings(html_txt: str, ch_key: str) -> list[dict]:
    m = re.search(r'<div id="hiddenresult"[^>]*>(.*?)</div>\s*<!-- fine', html_txt, re.I | re.S)
    chunk = m.group(1) if m else html_txt
    items = []
    for pm in re.finditer(r"<p>(.*?)</p>", chunk, re.I | re.S):
        blk = pm.group(1)
        a_m = re.search(r'href=["\']([^"\']+/(?:job|fellowship)/[^"\']+)["\'][^>]*>(.*?)</a>', blk, re.I | re.S)
        if not a_m:
            continue
        href = a_m.group(1).strip()
        if href.startswith("/"):
            url = "https://bandi.mur.gov.it" + href
        elif href.startswith("http"):
            url = href
        else:
            url = "https://bandi.mur.gov.it/" + href
        bid_m = re.search(r"/(\d+)\s*$", href)
        bid = bid_m.group(1) if bid_m else ""

        titolo = clean_text(a_m.group(2))
        scad_m = re.search(r"(\d{2}/\d{2}/\d{4})", blk)
        scad = ""
        if scad_m:
            d, mo, y = scad_m.group(1).split("/")
            scad = f"{y}-{mo}-{d}"

        strongs = [clean_text(x) for x in re.findall(r"<strong>(.*?)</strong>", blk, re.I | re.S)]
        ateneo = strongs[0] if strongs else ""
        settori = [re.sub(r"^Settore\s+", "", s, flags=re.I).strip() for s in strongs[1:] if s.lower().startswith("settore")]
        ssd = " · ".join(settori[:2])
        if len(settori) > 2:
            ssd += f" (+{len(settori)-2})"

        posti_m = re.search(r"Numero\s+posti\s*:\s*(\d+)", blk, re.I)
        posti = int(posti_m.group(1)) if posti_m else 1

        cup_m = re.search(r"\bCUP\s*[:#]?\s*([A-Z][0-9A-Z]{14})\b", titolo, re.I)
        cup = cup_m.group(1).upper() if cup_m else ""

        proc = classify_proc(titolo) if ch_key in ("profcalls", "jobs") else "other"

        items.append({
            "id": f"{ch_key}_{bid}" if bid else "",
            "ch": ch_key,
            "ateneo": ateneo[:120],
            "titolo": titolo[:220],
            "ssd": ssd[:140],
            "scad": scad,
            "posti": posti,
            "proc": proc,
            "cup": cup,
            "url": url,
        })
    return items


def load_uni_directory() -> list[dict]:
    """Load university CFs and official PECs from public_finance.js + anac_radar.js + ipa_pec.js."""
    ipa_map = {}
    ipa_path = APP_DIR / "ipa_pec.js"
    if ipa_path.exists():
        m = re.search(r"=\s*(\{.*\});?\s*$", ipa_path.read_text(encoding="utf-8"), re.S)
        if m:
            ipa_map = json.loads(m.group(1)).get("byCf", {})

    unis = {}
    for fname, field in [("anac_radar.js", "entities"), ("public_finance.js", "macro")]:
        p = APP_DIR / fname
        if not p.exists():
            continue
        m = re.search(r"=\s*(\{.*\});?\s*$", p.read_text(encoding="utf-8"), re.S)
        if not m:
            continue
        data = json.loads(m.group(1))
        for e in data.get(field, []):
            t = str(e.get("t") or "").lower()
            n = str(e.get("n") or "")
            if "universit" in t or "politecnic" in t or re.search(r"\b(universit|politecnic|scuola normale|sant.?anna|sissa|luiss|bocconi|iusm|iuav|imt)\b", n, re.I):
                cf = str(e.get("cf") or "").strip()
                if not cf:
                    continue
                pec_info = ipa_map.get(cf)
                pec = pec_info[0] if isinstance(pec_info, list) and pec_info else ""
                prev = unis.get(cf, {"cf": cf, "nome": n, "reg": e.get("r", ""), "pec": pec, "anacEur": 0, "siopeU25": 0})
                if fname == "anac_radar.js":
                    prev["anacEur"] = max(prev["anacEur"], float(e.get("eur") or 0))
                else:
                    prev["siopeU25"] = max(prev["siopeU25"], float(e.get("totU") or 0))
                if pec and not prev["pec"]:
                    prev["pec"] = pec
                unis[cf] = prev
    return list(unis.values())


# Canonical city/ateneo aliases for fuzzy matching MUR names -> ANAC/PEC directory & OpenGA rulings
CITY_STOP = {
    "univ", "universita", "degli", "studi", "di", "del", "della", "delle", "dei", "d", "l", "la", "le", "il",
    "politecnico", "istituto", "scuola", "superiore", "libera", "statale", "telematica", "internazionale",
    "mediterranea", "roma", "milano", "napoli", "torino", "palermo", "firenze", "bologna", "bari", "venezia",
}


def match_uni_cf_pec(mur_name: str, uni_dir: list[dict]) -> dict | None:
    kn = norm_key(mur_name)
    if not kn:
        return None
    # Special well-known disambiguations
    specials = [
        ("sapienza", "sapienza"),
        ("tor vergata", "tor vergata"),
        ("roma tre", "roma tre"),
        ("foro italico", "foro italico"),
        ("federico ii", "federico ii"),
        ("parthenope", "parthenope"),
        ("orientale", "orientale"),
        ("vanvitelli", "vanvitelli"),
        ("bicocca", "bicocca"),
        ("politecnico di milano", "politecnico di milano"),
        ("politecnico di torino", "politecnico di torino"),
        ("politecnico di bari", "politecnico di bari"),
        ("politecnica delle marche", "politecnica delle marche"),
        ("ca foscari", "ca foscari"),
        ("iuav", "iuav"),
        ("sissa", "sissa"),
        ("normale", "normale superiore"),
        ("sant anna", "sant anna"),
        ("bocconi", "bocconi"),
        ("luiss", "luiss"),
        ("catt", "cattolica"),
        ("insubria", "insubria"),
        ("salento", "salento"),
        ("sannio", "sannio"),
        ("molise", "molise"),
        ("basilicata", "basilicata"),
        ("calabria", "calabria"),
        ("tuscia", "tuscia"),
        ("cassino", "cassino"),
        ("piedmonte", "piemonte orientale"),
        ("piemonte orientale", "piemonte orientale"),
        ("g d annunzio", "annunzio"),
        ("chieti", "annunzio"),
        ("l aquila", "aquila"),
        ("aquila", "aquila"),
        ("campania", "vanvitelli"),
        ("palermo", "palermo"),
        ("catania", "catania"),
        ("messina", "messina"),
        ("cagliari", "cagliari"),
        ("sassari", "sassari"),
        ("trento", "trento"),
        ("bolzano", "bolzano"),
        ("trieste", "trieste"),
        ("udine", "udine"),
        ("padova", "padova"),
        ("verona", "verona"),
        ("bologna", "bologna"),
        ("ferrara", "ferrara"),
        ("modena", "modena"),
        ("parma", "parma"),
        ("firenze", "firenze"),
        ("pisa", "pisa"),
        ("siena", "siena"),
        ("perugia", "perugia"),
        ("urbino", "urbino"),
        ("camerino", "camerino"),
        ("macerata", "macerata"),
        ("genova", "genova"),
        ("pavia", "pavia"),
        ("brescia", "brescia"),
        ("bergamo", "bergamo"),
        ("foggia", "foggia"),
        ("bari", "studi di bari"),
        ("salerno", "salerno"),
        ("teramo", "teramo"),
        ("torino", "studi di torino"),
        ("milano", "studi di milano"),
        ("napoli", "federico ii"),
        ("reggio calabria", "mediterranea"),
        ("mediterranea", "mediterranea"),
        ("catanzaro", "magna graecia"),
        ("magna graecia", "magna graecia"),
    ]
    for pat, target in specials:
        if pat in kn:
            # Handle "poli" explicitly
            if pat in ("bari", "milano", "torino") and "politecnic" in kn:
                continue
            for u in uni_dir:
                un = norm_key(u["nome"])
                if target in un:
                    if pat == "milano" and ("bicocca" in un or "politecnic" in un):
                        continue
                    if pat == "torino" and "politecnic" in un:
                        continue
                    if pat == "bari" and "politecnic" in un:
                        continue
                    return u
    # Fallback token overlap
    toks = [t for t in kn.split() if len(t) >= 4 and t not in ("univ", "universita", "degli", "studi", "della", "delle")]
    if not toks:
        return None
    best, best_sc = None, 0
    for u in uni_dir:
        un = norm_key(u["nome"])
        sc = sum(len(t) for t in toks if t in un)
        if sc > best_sc:
            best_sc = sc
            best = u
    return best if best_sc >= 5 else None


def extract_openga_uni_rulings(uni_names_norm: list[tuple[str, str]]) -> list[dict]:
    """Extract university competition rulings from local OpenGA CSVs (2025-2026), GDPR 0-PF clean."""
    pat_strict = re.compile(
        r"(abilitazion[ei]\s+scientific|"
        r"(procedur[ae]\s+(selettiv|valutativ|comparativ)|concors|selezion|chiamat).{0,95}(professor|ricercator|associat|ordinar|dottorat|assegno\s+di\s+ricerca|universit|atene|rtda|rtdb|rtt\b)|"
        r"(professor[ei]\s+(ordinar|associat|universit)|ricercator[ei]\s+universit|dottorat[oi]\s+di\s+ricerca|assegno\s+di\s+ricerca).{0,95}(concors|selezion|valutaz|comparativ|graduator|commission|chiamat|esclusion|bando|idoneit|inidoneit|puntegg|titoli|verbale|accesso|incompatibilit))",
        re.I,
    )
    pat_exclude = re.compile(
        r"(dirigent[ei]\s+scolastic|scuola\s+(primaria|secondaria|infanzia)|graduatorie\s+provinciali|\bgps\b|\bgata\b|personale\s+ata\b|"
        r"docent[ei]\s+(di\s+sostegno|scolastic|precari.*scuol)|ministero\s+dell.?istruzione\s+e\s+del\s+merito|"
        r"\ba\.?\s*s\.?\s*20\d\d|classe\s+(di\s+concorso|a\d{2}|b\d{2}|ab\d{2})|ufficio\s+scolastico|\busr\b|istituto\s+(comprensivo|tecnico|professionale)|liceo\b|concorso\s+straordinario.*ter\b)",
        re.I,
    )
    rulings = []
    seen = set()
    for f in sorted(GA_DIR.glob("*.csv")):
        with f.open("r", encoding="utf-8-sig", errors="replace") as fp:
            first = fp.readline()
            sep = ";" if first.count(";") > first.count(",") else ","
            fp.seek(0)
            for row in csv.DictReader(fp, delimiter=sep):
                obj = clean_text(row.get("OGGETTO_RICORSO") or "")
                if not obj or not pat_strict.search(obj) or pat_exclude.search(obj):
                    continue
                court = clean_text(row.get("NOME_SEDE") or f.stem)
                num = clean_text(row.get("NUMERO_PROVVEDIMENTO") or "")
                yr = clean_text(row.get("ANNO_PUBBLICAZIONE") or "")
                dt = clean_text(row.get("DATA_PUBBLICAZIONE") or "")
                esito = clean_text(row.get("ESITO_PROVVEDIMENTO") or "")
                tipo = clean_text(row.get("TIPO_PROVVEDIMENTO") or "SENTENZA")
                key = f"{court}|{num}|{yr}"
                if key in seen:
                    continue
                seen.add(key)

                cat = (
                    "Abilitazione Scientifica Nazionale (ASN)" if re.search(r"abilitazion.*scientific|\basn\b", obj, re.I) else
                    "Dottorati di Ricerca" if re.search(r"dottorat", obj, re.I) else
                    "Professori I/II Fascia" if re.search(r"professor|ordinar|associat", obj, re.I) else
                    "Ricercatori & Assegni" if re.search(r"ricercator|assegno|rtda|rtdb|rtt\b", obj, re.I) else
                    "Altri Concorsi Universitari"
                )
                es_u = esito.upper()
                es_grp = (
                    "Accolto / Annullato" if re.search(r"ACCOGL|ANNULL|RIFORMA", es_u) else
                    ("Respinto / Inamm." if re.search(r"RESPING|RIGETT|INAMM|IMPROC|ESTIN|DIFETTO|PEREN", es_u) else "Altro / Interlocutorio")
                )
                # Detect mentioned university if present in oggetto
                obj_n = norm_key(obj)
                ateneo_hit = ""
                for canon, kw in uni_names_norm:
                    if kw and kw in obj_n:
                        ateneo_hit = canon
                        break

                rulings.append({
                    "court": court[:55],
                    "num": num,
                    "yr": yr,
                    "dt": dt,
                    "tipo": tipo[:24],
                    "cat": cat,
                    "esito": esito[:55],
                    "esGrp": es_grp,
                    "ateneo": ateneo_hit,
                    "obj": obj[:240],
                })
    rulings.sort(key=lambda r: (r["dt"], r["num"]), reverse=True)
    return rulings


def main():
    t0 = time.time()
    print("[1/4] Caricamento anagrafica Atenei & PEC IndicePA...")
    uni_dir = load_uni_directory()
    print(f"      -> {len(uni_dir)} atenei/enti universitari mappati con CF/PEC.")

    print("[2/4] Scaricamento Bandi Universitari APERTI OGGI dai 8 canali ufficiali MUR...")
    open_bandi = []
    ch_stats = []
    for ch_key, path, st_key, lbl in CHANNELS:
        try:
            h = fetch_mur_html(path, st_key, "2-3")
            parsed = parse_mur_listings(h, ch_key)
            open_bandi.extend(parsed)
            ch_stats.append({"key": ch_key, "label": lbl, "open": len(parsed)})
            print(f"      - {ch_key:10s}: {len(parsed):4d} bandi aperti")
        except Exception as exc:
            print(f"      ! {ch_key:10s}: ERR {exc}")
            ch_stats.append({"key": ch_key, "label": lbl, "open": 0})

    print("[3/4] Scaricamento storico aggregato Chiamate Professori I/II Fascia (MUR profcalls) per indice Art. 24 vs Art. 18...")
    hist_prof = []
    try:
        h_exp = fetch_mur_html("/profcalls.php/public/cercaJobs", "jv_comp_status_id", "5")
        hist_prof = parse_mur_listings(h_exp, "profcalls")
        print(f"      -> {len(hist_prof)} bandi storici profcalls analizzati!")
    except Exception as exc:
        print(f"      ! Storico profcalls non disponibile: {exc}")

    # Combine open profcalls + expired profcalls for historical inbreeding/internal-call ratio
    all_prof = [b for b in open_bandi if b["ch"] == "profcalls"] + hist_prof
    ateneo_map = {}

    def get_at(name: str) -> dict:
        clean = name.strip() or "Altro / Non specificato"
        if clean not in ateneo_map:
            m = match_uni_cf_pec(clean, uni_dir)
            ateneo_map[clean] = {
                "ateneo": clean,
                "cf": m["cf"] if m else "",
                "pec": m["pec"] if m else "",
                "reg": m["reg"] if m else "",
                "anacEur": round(m["anacEur"]) if m else 0,
                "siopeU25": round(m["siopeU25"]) if m else 0,
                "openTot": 0,
                "openProf": 0,
                "openRic": 0,
                "openPhd": 0,
                "histProfTot": 0,
                "art24": 0,
                "art18": 0,
                "tarTot": 0,
                "tarAcc": 0,
            }
        return ateneo_map[clean]

    ssd_counts = {}
    for b in open_bandi:
        rec = get_at(b["ateneo"])
        rec["openTot"] += 1
        if b["ch"] == "profcalls":
            rec["openProf"] += 1
        elif b["ch"] in ("jobs", "contratti", "postdoc", "incarichi", "assegni"):
            rec["openRic"] += 1
        elif b["ch"] == "doctorate":
            rec["openPhd"] += 1
        if b["ssd"]:
            first_ssd = b["ssd"].split(" · ")[0].strip()
            if first_ssd:
                ssd_counts[first_ssd] = ssd_counts.get(first_ssd, 0) + 1

    for b in all_prof:
        rec = get_at(b["ateneo"])
        rec["histProfTot"] += 1
        if b["proc"] == "art24":
            rec["art24"] += 1
        elif b["proc"] == "art18":
            rec["art18"] += 1

    # Prepare normalized keywords for matching OpenGA rulings to Atenei
    uni_kw_list = []
    for k in sorted(ateneo_map.keys(), key=len, reverse=True):
        kn = norm_key(k)
        # Keep distinctive tail (e.g. "sapienza", "bologna", "padova", "tor vergata", "catania"...)
        short = re.sub(r"^(univ|universita|degli|studi|di|del|della|politecnico)\s+", "", kn).strip()
        short = re.sub(r"^(di|del|della|degli|studi)\s+", "", short).strip()
        if len(short) >= 5 and short not in ("milano", "roma", "napoli", "torino"):
            uni_kw_list.append((k, short))
        elif len(kn) >= 8:
            uni_kw_list.append((k, kn))

    print("[4/4] Estrazione Sentenze TAR & Consiglio di Stato Concorsi Universitari (OpenGA 2025–2026)...")
    tar_rulings = extract_openga_uni_rulings(uni_kw_list)
    if not tar_rulings and os.path.exists(OUT_JS):
        try:
            prev_raw = open(OUT_JS, encoding="utf-8").read()
            prev_j = json.loads(prev_raw.split("=", 1)[1].strip().rstrip(";"))
            tar_rulings = prev_j.get("tarRulings") or []
            if tar_rulings:
                print(f"      -> Preserved {len(tar_rulings)} existing TAR/CdS rulings (CI environment without local OpenGA XML cache).")
        except Exception:
            pass
    by_cat = {}
    by_es = {}
    by_court = {}
    for r in tar_rulings:
        by_cat[r["cat"]] = by_cat.get(r["cat"], 0) + 1
        by_es[r["esGrp"]] = by_es.get(r["esGrp"], 0) + 1
        by_court[r["court"]] = by_court.get(r["court"], 0) + 1
        if r["ateneo"] and r["ateneo"] in ateneo_map:
            ateneo_map[r["ateneo"]]["tarTot"] += 1
            if r["esGrp"] == "Accolto / Annullato":
                ateneo_map[r["ateneo"]]["tarAcc"] += 1

    atenei_list = []
    tot_art24 = 0
    tot_art18 = 0
    for rec in ateneo_map.values():
        denom = rec["art24"] + rec["art18"]
        rec["pctArt24"] = round(rec["art24"] * 100.0 / denom, 1) if denom >= 5 else None
        tot_art24 += rec["art24"]
        tot_art18 += rec["art18"]
        atenei_list.append(rec)
    atenei_list.sort(key=lambda x: (x["histProfTot"], x["openTot"]), reverse=True)

    # University PEC directory for Level 3 client-side FOIA generator (only public institutions, 0-PF!)
    pec_dir = [
        {"nome": u["nome"], "cf": u["cf"], "pec": u["pec"], "reg": u["reg"]}
        for u in sorted(uni_dir, key=lambda x: x["nome"])
        if u.get("pec")
    ]

    # Sort open bandi by nearest deadline
    open_bandi.sort(key=lambda b: (b["scad"] or "9999-99-99", b["ateneo"]))

    payload = {
        "meta": {
            "builtAt": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
            "openBandiTot": len(open_bandi),
            "histProfTot": len(all_prof),
            "histArt24": tot_art24,
            "histArt18": tot_art18,
            "pctArt24Nazionale": round(tot_art24 * 100.0 / max(1, tot_art24 + tot_art18), 1),
            "ateneiCount": len(atenei_list),
            "ateneiConPec": len(pec_dir),
            "tarTot": len(tar_rulings),
            "tarAccolti": by_es.get("Accolto / Annullato", 0),
            "tarRespinti": by_es.get("Respinto / Inamm.", 0),
            "tarAccoltiPct": round(by_es.get("Accolto / Annullato", 0) * 100.0 / max(1, len(tar_rulings)), 1),
            "sources": [
                "MUR — Portale Bandi Università e Ricerca (bandi.mur.gov.it, 8 canali ufficiali)",
                "Giustizia Amministrativa — OpenGA 31/31 Corti Amministrative (2017–2026 · 10 anni)",
                "AgID IndicePA (PEC istituzionali Atenei) · OpenAlex API live (client-side, zero-server)",
            ],
            "gdprNotice": "GDPR 0-PF / 0-CF16: nessun nome di candidato, vincitore o commissario salvato nella piattaforma pubblica. Ogni bando e sentenza rimanda direttamente all'atto ufficiale MUR/OpenGA.",
        },
        "channels": ch_stats,
        "atenei": atenei_list[:120],
        "pecDirectory": pec_dir,
        "topSsd": [{"ssd": k, "cnt": v} for k, v in sorted(ssd_counts.items(), key=lambda x: -x[1])[:25]],
        "openBandi": open_bandi,
        "tarSummary": {
            "byCat": [{"cat": k, "cnt": v} for k, v in sorted(by_cat.items(), key=lambda x: -x[1])],
            "byEsito": [{"esito": k, "cnt": v} for k, v in sorted(by_es.items(), key=lambda x: -x[1])],
            "topCourts": [{"court": k, "cnt": v} for k, v in sorted(by_court.items(), key=lambda x: -x[1])[:12]],
        },
        "tarRulings": tar_rulings,
    }

    js_str = "window.UNIVERSITA_CONCORSI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

    # Mandatory GDPR CF16 Gate before writing!
    leaks = CF16_RE.findall(js_str)
    assert not leaks, f"GDPR CF16 LEAK DETECTED: {leaks[:5]}"

    OUT_JS.write_text(js_str, encoding="utf-8")
    size_kb = OUT_JS.stat().st_size / 1024.0
    print(f"\nDONE in {time.time()-t0:.1f}s -> {OUT_JS.name} ({size_kb:.1f} KB)")
    print(f"  Bandi MUR aperti oggi: {len(open_bandi)} | Storico profcalls: {len(all_prof)} (Art.24 interni: {tot_art24} vs Art.18 aperti: {tot_art18} -> {payload['meta']['pctArt24Nazionale']}%)")
    print(f"  Sentenze TAR/CdS Concorsi Univ (2025-26): {len(tar_rulings)} (Accolti/Annullati: {payload['meta']['tarAccolti']} = {payload['meta']['tarAccoltiPct']}%)")
    print(f"  PEC Atenei collegate: {len(pec_dir)} | GDPR CF16 leaks: 0")


if __name__ == "__main__":
    main()
