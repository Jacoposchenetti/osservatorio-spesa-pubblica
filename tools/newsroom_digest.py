#!/usr/bin/env python3
"""
Osservatorio Spesa Pubblica Italia — Newsroom Morning Investigative Digest Engine
================================================================================
Matches a newsroom watchlist (P.IVA, Comuni, ASL, Regioni, keywords) against live
open-data bundles (TED EU open tenders, TAR/CdS OpenGA rulings, AGCM, Art. 143,
OpenSanctions/EDES, MUR university calls, changelog alerts) and emits:
  1. Ready-to-send HTML Email Digest (--out-html)
  2. Clean Markdown Brief (--out-md)
  3. Slack Block Kit / Telegram JSON payload (--out-slack / --slack-webhook)

100% zero external dependencies (Python stdlib only) · GDPR 0-PF / 0-CF16.

Example:
  python tools/newsroom_digest.py --terms "Roma,Lazio,sanit,consip,antimafia" --newsroom "Redazione Inchieste" --out-html digest.html --out-md digest.md
"""
import argparse
import datetime as dt
import html
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "app"

CF16_RX = re.compile(r"\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b")


def load_window_js(filename: str) -> dict:
    p = APP_DIR / filename
    if not p.exists():
        return {}
    raw = p.read_text(encoding="utf-8", errors="ignore")
    idx = raw.find("=")
    if idx < 0:
        return {}
    body = raw[idx + 1 :].strip()
    if body.endswith(";"):
        body = body[:-1].strip()
    try:
        return json.loads(body)
    except Exception:
        return {}


def fmt_eur(n) -> str:
    try:
        v = float(n or 0)
    except Exception:
        return "—"
    if abs(v) >= 1e9:
        return f"€ {v/1e9:.2f} Mld".replace(".", ",")
    if abs(v) >= 1e6:
        return f"€ {v/1e6:.1f} M".replace(".", ",")
    if abs(v) >= 1e3:
        return f"€ {round(v):,}".replace(",", ".")
    return f"€ {v:.0f}" if v else "—"


def load_watchlist(watchlist_path: str, terms_csv: str) -> list[str]:
    terms = []
    if watchlist_path:
        data = json.loads(pathlib.Path(watchlist_path).read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("watchlist"), list):
            for w in data["watchlist"]:
                t = w.get("term") if isinstance(w, dict) else str(w)
                if t and str(t).strip():
                    terms.append(str(t).strip().lower())
        elif isinstance(data, list):
            for w in data:
                t = w.get("term") if isinstance(w, dict) else str(w)
                if t and str(t).strip():
                    terms.append(str(t).strip().lower())
    if terms_csv:
        for t in terms_csv.split(","):
            if t.strip():
                terms.append(t.strip().lower())
    # Deduplicate preserving order
    seen, out = set(), []
    for t in terms:
        if t not in seen:
            seen.add(t)
            out.append(t)
    return out


def match_any(text: str, terms: list[str]) -> list[str]:
    low = (text or "").lower()
    return [t for t in terms if t in low]


