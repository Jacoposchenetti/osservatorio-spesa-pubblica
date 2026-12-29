"""
Audit Privato Locale di Singoli Concorsi Universitari (Stile giornalismo d'inchiesta)
====================================================================================
USO ESCLUSIVAMENTE LOCALE SUL PROPRIO PC — NON COMMITTARE MAI I REPORT NOMINATIVI!
Gli output vengono salvati in `data/private_uni_audit/` (gitignored).

Funzionalità:
1. Legge facoltativamente il PDF del bando / verbale (richiede `pypdf` o `pdfplumber` se usato)
   e segnala clausole tipiche da "bando fotografia" (finestra stretta, tetti pubblicazioni bassi,
   peso orale >= titoli, requisiti ultra-specifici).
2. Disambigua ogni commissario e candidato tramite OpenAlex API (gratuita, 250M+ pubblicazioni),
   accettando ORCID o OpenAlex ID (`--orcid` / scelta manuale) per evitare falsi positivi da omonimia.
3. Calcola la matrice di Co-Authorship Commissari x Candidati (numero paper co-firmati + DOI + anni)
   e la condivisione della stessa istituzione.
4. Confronta la produzione scientifica reale (paper, citazioni, h-index) con i punteggi Titoli/Orale
   estratti dal verbale di concorso.
5. Esporta un dossier Markdown in `data/private_uni_audit/` (opzione `--anonymize` per sostituire
   automaticamente tutti i nomi con `Commissario 1..N` e `Candidato A..Z` prima della pubblicazione).

Esempio d'uso:
  python tools/audit_concorso_uni.py \\
    --ateneo "Sapienza" --codice "DR-123-2026" \\
    --commissari "Giorgio Parisi" "Federico Ricci-Tersenghi" \\
    --candidati "Francesco Zamponi:26:30:win" "Marc Mezard:28:22" \\
    --anonymize
"""
import argparse
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "data" / "private_uni_audit"
UA = {"User-Agent": "OsservatorioSpesaPubblica-LocalAudit/1.0 (mailto:local@localhost)"}


def oa_get(url: str) -> dict:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def resolve_author(spec: str, interactive: bool = True) -> dict:
    """Resolve an author by ORCID (0000-...), OpenAlex ID (A...), or Name."""
    s = spec.strip()
    if re.match(r"^A\d+$", s):
        a = oa_get(f"https://api.openalex.org/authors/{s}")
        results = [a]
    elif re.match(r"^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$", s):
        a = oa_get(f"https://api.openalex.org/authors/https://orcid.org/{s}")
        results = [a]
    else:
        j = oa_get(f"https://api.openalex.org/authors?search={urllib.parse.quote(s)}&per-page=5")
        results = j.get("results", [])

    if not results:
        return {"input": s, "oa_id": "", "name": s, "orcid": "", "affil": "Non trovato", "inst_id": "", "works": 0, "cites": 0, "h_index": 0}

    chosen = results[0]
    if interactive and len(results) > 1 and sys.stdin.isatty():
        print(f"\n[Disambiguazione anti-omonimia per '{s}']:")
        for idx, cand in enumerate(results):
            inst = (cand.get("last_known_institutions") or [{}])[0]
            print(f"  [{idx}] {cand.get('display_name')} | {inst.get('display_name','?')} ({inst.get('country_code','?')}) | ORCID={cand.get('orcid') or '-'} | works={cand.get('works_count',0)} cites={cand.get('cited_by_count',0)}")
        pick = input("Scegli indice [0]: ").strip()
        if pick.isdigit() and 0 <= int(pick) < len(results):
            chosen = results[int(pick)]

    inst = (chosen.get("last_known_institutions") or [{}])[0]
    return {
        "input": s,
        "oa_id": str(chosen.get("id", "")).replace("https://openalex.org/", ""),
        "name": chosen.get("display_name") or s,
        "orcid": str(chosen.get("orcid") or "").replace("https://orcid.org/", ""),
        "affil": f"{inst.get('display_name', 'N/D')} ({inst.get('country_code', '')})".strip(),
        "inst_id": str(inst.get("id") or ""),
        "works": int(chosen.get("works_count") or 0),
        "cites": int(chosen.get("cited_by_count") or 0),
        "h_index": int((chosen.get("summary_stats") or {}).get("h_index") or 0),
    }


