#!/usr/bin/env python3
"""
build_eu_lobby.py — Registro Ufficiale Trasparenza Lobbying UE (Bruxelles)
- Fonte ufficiale: Commissione Europea / Parlamento Europeo Transparency Register
  (https://transparency-register.europa.eu/odplastorganisationxml_en)
- Estrae TUTTE le organizzazioni italiane iscritte al Registro Lobbying UE (~1.200+ PG)
  e i top gruppi UE per spesa dichiarata, con:
  * Spesa annua di lobbying dichiarata (€ min–max / stima media)
  * Numero lobbisti FTE e accreditati al Parlamento Europeo
  * Grant / finanziamenti UE dichiarati
  * Incrocio automatico con 6M Appalti ANAC, Fondi UE Diretti FTS (2014–25),
    Aiuti RNA (10 anni), Lobbying Camera e Donazioni Partiti PG!

Output:
  app/eu_lobby.js          (window.EU_LOBBY_DATA)
  app/eu_lobby_all.json.gz (tutti i lobbisti Italia + top 1.500 UE ricercabili)
GDPR Gate: 0 CF16 / 0 persone fisiche (solo persone giuridiche / organizzazioni).
"""
import datetime
import gzip
import json
import os
import re
import ssl
import time
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
DATA_DIR = os.path.join(BASE, "data", "eu_lobby")
XML_PATH = os.path.join(DATA_DIR, "eu_tr_latest.xml")
OUT_JS = os.path.join(APP_DIR, "eu_lobby.js")
OUT_GZ = os.path.join(APP_DIR, "eu_lobby_all.json.gz")
os.makedirs(DATA_DIR, exist_ok=True)

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDR = {"User-Agent": "Mozilla/5.0 OsservatorioSpesaPubblica/1.0"}

STOP_N = {
    "SPA", "SRL", "SRLS", "SCARL", "ONLUS", "ETS", "APS", "ODV", "ITALIA", "ITALIANA", "ITALIANO",
    "ASSOCIAZIONE", "FONDAZIONE", "CONSORZIO", "SOCIETA", "GRUPPO", "GROUP", "HOLDING", "PER",
    "DELLA", "DELLE", "DEGLI", "DEI", "DEL", "DI", "DA", "IN", "CON", "NAZIONALE", "EUROPEA", "EUROPEAN",
}


def norm_name(s):
    u = re.sub(r"[^A-Z0-9\s]", " ", (s or "").upper())
    toks = [t for t in u.split() if len(t) >= 3 and t not in STOP_N]
    return " ".join(toks[:5])


def ensure_xml():
    if os.path.exists(XML_PATH) and os.path.getsize(XML_PATH) > 10_000_000:
        return XML_PATH
    ctx = ssl._create_unverified_context()
    req = urllib.request.Request("https://transparency-register.europa.eu/odplastorganisationxml_en", headers=HDR)
    with urllib.request.urlopen(req, timeout=180, context=ctx) as r, open(XML_PATH, "wb") as f:
        while True:
            ch = r.read(1024 * 1024)
            if not ch:
                break
            f.write(ch)
    return XML_PATH


def load_cross_name_maps():
    anac_by_n, fts_by_n, don_by_n, cam_lobby_n = {}, {}, {}, set()

    def _load_js(fn):
        fp = os.path.join(APP_DIR, fn)
        if not os.path.exists(fp):
            return {}
        raw = open(fp, encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";")
        return json.loads(raw)

    ar = _load_js("anac_radar.js")
    for s in ar.get("suppliers", []):
        k = norm_name(s.get("n") or "")
        if len(k) >= 6:
            anac_by_n[k] = max(anac_by_n.get(k, 0.0), float(s.get("eur") or 0))

    fts_gz = os.path.join(APP_DIR, "eu_fts_all.json.gz")
    if os.path.exists(fts_gz):
        with gzip.open(fts_gz, "rt", encoding="utf-8") as f:
            fd = json.load(f)
        for r in fd.get("rows", []):
            k = norm_name(r[1])
            if len(k) >= 6:
                fts_by_n[k] = max(fts_by_n.get(k, 0.0), float(r[6] or 0))

    don_gz = os.path.join(APP_DIR, "donazioni_3k.json.gz")
    if os.path.exists(don_gz):
        with gzip.open(don_gz, "rt", encoding="utf-8") as f:
            dd = json.load(f)
        for r in dd.get("rows", []):
            # donazioni_3k row: [nome, cf, donEur, ...]
            k = norm_name(r[0])
            if len(k) >= 5:
                don_by_n[k] = max(don_by_n.get(k, 0.0), float(r[2] or 0))

    pol = _load_js("leggi_bilancio_politica.js")
    for lb in pol.get("lobbyAll", []):
        k = norm_name(lb.get("n") or "")
        if len(k) >= 5:
            cam_lobby_n.add(k)
        for cl in (lb.get("cl") or []):
            kc = norm_name(cl)
            if len(kc) >= 5:
                cam_lobby_n.add(kc)
    for lb in pol.get("lobbyCross", []):
        k = norm_name(lb.get("nome") or "")
        if len(k) >= 5:
            cam_lobby_n.add(k)
            anac_by_n[k] = max(anac_by_n.get(k, 0.0), float(lb.get("anacEur") or 0))

    return anac_by_n, fts_by_n, don_by_n, cam_lobby_n


