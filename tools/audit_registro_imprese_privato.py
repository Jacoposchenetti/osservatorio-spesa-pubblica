#!/usr/bin/env python3
"""
Private Local Audit Script — Registro Imprese (via Openapi.com Company API)
===========================================================================
STRICTLY FOR PRIVATE / INTERNAL INVESTIGATIVE AUDIT ON YOUR LOCAL MACHINE.
All extracted data and caches are written inside `data/private_ri_audit/`
(which is gitignored) and MUST NOT be republished on public GitHub pages
due to InfoCamere license terms and GDPR rules on natural persons.

Examples:
  # 1. Free dry-run cost estimate on top 25 OECD Cover-Bidding pairs (50 firms)
  python tools/audit_registro_imprese_privato.py --source cover --mode start --limit 25 --dry-run

  # 2. Free Sandbox test on a specific P.IVA (set OPENAPI_TOKEN env var or --token)
  python tools/audit_registro_imprese_privato.py --piva 01585570581 --mode advanced --env sandbox

  # 3. Real production audit on top 20 anomalous win-rate firms (IT-advanced)
  python tools/audit_registro_imprese_privato.py --source winrate --mode advanced --env prod --limit 20
"""

from __future__ import annotations
import argparse
import csv
import datetime
import json
import os
import pathlib
import re
import sys
import time
import urllib.error
import urllib.request
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "app"
OUT_DIR = ROOT / "data" / "private_ri_audit"
CACHE_DIR = OUT_DIR / "cache"

ENDPOINTS = {
    "start": ("IT-start", 0.05),
    "advanced": ("IT-advanced", 1.20),
    "shareholders": ("IT-shareholders", 2.30),
}


def load_window_js(path: pathlib.Path) -> dict:
    txt = path.read_text(encoding="utf-8")
    i = txt.find("{")
    j = txt.rfind("}")
    if i < 0 or j < 0:
        raise RuntimeError(f"Unable to parse JSON object from {path}")
    return json.loads(txt[i : j + 1])


def norm_piva(s: str) -> str | None:
    s = re.sub(r"\D+", "", str(s or ""))
    return s if len(s) == 11 else None


def extract_targets(source: str, limit: int) -> tuple[list[dict], list[tuple[str, str, str]]]:
    """Return (unique_targets_list, competitor_pairs[(pivaA, pivaB, context)])."""
    targets: dict[str, dict] = {}
    pairs: list[tuple[str, str, str]] = []

    if source in ("cover", "rotation", "winrate"):
        br = load_window_js(APP_DIR / "bid_rigging.js")
        if source == "cover":
            for row in (br.get("cover") or [])[:limit]:
                a, b = norm_piva(row.get("wP")), norm_piva(row.get("lP"))
                if a:
                    targets.setdefault(a, {"piva": a, "name": row.get("wN", ""), "anac_eur": row.get("eur", 0), "src": "OECD_COVER_WIN"})
                if b:
                    targets.setdefault(b, {"piva": b, "name": row.get("lN", ""), "anac_eur": row.get("eur", 0), "src": "OECD_COVER_LOSE"})
                if a and b:
                    pairs.append((a, b, f"COVER @ {row.get('sa', '')} ({row.get('wW', 0)}/{row.get('co', 0)})"))
        elif source == "rotation":
            for row in (br.get("rotation") or [])[:limit]:
                a, b = norm_piva(row.get("aP")), norm_piva(row.get("bP"))
                if a:
                    targets.setdefault(a, {"piva": a, "name": row.get("aN", ""), "anac_eur": row.get("eur", 0), "src": "OECD_ROTATION"})
                if b:
                    targets.setdefault(b, {"piva": b, "name": row.get("bN", ""), "anac_eur": row.get("eur", 0), "src": "OECD_ROTATION"})
                if a and b:
                    pairs.append((a, b, f"ROTATION @ {row.get('sa', '')} ({row.get('aW', 0)}+{row.get('bW', 0)}/{row.get('co', 0)})"))
        else:
            for row in (br.get("winrate") or [])[:limit]:
                p = norm_piva(row.get("p"))
                if p:
                    targets.setdefault(p, {"piva": p, "name": row.get("n", ""), "anac_eur": row.get("eur", 0), "src": f"OECD_WINRATE_{row.get('wr', '')}%"})
    elif source == "splits":
        ar = load_window_js(APP_DIR / "anac_radar.js")
        for row in (ar.get("splits") or []):
            p = norm_piva(row.get("cfW"))
            if p and p not in targets:
                targets[p] = {"piva": p, "name": row.get("w", ""), "anac_eur": row.get("tot", 0), "src": f"RF1_SPLIT_{row.get('tier', '')}"}
                if len(targets) >= limit:
                    break
    return list(targets.values()), pairs


