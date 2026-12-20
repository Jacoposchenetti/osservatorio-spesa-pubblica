# Audit Nazionale Completo (Livello 1 + Livello 2A + Livello 2B + Lean 4) — 7.896 Comuni Italiani

Data: 19 dicembre 2026  
Fonti ufficiali integrate:
- **Livello 1 (7.896 comuni)**: archivi bulk **SIOPE** 2025–2026 (Banca d'Italia / MEF-RGS, `siope.it`, 10,77M righe comunali 2025 + intero 2026) — `analyze_italy_bulk.py`.
- **Livello 2A (tutta Italia)**:
  - **ANAC BDNCP** (`anac-aggregato.json`, finestra `2025-12-01` → `2026-11-30`): **7.839 comuni** incrociati per Codice Fiscale;
  - **BDAP-MOP Opere Pubbliche** (`bdap-aggregato.json`): **7.848 comuni** incrociati per Codice Fiscale — `analyze_italy_level2a.py`.
- **Livello 2B (23 comuni top nazionali)**: verifica incrociata su **Corte dei Conti** (Sezioni regionali di controllo e Sezioni giurisdizionali), **COSFEL / Ministero dell'Interno**, dissesti/OSL, piani di riequilibrio, atti comunali e cronaca istituzionale locale (2024–2026). *(La Corte dei Conti non espone API aperte/CSV: il Livello 2B è stato condotto sui casi prioritari emersi dallo screening su tutta Italia).*
- **Certificazione formale Lean 4.24.0 (0 `sorry`)**: **242 teoremi nazionali** verificati dal kernel (`217` in `lean/BilanciComuni/CertificatesItaly2025.lean` + `25` cross-fonte ANAC-vs-SIOPE in `lean/BilanciComuni/CertificatesLevel2A.lean`).

---

## 1. Risultati Livello 2A su tutti i 7.896 comuni (ANAC + BDAP-MOP vs SIOPE)

### A. 103 comuni con aggiudicazioni ANAC "impossibili" (singolo contratto > intero bilancio annuo SIOPE)
L'incrocio automatico **ANAC BDNCP vs SIOPE 2025** ha svelato un difetto sistemico di qualità dati nella Banca Dati Nazionale Contratti Pubblici: **103 comuni** presentano aggiudicazioni superiori all'intera spesa annua del Comune (spesso per copia errata del massimale di convenzioni Consip o errori di virgola/centesimi privi di blocco lato ANAC). I Top 25 strettamente superiori al SIOPE 2025 sono certificati in Lean 4 (`CertificatesLevel2A.lean`):

| Comune | Prov. / Reg. | Aggiudicazione anomala ANAC | Spesa annua SIOPE 2025 | Rapporto | CIG / Oggetto |
|---|---|---:|---:|---:|---|
| **Maddaloni** | CE (Campania) | **€ 5.734.374.690** | € 53,38M | **107,4×** | `BB8AFFDFDF` — *Buoni pasto 2026-2028* |
| **Siracusa** | SR (Sicilia) | **€ 2.651.097.501** | € 165,90M | **16,0×** | `BB429DFA7E` — *Manutenzione straordinaria e segnaletica* |
| **Rende** | CS (Calabria) | **€ 733.644.873** | € 45,38M | **16,2×** | `BCA12FD4B9` — *Acquisto n. 11.700 buoni pasto elettronici* |
| **Tribiano** | MI (Lombardia) | **€ 553.665.840** | € 8,66M | **63,9×** | `B9B7C1A3E2` — *Fornitura energia elettrica* |
| **Bardonecchia** | TO (Piemonte) | **€ 363.460.000** | € 15,80M | **23,0×** | `B72ADA85F5` — *Partenariato Pubblico Privato* |
| **Gorgonzola** | MI (Lombardia) | **€ 362.121.680** | € 28,91M | **12,5×** | `BA624232D1` — *Acquisto buoni pasto anno 2026* |
| **Forlimpopoli** | FC (Emilia-Romagna) | **€ 329.536.505** | € 13,51M | **24,4×** | `B96615FAC3` — *Servizio sostitutivo mensa personale* |
| **Altivole** | TV (Veneto) | **€ 301.003.800** | € 5,03M | **59,8×** | `BB9EA81BC8` — *Fornitura gas naturale 2026-2027* |

*Nota tecnica (valore aggiunto di Lean 4):* durante la generazione dei certificati, il kernel di Lean 4 ha **rifiutato 2 casi** che superavano la soglia nello storico AgID ma risultavano inferiori al SIOPE 2025 definitivo di Banca d'Italia — dimostrando concretamente che il proof assistant impedisce la pubblicazione di errori aritmetici.

### B. Altre scoperte cross-fonte 2A (7.839 ANAC / 7.848 BDAP-MOP)
- **Anomalia BDAP-MOP (Opere Pubbliche)**: **Cosenza** figura con **€ 7,07 miliardi** di finanziamenti pubblici su 111 opere (probabile errore di inserimento di uno/due ordini di grandezza in BDAP-MOP).
- **Top appalti ANAC per servizi legali (CPV `791*`, pop ≥ 5.000)**: **Capri** (€ 440k = € 64,97/ab.), **Sirmione** (€ 268k, 19 CIG), **Cefalù** (€ 396k, 16 CIG — compare anche nella top 10 SIOPE per patrocinio legale cronico!), **San Teodoro** (€ 137k), **Caorle** (€ 205k, 15 CIG).
- **Gap SIOPE vs ANAC (`U103+U2 ≥ € 5M` ma ANAC `< 3%`)**: solo **3 comuni** ≥ 10k ab. in tutta Italia — **Faenza** (€ 43,3M vs € 690k: gare delegate all'*Unione della Romagna Faentina*), **Mercato San Severino** (€ 16,9M vs € 346k) e **Sava** (€ 14,0M vs € 337k).

---

## 2. Risultati Livello 2B — Verdetti sui 23 comuni prioritari nazionali

### 🔴 Gruppo 1 — Allarmi reali CONFERMATI da Corte dei Conti, Viminale/COSFEL o commissariamenti (11 comuni)

| Comune | Segnale Livello 1 + 2A | Riscontro ufficiale Livello 2B (2024–2026) |
|---|---|---|
| **Noto (SR)** | #1 Italia L1 (€ 9,01M non rest.) + #1 opacità ≥10k (58,3% U1) + Score 6 | **Novembre 2026**: il Viminale/COSFEL **boccia l'ipotesi di bilancio stabilmente riequilibrato** (ultimatum 45 giorni pena commissario ex art. 262 TUEL), proprio su un nodo contabile da > € 10M legato a un'anticipazione di liquidità. |
| **San Giovanni in Fiore (CS)** | #3 Italia L1 (€ 4,06M non rest.) + 37/37 opere BDAP aperte | **Novembre 2026**: il Consiglio boccia rendiconto e piano di riequilibrio (€ 7,8M disavanzo + anticipazioni); l'amministrazione cade e il Comune viene **commissariato**. |
| **Massarosa (LU)** | #8 Italia L1 (€ 2,10M non rest., unica Toscana in top 10) | **Dicembre 2026**: **Corte dei Conti Toscana (Del. 186/2026/PRSP)** accerta irregolarità sul Fondo Anticipazioni di Liquidità (FAL) e ribalta il presunto avanzo (€ 1,65M) in **disavanzo effettivo di € 576.504** (60 giorni per ripianare). |
| **Favara (AG)** | #2 Italia L1 (€ 6,71M non rest.) | **Maggio 2026**: **Corte dei Conti Sicilia (Del. 78/2026)** segnala ritardi e discordanze ReGiS/PNRR; strascichi dissesto con disavanzo 2024 (€ 2,4M) e commissario ad acta regionale scongiurato in autunno 2026. |
| **Messina (ME)** | € 43,2M contenziosi/risarcimenti cronici (2025+2026) + € 79,4M *n.a.c.* puri | **Aprile 2026**: **Corte dei Conti Sicilia** rileva debiti fuori bilancio effettivi per € 11,4M vs € 8,9M dichiarati e "discrasie macroscopiche" sul contenzioso dentro il Piano di riequilibrio (~€ 90M disavanzo). |
| **Taormina (ME)** | #1 Italia contenziosi cronici (€ 607/ab., € 6,37M + € 1,53M) + #2 patrocinio + 39,7% opacità | Dissesto 2021 chiuso nel 2024, ma **marzo 2026: audizione Corte dei Conti Sicilia** per presunta sottostima FCDE 2022–2024 + Del. 209/2025/PASP su *Equità Urbana S.p.A.* + esposto dic 2026 su *ASM Taormina*. |
| **Castelmassa (RO)** | #2 Italia Art. 204 TUEL (**16,06%** interessi/entrate correnti) | **Corte dei Conti Veneto**: rilievi significativi su risultato di amministrazione, residui attivi, cassa e ricorso costante ad anticipazioni di tesoreria. |
| **Vibo Valentia (VV)** | #3 Italia contenziosi cronici (€ 6,08M + € 2,10M) | **Patto Salva Città (2023)** monitorato stabilmente nella Relazione al Parlamento della Corte dei Conti Sezione Autonomie; nodi cronici su riscossione e contenzioso. |
| **San Giorgio a Cremano (NA)** | #5 Italia L1 (€ 2,89M non rest.) + Score 6 (`L1+L2+L3+O2`) | Confermati al centesimo € 33,7M di anticipazioni 2025, cassa a € 741k, **€ 66M di residui attivi** con **€ 37M di FCDE** e € 1,4M debiti fuori bilancio rifiuti. |
| **Fiano Romano (RM)** | Score 7 (`L1+L2+L3+CHRONIC_CONTENZIOSO`) | Precedenti rilievi **Corte dei Conti Lazio** su FAL/anticipazioni di liquidità e oneri da contenzioso + ricorrenti debiti fuori bilancio in Consiglio. |
| **Caivano (NA)** | Unico comune d'Italia con flusso mensile negativo SIOPE 2025 (`€ -464k`) | **Agosto 2026**: condanna **Corte dei Conti Campania** per il dissesto/residui fittizi/Parco Verde + gestione commissariale + continui debiti fuori bilancio 2025. |

### 🟣 Gruppo 2 — "Casi sommersi" fuori dai radar pubblici e criticità gestionali/di opacità aperte (7 comuni)

| Comune | Segnale certificato | Perché va tenuto sotto osservazione |
|---|---|---|
| **Campora (SA)** (318 ab.) | **#1 Italia Composite Score 8** (`L1+L3+L4 12,71%+O1`) | Nessun atto pubblico di dissesto o Corte dei Conti noto nel 2024–2026: 4 violazioni formali simultanee fuori dai radar. |
| **San Nicola da Crissa (VV)** (1.203 ab.) | **#1 Italia Composite Score 8** (`L1+L2+L3+L4 14,03%`) | Nessuna procedura pubblica nota nel 2024–2026: forte stress finanziario sommerso. |
| **Filadelfia (VV)** (5.022 ab.) | **Score 7** (`L1 € 1,69M + L2 + L3 + contenzioso cronico`) | Nessun provvedimento pubblico Corte dei Conti 2024–2026; delibere su uso entrate vincolate ex art. 195 TUEL. |
| **Rea (PV)** (394 ab.) | **#1 Italia Art. 204 TUEL** (**16,11%** interessi/E. corr.) | Nessun riscontro pubblico noto: verificare se picco di cassa una tantum o mutui/derivati pregressi. |
| **Pomezia (RM)** | € 2,13M patrocinio legale (24/24 mesi) + anticipazioni | Anticipazioni spiegate/in rientro (cantieri PNRR € 50,49M), ma **€ 2,13M di avvocati esterni** via *short list* restano aperti. |
| **Filettino (FR)** | Rimborsi organi € 121,5k (picco € 68,9k gen 2025) + anticipazioni | Tensioni Campo Staffi + polemiche locali sui rimborsi; `Rifiuti=0` indica anche opacità `n.a.c.`. |
| **Jenne (RM)** *(+ altri 5 comuni)* | Buco totale (`Rifiuti=Utenze=Manut.=0`, `n.a.c.` 42,9%) | **Opacità contabile grave** (insieme a Santa Domenica Talao, Carpino, Noasca, Scaletta Zanclea, Abriola) + picchi indennità € 54k–63k. |

### 🟡 Gruppo 3 — Ridimensionati o spiegati dal contesto al Livello 2B (5 comuni)
- **Alassio (SV)** *(contenziosi € 2,02M + € 2,00M)*: spiegato dalle rate dell'**accordo transattivo FINCOS**; bilanci archiviati dalla Corte dei Conti Liguria.
- **Santa Marinella (RM)** *(rimborso Stato € 3,47M dic 2025 + partite giro +52%)*: evento straordinario post-dissesto 2018 / chiusura OSL, rientrato nel 2026.
- **Cassino (FR)** *(risarcimenti € 2,87M nel 2025)*: coda chiusura dissesto 2018–2025 (sceso a € 152k nel 2026, € 0 anticipazioni, cassa in attivo).
- **Leonessa (RI)** *(consulenze € 1,03M in 2 anni)*: cratere **sisma 2016** (Struttura Commissariale + USR Lazio) + 22 progetti PNRR (€ 4,22M); verificare solo copertura su fondi vincolati.
- **Monreale (PA)** *(patrocinio legale € 807k → € 1,38M)* e **Terelle (FR)** *(eventi 12,9% → 22,8% U1)*: Monreale è uscita dal dissesto nel 2023 ma l'impennata delle spese legali 2026 merita monitoraggio; Terelle ha eventi reali cofinanziati dalla Regione Lazio ma con peso eccezionale sul bilancio 2026.