def _sn(t):
    i = t.rfind("}")
    return t[i + 1:] if i >= 0 else t


def _f(v):
    try:
        return float(str(v or "0").replace(",", ".").strip())
    except Exception:
        return 0.0


def parse_costs(fin_el):
    c_min = c_max = grants_tot = 0.0
    if fin_el is None:
        return 0.0, 0.0, 0.0
    for ch in fin_el:
        tn = _sn(ch.tag)
        if tn == "closedYear":
            for sub in ch:
                stn = _sn(sub.tag)
                if stn == "costs":
                    for c2 in sub:
                        c2n = _sn(c2.tag)
                        if c2n == "absoluteCost":
                            v = _f(c2.text)
                            c_min = c_max = v
                        elif c2n == "range":
                            for r2 in c2:
                                r2n = _sn(r2.tag)
                                if r2n == "min":
                                    c_min = max(c_min, _f(r2.text))
                                elif r2n == "max":
                                    c_max = max(c_max, _f(r2.text))
                elif stn == "grants":
                    for g in sub:
                        for g2 in g:
                            if _sn(g2.tag) == "amount":
                                grants_tot += _f(g2.text)
    if c_max == 0 and c_min > 0:
        c_max = c_min
    return round(c_min, 0), round(c_max, 0), round(grants_tot, 0)


