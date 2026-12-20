import BilanciComuni.Rules

/-!
# Certificati formali verificati dal kernel Lean 4 (dati ufficiali SIOPE 2025-2026)
Generati automaticamente dai file JSON di AgID Cruscotto Italia / MEF RGS / Banca d'Italia.
Zero `sorry`: ogni teorema è verificato dal kernel di Lean 4.
-/

namespace BilanciComuni.Certificates

-- ============================================================================
-- 1. ART. 222 TUEL: ANTICIPAZIONI DI TESORERIA NON RESTITUITE (ANNO CHIUSO 2025)
-- ============================================================================

def b_comune_di_cosenza_078045_2025 : BilancioSiope := {
  istat            := "078045"
  ente             := "COMUNE DI COSENZA"
  provincia        := "CS"
  anno             := 2025
  totEntrate       := 29286727215
  totUscite        := 29366138127
  saldoCassa       := -79410912
  eCorrenti        := 7626857359
  uCorrenti        := 7433994521
  uRimbPrestiti    := 718819999
  interessiPassivi := 348298628
  eAnticip         := 9102326542
  uAnticip         := 8734552432
  ePartiteGiro     := 8682065348
  uPartiteGiro     := 8554331285
}

/-- COMUNE DI COSENZA (CS) 2025: anticipazioni non restituite = 3677741.10 EUR -/
theorem l1_art222_b_comune_di_cosenza_078045_2025 : ¬ anticipazioniRestituite b_comune_di_cosenza_078045_2025 ∧ b_comune_di_cosenza_078045_2025.eAnticip - b_comune_di_cosenza_078045_2025.uAnticip = 367774110 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_palombara_sabina_058075_2025 : BilancioSiope := {
  istat            := "058075"
  ente             := "COMUNE DI PALOMBARA SABINA"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 3313250155
  totUscite        := 3375220831
  saldoCassa       := -61970676
  eCorrenti        := 976024497
  uCorrenti        := 1163085582
  uRimbPrestiti    := 58899743
  interessiPassivi := 49090227
  eAnticip         := 1094672990
  uAnticip         := 909966520
  ePartiteGiro     := 932771919
  uPartiteGiro     := 923259876
}

/-- COMUNE DI PALOMBARA SABINA (RM) 2025: anticipazioni non restituite = 1847064.70 EUR -/
theorem l1_art222_b_comune_di_palombara_sabina_058075_2025 : ¬ anticipazioniRestituite b_comune_di_palombara_sabina_058075_2025 ∧ b_comune_di_palombara_sabina_058075_2025.eAnticip - b_comune_di_palombara_sabina_058075_2025.uAnticip = 184706470 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_fiuggi_060035_2025 : BilancioSiope := {
  istat            := "060035"
  ente             := "COMUNE DI FIUGGI"
  provincia        := "FR"
  anno             := 2025
  totEntrate       := 4494252004
  totUscite        := 4500963183
  saldoCassa       := -6711179
  eCorrenti        := 1514065384
  uCorrenti        := 1196482577
  uRimbPrestiti    := 105542113
  interessiPassivi := 60298857
  eAnticip         := 1384018682
  uAnticip         := 1249997778
  ePartiteGiro     := 1193273753
  uPartiteGiro     := 1220049638
}

/-- COMUNE DI FIUGGI (FR) 2025: anticipazioni non restituite = 1340209.04 EUR -/
theorem l1_art222_b_comune_di_fiuggi_060035_2025 : ¬ anticipazioniRestituite b_comune_di_fiuggi_060035_2025 ∧ b_comune_di_fiuggi_060035_2025.eAnticip - b_comune_di_fiuggi_060035_2025.uAnticip = 134020904 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_amatrice_057002_2025 : BilancioSiope := {
  istat            := "057002"
  ente             := "COMUNE DI AMATRICE"
  provincia        := "RI"
  anno             := 2025
  totEntrate       := 1221388303
  totUscite        := 1323217225
  saldoCassa       := -101828922
  eCorrenti        := 461428458
  uCorrenti        := 684403703
  uRimbPrestiti    := 3800000
  interessiPassivi := 0
  eAnticip         := 167781872
  uAnticip         := 46518293
  ePartiteGiro     := 173469704
  uPartiteGiro     := 170028438
}

/-- COMUNE DI AMATRICE (RI) 2025: anticipazioni non restituite = 1212635.79 EUR -/
theorem l1_art222_b_comune_di_amatrice_057002_2025 : ¬ anticipazioniRestituite b_comune_di_amatrice_057002_2025 ∧ b_comune_di_amatrice_057002_2025.eAnticip - b_comune_di_amatrice_057002_2025.uAnticip = 121263579 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_paliano_060046_2025 : BilancioSiope := {
  istat            := "060046"
  ente             := "COMUNE DI PALIANO"
  provincia        := "FR"
  anno             := 2025
  totEntrate       := 2013043014
  totUscite        := 2013181723
  saldoCassa       := -138709
  eCorrenti        := 681364335
  uCorrenti        := 660279282
  uRimbPrestiti    := 41820501
  interessiPassivi := 47543715
  eAnticip         := 823576723
  uAnticip         := 746873501
  ePartiteGiro     := 119898366
  uPartiteGiro     := 122107879
}

