# Osservatorio Spesa Pubblica Italia

Interactive open-data observatory for fiscal monitoring, public procurement transparency, and formal verification of Italian public finances.

**Live Web App (GitHub Pages):** https://jacoposchenetti.github.io/osservatorio-spesa-pubblica/

## What It Covers

1. **Municipal Budgets (All 7,896 Italian Municipalities, 2017–2025)**
   - **SIOPE (Banca d'Italia / MEF-RGS)**: 9 harmonized fiscal years (D.Lgs. 118/2011), interactive Italy map (Municipalities / Provinces / Regions) with time-lapse playback, 14 risk proxies, per-capita exploration (`€/inhabitant`), 9-category spending breakdown, 7-source revenue breakdown (financial autonomy %), and Jan–Dec monthly cash-flow curves.
   - **MEF-RGS PCC (Commercial Credits Platform, 2024–2025)**: weighted average payment/delay times (`TMP`/`TMR`) and overdue commercial debt stock on **7,896/7,896** municipalities.
   - **Extraordinary Liquidation Commissions (OSL)**: 286 municipalities with active commissarial management in SIOPE.
   - **Formal Verification in Lean 4 (v4.24.0)**: 242 machine-checked theorems (`0 sorry`) in exact integer cents covering TUEL art. 222/204, SIOPE accounting opacity, and ANAC-vs-SIOPE consistency.
2. **National Public Procurement Radar & Macro Public Institutions (ANAC BDNCP 2025–2026)**
   - **2,995,517 active public contracts** (`>= €5,000`) across **25,691 Italian public authorities** (Municipalities, Regions, Local Health Authorities/ASL, Reconstruction Offices, Ministries, Universities, SOEs) and **405,388 winning suppliers**.
   - **6 EU-standard anti-corruption red flags**: below-threshold contract splitting (`RF1`), single bidding (`RF2`), supplier monopoly (`RF3`), emergency/urgency waivers (`RF4`), repeated contract modifications (`RF5`), and flash/non-competitive tenders (`RF6`).
   - **Public Finance & Supplier Debts (`725` major non-municipal institutions)**: SIOPE 2025 + MEF-RGS PCC overdue commercial debts across Regions, ASL/Hospitals, Provinces, Ministries, and Universities.
3. **Interactive Tools & Offline Exports**
   - Side-by-side comparison of 2–4 municipalities, persistent browser Watchlist with notes (`localStorage`) + `.json` team sharing, and client-side `.docx`, `.pdf`, and `.csv` report generation.

## Data Sources (100% Official Open Data)

- **Banca d'Italia / MEF-RGS SIOPE** (`siope.it`, 2017–2026 bulk archives)
- **MEF-RGS Piattaforma Crediti Commerciali (PCC)** (2024–2025 payment delays & overdue commercial debt)
- **ANAC BDNCP Open Data** (CC BY 4.0, 2025–2026 CIG, awards, awardees, modifications, subcontracts, contracting authorities)
- **AgID IndicePA & BDAP-MOP**

> **Methodological note:** Statistical red flags and cash-flow proxies are investigative leads to be verified against official municipal resolutions, approved financial statements, and contracting authority acts.
