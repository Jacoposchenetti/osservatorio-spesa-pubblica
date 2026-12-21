# Methodology & Data Dictionary — Osservatorio Spesa Pubblica Italia

> **Disclaimer:** Every indicator produced by this platform is an **automated statistical screening signal** computed exclusively on official Italian and European public open data. Signals highlight administrative, accounting, or procurement patterns worthy of documentary verification on official acts (resolutions, balance sheets, ANAC CIG files); **they do not constitute legal findings, allegations of misconduct, or proof of wrongdoing**.

---

## 1. Authoritative Open Data Sources & Coverage

| Domain | Official Source | Period / Snapshot | Granularity & Records |
|---|---|---|---|
| **Municipal Cash Accounting** | Bank of Italy / MEF-RGS **SIOPE** | 2017–2025 (closed) + 2026* | 7,896 Italian municipalities + 286 OSL (Dissesto) + macro-PA |
| **Commercial Payment Delays & Debts** | MEF-RGS **PCC** (Piattaforma Crediti Commerciali) | 2019–2026 S1 (8 yrs TMR) · 2024–2026 S1 (Stock) | 7,896 municipalities + Regions, ASL, Ministries, Universities |
| **Public Works** | MEF-RGS **BDAP-MOP** | 2025–2026 | Municipal public works (CUP projects) |
| **Formal Budget Certificates** | **Ministry of Interior (Viminale)** Consuntivi + **Lean 4.24** | 2016–2018 (109 capoluoghi) & 2025 SIOPE | 242 Lean 4 theorems (SIOPE) + 366,128 arithmetic consistency theorems |
| **Public Procurement** | **ANAC BDNCP** Open Data (`cig`, `aggiudicatari`, `aggiudicazioni`, `partecipanti`, `varianti`, `subappalti`, `cup`, `pnrr`) | 2017–2026 (10 yrs) | 117 monthly CIG archives (2017–2026); 13.93M bidder rows; 5.23M CIG→CUP links |
| **State-Owned & Participated Firms** | **MEF Dipartimento dell'Economia / Tesoro** (TUSP Census) | FY 2023 (5-yr P&L 2019–2023) | 53,656 PA–company links, 8,360 PAs (7,085 municipalities), 7,979 companies |
| **EU Structural & Cohesion Funds** | **OpenCoesione** (PCM / Dipartimento Politiche di Coesione) | 2014–2020 & 2021–2027 | 1.395M projects (`progetti_esteso` + `beneficiari`), 255 Double-Flow legal entities |
| **Local Taxation & Income** | **MEF Dipartimento Finanze** (IRPEF Declarations) | 2017 & 2024 | 7,896/7,896 municipalities matched (including 2017→2024 income delta) |
| **Real Service Quality (Outcome)** | **ISPRA Catasto Nazionale Rifiuti** + **MEF/SOSE OpenCivitas** | ISPRA 2017–2025 (9 yrs) · SOSE 2023 | 7,779/7,896 municipalities (ISPRA RD% 9-yr trend & kg/ab.) · 6,545 RSO municipalities (SOSE 4 functions) |
| **Regional Healthcare & LEA** | **Ministry of Health (NSG-LEA & Mobility)** + **SIOPE `SAN`** + **PCC** | 2017–2025 (SIOPE, 9 yrs) · 2022–2024 (LEA) · 2023 (Mob.) | 21 Regions / Autonomous Provinces · 204 active SSN provider entities (ASL, Hospitals, Policlinici, IRCCS) |
| **Elections & Commissioners** | **Ministry of Interior DAIT** (Anagrafe Amministratori Locali) | 2017–2026 | Electoral dates + active extraordinary commissioners (art. 141/143 TUEL) |
| **Institutional PEC Directory** | **AgID IndicePA (iPA)** | Current | 9,237 verified institutional PEC addresses (100% municipality coverage) for FOIA generation |

---

## 2. Core Analytical Engines & Thresholds