def build_digest(terms: list[str], max_per_cat: int = 8) -> dict:
    alerts_data = load_window_js("changelog_alerts.js")
    ted_data = load_window_js("ted_bandi_aperti.js")
    giur_data = load_window_js("giurisprudenza.js")
    os_data = load_window_js("opensanctions.js")
    uni_data = load_window_js("universita_concorsi.js")

    hits = {"events": [], "ted": [], "tar": [], "edes": [], "universita": []}

    for ev in alerts_data.get("events", []):
        hay = f"{ev.get('title','')} {ev.get('detail','')} {ev.get('reg','')} {ev.get('src','')} {' '.join(ev.get('tags',[]))}"
        m = match_any(hay, terms) if terms else ["generale"]
        if m:
            hits["events"].append({
                "src": ev.get("src", ""),
                "sev": ev.get("sev", "med"),
                "dt": ev.get("dt", ""),
                "title": ev.get("title", ""),
                "detail": ev.get("detail", "")[:220],
                "matched": m[:3],
            })

    for t in ted_data.get("tenders", []):
        hay = f"{t.get('buyer','')} {t.get('title','')} {t.get('sec','')} {t.get('city','')}"
        m = match_any(hay, terms) if terms else ["generale"]
        if m:
            hits["ted"].append({
                "id": t.get("id", ""),
                "buyer": t.get("buyer", ""),
                "eur": fmt_eur(t.get("eur", 0)),
                "deadDt": t.get("deadDt", ""),
                "title": (t.get("title", "") or "")[:140],
                "url": t.get("url", "https://ted.europa.eu/"),
                "matched": m[:3],
            })

    for r in giur_data.get("rulings", []):
        hay = f"{r.get('court','')} {r.get('obj','')} {r.get('cat','')} {r.get('comune','')} {r.get('cig','')}"
        m = match_any(hay, terms) if terms else ["generale"]
        if m:
            hits["tar"].append({
                "court": r.get("court", ""),
                "num": f"{r.get('num','')}/{r.get('yr','')}",
                "esito": r.get("esito", ""),
                "cat": r.get("cat", ""),
                "obj": (r.get("obj", "") or "")[:160],
                "matched": m[:3],
            })

    for o in os_data.get("crossMatches", []):
        hay = f"{o.get('name','')} {o.get('itName','')} {o.get('itCf','')} {o.get('dataset','')} {o.get('sanctions','')}"
        m = match_any(hay, terms) if terms else ["generale"]
        if m:
            hits["edes"].append({
                "name": o.get("name", ""),
                "cf": o.get("itCf", ""),
                "dataset": o.get("dataset", ""),
                "eur": fmt_eur(o.get("itEur", 0)),
                "matched": m[:3],
            })

    for b in uni_data.get("openBandi", []):
        hay = f"{b.get('ateneo','')} {b.get('titolo','')} {b.get('ssd','')} {b.get('ch','')}"
        m = match_any(hay, terms) if terms else ["generale"]
        if m:
            hits["universita"].append({
                "ateneo": b.get("ateneo", ""),
                "scad": b.get("scad", ""),
                "ch": b.get("ch", ""),
                "titolo": (b.get("titolo", "") or "")[:130],
                "url": b.get("url", "https://bandi.mur.gov.it/"),
                "matched": m[:3],
            })

    # Enforce GDPR 0-CF16 check before returning
    payload = {
        "generatedAt": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "terms": terms,
        "counts": {k: len(v) for k, v in hits.items()},
        "items": {k: v[:max_per_cat] for k, v in hits.items()},
    }
    raw_check = json.dumps(payload, ensure_ascii=False)
    if CF16_RX.search(raw_check):
        raise RuntimeError("GDPR 0-CF16 gate failed in generated digest!")
    return payload


def render_markdown(digest: dict, newsroom: str) -> str:
    c = digest["counts"]
    lines = [
        f"# Rassegna Investigativa Mattutina — {newsroom}",
        f"*Generato il {digest['generatedAt']} · Watchlist: {', '.join(digest['terms']) or 'Tutte le fonti'} · GDPR 0-PF/0-CF16*",
        "",
        f"- **Eventi & Alert 2025–2026:** {c['events']} match",
        f"- **Bandi UE Aperti (TED):** {c['ted']} gare attive",
        f"- **Sentenze TAR / CdS (OpenGA):** {c['tar']} pronunce",
        f"- **Incroci OpenSanctions / EU EDES:** {c['edes']} segnalazioni PG",
        f"- **Bandi Universitari MUR Aperti:** {c['universita']} bandi",
        "",
    ]
    if digest["items"]["events"]:
        lines.append("## 1. Alert Prioritari (AGCM, TAR, Art. 143, Manovra)")
        for e in digest["items"]["events"]:
            lines.append(f"- **[{e['src']}] {e['title']}** ({e['dt']}) — {e['detail']} *(tag: {', '.join(e['matched'])})*")
        lines.append("")
    if digest["items"]["ted"]:
        lines.append("## 2. Bandi UE Aperti Sopra Soglia (TED Europa)")
        for t in digest["items"]["ted"]:
            lines.append(f"- **{t['buyer']}** — **{t['eur']}** (scad. {t['deadDt']}): {t['title']} ([TED]({t['url']}))")
        lines.append("")
    if digest["items"]["tar"]:
        lines.append("## 3. Sentenze TAR & Consiglio di Stato (OpenGA)")
        for r in digest["items"]["tar"]:
            lines.append(f"- **{r['court']} {r['num']}** ({r['esito']} · {r['cat']}): {r['obj']}")
        lines.append("")
    if digest["items"]["edes"]:
        lines.append("## 4. Incroci Sanzioni Internazionali / EU EDES (Solo PG)")
        for o in digest["items"]["edes"]:
            lines.append(f"- **{o['name']}** (`{o['cf']}`) · {o['dataset']} · Appalti ANAC Italia: **{o['eur']}**")
        lines.append("")
    lines.append("---")
    lines.append("*Nota redazionale: segnali statistici descrittivi su Open Data istituzionali (CC BY 4.0 / IODL 2.0). Verificare sempre gli atti originali prima della pubblicazione.*")
    return "\n".join(lines)