/-- COMUNE DI PALIANO (FR) 2025: anticipazioni non restituite = 767032.22 EUR -/
theorem l1_art222_b_comune_di_paliano_060046_2025 : ¬ anticipazioniRestituite b_comune_di_paliano_060046_2025 ∧ b_comune_di_paliano_060046_2025.eAnticip - b_comune_di_paliano_060046_2025.uAnticip = 76703222 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_valmontone_058110_2025 : BilancioSiope := {
  istat            := "058110"
  ente             := "COMUNE DI VALMONTONE"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 7358277094
  totUscite        := 7358277094
  saldoCassa       := 0
  eCorrenti        := 1651236006
  uCorrenti        := 1538641554
  uRimbPrestiti    := 116134093
  interessiPassivi := 112035400
  eAnticip         := 2362464075
  uAnticip         := 2287570257
  ePartiteGiro     := 2319318073
  uPartiteGiro     := 2386253831
}

/-- COMUNE DI VALMONTONE (RM) 2025: anticipazioni non restituite = 748938.18 EUR -/
theorem l1_art222_b_comune_di_valmontone_058110_2025 : ¬ anticipazioniRestituite b_comune_di_valmontone_058110_2025 ∧ b_comune_di_valmontone_058110_2025.eAnticip - b_comune_di_valmontone_058110_2025.uAnticip = 74893818 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_fiano_romano_058036_2025 : BilancioSiope := {
  istat            := "058036"
  ente             := "COMUNE DI FIANO ROMANO"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 3307179640
  totUscite        := 3360913204
  saldoCassa       := -53733564
  eCorrenti        := 1422892983
  uCorrenti        := 1401194675
  uRimbPrestiti    := 78375967
  interessiPassivi := 39461339
  eAnticip         := 1142597323
  uAnticip         := 1076092491
  ePartiteGiro     := 225791262
  uPartiteGiro     := 298817613
}

/-- COMUNE DI FIANO ROMANO (RM) 2025: anticipazioni non restituite = 665048.32 EUR -/
theorem l1_art222_b_comune_di_fiano_romano_058036_2025 : ¬ anticipazioniRestituite b_comune_di_fiano_romano_058036_2025 ∧ b_comune_di_fiano_romano_058036_2025.eAnticip - b_comune_di_fiano_romano_058036_2025.uAnticip = 66504832 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_castel_gandolfo_058022_2025 : BilancioSiope := {
  istat            := "058022"
  ente             := "COMUNE DI CASTEL GANDOLFO"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 2252360120
  totUscite        := 2252360120
  saldoCassa       := 0
  eCorrenti        := 866443322
  uCorrenti        := 855805490
  uRimbPrestiti    := 25706280
  interessiPassivi := 15900767
  eAnticip         := 888859142
  uAnticip         := 826188328
  ePartiteGiro     := 284167087
  uPartiteGiro     := 278833296
}

/-- COMUNE DI CASTEL GANDOLFO (RM) 2025: anticipazioni non restituite = 626708.14 EUR -/
theorem l1_art222_b_comune_di_castel_gandolfo_058022_2025 : ¬ anticipazioniRestituite b_comune_di_castel_gandolfo_058022_2025 ∧ b_comune_di_castel_gandolfo_058022_2025.eAnticip - b_comune_di_castel_gandolfo_058022_2025.uAnticip = 62670814 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_norma_059016_2025 : BilancioSiope := {
  istat            := "059016"
  ente             := "COMUNE DI NORMA"
  provincia        := "LT"
  anno             := 2025
  totEntrate       := 990057578
  totUscite        := 1019666852
  saldoCassa       := -29609274
  eCorrenti        := 261006908
  uCorrenti        := 284741477
  uRimbPrestiti    := 17414079
  interessiPassivi := 11102939
  eAnticip         := 207237139
  uAnticip         := 173107832
  ePartiteGiro     := 342328023
  uPartiteGiro     := 348647068
}

/-- COMUNE DI NORMA (LT) 2025: anticipazioni non restituite = 341293.07 EUR -/
theorem l1_art222_b_comune_di_norma_059016_2025 : ¬ anticipazioniRestituite b_comune_di_norma_059016_2025 ∧ b_comune_di_norma_059016_2025.eAnticip - b_comune_di_norma_059016_2025.uAnticip = 34129307 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_villa_santo_stefano_060090_2025 : BilancioSiope := {
  istat            := "060090"
  ente             := "COMUNE DI VILLA SANTO STEFANO"
  provincia        := "FR"
  anno             := 2025
  totEntrate       := 369629127
  totUscite        := 383432150
  saldoCassa       := -13803023
  eCorrenti        := 153553950
  uCorrenti        := 141811569
  uRimbPrestiti    := 7274128
  interessiPassivi := 3989266
  eAnticip         := 162810213
  uAnticip         := 129648918
  ePartiteGiro     := 37686272
  uPartiteGiro     := 25286986
}

/-- COMUNE DI VILLA SANTO STEFANO (FR) 2025: anticipazioni non restituite = 331612.95 EUR -/
theorem l1_art222_b_comune_di_villa_santo_stefano_060090_2025 : ¬ anticipazioniRestituite b_comune_di_villa_santo_stefano_060090_2025 ∧ b_comune_di_villa_santo_stefano_060090_2025.eAnticip - b_comune_di_villa_santo_stefano_060090_2025.uAnticip = 33161295 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_labico_058049_2025 : BilancioSiope := {
  istat            := "058049"
  ente             := "COMUNE DI LABICO"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 1353931819
  totUscite        := 1353931819
  saldoCassa       := 0
  eCorrenti        := 584582943
  uCorrenti        := 522097862
  uRimbPrestiti    := 37063040
  interessiPassivi := 16153432
  eAnticip         := 528268709
  uAnticip         := 503522634
  ePartiteGiro     := 92447401
  uPartiteGiro     := 90634675
}

