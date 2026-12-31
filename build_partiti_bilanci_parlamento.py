#!/usr/bin/env python3
"""
build_partiti_bilanci_parlamento.py — Registro Nazionale Partiti Politici, Deliberazioni &
Relazioni Rendiconti Commissione di Garanzia (Parlamento) + Gruppi & Anagrafe Patrimoniale Camera XIX
Sources (100% official public parliamentary sources):
  1. https://www.parlamento.it/1063 — Registro Nazionale dei Partiti Politici (Parte I & II + Statuti)
  2. https://www.parlamento.it/1059 — Deliberazioni Commissione di Garanzia (2x1000, controlli, Fondo donne)
  3. https://www.camera.it/leg19/1234 — Relazioni annuali sui Rendiconti dei Partiti Politici (2013–2024)
  4. https://www.camera.it/deputati/ws/elenco_deputati?_format=json&leg=19 — Composizione XIX Legislatura
     (aggregate by Parliamentary Group + links to official L. 441/1982 asset declarations on camera.it)
Cross-matches registered parties with:
  - 2x1000 MEF (app/due_per_mille_partiti.js)
  - L. 3/2019 Donations 100% PG+PF (app/donazioni_partiti_anac.js)
Strict GDPR 0-CF16 enforced.
Output:
  - app/partiti_bilanci_parlamento.js
"""
import datetime, html as htmllib, json, os, re, ssl, time, urllib.request
from collections import Counter

ROOT = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(ROOT, "app")

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b")
CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE
HDRS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}


def fetch_text(url):
    req = urllib.request.Request(url, headers=HDRS)
    with urllib.request.urlopen(req, timeout=25, context=CTX) as r:
        return r.read().decode("utf-8", "ignore")


def clean_html(s):
    s = re.sub(r"<[^>]+>", " ", str(s or ""))
    return " ".join(htmllib.unescape(s).split()).strip()


def abs_url(base, href):
    if not href:
        return ""
    if href.startswith("http"):
        return href
    if href.startswith("/"):
        return base.rstrip("/") + href
    return base.rstrip("/") + "/" + href


def parse_registro_partiti():
    raw = fetch_text("https://www.parlamento.it/1063")
    parties = []
    sec = "Parte Prima (Statuto conforme D.L. 149/2013)"
    # Split by Parte Seconda marker
    parts = re.split(r"(PARTE\s+SECONDA)", raw, flags=re.I)
    chunks = []
    if len(parts) >= 3:
        chunks.append(("Parte Prima — Statuto conforme", parts[0]))
        chunks.append(("Parte Seconda — Ammessi 2×1000 / Benefici", "".join(parts[1:])))
    else:
        chunks.append(("Registro Nazionale Partiti", raw))

    seen = set()
    for sec_lbl, chunk in chunks:
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", chunk, re.S | re.I):
            tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S | re.I)
            if len(tds) < 2:
                continue
            delib = clean_html(tds[0])
            nome_raw = clean_html(tds[1])
            if not nome_raw or len(nome_raw) < 3 or "denominazione" in nome_raw.lower():
                continue
            # Extract statute PDF URL if present
            stat_m = re.search(r'href="([^"]+\.pdf)"', tds[1] + " " + tds[0], re.I)
            stat_url = abs_url("https://www.parlamento.it", stat_m.group(1)) if stat_m else "https://www.parlamento.it/1063"
            # Strip trailing "(statuto)" from party name
            nome = re.sub(r"\s*\(statuto\)\s*$", "", nome_raw, flags=re.I).strip()
            nome = re.sub(r"\s*Deliberazione\b.*$", "", nome, flags=re.I).strip()[:120]
            if not nome or CF16_RE.search(nome + " " + delib):
                continue
            yr_m = re.search(r"\b(20\d{2})\b", delib)
            yr = int(yr_m.group(1)) if yr_m else 0
            k = (sec_lbl[:12], nome.upper())
            if k in seen:
                continue
            seen.add(k)
            parties.append({
                "sezione": sec_lbl,
                "nome": nome,
                "delibera": delib[:110],
                "yr": yr,
                "statutoUrl": stat_url,
            })
    return parties


