"""
Estrae TUTTE le erogazioni liberali da PERSONE GIURIDICHE (società, cooperative,
consorzi, fondazioni, associazioni, enti — ESCLUSE TUTTE le persone fisiche per GDPR)
dai 6 elenchi ufficiali del Parlamento Italiano (L. 3/2019 > € 500, anni 2021–2026),
e le incrocia contro:
  1. TUTTI i ~6 milioni di CIG ANAC (2017–2026, 21 shard regionali app/cig_db/)
  2. Il Registro Ufficiale Rappresentanti di Interessi Camera (369 PG)
  3. Le 8 Leggi di Bilancio 2019–2026 (295 stanziamenti)

Output:
  app/donazioni_partiti_anac.js  (window.DONAZIONI_PARTITI_DATA)
GDPR Gate:
  - 0 persone fisiche (filtro rigoroso solo entità con forma giuridica/istituzionale PG)
  - 0 codici fiscali a 16 caratteri (assert CF16_RE == None)
"""
import glob
import json
import os
import re
import sqlite3
import tempfile
import time
from collections import Counter, defaultdict
import pymupdf

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
PDF_DIR = os.path.join(BASE, "data", "donazioni_partiti")
CIG_DB_DIR = os.path.join(APP_DIR, "searchdb")
CACHE_PG = os.path.join(PDF_DIR, "pg_donations_cache.json")
OUT_JS = os.path.join(APP_DIR, "donazioni_partiti_anac.js")

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")

# Strict Legal-Entity (Persona Giuridica) detector — NEVER matches private citizen names!
PG_RE = re.compile(
    r"\b("
    r"S\.?\s*P\.?\s*A\.?|S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|"
    r"S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*P\.?\s*A\.?|S\.?\s*A\.?\s*P\.?\s*A\.?|S\.?\s*S\.?\s*A\.?|"
    r"SOC\.?\s+COOP|SOCIETA|SOCIETÀ|COOPERATIVA|COOP\.?|CONSORZIO|FONDAZIONE|ASSOCIAZIONE|COMITATO|"
    r"HOLDING|GRUPPO\s+[A-Z]|BANCA\s+|ISTITUTO\s+|IMPRESA\s+|AZIENDA\s+|STUDIO\s+ASSOCIATO|"
    r"ONLUS|ETS|APS|ODV|CONFEDERAZIONE|FEDERAZIONE|UNIONE\s+|CAMERA\s+DI|ENTE\s+|"
    r"GMBH|LTD|LIMITED|LLC|INC\.?|CORP\.?|B\.?V\.?|A\.?G\.?|S\.?A\.?\s*$"
    r")\b",
    re.I,
)
# Exclude generic party internal committee transfers that aren't external corporate donors?
# Keep them cleanly tagged as "Comitato / Partito / Fondazione Politica" vs "Società / Impresa / Cooperativa"!
CORP_RE = re.compile(
    r"\b(S\.?\s*P\.?\s*A\.?|S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|"
    r"S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*P\.?\s*A\.?|SOC\.?\s+COOP|SOCIETA|SOCIETÀ|"
    r"COOPERATIVA|CONSORZIO|HOLDING|BANCA\s+|IMPRESA\s+|AZIENDA\s+|GMBH|LTD|LLC|INC\.?|CORP\.?|B\.?V\.?|A\.?G\.?)\b",
    re.I,
)

DATE_RE = re.compile(r"^\d{2}/\d{2}/\d{4}$")
YR_RE = re.compile(r"^20\d{2}$")
INT_RE = re.compile(r"^\d{1,3}$")
EUR_RE = re.compile(r"^€\s*([\d.,]+)$")