def fetch_coauthored(id_a: str, id_b: str) -> tuple[int, list[dict]]:
    if not id_a or not id_b or id_a == id_b:
        return 0, []
    url = f"https://api.openalex.org/works?filter=authorships.author.id:{id_a},authorships.author.id:{id_b}&per-page=15&sort=publication_year:desc"
    j = oa_get(url)
    cnt = int((j.get("meta") or {}).get("count") or 0)
    works = [
        {"year": w.get("publication_year"), "title": w.get("title") or "", "doi": w.get("doi") or w.get("id") or ""}
        for w in j.get("results", [])
    ]
    return cnt, works


def extract_pdf_text(pdf_path: str) -> str:
    p = pathlib.Path(pdf_path)
    if not p.exists():
        return ""
    try:
        import pypdf  # type: ignore
        reader = pypdf.PdfReader(str(p))
        return "\n".join((pg.extract_text() or "") for pg in reader.pages)
    except Exception:
        pass
    try:
        import pdfplumber  # type: ignore
        with pdfplumber.open(str(p)) as pdf:
            return "\n".join((pg.extract_text() or "") for pg in pdf.pages)
    except Exception:
        return p.read_text(encoding="utf-8", errors="ignore")


def check_bando_flags(text: str) -> list[str]:
    if not text.strip():
        return []
    flags = []
    if re.search(r"art\.?\s*24\b.{0,25}(comma|c\.|co\.)\s*(5|6)\b|procedura\s+valutativa", text, re.I):
        flags.append("Procedura valutativa interna Art. 24 c. 5/6 L. 240/2010")
    if re.search(r"(comprovata|documentata|specifica)\s+esperienza.{0,60}(almeno\s+\d+\s+(mesi|anni)|presso\s+|nel\s+progetto)", text, re.I):
        flags.append("Clausola di esperienza altamente specifica ('bando fotografia' da verificare)")
    m_pub = re.search(r"massimo\s+(?:di\s+)?(\d{1,2})\s+pubblicazioni", text, re.I)
    if m_pub and int(m_pub.group(1)) <= 6:
        flags.append(f"Tetto pubblicazioni molto basso (max {m_pub.group(1)})")
    m_t = re.search(r"titoli[^0-9]{0,25}(\d{1,2})\s*(?:punti|/100)", text, re.I)
    m_o = re.search(r"(?:colloquio|orale|discussione)[^0-9]{0,25}(\d{1,2})\s*(?:punti|/100)", text, re.I)
    if m_t and m_o and int(m_o.group(1)) >= int(m_t.group(1)):
        flags.append(f"Peso prova orale ({m_o.group(1)} pt) >= titoli ({m_t.group(1)} pt)")
    return flags


def parse_cand_spec(spec: str) -> dict:
    # Format: "Nome Cognome[:titoli[:orale[:win]]]"
    parts = spec.split(":")
    name = parts[0].strip()
    titoli = float(parts[1]) if len(parts) > 1 and parts[1].strip() else None
    orale = float(parts[2]) if len(parts) > 2 and parts[2].strip() else None
    win = len(parts) > 3 and parts[3].strip().lower() in ("win", "vincitore", "1", "true", "si")
    return {"raw": name, "titoli": titoli, "orale": orale, "winner": win}


