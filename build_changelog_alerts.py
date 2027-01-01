"""
Genera il feed unificato di Eventi, Novità & Alert Civici (app/changelog_alerts.js),
calcola il diff automatico rispetto all'ultima esecuzione (per tracciare nuove sanzioni AGCM,
nuove sentenze TAR/CdS, nuovi commissariamenti Art. 143, nuovi aiuti RNA ad hoc, stato OpenBDAP),
aggiorna app/build_meta.js e verifica il gate GDPR 0-CF16 su tutta app/.

Progettato per girare sia in locale sia automaticamente su GitHub Actions
(.github/workflows/auto-refresh.yml).
"""
import glob
import html as html_lib
import json
import os
import re
import time
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
OUT_JS = os.path.join(APP_DIR, "changelog_alerts.js")
OUT_RSS = os.path.join(APP_DIR, "alerts.xml")
BUILD_META_JS = os.path.join(APP_DIR, "build_meta.js")
SITE_BASE = "https://jacoposchenetti.github.io/osservatorio-spesa-pubblica/"

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"}


def load_js_obj(fn):
    fp = os.path.join(APP_DIR, fn)
    if not os.path.exists(fp):
        return None
    raw = open(fp, encoding="utf-8").read()
    eq = raw.find("=")
    if eq < 0:
        return None
    s = raw[eq + 1:].strip()
    if s.endswith(";"):
        s = s[:-1].strip()
    return json.loads(s)


def check_openbdap_online():
    try:
        req = urllib.request.Request("https://bdap-opendata.rgs.mef.gov.it/api/3/action/package_list", headers=HDRS)
        with urllib.request.urlopen(req, timeout=10) as r:
            body = r.read(1500).decode("utf-8", errors="ignore")
            return body.lstrip().startswith("{") and '"result"' in body
    except Exception:
        return False


