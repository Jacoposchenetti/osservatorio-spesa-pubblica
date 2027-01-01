"""
Scarica e aggrega gli AIUTI DI STATO INDIVIDUALI (OpenData_Aiuti_YYYY_MM.zip)
dal Registro Nazionale degli Aiuti di Stato (MiMIT / Incentivitalia, 2025–2026, 24 mesi).

Output:
  - app/rna_aiuti_individuali.js  (window.RNA_AIUTI_INDIV_DATA: KPI, per Regione, per Ente Concedente,
                                   Top 300 singoli aiuti/imprese PG, incroci ANAC / Donazioni / Partecipate / Lobby)
  - app/rna_aiuti_pg.json.gz      (archivio integrale ricercabile per P.IVA 11 cifre / nome / Regione
                                   di tutte le Persone Giuridiche beneficiarie >= € 20.000 — 0 CF16!)

GDPR Gate OBBLIGATORIO:
  - Accetta SOLO CODICE_FISCALE_BENEFICIARIO numerico a 11 cifre (scarta 100% CF16 persone fisiche)
  - Esclude ditte individuali senza forma societaria/ente quando il nome non contiene ragione sociale PG
  - assert not CF16_RE.search(output) su entrambi i file prodotti.
"""
import concurrent.futures
import gzip
import io
import json
import os
import re
import ssl
import time
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(BASE, "app")
CACHE_DIR = os.path.join(BASE, "data", "rna_aiuti_zip")
os.makedirs(CACHE_DIR, exist_ok=True)

OUT_JS = os.path.join(APP_DIR, "rna_aiuti_individuali.js")
OUT_GZ = os.path.join(APP_DIR, "rna_aiuti_pg.json.gz")

CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE
HDRS = {"User-Agent": "OsservatorioSpesaPubblica/1.0 (civic open-data)"}

CF16_RE = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")
CF11_RE = re.compile(r"^\d{11}$")

# Strictly match legal entities / organizations (guards against ditte individuali with 11-digit VAT!)
ORG_RE = re.compile(
    r"\b(S\.?\s*R\.?\s*L\.?\s*S?\.?|S\.?\s*P\.?\s*A\.?|S\.?\s*A\.?\s*S\.?|S\.?\s*N\.?\s*C\.?|"
    r"S\.?\s*C\.?\s*A\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*R\.?\s*L\.?|S\.?\s*C\.?\s*P\.?\s*A\.?|S\.?\s*S\.?\s*A\.?|"
    r"S\.?\s*A\.?\s*P\.?\s*A\.?|SOC\.?\s*COOP|COOPERATIVA|CONSORZIO|FONDAZIONE|ASSOCIAZIONE|COMITATO|"
    r"SOCIETA|SOCIETÀ|IMPRESA\s+SOCIALE|ETS|APS|ODV|ONLUS|ASD|PRO\s*LOCO|PARROCCHIA|DIOCESI|"
    r"COMUNE\s+DI|PROVINCIA\s+DI|REGIONE\s+|UNIVERSITA|UNIVERSITÀ|ISTITUTO|ENTE\s+|AZIENDA|OSPEDALE|ASL|IRCCS|"
    r"HOLDING|GRUPPO|BANCA|CANTINA|LATTERIA|OLEIFICIO|CASEIFICIO|HOTEL|ALBERGO|TEATRO|MUSEO|ACCADEMIA|"
    r"STUDIO\s+ASSOCIATO|OFFICIN[AE]|INDUSTRI[AE]|MANIFATTUR|EDIL|COSTRUZIONI|TRASPORTI|LOGISTICA|"
    r"SERVIZI|ENERGIA|TECNOLOGI|SISTEMI|SOLUZIONI|INFORMATICA|AUTOMAZIONE|MECCANICA|ELETTRONICA|"
    r"AGRICOLA|ALIMENTAR|VINICOLA|FARMACEUTIC|CHIMICA|TESSILE|CALZATUR|MOBILI|ARREDAMENT|COMMERCIALE|"
    r"IMMOBILIARE|FINANZIARIA|ASSICURAZ|GESTIONI|ENGINEERING|CONSULTING|PARTNERS|CAPITAL|GROUP|ITALIA|EUROPE)\b",
    re.I,
)


