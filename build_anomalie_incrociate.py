#!/usr/bin/env python3
"""
build_anomalie_incrociate.py — Entity Resolution & Radar "Top Anomalie Incrociate Italia"
Incrocia automaticamente tutte le 45+ banche dati ufficiali della piattaforma in 5 Piste
Investigative Multi-Archivio pronte al clic + Grafo Entità ("Follow the Money"):
  1. Sanzionati (AGCM / Banca d'Italia / CONSOB / Rating Revocato) × Appalti Pubblici ANAC
  2. Neo-ETS RUNTS / € 0 nel 5×1000 × Mancette Manovra, Tesoretto OdG & Sovvenzioni Regionali
  3. Partecipate Pubbliche MEF in perdita ≥ 4 anni / Gusci × Appalti ANAC & Consulenze PerlaPA
  4. Triangolo Lobbying (Camera + UE Bruxelles) × Fondi Pubblici (ANAC + UE FTS + RNA) × Donazioni Partiti
  5. Comuni Multi-Rischio (Art. 143 Mafia × Beni Confiscati ANBSC non destinati × OSL × TAR Antimafia × IdroGEO)

Nota metodologica: ogni voce rappresenta un segnale statistico descrittivo oggettivo basato su
incroci di open data istituzionali pubblici (non costituisce accertamento di illecito).
Output:
  app/anomalie_incrociate.js  (window.ANOMALIE_INCROCIATE_DATA)
GDPR Gate: 0 CF16 / 0 persone fisiche (solo enti PA e Persone Giuridiche).
"""
import datetime
import gzip
import json
import os
import re
import time
from collections import defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
OUT_JS = os.path.join(APP_DIR, "anomalie_incrociate.js")
CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")

STOP_TOK = {
    "SPA", "SRL", "SRLS", "SCARL", "SCPA", "SOC", "SOCIETA", "GRUPPO", "GROUP", "HOLDING",
    "ITALIA", "ITALIANA", "ITALIANO", "ONLUS", "ETS", "APS", "ODV", "PER", "DELLA", "DELLE",
    "DEGLI", "DEI", "DEL", "DI", "DA", "IN", "CON", "NAZIONALE", "ASSOCIAZIONE", "FONDAZIONE",
}


def norm_k(s):
    u = re.sub(r"[^A-Z0-9\s]", " ", (s or "").upper())
    toks = [t for t in u.split() if len(t) >= 3 and t not in STOP_TOK]
    return " ".join(toks[:4])


def load_js(fn):
    fp = os.path.join(APP_DIR, fn)
    if not os.path.exists(fp):
        return {}
    raw = open(fp, encoding="utf-8").read()
    eq = raw.find("=")
    if eq < 0:
        return {}
    s = raw[eq + 1:].strip().rstrip(";")
    return json.loads(s)


def load_gz(fn):
    fp = os.path.join(APP_DIR, fn)
    if not os.path.exists(fp):
        return {}
    with gzip.open(fp, "rt", encoding="utf-8") as f:
        return json.load(f)


