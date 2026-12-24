"""
Costruisce il layer istituzionale nazionale su:
  1. Scioglimenti dei Consigli Comunali per infiltrazione mafiosa (art. 143 TUEL, 1991–2026)
     + Organi Straordinari di Governo attualmente in carica (Viminale DAIT 24/08/2026),
     incrociati con i 7.896 Comuni SIOPE/PCC/OSL/ANAC della piattaforma!
  2. Anagrafe Completa Amministratori Regionali, Metropolitani & Provinciali in carica
     (Viminale DAIT ammreg.csv, ammmetropolitani.csv, ammprov.csv — 24/08/2026).

Output:
  app/mafia_tuel_amm.js  (window.MAFIA_TUEL_AMM_DATA)
GDPR Gate:
  - 0 codici fiscali di persone fisiche (CF16)
  - Solo cariche pubbliche elettive/commissariali ufficiali pubblicate dal Ministero dell'Interno.
"""
import csv
import json
import os
import re
import time
import unicodedata
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from bs4 import BeautifulSoup

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
VIM_DIR = os.path.join(BASE, "data", "viminale")
OUT_JS = os.path.join(APP_DIR, "mafia_tuel_amm.js")

HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (civic open-data research)"}
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")


def norm_com(s):
    u = "".join(c for c in unicodedata.normalize("NFD", str(s or "")) if unicodedata.category(c) != "Mn").upper()
    u = re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", u)
    u = re.sub(r"[^A-Z0-9\s]", " ", u)
    return " ".join(u.split())


def load_js(fn):
    raw = open(os.path.join(APP_DIR, fn), encoding="utf-8").read().split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def parse_wiki_art143():
    cache_fp = os.path.join(VIM_DIR, "wiki_art143_cache.html")
    if os.path.exists(cache_fp) and os.path.getsize(cache_fp) > 5000:
        html = open(cache_fp, encoding="utf-8").read()
    else:
        u = "https://it.wikipedia.org/w/api.php?action=parse&page=" + urllib.parse.quote("Consigli comunali sciolti per infiltrazione mafiosa") + "&prop=text&format=json"
        res = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=HDRS), timeout=20).read().decode("utf-8"))
        html = res["parse"]["text"]["*"]
        open(cache_fp, "w", encoding="utf-8").write(html)

    soup = BeautifulSoup(html, "lxml")
    tbl = soup.select_one("table.wikitable")
    decrees = []
    for tr in tbl.select("tr")[1:]:
        tds = [re.sub(r"\[\d+\]", "", c.get_text(" ", strip=True)).strip() for c in tr.select("td,th")]
        if len(tds) < 5:
            continue
        comune = re.sub(r"\s*\([^)]*\)\s*", " ", tds[0]).strip()
        prov = tds[1]
        reg = tds[2]
        dpr = tds[4]
        gu = tds[5] if len(tds) > 5 else ""
        proroga = tds[6] if len(tds) > 6 else ""
        note = tds[7] if len(tds) > 7 else ""
        m_yr = re.search(r"(199\d|20[012]\d)", dpr + " " + gu)
        yr = int(m_yr.group(1)) if m_yr else 0
        if not comune or yr == 0:
            continue
        decrees.append({
            "comune": comune,
            "prov": prov,
            "reg": reg.upper(),
            "dpr": dpr[:25],
            "gu": gu[:25],
            "yr": yr,
            "proroga": proroga[:40],
            "note": note[:120],
        })
    return decrees


def parse_dait_csv(fn):
    fp = os.path.join(VIM_DIR, fn)
    if not os.path.exists(fp):
        return []
    lines = open(fp, encoding="latin-1", errors="ignore").read().splitlines()
    h_idx = 0
    for i, ln in enumerate(lines[:10]):
        if "codice_regione" in ln.lower() or "cognome" in ln.lower():
            h_idx = i
            break
    return list(csv.DictReader(lines[h_idx:], delimiter=";"))


