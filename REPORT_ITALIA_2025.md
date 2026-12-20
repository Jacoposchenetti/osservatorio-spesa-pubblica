# Audit Nazionale dei Bilanci Comunali Italiani (SIOPE 2025–2026 + Lean 4)

Data analisi: 19 dicembre 2026  
Fonte dati: **Banca d'Italia / MEF-RGS** (`siope.it/documenti/siope2/open/last/`, archivi bulk nazionali aggiornati al `2026-12-19`, licenza CC BY 4.0).  
Universo analizzato: **7.896 comuni italiani attivi** sull'anno chiuso **2025** (10.768.271 righe comunali 2025: 7.069.526 pagamenti + 3.698.745 incassi), incrociati con i flussi **2026** per verificare la cronicità.  
Certificazione formale: **217 teoremi** verificati dal kernel di **Lean 4.24.0** (zero `sorry`) in `lean/BilanciComuni/CertificatesItaly2025.lean` (aritmetica esatta in centesimi di euro, `Int`).

---

## 1. Quadro nazionale sintetico (anno chiuso 2025 — 7.896 comuni)

| Indicatore / Norma | Comuni | % Italia | Nota / Importo |
|---|---:|---:|---|
| **Art. 222 TUEL** — Anticipazioni di tesoreria non restituite (`E7 - U5 > € 1.000`) | **186** | 2,36% | Totale nazionale non restituito: **€ 95.836.026,24** |
| **Art. 204 TUEL** (proxy cassa) — Interessi passivi > 10% entrate correnti | **23** | 0,29% | 12 su 23 in **Campania** |
| **D.Lgs. 118/2011** — Partite di giro squilibrate (`|E9 - U7| > € 50k` e `> 5%`) | **1.295** | 16,40% | |
| **Equilibrio cassa corrente** (`E1+E2+E3 < U1+U4`) | **1.545** | 19,57% | Picco: Calabria 46,0%, Campania 31,3% |
| **Disavanzo di cassa annuo** (`E - U < 0`) | **3.427** | 43,40% | |
| **Opacità SIOPE con buchi core** (`U103 n.a.c.` ≥ 20% U1 o ≥ 10% con ≥ 2 voci core a € 0) | **339** | 4,29% | **6 comuni** con Rifiuti = Utenze = Manutenzioni = € 0 |
| **Opacità SIOPE "pura"** (`U103 n.a.c.` ≥ 20% U1 con voci core presenti) | **481** | 6,09% | Totale opacità (O1+O2): **820 comuni (10,38%)** |
| **Flussi mensili negativi / storni SIOPE** (`importo < 0`) | **1** (2025) / **12** (2026) | — | Unico caso 2025: **Caivano (NA)** `€ -464.050,82` |

---

## 2. Geografia regionale (ordinata per % anticipazioni non restituite)

| Regione | Comuni | L1 Anticip. | % L1 | L1 Non restituito | L3 Deficit corr. | % L3 | L4 Art.204 | Opacità (O1+O2) | % Opac. |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Calabria** | 404 | 45 | **11,1%** | € 22.795.761,85 | 186 | **46,0%** | 2 | 72 | 17,8% |
| **Sicilia** | 391 | 38 | **9,7%** | **€ 36.301.089,91** | 106 | 27,1% | 1 | 59 | 15,1% |
| **Lazio** | 378 | 20 | 5,3% | € 9.110.953,89 | 95 | 25,1% | 1 | 60 | 15,9% |
| **Abruzzo** | 305 | 11 | 3,6% | € 2.224.445,60 | 87 | 28,5% | 1 | 52 | 17,0% |
| **Puglia** | 257 | 9 | 3,5% | € 7.555.058,02 | 44 | 17,1% | 0 | 23 | 8,9% |
| **Campania** | 550 | 15 | 2,7% | € 9.010.816,55 | 172 | **31,3%** | **12** | 94 | 17,1% |
| **Liguria** | 234 | 6 | 2,6% | € 404.343,92 | 40 | 17,1% | 0 | 20 | 8,5% |
| **Basilicata** | 131 | 3 | 2,3% | € 477.440,92 | 28 | 21,4% | 0 | 20 | 15,3% |
| **Toscana** | 273 | 6 | 2,2% | € 3.392.228,55 | 41 | 15,0% | 0 | 21 | 7,7% |
| **Veneto** | 560 | 9 | 1,6% | € 515.370,81 | 66 | 11,8% | 2 | 36 | 6,4% |
| **Umbria** | 92 | 1 | 1,1% | € 2.802,28 | 16 | 17,4% | 0 | 2 | 2,2% |
| **Piemonte** | 1.180 | 10 | 0,8% | € 1.364.044,97 | 140 | 11,9% | 1 | 66 | 5,6% |
| **Lombardia** | 1.502 | 12 | 0,8% | € 2.586.854,40 | 282 | 18,8% | 3 | 159 | 10,6% |
| **Molise** | 136 | 1 | 0,7% | € 94.814,57 | 38 | 27,9% | 0 | 29 | **21,3%** |
| **Emilia-Romagna** | 330 | **0** | **0,0%** | € 0,00 | 70 | 21,2% | 0 | 13 | 3,9% |
| **Friuli-Venezia Giulia** | 215 | **0** | **0,0%** | € 0,00 | 22 | 10,2% | 0 | 14 | 6,5% |
| **Marche** | 225 | **0** | **0,0%** | € 0,00 | 55 | 24,4% | 0 | 22 | 9,8% |
| **Sardegna** | 377 | **0** | **0,0%** | € 0,00 | 41 | 10,9% | 0 | 43 | 11,4% |
| **Trentino-Alto Adige** | 282 | **0** | **0,0%** | € 0,00 | 10 | **3,5%** | 0 | 14 | 5,0% |
| **Valle d'Aosta** | 74 | **0** | **0,0%** | € 0,00 | 6 | 8,1% | 0 | 1 | **1,4%** |

