# Coerenza interna dei certificati consuntivi: 109 capoluoghi di provincia, 2016-2018

Fonte: certificati consuntivi del Ministero dell'Interno (Finanza Locale), contabilità armonizzata
(D.Lgs. 118/2011), 20 quadri per comune e anno, scaricati il 19/12/2026.
I numeri vengono da `data/parsed/aggregato_capoluoghi_regole.csv` e da `aggregato_capoluoghi_violazioni.csv`.
Ogni controllo è anche un teorema Lean 4 (`lean/BilanciComuni/<Comune><anno>.lean`).

## In sintesi

- **109 comuni su 109** analizzati, per i tre anni, senza quadri illeggibili.
- **366.128 controlli**, di cui **795 violati** (0,22%).
- Dopo la classificazione restano **138 violazioni candidate in 47 comuni**. Raggruppando gli effetti a
  cascata, cioè lo stesso errore che si ripete in più righe, i casi distinti sono **68**.
- **29 comuni** non hanno nessuna violazione oltre a quelle informative.

Una violazione è una **incoerenza interna del certificato**: due quadri dello stesso documento, o due
anni consecutivi, che non tornano. Non è di per sé un errore del rendiconto approvato. Ogni caso
candidato va confrontato con il rendiconto deliberato dal consiglio comunale prima di attribuirlo al comune.

## Classificazione delle 795 violazioni

| Classe | Violazioni | Comuni | Significato |
|---|---:|---:|---|
| candidato | 138 | 47 | anomalia da verificare sul rendiconto approvato |
| diffuso | 105 | 33 | stessa voce violata in almeno 15 comuni: modello ambiguo, più che errore del singolo |
| da verificare | 237 | 38 | FCDE accantonato sotto il minimo: fino al 2018 era ammesso il metodo semplificato |
| immateriale | 133 | 23 | differenza sotto i 10 euro (arrotondamenti) |
| informativo | 182 | 80 | riconciliazioni non garantite dal modello e quadri non compilati |

Le regole sono quelle del pilota su Roma (`report/pilota_roma_2016-2018.md`). Tre regole non sono mai
violate in nessun comune: Q03 contro Q02, cassa Q14 e Q14 contro Q03. Sono un buon segno che il parser
legge correttamente le tabelle.

### Regola declassata: W del quadro 8 contro l'avanzo del quadro 7

Nel pilota su Roma la regola "equilibrio finale W (Q08) = avanzo di competenza (Q07)" era rispettata.
Sui capoluoghi falliva in 42 comuni. In 46 casi su 84 la differenza è **esattamente** l'avanzo applicato
che compare nel quadro 7 ma non nelle righe H+P del quadro 8.

Quindi l'identità non è garantita dal modello: dipende da come il comune compila il quadro 8. Il
controllo resta nei dati come `I12_q07_q08`, ma è informativo e non conta tra le violazioni.

### Errori diffusi

- **Righe "di cui" del FCDE nel quadro 18** (87 violazioni, 20 comuni su 59 che le compilano): la quota
  "in c/capitale" non corrisponde ai residui del Titolo 4, e spesso contiene l'intero fondo. A Roma
  le due righe risultavano scambiate. Il fatto che accada in un terzo dei comuni indica un modello che
  si presta all'errore, più che una scelta del singolo ente.