/-- COMUNE DI LABICO (RM) 2025: anticipazioni non restituite = 247460.75 EUR -/
theorem l1_art222_b_comune_di_labico_058049_2025 : ¬ anticipazioniRestituite b_comune_di_labico_058049_2025 ∧ b_comune_di_labico_058049_2025.eAnticip - b_comune_di_labico_058049_2025.uAnticip = 24746075 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_sonnino_059029_2025 : BilancioSiope := {
  istat            := "059029"
  ente             := "COMUNE DI SONNINO"
  provincia        := "LT"
  anno             := 2025
  totEntrate       := 1492024809
  totUscite        := 1492024809
  saldoCassa       := 0
  eCorrenti        := 631018168
  uCorrenti        := 643311141
  uRimbPrestiti    := 21709007
  interessiPassivi := 25328108
  eAnticip         := 543226842
  uAnticip         := 520745849
  ePartiteGiro     := 233865466
  uPartiteGiro     := 230442877
}

/-- COMUNE DI SONNINO (LT) 2025: anticipazioni non restituite = 224809.93 EUR -/
theorem l1_art222_b_comune_di_sonnino_059029_2025 : ¬ anticipazioniRestituite b_comune_di_sonnino_059029_2025 ∧ b_comune_di_sonnino_059029_2025.eAnticip - b_comune_di_sonnino_059029_2025.uAnticip = 22480993 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_bassano_in_teverina_056006_2025 : BilancioSiope := {
  istat            := "056006"
  ente             := "COMUNE DI BASSANO IN TEVERINA"
  provincia        := "VT"
  anno             := 2025
  totEntrate       := 647418380
  totUscite        := 647418380
  saldoCassa       := 0
  eCorrenti        := 227034131
  uCorrenti        := 221970772
  uRimbPrestiti    := 18073408
  interessiPassivi := 13188703
  eAnticip         := 288108148
  uAnticip         := 268441439
  ePartiteGiro     := 38736641
  uPartiteGiro     := 39092910
}

/-- COMUNE DI BASSANO IN TEVERINA (VT) 2025: anticipazioni non restituite = 196667.09 EUR -/
theorem l1_art222_b_comune_di_bassano_in_teverina_056006_2025 : ¬ anticipazioniRestituite b_comune_di_bassano_in_teverina_056006_2025 ∧ b_comune_di_bassano_in_teverina_056006_2025.eAnticip - b_comune_di_bassano_in_teverina_056006_2025.uAnticip = 19666709 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_canterano_058017_2025 : BilancioSiope := {
  istat            := "058017"
  ente             := "COMUNE DI CANTERANO"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 104111678
  totUscite        := 106899321
  saldoCassa       := -2787643
  eCorrenti        := 53075741
  uCorrenti        := 50574090
  uRimbPrestiti    := 1342469
  interessiPassivi := 548922
  eAnticip         := 24359772
  uAnticip         := 7976543
  ePartiteGiro     := 15540949
  uPartiteGiro     := 11844197
}

/-- COMUNE DI CANTERANO (RM) 2025: anticipazioni non restituite = 163832.29 EUR -/
theorem l1_art222_b_comune_di_canterano_058017_2025 : ¬ anticipazioniRestituite b_comune_di_canterano_058017_2025 ∧ b_comune_di_canterano_058017_2025.eAnticip - b_comune_di_canterano_058017_2025.uAnticip = 16383229 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_torrita_tiberina_058106_2025 : BilancioSiope := {
  istat            := "058106"
  ente             := "COMUNE DI TORRITA TIBERINA"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 340288195
  totUscite        := 383394489
  saldoCassa       := -43106294
  eCorrenti        := 97738670
  uCorrenti        := 96168381
  uRimbPrestiti    := 3395422
  interessiPassivi := 1496035
  eAnticip         := 51231370
  uAnticip         := 37017015
  ePartiteGiro     := 72284766
  uPartiteGiro     := 72233986
}

/-- COMUNE DI TORRITA TIBERINA (RM) 2025: anticipazioni non restituite = 142143.55 EUR -/
theorem l1_art222_b_comune_di_torrita_tiberina_058106_2025 : ¬ anticipazioniRestituite b_comune_di_torrita_tiberina_058106_2025 ∧ b_comune_di_torrita_tiberina_058106_2025.eAnticip - b_comune_di_torrita_tiberina_058106_2025.uAnticip = 14214355 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_pastena_060047_2025 : BilancioSiope := {
  istat            := "060047"
  ente             := "COMUNE DI PASTENA"
  provincia        := "FR"
  anno             := 2025
  totEntrate       := 302434822
  totUscite        := 302434822
  saldoCassa       := 0
  eCorrenti        := 146829119
  uCorrenti        := 152803451
  uRimbPrestiti    := 9990606
  interessiPassivi := 6798950
  eAnticip         := 114522673
  uAnticip         := 104608518
  ePartiteGiro     := 18245371
  uPartiteGiro     := 26184050
}