---

## 3. Classifiche nazionali principali (2025)

### Top 10 Anticipazioni di tesoreria non restituite (art. 222 TUEL)
1. **Noto (SR, Sicilia)** — **€ 9.007.908,93** (`E7` € 26,90M vs `U5` € 17,90M)
2. **Favara (AG, Sicilia)** — **€ 6.708.161,82**
3. **San Giovanni in Fiore (CS, Calabria)** — **€ 4.059.324,29**
4. **Cosenza (CS, Calabria)** — **€ 3.677.741,10**
5. **San Giorgio a Cremano (NA, Campania)** — **€ 2.887.806,07**
6. **Palma di Montechiaro (AG, Sicilia)** — **€ 2.219.279,38**
7. **Avola (SR, Sicilia)** — **€ 2.211.815,03**
8. **Massarosa (LU, Toscana)** — **€ 2.098.800,00**
9. **Mazara del Vallo (TP, Sicilia)** — **€ 2.058.027,16**
10. **Palombara Sabina (RM, Lazio)** — **€ 1.847.064,70**

### Top 6 Art. 204 TUEL (interessi passivi > 10% entrate correnti, proxy cassa)
1. **Rea (PV, Lombardia)** — **16,11%** (€ 71.614 / € 444.426)
2. **Castelmassa (RO, Veneto)** — **16,06%** (€ 542.743 / € 3,38M)
3. **Pinarolo Po (PV, Lombardia)** — **15,42%** (€ 219.945 / € 1,43M)
4. **Bergantino (RO, Veneto)** — **14,69%** (€ 305.054 / € 2,08M)
5. **San Nicola da Crissa (VV, Calabria)** — **14,03%** (€ 132.573 / € 944.767)
6. **Campora (SA, Campania)** — **12,71%** (€ 43.671 / € 343.497)

### I 6 comuni d'Italia con buco totale sulle voci essenziali (`Rifiuti = Utenze = Manutenzioni = € 0`)
1. **Santa Domenica Talao (CS, Calabria, 1.132 ab.)** — 44,05% U1 in `U103 n.a.c.`
2. **Jenne (RM, Lazio, 320 ab.)** — 42,92% U1
3. **Carpino (FG, Puglia, 3.772 ab.)** — 35,37% U1
4. **Noasca (TO, Piemonte, 106 ab.)** — 30,15% U1
5. **Scaletta Zanclea (ME, Sicilia, 1.845 ab.)** — 26,69% U1
6. **Abriola (PZ, Basilicata, 1.269 ab.)** — 24,02% U1

### Top Composite Risk Score (più violazioni simultanee nel 2025)
- **Score 8**: **Campora (SA)**, **San Nicola da Crissa (VV)** (entrambi con `L1` + `L3` + `L4` + opacità/partite di giro).
- **Score 7**: **Filadelfia (VV)**, **Fiano Romano (RM)**, **Bianco (RC)**, **Castel di Iudica (CT)**, **Melicuccà (RC)**.
- **Score 6 (città ≥ 10k ab.)**: **Noto (SR)**, **San Giorgio a Cremano (NA)**, **Mazara del Vallo (TP)**, **Acri (CS)**, **Montecorvino Rovella (SA)**.

### Top Outlier nazionali cronici (comuni ≥ 10.000 ab., confermati sia nel 2025 sia nel 2026)
- **Contenziosi + risarcimenti cronici (€/ab.)**: **Taormina (ME)** € 6,37M (€ 607/ab., +€ 1,53M nel 2026), **Alassio (SV)** € 2,02M (+€ 2,00M nel 2026), **Vibo Valentia** € 6,08M (+€ 2,10M), **Solofra (AV)** € 2,32M (23,9% U1), **Palagiano (TA)** € 2,72M (22,5% U1), **Messina** € 25,63M (+€ 17,76M).
- **Patrocinio legale esterno cronico (€/ab.)**: **Melilli (SR)** € 472k (€ 35,79/ab.), **Taormina (ME)** € 376k (+€ 426k), **Carlentini (SR)** € 542k, **Monreale (PA)** € 807k (→ **€ 1,38M** nel 2026), **Polignano a Mare (BA)** € 344k (→ **€ 1,04M** nel 2026), **Pomezia (RM)** € 1,19M (+€ 948k).
- **Opacità `U103 n.a.c.` (% U1, comuni ≥ 10k ab.)**: **Noto (SR)** 58,3% (€ 23,39M, voci core presenti), **Barano d'Ischia (NA)** 52,4% (`RIFIUTI=0, MANUT.=0`), **Rosarno (RC)** 50,8% (€ 7,28M), **Modica (RG)** 39,9% (€ 18,81M), **Taormina (ME)** 39,7% (€ 14,93M).