### 2.1 Municipal Cash & Accounting Proxies (SIOPE + PCC + Peer MAD)
- **L1 — Unrepaid Treasury Advances (Art. 222 TUEL):** `E7 (Anticipazioni incassate) - U5 (Rimborso anticipazioni) > 0` at year-end.
- **L2 — Pass-through Accounts Imbalance (Partite di giro E9/U7):** `|E9 - U7| > € 50,000` AND `> 5%`.
- **L3 — Current Cash Deficit:** `E_correnti < U1 (Spese correnti) + U4 (Rimborso prestiti)`.
- **L4 — Interest Burden (Art. 204 TUEL proxy):** Interest payments `> 10%` of current revenues.
- **Accounting Opacity (n.a.c.):** Share of current expenditure classified under generic `"non altrimenti classificabili"` codes `≥ 20%`, or core municipal services (waste, utilities, personnel) reported as `€ 0`.
- **Litigation & Legal Fees:** Settlements/damages `≥ 3%` of current expenditure (chronicity-checked on 2026); external legal fees `≥ € 10/inhabitant` AND `≥ € 50,000`.
- **PCC Payment Stress:** Weighted average delay `TMR ≥ +15 days` beyond statutory due date OR overdue commercial debt `≥ € 100k` and `≥ 10% U1` (or `≥ € 50/inhabitant`).
- **December Spending Spike & Reversals:** `≥ 28%` of annual real spending concentrated in December (for spending `≥ € 200k`) or `≥ 3` material negative accounting reversals (`≥ € 100k`).
- **Statistical Peers ("Gemelli Statistici"):** 15 clusters (`Macro-Area × Demographic Band`). For each of 7 expenditure/PCC metrics, a robust modified Z-score is computed using the cluster **Median** and **MAD** (`Z = 0.6745 × (x - median) / MAD`); municipalities with `Z ≥ +3.0` are flagged as peer outliers.

### 2.2 Procurement Risk Radar (ANAC BDNCP — Opentender / OECD Standards)
- **RF1 — Repeated Direct Awards below Threshold:** `≥ 3` distinct direct procedures in the same year to the same supplier whose cumulative sum exceeds statutory direct-award limits (`€ 140k` services/supplies, `€ 150k` works), **excluding Framework Agreements (Accordi Quadro / Convenzioni)** and classified into priority tiers (`Alta`, `Media`, `Ricorrente` for pharmaceuticals/fuels/utilities).
- **RF2 — Single-Bidder Competitive Tenders:** Open/competitive tenders `≥ € 40k` receiving only `1` bid.
- **RF3 — Top-1 Supplier Concentration:** Single supplier capturing `≥ 45%` of total procurement value (for entities with `≥ € 1M` annual procurement).
- **RF4 — Extreme / Summary Urgency:** Awards granted under emergency/urgency derogations (`somma urgenza / estrema urgenza`).
- **RF5 — Contract Modifications (Varianti):** Repeated post-award variants (`≥ 5` CIGs with variants) and cost/time overrun ratios (`aggiudicazioni` vs `varianti` & `fine-contratto`).
- **RF6 — Short Bidding Windows / Chronic Direct Awards:** Competitive tenders `≥ € 150k` open `≤ 10 days` or entities awarding `≥ 80%` without competitive tender (excluding Consip/In-House).
- **Threshold Bunching (Econometrics):** Density ratio comparing contract counts immediately below the statutory direct-award threshold (`90–100%`) against immediately above (`100–110%`), across D.Lgs. 50/2016 (`€ 40k`), DL Semplificazioni (`€ 75k / € 139k`), and D.Lgs. 36/2023 (`€ 140k / € 150k`).

### 2.3 OECD / AGCM Bid-Rigging Screens (`partecipanti` 2024–2026)
Computed over **71,084 competitive multi-bidder tenders** (`≥ 2` distinct bidders, `13.93M` participant rows):
- **Asymmetric Co-Bidding (Cover-Bidding Screen):** Pairs `(A, B)` co-occurring in `≥ 5` competitive tenders where one firm wins `≥ 80%` of head-to-head encounters with low winning discounts.
- **Bid Rotation Screen:** Pairs `(A, B)` co-occurring in `≥ 5` tenders where both win repeatedly and jointly capture a dominant share of the contracting authority's tenders.
- **Anomalous Win-Rate Screen:** Exact binomial test (`p < 0.001`) comparing observed win count against expected win rate `Σ(1 / k_i)` across all competitive tenders `i` with `k_i` bidders.

