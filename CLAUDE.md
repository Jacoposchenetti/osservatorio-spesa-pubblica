# osservatorio-spesa-pubblica

Piattaforma open-data di audit civico, controllo fiscale e verifica formale in **Lean 4** sulla spesa pubblica italiana: **7.896 Comuni** (SIOPE 2017–2026*, PCC, IRPEF, ISPRA 2025, SOSE 2023), **21 Regioni/P.A. & 204 ASL/Ospedali** (SIOPE Sanità 2019–2025, NSG-LEA 2023–2024, Mobilità € 5,15 Mld), **29.071 enti PA negli appalti ANAC 2019–2026** (5,44M CIG), **Partecipate MEF TUSP 2023**, **Fondi UE OpenCoesione 2014–2027** e **Generatore Istanze FOIA con 9.237 PEC IndicePA**.

- **Web App live (Firebase Hosting Spark — archivi SQLite FTS5 completi):** `https://osservatorio-spesa-italia.web.app`
- **Web App live (GitHub Pages):** `https://jacoposchenetti.github.io/osservatorio-spesa-pubblica/`
- **Metodologia & Data Dictionary:** `METHODOLOGY.md`
- **Pacchetto offline condivisibile:** `Osservatorio_Spesa_Pubblica_Italia.zip` (~8,4 MB)

## Architettura & Pipeline principali

