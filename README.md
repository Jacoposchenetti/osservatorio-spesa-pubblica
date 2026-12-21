# Osservatorio Spesa Pubblica Italia

Interactive open-data observatory for fiscal monitoring, regional healthcare (SSN) & LEA evaluation, public procurement forensics, EU Cohesion funds, state-owned enterprises, and formal verification of Italian public finances.

- **Live Web App (GitHub Pages):** https://jacoposchenetti.github.io/osservatorio-spesa-pubblica/
- **Methodology & Data Dictionary:** [METHODOLOGY.md](METHODOLOGY.md)

---

## Core Modules

### 1. Municipal Budgets, Taxes & Service Outcomes (All 7,896 Municipalities)
- **SIOPE Cash Flows (2017–2026\*)**: 9 harmonized fiscal years, interactive Italy map (Municipalities / Provinces / Regions) with time-lapse playback, 14 screening proxies, per-capita exploration (`€/inhabitant`), 9-category spending breakdown, 7-source revenues (financial autonomy %), and Jan–Dec monthly cash curves.
- **MEF-RGS PCC (2019–2026 S1, 8 years)**: commercial payment delays (`TMR` 2019–2026 S1 across all ~7,896 municipalities) and overdue commercial debt stock (`2024–2026 S1`) + **286** Extraordinary Liquidation Commissions (OSL).
- **Statistical Peers (*Gemelli Statistici*) & Electoral Cycles**: MAD-based robust Z-scores across 15 demographic/geographic clusters + Ministry of Interior (DAIT) electoral dates and active commissioners.
- **Local Taxes vs Real Service Quality**: MEF Finanze **IRPEF `2017 & 2024`** (`7,896/7,896` matched, with 7-year income delta) crossed with **ISPRA Catasto Rifiuti `2017–2025`** (`7,779` municipalities, 9-year recycling trend & `kg/ab.`) and **MEF/SOSE OpenCivitas 2023** (`6,545` RSO municipalities, official `1–10` output scores & `"Spende+ / Servizi−"` quadrant).
- **Formal Verification in Lean 4 (v4.24.0)**: **242** machine-checked SIOPE/ANAC theorems (`0 sorry`) in exact integer cents + **366,128** arithmetic consistency theorems on Ministry of Interior *Certificati Consuntivi* (109 provincial capitals, 2016–2018).

### 2. Regional Healthcare (SSN), ASL/Hospitals & NSG-LEA Quality (21 Regions · 204 Entities)
- **NSG-LEA `2022–2024` & Interregional Mobility 2023**: all 3 statutory binding NSG years (*Prevenzione*, *Distrettuale*, *Ospedaliera*; 18/21 compliant in 2024 vs 13/21 in 2022–2023), Piano di Rientro status (7 Regions), and **€ 5.15B** interregional mobility net balances.
- **SIOPE `SAN` Cash Breakdown (`2017–2025`, 9 years)** across **204 active ASL, Hospitals, Policlinici & IRCCS** (`€ 123.27B` 2025 operating cash spend) crossed with **MEF PCC** (`€ 3.37B` overdue supplier debt) and **ANAC**: tracks Personnel, Pharmaceuticals & Devices, Accredited Private Healthcare (`€ 21.89B`, including Private Residential Psychiatry `3121` at `€ 1.08B`), External Medical Contractors / *"Gettonisti"* (`3136`: `€ 397.2M` in 2017 → `€ 642.9M` in 2025, `+61.9%`), and Self-Insured Malpractice Settlements (`5597`: `€ 95.4M` in 2017 → `€ 283.9M` in 2025, `+197.6%`).

### 3. National Public Procurement Forensics (ANAC BDNCP 2017–2026 — 10 Years)
- **5.44M analyzed CIG lots (`€ 3.14T`)** across **29,071 Italian public authorities** and **482,588 suppliers**, organized into 4 navigable areas:
  1. **Appalti & Settori**: 6 Opentender/EU risk indicators (`RF1–RF6`, excluding Framework Agreements), 12 civic sectors (Healthcare, Psychology & Mental Health, Social, Construction, Waste, IT, etc.), Top 800 corporate suppliers, 600 notable CIGs.
  2. **Forense & Concorrenza**: Econometric threshold bunching (`€ 40k / € 140k / € 150k`) & execution delays/overruns; 2-hop **Relational Network Graph**; **OECD/AGCM Bid-Rigging Screens** on `13.93M` participant rows (`71,084` competitive multi-bidder tenders: asymmetric co-bidding, rotation, binomial win-rate `p < 0.001`); **Benford's Law (Nigrini MAD)**, **Surgical Threshold (`97–100%`)**, and **CUP Aggregation** (`5.23M` CIG→CUP links).
  3. **PNRR & Fondi UE**: PNRR/PNC execution & `334,301` subcontract authorizations; **OpenCoesione 2014–2027** (`1.395M` EU projects) & **Double Public Flow** (`255` legal entities receiving both EU grants and ANAC contracts).
  4. **Sanità, Partecipate & PA**: Regional Healthcare & LEA; **MEF Tesoro 2023 Participated Companies** (`53,656` links, `7,979` firms, TUSP D.Lgs. 175/2016 art. 20 lett. *b*/*e* + ANAC cross-link); **725** macro non-municipal PAs (`SIOPE + PCC`).

### 4. Civic Tools, Deep-Links & Local Private Audit
- **Universal Search**: searches Municipalities, Public Authorities (ASL/Regions/Ministries), Corporate Suppliers (`P.IVA`), `CUP`, and `CIG` simultaneously.
- **Shareable Deep-Links**: copy direct links to any entity card or filtered view:
  - Municipality: `?comune=ROMA` (or ISTAT code)
  - Healthcare Entity (ASL/Hospital): `?asl=04735061006`
  - Public Authority: `?ente=<11-digit-CF>`
  - Unified Corporate Dossier: `?piva=<11-digit-PIVA>`
  - Filtered View: `?tab=appalti&sv=sanita&reg=LAZIO`
- **FOIA Generator (D.Lgs. 33/2013)**: pre-filled *Accesso Civico Generalizzato* `.docx` letters paired with **9,237 official AgID IndicePA PEC addresses**.
- **Custom Report Studio**: combine any filtered table, card, and 3× Retina PNG chart into custom `.docx` / `.pdf` dossiers (100% client-side, zero telemetry).
- **Optional BYOK Registro Imprese**: users may optionally connect their own local **Openapi.com Company** key in-browser (`localStorage` only) or run the private local CLI [`tools/audit_registro_imprese_privato.py`](tools/audit_registro_imprese_privato.py) (`--dry-run` cost estimator + local gitignored cache).

---

## Privacy, Legal Safeguards & GDPR 0-CF Gate

- **Zero Natural-Person Identifiers:** automated regex gate verifies **0** 16-character Italian personal tax codes (*Codici Fiscali di persone fisiche*) across all published web assets.
- **Neutral Statistical Screening:** all flags and scores are automated statistical indicators derived solely from official open data and must always be verified on primary public acts. See [METHODOLOGY.md](METHODOLOGY.md) for full formulas, sources, and limitations.