def render_html(digest: dict, newsroom: str) -> str:
    c = digest["counts"]
    e = html.escape
    def sec(title, rows_html):
        if not rows_html:
            return ""
        return f"<h2 style='font-family:Georgia,serif;color:#0b1f3a;font-size:17px;border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin:22px 0 10px;'>{e(title)}</h2>{rows_html}"

    ev_html = "".join(
        f"<div style='padding:9px 12px;margin-bottom:8px;border-left:3px solid {'#dc2626' if x['sev']=='high' else '#1d4ed8'};background:#f8fafc;border-radius:0 6px 6px 0;'>"
        f"<div style='font-size:11px;font-weight:700;color:#475569;'>{e(x['src'])} · {e(x['dt'])}</div>"
        f"<div style='font-size:13.5px;font-weight:700;color:#0f172a;margin:2px 0;'>{e(x['title'])}</div>"
        f"<div style='font-size:12.5px;color:#334155;'>{e(x['detail'])}</div></div>"
        for x in digest["items"]["events"]
    )
    ted_html = "".join(
        f"<div style='padding:8px 12px;margin-bottom:7px;border:1px solid #e2e8f0;border-radius:6px;'>"
        f"<strong>{e(x['buyer'])}</strong> · <span style='color:#047857;font-weight:700;'>{e(x['eur'])}</span> · Scad. {e(x['deadDt'])}<br/>"
        f"<span style='font-size:12.5px;color:#334155;'>{e(x['title'])}</span> · <a href='{e(x['url'])}' style='color:#1d4ed8;'>Apri TED ↗</a></div>"
        for x in digest["items"]["ted"]
    )
    tar_html = "".join(
        f"<div style='padding:8px 12px;margin-bottom:7px;border:1px solid #e2e8f0;border-radius:6px;'>"
        f"<strong>{e(x['court'])} {e(x['num'])}</strong> ({e(x['esito'])} · {e(x['cat'])})<br/>"
        f"<span style='font-size:12.5px;color:#334155;'>{e(x['obj'])}</span></div>"
        for x in digest["items"]["tar"]
    )
    return f"""<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8"/><title>Digest Mattutino — {e(newsroom)}</title></head>
<body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f1f5f9;margin:0;padding:24px;color:#0f172a;">
<div style="max-width:740px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
  <div style="background:#0b1f3a;color:#ffffff;padding:20px 26px;">
    <div style="font-size:10.5px;letter-spacing:0.08em;text-transform:uppercase;color:#93c5fd;font-weight:700;">OSSERVATORIO SPESA PUBBLICA ITALIA · DATA-DESK NEWSROOM</div>
    <h1 style="font-family:Georgia,serif;margin:6px 0 4px;font-size:22px;">Rassegna Investigativa — {e(newsroom)}</h1>
    <div style="font-size:12px;color:#cbd5e1;">Aggiornato: {e(digest['generatedAt'])} · Watchlist: {e(', '.join(digest['terms']) or 'Tutte le fonti')}</div>
  </div>
  <div style="padding:18px 26px;">
    <table style="width:100%;border-collapse:collapse;margin-bottom:14px;"><tr>
      <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;"><div style="font-size:10px;color:#64748b;font-weight:700;">ALERT</div><strong style="font-size:18px;">{c['events']}</strong></td>
      <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;"><div style="font-size:10px;color:#64748b;font-weight:700;">BANDI TED</div><strong style="font-size:18px;">{c['ted']}</strong></td>
      <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;"><div style="font-size:10px;color:#64748b;font-weight:700;">SENTENZE TAR</div><strong style="font-size:18px;">{c['tar']}</strong></td>
      <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;"><div style="font-size:10px;color:#64748b;font-weight:700;">EDES / PG</div><strong style="font-size:18px;">{c['edes']}</strong></td>
    </tr></table>
    {sec("1. Alert Prioritari (AGCM, TAR, Art. 143, Manovra)", ev_html)}
    {sec("2. Bandi UE Aperti Sopra Soglia (TED Europa)", ted_html)}
    {sec("3. Sentenze TAR & Consiglio di Stato (OpenGA)", tar_html)}
    <div style="margin-top:24px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
      <strong>GDPR 0-PF / 0-CF16:</strong> dati estratti esclusivamente da Open Data ufficiali su enti pubblici e persone giuridiche (P.IVA). Indicatori statistici descrittivi da riscontrare sempre sugli atti originali.
    </div>
  </div>
</div></body></html>"""