| Script Python | Output in `app/` | Copertura |
|---|---|---|
| `fetch_siope_bulk.py` + `analyze_italy_bulk.py` | `data.js`, `history.js`, `extras.js` | 7.896 Comuni: SIOPE 2017–2026*, PCC MEF 2019–2026 S1 (8 anni TMR), curve mensili, shock, 14 proxy |
| `generate_lean_italy.py` + `generate_lean_level2a.py` | `lean/BilanciComuni/Certificates*.lean` | **242 teoremi Lean 4.24.0** (`0 sorry`) in centesimi interi (`Rules.lean`) |
| `fetch_anac_bdncp.py` + `build_anac_multiyear.py` | `anac_radar.js`, `sectors.js` | **10 anni 2017–2026** (117 archivi CIG), ~6,0M CIG, 29k+ enti PA, RF1–RF6 (escl. AQ), 12 settori civici |
| `build_public_entities_finance.py` | `public_finance.js` | 286 OSL comunali + 725 macro-enti PA (Regioni, ASL, Ministeri, Province, Università) |
| `build_econometrics.py` | `econometrics.js` | Effetto soglia (bunching € 40k/140k/150k) & ritardi/sforamenti esecuzione |
| `build_peers_elections.py` | `peers_elections.js` | Gemelli Statistici (Z-score MAD, 15 cluster) + Elezioni/Commissariati Viminale DAIT |
| `build_pnrr_subappalti.py` | `pnrr_subappalti.js` | Avanzamento PNRR/PNC + 334.301 subappalti ANAC |
| `build_bid_rigging.py` | `bid_rigging.js` | Screen concorrenza OCSE/AGCM su 13,93M partecipanti (71.084 gare competitive) |
| `build_partecipate.py` | `partecipate.js` | MEF Tesoro 2023 (53.656 legami, 7.979 società, bilanci 5 anni, TUSP art. 20 lett. b/e + ANAC) |
| `build_forensics_cup.py` | `forensics_cup.js` | Legge di Benford (MAD Nigrini), Soglia chirurgica 97–100% e Aggregazione CUP (5,23M link) |
| `build_ipa_pec.py` | `ipa_pec.js` | 9.237 PEC istituzionali AgID IndicePA (100% Comuni) per Generatore Istanze FOIA `.docx` |
| `build_eu_cohesion.py` | `eu_cohesion.js` | OpenCoesione 2014–2027 (1,395M progetti UE) + Doppio Flusso (255 P.IVA UE+ANAC) |
| `build_fiscal_benchmark.py` | `fiscal_benchmark.js` | MEF Finanze IRPEF **2017 & 2024** (7.896/7.896, delta reddito) vs Tributi SIOPE & Criticità |
| `build_services_outcome.py` | `services_outcome.js` | Qualità Servizi: ISPRA Catasto Rifiuti **2017–2025** (9 anni, 7.779 comuni) + MEF/SOSE OpenCivitas 2023 (6.545 RSO) |
| `build_sanita_lea.py` | `sanita_lea.js` | **Sanità Regionale & LEA**: 21 Regioni/P.A. (NSG-LEA **2022–2024**, Mobilità € 5,15 Mld, PdR) + 204 ASL/Ospedali (SIOPE **2017–2025**, 9 anni: Gettonisti `3136`, Malasanità `5597`, Privato accreditato, Psichiatria `3121` + PCC + ANAC) |
| `build_patrimonio_searchdb.py` + `harvest_at_art30.py` + `harvest_at_art26.py` | `patrimonio_summary.js`, `patrimonio_ui.js`, `patrimonio_db/` | **Patrimonio PA 2024 + 7.896 Portali AT**: 3,36M immobili MEF, 636k concessioni/atti Art. 30 & Art. 26–27 (SQLite FTS5) + Kit manuale (`build_manual_kit.py`, `import_manual_files.py`) |
| `build_municipi_atti.py` | `atti_municipi_summary.js`, `municipi_ui.js`, `atti_municipi_db/` | **Municipi & Atti 10 Città Metropolitane**: 81 Municipi/Quartieri/Circoscrizioni, 113.311 atti/delibere/appalti/concessioni (10 shard SQLite FTS5) |
| `fetch_leggi_bilancio.py` + `harvest_lobby_camera.py` + `fetch_parlamento_iter.py` + `enrich_bilancio_vertici_emendamenti.py` + `build_leggi_bilancio_politica.py` | `leggi_bilancio_politica.js`, `leggi_bilancio_ui.js`, `tooltip.js` | **Leggi di Bilancio (2019–2026) & Lobby**: 8 Manovre (7.261 commi, 295 stanziamenti, 98 micro), schede cliccabili (emendamenti Camera + firmatari, relatori, Sindaci, Presidenti Regione, Wikipedia IT, Partecipate MEF), DiD bipartisan su 7.771 Sindaci, Lobbying Camera (369 PG) × 6M ANAC (89 match), tooltip globali |
| `build_donazioni_partiti_anac.py` + `build_mancette_regionali.py` + `build_rna_misure.py` | `donazioni_partiti_anac.js`, `mancette_regionali.js`, `rna_misure_adhoc.js`, `dati_politica_extra_ui.js` | **Donazioni Partiti L. 3/2019 (solo PG 2021–2026) × 6M ANAC (13 grafici a torta)**, **Sovvenzioni Regionali Art. 26–27** (Parrocchie, Sagre/Pro Loco, Coop, Associazioni) e **RNA MiMIT** (2.649 misure 2025–26, 192 Aiuti ad hoc). GDPR 0-PF/0-CF16 |
| `build_5x1000_terzo_settore.py` + `build_mafia_tuel_amministratori.py` | `cinque_per_mille.js`, `mafia_tuel_amm.js` | **5×1000 Nazionale AdE (80.610 enti, Test di Sproporzione Manovra/5×1000 & RUNTS)** + **Art. 143 TUEL Scioglimenti Mafia 1991–2026 (379 decreti, 281 Comuni, 76 OSL = 7,5× media, badge Scheda Comune)** + **Anagrafe Amministratori Regionali DAIT (866)** |
| `build_2x1000_partiti.py` + `build_agcm_cdc.py` + `build_agea_demanio.py` | `due_per_mille_partiti.js`, `agcm_cdc.js`, `agea_demanio.js` | **2×1000 MEF Partiti (2015–2025, € 215,94M) vs Donazioni PG**, **AGCM Antitrust (222 sanzioni € 5,44 Mld × 6M ANAC = € 212,70 Mld) + Corte dei Conti**, **FEASR/PSR Nazionale (1,54M progetti, 65k PG € 3,08 Mld) & Demanio Marittimo/Acque (962)** + **Ricerca Universale & Dossier Impresa unificati** |
| `build_giurisprudenza.py` + `build_ted_bandi_aperti.py` + `build_opensanctions.py` + `build_changelog_alerts.py` + `.github/workflows/auto-refresh.yml` | `giurisprudenza.js`, `ted_bandi_aperti.js`, `opensanctions.js`, `changelog_alerts.js`, `alerts.xml`, `alerts_ui.js` | **Giurisprudenza OpenGA (31/31 TAR & CdS 2025–26: 120k sentenze → 10.286 spesa pubblica, 401 Comuni, 333 CIG) + Corte dei Conti live (391k)** · **TED UE Bandi Aperti Italia (1.770 gare attive, € 38,57 Mld indicizzati)** · **OpenSanctions Sanzioni/EDES solo PG (77.526 PG, 48 Italia, cross-match ANAC)** · **Pipeline CI settimanale GitHub Actions (GDPR 0-CF16 Gate)** · **Centro Alert, Watchlist (`Export/Import JSON`) & Feed RSS 2.0 (`alerts.xml`)** |
| `build_universita_concorsi.py` + `build_mur_ustat_atenei.py` + `tools/audit_concorso_uni.py` | `universita_concorsi.js`, `atenei_ustat.js`, `universita_ui.js` | **Concorsi Universitari & MUR USTAT (GDPR 0-PF)**: 858 bandi MUR aperti + 16.909 inPA + 14.122 chiamate Art. 18/24 + 4.501 sentenze TAR/CdS Concorsi (30,2% annullate) + 100 Atenei USTAT (€ 4,44 Mld tasse 2024, 89.786 ruolo vs 36.652 a contratto = 29,0% precariato) + Audit OpenAlex client-side |
| `build_albi_pretori.py` + `build_idrogeo_rischio.py` + `build_consob_sanzioni.py` + `build_anomalie_incrociate.py` | `albi_pretori.js` (+2 `.json.gz`), `idrogeo_rischio.js` (+`idrogeo_comuni.json.gz`), `consob_sanzioni.js`, `anomalie_incrociate.js`, `anomalie_albi_ui.js`, `lazy_data_loader.js` | **Motore Universale Albi Pretori (7.896/7.896 Comuni · 7.882 siti IndicePA · 4.120 CMS AT · 252 AlboPOP · 8.570 atti live + 6 ricerche PDF + FOIA PEC)** · **ISPRA IdroGEO (7.512 Comuni · Frane P3+P4 & Alluvioni P2/P3)** · **CONSOB Sanzioni PG (38)** · **Radar Top Anomalie Incrociate (1.323 segnali su 5 piste) + Grafo Follow the Money (PNG 3× / SVG)** · **Lazy-Load Boot (-8,2 MB JS sincrono)** · **BYOK Registro Imprese** |
| `tools/audit_registro_imprese_privato.py` | `data/private_ri_audit/` (gitignored) | Audit privato locale via Openapi.com (`--dry-run`, cache su disco, incrocio sedi/PEC/soci) |