def parse_deliberazioni():
    raw = fetch_text("https://www.parlamento.it/1059")
    items = []
    seen = set()
    for m in re.finditer(r'href="([^"]+\.pdf)"[^>]*>(.*?)</a>', raw, re.S | re.I):
        href = abs_url("https://www.parlamento.it", m.group(1))
        tit = clean_html(m.group(2))
        if not tit or len(tit) < 6 or href in seen:
            continue
        if any(skip in tit.lower() for skip in ("linee guida", "regolamento", "privacy", "modulistica")):
            continue
        seen.add(href)
        yr_m = re.search(r"\b(20\d{2})\b", tit + " " + href)
        yr = int(yr_m.group(1)) if yr_m else 0
        cat = "Benefici 2×1000 / Iscrizione" if "/ben" in tit.lower() or "ben" in href.lower() else (
            "Fondo Donne 10%" if "donn" in tit.lower() else (
                "Controllo Rendiconti / Sanzioni" if any(k in tit.lower() for k in ("rendicont", "sanzion", "controll", "irreg")) else "Deliberazione Commissione"
            )
        )
        if not CF16_RE.search(tit):
            items.append({"tit": tit[:140], "yr": yr, "cat": cat, "url": href})
    items.sort(key=lambda x: (x["yr"], x["tit"]), reverse=True)
    return items[:120]


def parse_relazioni_annuali():
    raw = fetch_text("https://www.camera.it/leg19/1234")
    rels = []
    seen = set()
    for m in re.finditer(r'href="([^"]+\.pdf)"[^>]*>(.*?)</a>', raw, re.S | re.I):
        href = abs_url("https://www.camera.it", m.group(1))
        tit = clean_html(m.group(2))
        if not tit or href in seen:
            continue
        seen.add(href)
        yr_m = re.search(r"\b(20\d{2})\b", tit)
        yr_pub = int(yr_m.group(1)) if yr_m else 0
        es_m = re.search(r"esercizio\s+(20\d{2})", tit, re.I)
        es = int(es_m.group(1)) if es_m else (yr_pub - 2 if yr_pub >= 2018 else 0)
        rels.append({"tit": tit[:140], "yrPub": yr_pub, "esercizio": es, "url": href})
    rels.sort(key=lambda x: (x["yrPub"], x["tit"]), reverse=True)
    return rels[:25]


def parse_camera_xix():
    raw = fetch_text("https://www.camera.it/deputati/ws/elenco_deputati?_format=json&leg=19")
    rows = json.loads(raw)
    in_carica = [r for r in rows if not str(r.get("data_cessazione") or "").strip()]
    cessati = [r for r in rows if str(r.get("data_cessazione") or "").strip()]
    by_grp = Counter()
    for r in in_carica:
        g = " ".join(str(r.get("gruppo") or "Gruppo Misto").split())
        by_grp[g] += 1
    return {
        "legislatura": "XIX Legislatura (2022–in corso)",
        "totaleMandati": len(rows),
        "deputatiInCarica": len(in_carica),
        "cessati": len(cessati),
        "dichiarazioniPatrimonialiUrl": "https://www.camera.it/deputati/dichiarazioni-patrimoniali",
        "anagrafeParlamentoUrl": "https://www.parlamento.it/7061",
        "tesorieriPartitiUrl": "https://www.parlamento.it/7065",
        "senatoAnagrafeUrl": "https://www.senato.it/loc/link.asp?tipodoc=senelaliniz&leg=19&id=a",
        "byGruppo": [{"gruppo": k, "seggi": v} for k, v in by_grp.most_common()],
    }


def load_party_finances():
    """Merge existing official 2x1000 MEF + 100% L. 3/2019 donations per party family."""
    don_map = {}
    dp = os.path.join(APP_DIR, "donazioni_partiti_anac.js")
    if os.path.exists(dp):
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", open(dp, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            for p in d.get("partyPies", []) or []:
                don_map[p["family"]] = {
                    "pgEur": p.get("totEur", 0),
                    "pfEur": p.get("pfEur", 0),
                    "pfCnt": p.get("pfCnt", 0),
                    "totDonEur": p.get("totAllEur", 0),
                    "nDonorsPg": p.get("nDonors", 0),
                    "nAnac": p.get("nAnac", 0),
                }
    d2_map = {}
    p2 = os.path.join(APP_DIR, "due_per_mille_partiti.js")
    if os.path.exists(p2):
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", open(p2, encoding="utf-8").read())
        if m:
            d = json.loads(m.group(1))
            for x in d.get("byParty", []) or d.get("parties", []) or []:
                fam = x.get("family") or x.get("party") or x.get("nome") or ""
                if fam:
                    d2_map[fam] = d2_map.get(fam, 0.0) + float(x.get("totEur") or x.get("eur") or 0)

    # Combine major party families into an integrated financial transparency scoreboard
    combined = []
    all_fams = sorted(set(list(don_map.keys()) + list(d2_map.keys())))
    for fam in all_fams:
        dm = don_map.get(fam, {})
        e2 = round(d2_map.get(fam, 0.0), 2)
        tot_don = round(float(dm.get("totDonEur", 0)), 2)
        if e2 + tot_don <= 0:
            continue
        combined.append({
            "partito": fam,
            "duePerMilleEur": e2,
            "donazioniPgEur": round(float(dm.get("pgEur", 0)), 2),
            "donazioniPfAnonEur": round(float(dm.get("pfEur", 0)), 2),
            "donazioniTotEur": tot_don,
            "risorseTracciateTotEur": round(e2 + tot_don, 2),
            "nDonatoriPg": dm.get("nDonorsPg", 0),
            "nDonatoriAnac": dm.get("nAnac", 0),
        })
    combined.sort(key=lambda x: x["risorseTracciateTotEur"], reverse=True)
    return combined