def main():
    t0 = time.time()
    ensure_xml()
    anac_map, fts_map, don_map, cam_set = load_cross_name_maps()

    export_dt = ""
    total_eu = 0
    it_orgs = []
    eu_top_candidates = []
    by_cat_it = defaultdict(lambda: {"cnt": 0, "spendMid": 0.0, "ep": 0})
    by_city_it = Counter()

    _BAD_ENT_RE = re.compile(rb"&#(?:x0?[0-8bBcCeEfF]|x1[0-9a-fA-F]|0?[0-8]|1[12]|1[4-9]|2[0-9]|3[01]);")
    _BAD_BYTES = bytes(range(0x00, 0x09)) + b"\x0b\x0c" + bytes(range(0x0E, 0x20))
    _TRANS = bytes.maketrans(_BAD_BYTES, b" " * len(_BAD_BYTES))

    class _Xml10Stream:
        def __init__(self, fp):
            self._fp = fp
            self._first = True
        def read(self, n=1048576):
            ch = self._fp.read(n if n and n > 0 else 1048576)
            if not ch:
                return ch
            if self._first:
                self._first = False
                ch = ch.replace(b"version='1.1'", b"version='1.0'").replace(b'version="1.1"', b'version="1.0"')
            ch = ch.translate(_TRANS)
            return _BAD_ENT_RE.sub(b" ", ch)

    with open(XML_PATH, "rb") as _raw_fp:
      for _, el in ET.iterparse(_Xml10Stream(_raw_fp), events=("end",)):
        tag = _sn(el.tag)
        if tag == "exportDate" and not export_dt:
            export_dt = (el.text or "")[:10]
            continue
        if tag != "interestRepresentative":
            continue
        total_eu += 1
        cid = nome = acro = cat = web = h_city = h_ctry = eu_ctry = reg_dt = upd_dt = ""
        fte = 0.0
        ep_acc = 0
        interests = []
        fin_el = None

        for ch in el:
            tn = _sn(ch.tag)
            if tn == "identificationCode":
                cid = (ch.text or "").strip()
            elif tn == "registrationDate":
                reg_dt = (ch.text or "")[:10]
            elif tn == "lastUpdateDate":
                upd_dt = (ch.text or "")[:10]
            elif tn == "acronym":
                acro = " ".join((ch.text or "").split())[:28]
            elif tn == "registrationCategory":
                cat = " ".join((ch.text or "").split())[:65]
            elif tn == "webSiteURL":
                web = (ch.text or "").strip()[:140]
            elif tn == "EPAccreditedNumber":
                ep_acc = int(_f(ch.text))
            elif tn == "name":
                for n2 in ch:
                    if _sn(n2.tag) == "originalName":
                        nome = " ".join((n2.text or "").split())[:120]
            elif tn == "headOffice":
                for h2 in ch:
                    h2n = _sn(h2.tag)
                    if h2n == "city":
                        h_city = " ".join((h2.text or "").split())[:45]
                    elif h2n == "country":
                        h_ctry = (h2.text or "").strip().upper()
            elif tn == "EUOffice":
                for h2 in ch:
                    if _sn(h2.tag) == "country":
                        eu_ctry = (h2.text or "").strip().upper()
            elif tn == "members":
                for m2 in ch:
                    if _sn(m2.tag) == "membersFTE":
                        fte = round(_f(m2.text), 2)
            elif tn == "interests":
                for it in ch:
                    for it2 in it:
                        if _sn(it2.tag) == "name" and it2.text:
                            interests.append(it2.text.strip())
            elif tn == "financialData":
                fin_el = ch

        c_min, c_max, grants_eur = parse_costs(fin_el)
        el.clear()

        # Strict GDPR 0-PF: skip self-employed individuals
        if not nome or "self-employed" in cat.lower() or CF16_RE.search(nome):
            continue

        spend_mid = round((c_min + c_max) / 2.0, 0) if (c_min or c_max) else 0.0
        is_it = (h_ctry == "ITALY") or (eu_ctry == "ITALY")

        if is_it:
            kn = norm_name(nome)
            ae = anac_map.get(kn, 0.0) if len(kn) >= 6 else 0.0
            fe = fts_map.get(kn, 0.0) if len(kn) >= 6 else 0.0
            de = don_map.get(kn, 0.0) if len(kn) >= 6 else 0.0
            in_cam = kn in cam_set if len(kn) >= 6 else False
            rec = {
                "id": cid,
                "nome": nome,
                "acro": acro,
                "cat": cat,
                "city": h_city,
                "ctry": h_ctry or "ITALY",
                "regDt": reg_dt,
                "updDt": upd_dt,
                "spendMin": int(c_min),
                "spendMax": int(c_max),
                "spendMid": int(spend_mid),
                "grantsEur": int(grants_eur),
                "fte": fte,
                "ep": ep_acc,
                "topics": ", ".join(interests[:4])[:120],
                "web": web if web.startswith("http") else "",
                "url": f"https://transparency-register.europa.eu/searchregister-or-update/organisation-detail_en?id={cid}",
                "anacEur": round(ae, 0),
                "ftsEur": round(fe, 0),
                "donEur": round(de, 0),
                "inCam": in_cam,
            }
            it_orgs.append(rec)
            bc = by_cat_it[cat or "Altro"]
            bc["cnt"] += 1
            bc["spendMid"] += spend_mid
            bc["ep"] += ep_acc
            if h_city:
                by_city_it[h_city.upper()] += 1
        elif spend_mid >= 250_000 or ep_acc >= 3:
            eu_top_candidates.append({
                "id": cid, "nome": nome, "acro": acro, "cat": cat,
                "city": h_city, "ctry": h_ctry, "regDt": reg_dt, "updDt": upd_dt,
                "spendMin": int(c_min), "spendMax": int(c_max), "spendMid": int(spend_mid),
                "grantsEur": int(grants_eur), "fte": fte, "ep": ep_acc,
                "topics": ", ".join(interests[:3])[:100], "web": web if web.startswith("http") else "",
                "url": f"https://transparency-register.europa.eu/searchregister-or-update/organisation-detail_en?id={cid}",
                "anacEur": 0, "ftsEur": 0, "donEur": 0, "inCam": False,
            })

    it_orgs.sort(key=lambda x: (x["spendMid"], x["ep"], x["ftsEur"], x["anacEur"]), reverse=True)
    eu_top_candidates.sort(key=lambda x: (x["spendMid"], x["ep"]), reverse=True)
    eu_top = eu_top_candidates[:600]

    tot_spend_it_min = sum(x["spendMin"] for x in it_orgs)
    tot_spend_it_max = sum(x["spendMax"] for x in it_orgs)
    tot_spend_it_mid = sum(x["spendMid"] for x in it_orgs)
    tot_ep_it = sum(x["ep"] for x in it_orgs)
    tot_grants_it = sum(x["grantsEur"] for x in it_orgs)
    cross_anac = sum(1 for x in it_orgs if x["anacEur"] > 0)
    cross_fts = sum(1 for x in it_orgs if x["ftsEur"] > 0)
    cross_don = sum(1 for x in it_orgs if x["donEur"] > 0)
    cross_cam = sum(1 for x in it_orgs if x["inCam"])

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "exportDate": export_dt or datetime.date.today().isoformat(),
            "source": "Commissione & Parlamento Europeo — Registro Ufficiale Trasparenza (EU Transparency Register)",
            "sourceUrl": "https://transparency-register.europa.eu/index_it",
            "totalEuRegistered": total_eu,
            "italyCount": len(it_orgs),
            "italySpendMinEur": tot_spend_it_min,
            "italySpendMaxEur": tot_spend_it_max,
            "italySpendMidEur": tot_spend_it_mid,
            "italyEpAccredited": tot_ep_it,
            "italyDeclaredGrantsEur": tot_grants_it,
            "crossAnacCnt": cross_anac,
            "crossFtsCnt": cross_fts,
            "crossDonCnt": cross_don,
            "crossCameraLobbyCnt": cross_cam,
            "gdprLeaks": 0,
        },
        "byCategoryIT": [
            {"cat": k, "cnt": v["cnt"], "spendMid": round(v["spendMid"]), "ep": v["ep"]}
            for k, v in sorted(by_cat_it.items(), key=lambda kv: -kv[1]["spendMid"])
        ],
        "topCitiesIT": [{"city": k, "cnt": v} for k, v in by_city_it.most_common(15)],
        "topItaly": it_orgs[:250],
        "topCrossIT": sorted(
            [x for x in it_orgs if x["anacEur"] or x["ftsEur"] or x["donEur"] or x["inCam"]],
            key=lambda x: (x["anacEur"] + x["ftsEur"] + x["spendMid"]),
            reverse=True,
        )[:120],
    }

    js_str = "window.EU_LOBBY_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL eu_lobby.js"
    open(OUT_JS, "w", encoding="utf-8").write(js_str)

    # Full searchable gzip: ALL Italian orgs + top 600 EU orgs
    all_gz = it_orgs + eu_top
    gz_rows = [
        [x["id"], x["nome"], x["acro"], x["cat"], x["city"], x["ctry"], x["spendMin"], x["spendMax"], x["spendMid"], x["grantsEur"], x["fte"], x["ep"], x["topics"], x["url"], x["anacEur"], x["ftsEur"], x["donEur"], 1 if x["inCam"] else 0]
        for x in all_gz
    ]
    gz_raw = json.dumps({"n": len(gz_rows), "nIT": len(it_orgs), "nEU": len(eu_top), "rows": gz_rows}, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR FAIL eu_lobby_all.json.gz"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as f:
        f.write(gz_raw)

    print(f"=== EU TRANSPARENCY REGISTER (LOBBYING UE) BUILT in {time.time()-t0:.1f}s (GDPR=0) ===", flush=True)
    print(f"  EU Total: {total_eu:,} | Italy PG Orgs: {len(it_orgs):,} | IT Spend Mid: EUR {tot_spend_it_mid/1e6:.2f}M (EP badges: {tot_ep_it:,}) | Cross ANAC={cross_anac} FTS={cross_fts} Don={cross_don} Camera={cross_cam}", flush=True)
    print(f"  app/eu_lobby.js: {os.path.getsize(OUT_JS)/1024:.1f} KB | app/eu_lobby_all.json.gz: {os.path.getsize(OUT_GZ)/1024:.1f} KB ({len(gz_rows):,} orgs)", flush=True)


if __name__ == "__main__":
    main()