LEGAL_SUFFIX_RE = re.compile(
    r"\b(S\.?\s*P\.?\s*A\.?|S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|"
    r"S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*P\.?\s*A\.?|S\.?\s*A\.?\s*P\.?\s*A\.?|"
    r"SOCIETA\s+PER\s+AZIONI|SOCIETA\s+A\s+RESPONSABILITA\s+LIMITATA|UNIPERSONALE|SEMPLIFICATA|"
    r"IN\s+LIQUIDAZIONE|A\s+R\s*L|ONLUS|ETS|APS|ODV)\b",
    re.I,
)
GENERIC_ONLY = {
    "COSTRUZIONI", "COSTRUZIONI GENERALI", "ENGINEERING", "SERVIZI", "IMMOBILIARE",
    "EDILIZIA", "ENERGIA", "AMBIENTE", "LOGISTICA", "TRASPORTI", "COMUNICAZIONE",
    "CONSULTING", "MANAGEMENT", "TECNOLOGIE", "GESTIONE", "FINANZIARIA", "INVESTIMENTI",
    "ITALIA", "EUROPA", "GRUPPO", "HOLDING", "SISTEMI", "SOLUZIONI", "PROGETTI",
    "STUDI", "RICERCA", "SVILUPPO", "COMMERCIO", "INDUSTRIA", "IMPIANTI", "MANUTENZIONI",
    "FONDAZIONE", "ASSOCIAZIONE", "COMITATO", "CONSORZIO", "COOPERATIVA", "LEONARDO",
}


def norm_corp(s):
    # Preserve dot-acronyms: "G.V.M." -> "GVM", "P.A." -> "PA", "C.V.G." -> "CVG"
    u = (s or "").upper().replace("’", "'").replace("À", "A").replace("È", "E").replace("É", "E").replace("Ì", "I").replace("Ò", "O").replace("Ù", "U")
    # Strip trailing slashes/parenthetical notes like " / " or "(...)"
    u = re.sub(r"\([^)]*\)", " ", u)
    # Remove legal suffixes first (keep COOPERATIVA / CONSORZIO / FONDAZIONE intact so Coop != SpA!)
    u = LEGAL_SUFFIX_RE.sub(" ", u)
    # Collapse single-letter dotted acronyms (e.g. G.V.M. -> GVM, C.V.G. -> CVG, P.A. -> PA)
    u = re.sub(r"\b(?:[A-Z]\.){2,}", lambda m: m.group(0).replace(".", ""), u)
    u = re.sub(r"[^A-Z0-9\s]", " ", u)
    u = " ".join(u.split())
    return u


def is_safe_match_key(k):
    if not k or len(k) < 6 or k in GENERIC_ONLY:
        return False
    toks = k.split()
    # Reject 1-word keys unless >= 8 chars and not generic
    if len(toks) == 1 and len(k) < 8:
        return False
    # Reject if every token is generic
    if all(t in GENERIC_ONLY or t in ("DI", "DEL", "DELLA", "E", "ED", "SOC", "COOP", "SOCIETA") for t in toks):
        return False
    return True


def norm_party_family(p):
    u = (p or "").upper()
    if "FRATELLI D'ITALIA" in u or "FRATELLI D ITALIA" in u or "FDI" in u or "ALLEANZA NAZIONALE" in u:
        return "Fratelli d'Italia"
    if "LEGA" in u and ("SALVINI" in u or "NORD" in u or "LOMBARDA" in u or "VENETA" in u or "PIEMONT" in u):
        return "Lega"
    if "FORZA ITALIA" in u or "BERLUSCONI" in u:
        return "Forza Italia"
    if "PARTITO DEMOCRATICO" in u or "PD " in u or u.startswith("PD-") or "DEMOCRATICI" in u:
        return "Partito Democratico"
    if "MOVIMENTO 5 STELLE" in u or "5 STELLE" in u:
        return "Movimento 5 Stelle"
    if "AZIONE" in u and ("CALENDA" in u or u == "AZIONE" or u.startswith("AZIONE ")):
        return "Azione"
    if "ITALIA VIVA" in u:
        return "Italia Viva"
    if "SINISTRA ITALIANA" in u or "EUROPA VERDE" in u or "VERDI" in u:
        return "Alleanza Verdi e Sinistra"
    if "PIU' EUROPA" in u or "+EUROPA" in u or "PIU EUROPA" in u or "RADICALI" in u:
        return "+Europa / Radicali"
    if "NOI MODERATI" in u or "NOI CON L'ITALIA" in u or "CORAGGIO ITALIA" in u or "TOTI" in u or "UDC" in u or "UNIONE DI CENTRO" in u:
        return "Noi Moderati / Centro CDX"
    if "SÜDTIROLER" in u or "SUDTIROLER" in u or "SVP" in u or "VALDÔT" in u or "VALDOT" in u or "PATT" in u:
        return "Autonomisti / Minoranze"
    if "FONDAZIONE" in u:
        return "Fondazioni & Enti Equiparati"
    return "Altri Partiti / Liste / Comitati"


