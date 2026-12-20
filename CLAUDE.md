# osservatorio-spesa-pubblica

Verifica formale in **Lean 4** e audit statistico di **tutti i 7.896 comuni italiani** sui flussi di cassa ufficiali **SIOPE** (Banca d'Italia / MEF-RGS, `siope.it/documenti/siope2/open/last/`), applicando i vincoli di finanza pubblica (TUEL D.Lgs. 267/2000 e D.Lgs. 118/2011) in aritmetica esatta (centesimi di euro, `Int`).

## Struttura

- `fetch_siope_bulk.py` — Scarica in ~18s i 5 archivi bulk ufficiali nazionali da Banca d'Italia (`SIOPE_ANAGRAFICHE.zip`, `SIOPE_USCITE/ENTRATE.2025/2026.zip`) in `data/siope_bulk/`.
- `analyze_italy_bulk.py` — Analisi nazionale in centesimi interi nativi su tutti i **7.896 comuni** (2025 chiuso + cronicità 2026, breakdown regionale, opacità SIOPE, outlier, composite risk score); produce `data/italy_audit_2025.json`.
- `generate_lean_italy.py` — Genera `lean/BilanciComuni/CertificatesItaly2025.lean` (217 teoremi nazionali su 92 comuni).
- `fetch_level2a_national.py` + `analyze_italy_level2a.py` — Livello 2A su tutti i 7.896 comuni: incrocia SIOPE 2025 con **ANAC BDNCP** (7.839 comuni) e **BDAP-MOP Opere Pubbliche** (7.848 comuni), producendo `data/italy_level2a_full.json`.
- `generate_lean_level2a.py` — Genera `lean/BilanciComuni/CertificatesLevel2A.lean` (25 teoremi Lean 4 cross-fonte ANAC-vs-SIOPE).
- `lean/BilanciComuni/Rules.lean` — Definizioni e teoremi strutturali in Lean 4 (art. 222 TUEL, art. 204 TUEL, partite di giro D.Lgs. 118/2011, equilibrio di cassa corrente, trasparenza/opacità SIOPE, coerenza ANAC-vs-SIOPE, monotonicità, quadratura saldo di cassa).
- `lean/BilanciComuni/CertificatesItaly2025.lean` + `CertificatesLevel2A.lean` — **242 teoremi nazionali** verificati dal kernel Lean 4.24.0 (zero `sorry`).
- `REPORT_ITALIA_2025.md` + `REPORT_ITALIA_L2_COMPLETO.md` — Report nazionali completi Livello 1 + Livello 2A (7.896 comuni) + Livello 2B (23 comuni prioritari verificati su Corte dei Conti / COSFEL / atti).
- `fetch_anac_bdncp.py` + `analyze_anac_forensics.py` — **Livello 3 (Radar Appalti & Anticorruzione ANAC BDNCP 2025–2026)**: scarica i 54 archivi ufficiali ANAC BDNCP (CIG, Aggiudicazioni, Aggiudicatari, Varianti, Fine-Contratto, Subappalti, Stazioni Appaltanti), analizza **2.995.517 CIG attivi ≥ € 5k** su **25.691 enti pubblici italiani** (7.887 Comuni, 167 ASL/Sanità, 26 Regioni, 44 USR/Ricostruzione, 462 Ministeri/Stato, 3.191 Partecipate/In-House, 5.512 Università/Scuole) e **405.388 imprese**, calcolando 6 red flag europei (RF1 Frazionamenti sotto soglia: 28.189 allarmi su 4.053 enti; RF2 Offerente unico: 50.329 gare; RF3 Monopolio Top-1; RF4 Somma Urgenza: 25.534 affidamenti; RF5 Varianti: 52.651 CIG; RF6 Bandi lampo: 8.053); genera `app/anac_radar.js` e `data/anac_forensics_summary.json`.
- `build_public_entities_finance.py` — Integra `app/public_finance.js` (0,30 MB): **286 Comuni** con Gestione Commissariale / OSL attiva in SIOPE, **725 grandi enti pubblici non comunali** (Regioni, ASL/Ospedali, Province/Città Metr., Ministeri, Università, Unioni di Comuni) con **Bilancio SIOPE 2025 + Debiti/Ritardi PCC MEF-RGS** (€ 4,38 Mld scaduti, di cui € 3,40 Mld nella sola Sanità/ASL), e abbina PCC via IndicePA (`data/public_entities/indicepa_amministrazioni.csv`) a 1.127 enti in Radar Appalti.
- `app/` + `Osservatorio_Spesa_Pubblica_Italia.zip` (6,48 MB) — Web app standalone 100% offline condivisibile con i colleghi (`app/index.html`): **Pilastro 1 (Bilanci 7.896 Comuni)**: serie storica SIOPE 2017–2025 + Play time-lapse, MEF-RGS PCC 2025/2024 (7.896/7.896), 286 Comuni con OSL attiva, mappa d'Italia su **14 proxy** + vista esplorativa `€/abitante`, spese 9 categorie + entrate 7 fonti (Autonomia %) + curva mensile Gen–Dic, confronti 2–4 comuni, Watchlist con note (`localStorage` + `.json`), 242 teoremi Lean 4; **Pilastro 2 (Radar Appalti & Enti Pubblici)**: ANAC BDNCP 2025–2026 su tutti i 25.691 enti pubblici + **Bilanci & Debiti ASL/Regioni/Province/Ministeri (725 enti)** + Frazionamenti RF1 + Ricerca Imprese/P.IVA + Singoli CIG; guida rapida 30s, spiegazioni inline `?` su ogni indicatore e glossario completo; export `.docx`/`.pdf`/`.csv`.
- `DOSSIER_AUDIT_8_COMUNI.md` + `deep_audit_level1.py` / `deep_audit_level2a.py` — Approfondimento Livello 1 + Livello 2 (curve mensili, PNRR, Corte dei Conti) sugli 8 comuni campione.
- `fetch_siope.py`, `analyze_siope.py`, `find_outliers.py`, `scan_opacity.py`, `generate_lean_proofs.py` — Script del pilota iniziale sui 474 comuni (AgID Cruscotto Italia).

## Comandi

```powershell
# 1. Scaricare/aggiornare gli archivi bulk nazionali da Banca d'Italia
python fetch_siope_bulk.py

# 2. Analisi nazionale (7.896 comuni, ~100s) -> data/italy_audit_2025.json
python analyze_italy_bulk.py

# 3. Generare e verificare i 217 teoremi nazionali in Lean 4
python generate_lean_italy.py
$lean = "$env:USERPROFILE\.elan\toolchains\leanprover--lean4---v4.24.0\bin\lean.exe"
$env:LEAN_PATH = "c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\lean"
& $lean -o "lean\BilanciComuni\Rules.olean" "lean\BilanciComuni\Rules.lean"
& $lean -o "lean\BilanciComuni\CertificatesItaly2025.olean" "lean\BilanciComuni\CertificatesItaly2025.lean"
```

## Nota metodologica

- I dati SIOPE misurano **flussi di cassa** (incassi e pagamenti reali di tesoreria in centesimi interi), non la competenza giuridica del rendiconto BDAP: art. 222 TUEL (anticipazioni), partite di giro, opacità contabile `U103 n.a.c.` e storni mensili negativi sono verifiche dirette; art. 204 TUEL ed equilibrio corrente sono *proxy di cassa*.
- Separare sempre l'**anno chiuso** (2025) dall'anno in corso (2026), usando il 2026 come controllo di cronicità.

## Pipeline certificati consuntivi (Viminale, 2016-2018)

Seconda pipeline, indipendente da quella SIOPE: coerenza interna dei certificati consuntivi del
Ministero dell'Interno (Finanza Locale, contabilità armonizzata, solo 2016-2018), 20 quadri per comune e anno.
Script in `scripts/`, dati in `data/raw/<ente>/<anno>/qNN.html` e `data/parsed/`, report in `report/`.

```powershell
python scripts/capoluoghi.py                                # 109 capoluoghi ISTAT -> data/ref/capoluoghi.csv
python -u scripts/download.py --lista data/ref/capoluoghi.csv   # ~2,5 h, pausa 0,5 s, riprende senza riscaricare
python scripts/run_all.py                                   # parse -> extract -> checks per ogni ente (~3 min)
python scripts/aggregate.py                                 # aggregato_<lista>_regole.csv / _violazioni.csv con colonna classe
python scripts/gen_lean.py --lista data/ref/capoluoghi.csv  # 327 moduli <Comune><anno>.lean + lean/BilanciComuni.lean
```

Poi `lake build` dentro `lean/` (Bash: `export PATH="$HOME/.elan/bin:$PATH"`). Lean è fissato a
**4.24.0**: la 4.37.1 viene bloccata da una regola ASR di Windows Defender (da non disattivare).

- Le regole sono in `Regole.lean` (pipeline certificati); `Rules.lean` e `Certificates*.lean` sono della
  pipeline SIOPE. `gen_lean.py` importa nella radice solo i propri moduli generati.
- Classi in `aggregate.py`: candidato, diffuso (stessa voce in ≥ 15 comuni), da_verificare (FCDE sotto il
  minimo, metodo semplificato ammesso fino al 2018), immateriale (< 10 euro), informativo (regole `I_*`/`N_*`).
- Una violazione è un'incoerenza del certificato, non del rendiconto approvato: confrontare sempre con il
  rendiconto deliberato prima di attribuirla al comune.
- Report: `report/pilota_roma_2016-2018.md`, `report/capoluoghi_2016-2018.md`.