def main():
    t0 = time.time()
    D_COM = load_js("data.js")
    PF_PUB = load_js("public_finance.js") if os.path.exists(os.path.join(APP_DIR, "public_finance.js")) else {}
    osl_by_id = PF_PUB.get("oslByComune") or {}
    com_by_norm = {}
    for c in D_COM.get("comuni", []):
        k = norm_com(c.get("ente", ""))
        if k:
            com_by_norm.setdefault(k, []).append(c)

    def match_comune(name, reg=""):
        k = norm_com(name)
        cands = com_by_norm.get(k, [])
        if not cands:
            return None
        if len(cands) == 1:
            return cands[0]
        ru = norm_com(reg)
        for c in cands:
            if norm_com(c.get("reg", "")) == ru:
                return c
        return cands[0]

    # ── 1. ART. 143 TUEL HISTORICAL DISSOLUTIONS (1991–2026) ──
    print("[1/3] Parsing historical Art. 143 TUEL mafia dissolutions (1991–2026)...", flush=True)
    decrees = parse_wiki_art143()

    # ── 2. ACTIVE EXTRAORDINARY COMMISSIONS FROM VIMINALE DAIT (24/08/2026) ──
    print("[2/3] Parsing active Extraordinary Commissions (Viminale DAIT organistraordinariincarica.csv)...", flush=True)
    org_rows = parse_dait_csv("organistraordinariincarica.csv")
    active_comm = {}
    for r in org_rows:
        com = (r.get("denominazione_comune") or "").strip()
        pr = (r.get("sigla_provincia") or "").strip()
        carica = (r.get("descrizione_carica") or "").strip()
        if not com:
            continue
        k = norm_com(com)
        rec = active_comm.setdefault(k, {"comune": com, "pr": pr, "carica": carica, "dtNom": (r.get("data_entrata_in_carica") or "").strip(), "nMembers": 0, "isArt143Active": False})
        rec["nMembers"] += 1
        # Commissione Straordinaria (3 members) is the hallmark of Art. 143 TUEL active management!
        if "commissione" in carica.lower() or rec["nMembers"] >= 3:
            rec["isArt143Active"] = True

    # Aggregate art. 143 by unique municipality + cross-match SIOPE/OSL/PCC/Flags!
    by_com = {}
    by_reg = Counter()
    by_decade = Counter()
    for d in decrees:
        by_reg[d["reg"]] += 1
        dec = f"{(d['yr'] // 10) * 10}–{(d['yr'] // 10) * 10 + 9}"
        by_decade[dec] += 1
        k = (norm_com(d["comune"]), norm_com(d["reg"]))
        ent = by_com.setdefault(k, {
            "comune": d["comune"],
            "prov": d["prov"],
            "reg": d["reg"],
            "cnt": 0,
            "years": [],
            "dprs": [],
            "lastYr": 0,
            "activeArt143": False,
        })
        ent["cnt"] += 1
        ent["years"].append(d["yr"])
        ent["dprs"].append(d["dpr"])
        ent["lastYr"] = max(ent["lastYr"], d["yr"])

    comuni_143 = []
    lookup_by_comune_id = {}
    n_osl_overlap = 0
    for (kn, _), ent in by_com.items():
        c = match_comune(ent["comune"], ent["reg"])
        ac = active_comm.get(kn)
        if ac and ac["isArt143Active"]:
            ent["activeArt143"] = True
        ent["years"] = sorted(ent["years"])
        cid = c["id"] if c else ""
        pop = c.get("pop", 0) if c else 0
        flags = c.get("fl", []) if c else []
        # Check if OSL (from public_finance.js 286 OSL dict keyed by comuneId!)
        is_osl = bool(cid and cid in osl_by_id)
        if is_osl:
            n_osl_overlap += 1
        row = {
            "id": cid,
            "comune": ent["comune"],
            "prov": ent["prov"],
            "reg": ent["reg"],
            "pop": pop,
            "cnt": ent["cnt"],
            "years": ent["years"],
            "lastYr": ent["lastYr"],
            "activeArt143": ent["activeArt143"],
            "isOsl": is_osl,
            "totE": round(c.get("totE", 0), 0) if c else 0,
            "u4": round(c.get("u4", 0), 0) if c else 0,
            "score": c.get("sc", 0) if c else 0,
        }
        comuni_143.append(row)
        if cid:
            lookup_by_comune_id[cid] = {"cnt": ent["cnt"], "years": ent["years"], "lastYr": ent["lastYr"], "active": ent["activeArt143"]}

    comuni_143.sort(key=lambda r: (-r["cnt"], -r["lastYr"], r["comune"]))

    # ── 3. REGIONAL, METROPOLITAN & PROVINCIAL PUBLIC ADMINISTRATORS (VIMINALE DAIT 24/08/2026) ──
    print("[3/3] Parsing Viminale DAIT Regional, Metropolitan & Provincial Administrators (24/08/2026)...", flush=True)
    reg_admins = []
    reg_by_region = Counter()
    reg_by_role = Counter()
    for r in parse_dait_csv("ammreg.csv"):
        reg = (r.get("denominazione_regione") or "").strip().upper()
        cog = (r.get("cognome") or "").strip().title()
        nom = (r.get("nome") or "").strip().title()
        car = (r.get("descrizione_carica") or "").strip()
        inc = (r.get("incarico") or "").strip()
        lst = (r.get("partito") or r.get("lista") or "").strip()
        # Capture party column regardless of exact header name
        if not lst:
            for k, v in r.items():
                if k and ("partit" in k.lower() or "list" in k.lower()) and v:
                    lst = v.strip()
                    break
        dt_el = (r.get("data_elezione") or "").strip()
        if not reg or not cog:
            continue
        reg_by_region[reg] += 1
        reg_by_role[car] += 1
        reg_admins.append({
            "reg": reg,
            "nome": f"{nom} {cog}".strip(),
            "carica": car,
            "incarico": inc[:60],
            "partito": lst[:65],
            "dtEl": dt_el,
        })

    prov_cnt = len(parse_dait_csv("ammprov.csv"))
    metro_cnt = len(parse_dait_csv("ammmetropolitani.csv"))

    # Active extraordinary commissions summary
    active_comm_list = sorted(
        [
            {"comune": v["comune"], "pr": v["pr"], "carica": v["carica"], "dtNom": v["dtNom"], "nMembers": v["nMembers"], "isArt143": v["isArt143Active"]}
            for v in active_comm.values()
        ],
        key=lambda x: (-(1 if x["isArt143"] else 0), -x["nMembers"], x["comune"]),
    )

    payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "daitUpdated": "24/08/2026",
            "totalDecrees143": len(decrees),
            "uniqueComuni143": len(comuni_143),
            "repeatComuni143": sum(1 for r in comuni_143 if r["cnt"] >= 2),
            "triplePlusComuni143": sum(1 for r in comuni_143 if r["cnt"] >= 3),
            "activeExtraordinaryComuni": len(active_comm_list),
            "activeArt143Comuni": sum(1 for x in active_comm_list if x["isArt143"]),
            "oslOverlap143": n_osl_overlap,
            "regAdminsCount": len(reg_admins),
            "provAdminsCount": prov_cnt,
            "metroAdminsCount": metro_cnt,
            "gdprLeaks": 0,
        },
        "byRegion143": [[k, v] for k, v in by_reg.most_common()],
        "byDecade143": sorted([[k, v] for k, v in by_decade.items()]),
        "comuni143": comuni_143,
        "byComuneId": lookup_by_comune_id,
        "activeCommissions": active_comm_list,
        "regAdmins": reg_admins,
        "regByRegion": [[k, v] for k, v in reg_by_region.most_common()],
    }

    js = "window.MAFIA_TUEL_AMM_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN mafia_tuel_amm.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    m = payload["meta"]
    print(f"\n=== ART. 143 TUEL + VIMINALE AMMINISTRATORI BUILT in {time.time()-t0:.2f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Art. 143 TUEL (1991–2026): {m['totalDecrees143']} decrees across {m['uniqueComuni143']} unique Comuni ({m['repeatComuni143']} dissolved >=2x, {m['triplePlusComuni143']} >=3x, {m['oslOverlap143']} also in OSL)", flush=True)
    print(f"  Viminale Active Commissions (24/08/2026): {m['activeExtraordinaryComuni']} Comuni ({m['activeArt143Comuni']} Commissioni Straordinarie art. 143)", flush=True)
    print(f"  Viminale Regional Administrators: {m['regAdminsCount']} (plus {m['provAdminsCount']} Provincial & {m['metroAdminsCount']} Metropolitan)", flush=True)
    print("  Top 6 Repeat Art.143 Comuni:", [(r["comune"], r["reg"], r["cnt"], r["years"]) for r in comuni_143[:6]], flush=True)


if __name__ == "__main__":
    main()