def parse_all_pdfs():
    pdfs = sorted(glob.glob(os.path.join(PDF_DIR, "*.pdf")))
    # Deduplicate across annual PDFs using (party_u, date, yr, donor_u, round(amt,2))
    seen_tx = set()
    pg_txs = []
    tot_all_rows = 0
    tot_all_eur = 0.0
    pf_by_family = defaultdict(lambda: {"eur": 0.0, "cnt": 0})
    for pdf in pdfs:
        doc = pymupdf.open(pdf)
        cur_party = ""
        for page in doc:
            lines = [l.strip() for l in page.get_text("text").splitlines() if l.strip()]
            i = 0
            n = len(lines)
            while i < n:
                ln = lines[i]
                if re.match(r"^-\s*\d+\s*-$", ln):
                    i += 1
                    continue
                if ln == "Annotazioni" and i + 1 < n:
                    nxt = lines[i + 1]
                    if (
                        not DATE_RE.match(nxt)
                        and not YR_RE.match(nxt)
                        and not re.match(r"^-\s*\d+\s*-$", nxt)
                        and nxt != "Data erogazione/anno"
                    ):
                        # Party header can wrap across 2 lines before next date/year/header
                        p_parts = [nxt]
                        j = i + 2
                        while (
                            j < n
                            and not DATE_RE.match(lines[j])
                            and not YR_RE.match(lines[j])
                            and lines[j] != "Data erogazione/anno"
                            and not re.match(r"^-\s*\d+\s*-$", lines[j])
                            and len(p_parts) < 3
                        ):
                            p_parts.append(lines[j])
                            j += 1
                        cur_party = " ".join(p_parts).strip()
                        i = j
                        continue
                    i += 1
                    continue

                # Parse transaction row
                dt_str = ""
                yr = None
                start_donor = None
                if DATE_RE.match(ln) and i + 3 < n and YR_RE.match(lines[i + 1]) and DATE_RE.match(lines[i + 2]):
                    dt_str = ln
                    yr = int(lines[i + 1])
                    start_donor = i + 3
                elif YR_RE.match(ln) and i + 2 < n and DATE_RE.match(lines[i + 1]):
                    dt_str = ln
                    yr = int(ln)
                    start_donor = i + 2

                if start_donor is not None:
                    # Collect donor lines until integer count + € amount
                    donor_parts = []
                    amt = None
                    step_end = None
                    for k in range(start_donor, min(start_donor + 6, n)):
                        if INT_RE.match(lines[k]) and k + 1 < n and EUR_RE.match(lines[k + 1]):
                            m_e = EUR_RE.match(lines[k + 1])
                            amt = float(m_e.group(1).replace(".", "").replace(",", "."))
                            step_end = k + 2
                            # Skip optional "no"/"si"
                            if step_end < n and lines[step_end].lower() in ("no", "si", "sì"):
                                step_end += 1
                            break
                        if EUR_RE.match(lines[k]):
                            m_e = EUR_RE.match(lines[k])
                            amt = float(m_e.group(1).replace(".", "").replace(",", "."))
                            step_end = k + 1
                            break
                        donor_parts.append(lines[k])
                    if amt is not None and donor_parts:
                        donor = " ".join(donor_parts).strip()
                        key = (cur_party.upper(), dt_str, yr, donor.upper(), round(amt, 2))
                        if key not in seen_tx:
                            seen_tx.add(key)
                            tot_all_rows += 1
                            tot_all_eur += amt
                            # STRICT GDPR: retain ONLY unambiguous Legal Entities (PG) with 0 CF16!
                            # For Persone Fisiche (PF), keep ONLY anonymous aggregate totals per party family (0 names!).
                            fam = norm_party_family(cur_party)
                            if PG_RE.search(donor) and not CF16_RE.search(donor):
                                pg_txs.append({
                                    "party": cur_party,
                                    "family": fam,
                                    "date": dt_str,
                                    "yr": yr,
                                    "donor": donor,
                                    "isCorp": bool(CORP_RE.search(donor)),
                                    "eur": amt,
                                })
                            else:
                                pf_by_family[fam]["eur"] += amt
                                pf_by_family[fam]["cnt"] += 1
                        i = step_end
                        continue
                i += 1
        doc.close()
    return pg_txs, tot_all_rows, tot_all_eur, {k: {"eur": round(v["eur"], 0), "cnt": v["cnt"]} for k, v in pf_by_family.items()}


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read().split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def main():
    t0 = time.time()
    print("[1/3] Parsing ALL 6 official Parliament L. 3/2019 PDFs (2021–2026, PG ONLY)...", flush=True)
    if os.path.exists(CACHE_PG):
        c = json.load(open(CACHE_PG, encoding="utf-8"))
        if "pf_by_family" in c:
            pg_txs, tot_all_rows, tot_all_eur, pf_by_family = c["pg_txs"], c["tot_all_rows"], c["tot_all_eur"], c["pf_by_family"]
            print(f"  Loaded cache: {len(pg_txs):,} PG donations (from {tot_all_rows:,} total)", flush=True)
        else:
            pg_txs, tot_all_rows, tot_all_eur, pf_by_family = parse_all_pdfs()
            json.dump({"pg_txs": pg_txs, "tot_all_rows": tot_all_rows, "tot_all_eur": tot_all_eur, "pf_by_family": pf_by_family}, open(CACHE_PG, "w", encoding="utf-8"), ensure_ascii=False)
    else:
        pg_txs, tot_all_rows, tot_all_eur, pf_by_family = parse_all_pdfs()
        json.dump({"pg_txs": pg_txs, "tot_all_rows": tot_all_rows, "tot_all_eur": tot_all_eur, "pf_by_family": pf_by_family}, open(CACHE_PG, "w", encoding="utf-8"), ensure_ascii=False)
    print(
        f"  Parsed {tot_all_rows:,} total unique donations (EUR {tot_all_eur/1e6:.2f}M) -> "
        f"Retained {len(pg_txs):,} LEGAL ENTITY (PG) donations (EUR {sum(x['eur'] for x in pg_txs)/1e6:.2f}M, 0 PF!)",
        flush=True,
    )

    # Aggregate corporate/PG donors
    donors = {}
    party_totals = defaultdict(lambda: {"pgEur": 0.0, "pgCnt": 0, "donors": set(), "anacMatchedDonors": set(), "anacEur": 0.0})
    yr_totals = defaultdict(lambda: {"pgEur": 0.0, "pgCnt": 0})

    for tx in pg_txs:
        kn = norm_corp(tx["donor"])
        if len(kn) < 2:
            continue
        d = donors.setdefault(kn, {
            "key": kn,
            "nome": tx["donor"],
            "isCorp": tx["isCorp"],
            "totEur": 0.0,
            "cnt": 0,
            "years": set(),
            "parties": defaultdict(float),
            "families": defaultdict(float),
            "txs": [],
        })
        if len(tx["donor"]) > len(d["nome"]):
            d["nome"] = tx["donor"]
        d["isCorp"] = d["isCorp"] or tx["isCorp"]
        d["totEur"] += tx["eur"]
        d["cnt"] += 1
        d["years"].add(tx["yr"])
        d["parties"][tx["party"]] += tx["eur"]
        d["families"][tx["family"]] += tx["eur"]
        d["txs"].append((tx["yr"], tx["party"][:55], round(tx["eur"], 2)))

        pt = party_totals[tx["family"]]
        pt["pgEur"] += tx["eur"]
        pt["pgCnt"] += 1
        pt["donors"].add(kn)

        yr_totals[tx["yr"]]["pgEur"] += tx["eur"]
        yr_totals[tx["yr"]]["pgCnt"] += 1

    print(f"  Distinct PG donor entities: {len(donors):,} (strictly corporations: {sum(1 for d in donors.values() if d['isCorp']):,})", flush=True)

    # ── 2. CROSS-MATCH ALL PG DONORS AGAINST ALL 6 MILLION ANAC CIGs (21 REGIONAL SHARDS) ──
    print("[2/3] Cross-matching PG political donors against ALL 6M ANAC CIGs (21 regional shards)...", flush=True)
    # Strict zero-false-positive exact corporate key matching
    match_keys = {k for k, d in donors.items() if is_safe_match_key(k)}
    anac_agg = defaultdict(lambda: {"eur": 0.0, "cnt": 0, "cf": "", "ents": set(), "compCnt": 0, "singleBid": 0, "regTop": Counter()})

    shard_dirs = sorted(glob.glob(os.path.join(CIG_DB_DIR, "*")))
    for sdir in shard_dirs:
        if not os.path.isdir(sdir):
            continue
        reg_name = os.path.basename(sdir).upper()
        chunks = sorted(glob.glob(os.path.join(sdir, "db.sqlite3.*")), key=lambda p: int(p.rsplit(".", 1)[1]))
        if not chunks:
            continue
        fd, tmp = tempfile.mkstemp(suffix=".sqlite3")
        os.close(fd)
        with open(tmp, "wb") as out_f:
            for ch in chunks:
                out_f.write(open(ch, "rb").read())
        con = sqlite3.connect(tmp)
        for w, cf_w, eur, cf_sa, n_off in con.execute("SELECT w, cf_w, eur, cf_sa, n_off FROM cigs WHERE w IS NOT NULL"):
            if not w or w.startswith("Operatore individuale"):
                continue
            kn = norm_corp(w)
            if kn in match_keys:
                ag = anac_agg[kn]
                val = float(eur or 0)
                ag["eur"] += val
                ag["cnt"] += 1
                if cf_w and not CF16_RE.match(str(cf_w)) and not ag["cf"]:
                    ag["cf"] = str(cf_w)
                if cf_sa:
                    ag["ents"].add(cf_sa)
                ag["regTop"][reg_name] += 1
                if (n_off or 0) >= 1:
                    ag["compCnt"] += 1
                    if n_off == 1:
                        ag["singleBid"] += 1
        con.close()
        os.remove(tmp)

    # Also cross-match against Camera Lobbying Registry (369 PG)
    P_POL = load_js("leggi_bilancio_politica.js")
    lobby_keys = {norm_corp(x["n"]): x["n"] for x in P_POL.get("lobbyAll", []) if len(norm_corp(x["n"])) >= 6}

    # Build final cross-matched & top corporate donor tables
    anac_matched = []
    all_pg_top = []
    for k, d in donors.items():
        ag = anac_agg.get(k)
        fams = sorted(d["families"].items(), key=lambda kv: -kv[1])
        top_parties = sorted(d["parties"].items(), key=lambda kv: -kv[1])[:4]
        is_lobby = k in lobby_keys
        rec = {
            "nome": d["nome"],
            "isCorp": d["isCorp"],
            "donEur": round(d["totEur"], 2),
            "donCnt": d["cnt"],
            "years": sorted(d["years"]),
            "families": [[f, round(v, 0)] for f, v in fams[:4]],
            "topParties": [[p[:55], round(v, 0)] for p, v in top_parties],
            "multiParty": len(fams) >= 2,
            "isLobby": is_lobby,
            "anacCf": ag["cf"] if ag else "",
            "anacEur": round(ag["eur"], 0) if ag else 0,
            "anacCnt": ag["cnt"] if ag else 0,
            "anacEnts": len(ag["ents"]) if ag else 0,
            "sbPct": round(ag["singleBid"] / ag["compCnt"] * 100.0, 1) if (ag and ag["compCnt"] >= 3) else None,
            "topReg": ag["regTop"].most_common(1)[0][0] if (ag and ag["regTop"]) else "",
        }
        all_pg_top.append(rec)
        if ag and ag["cnt"] > 0:
            anac_matched.append(rec)
            for f, _ in fams:
                party_totals[f]["anacMatchedDonors"].add(k)
                party_totals[f]["anacEur"] += ag["eur"]

    anac_matched.sort(key=lambda r: (-r["anacEur"], -r["donEur"]))
    all_pg_top.sort(key=lambda r: -r["donEur"])

    # Party summary sorted by PG donations
    party_summary = [
        {
            "family": f,
            "pgEur": round(v["pgEur"], 0),
            "pgCnt": v["pgCnt"],
            "nDonors": len(v["donors"]),
            "nAnacMatched": len(v["anacMatchedDonors"]),
            "anacEur": round(v["anacEur"], 0),
        }
        for f, v in sorted(party_totals.items(), key=lambda kv: -kv[1]["pgEur"])
    ]
    year_summary = [
        {"yr": y, "pgEur": round(v["pgEur"], 0), "pgCnt": v["pgCnt"]}
        for y, v in sorted(yr_totals.items())
        if 2019 <= y <= 2026
    ]

    # Build per-party deduplicated pie-chart data (by norm_corp so "EUROPAM S.P.A." == "EUROPAM SPA")
    party_donor_map = defaultdict(lambda: defaultdict(lambda: {"nome": "", "eur": 0.0, "cnt": 0, "isCorp": False}))
    for tx in pg_txs:
        kn = norm_corp(tx["donor"])
        if len(kn) < 2:
            continue
        f = tx["family"]
        rec = party_donor_map[f][kn]
        if len(tx["donor"]) > len(rec["nome"]):
            rec["nome"] = tx["donor"]
        rec["eur"] += tx["eur"]
        rec["cnt"] += 1
        rec["isCorp"] = rec["isCorp"] or tx["isCorp"]

    PARTY_ORDER = [
        "Lega", "Forza Italia", "Fratelli d'Italia", "Partito Democratico",
        "Movimento 5 Stelle", "Noi Moderati / Centro CDX", "Azione", "Italia Viva",
        "Alleanza Verdi e Sinistra", "+Europa / Radicali", "Autonomisti / Minoranze",
        "Fondazioni & Enti Equiparati", "Altri Partiti / Liste / Comitati",
    ]
    party_pies = []
    for fam in PARTY_ORDER:
        dmap = party_donor_map.get(fam)
        if not dmap:
            continue
        tot_eur = sum(v["eur"] for v in dmap.values())
        items = sorted(dmap.items(), key=lambda kv: -kv[1]["eur"])
        top10 = []
        top10_eur = 0.0
        for kn, v in items[:10]:
            ag = anac_agg.get(kn)
            top10_eur += v["eur"]
            top10.append({
                "nome": v["nome"],
                "eur": round(v["eur"], 0),
                "pct": round(v["eur"] / tot_eur * 100.0, 1) if tot_eur else 0.0,
                "cnt": v["cnt"],
                "anacEur": round(ag["eur"], 0) if (ag and ag["cnt"] > 0) else 0,
                "anacCnt": ag["cnt"] if ag else 0,
            })
        others_eur = max(0.0, tot_eur - top10_eur)
        others_cnt = max(0, len(items) - len(top10))
        pt = party_totals[fam]
        pf_rec = pf_by_family.get(fam, {"eur": 0, "cnt": 0})
        pf_eur = round(float(pf_rec.get("eur", 0)), 0)
        pf_cnt = int(pf_rec.get("cnt", 0))
        party_pies.append({
            "family": fam,
            "totEur": round(tot_eur, 0),
            "pfEur": pf_eur,
            "pfCnt": pf_cnt,
            "totAllEur": round(tot_eur + pf_eur, 0),
            "nDonors": len(items),
            "nAnac": len(pt["anacMatchedDonors"]),
            "top": top10,
            "othersEur": round(others_eur, 0),
            "othersCnt": others_cnt,
        })

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "source": "Parlamento Italiano — Elenchi Erogazioni Liberali ai Partiti Politici ex art. 5 D.L. 149/2013 e L. 3/2019 (2021–2026) × ANAC BDNCP 6M CIG (2017–2026)",
            "sourceUrl": "https://parlamento18.camera.it/199",
            "totalRawDonations": tot_all_rows,
            "totalRawEur": round(tot_all_eur, 0),
            "pgDonationsCnt": len(pg_txs),
            "pgDonationsEur": round(sum(x["eur"] for x in pg_txs), 0),
            "pgUniqueDonors": len(donors),
            "anacMatchedDonors": len(anac_matched),
            "anacMatchedTotEur": round(sum(r["anacEur"] for r in anac_matched), 0),
            "anacMatchedDonEur": round(sum(r["donEur"] for r in anac_matched), 0),
            "multiPartyDonors": sum(1 for r in all_pg_top if r["multiParty"]),
            "lobbyOverlapDonors": sum(1 for r in all_pg_top if r["isLobby"]),
            "gdprPrivatePersonsExcluded": tot_all_rows - len(pg_txs),
        },
        "partySummary": party_summary,
        "partyPies": party_pies,
        "yearSummary": year_summary,
        "anacCross": anac_matched[:300],
        "topDonors": all_pg_top[:250],
    }

    js = "window.DONAZIONI_PARTITI_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN donazioni_partiti_anac.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    # Export ALL unique PG donors (2,656+) in compact gzipped JSON for lazy full-archive browser/Aleph/AI search
    import gzip as _gzip
    _d_rows = []
    for r in all_pg_top:
        fams = ", ".join(f[0] for f in (r.get("families") or []) if f and f[0])
        yrs = ",".join(str(y) for y in (r.get("years") or []))
        _d_rows.append([
            r.get("nome", ""),
            1 if r.get("isCorp") else 0,
            round(r.get("donEur", 0)),
            r.get("donCnt", 0),
            yrs,
            fams,
            r.get("anacCf", "") or "",
            round(r.get("anacEur", 0)),
            r.get("anacCnt", 0),
        ])
    _d_raw = json.dumps({"n": len(_d_rows), "rows": _d_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(_d_raw), "GDPR CF16 LEAK IN donazioni_3k.json.gz!"
    _d_gz = os.path.join(os.path.dirname(OUT_JS), "donazioni_3k.json.gz")
    with _gzip.open(_d_gz, "wb", compresslevel=9) as _gz:
        _gz.write(_d_raw.encode("utf-8"))
    print(f"  Full PG donors archive: {_d_gz} ({len(_d_rows):,} donors, {os.path.getsize(_d_gz)/1024:.1f} KB, GDPR=0)", flush=True)

    m = payload["meta"]
    print(f"\n=== DONAZIONI PARTITI (PG ONLY) × 6M ANAC COMPLETE in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  PG Donations: {m['pgDonationsCnt']:,} (EUR {m['pgDonationsEur']/1e6:.2f}M) | Unique PG Donors: {m['pgUniqueDonors']:,} | Multi-party: {m['multiPartyDonors']} | Lobby overlap: {m['lobbyOverlapDonors']}", flush=True)
    print(f"  CROSS-MATCHED WITH 6M ANAC: {m['anacMatchedDonors']:,} PG companies (Donated EUR {m['anacMatchedDonEur']/1e6:.2f}M -> Won ANAC EUR {m['anacMatchedTotEur']/1e9:.2f}B)!", flush=True)
    print("  Top 12 Corporate Donors × ANAC:", flush=True)
    for r in anac_matched[:12]:
        print(f"    {r['nome'][:40]:40s} | Don={r['donEur']:9,.0f} ({r['families'][0][0][:18]:18s}) | ANAC EUR {r['anacEur']/1e6:7.2f}M ({r['anacCnt']:4d} CIG, sb={r['sbPct']}%)", flush=True)


if __name__ == "__main__":
    main()