def main():
    ap = argparse.ArgumentParser(description="Audit privato locale di concorsi universitari (OpenAlex + Verbali)")
    ap.add_argument("--ateneo", default="Ateneo", help="Denominazione Ateneo")
    ap.add_argument("--codice", default="concorso", help="Codice bando / Decreto Rettorale")
    ap.add_argument("--bando-pdf", default="", help="Percorso opzionale a PDF/TXT del bando per check 'bando fotografia'")
    ap.add_argument("--commissari", nargs="+", required=True, help="Nomi, ORCID o OpenAlex ID dei commissari")
    ap.add_argument("--candidati", nargs="+", required=True, help="Candidati nel formato 'Nome[:titoli[:orale[:win]]]'")
    ap.add_argument("--anonymize", action="store_true", help="Anonimizza tutti i nomi nell'output Markdown (Commissario 1, Candidato A)")
    ap.add_argument("--non-interactive", action="store_true", help="Usa automaticamente il primo risultato OpenAlex (solo per test o quando passi ORCID/ID)")
    args = ap.parse_args()

    inter = not args.non_interactive
    comms = [resolve_author(c, interactive=inter) for c in args.commissari]
    cands = []
    for cs in args.candidati:
        meta = parse_cand_spec(cs)
        auth = resolve_author(meta["raw"], interactive=inter)
        auth.update(meta)
        cands.append(auth)

    c_lbl = lambda i: f"Commissario {i+1}" if args.anonymize else comms[i]["name"]
    k_lbl = lambda i: (f"Candidato {chr(65+i)}" + (" (Vincitore)" if cands[i]["winner"] else "")) if args.anonymize else (cands[i]["name"] + (" ★" if cands[i]["winner"] else ""))

    lines = [
        f"# Audit Concorso Universitario — {args.ateneo} ({args.codice})",
        f"_Generato in locale il {datetime.now().strftime('%Y-%m-%d %H:%M')} · Modalità: {'ANONIMIZZATA' if args.anonymize else 'NOMINATIVA PRIVATA (NON PUBBLICARE)'}_",
        "",
        "## 1. Matrice Co-Authorship Commissari × Candidati (OpenAlex)",
        "",
        "| Commissario | Candidato | Paper Co-firmati | Stessa Istituzione | Esempi DOI |",
        "|---|---|---:|:---:|---|",
    ]

    for ci, comm in enumerate(comms):
        for ki, cand in enumerate(cands):
            cnt, works = fetch_coauthored(comm["oa_id"], cand["oa_id"])
            same = "SÌ" if (comm["inst_id"] and comm["inst_id"] == cand["inst_id"]) else "No"
            ex = "; ".join(f"({w['year']}) {w['doi']}" for w in works[:3]) or "—"
            lines.append(f"| {c_lbl(ci)} | {k_lbl(ki)} | **{cnt}** | {same} | {ex} |")

    lines += [
        "",
        "## 2. Produzione Scientifica (OpenAlex) vs Punteggi Verbale",
        "",
        "| Candidato | Paper | Citazioni | h-index | Pt. Titoli | Pt. Orale | Totale |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    for ki, c in enumerate(cands):
        tot = (c["titoli"] or 0) + (c["orale"] or 0) if (c["titoli"] is not None or c["orale"] is not None) else None
        lines.append(
            f"| {k_lbl(ki)} | {c['works']} | **{c['cites']}** | {c['h_index']} | "
            f"{c['titoli'] if c['titoli'] is not None else '—'} | {c['orale'] if c['orale'] is not None else '—'} | "
            f"{f'{tot:.1f}' if tot is not None else '—'} |"
        )

    if args.bando_pdf:
        flags = check_bando_flags(extract_pdf_text(args.bando_pdf))
        lines += ["", "## 3. Segnali Estratti dal Testo del Bando", ""]
        for fl in (flags or ["Nessun segnale automatico rilevato."]):
            lines.append(f"- {fl}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", f"{args.ateneo}_{args.codice}")[:60]
    out_md = OUT_DIR / f"audit_{slug}.md"
    out_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\nReport salvato in locale (gitignored): {out_md}")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