/-- COMUNE DI PASTENA (FR) 2025: anticipazioni non restituite = 99141.55 EUR -/
theorem l1_art222_b_comune_di_pastena_060047_2025 : ¬ anticipazioniRestituite b_comune_di_pastena_060047_2025 ∧ b_comune_di_pastena_060047_2025.eAnticip - b_comune_di_pastena_060047_2025.uAnticip = 9914155 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_civitella_san_paolo_058033_2025 : BilancioSiope := {
  istat            := "058033"
  ente             := "COMUNE DI CIVITELLA SAN PAOLO"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 343628125
  totUscite        := 357974147
  saldoCassa       := -14346022
  eCorrenti        := 138642269
  uCorrenti        := 158326668
  uRimbPrestiti    := 1355478
  interessiPassivi := 1806165
  eAnticip         := 145952688
  uAnticip         := 139137445
  ePartiteGiro     := 24050374
  uPartiteGiro     := 26042725
}

/-- COMUNE DI CIVITELLA SAN PAOLO (RM) 2025: anticipazioni non restituite = 68152.43 EUR -/
theorem l1_art222_b_comune_di_civitella_san_paolo_058033_2025 : ¬ anticipazioniRestituite b_comune_di_civitella_san_paolo_058033_2025 ∧ b_comune_di_civitella_san_paolo_058033_2025.eAnticip - b_comune_di_civitella_san_paolo_058033_2025.uAnticip = 6815243 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_castro_dei_volsci_060023_2025 : BilancioSiope := {
  istat            := "060023"
  ente             := "COMUNE DI CASTRO DEI VOLSCI"
  provincia        := "FR"
  anno             := 2025
  totEntrate       := 748048981
  totUscite        := 766330197
  saldoCassa       := -18281216
  eCorrenti        := 296770248
  uCorrenti        := 300521114
  uRimbPrestiti    := 4227464
  interessiPassivi := 4014806
  eAnticip         := 191767694
  uAnticip         := 187971042
  ePartiteGiro     := 201093761
  uPartiteGiro     := 220937215
}

/-- COMUNE DI CASTRO DEI VOLSCI (FR) 2025: anticipazioni non restituite = 37966.52 EUR -/
theorem l1_art222_b_comune_di_castro_dei_volsci_060023_2025 : ¬ anticipazioniRestituite b_comune_di_castro_dei_volsci_060023_2025 ∧ b_comune_di_castro_dei_volsci_060023_2025.eAnticip - b_comune_di_castro_dei_volsci_060023_2025.uAnticip = 3796652 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_vivaro_romano_058113_2025 : BilancioSiope := {
  istat            := "058113"
  ente             := "COMUNE DI VIVARO ROMANO"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 102641234
  totUscite        := 102641234
  saldoCassa       := 0
  eCorrenti        := 37446505
  uCorrenti        := 38241229
  uRimbPrestiti    := 2145534
  interessiPassivi := 571219
  eAnticip         := 43653250
  uAnticip         := 40981657
  ePartiteGiro     := 6977945
  uPartiteGiro     := 6847165
}

/-- COMUNE DI VIVARO ROMANO (RM) 2025: anticipazioni non restituite = 26715.93 EUR -/
theorem l1_art222_b_comune_di_vivaro_romano_058113_2025 : ¬ anticipazioniRestituite b_comune_di_vivaro_romano_058113_2025 ∧ b_comune_di_vivaro_romano_058113_2025.eAnticip - b_comune_di_vivaro_romano_058113_2025.uAnticip = 2671593 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_camerata_nuova_058014_2025 : BilancioSiope := {
  istat            := "058014"
  ente             := "COMUNE DI CAMERATA NUOVA"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 213576282
  totUscite        := 202888977
  saldoCassa       := 10687305
  eCorrenti        := 87061018
  uCorrenti        := 69806468
  uRimbPrestiti    := 2183225
  interessiPassivi := 2124262
  eAnticip         := 91338417
  uAnticip         := 89386802
  ePartiteGiro     := 10739683
  uPartiteGiro     := 11178205
}

/-- COMUNE DI CAMERATA NUOVA (RM) 2025: anticipazioni non restituite = 19516.15 EUR -/
theorem l1_art222_b_comune_di_camerata_nuova_058014_2025 : ¬ anticipazioniRestituite b_comune_di_camerata_nuova_058014_2025 ∧ b_comune_di_camerata_nuova_058014_2025.eAnticip - b_comune_di_camerata_nuova_058014_2025.uAnticip = 1951615 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_orvinio_057047_2025 : BilancioSiope := {
  istat            := "057047"
  ente             := "COMUNE DI ORVINIO"
  provincia        := "RI"
  anno             := 2025
  totEntrate       := 390287132
  totUscite        := 404387177
  saldoCassa       := -14100045
  eCorrenti        := 62406943
  uCorrenti        := 45248229
  uRimbPrestiti    := 5377514
  interessiPassivi := 2645739
  eAnticip         := 63397330
  uAnticip         := 62996801
  ePartiteGiro     := 157540065
  uPartiteGiro     := 154944008
}

/-- COMUNE DI ORVINIO (RI) 2025: anticipazioni non restituite = 4005.29 EUR -/
theorem l1_art222_b_comune_di_orvinio_057047_2025 : ¬ anticipazioniRestituite b_comune_di_orvinio_057047_2025 ∧ b_comune_di_orvinio_057047_2025.eAnticip - b_comune_di_orvinio_057047_2025.uAnticip = 400529 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

-- ============================================================================
-- 2. ART. 204 TUEL: INTERESSI PASSIVI > 10% ENTRATE CORRENTI (ANNO CHIUSO 2025)
-- ============================================================================

def b_comune_di_san_giovanni_incarico_060064_2025 : BilancioSiope := {
  istat            := "060064"
  ente             := "COMUNE DI SAN GIOVANNI INCARICO"
  provincia        := "FR"
  anno             := 2025
  totEntrate       := 285473334
  totUscite        := 311893657
  saldoCassa       := -26420323
  eCorrenti        := 220930756
  uCorrenti        := 218278088
  uRimbPrestiti    := 22849350
  interessiPassivi := 23177642
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 37174905
  uPartiteGiro     := 36113995
}

