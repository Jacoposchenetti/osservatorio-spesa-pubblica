# Pilota: rendiconti di Roma Capitale 2016-2018 controllati con regole formali

**Fonte:** certificati consuntivi in contabilità armonizzata (D.Lgs. 118/2011), Ministero dell'Interno, Finanza Locale
(`finanzalocale.interno.gov.it`, Certificati Consuntivi, ente 3120700900), estratti il 19/12/2026. 20 quadri per
anno, HTML grezzo in `data/raw/`.

**Metodo:** gli importi vengono estratti in centesimi interi e sottoposti a 3.365 controlli (uguaglianze e
disuguaglianze). Ogni controllo è anche scritto come teorema Lean (`lean/BilanciComuni/Roma20xx.lean`): la regola
rispettata si dimostra con `regola dati`, quella violata con `¬ regola dati`, sempre con `by decide`.
**Stato: verificato.** `lake build` con Lean 4.24.0 compila tutti i 3.365 teoremi (3.345 regole rispettate, 20
violazioni dimostrate). `#print axioms` sui teoremi controllati risponde "does not depend on any axioms": le prove
sono puri calcoli sugli interi, rifatti dal kernel. Il gemello Python (`scripts/checks.py`) dà gli stessi esiti.

## Risultato in breve

| Famiglia di regole | Controlli | Violati |
|---|---:|---:|
| R1 residui riga per riga (EP = RS − RR/PR + R) | 1.355 | 0 |
| R2 somme gerarchiche (voci→titolo, programmi→missione) | 1.332 | 0 |
| R3-R5 coerenza tra quadri 2/3, 4/5, 4/6 | 444 | 0 |
| R6-R8 cassa, risultato e composizione (Q14) | 31 | 0 |
| R9-R10 Q14 contro Q3, Q5, Q7 | 24 | 0 |
| R11 quadro riassuntivo (Q7) | 54 | 0 |
| R12 equilibri (Q8) e art. 162 TUEL | 21 | 0 |
| R13 fondo crediti dubbia esigibilità (Q18) | 93 | 19 |
| R14 continuità tra esercizi | 10 | 0 |
| Campi non compilati | 1 | 1 |

L'impianto aritmetico è **sostanzialmente pulito**: somme, residui, cassa, risultato di amministrazione ed equilibri
tornano al centesimo in tutti e tre gli anni, e tra un anno e l'altro. Le uniche anomalie stanno nel quadro 18
(FCDE).

## Anomalie candidate

### A1. Rendiconto 2018, Q18: righe "di cui" invertite
- "di cui FCDE **in c/capitale**", residui (c) = 6.814.451.517,79 (cioè totale generale − Titolo 4)
- "di cui FCDE **di parte corrente**", residui (c) = 582.816.842,28 (identico al totale del Titolo 4, le entrate in
  conto capitale)

I valori delle due righe sono scambiati. Lo stesso quadro 2018 di Milano, Torino, Napoli, Bologna e Trento riporta
correttamente Titolo 4 nella riga "in c/capitale". L'errore è quindi nel certificato di Roma, non nel modello
ministeriale. Teoremi: `violazione_r13_fcde_dicui_*` in `Roma2018.lean`.

### A2. Rendiconto 2018, Q18 r24 "Rimborsi e altre entrate correnti": minimo del fondo superiore ai crediti
- residui totali (c) 799.549.003,44, importo minimo del fondo (d) 844.647.482,28, fondo accantonato (e) 93.153.259,31

Un accantonamento minimo più alto dei crediti a cui si riferisce è impossibile con qualunque metodo di calcolo,
perché il minimo è una quota dei residui. O (d) è sbagliato, o (c) è incompleto. Controllato anche sull'HTML
originale. Teorema: `violazione_r13_fcde_minimo_1117`.

### A3. FCDE accantonato sotto l'importo minimo indicato nello stesso quadro
| Anno | Voci di dettaglio sotto il minimo | Scarto sul totale generale |
|---|---|---:|
| 2016 | Imposte e tasse (Tit. 1); Titolo 3 | 471.346.914,90 |
| 2017 | Imposte e tasse (Tit. 1) | 46.311.657,81 |
| 2018 | Vendita beni e servizi; Proventi da controllo e repressione illeciti; Rimborsi e altre entrate correnti | 849.118.333,10 |

**Da verificare, non è un errore accertato.** Per i rendiconti fino al 2018 i principi contabili ammettevano un
metodo semplificato di calcolo del FCDE, che può dare un fondo più basso del minimo "ordinario". Va verificato
quale metodo ha dichiarato il Comune nella relazione al rendiconto. Il dato resta rilevante: la parte disponibile
è già negativa (−726 M nel 2016, −583 M nel 2018), e un fondo più alto la renderebbe ancora più negativa.

### A4. Rendiconto 2017, Q14: ripartizione della parte vincolata non compilata
La parte vincolata totale è 1.496.411.773,28, ma le righe "di cui parte corrente / in conto capitale" valgono 0,00.
È un'omissione nel certificato, non un errore di calcolo.

## Differenze spiegate (non anomalie)
- **2017, fondo di cassa Q7 ≠ Q14 (scarto 167.650.446,40):** coincide con i "pagamenti per azioni esecutive non
  regolarizzate al 31 dicembre". Il Q7 riporta il saldo prima di questa voce, il Q14 dopo. Il dato in sé è
  notevole: 167,7 M di pignoramenti non regolarizzati a fine 2017.
- **FPV in c/capitale 2018 in entrata ≠ FPV capitale 2017 in spesa (scarto 1.467.861,40):** coincide con l'FPV per
  attività finanziarie 2017, che nel 2018 è confluito nell'FPV in conto capitale.
- **2016, parte accantonata:** errore del parser. La riga "Fondo rischi contenzioso" non aveva il prefisso "Parte
  accantonata". Corretto.

## Limiti
1. Si controlla la coerenza interna dei certificati trasmessi al Ministero, non la veridicità delle scritture. Un
   bilancio può essere coerente al centesimo e comunque sbagliato nella sostanza.
2. Un'incongruenza nel certificato può nascere dalla compilazione del certificato e non esistere nel rendiconto
   approvato dall'Assemblea capitolina. Prima di parlare di errore va confrontata con il rendiconto ufficiale (PDF)
   e con la relazione dell'organo di revisione.
3. Il sito pubblica i certificati armonizzati solo fino al 2018. Per gli anni successivi serve BDAP (catalogo open
   data MEF), che al momento dell'estrazione era in manutenzione.
4. I quadri 2, 4 e 3 sul sito mostrano solo la gestione dei residui: la competenza per voce non è stata controllata.
5. Le regole sono scritte da Claude e non sono state riviste da un esperto di contabilità pubblica.

## Prossimi passi possibili
- Rifare la pipeline su tutti i comuni 2016-2018 (circa 7.900 × 3 × 20 pagine, da scaricare con calma).
- Passare a BDAP per il 2019 e gli anni successivi, quando il catalogo torna disponibile.