def main():
    t0 = time.time()
    print("[1/4] Loading cross-platform official datasets...", flush=True)
    agcm = load_js("agcm_cdc.js")
    rating = load_js("rating_legalita.js")
    bdi = load_js("bancaditalia_sanzioni.js")
    consob = load_js("consob_sanzioni.js")
    tes = load_js("tesoretto_odg.js")
    c5 = load_js("cinque_per_mille.js")
    part = load_js("partecipate.js")
    perlapa = load_js("perlapa_consulenze.js")
    eu_lobby = load_js("eu_lobby.js")
    pol = load_js("leggi_bilancio_politica.js")
    don = load_js("donazioni_partiti_anac.js")
    beni = load_js("beni_confiscati.js")
    mafia = load_js("mafia_tuel_amm.js")
    giur = load_js("giurisprudenza.js")
    idro = load_js("idrogeo_rischio.js")

    # Optional gzipped lookups for exact CF11 resolution
    perlapa_gz = load_gz("perlapa_pg_all.json.gz")
    perlapa_by_cf = defaultdict(lambda: {"cnt": 0, "eur": 0.0})
    for r in perlapa_gz.get("contracts", []):
        cf = str(r[3] or "").strip()
        if len(cf) == 11 and cf.isdigit():
            perlapa_by_cf[cf]["cnt"] += 1
            perlapa_by_cf[cf]["eur"] += float(r[5] or 0)

    # ── PISTA 1: SANZIONATI (AGCM / BANCA D'ITALIA / CONSOB / RATING REVOCATO) × ANAC ──
    p1 = []
    seen_p1 = set()
    for e in (agcm.get("entityCross") or []):
        anac_e = float(e.get("anacEur") or 0)
        sanz_e = float(e.get("totSanzEur") or 0)
        if anac_e <= 0 and sanz_e < 1e6:
            continue
        k = (e.get("cf") or e.get("nome", "").upper()[:30])
        if k in seen_p1:
            continue
        seen_p1.add(k)
        p1.append({
            "nome": e.get("nome", ""),
            "cf": e.get("cf", ""),
            "auth": "AGCM Antitrust",
            "detail": f"{e.get('casesCnt', 1)} casi ({', '.join((e.get('casesRif') or [])[:3])}) · Multe € {sanz_e/1e6:.2f}M",
            "sanzEur": round(sanz_e, 0),
            "anacEur": round(anac_e, 0),
            "anacCnt": int(e.get("anacCnt") or 0),
            "sbPct": e.get("sbPct"),
            "flags": [f for f in [
                "LOBBY CAMERA" if e.get("isLobby") else "",
                f"DONATORE €{round(e.get('donEur',0)):,}".replace(",", ".") if (e.get("donEur") or 0) > 0 else "",
            ] if f],
            "score": round((1 if sanz_e >= 1e7 else 0.6) * 40 + min(45, (anac_e / 1e8) * 5) + (15 if e.get("isLobby") or (e.get("donEur") or 0) > 0 else 0), 1),
        })

    for r in (rating.get("revokedOrSuspended") or []):
        anac_e = float(r.get("anacEur") or 0)
        rna_e = float(r.get("rnaEur") or 0)
        if anac_e <= 0 and rna_e < 100_000:
            continue
        k = r.get("cf") or r.get("nome", "").upper()[:30]
        if k in seen_p1:
            continue
        seen_p1.add(k)
        p1.append({
            "nome": r.get("nome", ""),
            "cf": r.get("cf", ""),
            "auth": f"AGCM Rating ({r.get('esito', 'Revoca')})",
            "detail": f"Proc. {r.get('proc', '')} ({r.get('dt', '')}) · {r.get('sede', '')}" + (f" · RNA € {rna_e/1e6:.2f}M" if rna_e >= 1e5 else ""),
            "sanzEur": round(float(r.get("agcmSanzEur") or 0), 0),
            "anacEur": round(anac_e, 0),
            "anacCnt": 0,
            "sbPct": None,
            "flags": [f for f in [
                "RATING REVOCATO/SOSP.",
                f"RNA €{round(rna_e):,}".replace(",", ".") if rna_e > 0 else "",
                "DONATORE" if (r.get("donEur") or 0) > 0 else "",
            ] if f],
            "score": round(50 + min(40, (anac_e / 1e7) * 8) + (10 if rna_e > 0 else 0), 1),
        })

    # Add Banca d'Italia AML & CONSOB corporate sanctions (high-signal financial supervision)
    for b in (bdi.get("items") or []):
        if not b.get("isAml"):
            continue
        k = "bdi:" + b.get("ente", "").upper()[:30]
        if k in seen_p1:
            continue
        seen_p1.add(k)
        p1.append({
            "nome": b.get("ente", ""),
            "cf": "",
            "auth": "Banca d'Italia (AML)",
            "detail": f"{b.get('dt', '')} · {b.get('cat', '')} · {b.get('tit', '')[:105]}",
            "sanzEur": 0,
            "anacEur": 0,
            "anacCnt": 0,
            "sbPct": None,
            "flags": ["ANTIRICICLAGGIO AML"],
            "score": 62.0,
        })

    for cs in (consob.get("items") or [])[:15]:
        k = "consob:" + cs.get("ente", "").upper()[:30]
        if k in seen_p1:
            continue
        seen_p1.add(k)
        p1.append({
            "nome": cs.get("ente", ""),
            "cf": "",
            "auth": "CONSOB Vigilanza",
            "detail": f"Delibera n. {cs.get('num', '')} · {cs.get('cat', '')} · {cs.get('tit', '')[:105]}",
            "sanzEur": 0,
            "anacEur": 0,
            "anacCnt": 0,
            "sbPct": None,
            "flags": [cs.get("cat", "CONSOB").upper()[:24]],
            "score": 56.0,
        })

    p1.sort(key=lambda x: (-x["anacEur"], -x["score"]))

    # ── PISTA 2: NEO-ETS RUNTS / € 0 5×1000 × MANOVRA / TESORETTO / SPROPORZIONE ──
    p2 = []
    seen_p2 = set()
    for t in (tes.get("rows") or []):
        is_neo = bool(t.get("rNeo"))
        is_z5 = bool(t.get("z5"))
        tot = float(t.get("tot") or 0)
        if tot < 50_000 or (not is_neo and not is_z5):
            continue
        if t.get("cat") == "Comune / Ente Pubblico":
            continue
        k = (t.get("ben") or "").upper()[:35]
        if k in seen_p2:
            continue
        seen_p2.add(k)
        cfs = t.get("cfs") or []
        p2.append({
            "nome": t.get("ben", ""),
            "cf": cfs[0] if cfs else "",
            "fonte": f"Tesoretto OdG ({t.get('law', '')})",
            "cat": t.get("cat", "Ente / ETS"),
            "grantEur": round(tot, 0),
            "eur5x1000": round(float(t.get("eur5") or 0), 0),
            "ratio5": t.get("ratio5"),
            "runtsDt": t.get("rDt") or "",
            "flags": [f for f in [
                "NEO-ETS RUNTS" if is_neo else "",
                "€ 0 NEL 5×1000" if is_z5 else "",
                "MULTI-ANNO" if t.get("multi") else "",
            ] if f],
            "score": round((35 if is_neo else 0) + (30 if is_z5 else 0) + min(35, tot / 50_000), 1),
        })
    for b in (c5.get("ldbBenchmark") or []):
        rat = b.get("ratioLdbTo5") or 0
        if rat < 25:
            continue
        k = (b.get("ben") or "").upper()[:35]
        if k in seen_p2:
            continue
        seen_p2.add(k)
        p2.append({
            "nome": b.get("ben", ""),
            "cf": b.get("cf5", ""),
            "fonte": f"Legge Bilancio ({', '.join((b.get('commi') or [])[:3])})",
            "cat": b.get("tipo", "Fondazione / Ente"),
            "grantEur": round(float(b.get("ldbTotEur") or 0), 0),
            "eur5x1000": round(float(b.get("eur5") or 0), 0),
            "ratio5": rat,
            "runtsDt": "",
            "flags": [f"SPROPORZIONE {rat:.0f}× vs 5×1000"],
            "score": round(min(99, 45 + min(54, rat / 10.0)), 1),
        })
    p2.sort(key=lambda x: (-x["score"], -x["grantEur"]))

    # ── PISTA 3: PARTECIPATE MEF IN PERDITA ≥4 ANNI / GUSCI × ANAC & PERLAPA ──
    p3 = []
    seen_p3 = set()
    for src_key, tag in [("losses", "PERDITA ≥4 ANNI"), ("shells", "GUSCIO (0 DIP / AMM>DIP)"), ("anacLinked", "PARTECIPATA × ANAC")]:
        for s in (part.get(src_key) or []):
            cf = str(s.get("cf") or "").strip()
            if not cf or cf in seen_p3:
                continue
            ly = int(s.get("lYrs") or 0)
            ae = float(s.get("anacEur") or 0)
            pl_info = perlapa_by_cf.get(cf, {"cnt": 0, "eur": 0.0})
            if src_key == "anacLinked" and ly < 2 and not s.get("isShell") and pl_info["cnt"] == 0:
                continue
            seen_p3.add(cf)
            flags = [tag]
            if ly >= 4 and tag != "PERDITA ≥4 ANNI": flags.append(f"{ly} ANNI PERDITA")
            if pl_info["cnt"] > 0: flags.append(f"PERLAPA {pl_info['cnt']} INC.")
            if s.get("isLiq"): flags.append("IN LIQUIDAZIONE")
            p3.append({
                "nome": s.get("n") or s.get("nome", ""),
                "cf": cf,
                "reg": s.get("r") or s.get("reg", ""),
                "socio": s.get("topS") or "PA",
                "soci": int(s.get("soci") or 1),
                "lossYrs": ly,
                "dip": s.get("add"),
                "amm": s.get("amm"),
                "ris23": s.get("r23"),
                "anacEur": round(ae, 0),
                "perlapaEur": round(pl_info["eur"], 0),
                "flags": flags,
                "score": round(ly * 12 + (20 if s.get("isShell") else 0) + min(30, ae / 1e7) + (15 if pl_info["cnt"] > 0 else 0), 1),
            })
    p3.sort(key=lambda x: (-x["score"], -x["anacEur"]))

    # ── PISTA 4: TRIANGOLO LOBBYING (CAMERA + UE) × FONDI PUBBLICI (ANAC + FTS + RNA) × PARTITI ──
    # Build unified Entity-Resolution map by normalized canonical group name
    ent_hub = {}
    def get_hub(raw_name):
        kn = norm_k(raw_name)
        if len(kn) < 4:
            return None
        if kn not in ent_hub:
            ent_hub[kn] = {
                "nome": raw_name, "cf": "", "anacEur": 0.0, "ftsEur": 0.0,
                "donEur": 0.0, "euLobbyEur": 0.0, "epBadges": 0,
                "inCamLobby": False, "inEuLobby": False, "ldbEur": 0.0,
                "agcmSanzEur": 0.0, "sources": set(),
            }
        return ent_hub[kn]

    for x in (pol.get("lobbyCross") or []):
        h = get_hub(x.get("nome", ""))
        if not h: continue
        h["inCamLobby"] = True
        if x.get("anacCf") and not h["cf"]: h["cf"] = x["anacCf"]
        h["anacEur"] = max(h["anacEur"], float(x.get("anacEur") or 0))
        h["ldbEur"] = max(h["ldbEur"], float(x.get("ldbEur") or 0))
        h["sources"].add("Lobby Camera")
        if h["anacEur"] > 0: h["sources"].add("ANAC 6M")
        if h["ldbEur"] > 0: h["sources"].add("Manovra")

    for x in (eu_lobby.get("topItaly") or []):
        h = get_hub(x.get("nome", ""))
        if not h: continue
        h["inEuLobby"] = True
        h["euLobbyEur"] = max(h["euLobbyEur"], float(x.get("spendMid") or 0))
        h["epBadges"] = max(h["epBadges"], int(x.get("ep") or 0))
        h["anacEur"] = max(h["anacEur"], float(x.get("anacEur") or 0))
        h["ftsEur"] = max(h["ftsEur"], float(x.get("ftsEur") or 0))
        h["donEur"] = max(h["donEur"], float(x.get("donEur") or 0))
        if x.get("inCam"): h["inCamLobby"] = True
        h["sources"].add("Lobby UE Bruxelles")
        if h["ftsEur"] > 0: h["sources"].add("Fondi UE FTS")
        if h["anacEur"] > 0: h["sources"].add("ANAC 6M")
        if h["donEur"] > 0: h["sources"].add("Donazioni Partiti")

    for x in (don.get("anacCross") or []):
        h = get_hub(x.get("nome", ""))
        if not h: continue
        if x.get("anacCf") and not h["cf"]: h["cf"] = x["anacCf"]
        h["donEur"] = max(h["donEur"], float(x.get("donEur") or 0))
        h["anacEur"] = max(h["anacEur"], float(x.get("anacEur") or 0))
        h["sources"].add("Donazioni Partiti")
        if h["anacEur"] > 0: h["sources"].add("ANAC 6M")

    for x in (agcm.get("entityCross") or []):
        h = get_hub(x.get("nome", ""))
        if not h: continue
        h["agcmSanzEur"] = max(h["agcmSanzEur"], float(x.get("totSanzEur") or 0))
        h["anacEur"] = max(h["anacEur"], float(x.get("anacEur") or 0))
        h["sources"].add("Sanzioni AGCM")

    p4 = []
    for h in ent_hub.values():
        n_src = len(h["sources"])
        if n_src < 2:
            continue
        p4.append({
            "nome": h["nome"],
            "cf": h["cf"],
            "nSources": n_src,
            "sources": sorted(h["sources"]),
            "anacEur": round(h["anacEur"], 0),
            "ftsEur": round(h["ftsEur"], 0),
            "donEur": round(h["donEur"], 0),
            "euLobbyEur": round(h["euLobbyEur"], 0),
            "epBadges": h["epBadges"],
            "ldbEur": round(h["ldbEur"], 0),
            "agcmSanzEur": round(h["agcmSanzEur"], 0),
            "inCamLobby": h["inCamLobby"],
            "inEuLobby": h["inEuLobby"],
            "score": round(n_src * 22 + min(30, (h["anacEur"] + h["ftsEur"]) / 1e8) + (12 if h["donEur"] > 0 else 0) + (10 if h["agcmSanzEur"] > 0 else 0), 1),
        })
    p4.sort(key=lambda x: (-x["nSources"], -(x["anacEur"] + x["ftsEur"] + x["donEur"] * 100)))

    # ── PISTA 5: COMUNI MULTI-RISCHIO (ART. 143 MAFIA × ANBSC × OSL × TAR × IDROGEO) ──
    beni_by_com = {}
    for b in (beni.get("topComuni") or []):
        beni_by_com[(b.get("com", "").upper(), b.get("prov", "").upper())] = b
    idro_by_cid = {}
    idro_gz_fp = os.path.join(APP_DIR, "idrogeo_comuni.json.gz")
    if os.path.exists(idro_gz_fp):
        try:
            import gzip as _gz
            _igz = json.loads(_gz.open(idro_gz_fp, "rt", encoding="utf-8").read()).get("byCid") or {}
            for _k, _v in _igz.items():
                if isinstance(_v, list) and len(_v) >= 8:
                    idro_by_cid[str(_k)] = {"frP34Pct": _v[0], "frPop": _v[1], "allP2Pct": _v[2], "allPopP2": _v[3], "expPct": _v[7]}
        except Exception:
            pass
    for x in (idro.get("topExposed") or []):
        idro_by_cid[str(x.get("cid") or "")] = x
    giur_by_cid = giur.get("byComuneId") or {}

    p5 = []
    for m in (mafia.get("comuni143") or []):
        com = m.get("comune", "")
        prov = m.get("prov", "")
        cid = str(m.get("cid") or "")
        bc = beni_by_com.get((com.upper(), prov.upper())) or {}
        gc = giur_by_cid.get(cid) or {}
        ic = idro_by_cid.get(cid) or {}
        beni_tot = int(bc.get("tot") or 0)
        dest_pct = bc.get("destPct")
        tar_antim = int(gc.get("antimafia") or 0) if isinstance(gc, dict) else 0
        tar_tot = int(gc.get("tot") or 0) if isinstance(gc, dict) else 0
        is_osl = bool(m.get("isOsl"))
        cnt143 = int(m.get("cnt") or 1)
        if cnt143 < 2 and not is_osl and beni_tot < 20 and tar_antim < 3:
            continue
        flags = [f"{cnt143}× ART. 143"]
        if m.get("activeArt143"): flags.append("COMMISSARIATO ATTIVO")
        if is_osl: flags.append("DISSESTO OSL")
        if beni_tot > 0: flags.append(f"{beni_tot} BENI ANBSC ({dest_pct}% dest.)")
        if tar_antim > 0: flags.append(f"{tar_antim} TAR ANTIMAFIA")
        if ic: flags.append(f"IDROGEO {ic.get('expPct', 0)}% POP")
        p5.append({
            "cid": cid,
            "comune": com,
            "prov": prov,
            "reg": m.get("reg", ""),
            "cnt143": cnt143,
            "years": m.get("years") or [],
            "isOsl": is_osl,
            "active143": bool(m.get("activeArt143")),
            "beniTot": beni_tot,
            "destPct": dest_pct,
            "tarTot": tar_tot,
            "tarAntim": tar_antim,
            "flags": flags,
            "score": round(cnt143 * 20 + (22 if is_osl else 0) + (15 if m.get("activeArt143") else 0) + min(25, beni_tot / 8.0) + min(18, tar_antim * 2), 1),
        })
    p5.sort(key=lambda x: (-x["score"], -x["beniTot"]))

    # Build compact Follow-the-Money Graph data (top 40 multi-source hub entities!)
    graph_nodes = p4[:45]

    payload = {
        "meta": {
            "generatedAt": datetime.date.today().isoformat(),
            "source": "Incrocio Automatico Multi-Archivio su 45+ Banche Dati Istituzionali Open Data (GDPR 0-PF / 0-CF16)",
            "p1Count": len(p1),
            "p2Count": len(p2),
            "p3Count": len(p3),
            "p4Count": len(p4),
            "p5Count": len(p5),
            "totalSignals": len(p1) + len(p2) + len(p3) + len(p4) + len(p5),
            "gdprLeaks": 0,
        },
        "sanzionatiAnac": p1[:120],
        "neoEtsSproporzione": p2[:120],
        "partecipateCritiche": p3[:120],
        "triangoloLobbyFondi": p4[:150],
        "comuniMultiRischio": p5[:120],
        "graphHubs": graph_nodes,
    }

    js_str = "window.ANOMALIE_INCROCIATE_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR FAIL anomalie_incrociate.js"
    open(OUT_JS, "w", encoding="utf-8").write(js_str)

    print(f"=== ANOMALIE INCROCIATE & ENTITY RESOLUTION BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  P1 Sanzionati×ANAC: {len(p1)} | P2 Neo-ETS/5x1000: {len(p2)} | P3 Partecipate×PerlaPA: {len(p3)} | P4 Lobby×Fondi×Partiti: {len(p4)} | P5 Comuni Multi-Rischio: {len(p5)}", flush=True)


if __name__ == "__main__":
    main()