/-- COMUNE DI SAN GIOVANNI INCARICO (FR) 2025: interessi passivi = 10.49% delle entrate correnti -/
theorem l4_art204_b_comune_di_san_giovanni_incarico_060064_2025 : ¬ limiteInteressiArt204 b_comune_di_san_giovanni_incarico_060064_2025 := by
  exact violazione_art204 (by decide)

-- ============================================================================
-- 3. D.LGS. 118/2011: PARTITE DI GIRO SQUILIBRATE > 5% (TOP 10 ANNO CHIUSO 2025)
-- ============================================================================

def b_roma_capitale_058091_2025 : BilancioSiope := {
  istat            := "058091"
  ente             := "ROMA CAPITALE"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 777490329505
  totUscite        := 791221692096
  saldoCassa       := -13731362591
  eCorrenti        := 563429586118
  uCorrenti        := 550661227607
  uRimbPrestiti    := 13397154825
  interessiPassivi := 4834809429
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 83188432250
  uPartiteGiro     := 87948384651
}

/-- ROMA CAPITALE (RM) 2025: scarto E9/U7 = -47599524.01 EUR (5.41%) -/
theorem l2_partite_giro_b_roma_capitale_058091_2025 : ¬ partiteGiroEntro5Pct b_roma_capitale_058091_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_milano_015146_2025 : BilancioSiope := {
  istat            := "015146"
  ente             := "COMUNE DI MILANO"
  provincia        := "MI"
  anno             := 2025
  totEntrate       := 475245501501
  totUscite        := 448404756847
  saldoCassa       := 26840744654
  eCorrenti        := 360628567974
  uCorrenti        := 306738029965
  uRimbPrestiti    := 27864673143
  interessiPassivi := 14008075524
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 42018525926
  uPartiteGiro     := 39789143199
}

/-- COMUNE DI MILANO (MI) 2025: scarto E9/U7 = 22293827.27 EUR (5.31%) -/
theorem l2_partite_giro_b_comune_di_milano_015146_2025 : ¬ partiteGiroEntro5Pct b_comune_di_milano_015146_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_venezia_027042_2025 : BilancioSiope := {
  istat            := "027042"
  ente             := "COMUNE DI VENEZIA"
  provincia        := "VE"
  anno             := 2025
  totEntrate       := 117637571751
  totUscite        := 109393911217
  saldoCassa       := 8243660534
  eCorrenti        := 87073893423
  uCorrenti        := 70248040758
  uRimbPrestiti    := 990764395
  interessiPassivi := 1050232755
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 16284833011
  uPartiteGiro     := 14863300192
}

/-- COMUNE DI VENEZIA (VE) 2025: scarto E9/U7 = 14215328.19 EUR (8.73%) -/
theorem l2_partite_giro_b_comune_di_venezia_027042_2025 : ¬ partiteGiroEntro5Pct b_comune_di_venezia_027042_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_gela_085007_2025 : BilancioSiope := {
  istat            := "085007"
  ente             := "COMUNE DI GELA"
  provincia        := "CL"
  anno             := 2025
  totEntrate       := 8872278311
  totUscite        := 9066808606
  saldoCassa       := -194530295
  eCorrenti        := 5466367379
  uCorrenti        := 6009752494
  uRimbPrestiti    := 305525550
  interessiPassivi := 127569680
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1866350220
  uPartiteGiro     := 1211171040
}

/-- COMUNE DI GELA (CL) 2025: scarto E9/U7 = 6551791.80 EUR (35.1%) -/
theorem l2_partite_giro_b_comune_di_gela_085007_2025 : ¬ partiteGiroEntro5Pct b_comune_di_gela_085007_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_santa_marinella_058097_2025 : BilancioSiope := {
  istat            := "058097"
  ente             := "COMUNE DI SANTA MARINELLA"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 3526091371
  totUscite        := 3937109690
  saldoCassa       := -411018319
  eCorrenti        := 2532875730
  uCorrenti        := 2955471324
  uRimbPrestiti    := 54518739
  interessiPassivi := 34472199
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 760348961
  uPartiteGiro     := 363199329
}

/-- COMUNE DI SANTA MARINELLA (RM) 2025: scarto E9/U7 = 3971496.32 EUR (52.23%) -/
theorem l2_partite_giro_b_comune_di_santa_marinella_058097_2025 : ¬ partiteGiroEntro5Pct b_comune_di_santa_marinella_058097_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_frascati_058039_2025 : BilancioSiope := {
  istat            := "058039"
  ente             := "COMUNE DI FRASCATI"
  provincia        := "RM"
  anno             := 2025
  totEntrate       := 4575415112
  totUscite        := 4793319387
  saldoCassa       := -217904275
  eCorrenti        := 2704257905
  uCorrenti        := 2162387158
  uRimbPrestiti    := 147137567
  interessiPassivi := 52870527
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 668219967
  uPartiteGiro     := 1047616615
}