def render_slack_payload(digest: dict, newsroom: str) -> dict:
    c = digest["counts"]
    blocks = [
        {"type": "header", "text": {"type": "plain_text", "text": f"Rassegna Investigativa — {newsroom}"}},
        {"type": "context", "elements": [{"type": "mrkdwn", "text": f"*{digest['generatedAt']}* · Watchlist: `{', '.join(digest['terms']) or 'Tutte'}` · Alert: *{c['events']}* | TED: *{c['ted']}* | TAR: *{c['tar']}* | EDES: *{c['edes']}*"}]},
        {"type": "divider"},
    ]
    for e in digest["items"]["events"][:5]:
        blocks.append({"type": "section", "text": {"type": "mrkdwn", "text": f"*[{e['src']}] {e['title']}* ({e['dt']})\n{e['detail']}"}})
    for t in digest["items"]["ted"][:3]:
        blocks.append({"type": "section", "text": {"type": "mrkdwn", "text": f"*[TED UE · {t['eur']}]* {t['buyer']} (scad. {t['deadDt']})\n<{t['url']}|{t['title']}>"}})
    return {"blocks": blocks}


def main():
    ap = argparse.ArgumentParser(description="Generate Morning Investigative Digest for Newsrooms")
    ap.add_argument("--watchlist", default="", help="Path to exported watchlist/folder JSON")
    ap.add_argument("--terms", default="", help="Comma-separated watchlist terms (e.g. Roma,Lazio,sanit,consip)")
    ap.add_argument("--newsroom", default="Redazione Inchieste", help="Newsroom name")
    ap.add_argument("--max-per-cat", type=int, default=8)
    ap.add_argument("--out-html", default="", help="Write HTML email digest")
    ap.add_argument("--out-md", default="", help="Write Markdown digest")
    ap.add_argument("--out-slack", default="", help="Write Slack Block Kit JSON")
    ap.add_argument("--slack-webhook", default="", help="Optional Slack Incoming Webhook URL")
    args = ap.parse_args()

    terms = load_watchlist(args.watchlist, args.terms)
    digest = build_digest(terms, max_per_cat=args.max_per_cat)
    print(f"DIGEST_OK | terms={len(terms)} | counts={digest['counts']}")

    if args.out_md:
        pathlib.Path(args.out_md).write_text(render_markdown(digest, args.newsroom), encoding="utf-8")
    if args.out_html:
        pathlib.Path(args.out_html).write_text(render_html(digest, args.newsroom), encoding="utf-8")
    if args.out_slack:
        pathlib.Path(args.out_slack).write_text(json.dumps(render_slack_payload(digest, args.newsroom), ensure_ascii=False, indent=2), encoding="utf-8")
    if args.slack_webhook:
        req = urllib.request.Request(
            args.slack_webhook,
            data=json.dumps(render_slack_payload(digest, args.newsroom)).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            print("SLACK_WEBHOOK_STATUS:", resp.status)


if __name__ == "__main__":
    main()
