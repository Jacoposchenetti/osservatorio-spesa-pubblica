# Dossier Audit Livello 1 + Livello 2 su 8 Comuni Italiani (SIOPE 2025–2026)

Data analisi: 19 dicembre 2026.  
Fonti:
- **Livello 1**: flussi ufficiali **SIOPE** (MEF RGS / Banca d'Italia via AgID Cruscotto Italia), serie mensili 2025 (anno chiuso) e 2026 (fino a dicembre), elaborati con `deep_audit_level1.py` (`data/level1_audit.json`).
- **Livello 2A**: anagrafiche, codici fiscali e finanziamenti **PNRR** da AgID Cruscotto Italia (`deep_audit_level2a.py`, `data/level2a_external.json`). *(Nota tecnica: l'endpoint OCDS di `dati.anticorruzione.it` non restituisce oggi JSON diretto; i codici fiscali di tutte le 8 stazioni appaltanti sono già salvati per l'interrogazione sui dump bulk ANAC BDNCP).*
- **Livello 2B**: verifica incrociata su delibere della **Corte dei Conti**, procedure di dissesto/OSL, atti comunali, programmi regionali/sisma e cronaca istituzionale locale (2024–2026).

---

## Quadro riassuntivo dei verdetti

| Comune | Pop. | Segnale iniziale (2025) | Esito Livello 1 (mensili + contesto) | Esito Livello 2 (Corte dei Conti / atti / fondi) | Verdetto |
|---|---:|---|---|---|---|
| **Messina (ME)** | 217.959 | Contenzioso € 25,6M + *n.a.c.* € 49,2M | **Cronico 2025+2026** (~€ 43,2M contenziosi/risarcimenti in 2 anni; *n.a.c.* € 79,4M con voci ordinarie già piene) | **Confermato dalla Corte dei Conti (aprile 2026)**: debiti fuori bilancio € 11,4M vs € 8,9M dichiarati, discrasie sul contenzioso, Piano di riequilibrio | 🔴 **Allarme reale confermato** |
| **Pomezia (RM)** | 64.451 | Patrocinio legale € 1,19M (20,7×) + anticipazioni | **Cronico su 24/24 mesi**: € 2,13M di avvocati esterni (2025+2026); anticipazioni in rientro (-€ 3,23M nel 2025, € 6,98M aperte a dic 2026) | Cassa confermata al centesimo da atti/stampa (€ 12,47M → € 9,24M → ~€ 6,9M, peso **€ 50,49M PNRR**); confermato uso sistematico *short list* avvocati esterni | 🟠 **Criticità gestionale reale** |
| **Filettino (FR)** | 535 | Rimborsi organi € 121,5k + ICT € 76,5k + *n.a.c.* | **Rimborsi reali** (€ 68,9k in un solo mese, gen 2025; € 30,7k nel 2026) + anticipazioni croniche; ma `Rifiuti = € 0` spiega gran parte del *n.a.c.* | Tensioni di bilancio per stazione sciistica **Campo Staffi**, precedenti istruttorie Corte dei Conti Lazio, polemiche locali proprio sui **rimborsi** | 🟠 **Allarme parziale reale (rimborsi)** |
| **Terelle (FR)** | 285 | Manifestazioni € 53,4k (12,9% U1) | **Cresce nel 2026** a € 68,1k (**22,8% U1**), imposta soggiorno € 0; in più crollo Personale U101 nel 2026 (€ 123,7k → € 7,2k) e partite di giro +€ 394k | Eventi reali documentati (*Sagra delle Castagne*, *Borgo del Buon Respiro*, *Topio Summer School*) cofinanziati da contributi Regione Lazio (`E2` € 42k) | 🟡/🟠 **Scelta allocativa estrema (da verificare copertura 2026)** |
| **Santa Marinella (RM)** | 18.446 | Rimborso Stato € 3,47M + partite di giro +52% | **Evento singolo dic 2025** (100% del rimborso in 1 mese → € 11k nel 2026); partite di giro **rientrate in equilibrio nel 2026** (diff € 48k) | **Dissesto 2018 + chiusura OSL** + precedenti rilievi Corte dei Conti Lazio (Del. 105/2022/PRSP) su rapporti Ente/OSL/SMS | 🟡 **Evento straordinario post-dissesto rientrato** |
| **Cassino (FR)** | 35.091 | Risarcimenti € 2,87M + contenzioso € 1,90M | **Mix**: picco una tantum nov 2025 (€ 1,87M → sceso a € 152k nel 2026) + stillicidio contenziosi (€ 674k nel 2026); cassa corrente in attivo, € 0 anticipazioni | **Chiusura dissesto 2018–2025**; residui sinistri stradali/manutenzione; vinte cause milionarie (Cogei, Albaneta, Acqua Campania) | 🟡 **Coda post-dissesto (ridimensionato)** |
| **Leonessa (RI)** | 2.085 | Consulenze/studi € 616,7k (75×) | **Ricorrente 2025+2026**: € 616,7k (89% feb 2025) + € 416,5k (2026) = € 1,03M; ma entrate `E2` Regioni € 1,29M + PCM € 310k + `E4` € 2,75M | **Cratere sisma 2016** (ordinanze commissariali + USR Lazio) + **22 progetti PNRR (€ 4,22M)**; passati richiami Corte dei Conti su cassa vincolata | 🟡 **Spiegato in gran parte da sisma/PNRR (verificare vincoli)** |
| **Jenne (RM)** | 320 | *n.a.c.* 42,9% U1 + indennità € 54k | **Pessima codifica / opacità SIOPE**: `Rifiuti = € 0`, `Utenze = € 0`, `Manutenzioni = € 0` → il bilancio corrente è di fatto illeggibile (42,9% U1 in `U103 n.a.c.`). In più: `E3` € 1,17M + indennità € 54k–63k (picchi gen 2025 / ott 2026) | Conti ordinari in equilibrio; accordi territoriali/infrastrutture (Enel, Acea Ato 2) e concessioni montane spiegano parte di `E3`; restano i picchi indennità e la totale assenza di disaggregazione SIOPE | 🟣 **Opacità contabile grave (non scartare!) + 2 code secondarie** |

---

## Nota trasversale: l'opacità contabile SIOPE (`scan_opacity.py`)

Un'errata o pigra codifica SIOPE (buttare il 20–58% della spesa corrente nei codici generici `U103... n.a.c.` lasciando a € 0 voci obbligatorie come rifiuti, utenze o manutenzioni) **non è un falso positivo innocuo**: viola i principi di chiarezza del Piano dei Conti Integrato (D.Lgs. 118/2011) e crea una zona d'ombra in cui eventuali anomalie reali diventano invisibili.

Lo scan su tutti i **474 comuni** (anno chiuso 2025, [scan_opacity.py](file:///c:/Users/jsche/Desktop/osservatorio-spesa-pubblica/scan_opacity.py)) individua **63 comuni (13,3%)**:
- **31 comuni con buchi a € 0 su voci essenziali** (es. **Carpineto Romano** 58,5% `U103 n.a.c.` con `RIFIUTI=0`; **Morlupo** 47,7% con `RIFIUTI=0, UTENZE=0`; **Jenne** 42,9% con tutte e 3 a zero; e perfino città da 20–40k ab. come **Albano Laziale** 28,9% e **Colleferro** 27,9%, entrambe con `RIFIUTI=0`).
- **32 comuni con opacità pura** (voci essenziali presenti, ma comunque oltre il 20% U1 in `U103 n.a.c.`): spiccano **Castel Gandolfo** (44,5% U1, già certificato in Lean 4 anche per anticipazioni non restituite!), **Guidonia Montecelio** (26,7%, € 15,36M), **Latina** (26,1%, € 28,53M), **Terni** (25,5%, € 22,62M) e **Civitavecchia** (21,7%, € 14,05M).

---

## Dettaglio sintetico per i 3 casi prioritari da aprire sulle delibere

1. **Messina (CF `00080270838`)**: il caso più solido dell'intero campione. Unisce squilibrio di cassa corrente, € 43,2M di contenziosi/risarcimenti in 24 mesi continui, € 79,4M di *Altri servizi diversi n.a.c.* con le voci ordinarie già valorizzate, e rilievi formali della Corte dei Conti ad aprile 2026.
2. **Pomezia (CF `02298490588`)**: al netto delle anticipazioni di cassa (già spiegate in larga parte dal PNRR e in effettivo rientro), resta il flusso continuo di **€ 2,13 milioni in 24 mesi** sul solo codice `U1030211006` (*Patrocinio legale*): verifica mirata consigliata sull'elenco incarichi di Amministrazione Trasparente e sui CIG ANAC.
3. **Filettino (CF `00291470607`)**: al netto della riclassificazione dei rifiuti dentro *n.a.c.*, restano il picco di **€ 68.852 a gennaio 2025** su `U1030201002` (*Organi istituzionali - Rimborsi*, € 121.524 nell'anno su 535 abitanti), € 76.494 di consulenze ICT a fine 2025 e l'uso ricorrente di anticipazioni di tesoreria (€ 543k–681k/anno).