/-- COMUNE DI FRASCATI (RM) 2025: scarto E9/U7 = -3793966.48 EUR (36.22%) -/
theorem l2_partite_giro_b_comune_di_frascati_058039_2025 : ¬ partiteGiroEntro5Pct b_comune_di_frascati_058039_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_taranto_073027_2025 : BilancioSiope := {
  istat            := "073027"
  ente             := "COMUNE DI TARANTO"
  provincia        := "TA"
  anno             := 2025
  totEntrate       := 32326295041
  totUscite        := 35653939536
  saldoCassa       := -3327644495
  eCorrenti        := 24965176761
  uCorrenti        := 21567637294
  uRimbPrestiti    := 189311374
  interessiPassivi := 99871495
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 3894787324
  uPartiteGiro     := 3560913823
}

/-- COMUNE DI TARANTO (TA) 2025: scarto E9/U7 = 3338735.01 EUR (8.57%) -/
theorem l2_partite_giro_b_comune_di_taranto_073027_2025 : ¬ partiteGiroEntro5Pct b_comune_di_taranto_073027_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_caserta_061022_2025 : BilancioSiope := {
  istat            := "061022"
  ente             := "COMUNE DI CASERTA"
  provincia        := "CE"
  anno             := 2025
  totEntrate       := 10484089458
  totUscite        := 9615849780
  saldoCassa       := 868239678
  eCorrenti        := 7113647060
  uCorrenti        := 5852229345
  uRimbPrestiti    := 1203469400
  interessiPassivi := 261874438
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 923907113
  uPartiteGiro     := 1128857667
}

/-- COMUNE DI CASERTA (CE) 2025: scarto E9/U7 = -2049505.54 EUR (18.16%) -/
theorem l2_partite_giro_b_comune_di_caserta_061022_2025 : ¬ partiteGiroEntro5Pct b_comune_di_caserta_061022_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_benevento_062008_2025 : BilancioSiope := {
  istat            := "062008"
  ente             := "COMUNE DI BENEVENTO"
  provincia        := "BN"
  anno             := 2025
  totEntrate       := 12115519168
  totUscite        := 12277086734
  saldoCassa       := -161567566
  eCorrenti        := 6924728340
  uCorrenti        := 5576103671
  uRimbPrestiti    := 474056313
  interessiPassivi := 331558431
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 2063119348
  uPartiteGiro     := 2264829698
}

/-- COMUNE DI BENEVENTO (BN) 2025: scarto E9/U7 = -2017103.50 EUR (8.91%) -/
theorem l2_partite_giro_b_comune_di_benevento_062008_2025 : ¬ partiteGiroEntro5Pct b_comune_di_benevento_062008_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_andria_110001_2025 : BilancioSiope := {
  istat            := "110001"
  ente             := "COMUNE DI ANDRIA"
  provincia        := "BT"
  anno             := 2025
  totEntrate       := 11335493243
  totUscite        := 12415623037
  saldoCassa       := -1080129794
  eCorrenti        := 8054885022
  uCorrenti        := 7665069133
  uRimbPrestiti    := 410598523
  interessiPassivi := 255576954
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1195764662
  uPartiteGiro     := 1386303802
}

/-- COMUNE DI ANDRIA (BT) 2025: scarto E9/U7 = -1905391.40 EUR (13.74%) -/
theorem l2_partite_giro_b_comune_di_andria_110001_2025 : ¬ partiteGiroEntro5Pct b_comune_di_andria_110001_2025 := by
  unfold partiteGiroEntro5Pct; decide

-- ============================================================================
-- 4. SQUILIBRIO DI CASSA PARTE CORRENTE: E1+E2+E3 < U1+U4 (TOP 10 ANNO CHIUSO 2025)
-- ============================================================================

def b_comune_di_reggio_di_calabria_080063_2025 : BilancioSiope := {
  istat            := "080063"
  ente             := "COMUNE DI REGGIO DI CALABRIA"
  provincia        := "RC"
  anno             := 2025
  totEntrate       := 27611643691
  totUscite        := 31289060094
  saldoCassa       := -3677416403
  eCorrenti        := 16951595224
  uCorrenti        := 16751177074
  uRimbPrestiti    := 3078189026
  interessiPassivi := 870281775
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 2963061877
  uPartiteGiro     := 3009340225
}

/-- COMUNE DI REGGIO DI CALABRIA (RC) 2025: deficit cassa corrente = 28777708.76 EUR -/
theorem l3_corrente_b_comune_di_reggio_di_calabria_080063_2025 : ¬ equilibrioCassaCorrente b_comune_di_reggio_di_calabria_080063_2025 ∧ (b_comune_di_reggio_di_calabria_080063_2025.uCorrenti + b_comune_di_reggio_di_calabria_080063_2025.uRimbPrestiti) - b_comune_di_reggio_di_calabria_080063_2025.eCorrenti = 2877770876 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

def b_comune_di_messina_083048_2025 : BilancioSiope := {
  istat            := "083048"
  ente             := "COMUNE DI MESSINA"
  provincia        := "ME"
  anno             := 2025
  totEntrate       := 82498981075
  totUscite        := 84381975922
  saldoCassa       := -1882994847
  eCorrenti        := 26337105935
  uCorrenti        := 27225172290
  uRimbPrestiti    := 1008317820
  interessiPassivi := 480161382
  eAnticip         := 8809491220
  uAnticip         := 8809491220
  ePartiteGiro     := 36672070829
  uPartiteGiro     := 36397911155
}

/-- COMUNE DI MESSINA (ME) 2025: deficit cassa corrente = 18963841.75 EUR -/
theorem l3_corrente_b_comune_di_messina_083048_2025 : ¬ equilibrioCassaCorrente b_comune_di_messina_083048_2025 ∧ (b_comune_di_messina_083048_2025.uCorrenti + b_comune_di_messina_083048_2025.uRimbPrestiti) - b_comune_di_messina_083048_2025.eCorrenti = 1896384175 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