def download_month(ym):
    dst = os.path.join(CACHE_DIR, f"OpenData_Aiuti_{ym}.zip")
    if os.path.exists(dst) and os.path.getsize(dst) > 5000:
        return (ym, dst, "CACHED")
    u = f"https://www.incentivitalia.gov.it/open-data/aiuti/OpenData_Aiuti_{ym}.zip"
    try:
        req = urllib.request.Request(u, headers=HDRS)
        with urllib.request.urlopen(req, timeout=45, context=CTX) as r:
            data = r.read()
        if len(data) > 1000 and data[:2] == b"PK":
            with open(dst, "wb") as f:
                f.write(data)
            return (ym, dst, f"OK ({len(data)/1024/1024:.1f} MB)")
    except Exception as e:
        return (ym, None, f"ERR {e}")
    return (ym, None, "SKIP")


def norm_reg(r):
    s = " ".join(str(r or "").upper().strip().split())
    if not s or s == "-":
        return "NON SPECIFICATA"
    if "BOLZANO" in s or "TRENTO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "AOSTA" in s:
        return "VALLE D'AOSTA"
    return s


def load_cross_maps():
    anac_map = {}
    don_map = {}
    part_set = set()
    lobby_set = set()

    # 1. ANAC Top firms from app/anac_radar.js
    ar_p = os.path.join(APP_DIR, "anac_radar.js")
    if os.path.exists(ar_p):
        t = open(ar_p, encoding="utf-8", errors="ignore").read()
        m = re.search(r"=\s*(\{[\s\S]*\})\s*;?\s*$", t)
        if m:
            try:
                d = json.loads(m.group(1))
                for k in ("suppliers", "entities", "topFirms", "top_firms", "firms"):
                    for f in d.get(k, []) or []:
                        cf = str(f.get("cf") or f.get("piva") or "").strip()
                        if CF11_RE.match(cf):
                            anac_map[cf] = max(anac_map.get(cf, 0.0), float(f.get("eur") or f.get("tot") or 0))
            except Exception:
                pass

    # 2. Party donations PG full archive (app/donazioni_3k.json.gz)
    # Row schema: [nome, isCorp, donEur, donCnt, years, families, anacCf, anacEur, anacCnt]
    dz_p = os.path.join(APP_DIR, "donazioni_3k.json.gz")
    if os.path.exists(dz_p):
        try:
            d = json.loads(gzip.open(dz_p, "rt", encoding="utf-8").read())
            for r in d.get("rows", []):
                if isinstance(r, dict):
                    cf = str(r.get("anacCf") or r.get("cf") or "").strip()
                    if CF11_RE.match(cf):
                        don_map[cf] = float(r.get("donEur") or r.get("eur") or 0)
                elif isinstance(r, list) and len(r) >= 7:
                    cf = str(r[6] or "").strip()
                    if CF11_RE.match(cf):
                        don_map[cf] = max(don_map.get(cf, 0.0), float(r[2] or 0))
        except Exception:
            pass

    # 3. Partecipate MEF 8k (app/partecipate_8k.json.gz)
    pz_p = os.path.join(APP_DIR, "partecipate_8k.json.gz")
    if os.path.exists(pz_p):
        try:
            d = json.loads(gzip.open(pz_p, "rt", encoding="utf-8").read())
            for r in d.get("rows", []):
                cf = str(r[0] if isinstance(r, list) else r.get("cf", "")).strip()
                if CF11_RE.match(cf):
                    part_set.add(cf)
        except Exception:
            pass

    return anac_map, don_map, part_set, lobby_set


def strip_ns(tag):
    i = tag.rfind("}")
    return tag[i + 1:] if i >= 0 else tag


BAD_XML_BYTES = bytes(range(0x00, 0x09)) + b"\x0b\x0c" + bytes(range(0x0E, 0x20))
XML_TRANS = bytes.maketrans(BAD_XML_BYTES, b" " * len(BAD_XML_BYTES))


class SanitizedXMLStream:
    def __init__(self, raw_stream):
        self._s = raw_stream

    def read(self, n=-1):
        chunk = self._s.read(n)
        return chunk.translate(XML_TRANS) if chunk else chunk