- **FCDE del quadro 18 contro la quota accantonata del quadro 14** (18 violazioni): una parte sono
  centesimi, altre sono differenze di milioni (Campobasso 2016, Cosenza 2016, Chieti 2016, L'Aquila 2017).
  Restano da guardare una per una.

### FCDE sotto il minimo (da verificare)

Sul totale generale del quadro 18 il fondo accantonato è sotto l'importo minimo in 27 casi, in 18 comuni.
Le differenze più grandi sono a Roma (2018: 849,1 milioni; 2016: 471,3 milioni), a Palermo
(2017: 195,1 milioni; 2016: 158,7 milioni) e a Milano (2017: 73,5 milioni). Fino al 2018 il metodo
semplificato consentiva un accantonamento ridotto, quindi questi casi non sono violazioni accertate.

## Casi candidati principali

Sono ordinati per importo. Ogni caso conta una volta anche se si ripercuote su più righe.

| Comune | Anno | Regola | Differenza (euro) | Cosa non torna |
|---|---|---|---:|---|
| Bologna | 2016 | R7, R8 | 195.882.027,79 | risultato di amministrazione (A) del quadro 14 a zero, mentre le sue componenti danno 195,9 milioni |
| Cagliari | 2018 | R8 | 64.553.942,39 | parte vincolata (C) diversa dalla somma delle quote corrente e capitale |
| Cagliari | 2017 | R8 | 59.722.079,88 | come sopra |
| Trento | 2017 | R14 | 45.350.367,35 | FPV capitale in entrata 2017 diverso dal FPV in spesa 2016 |
| Barletta | 2018 | R8 | 31.843.397,32 | parte vincolata contro quote corrente e capitale |
| Latina | 2018 | R8 | 25.982.033,35 | come sopra |
| L'Aquila | 2017 | R12 | 16.314.423,08 | equilibrio di parte corrente (O) negativo (art. 162 TUEL) |
| Pistoia | 2018 | R8 | 14.760.213,49 | parte vincolata contro quote corrente e capitale |
| Nuoro | 2018 | R14 | 12.048.753,29 | FPV corrente in entrata 2018 diverso dal FPV in spesa 2017 |
| Salerno | 2017 | R13 | 11.146.870,72 | riga "di cui FCDE di parte corrente": totale residui diverso da (a)+(b) |
| Alessandria | 2018 | R10 | 10.720.747,30 | saldo di cassa del quadro 14 a zero, nel quadro 7 è 10,7 milioni |
| Vibo Valentia | 2017 | R14 | 10.511.749,61 | FPV capitale in entrata 2017 contro FPV in spesa 2016 |
| Catania | 2018 | R14 | 9.470.000,00 | FPV capitale in entrata 2018 contro FPV in spesa 2017 |
| Potenza | 2016 | R12 | 4.295.257,68 | equilibrio di parte corrente negativo |
| Foggia | 2018 | R14 | 4.067.244,34 | fondo cassa iniziale 2018 diverso dal fondo cassa finale 2017 |
| Venezia | 2016 | R13 | 3.208.410,07 | riga "di cui FCDE in c/capitale": totale diverso da (a)+(b) |
| Chieti | 2017 | R14 | 1.444.477,75 | fondo cassa iniziale 2017 a zero, quello finale 2016 è negativo (-1,44 milioni) |
| Alessandria | 2017 | R12 | 1.409.030,23 | equilibrio di parte corrente negativo |
| Lecce | 2016 | R4, R5 | 1.124.234,87 | Missione 05: residui del quadro 6 diversi dalla somma dei programmi del quadro 4 |

La lista completa è in `data/parsed/aggregato_capoluoghi_violazioni.csv`, colonna `classe = candidato`.

Tre schemi ricorrono più volte:

- **Equilibrio di parte corrente negativo** (art. 162 TUEL): L'Aquila 2017, Potenza 2016,
  Alessandria 2017, Andria 2016, Savona 2016. È l'unico gruppo che misura un vincolo di legge e non solo
  la coerenza del documento.
- **Continuità del FPV tra un anno e il successivo**: 11 comuni, tra cui Trento, Nuoro, Catania, Vibo
  Valentia e Reggio di Calabria. Il FPV di spesa al 31/12 deve ricomparire identico in entrata
  l'1/1 (principio contabile 4/2, par. 5.4).
- **Spostamento di riga nel quadro 6**: ad Agrigento (2016) e a Vibo Valentia (2016, 2017) gli importi
  della Missione 14 del quadro 4 compaiono nella riga della Missione 15 del quadro 6. Il parser legge
  correttamente: l'errore è nel certificato. Che lo stesso spostamento compaia in due comuni fa pensare
  anche a un difetto del modello di compilazione.

## Verifica formale

Lo script `scripts/gen_lean.py --lista data/ref/capoluoghi.csv` scrive 327 moduli Lean, uno per comune
e anno, con un teorema per controllo. Ogni controllo rispettato diventa un teorema
(`by decide`), ogni violazione diventa un teorema che la nega (`¬ regola`). Il kernel di Lean 4.24.0
li ricontrolla tutti con aritmetica intera esatta in centesimi, senza `sorry` e senza assiomi.

Risultato (`lake build`, Lean 4.24.0): **331 job completati senza errori in circa 6 minuti**. Sono
**366.128 teoremi**: 365.333 controlli rispettati e 795 negazioni delle violazioni, che coincidono
uno a uno con i controlli in Python. Nei moduli generati non c'è nessun `sorry`.

`#print axioms` sui teoremi di prova, per esempio `Bologna2016.violazione_r7_risultato_1049` e
`LAquila2017.violazione_r12_equilibri_1085`, risponde "does not depend on any axioms".
Il teorema di Bologna 2016 afferma che con fondo cassa, residui e FPV dichiarati il risultato
di amministrazione non può essere zero.

## Limiti

- Il certificato è una trasmissione del comune al Ministero, non il rendiconto deliberato. Un errore
  nel certificato può non esserci nel rendiconto.
- Le regole controllano coerenza aritmetica e alcuni vincoli di legge (equilibrio corrente, FCDE).
  Non controllano se le scelte contabili sono corrette: per esempio un accantonamento coerente ma
  troppo basso passa.
- La soglia "diffuso" (15 comuni) e quella "immateriale" (10 euro) sono convenzioni: cambiandole cambia
  la classe di alcuni casi, ma non i dati né i teoremi.
