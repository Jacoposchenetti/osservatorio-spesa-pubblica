"""
Genera il Kit Operativo per la Raccolta Manuale dei Comuni non automatizzabili:
  1. data/manual_import/Comuni_Da_Verificare_Manualmente.xlsx (3 fogli ordinati per popolazione DESC):
     - WAF_Bloccati (Comuni con WAF su homepage o AT + Roma Capitale, con link diretti browser)
     - Robots_Restrittivo (1.037 Comuni con robots.txt Disallow, ordinati per popolazione)
     - Errori_Tecnici (DNS rotto, HTTP 404/401/500, timeout, SSL rotto)
  2. data/manual_import/LEGGIMI.md con istruzioni rapide + cartelle pronte per i principali Comuni.
"""
import json
import os
import sqlite3
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CENSUS_DB = os.path.join(BASE_DIR, "data", "at_census", "census.sqlite")
IPA_JS = os.path.join(BASE_DIR, "app", "ipa_pec.js")
OUT_DIR = os.path.join(BASE_DIR, "data", "manual_import")
XLSX_PATH = os.path.join(OUT_DIR, "Comuni_Da_Verificare_Manualmente.xlsx")
os.makedirs(OUT_DIR, exist_ok=True)


def load_pec_map():
    if not os.path.exists(IPA_JS):
        return {}
    raw = open(IPA_JS, encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";")
    return json.loads(raw).get("byCf", {})