### 2.4 Forensic Audit: Benford's Law, Surgical Threshold & CUP Fragmentation
- **First-Digit Benford Conformity (Nigrini 2012):** Computed for contracting authorities with `N ≥ 300` contracts; Mean Absolute Deviation `MAD > 0.015` classifies non-conformity (alongside Pearson `χ²` and peak digit excess).
- **Surgical Threshold (97–100%):** Direct awards falling strictly within `97.0%–100.0%` of statutory ceilings (`€ 135,800–€ 140,000` services/supplies; `€ 145,500–€ 150,000` works).
- **CUP Aggregation (`cup_csv.zip`):** Aggregates distinct CIGs sharing the same **Codice Unico di Progetto (CUP)** to identify single public works/projects split into multiple sub-threshold direct awards whose cumulative direct spend exceeds statutory thresholds.

### 2.5 Participated Companies (MEF TUSP), EU Funds & Fiscal/Service Outcome
- **MEF TUSP (D.Lgs. 175/2016 Art. 20 co. 2):** Flags active participated companies with losses in `≥ 4` of the last `5` fiscal years (lett. *e*), negative net equity, or `0` employees / more directors than employees (lett. *b*), cross-linked via VAT/CF with ANAC BDNCP.
- **Double Public Flow (OpenCoesione + ANAC):** Exact legal-entity VAT (`11`-digit P.IVA) join between EU Cohesion beneficiaries (`2014–2027`) and ANAC procurement winners.
- **Local Fiscal Effort vs Service Outcome:**
  - *Fiscal Effort (%)* = Municipal own taxes per capita (SIOPE `IMU + TARI + Addizionale IRPEF`) divided by municipal median declared IRPEF income (MEF Finanze 2024).
  - *Real Service Quality:* Combines **ISPRA 2025** separate waste collection rate (`% RD`, legal target `65%`) and `kg/inhabitant` with **MEF/SOSE OpenCivitas 2023** official `COORD_OUT` (`1–10` output quality score) and `FL_SPESA_PIU_OUT_MENO` (`Spende+ / Servizi−` quadrant) across 4 core municipal functions (General Administration, Local Police, Waste Management, Roads & Mobility).

### 2.6 Regional Healthcare (SSN), ASL/Hospitals & NSG-LEA Quality
- **SIOPE `SAN` Provider Cash Breakdown (2019–2025):** Isolates active healthcare provider entities (`ASL`, `AZ_OSPEDALIERE`, `POLICLINICI_UN`, `GESTIONI_IRCCS`, regional health agencies — excluding `REG_GEST_SAN` pass-through transfers, treasury advance repayments `8100`, and intra-SSN transfers `4107–4110` to avoid double-counting). Tracks annual trends and entity-level spending for Personnel (`11xx–15xx`), Pharmaceuticals & Medical Devices (`2101–2112`), Accredited Private Healthcare (`3109/3112/3115/3118/3121/3124/3127/3130/3133`, including Private Residential Psychiatry `3121`), External Medical Contractors / *"Gettonisti"* (`3136`), Self-Insured Malpractice Settlements (`5597`), and Late-Payment / Treasury Interest (`5304 + 5306`), cross-linked via 11-digit CF with **MEF-RGS PCC** overdue debts and **ANAC BDNCP**.
- **NSG-LEA & Interregional Mobility (21 Regions / Autonomous Provinces):** Integrates official Ministry of Health **Nuovo Sistema di Garanzia (NSG-LEA 2023 & 2024)** scores across all 3 statutory macro-areas (*Prevenzione*, *Distrettuale*, *Ospedaliera*; compliance threshold `≥ 60/100` in all three without compensation), **Piano di Rientro** status (7 Regions), and **2023 Interregional Healthcare Mobility** net balances (`€ 5.15B` total flows).

---

## 3. Privacy, Legal Safeguards & GDPR 0-CF Gate

1. **Zero Personal Identifiers (GDPR 0-CF Gate):** Before every build and release, an automated regex audit scans all files under `app/` to guarantee **zero** 16-character Italian natural-person tax codes (*Codici Fiscali di persone fisiche*, `[A-Z]{6}[0-9]{2}[A-Z][0-9]{2}[A-Z][0-9]{3}[A-Z]`). Only **11-digit legal-entity VAT/CF numbers** (public administrations and corporate entities) and masked links to the official ANAC BDNCP portal are stored.
2. **Neutral Statistical Terminology:** All labels, tables, and FOIA templates use descriptive administrative and statistical language strictly anchored to verifiable official IDs (`CIG`, `CUP`, `ISTAT`, `P.IVA`).
3. **100% Client-Side Privacy:** The application runs entirely in the user's browser with zero telemetry, zero external tracking, and local-only `localStorage` persistence for Watchlists, Notes, and Custom Reports.
