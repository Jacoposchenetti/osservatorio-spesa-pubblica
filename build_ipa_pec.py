"""
Builds app/ipa_pec.js (window.IPA_PEC):
Compact institutional PEC & IndicePA lookup (cf -> [pec, cod_ipa, addr]) for FOIA
(Accesso Civico Generalizzato, D.Lgs. 33/2013 art. 5 co. 2) across all public entities
referenced in the Osservatorio (7,896 Comuni + ASL, Regioni, Province, Ministeri,
Università, Enti ANAC & Partecipate).
100% GDPR-compliant: ONLY institutional PEC/addresses of public bodies & legal entities;
personal names (Nome/Cognome responsabile) and 16-char CFs are strictly excluded!
"""
import csv
import json
import os
import re
import time

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
IPA_CSV = os.path.join(BASE_DIR, "data", "public_entities", "indicepa_amministrazioni.csv")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def norm_cf(v):
    s = (v or "").strip().upper()
    if s.isdigit() and len(s) < 11:
        s = s.zfill(11)
    return s


def load_js(fn):
    p = os.path.join(APP_DIR, fn)
    if not os.path.exists(p):
        return {}
    raw = open(p, encoding="utf-8").read()
    raw = raw.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


# Collect all entity CFs & IndicePA codes actually referenced across our app datasets
wanted_cfs = set()
wanted_ipas = set()

data = load_js("data.js")
for m in data.get("comuni", []):
    cf = norm_cf(m.get("cf", ""))
    if cf:
        wanted_cfs.add(cf)

extras = load_js("extras.js")
for cid, code in (extras.get("ipa") or {}).items():
    if code:
        wanted_ipas.add(code.strip().lower())

for fn, keys in [
    ("anac_radar.js", ("entities",)),
    ("public_finance.js", ("macro",)),
    ("econometrics.js", ()),
    ("pnrr_subappalti.js", ()),
    ("bid_rigging.js", ("entities", "cover", "rotation")),
    ("partecipate.js", ("topPAs", "losses", "shells", "anacLinked")),
    ("forensics_cup.js", ("benfordEnts", "surgicalEnts")),
]:
    obj = load_js(fn)
    if not isinstance(obj, dict):
        continue
    for k in keys:
        for row in obj.get(k, []) or []:
            for cfk in ("cf", "saCf"):
                cf = norm_cf(row.get(cfk, ""))
                if cf and not CF16_RE.search(cf):
                    wanted_cfs.add(cf)
    # Also scan nested lists in econometrics / pnrr_subappalti
    for subk in ("bunching", "overruns", "pnrr", "subappalti"):
        sub = obj.get(subk)
        if isinstance(sub, dict):
            for lk in ("topEnts", "topDelays", "topOver"):
                for row in sub.get(lk, []) or []:
                    cf = norm_cf(row.get("cf", "") or row.get("cfSa", ""))
                    if cf and not CF16_RE.search(cf):
                        wanted_cfs.add(cf)

print(f"Target CFs across app: {len(wanted_cfs):,}, target IndicePA codes: {len(wanted_ipas):,}")

by_cf = {}   # cf -> [pec, cod_ipa, addr]
by_ipa = {}  # cod_ipa_lower -> [pec, addr]

with open(IPA_CSV, encoding="utf-8", errors="replace", newline="") as f:
    first = f.readline()
    sep = "\t" if first.count("\t") > first.count(",") and first.count("\t") > first.count(";") else (";" if first.count(";") >= first.count(",") else ",")
    f.seek(0)
    r = csv.reader(f, delimiter=sep)
    hdr = next(r)
    ci = {h.strip(): i for i, h in enumerate(hdr)}

    def g(row, col):
        i = ci.get(col, -1)
        return row[i].strip() if 0 <= i < len(row) else ""

    for row in r:
        cf = norm_cf(g(row, "Codice_fiscale_ente"))
        cipa = g(row, "Codice_IPA")
        cipa_lo = cipa.lower()
        if cf not in wanted_cfs and cipa_lo not in wanted_ipas:
            continue
        if CF16_RE.search(cf):
            continue

        # Prefer official PEC among Mail1..Mail5, fallback to Mail1
        pec = ""
        fallback_mail = ""
        for k in range(1, 6):
            ml = g(row, f"Mail{k}").lower()
            tp = g(row, f"Tipo_Mail{k}").lower()
            if not ml or "@" not in ml:
                continue
            if not fallback_mail:
                fallback_mail = ml
            if "pec" in tp or "pec" in ml or "legalmail" in ml or "cert." in ml:
                pec = ml
                break
        mail = pec or fallback_mail
        if not mail:
            continue

        addr = " ".join(x for x in [g(row, "Indirizzo"), g(row, "CAP")] if x)[:70]
        addr = CF16_RE.sub("", addr).strip()

        # Prefer PA records with real PEC over non-PEC
        if cf in wanted_cfs:
            prev = by_cf.get(cf)
            if prev is None or (pec and "pec" not in prev[0] and "legalmail" not in prev[0] and "cert." not in prev[0]):
                by_cf[cf] = [mail, cipa, addr]
        elif cipa_lo in wanted_ipas and cipa_lo not in by_ipa:
            by_ipa[cipa_lo] = [mail, addr]

payload = {
    "meta": {
        "source": "IndicePA (AgID — Indice dei Domicili Digitali della PA, licenza CC BY)",
        "matchedByCf": len(by_cf),
        "matchedByIpa": len(by_ipa),
    },
    "byCf": by_cf,
    "byIpa": by_ipa,
}

js_text = "window.IPA_PEC = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "ipa_pec.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

print(f"[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"  Matched by CF:  {len(by_cf):,} / {len(wanted_cfs):,}")
print(f"  Matched by IPA: {len(by_ipa):,} / {len(wanted_ipas):,}")