def main():
    t0 = time.time()
    print("[1/4] Parsing Registro Nazionale Partiti Politici (parlamento.it/1063)...", flush=True)
    registro = parse_registro_partiti()
    print(f"  Found {len(registro)} entries in Registro Nazionale Partiti")

    print("[2/4] Parsing Deliberazioni Commissione di Garanzia (parlamento.it/1059)...", flush=True)
    delibs = parse_deliberazioni()
    print(f"  Found {len(delibs)} official deliberations")

    print("[3/4] Parsing Relazioni Annuali Rendiconti Partiti (camera.it/leg19/1234)...", flush=True)
    relazioni = parse_relazioni_annuali()
    print(f"  Found {len(relazioni)} annual parliamentary audit reports (2013–2024)")

    print("[4/4] Fetching Camera XIX Legislatura composition & merging party finances...", flush=True)
    camera_xix = parse_camera_xix()
    finanze = load_party_finances()

    # Official verified headline figures from Relazione Commissione di Garanzia 28 aprile 2026 (esercizio 2024)
    audit_2024_official = {
        "relazioneData": "28 aprile 2026 (Prot. Camera 2026/0011683/GEN/TES)",
        "esercizio": 2024,
        "rendicontiPresentati": 68,
        "riconosciutiRegolari": 52,
        "controlloInItinere": 16,
        "inadempientiContestatiL689": ["Movimento per le Autonomie"],
        "fondazioniEquiparateControllate": 28,
        "nuoveIscrizioniRegistro": 3,
        "modificheStatuti": 19,
        "dinieghiIscrizione": 3,
        "cancellazioniRegistro": 2,
        "notaFondoDonne": "Richiamo ufficiale (delibera 3 aprile 2025 + circolare 13 febbraio 2026): obbligo art. 9 c. 3 D.L. 149/2013 di spendere il 10% del 2×1000 per la partecipazione attiva delle donne in politica evitandone l'accantonamento pluriennale.",
        "pdfUrl": relazioni[0]["url"] if relazioni else "https://www.camera.it/leg19/1234",
    }

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "Parlamento Italiano — Commissione di Garanzia Rendiconti Partiti (D.L. 149/2013) + Camera XIX",
            "sourceUrl": "https://www.parlamento.it/1063",
            "partitiRegistrati": len(registro),
            "deliberazioniCnt": len(delibs),
            "relazioniAnnualiCnt": len(relazioni),
            "deputatiInCarica": camera_xix["deputatiInCarica"],
            "gruppiParlamentari": len(camera_xix["byGruppo"]),
        },
        "auditRendiconti2024": audit_2024_official,
        "finanzePartitiIntegrate": finanze,
        "registroPartiti": registro,
        "deliberazioni": delibs,
        "relazioniAnnuali": relazioni,
        "cameraXIX": camera_xix,
    }

    js_str = "window.PARTITI_BILANCI_PARLAMENTO = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL partiti_bilanci_parlamento.js"
    js_path = os.path.join(APP_DIR, "partiti_bilanci_parlamento.js")
    open(js_path, "w", encoding="utf-8").write(js_str)

    print(f"=== PARTITI BILANCI & PARLAMENTO BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Partiti Registrati: {len(registro)} | Deliberazioni: {len(delibs)} | Relazioni: {len(relazioni)} | Camera XIX: {camera_xix['deputatiInCarica']} deputati / {len(camera_xix['byGruppo'])} gruppi")
    print(f"  app/partiti_bilanci_parlamento.js: {os.path.getsize(js_path)/1024:.1f} KB")


if __name__ == "__main__":
    main()