def style_sheet(ws, headers, rows):
    ws.append(headers)
    hfill = PatternFill("solid", fgColor="0B1F3A")
    hfont = Font(bold=True, color="FFFFFF", size=10)
    for cell in ws[1]:
        cell.fill = hfill
        cell.font = hfont
        cell.alignment = Alignment(horizontal="left", vertical="center")
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{openpyxl.utils.get_column_letter(len(headers))}{max(2, len(rows)+1)}"

    for rw in rows:
        ws.append(rw)
    # Turn URL columns into clickable hyperlinks
    for col_idx, h in enumerate(headers, 1):
        if "URL" in h or "Link" in h:
            for r_idx in range(2, len(rows) + 2):
                cell = ws.cell(row=r_idx, column=col_idx)
                v = str(cell.value or "").strip()
                if v.startswith("http"):
                    cell.hyperlink = v
                    cell.font = Font(color="0284C7", underline="single", size=10)
    widths = [24, 16, 12, 12, 14, 24, 42, 42, 34, 26]
    for i, w in enumerate(widths[:len(headers)], 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w


def main():
    pec_map = load_pec_map()
    con = sqlite3.connect(CENSUS_DB)
    all_rows = con.execute("""
        SELECT cf, nome, regione, provincia, pop, seed_url, final_url, status, at_url, at_status, opendata_url
        FROM census
        ORDER BY pop DESC
    """).fetchall()
    con.close()

    waf_rows = []
    rob_rows = []
    err_rows = []

    for cf, nome, reg, prov, pop, seed, fin, st, at_u, at_st, od_u in all_rows:
        pec = (pec_map.get(cf) or [""])[0]
        url_main = fin or seed
        folder_hint = f"data/manual_import/{nome.upper().replace(' ', '_')}_{cf}/"

        # Roma Capitale gets explicit entry in WAF_Bloccati for Bandi/Albo gedalbonet
        if cf == "02438750586":
            waf_rows.append([
                nome, reg, prov, pop, cf, "WAF su Albo gedalbonet / Bandi",
                "https://www.comune.roma.it/web/it/bandi-e-concorsi.page",
                "https://www.comune.roma.it/gedalbonet/",
                pec, folder_hint,
            ])
            continue

        if st == "waf_blocked" or at_st == "waf_blocked":
            motivo = "WAF Homepage" if st == "waf_blocked" else "WAF Sezione AT"
            waf_rows.append([nome, reg, prov, pop, cf, motivo, url_main, at_u or od_u, pec, folder_hint])
        elif st == "robots_blocked" or at_st == "robots_blocked":
            rob_rows.append([nome, reg, prov, pop, cf, "robots.txt Disallow", url_main, at_u or od_u, pec, folder_hint])
        elif st != "ok" or (at_st not in ("ok", "")):
            motivo = f"Home: {st}" if st != "ok" else f"AT: {at_st}"
            err_rows.append([nome, reg, prov, pop, cf, motivo, url_main, at_u or od_u, pec, folder_hint])

    wb = openpyxl.Workbook()
    ws_waf = wb.active
    ws_waf.title = "WAF_Bloccati"
    hdr = ["Comune", "Regione", "Provincia", "Popolazione", "CF Ente", "Motivo", "Link Sito / Bandi", "Link AT / Albo / OpenData", "PEC IndicePA", "Cartella Drop-In"]
    style_sheet(ws_waf, hdr, waf_rows)

    ws_rob = wb.create_sheet("Robots_Restrittivo")
    style_sheet(ws_rob, hdr, rob_rows)

    ws_err = wb.create_sheet("Errori_Tecnici")
    style_sheet(ws_err, hdr, err_rows)

    wb.save(XLSX_PATH)

    # Create ready-to-use drop-in folders for the top 5 WAF cities (Roma, Milano, etc.)
    for r in waf_rows[:5]:
        d = os.path.join(OUT_DIR, f"{r[0].upper().replace(' ', '_')}_{r[4]}")
        os.makedirs(d, exist_ok=True)

    readme = f"""# Kit Raccolta Manuale — Comuni con WAF, robots.txt restrittivo o errori tecnici

Questo kit ti permette di integrare manualmente (dal tuo browser umano, senza forzare alcun WAF) i documenti dei Comuni che non è stato possibile acquisire automaticamente.

## File di riferimento
- **Excel prioritizzato per popolazione:** `Comuni_Da_Verificare_Manualmente.xlsx`
  - **Foglio 1 — `WAF_Bloccati` ({len(waf_rows):,} Comuni):** i Comuni con blocco anti-bot (in cima: Roma per Bandi/Albo, Milano homepage, ecc.).
  - **Foglio 2 — `Robots_Restrittivo` ({len(rob_rows):,} Comuni):** i Comuni il cui `robots.txt` blocca i crawler automatici.
  - **Foglio 3 — `Errori_Tecnici` ({len(err_rows):,} Comuni):** Comuni con DNS errato, pagina AT 404/401, certificato SSL scaduto o timeout.

## Come aggiungere nuovi file in 30 secondi
1. Apri nel tuo browser il link del Comune che vuoi verificare (es. Roma Bandi/Chioschi, Milano, o qualsiasi Comune dall'Excel).
2. Scarica i file pubblici ufficiali (`.csv`, `.ods`, `.xlsx`, `.xls` o `.pdf` di determine/concessioni/canoni/contributi) dentro la relativa sottocartella in `data/manual_import/<NOME_COMUNE>_<CF>/` (es. `data/manual_import/ROMA_02438750586/`).
3. Esegui (o chiedi ad Antigravity di eseguire):
   ```
   python import_manual_files.py
   ```
4. Lo script estrarrà automaticamente tabelle e testo dai file, applicherà il **filtro GDPR 0-CF rigoroso** (oscurando eventuali persone fisiche) e aggiornerà l'archivio dell'Osservatorio!
"""
    with open(os.path.join(OUT_DIR, "LEGGIMI.md"), "w", encoding="utf-8") as f:
        f.write(readme)

    print(f"Manual kit created: {XLSX_PATH}")
    print(f"  WAF_Bloccati={len(waf_rows):,} | Robots_Restrittivo={len(rob_rows):,} | Errori_Tecnici={len(err_rows):,}")
    print("  Top 8 WAF_Bloccati:", [(r[0], r[3], r[5]) for r in waf_rows[:8]])
    print("  Top 8 Robots_Restrittivo:", [(r[0], r[3]) for r in rob_rows[:8]])


if __name__ == "__main__":
    main()