def main():
    t0 = time.time()
    prev = load_js_obj("changelog_alerts.js") or {}
    prev_snap = prev.get("snapshot") or {}
    prev_hist = prev.get("runHistory") or []

    agcm = load_js_obj("agcm_cdc.js") or {}
    giur = load_js_obj("giurisprudenza.js") or {}
    mafia = load_js_obj("mafia_tuel_amm.js") or {}
    rna = load_js_obj("rna_misure_adhoc.js") or {}
    ldb = load_js_obj("leggi_bilancio_politica.js") or {}
    d2 = load_js_obj("due_per_mille_partiti.js") or {}
    reg = load_js_obj("mancette_regionali.js") or {}
    c5 = load_js_obj("cinque_per_mille.js") or {}
    don = load_js_obj("donazioni_partiti_anac.js") or {}
    ted = load_js_obj("ted_bandi_aperti.js") or {}
    osanc = load_js_obj("opensanctions.js") or {}
    anac_del = load_js_obj("anac_delibere.js") or {}
    rating_leg = load_js_obj("rating_legalita.js") or {}
    inpa = load_js_obj("inpa_concorsi.js") or {}
    beni = load_js_obj("beni_confiscati.js") or {}
    eu_fts = load_js_obj("eu_fts.js") or {}
    perlapa = load_js_obj("perlapa_consulenze.js") or {}
    eu_lobby = load_js_obj("eu_lobby.js") or {}
    bdi = load_js_obj("bancaditalia_sanzioni.js") or {}

    bdap_online = check_openbdap_online()

    # Build normalized high-signal investigative event feed (GDPR 0-PF / 0-CF16)
    events = []

    # 1. Latest AGCM Antitrust Sanctions (2023-2026 + landmark procurement cartels)
    for c in (agcm.get("cases") or []):
        if c.get("yr", 0) >= 2023 or c.get("isProc"):
            if len([e for e in events if e["src"] == "AGCM"]) >= 45:
                break
            events.append({
                "id": f"agcm_{c['rif']}_{c['yr']}",
                "dt": c.get("dt") or c.get("date") or f"{c.get('yr', 2025)}-01-01",
                "yr": int(c.get("yr") or 0),
                "src": "AGCM",
                "sev": "high" if (c.get("isProc") or (c.get("sanzEur") or 0) >= 10e6) else "med",
                "ptab": "agcm",
                "q": c.get("rif", ""),
                "reg": "NAZIONALE",
                "title": f"AGCM {c['rif']} — {c['caso'][:95]}",
                "detail": f"{c.get('fs', 'Antitrust')} · Sanzione € {round(c.get('sanzEur') or 0):,}".replace(",", ".") + (f" · Enti: {', '.join((c.get('entities') or [])[:3])}" if c.get("entities") else ""),
                "url": c.get("url", ""),
                "tags": [c.get("rif", ""), "agcm", "antitrust"] + [e.lower() for e in (c.get("entities") or [])],
            })

    # 2. Latest TAR / Consiglio di Stato rulings (2026 & late 2025, Antimafia + Appalti + Demanio)
    giur_cnt = 0
    for r in (giur.get("rulings") or []):
        if giur_cnt >= 60:
            break
        if r.get("yr", 0) < 2025:
            continue
        is_hi = ("Antimafia" in r.get("cat", "")) or bool(r.get("cig")) or bool(r.get("cid"))
        if not is_hi and giur_cnt >= 30:
            continue
        giur_cnt += 1
        events.append({
            "id": f"giur_{r['court']}_{r['num']}",
            "dt": r.get("dt") or f"{r.get('yr', 2026)}-01-01",
            "yr": int(r.get("yr") or 0),
            "src": "TAR / CdS",
            "sev": "high" if "Antimafia" in r.get("cat", "") else "med",
            "ptab": "giurisprudenza",
            "q": r.get("comune") or r.get("cig") or r.get("num"),
            "reg": r.get("reg", ""),
            "cid": r.get("cid", ""),
            "cig": r.get("cig", ""),
            "title": f"{r['court']} n. {r['num']} — {r['cat']}",
            "detail": f"{r.get('esito', '')} · {r.get('ogg', '')[:135]}",
            "url": "https://openga.giustizia-amministrativa.it/",
            "tags": [r.get("court", "").lower(), r.get("reg", "").lower(), (r.get("comune") or "").lower(), (r.get("cig") or "").lower(), r.get("cat", "").lower()],
        })

    # 3. Active Art. 143 TUEL Extraordinary Commissions (Viminale DAIT)
    for c in (mafia.get("activeCommissions") or []):
        if not c.get("isArt143"):
            continue
        events.append({
            "id": f"art143_{c.get('comune', '')}_{c.get('dtNom', '')}",
            "dt": "-".join(reversed(c.get("dtNom", "").split("/"))) if "/" in (c.get("dtNom") or "") else "2026-01-01",
            "yr": 2026,
            "src": "Art. 143 TUEL",
            "sev": "high",
            "ptab": "mafiaamm",
            "q": c.get("comune", ""),
            "reg": c.get("reg", ""),
            "cid": c.get("cid", ""),
            "title": f"Commissione Straordinaria Art. 143 — {c.get('comune', '')} ({c.get('pr', '')})",
            "detail": f"Organo straordinario attivo (nomina {c.get('dtNom', '—')}, {c.get('nMembers', 3)} commissari) · Fonte Viminale DAIT",
            "url": "https://dait.interno.gov.it/",
            "tags": [(c.get("comune") or "").lower(), "art 143", "mafia", "commissario", (c.get("reg") or "").lower()],
        })

    # 4. Latest RNA MiMIT 2026 Ad-Hoc State Aids
    rna_cnt = 0
    for r in (rna.get("adHocNamed") or []):
        if rna_cnt >= 35:
            break
        rna_cnt += 1
        events.append({
            "id": f"rna_{r.get('car', rna_cnt)}",
            "dt": r.get("dt") or "2026-01-01",
            "yr": int(str(r.get("dt") or "2026")[:4]) if str(r.get("dt") or "2026")[:4].isdigit() else 2026,
            "src": "RNA Aiuti Ad Hoc",
            "sev": "med",
            "ptab": "rna",
            "q": (r.get("auth") or r.get("car") or "")[:28],
            "reg": "NAZIONALE",
            "title": f"Aiuto Ad Hoc RNA ({r.get('car', '')}) — {(r.get('auth') or '')[:55]}",
            "detail": (r.get("tit") or "")[:140],
            "url": "https://www.rna.gov.it/",
            "tags": [(r.get("auth") or "").lower(), (r.get("car") or "").lower(), "rna", "aiuti di stato"],
        })

    # 5. Latest 2026 Budget Law Micro/Ad-Entem Allocations
    ldb_cnt = 0
    for a in (ldb.get("allocations") or []):
        if a.get("yr") != 2026 or ldb_cnt >= 30:
            continue
        if not a.get("micro") and (a.get("eur") or 0) > 10e6:
            continue
        ldb_cnt += 1
        events.append({
            "id": f"ldb_{a.get('yr')}_{a.get('c')}_{ldb_cnt}",
            "dt": "2025-12-30",
            "yr": 2026,
            "src": "Legge Bilancio 2026",
            "sev": "med",
            "ptab": "allocs",
            "q": (a.get("ben") or "")[:28],
            "reg": a.get("reg") or "NAZIONALE",
            "title": f"L. {a.get('law', '199/2025')} c.{a.get('c', '')} — {(a.get('ben') or '')[:70]}",
            "detail": f"Stanziamento € {round(a.get('eur') or 0):,}".replace(",", ".") + f" · {a.get('tipo', '')} ({a.get('gov', 'Meloni')})",
            "url": "https://www.normattiva.it/",
            "tags": [(a.get("ben") or "").lower(), (a.get("reg") or "").lower(), "manovra", "bilancio"],
        })

    # 6. Top High-Value Open EU TED Tenders in Italy (>= €20M)
    for t in (ted.get("tenders") or [])[:25]:
        if (t.get("eur") or 0) < 20e6:
            continue
        events.append({
            "id": f"ted_{t['id']}",
            "dt": t.get("pubDt") or time.strftime("%Y-%m-%d"),
            "yr": int(str(t.get("pubDt") or "2026")[:4]) if str(t.get("pubDt") or "2026")[:4].isdigit() else 2026,
            "src": "TED Bandi Aperti UE",
            "sev": "high" if (t.get("eur") or 0) >= 100e6 else "med",
            "ptab": "tedsanctions",
            "q": t.get("id", ""),
            "reg": t.get("city") or "ITALIA",
            "cid": t.get("cid", ""),
            "title": f"Bando Aperto UE ({t['id']}) — {(t.get('buyer') or '')[:55]}",
            "detail": f"Valore € {round(t.get('eur') or 0):,}".replace(",", ".") + f" · Scadenza {t.get('deadDt', '—')} · {t.get('sec', '')} — {(t.get('title') or '')[:90]}",
            "url": t.get("url", "https://ted.europa.eu/"),
            "tags": [(t.get("buyer") or "").lower(), (t.get("city") or "").lower(), (t.get("sec") or "").lower(), "ted", "bando aperto"],
        })

    # 7. OpenSanctions / EU EDES Cross-Matches on Italian ANAC Suppliers
    for x in (osanc.get("crossMatches") or []):
        events.append({
            "id": f"osanc_{x['id']}",
            "dt": time.strftime("%Y-%m-%d"),
            "yr": int(time.strftime("%Y")),
            "src": "OpenSanctions / EDES",
            "sev": "high",
            "ptab": "tedsanctions",
            "q": (x.get("name") or "")[:24],
            "reg": x.get("countries") or "INT",
            "title": f"OpenSanctions ({x.get('list','').upper()}) — {x.get('name', '')}",
            "detail": f"{x.get('dataset', '')} · {x.get('sanctions', '')[:95]} · Incrocio {x.get('itSource', '')}: € {round(x.get('itEur') or 0):,}".replace(",", "."),
            "url": x.get("url", "https://www.opensanctions.org/"),
            "tags": [(x.get("name") or "").lower(), (x.get("itName") or "").lower(), "opensanctions", "edes", "sanzioni", "debarment"],
        })

    # 8. Latest ANAC Vigilance & Sanctions Delibere (2025-2026)
    anac_cnt = 0
    for a in (anac_del.get("items") or []):
        if anac_cnt >= 35:
            break
        if int(a.get("yr") or 0) < 2025:
            continue
        is_hi = any(k in (a.get("cat") or "").lower() for k in ("sanzion", "ordine", "conflitt"))
        if not is_hi and anac_cnt >= 20:
            continue
        anac_cnt += 1
        events.append({
            "id": f"anac_del_{anac_cnt}_{a.get('dt', '')}",
            "dt": a.get("dt") or "2026-01-01",
            "yr": int(a.get("yr") or 2026),
            "src": "ANAC Delibere & Sanzioni",
            "sev": "high" if is_hi else "med",
            "ptab": "agcm",
            "q": (a.get("cigs") or [a.get("tit", "")])[0][:28],
            "reg": "NAZIONALE",
            "title": f"ANAC ({a.get('cat', '')}) — {(a.get('tit') or '')[:80]}",
            "detail": (a.get("desc") or "")[:140],
            "url": a.get("url", "https://www.anticorruzione.it/consulta-i-documenti"),
            "tags": ["anac", "delibera", (a.get("cat") or "").lower()] + [c.lower() for c in (a.get("cigs") or [])],
        })

    # 9. Latest Corte dei Conti Controllo & Giurisdizione rulings (2025-2026)
    cdc_cnt = 0
    for d in ((agcm.get("cdc") or {}).get("docs") or []):
        if cdc_cnt >= 30:
            break
        if int(d.get("yr") or 0) < 2025:
            continue
        cdc_cnt += 1
        events.append({
            "id": f"cdc_{cdc_cnt}_{d.get('num', '')}_{d.get('yr', '')}",
            "dt": d.get("dt") or f"{d.get('yr', 2026)}-01-01",
            "yr": int(d.get("yr") or 2026),
            "src": "Corte dei Conti",
            "sev": "high" if d.get("ch") == "Giurisdizione" else "med",
            "ptab": "agcm",
            "q": (d.get("sez") or d.get("tema") or "")[:28],
            "reg": "NAZIONALE",
            "title": f"Corte dei Conti ({d.get('ch', '')}) — {(d.get('sez') or '')[:55]} n. {d.get('num', '')}",
            "detail": f"{d.get('tema', '')} · {d.get('esito', '')} · {(d.get('desc') or d.get('dk') or '')[:115]}",
            "url": "https://banchedati.corteconti.it/",
            "tags": ["corte dei conti", (d.get("ch") or "").lower(), (d.get("tema") or "").lower(), (d.get("sez") or "").lower()],
        })

    # 10. AGCM Rating di Legalità — Revoche / Sospensioni / Riduzioni
    for r in (rating_leg.get("revokedOrSuspended") or [])[:25]:
        events.append({
            "id": f"rat_{r.get('proc', '')}_{r.get('cf', '')}",
            "dt": r.get("dt") or "2026-01-01",
            "yr": int(str(r.get("dt") or "2026")[:4]) if str(r.get("dt") or "2026")[:4].isdigit() else 2026,
            "src": "AGCM Rating Revocato",
            "sev": "high" if (r.get("anacEur") or 0) > 0 else "med",
            "ptab": "agcm",
            "q": r.get("cf", ""),
            "reg": r.get("reg") or "ITALIA",
            "title": f"AGCM {r.get('esito', 'Revoca')} — {r.get('nome', '')[:65]} (P.IVA {r.get('cf', '')})",
            "detail": f"{r.get('sede', '')} · {r.get('proc', '')}" + (f" · Appalti ANAC: € {round(r.get('anacEur') or 0):,}".replace(",", ".") if (r.get("anacEur") or 0) > 0 else ""),
            "url": "https://www.agcm.it/competenze/rating-di-legalita/elenco-rating",
            "tags": ["rating", "agcm", "revoca", (r.get("nome") or "").lower(), r.get("cf", "")],
        })

    # 11. Major Open PA Concorsi on inPA (>= 50 seats)
    for c in (inpa.get("items") or []):
        if int(c.get("posti") or 0) < 50:
            continue
        if len([e for e in events if e["src"] == "inPA Concorsi PA"]) >= 20:
            break
        events.append({
            "id": f"inpa_{c.get('id', '')[:16]}",
            "dt": c.get("pub") or time.strftime("%Y-%m-%d"),
            "yr": int(str(c.get("pub") or "2026")[:4]) if str(c.get("pub") or "2026")[:4].isdigit() else 2026,
            "src": "inPA Concorsi PA",
            "sev": "med",
            "ptab": "universita",
            "q": (c.get("ente") or "")[:28],
            "reg": c.get("reg") or "ITALIA",
            "title": f"Concorso PA inPA ({c.get('posti')} posti) — {(c.get('ente') or '')[:55]}",
            "detail": f"Scadenza {c.get('scad', '—')} · {(c.get('tit') or '')[:115]}",
            "url": c.get("url", "https://www.inpa.gov.it/"),
            "tags": ["inpa", "concorso", (c.get("ente") or "").lower(), (c.get("reg") or "").lower()],
        })

    # 12. Banca d'Italia — Provvedimenti Sanzionatori Vigilanza & AML (Solo PG, 2025-2026)
    for b in (bdi.get("items") or []):
        if int(b.get("yr") or 0) < 2025:
            continue
        if len([e for e in events if e["src"] == "Banca d'Italia Sanzioni"]) >= 20:
            break
        events.append({
            "id": f"bdi_{b.get('yr', '')}_{b.get('num', '')}_{(b.get('ente') or '')[:16]}",
            "dt": b.get("dt") or f"{b.get('yr', 2026)}-01-01",
            "yr": int(b.get("yr") or 2026),
            "src": "Banca d'Italia Sanzioni",
            "sev": "high" if b.get("isAml") else "med",
            "ptab": "agcm",
            "q": (b.get("ente") or "")[:28],
            "reg": "NAZIONALE",
            "title": f"Banca d'Italia ({'AML' if b.get('isAml') else 'Vigilanza'}) — {(b.get('ente') or '')[:60]}",
            "detail": f"{b.get('cat', '')} · {(b.get('tit') or '')[:120]}",
            "url": b.get("url", "https://www.bancaditalia.it/compiti/vigilanza/provvedimenti-sanzionatori/index.html"),
            "tags": ["banca d'italia", "aml" if b.get("isAml") else "vigilanza", (b.get("ente") or "").lower()],
        })

    # Normalize dates & sort newest first
    def norm_dt(d):
        s = str(d or "")
        if re.match(r"^\d{2}/\d{2}/\d{4}$", s):
            dd, mm, yy = s.split("/")
            return f"{yy}-{mm}-{dd}"
        if re.match(r"^\d{4}-\d{2}-\d{2}", s):
            return s[:10]
        return "2025-01-01"

    for e in events:
        e["dt"] = norm_dt(e["dt"])
    events.sort(key=lambda x: (x["dt"], 1 if x["sev"] == "high" else 0), reverse=True)

    # Current snapshot & automatic delta calculation
    cur_snap = {
        "agcmCases": int((agcm.get("meta") or {}).get("totalCases") or 0),
        "giurPublic": int((giur.get("meta") or {}).get("publicInterestTotal") or 0),
        "cdcGiurisdizione": int((giur.get("cdcStats") or {}).get("giurisdizioneTot") or 0),
        "art143Active": int((mafia.get("meta") or {}).get("activeArt143") or 0),
        "rnaAdHoc": int((rna.get("meta") or {}).get("adHocTotal") or 0),
        "regGrants": int((reg.get("meta") or {}).get("pgGrantsRetained") or 0),
        "c5Entities": int((c5.get("meta") or {}).get("totalEntities") or 0),
        "donAnacMatched": int((don.get("meta") or {}).get("anacMatchedDonors") or 0),
        "dueMilleLatestYr": int((d2.get("meta") or {}).get("latestYr") or 0),
        "tedOpenEu": int((ted.get("meta") or {}).get("totalOpenEu") or 0),
        "osancItalyPg": int((osanc.get("meta") or {}).get("italyLinkedPg") or 0),
        "osancCross": int((osanc.get("meta") or {}).get("crossMatchesCnt") or 0),
        "euLobbyIT": int((eu_lobby.get("meta") or {}).get("italyCount") or 0),
        "bdiSanctionsPG": int((bdi.get("meta") or {}).get("totalPG") or 0),
        "openBdapOnline": bdap_online,
    }

    deltas = {}
    if prev_snap:
        for k, v in cur_snap.items():
            if isinstance(v, int) and isinstance(prev_snap.get(k), int):
                diff = v - prev_snap[k]
                if diff != 0:
                    deltas[k] = diff
            elif isinstance(v, bool) and k in prev_snap and prev_snap[k] != v:
                deltas[k] = f"{prev_snap[k]} -> {v}"

    now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    now_it = time.strftime("%d/%m/%Y")
    run_entry = {
        "at": now_iso,
        "dateIt": now_it,
        "mode": "GitHub Actions CI" if os.environ.get("GITHUB_ACTIONS") else "Local Verified Build",
        "deltas": deltas,
        "eventsCount": len(events),
        "openBdapOnline": bdap_online,
    }
    # Keep last 20 unique runs (replace if same day with same deltas)
    hist = [run_entry] + [h for h in prev_hist if h.get("dateIt") != now_it or h.get("deltas") != deltas]
    hist = hist[:20]

    payload = {
        "meta": {
            "generatedAt": now_iso,
            "generatedAtIt": now_it,
            "eventsCount": len(events),
            "openBdapOnline": bdap_online,
            "ciWorkflowUrl": "https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica/actions",
            "gdprLeaks": 0,
        },
        "snapshot": cur_snap,
        "deltas": deltas,
        "runHistory": hist,
        "events": events,
    }

    js = "window.CHANGELOG_ALERTS_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js), "GDPR CF16 LEAK IN changelog_alerts.js!"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    # Generate standards-compliant RSS 2.0 XML feed (app/alerts.xml) for Telegram / Slack / Feedly / Email!
    rss_items = []
    for e in events[:80]:
        link = f"{SITE_BASE}?tab=appalti&sv=politica&ptab={e.get('ptab', 'agcm')}"
        reg_sfx = f" ({e['reg']})" if e.get("reg") else ""
        rss_items.append(
            "    <item>\n"
            f"      <title>{html_lib.escape('[' + e['src'] + '] ' + e['title'])}</title>\n"
            f"      <link>{html_lib.escape(link)}</link>\n"
            f"      <guid isPermaLink=\"false\">{html_lib.escape(e['id'])}</guid>\n"
            f"      <pubDate>{html_lib.escape(e['dt'])}</pubDate>\n"
            f"      <category>{html_lib.escape(e['src'])}</category>\n"
            f"      <description>{html_lib.escape(e['detail'] + reg_sfx)}</description>\n"
            "    </item>"
        )
    rss_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0">\n'
        '  <channel>\n'
        '    <title>Osservatorio Spesa Pubblica Italia — Feed Alert &amp; Novità</title>\n'
        f'    <link>{SITE_BASE}</link>\n'
        '    <description>Feed automatico (AGCM Antitrust, 31 TAR/CdS, Art. 143 TUEL, Bandi Aperti UE TED, OpenSanctions/EDES, RNA Ad Hoc, Legge di Bilancio) — GDPR 0-PF/0-CF16.</description>\n'
        '    <language>it</language>\n'
        f'    <lastBuildDate>{now_iso}</lastBuildDate>\n'
        + "\n".join(rss_items)
        + "\n  </channel>\n</rss>\n"
    )
    assert not CF16_RE.search(rss_xml), "GDPR CF16 LEAK IN alerts.xml!"
    with open(OUT_RSS, "w", encoding="utf-8") as f:
        f.write(rss_xml)

    # Update app/build_meta.js cleanly
    bmeta = {
        "updatedAtIso": now_iso,
        "updatedAtIt": now_it,
        "viminaleDate": (mafia.get("meta") or {}).get("daitUpdated") or "24/08/2026",
        "viminaleRefreshed": True,
        "openBdapOnline": bdap_online,
        "gdprZeroPersonalCf": True,
        "pipeline": run_entry["mode"],
    }
    with open(BUILD_META_JS, "w", encoding="utf-8") as f:
        f.write("window.BUILD_META = " + json.dumps(bmeta, ensure_ascii=False) + ";\n")

    # Built-in GDPR 0-CF16 Gate across ALL app/*.js and app/*.html (excluding local gitignored report)
    leaks = []
    for fp in sorted(glob.glob(os.path.join(APP_DIR, "*.js")) + glob.glob(os.path.join(APP_DIR, "*.html"))):
        if os.path.basename(fp) == "indagine_politica_fondi.js":
            continue
        txt = open(fp, encoding="utf-8", errors="ignore").read()
        m = CF16_RE.search(txt)
        if m:
            leaks.append((os.path.basename(fp), m.group(0)))
    assert not leaks, f"GDPR 0-CF16 GATE FAILED: {leaks}"

    print(f"=== CHANGELOG & ALERTS FEED BUILT in {time.time()-t0:.1f}s ({os.path.getsize(OUT_JS)/1024:.1f} KB, GDPR=0) ===", flush=True)
    print(f"  Events indexed: {len(events)} | OpenBDAP online: {bdap_online} | Deltas: {deltas or 'initial baseline'}", flush=True)


if __name__ == "__main__":
    main()