## Frontend (`app/`)

- `app/index.html`, `app/styles.css`, `app/editorial_ux.css`, `app/app.js`, `app/shell_ui.js`, `app/aleph_search_ui.js`, `app/agent_ui.js`, `app/universita_ui.js`, `app/lib/` (`chart.umd.min.js`, `jspdf`, `docx_export.js`).
- **UX v2 Editoriale Light**: Sidebar collassabile/ridimensionabile (6 domini, max 2 livelli, icone SVG disegnate), **Home · Command Center**, **Ricerca Integrale OCCRP Aleph** (`Ctrl+K`, 15 fonti), **Dossier Entità a 4 tab (880px + Tutto schermo)**, **Assistente AI Agentico Ibrido & Co-Autore Report Studio** (Motore Locale Gratis + Gemini / OpenAI / Ollama locale), Deep-Link condivisibili e Report Studio (`.docx` / `.pdf`).

## Pipeline Certificati Consuntivi Viminale (2016–2018, separata)

Script in `scripts/`, dati in `data/raw/` e `data/parsed/`, report in `report/`: verifica di coerenza interna sui 109 capoluoghi (**366.128 teoremi** in `lean/BilanciComuni.lean` + `Regole.lean`). Lean è fissato a **4.24.0** (la 4.37.1 è bloccata da ASR Defender).

## Regole di rilascio e sicurezza

1. **Repo pubblico**: **mai** fare commit, push o deploy su `main` / `gh-pages` senza conferma esplicita dell'utente.
2. **GDPR 0-CF Gate obbligatorio**: prima di ogni commit verificare **0** occorrenze di Codici Fiscali di persone fisiche (`\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b`) in `app/`, `tools/` e `*.md`. Solo P.IVA/CF a 11 cifre di persone giuridiche e link ufficiali ANAC.
3. **Licenza InfoCamere**: mai committare dati estratti dal Registro Imprese (`data/` è in `.gitignore`).
4. **Deploy atomico `gh-pages`**: dopo commit e push su `main`, usare `git commit-tree "main^{tree}:app" -p $(git rev-parse gh-pages)` + `git update-ref refs/heads/gh-pages` + `git push origin gh-pages`.
5. **Validazione pre-deploy**: eseguire `node --check app/app.js`, GDPR 0-CF check, test Playwright E2E (`channel="msedge"`) e rebuild di `Osservatorio_Spesa_Pubblica_Italia.zip`.