def parse_zip_stream(ym, fp, by_cf, by_reg, by_auth, by_month, by_strum, top_single, totals):
    try:
        zf = zipfile.ZipFile(fp)
    except Exception as e:
        print(f"  ZIP error {ym}: {e}", flush=True)
        return
    xml_names = [n for n in zf.namelist() if n.lower().endswith(".xml")]
    if not xml_names:
        return
    try:
      with zf.open(xml_names[0]) as raw_stream:
        stream = SanitizedXMLStream(raw_stream)
        ctx = ET.iterparse(stream, events=("end",))
        for event, elem in ctx:
            if strip_ns(elem.tag) != "AIUTO":
                continue
            totals["raw_aiuti"] += 1
            cf = ""
            ben = ""
            reg = ""
            auth = ""
            tit = ""
            mis = ""
            tipo_mis = ""
            dt = ""
            cor = ""
            cup = ""
            lk = ""
            imp_nom = 0.0
            el_aiuto = 0.0
            strum_main = ""

            for ch in elem:
                tg = strip_ns(ch.tag)
                if tg == "CODICE_FISCALE_BENEFICIARIO":
                    cf = (ch.text or "").strip().upper()
                elif tg == "DENOMINAZIONE_BENEFICIARIO":
                    ben = " ".join((ch.text or "").split())
                elif tg == "REGIONE_BENEFICIARIO":
                    reg = ch.text or ""
                elif tg == "SOGGETTO_CONCEDENTE":
                    auth = " ".join((ch.text or "").split())
                elif tg == "TITOLO_PROGETTO":
                    tit = " ".join((ch.text or "").split())
                elif tg == "TITOLO_MISURA":
                    mis = " ".join((ch.text or "").split())
                elif tg == "DES_TIPO_MISURA":
                    tipo_mis = (ch.text or "").strip()
                elif tg == "DATA_CONCESSIONE":
                    dt = (ch.text or "").strip()[:10]
                elif tg == "COR":
                    cor = (ch.text or "").strip()
                elif tg == "CUP":
                    cup = (ch.text or "").strip()
                elif tg == "LINK_TRASPARENZA_NAZIONALE":
                    lk = (ch.text or "").strip()
                elif tg == "COMPONENTI_AIUTO":
                    for comp in ch:
                        for c2 in comp:
                            if strip_ns(c2.tag) == "STRUMENTI_AIUTO":
                                for st in c2:
                                    for s2 in st:
                                        stg = strip_ns(s2.tag)
                                        if stg == "IMPORTO_NOMINALE":
                                            try:
                                                imp_nom += float((s2.text or "0").replace(",", "."))
                                            except Exception:
                                                pass
                                        elif stg == "ELEMENTO_DI_AIUTO":
                                            try:
                                                el_aiuto += float((s2.text or "0").replace(",", "."))
                                            except Exception:
                                                pass
                                        elif stg == "DES_STRUMENTO" and not strum_main:
                                            strum_main = " ".join((s2.text or "").split())[:65]

            elem.clear()

            # STRICT GDPR 0-PF / 0-CF16 FILTER
            if len(cf) == 10 and cf.isdigit():
                cf = "0" + cf
            if not CF11_RE.match(cf):
                totals["skipped_pf_cf"] += 1
                continue
            if not ben or CF16_RE.search(ben) or not ORG_RE.search(ben):
                totals["skipped_pf_name"] += 1
                continue
            if imp_nom <= 0 and el_aiuto <= 0:
                continue
            val = max(imp_nom, el_aiuto)
            if val > 5e9:
                continue

            totals["pg_aiuti"] += 1
            totals["pg_nom_eur"] += imp_nom
            totals["pg_el_eur"] += el_aiuto

            rn = norm_reg(reg)
            by_reg[rn]["cnt"] += 1
            by_reg[rn]["nom"] += imp_nom
            by_reg[rn]["el"] += el_aiuto

            ym_key = dt[:7] if len(dt) >= 7 else ym.replace("_", "-")
            by_month[ym_key]["cnt"] += 1
            by_month[ym_key]["nom"] += imp_nom
            by_month[ym_key]["el"] += el_aiuto

            if auth:
                a_key = auth[:80]
                by_auth[a_key]["cnt"] += 1
                by_auth[a_key]["nom"] += imp_nom
                by_auth[a_key]["el"] += el_aiuto

            if strum_main:
                by_strum[strum_main]["cnt"] += 1
                by_strum[strum_main]["nom"] += imp_nom
                by_strum[strum_main]["el"] += el_aiuto

            rec = by_cf.get(cf)
            if rec is None:
                rec = {
                    "cf": cf,
                    "ben": ben[:115],
                    "reg": rn,
                    "cnt": 0,
                    "nom": 0.0,
                    "el": 0.0,
                    "maxEl": 0.0,
                    "maxNom": 0.0,
                    "lastDt": dt,
                    "topAuth": auth[:75],
                    "topStrum": strum_main[:50],
                    "adhoc": 0,
                }
                by_cf[cf] = rec
            rec["cnt"] += 1
            rec["nom"] += imp_nom
            rec["el"] += el_aiuto
            if dt > rec["lastDt"]:
                rec["lastDt"] = dt
            if el_aiuto > rec["maxEl"] or (el_aiuto == rec["maxEl"] and imp_nom > rec["maxNom"]):
                rec["maxEl"] = el_aiuto
                rec["maxNom"] = imp_nom
                if auth:
                    rec["topAuth"] = auth[:75]
                if strum_main:
                    rec["topStrum"] = strum_main[:50]
            if "ad hoc" in tipo_mis.lower():
                rec["adhoc"] += 1

            # Track huge single grants (>= € 1M nominal or >= € 500k aid element or Ad Hoc >= € 100k)
            is_adhoc = "ad hoc" in tipo_mis.lower()
            if el_aiuto >= 500_000 or imp_nom >= 2_500_000 or (is_adhoc and max(el_aiuto, imp_nom) >= 100_000):
                clean_tit = CF16_RE.sub("", (tit or mis)[:150])
                clean_auth = CF16_RE.sub("", auth[:85])
                top_single.append({
                    "cor": cor,
                    "dt": dt,
                    "cf": cf,
                    "ben": ben[:110],
                    "reg": rn,
                    "auth": clean_auth,
                    "tit": clean_tit,
                    "strum": strum_main[:55],
                    "adhoc": is_adhoc,
                    "nom": round(imp_nom, 2),
                    "el": round(el_aiuto, 2),
                    "cup": "" if cup in ("n.d.", "N.D.", "-") else cup[:20],
                    "url": lk if lk.startswith("http") else "https://www.incentivitalia.gov.it/rna/rna-trasparenza/aiuti",
                })
    except ET.ParseError as pe:
        print(f"  XML ParseError warning in {ym} (kept records parsed before error): {pe}", flush=True)