def b_comune_di_genova_010025_2025 : BilancioSiope := {
  istat            := "010025"
  ente             := "COMUNE DI GENOVA"
  provincia        := "GE"
  anno             := 2025
  totEntrate       := 166784563738
  totUscite        := 163210381864
  saldoCassa       := 3574181874
  eCorrenti        := 88445485382
  uCorrenti        := 81129193129
  uRimbPrestiti    := 8514105646
  interessiPassivi := 3231336660
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 39798857056
  uPartiteGiro     := 40016458981
}

/-- COMUNE DI GENOVA (GE) 2025: deficit cassa corrente = 11978133.93 EUR -/
theorem l3_corrente_b_comune_di_genova_010025_2025 : ¬ equilibrioCassaCorrente b_comune_di_genova_010025_2025 ∧ (b_comune_di_genova_010025_2025.uCorrenti + b_comune_di_genova_010025_2025.uRimbPrestiti) - b_comune_di_genova_010025_2025.eCorrenti = 1197813393 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

/-- COMUNE DI GELA (CL) 2025: deficit cassa corrente = 8489106.65 EUR -/
theorem l3_corrente_b_comune_di_gela_085007_2025 : ¬ equilibrioCassaCorrente b_comune_di_gela_085007_2025 ∧ (b_comune_di_gela_085007_2025.uCorrenti + b_comune_di_gela_085007_2025.uRimbPrestiti) - b_comune_di_gela_085007_2025.eCorrenti = 848910665 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

def b_comune_di_casoria_063023_2025 : BilancioSiope := {
  istat            := "063023"
  ente             := "COMUNE DI CASORIA"
  provincia        := "NA"
  anno             := 2025
  totEntrate       := 9884996998
  totUscite        := 9639529105
  saldoCassa       := 245467893
  eCorrenti        := 5945885016
  uCorrenti        := 6078157136
  uRimbPrestiti    := 536116858
  interessiPassivi := 16884809
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1319411870
  uPartiteGiro     := 1332444238
}

/-- COMUNE DI CASORIA (NA) 2025: deficit cassa corrente = 6683889.78 EUR -/
theorem l3_corrente_b_comune_di_casoria_063023_2025 : ¬ equilibrioCassaCorrente b_comune_di_casoria_063023_2025 ∧ (b_comune_di_casoria_063023_2025.uCorrenti + b_comune_di_casoria_063023_2025.uRimbPrestiti) - b_comune_di_casoria_063023_2025.eCorrenti = 668388978 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

def b_comune_di_forli_040012_2025 : BilancioSiope := {
  istat            := "040012"
  ente             := "COMUNE DI FORLI'"
  provincia        := "FC"
  anno             := 2025
  totEntrate       := 16223016398
  totUscite        := 18486287274
  saldoCassa       := -2263270876
  eCorrenti        := 11189551719
  uCorrenti        := 10898236984
  uRimbPrestiti    := 920312229
  interessiPassivi := 144617970
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1874089535
  uPartiteGiro     := 1837770921
}

/-- COMUNE DI FORLI' (FC) 2025: deficit cassa corrente = 6289974.94 EUR -/
theorem l3_corrente_b_comune_di_forli_040012_2025 : ¬ equilibrioCassaCorrente b_comune_di_forli_040012_2025 ∧ (b_comune_di_forli_040012_2025.uCorrenti + b_comune_di_forli_040012_2025.uRimbPrestiti) - b_comune_di_forli_040012_2025.eCorrenti = 628997494 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

/-- ROMA CAPITALE (RM) 2025: deficit cassa corrente = 6287963.14 EUR -/
theorem l3_corrente_b_roma_capitale_058091_2025 : ¬ equilibrioCassaCorrente b_roma_capitale_058091_2025 ∧ (b_roma_capitale_058091_2025.uCorrenti + b_roma_capitale_058091_2025.uRimbPrestiti) - b_roma_capitale_058091_2025.eCorrenti = 628796314 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

def b_comune_di_livorno_049009_2025 : BilancioSiope := {
  istat            := "049009"
  ente             := "COMUNE DI LIVORNO"
  provincia        := "LI"
  anno             := 2025
  totEntrate       := 25326356369
  totUscite        := 27434427446
  saldoCassa       := -2108071077
  eCorrenti        := 19477888838
  uCorrenti        := 19692717255
  uRimbPrestiti    := 399223367
  interessiPassivi := 177122711
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 3379799283
  uPartiteGiro     := 3391751865
}

/-- COMUNE DI LIVORNO (LI) 2025: deficit cassa corrente = 6140517.84 EUR -/
theorem l3_corrente_b_comune_di_livorno_049009_2025 : ¬ equilibrioCassaCorrente b_comune_di_livorno_049009_2025 ∧ (b_comune_di_livorno_049009_2025.uCorrenti + b_comune_di_livorno_049009_2025.uRimbPrestiti) - b_comune_di_livorno_049009_2025.eCorrenti = 614051784 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

/-- COMUNE DI COSENZA (CS) 2025: deficit cassa corrente = 5259571.61 EUR -/
theorem l3_corrente_b_comune_di_cosenza_078045_2025 : ¬ equilibrioCassaCorrente b_comune_di_cosenza_078045_2025 ∧ (b_comune_di_cosenza_078045_2025.uCorrenti + b_comune_di_cosenza_078045_2025.uRimbPrestiti) - b_comune_di_cosenza_078045_2025.eCorrenti = 525957161 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