def fetch_company(piva: str, mode: str, env: str, token: str, delay: float) -> dict:
    ep, _ = ENDPOINTS[mode]
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_file = CACHE_DIR / f"{env}_{ep}_{piva}.json"
    if cache_file.exists():
        return {"_cached": True, "payload": json.loads(cache_file.read_text(encoding="utf-8"))}

    host = "test.company.openapi.com" if env == "sandbox" else "company.openapi.com"
    url = f"https://{host}/{ep}/{piva}"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
            "User-Agent": "OsservatorioSpesaPubblica-LocalAudit/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        cache_file.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        if delay > 0:
            time.sleep(delay)
        return {"_cached": False, "payload": payload}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="ignore")[:300]
        return {"_error": f"HTTP {e.code}: {body}"}
    except Exception as e:
        return {"_error": str(e)}


def parse_record(piva: str, mode: str, raw: dict, meta: dict) -> dict:
    out = {
        "piva": piva,
        "radar_name": meta.get("name", ""),
        "source": meta.get("src", "MANUAL"),
        "anac_eur": meta.get("anac_eur", 0),
        "company_name": "",
        "status": "",
        "legal_form": "",
        "start_date": "",
        "address_norm": "",
        "province": "",
        "pec": "",
        "ateco": "",
        "employees": None,
        "revenue": None,
        "profit": None,
        "share_capital": None,
        "shareholders": [],
        "alerts": [],
        "error": raw.get("_error", ""),
    }
    if out["error"]:
        return out

    payload = raw.get("payload") or {}
    data = payload.get("data")
    if mode == "shareholders":
        slist = data if isinstance(data, list) else ((data or {}).get("shareholders") or (data or {}).get("soci") or [])
        names = []
        for sh in slist:
            nm = sh.get("name") or sh.get("companyName") or f"{sh.get('surname', '')} {sh.get('firstName', '')}".strip() or sh.get("denominazione") or ""
            if nm:
                names.append(nm.strip().upper())
        out["shareholders"] = sorted(set(names))
        return out

    rec = data[0] if isinstance(data, list) and data else (data if isinstance(data, dict) else {})
    out["company_name"] = rec.get("companyName") or ""
    out["status"] = rec.get("activityStatus") or rec.get("status") or ""
    lf = rec.get("detailedLegalForm") or rec.get("legalForm") or {}
    out["legal_form"] = lf.get("description", "") if isinstance(lf, dict) else str(lf)
    out["pec"] = (rec.get("pec") or rec.get("digitalDomicile") or "").strip().lower()

    addr = (rec.get("address") or {}).get("registeredOffice") or rec.get("registeredOffice") or {}
    parts = [addr.get("toponym"), addr.get("streetName") or addr.get("street"), addr.get("streetNumber"), addr.get("zipCode"), addr.get("town")]
    out["address_norm"] = re.sub(r"\s+", " ", " ".join(str(x) for x in parts if x)).strip().upper()
    out["province"] = addr.get("province") or ""

    at = (rec.get("atecoClassification") or {}).get("ateco") or rec.get("ateco") or {}
    if isinstance(at, dict) and at.get("code"):
        out["ateco"] = f"{at.get('code')} - {at.get('description', '')}"

    sd = rec.get("registrationDate") or rec.get("startDate") or rec.get("activityStartDate")
    if not sd and rec.get("creationTimestamp"):
        try:
            sd = datetime.datetime.fromtimestamp(int(rec["creationTimestamp"]), datetime.timezone.utc).strftime("%Y-%m-%d")
        except Exception:
            sd = ""
    out["start_date"] = str(sd or "")

    bs = rec.get("balanceSheets") or {}
    last_bs = bs.get("last") if isinstance(bs, dict) else None
    if isinstance(last_bs, list) and last_bs:
        last_bs = last_bs[0]
    if not isinstance(last_bs, dict):
        last_bs = {}
    out["employees"] = last_bs.get("employees") if last_bs.get("employees") is not None else rec.get("employees")
    out["revenue"] = last_bs.get("turnover") if last_bs.get("turnover") is not None else (last_bs.get("revenue") or rec.get("turnover"))
    out["profit"] = last_bs.get("netProfit") if last_bs.get("netProfit") is not None else (last_bs.get("profit") or rec.get("profit"))
    out["share_capital"] = rec.get("shareCapital") if rec.get("shareCapital") is not None else last_bs.get("shareCapital")

    # Forensic flags
    if re.search(r"LIQUID|CESSAT|FALL|INATTIV|SCIOGL", out["status"], re.I):
        out["alerts"].append(f"STATO_ANOMALO:{out['status']}")
    if re.match(r"^\d{4}", out["start_date"]):
        yr = int(out["start_date"][:4])
        if datetime.date.today().year - yr <= 3:
            out["alerts"].append(f"NEOCOSTITUITA:{out['start_date']}")
    if out["employees"] is not None and int(out["employees"]) <= 2 and float(out["anac_eur"] or 0) >= 500_000:
        out["alerts"].append(f"MICRO_ORGANICO:{out['employees']}dip")
    if out["revenue"] is not None and float(out["revenue"]) > 0 and float(out["anac_eur"] or 0) > float(out["revenue"]) * 1.5:
        out["alerts"].append("ANAC_GT_1.5X_FATTURATO")

    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="Private local Registro Imprese audit via Openapi.com (GDPR & license safe).")
    ap.add_argument("--piva", nargs="+", help="One or more 11-digit Italian P.IVA to query directly")
    ap.add_argument("--source", choices=["cover", "rotation", "winrate", "splits"], help="Auto-extract high-signal P.IVAs from local Radar datasets")
    ap.add_argument("--mode", choices=["start", "advanced", "shareholders"], default="start", help="API detail level (default: start ~€0.05)")
    ap.add_argument("--env", choices=["sandbox", "prod"], default="sandbox", help="API environment (default: sandbox = FREE)")
    ap.add_argument("--limit", type=int, default=20, help="Max records/pairs to pull from --source (default: 20)")
    ap.add_argument("--token", default=os.environ.get("OPENAPI_TOKEN", ""), help="Openapi.com Bearer token (or set OPENAPI_TOKEN env var)")
    ap.add_argument("--delay", type=float, default=0.25, help="Pause between live API calls in seconds")
    ap.add_argument("--dry-run", action="store_true", help="Estimate API calls and cost in EUR without performing network calls")
    args = ap.parse_args()

    if not args.piva and not args.source:
        ap.error("Specify either --piva <11-digit...> or --source {cover|rotation|winrate|splits}")

    targets: list[dict] = []
    pairs: list[tuple[str, str, str]] = []
    if args.piva:
        for p in args.piva:
            np = norm_piva(p)
            if np:
                targets.append({"piva": np, "name": "", "anac_eur": 0, "src": "MANUAL"})
    if args.source:
        t2, pairs = extract_targets(args.source, args.limit)
        seen = {x["piva"] for x in targets}
        for x in t2:
            if x["piva"] not in seen:
                targets.append(x)
                seen.add(x["piva"])

    ep, unit_cost = ENDPOINTS[args.mode]
    cached_cnt = sum(1 for t in targets if (CACHE_DIR / f"{args.env}_{ep}_{t['piva']}.json").exists())
    live_cnt = len(targets) - cached_cnt
    est_eur = 0.0 if args.env == "sandbox" else live_cnt * unit_cost

    print(f"=== Private Registro Imprese Audit ({args.env.upper()} / {ep}) ===")
    print(f"Targets: {len(targets)} unique P.IVA ({cached_cnt} cached, {live_cnt} new API calls)")
    if pairs:
        print(f"Competitor pairs tracked for cross-matching: {len(pairs)}")
    print(f"Estimated live cost: EUR {est_eur:.2f} (unit ref ~EUR {unit_cost:.2f} in prod; EUR 0.00 in sandbox)")

    if args.dry_run:
        print("\n[DRY-RUN] First 10 targets:")
        for t in targets[:10]:
            print(f"  - {t['piva']} | {t['name'][:55]} | {t['src']}")
        return 0

    if not args.token:
        print("ERROR: Missing API token. Set OPENAPI_TOKEN env var or pass --token <TOKEN>.", file=sys.stderr)
        return 2

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results: dict[str, dict] = {}
    for idx, t in enumerate(targets, 1):
        raw = fetch_company(t["piva"], args.mode, args.env, args.token, args.delay)
        rec = parse_record(t["piva"], args.mode, raw, t)
        results[t["piva"]] = rec
        tag = "CACHE" if raw.get("_cached") else ("ERR" if rec["error"] else "LIVE")
        print(f"[{idx}/{len(targets)}] {tag:5s} {t['piva']} -> {rec['company_name'] or rec['radar_name']} | {rec['status']} | {','.join(rec['alerts']) or 'ok'}")

    # Cross-match competitor pairs (same address / same PEC / shared shareholders)
    cross_hits = []
    addr_map = defaultdict(list)
    pec_map = defaultdict(list)
    for p, r in results.items():
        if r["address_norm"]:
            addr_map[r["address_norm"]].append(p)
        if r["pec"]:
            pec_map[r["pec"]].append(p)

    for a, b, ctx in pairs:
        ra, rb = results.get(a), results.get(b)
        if not ra or not rb:
            continue
        reasons = []
        if ra["address_norm"] and ra["address_norm"] == rb["address_norm"]:
            reasons.append(f"STESSA_SEDE:{ra['address_norm']}")
        if ra["pec"] and ra["pec"] == rb["pec"]:
            reasons.append(f"STESSA_PEC:{ra['pec']}")
        sh_common = set(ra["shareholders"]) & set(rb["shareholders"])
        if sh_common:
            reasons.append(f"SOCI_COMUNI:{'; '.join(sorted(sh_common))}")
        if reasons:
            cross_hits.append({"piva_a": a, "name_a": ra["company_name"] or ra["radar_name"], "piva_b": b, "name_b": rb["company_name"] or rb["radar_name"], "context": ctx, "matches": reasons})

    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    tag_src = args.source or "manual"
    csv_path = OUT_DIR / f"audit_{tag_src}_{args.mode}_{ts}.csv"
    json_path = OUT_DIR / f"audit_{tag_src}_{args.mode}_{ts}.json"

    fields = ["piva", "radar_name", "company_name", "source", "anac_eur", "status", "legal_form", "start_date", "address_norm", "province", "pec", "ateco", "employees", "revenue", "profit", "share_capital", "alerts", "shareholders", "error"]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in results.values():
            row = dict(r)
            row["alerts"] = " | ".join(r["alerts"])
            row["shareholders"] = " | ".join(r["shareholders"])
            w.writerow(row)

    json_path.write_text(
        json.dumps({"generated_at": ts, "env": args.env, "mode": args.mode, "records": list(results.values()), "competitor_cross_matches": cross_hits}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"\nSaved private CSV:  {csv_path}")
    print(f"Saved private JSON: {json_path}")
    if cross_hits:
        print(f"\n!!! COMPETITOR CROSS-MATCHES DETECTED ({len(cross_hits)}) !!!")
        for h in cross_hits:
            print(f"  * {h['piva_a']} ({h['name_a']}) <-> {h['piva_b']} ({h['name_b']}) | {h['context']} -> {', '.join(h['matches'])}")
    else:
        print("\nNo shared address/PEC/shareholders detected in queried pairs.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