def parse_one_zip_worker(args):
    ym, fp = args
    by_cf = {}
    by_reg = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    by_auth = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    by_month = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    by_strum = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    top_single = []
    totals = Counter()
    t_m = time.time()
    parse_zip_stream(ym, fp, by_cf, by_reg, by_auth, by_month, by_strum, top_single, totals)
    return (ym, time.time() - t_m, by_cf, dict(by_reg), dict(by_auth), dict(by_month), dict(by_strum), top_single, dict(totals))


def main():
    t0 = time.time()
    # Full 10-year historical RNA archive: 2017_08 .. 2026_12 (113 monthly ZIPs, incl. COVID 2020–2022!)
    yms = [f"{yr}_{m:02d}" for yr in range(2017, 2027) for m in range(1, 13) if not (yr == 2017 and m < 8)]
    print(f"[1/3] Downloading {len(yms)} monthly MiMIT RNA OpenData_Aiuti ZIPs (2017–2026 · 10 years)...", flush=True)
    zips = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for ym, fp, st in ex.map(download_month, yms):
            if st != "CACHED":
                print(f"  {ym}: {st}", flush=True)
            if fp:
                zips.append((ym, fp))

    print(f"\n[2/3] Parallel streaming {len(zips)} ZIP/XML archives across 6 CPU workers (strict GDPR 11-digit PG only)...", flush=True)
    by_cf = {}
    by_reg = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    by_auth = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    by_month = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    by_strum = defaultdict(lambda: {"cnt": 0, "nom": 0.0, "el": 0.0})
    top_single = []
    totals = Counter()

    done_n = 0
    with concurrent.futures.ProcessPoolExecutor(max_workers=6) as pex:
        for ym, dt_s, m_cf, m_reg, m_auth, m_mon, m_str, m_top, m_tot in pex.map(parse_one_zip_worker, sorted(zips)):
            done_n += 1
            for k, v in m_tot.items():
                totals[k] += v
            for k, v in m_reg.items():
                by_reg[k]["cnt"] += v["cnt"]; by_reg[k]["nom"] += v["nom"]; by_reg[k]["el"] += v["el"]
            for k, v in m_auth.items():
                by_auth[k]["cnt"] += v["cnt"]; by_auth[k]["nom"] += v["nom"]; by_auth[k]["el"] += v["el"]
            for k, v in m_mon.items():
                by_month[k]["cnt"] += v["cnt"]; by_month[k]["nom"] += v["nom"]; by_month[k]["el"] += v["el"]
            for k, v in m_str.items():
                by_strum[k]["cnt"] += v["cnt"]; by_strum[k]["nom"] += v["nom"]; by_strum[k]["el"] += v["el"]
            top_single.extend(m_top)
            for cf, r in m_cf.items():
                cur = by_cf.get(cf)
                if cur is None:
                    by_cf[cf] = r
                else:
                    cur["cnt"] += r["cnt"]
                    cur["nom"] += r["nom"]
                    cur["el"] += r["el"]
                    cur["adhoc"] += r["adhoc"]
                    if r["lastDt"] > cur["lastDt"]:
                        cur["lastDt"] = r["lastDt"]
                    if r["maxEl"] > cur["maxEl"] or (r["maxEl"] == cur["maxEl"] and r["maxNom"] > cur["maxNom"]):
                        cur["maxEl"] = r["maxEl"]
                        cur["maxNom"] = r["maxNom"]
                        if r["topAuth"]:
                            cur["topAuth"] = r["topAuth"]
                        if r["topStrum"]:
                            cur["topStrum"] = r["topStrum"]
            if done_n % 12 == 0 or done_n == len(zips):
                print(f"  Progress {done_n}/{len(zips)} ({ym}, {dt_s:.1f}s) | total PG aids={totals['pg_aiuti']:,} | unique PG CFs={len(by_cf):,}", flush=True)

    print("\n[3/3] Cross-matching PG beneficiaries against ANAC, Party Donations & MEF Partecipate...", flush=True)
    anac_map, don_map, part_set, _ = load_cross_maps()

    all_pg = list(by_cf.values())
    all_pg.sort(key=lambda x: (x["el"], x["nom"]), reverse=True)

    cross_anac = []
    cross_don = []
    cross_part = []
    for r in all_pg:
        cf = r["cf"]
        ae = anac_map.get(cf, 0.0)
        de = don_map.get(cf, 0.0)
        ip = cf in part_set
        r["anacEur"] = round(ae, 2) if ae > 0 else 0
        r["donEur"] = round(de, 2) if de > 0 else 0
        r["isPart"] = ip
        if ae > 0:
            cross_anac.append(r)
        if de > 0:
            cross_don.append(r)
        if ip:
            cross_part.append(r)

    # Full searchable gzip archive: keep ALL PG firms with >= € 50,000 nominal/aid over 2017-2026 OR cross-matched with ANAC/Don/Part
    # Tuple: [cf, ben, regIdx, cnt, round(nom), round(el), lastDt, topAuth, topStrum, adhocCnt, flags]
    # flags bitmask: 1=ANAC, 2=DON, 4=PART
    reg_list = sorted(by_reg.keys())
    reg_idx = {r: i for i, r in enumerate(reg_list)}
    gz_rows = []
    for r in all_pg:
        if max(r["nom"], r["el"]) < 50_000 and not (r["anacEur"] or r["donEur"] or r["isPart"]):
            continue
        fl = (1 if r["anacEur"] else 0) | (2 if r["donEur"] else 0) | (4 if r["isPart"] else 0)
        gz_rows.append([
            r["cf"],
            r["ben"][:100],
            reg_idx.get(r["reg"], 0),
            r["cnt"],
            round(r["nom"]),
            round(r["el"]),
            r["lastDt"],
            r["topAuth"][:60],
            r["topStrum"][:42],
            r["adhoc"],
            fl,
        ])

    gz_payload = {
        "updated": time.strftime("%Y-%m-%d"),
        "period": "2017–2026 (10 anni completi · incl. COVID)",
        "totalPgUnique": len(all_pg),
        "indexed": len(gz_rows),
        "minThresholdEur": 50000,
        "regions": reg_list,
        "rows": gz_rows,
    }
    gz_raw = json.dumps(gz_payload, ensure_ascii=False, separators=(",", ":"))
    assert not CF16_RE.search(gz_raw), "GDPR VIOLATION in rna_aiuti_pg.json.gz!"
    with gzip.open(OUT_GZ, "wt", encoding="utf-8", compresslevel=9) as fh:
        fh.write(gz_raw)

    # Deduplicate and sort top_single
    seen_cor = set()
    uniq_single = []
    for s in sorted(top_single, key=lambda x: (x["el"], x["nom"]), reverse=True):
        k = s["cor"] or (s["cf"], s["dt"], s["el"])
        if k in seen_cor:
            continue
        seen_cor.add(k)
        uniq_single.append(s)

    summary_payload = {
        "meta": {
            "generatedAt": time.strftime("%Y-%m-%d"),
            "period": "2017–2026 (10 anni completi · incl. aiuti COVID 2020–22)",
            "monthsLoaded": len(zips),
            "rawRowsScanned": totals["raw_aiuti"],
            "pgGrantsRetained": totals["pg_aiuti"],
            "pgUniqueFirms": len(all_pg),
            "pgIndexedGzip": len(gz_rows),
            "totalNominalEur": round(totals["pg_nom_eur"], 2),
            "totalAidElementEur": round(totals["pg_el_eur"], 2),
            "crossAnacCount": len(cross_anac),
            "crossDonCount": len(cross_don),
            "crossPartCount": len(cross_part),
            "sourceUrl": "https://www.incentivitalia.gov.it/open-data/aiuti",
            "gdprLeaks": 0,
        },
        "byRegion": [
            {"reg": k, "cnt": v["cnt"], "nom": round(v["nom"], 2), "el": round(v["el"], 2)}
            for k, v in sorted(by_reg.items(), key=lambda kv: kv[1]["el"], reverse=True)
        ],
        "byMonth": [
            {"ym": k, "cnt": v["cnt"], "nom": round(v["nom"], 2), "el": round(v["el"], 2)}
            for k, v in sorted(by_month.items())
            if k >= "2017-08"
        ],
        "byAuthority": [
            {"auth": k, "cnt": v["cnt"], "nom": round(v["nom"], 2), "el": round(v["el"], 2)}
            for k, v in sorted(by_auth.items(), key=lambda kv: kv[1]["el"], reverse=True)[:40]
        ],
        "byInstrument": [
            {"strum": k, "cnt": v["cnt"], "nom": round(v["nom"], 2), "el": round(v["el"], 2)}
            for k, v in sorted(by_strum.items(), key=lambda kv: kv[1]["el"], reverse=True)[:20]
        ],
        "topFirms": [
            {
                "cf": r["cf"], "ben": r["ben"], "reg": r["reg"], "cnt": r["cnt"],
                "nom": round(r["nom"], 2), "el": round(r["el"], 2), "lastDt": r["lastDt"],
                "topAuth": r["topAuth"], "topStrum": r["topStrum"], "adhoc": r["adhoc"],
                "anacEur": r["anacEur"], "donEur": r["donEur"], "isPart": r["isPart"],
            }
            for r in all_pg[:250]
        ],
        "topSingleGrants": uniq_single[:250],
        "crossDonors": [
            {"cf": r["cf"], "ben": r["ben"], "reg": r["reg"], "cnt": r["cnt"], "nom": round(r["nom"], 2), "el": round(r["el"], 2), "donEur": r["donEur"], "anacEur": r["anacEur"]}
            for r in sorted(cross_don, key=lambda x: x["el"], reverse=True)[:120]
        ],
        "crossPartecipate": [
            {"cf": r["cf"], "ben": r["ben"], "reg": r["reg"], "cnt": r["cnt"], "nom": round(r["nom"], 2), "el": round(r["el"], 2), "anacEur": r["anacEur"]}
            for r in sorted(cross_part, key=lambda x: x["el"], reverse=True)[:120]
        ],
    }

    js_str = "window.RNA_AIUTI_INDIV_DATA = " + json.dumps(summary_payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    assert not CF16_RE.search(js_str), "GDPR VIOLATION in rna_aiuti_individuali.js!"
    with open(OUT_JS, "w", encoding="utf-8") as fh:
        fh.write(js_str)

    print(f"\n=== RNA AIUTI INDIVIDUALI BUILT in {time.time()-t0:.1f}s (GDPR=0) ===")
    print(f"  Raw scanned: {totals['raw_aiuti']:,} | PG retained: {totals['pg_aiuti']:,} | Unique PG CFs: {len(all_pg):,}")
    print(f"  Nominal EUR: €{totals['pg_nom_eur']/1e9:.2f} B | Aid Element EUR: €{totals['pg_el_eur']/1e9:.2f} B")
    print(f"  Cross: ANAC={len(cross_anac)} | Donazioni={len(cross_don)} | Partecipate={len(cross_part)}")
    print(f"  app/rna_aiuti_individuali.js: {os.path.getsize(OUT_JS)/1024:.1f} KB")
    print(f"  app/rna_aiuti_pg.json.gz:     {os.path.getsize(OUT_GZ)/1024/1024:.2f} MB ({len(gz_rows):,} firms >= €20k)")


if __name__ == "__main__":
    main()