/-- COMUNE DI SANTA MARINELLA (RM) 2025: deficit cassa corrente = 4771143.33 EUR -/
theorem l3_corrente_b_comune_di_santa_marinella_058097_2025 : ¬ equilibrioCassaCorrente b_comune_di_santa_marinella_058097_2025 ∧ (b_comune_di_santa_marinella_058097_2025.uCorrenti + b_comune_di_santa_marinella_058097_2025.uRimbPrestiti) - b_comune_di_santa_marinella_058097_2025.eCorrenti = 477114333 := by
  exact ⟨violazione_equilibrio_corrente (by decide), by decide⟩

-- ============================================================================
-- 5. ANOMALIA TEMPORALE SIOPE: SERIE CUMULATA NON MONOTONA (2026)
-- ============================================================================

/-- COMUNE DI SASSARI (SS) 2026 voce E0000099999: 2026/01=14.54 EUR -> 2026/02=-620132.34 EUR -/
theorem t1_non_monotona_comune_di_sassari_090064_2026 : ¬ serieCumulataMonotona (1454) (-62013234) := by
  exact violazione_monotonicita (by decide)

-- ============================================================================
-- 6. CONTROLLO POSITIVO: QUADRATURA ARITMETICA SALDO DI CASSA (E - U = SALDO)
-- ============================================================================

theorem q_saldo_ok_b_comune_di_amatrice_057002_2025 : quadraturaSaldoCassa b_comune_di_amatrice_057002_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_andria_110001_2025 : quadraturaSaldoCassa b_comune_di_andria_110001_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_bassano_in_teverina_056006_2025 : quadraturaSaldoCassa b_comune_di_bassano_in_teverina_056006_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_benevento_062008_2025 : quadraturaSaldoCassa b_comune_di_benevento_062008_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_camerata_nuova_058014_2025 : quadraturaSaldoCassa b_comune_di_camerata_nuova_058014_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_canterano_058017_2025 : quadraturaSaldoCassa b_comune_di_canterano_058017_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_caserta_061022_2025 : quadraturaSaldoCassa b_comune_di_caserta_061022_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_casoria_063023_2025 : quadraturaSaldoCassa b_comune_di_casoria_063023_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_castel_gandolfo_058022_2025 : quadraturaSaldoCassa b_comune_di_castel_gandolfo_058022_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_castro_dei_volsci_060023_2025 : quadraturaSaldoCassa b_comune_di_castro_dei_volsci_060023_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_civitella_san_paolo_058033_2025 : quadraturaSaldoCassa b_comune_di_civitella_san_paolo_058033_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cosenza_078045_2025 : quadraturaSaldoCassa b_comune_di_cosenza_078045_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_fiano_romano_058036_2025 : quadraturaSaldoCassa b_comune_di_fiano_romano_058036_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_fiuggi_060035_2025 : quadraturaSaldoCassa b_comune_di_fiuggi_060035_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_forli_040012_2025 : quadraturaSaldoCassa b_comune_di_forli_040012_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_frascati_058039_2025 : quadraturaSaldoCassa b_comune_di_frascati_058039_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_gela_085007_2025 : quadraturaSaldoCassa b_comune_di_gela_085007_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_genova_010025_2025 : quadraturaSaldoCassa b_comune_di_genova_010025_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_labico_058049_2025 : quadraturaSaldoCassa b_comune_di_labico_058049_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_livorno_049009_2025 : quadraturaSaldoCassa b_comune_di_livorno_049009_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_messina_083048_2025 : quadraturaSaldoCassa b_comune_di_messina_083048_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_milano_015146_2025 : quadraturaSaldoCassa b_comune_di_milano_015146_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_norma_059016_2025 : quadraturaSaldoCassa b_comune_di_norma_059016_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_orvinio_057047_2025 : quadraturaSaldoCassa b_comune_di_orvinio_057047_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_paliano_060046_2025 : quadraturaSaldoCassa b_comune_di_paliano_060046_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_palombara_sabina_058075_2025 : quadraturaSaldoCassa b_comune_di_palombara_sabina_058075_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_pastena_060047_2025 : quadraturaSaldoCassa b_comune_di_pastena_060047_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_reggio_di_calabria_080063_2025 : quadraturaSaldoCassa b_comune_di_reggio_di_calabria_080063_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_giovanni_incarico_060064_2025 : quadraturaSaldoCassa b_comune_di_san_giovanni_incarico_060064_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_santa_marinella_058097_2025 : quadraturaSaldoCassa b_comune_di_santa_marinella_058097_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_sonnino_059029_2025 : quadraturaSaldoCassa b_comune_di_sonnino_059029_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_taranto_073027_2025 : quadraturaSaldoCassa b_comune_di_taranto_073027_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_torrita_tiberina_058106_2025 : quadraturaSaldoCassa b_comune_di_torrita_tiberina_058106_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_valmontone_058110_2025 : quadraturaSaldoCassa b_comune_di_valmontone_058110_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_venezia_027042_2025 : quadraturaSaldoCassa b_comune_di_venezia_027042_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_villa_santo_stefano_060090_2025 : quadraturaSaldoCassa b_comune_di_villa_santo_stefano_060090_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_vivaro_romano_058113_2025 : quadraturaSaldoCassa b_comune_di_vivaro_romano_058113_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_roma_capitale_058091_2025 : quadraturaSaldoCassa b_roma_capitale_058091_2025 := by unfold quadraturaSaldoCassa; decide

end BilanciComuni.Certificates
