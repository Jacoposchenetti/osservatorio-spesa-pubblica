import BilanciComuni.Rules

/-!
# Certificati formali Livello 2A: ANAC BDNCP vs SIOPE (Italia 2025-2026)
Top 25 comuni (su 103 nazionali) in cui le aggiudicazioni anomale ANAC
superano l'intera spesa annua di cassa SIOPE del Comune (in centesimi di euro, `Int`).
Zero `sorry`: verificati dal kernel di Lean 4.24.0.
-/

namespace BilanciComuni.Level2A

/-- COMUNE DI MADDALONI (Caserta, CAMPANIA): ANAC=5,734,374,690.00 EUR vs SIOPE=53,383,246.38 EUR (107.42x) | CIG BB8AFFDFDF: BUONI PASTO 2026-2028 -/
theorem anac_anom_comune_di_maddaloni_000702205 : ¬ aggiudicazioneAnacEntroBilancio 573437469000 5338324638 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI SIRACUSA (Siracusa, SICILIA): ANAC=2,651,097,501.35 EUR vs SIOPE=165,898,005.57 EUR (15.98x) | CIG BB429DFA7E: LAVORI DI MANUTENZIONE STRAORDINARIA E DI SEGNALETICA PER LA -/
theorem anac_anom_comune_di_siracusa_000699407 : ¬ aggiudicazioneAnacEntroBilancio 265109750135 16589800557 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI RENDE (Cosenza, CALABRIA): ANAC=733,644,873.00 EUR vs SIOPE=45,383,969.13 EUR (16.17x) | CIG BCA12FD4B9: ACQUISTO N. 11.700 BUONI PASTO ELETTRONICI -/
theorem anac_anom_comune_di_rende_000053540 : ¬ aggiudicazioneAnacEntroBilancio 73364487300 4538396913 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI TRIBIANO (Milano, LOMBARDIA): ANAC=553,665,840.00 EUR vs SIOPE=8,659,505.57 EUR (63.94x) | CIG B9B7C1A3E2: FORNITURA ENERGIA ELETTRICA -/
theorem anac_anom_comune_di_tribiano_000726885 : ¬ aggiudicazioneAnacEntroBilancio 55366584000 865950557 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI BARDONECCHIA (Torino, PIEMONTE): ANAC=363,460,000.00 EUR vs SIOPE=15,797,477.62 EUR (23.01x) | CIG B72ADA85F5: PARTERNARIATO PUBBLICO PRIVATO PER PROGETTAZIONE E REALIZZAZ -/
theorem anac_anom_comune_di_bardonecchia_011143885 : ¬ aggiudicazioneAnacEntroBilancio 36346000000 1579747762 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI GORGONZOLA (Milano, LOMBARDIA): ANAC=362,121,680.00 EUR vs SIOPE=28,913,027.35 EUR (12.52x) | CIG BA624232D1: ACQUISTO BUONI PASTO ANNO 2026 -/
theorem anac_anom_comune_di_gorgonzola_000166194 : ¬ aggiudicazioneAnacEntroBilancio 36212168000 2891302735 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI FORLIMPOPOLI (Forli'-Cesena, EMILIA-ROMAGNA): ANAC=329,536,505.25 EUR vs SIOPE=13,505,907.19 EUR (24.4x) | CIG B96615FAC3: SERVIZIO SOSTITUTIVO MENSA PER IL PERSONALE DEL COMUNE DI FO -/
theorem anac_anom_comune_di_forlimpopoli_000703490 : ¬ aggiudicazioneAnacEntroBilancio 32953650525 1350590719 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI ALTIVOLE (Treviso, VENETO): ANAC=301,003,800.00 EUR vs SIOPE=5,034,628.70 EUR (59.79x) | CIG BB9EA81BC8: FORNITURA GAS NATURALE 2026-2027 -/
theorem anac_anom_comune_di_altivole_011142350 : ¬ aggiudicazioneAnacEntroBilancio 30100380000 503462870 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI PUTIGNANO (Bari, PUGLIA): ANAC=286,001,370.00 EUR vs SIOPE=40,434,276.54 EUR (7.07x) | CIG BA1F77D269: FORNITURA EE 2026_CONSIP -/
theorem anac_anom_comune_di_putignano_000721231 : ¬ aggiudicazioneAnacEntroBilancio 28600137000 4043427654 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CERNOBBIO (Como, LOMBARDIA): ANAC=199,007,134.86 EUR vs SIOPE=15,759,366.31 EUR (12.63x) | CIG BB2D73D7A5: ACQUISTO BUONI PASTO -/
theorem anac_anom_comune_di_cernobbio_000082947 : ¬ aggiudicazioneAnacEntroBilancio 19900713486 1575936631 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CEGLIE MESSAPICA (Brindisi, PUGLIA): ANAC=169,627,434.57 EUR vs SIOPE=21,557,197.85 EUR (7.87x) | CIG B86C0AE12D: IMPORTO A BASE DI GARA -/
theorem anac_anom_comune_di_ceglie_messapica_000716499 : ¬ aggiudicazioneAnacEntroBilancio 16962743457 2155719785 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CASTELNUOVO BERARDENGA (Siena, TOSCANA): ANAC=161,127,195.84 EUR vs SIOPE=17,455,158.89 EUR (9.23x) | CIG B9D231FA16: FORNITURA DI BUONI PASTO ELETTRONICI AI DIPENDENTI -/
theorem anac_anom_comune_di_castelnuovo_berardenga_000018496 : ¬ aggiudicazioneAnacEntroBilancio 16112719584 1745515889 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI FASANO (Brindisi, PUGLIA): ANAC=158,208,256.68 EUR vs SIOPE=53,862,568.96 EUR (2.94x) | CIG B9C7918A78: SERVIZIO DI RACCOLTA E TRASPORTO RU E SERVIZI DI IGIENE URBA -/
theorem anac_anom_comune_di_fasano_000717258 : ¬ aggiudicazioneAnacEntroBilancio 15820825668 5386256896 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CARDITO (Napoli, CAMPANIA): ANAC=127,496,800.00 EUR vs SIOPE=31,139,494.81 EUR (4.09x) | CIG BABE29AA19: FORNITURA ENERGIA ELETTRICA -/
theorem anac_anom_comune_di_cardito_011139522 : ¬ aggiudicazioneAnacEntroBilancio 12749680000 3113949481 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CINISELLO BALSAMO (Milano, LOMBARDIA): ANAC=122,874,240.00 EUR vs SIOPE=83,538,648.02 EUR (1.47x) | CIG BDDECA9BF5: AFFIDAMENTO IN HOUSE PROVIDING DEL SERVIZIO INTEGRATO DI GES -/
theorem anac_anom_comune_di_cinisello_balsamo_000413075 : ¬ aggiudicazioneAnacEntroBilancio 12287424000 8353864802 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CASARANO (Lecce, PUGLIA): ANAC=122,284,925.40 EUR vs SIOPE=64,165,305.66 EUR (1.91x) | CIG BCCC3278CD: SERVIZIO DI SPAZZAMENTO, RACCOLTA E TRASPORTO RIFIUTI DEI CO -/
theorem anac_anom_comune_di_casarano_000716606 : ¬ aggiudicazioneAnacEntroBilancio 12228492540 6416530566 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI SALUZZO (Cuneo, PIEMONTE): ANAC=109,429,508.74 EUR vs SIOPE=24,116,478.95 EUR (4.54x) | CIG B500303F54: AFFIDAMENTO IN CONCESSIONE MEDIANTE PROCEDURA APERTA DEL SER -/
theorem anac_anom_comune_di_saluzzo_000046014 : ¬ aggiudicazioneAnacEntroBilancio 10942950874 2411647895 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CASTELLO DI GODEGO (Treviso, VENETO): ANAC=104,775,421.00 EUR vs SIOPE=9,783,549.42 EUR (10.71x) | CIG BC8B56CC0E: RISTORAZIONE 2026 - LOTTO N. 2 - COMUNE DI CASTELLO DI GODEG -/
theorem anac_anom_comune_di_castello_di_godego_011139853 : ¬ aggiudicazioneAnacEntroBilancio 10477542100 978354942 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI SANT'ILARIO D'ENZA (Reggio nell'Emilia, EMILIA-ROMAGNA): ANAC=91,627,627.52 EUR vs SIOPE=15,974,233.52 EUR (5.74x) | CIG B9D5398A51: FORNITURA BUONI PASTO ANNUALITA' 2026 -2027 -/
theorem anac_anom_comune_di_sant_ilario_d_enza_000019846 : ¬ aggiudicazioneAnacEntroBilancio 9162762752 1597423352 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI MENTANA (Roma, LAZIO): ANAC=89,509,082.00 EUR vs SIOPE=26,712,537.11 EUR (3.35x) | CIG B8DC740B52: PROPOSTA DI FINANZA DI PROGETTO, AI SENSI DELL&#8217;ART. 18 -/
theorem anac_anom_comune_di_mentana_000487867 : ¬ aggiudicazioneAnacEntroBilancio 8950908200 2671253711 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CAPIAGO INTIMIANO (Como, LOMBARDIA): ANAC=69,268,021.00 EUR vs SIOPE=6,354,642.76 EUR (10.9x) | CIG B97773FA0C: CONVENZIONE CONSIP SERVIZIO LUCE 4 - FORNITURA DEL SERVIZIO  -/
theorem anac_anom_comune_di_capiago_intimiano_000114368 : ¬ aggiudicazioneAnacEntroBilancio 6926802100 635464276 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI MESORACA (Crotone, CALABRIA): ANAC=67,088,811.00 EUR vs SIOPE=9,416,625.72 EUR (7.12x) | CIG BAFF2C6A9B: COMUNE DI MESORACA – REALIZZAZIONE E RIGENERAZIONE DELLIMPIA -/
theorem anac_anom_comune_di_mesoraca_000059456 : ¬ aggiudicazioneAnacEntroBilancio 6708881100 941662572 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI CIAMPINO (Roma, LAZIO): ANAC=62,322,184.80 EUR vs SIOPE=46,255,882.22 EUR (1.35x) | CIG BAC34529D4: NUOVO SERVIZIO DI IGIENE URBANA -/
theorem anac_anom_comune_di_ciampino_000514135 : ¬ aggiudicazioneAnacEntroBilancio 6232218480 4625588222 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI ALMENNO SAN BARTOLOMEO (Bergamo, LOMBARDIA): ANAC=58,776,300.00 EUR vs SIOPE=11,996,213.04 EUR (4.9x) | CIG B9C2EB9AFD: PROCEDURA RISTRETTA VOLTA ALLA RICERCA DEL SOCIO PRIVATO NON -/
theorem anac_anom_comune_di_almenno_san_bartolomeo_000065954 : ¬ aggiudicazioneAnacEntroBilancio 5877630000 1199621304 := by
  exact violazione_anac_oltre_bilancio (by decide)

/-- COMUNE DI PONTASSIEVE (Firenze, TOSCANA): ANAC=57,689,706.00 EUR vs SIOPE=37,252,271.20 EUR (1.55x) | CIG BA4CACD7DF: AFFIDAMENTO DIRETTO SOCIETA' IN HOUSE SERVIZIO FARMACEUTICO -/
theorem anac_anom_comune_di_pontassieve_000199671 : ¬ aggiudicazioneAnacEntroBilancio 5768970600 3725227120 := by
  exact violazione_anac_oltre_bilancio (by decide)

end BilanciComuni.Level2A
