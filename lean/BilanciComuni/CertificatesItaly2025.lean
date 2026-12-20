import BilanciComuni.Rules

/-!
# Certificati formali nazionali Italia 2025 (universo: 7896 comuni)
Generati automaticamente dagli archivi bulk ufficiali SIOPE di Banca d'Italia / MEF-RGS.
Zero `sorry`: ogni teorema è verificato dal kernel di Lean 4.24.0 in aritmetica esatta (centesimi di euro).
-/

namespace BilanciComuni.Italy2025

-- 1. ART. 222 TUEL: TOP 50 ANTICIPAZIONI NON RESTITUITE (su 186 nazionali, 2025)

def b_comune_di_noto_000034327_2025 : BilancioSiope := {
  istat            := "089013"
  ente             := "COMUNE DI NOTO"
  provincia        := "Siracusa"
  anno             := 2025
  totEntrate       := 6859689852
  totUscite        := 7183426341
  saldoCassa       := -323736489
  eCorrenti        := 2623702421
  uCorrenti        := 4015369417
  uRimbPrestiti    := 56650045
  interessiPassivi := 46445213
  eAnticip         := 2690320640
  uAnticip         := 1789529747
  ePartiteGiro     := 770674877
  uPartiteGiro     := 572169633
}

/-- COMUNE DI NOTO (Siracusa, SICILIA): non restituite = 9007908.93 EUR -/
theorem l1_art222_b_comune_di_noto_000034327_2025 : ¬ anticipazioniRestituite b_comune_di_noto_000034327_2025 ∧ b_comune_di_noto_000034327_2025.eAnticip - b_comune_di_noto_000034327_2025.uAnticip = 900790893 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_favara_000702014_2025 : BilancioSiope := {
  istat            := "084017"
  ente             := "COMUNE DI FAVARA"
  provincia        := "Agrigento"
  anno             := 2025
  totEntrate       := 7609801761
  totUscite        := 8260906855
  saldoCassa       := -651105094
  eCorrenti        := 2375385388
  uCorrenti        := 3283374373
  uRimbPrestiti    := 68050301
  interessiPassivi := 73709402
  eAnticip         := 2542329862
  uAnticip         := 1871513680
  ePartiteGiro     := 2165296514
  uPartiteGiro     := 2615177280
}

/-- COMUNE DI FAVARA (Agrigento, SICILIA): non restituite = 6708161.82 EUR -/
theorem l1_art222_b_comune_di_favara_000702014_2025 : ¬ anticipazioniRestituite b_comune_di_favara_000702014_2025 ∧ b_comune_di_favara_000702014_2025.eAnticip - b_comune_di_favara_000702014_2025.uAnticip = 670816182 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_san_giovanni_in_fiore_000068473_2025 : BilancioSiope := {
  istat            := "078119"
  ente             := "COMUNE DI SAN GIOVANNI IN FIORE"
  provincia        := "Cosenza"
  anno             := 2025
  totEntrate       := 6001052512
  totUscite        := 6185097816
  saldoCassa       := -184045304
  eCorrenti        := 1680096928
  uCorrenti        := 1894305562
  uRimbPrestiti    := 77702586
  interessiPassivi := 45064475
  eAnticip         := 1931494959
  uAnticip         := 1525562530
  ePartiteGiro     := 1727853702
  uPartiteGiro     := 1751383406
}

/-- COMUNE DI SAN GIOVANNI IN FIORE (Cosenza, CALABRIA): non restituite = 4059324.29 EUR -/
theorem l1_art222_b_comune_di_san_giovanni_in_fiore_000068473_2025 : ¬ anticipazioniRestituite b_comune_di_san_giovanni_in_fiore_000068473_2025 ∧ b_comune_di_san_giovanni_in_fiore_000068473_2025.eAnticip - b_comune_di_san_giovanni_in_fiore_000068473_2025.uAnticip = 405932429 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_cosenza_000068371_2025 : BilancioSiope := {
  istat            := "078045"
  ente             := "COMUNE DI COSENZA"
  provincia        := "Cosenza"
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

/-- COMUNE DI COSENZA (Cosenza, CALABRIA): non restituite = 3677741.10 EUR -/
theorem l1_art222_b_comune_di_cosenza_000068371_2025 : ¬ anticipazioniRestituite b_comune_di_cosenza_000068371_2025 ∧ b_comune_di_cosenza_000068371_2025.eAnticip - b_comune_di_cosenza_000068371_2025.uAnticip = 367774110 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_san_giorgio_a_cremano_000298797_2025 : BilancioSiope := {
  istat            := "063067"
  ente             := "COMUNE DI SAN GIORGIO A CREMANO"
  provincia        := "Napoli"
  anno             := 2025
  totEntrate       := 8508940896
  totUscite        := 8566943158
  saldoCassa       := -58002262
  eCorrenti        := 3399843578
  uCorrenti        := 3800187953
  uRimbPrestiti    := 89302405
  interessiPassivi := 96823400
  eAnticip         := 3375203775
  uAnticip         := 3086423168
  ePartiteGiro     := 715555843
  uPartiteGiro     := 768317390
}

/-- COMUNE DI SAN GIORGIO A CREMANO (Napoli, CAMPANIA): non restituite = 2887806.07 EUR -/
theorem l1_art222_b_comune_di_san_giorgio_a_cremano_000298797_2025 : ¬ anticipazioniRestituite b_comune_di_san_giorgio_a_cremano_000298797_2025 ∧ b_comune_di_san_giorgio_a_cremano_000298797_2025.eAnticip - b_comune_di_san_giorgio_a_cremano_000298797_2025.uAnticip = 288780607 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_palma_di_montechiaro_000716424_2025 : BilancioSiope := {
  istat            := "084027"
  ente             := "COMUNE DI PALMA DI MONTECHIARO"
  provincia        := "Agrigento"
  anno             := 2025
  totEntrate       := 4658937683
  totUscite        := 4639174401
  saldoCassa       := 19763282
  eCorrenti        := 1581284916
  uCorrenti        := 1873411251
  uRimbPrestiti    := 11003437
  interessiPassivi := 43149528
  eAnticip         := 2010309314
  uAnticip         := 1788381376
  ePartiteGiro     := 656828051
  uPartiteGiro     := 552246014
}

/-- COMUNE DI PALMA DI MONTECHIARO (Agrigento, SICILIA): non restituite = 2219279.38 EUR -/
theorem l1_art222_b_comune_di_palma_di_montechiaro_000716424_2025 : ¬ anticipazioniRestituite b_comune_di_palma_di_montechiaro_000716424_2025 ∧ b_comune_di_palma_di_montechiaro_000716424_2025.eAnticip - b_comune_di_palma_di_montechiaro_000716424_2025.uAnticip = 221927938 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_avola_000008781_2025 : BilancioSiope := {
  istat            := "089002"
  ente             := "COMUNE DI AVOLA"
  provincia        := "Siracusa"
  anno             := 2025
  totEntrate       := 8375170542
  totUscite        := 8375170542
  saldoCassa       := 0
  eCorrenti        := 3541498179
  uCorrenti        := 3418313083
  uRimbPrestiti    := 283452736
  interessiPassivi := 136752091
  eAnticip         := 3798766378
  uAnticip         := 3577584875
  ePartiteGiro     := 362923518
  uPartiteGiro     := 361532810
}

/-- COMUNE DI AVOLA (Siracusa, SICILIA): non restituite = 2211815.03 EUR -/
theorem l1_art222_b_comune_di_avola_000008781_2025 : ¬ anticipazioniRestituite b_comune_di_avola_000008781_2025 ∧ b_comune_di_avola_000008781_2025.eAnticip - b_comune_di_avola_000008781_2025.uAnticip = 221181503 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_massarosa_002268342_2025 : BilancioSiope := {
  istat            := "046018"
  ente             := "COMUNE DI MASSAROSA"
  provincia        := "Lucca"
  anno             := 2025
  totEntrate       := 3627355104
  totUscite        := 3864926381
  saldoCassa       := -237571277
  eCorrenti        := 2639384791
  uCorrenti        := 2565936259
  uRimbPrestiti    := 90728661
  interessiPassivi := 138265767
  eAnticip         := 432073495
  uAnticip         := 222193495
  ePartiteGiro     := 356939766
  uPartiteGiro     := 409209301
}

/-- COMUNE DI MASSAROSA (Lucca, TOSCANA): non restituite = 2098800.00 EUR -/
theorem l1_art222_b_comune_di_massarosa_002268342_2025 : ¬ anticipazioniRestituite b_comune_di_massarosa_002268342_2025 ∧ b_comune_di_massarosa_002268342_2025.eAnticip - b_comune_di_massarosa_002268342_2025.uAnticip = 209880000 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_mazara_del_vallo_000720744_2025 : BilancioSiope := {
  istat            := "081012"
  ente             := "COMUNE DI MAZARA DEL VALLO"
  provincia        := "Trapani"
  anno             := 2025
  totEntrate       := 10528759059
  totUscite        := 10528759059
  saldoCassa       := 0
  eCorrenti        := 4854160463
  uCorrenti        := 4762254054
  uRimbPrestiti    := 220609873
  interessiPassivi := 148518053
  eAnticip         := 3972567230
  uAnticip         := 3766764514
  ePartiteGiro     := 602077969
  uPartiteGiro     := 768936030
}

/-- COMUNE DI MAZARA DEL VALLO (Trapani, SICILIA): non restituite = 2058027.16 EUR -/
theorem l1_art222_b_comune_di_mazara_del_vallo_000720744_2025 : ¬ anticipazioniRestituite b_comune_di_mazara_del_vallo_000720744_2025 ∧ b_comune_di_mazara_del_vallo_000720744_2025.eAnticip - b_comune_di_mazara_del_vallo_000720744_2025.uAnticip = 205802716 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_palombara_sabina_000197073_2025 : BilancioSiope := {
  istat            := "058075"
  ente             := "COMUNE DI PALOMBARA SABINA"
  provincia        := "Roma"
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

/-- COMUNE DI PALOMBARA SABINA (Roma, LAZIO): non restituite = 1847064.70 EUR -/
theorem l1_art222_b_comune_di_palombara_sabina_000197073_2025 : ¬ anticipazioniRestituite b_comune_di_palombara_sabina_000197073_2025 ∧ b_comune_di_palombara_sabina_000197073_2025.eAnticip - b_comune_di_palombara_sabina_000197073_2025.uAnticip = 184706470 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_trepuzzi_000088777_2025 : BilancioSiope := {
  istat            := "075087"
  ente             := "COMUNE DI TREPUZZI"
  provincia        := "Lecce"
  anno             := 2025
  totEntrate       := 3352877414
  totUscite        := 3413904867
  saldoCassa       := -61027453
  eCorrenti        := 1489394373
  uCorrenti        := 1347265470
  uRimbPrestiti    := 45638667
  interessiPassivi := 21609854
  eAnticip         := 1251107747
  uAnticip         := 1078829621
  ePartiteGiro     := 311327584
  uPartiteGiro     := 327032295
}

/-- COMUNE DI TREPUZZI (Lecce, PUGLIA): non restituite = 1722781.26 EUR -/
theorem l1_art222_b_comune_di_trepuzzi_000088777_2025 : ¬ anticipazioniRestituite b_comune_di_trepuzzi_000088777_2025 ∧ b_comune_di_trepuzzi_000088777_2025.eAnticip - b_comune_di_trepuzzi_000088777_2025.uAnticip = 172278126 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_filadelfia_000058581_2025 : BilancioSiope := {
  istat            := "102011"
  ente             := "COMUNE DI FILADELFIA"
  provincia        := "Vibo Valentia"
  anno             := 2025
  totEntrate       := 1537708323
  totUscite        := 1537708323
  saldoCassa       := 0
  eCorrenti        := 560275577
  uCorrenti        := 595574499
  uRimbPrestiti    := 29376266
  interessiPassivi := 39229189
  eAnticip         := 745562891
  uAnticip         := 576620440
  ePartiteGiro     := 81214543
  uPartiteGiro     := 47601525
}

/-- COMUNE DI FILADELFIA (Vibo Valentia, CALABRIA): non restituite = 1689424.51 EUR -/
theorem l1_art222_b_comune_di_filadelfia_000058581_2025 : ¬ anticipazioniRestituite b_comune_di_filadelfia_000058581_2025 ∧ b_comune_di_filadelfia_000058581_2025.eAnticip - b_comune_di_filadelfia_000058581_2025.uAnticip = 168942451 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_acri_000075577_2025 : BilancioSiope := {
  istat            := "078003"
  ente             := "COMUNE DI ACRI"
  provincia        := "Cosenza"
  anno             := 2025
  totEntrate       := 4490479238
  totUscite        := 4547714191
  saldoCassa       := -57234953
  eCorrenti        := 1703568472
  uCorrenti        := 1790724483
  uRimbPrestiti    := 132504536
  interessiPassivi := 124660488
  eAnticip         := 1895275775
  uAnticip         := 1735779788
  ePartiteGiro     := 350077572
  uPartiteGiro     := 347491524
}

/-- COMUNE DI ACRI (Cosenza, CALABRIA): non restituite = 1594959.87 EUR -/
theorem l1_art222_b_comune_di_acri_000075577_2025 : ¬ anticipazioniRestituite b_comune_di_acri_000075577_2025 ∧ b_comune_di_acri_000075577_2025.eAnticip - b_comune_di_acri_000075577_2025.uAnticip = 159495987 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_racale_011140050_2025 : BilancioSiope := {
  istat            := "075063"
  ente             := "COMUNE DI RACALE"
  provincia        := "Lecce"
  anno             := 2025
  totEntrate       := 2049365597
  totUscite        := 2049365597
  saldoCassa       := 0
  eCorrenti        := 882586027
  uCorrenti        := 775387265
  uRimbPrestiti    := 88503405
  interessiPassivi := 14014250
  eAnticip         := 845302778
  uAnticip         := 685859044
  ePartiteGiro     := 252603157
  uPartiteGiro     := 252290057
}

/-- COMUNE DI RACALE (Lecce, PUGLIA): non restituite = 1594437.34 EUR -/
theorem l1_art222_b_comune_di_racale_011140050_2025 : ¬ anticipazioniRestituite b_comune_di_racale_011140050_2025 ∧ b_comune_di_racale_011140050_2025.eAnticip - b_comune_di_racale_011140050_2025.uAnticip = 159443734 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_fiuggi_000017044_2025 : BilancioSiope := {
  istat            := "060035"
  ente             := "COMUNE DI FIUGGI"
  provincia        := "Frosinone"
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

/-- COMUNE DI FIUGGI (Frosinone, LAZIO): non restituite = 1340209.04 EUR -/
theorem l1_art222_b_comune_di_fiuggi_000017044_2025 : ¬ anticipazioniRestituite b_comune_di_fiuggi_000017044_2025 ∧ b_comune_di_fiuggi_000017044_2025.eAnticip - b_comune_di_fiuggi_000017044_2025.uAnticip = 134020904 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_capua_016559266_2025 : BilancioSiope := {
  istat            := "061015"
  ente             := "COMUNE DI CAPUA"
  provincia        := "Caserta"
  anno             := 2025
  totEntrate       := 4656563885
  totUscite        := 4932525465
  saldoCassa       := -275961580
  eCorrenti        := 1452014736
  uCorrenti        := 1544770849
  uRimbPrestiti    := 91364213
  interessiPassivi := 69708099
  eAnticip         := 770890211
  uAnticip         := 637437246
  ePartiteGiro     := 1953211330
  uPartiteGiro     := 1938808066
}

/-- COMUNE DI CAPUA (Caserta, CAMPANIA): non restituite = 1334529.65 EUR -/
theorem l1_art222_b_comune_di_capua_016559266_2025 : ¬ anticipazioniRestituite b_comune_di_capua_016559266_2025 ∧ b_comune_di_capua_016559266_2025.eAnticip - b_comune_di_capua_016559266_2025.uAnticip = 133452965 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_trabia_000728477_2025 : BilancioSiope := {
  istat            := "082073"
  ente             := "COMUNE DI TRABIA"
  provincia        := "Palermo"
  anno             := 2025
  totEntrate       := 2785126086
  totUscite        := 2771040425
  saldoCassa       := 14085661
  eCorrenti        := 1035931145
  uCorrenti        := 985520129
  uRimbPrestiti    := 27862949
  interessiPassivi := 23058443
  eAnticip         := 1107975257
  uAnticip         := 978935336
  ePartiteGiro     := 414312023
  uPartiteGiro     := 550442234
}

/-- COMUNE DI TRABIA (Palermo, SICILIA): non restituite = 1290399.21 EUR -/
theorem l1_art222_b_comune_di_trabia_000728477_2025 : ¬ anticipazioniRestituite b_comune_di_trabia_000728477_2025 ∧ b_comune_di_trabia_000728477_2025.eAnticip - b_comune_di_trabia_000728477_2025.uAnticip = 129039921 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_urgnano_000711513_2025 : BilancioSiope := {
  istat            := "016222"
  ente             := "COMUNE DI URGNANO"
  provincia        := "Bergamo"
  anno             := 2025
  totEntrate       := 1679232984
  totUscite        := 1729417496
  saldoCassa       := -50184512
  eCorrenti        := 714379719
  uCorrenti        := 728606295
  uRimbPrestiti    := 43728911
  interessiPassivi := 16147295
  eAnticip         := 680391603
  uAnticip         := 553262543
  ePartiteGiro     := 135598132
  uPartiteGiro     := 132072753
}

/-- COMUNE DI URGNANO (Bergamo, LOMBARDIA): non restituite = 1271290.60 EUR -/
theorem l1_art222_b_comune_di_urgnano_000711513_2025 : ¬ anticipazioniRestituite b_comune_di_urgnano_000711513_2025 ∧ b_comune_di_urgnano_000711513_2025.eAnticip - b_comune_di_urgnano_000711513_2025.uAnticip = 127129060 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_sannicandro_di_bari_011124002_2025 : BilancioSiope := {
  istat            := "072040"
  ente             := "COMUNE DI SANNICANDRO DI BARI"
  provincia        := "Bari"
  anno             := 2025
  totEntrate       := 3392396943
  totUscite        := 3396750101
  saldoCassa       := -4353158
  eCorrenti        := 713946791
  uCorrenti        := 793594347
  uRimbPrestiti    := 32269329
  interessiPassivi := 15955400
  eAnticip         := 830285828
  uAnticip         := 705382479
  ePartiteGiro     := 1555060041
  uPartiteGiro     := 1555072041
}

/-- COMUNE DI SANNICANDRO DI BARI (Bari, PUGLIA): non restituite = 1249033.49 EUR -/
theorem l1_art222_b_comune_di_sannicandro_di_bari_011124002_2025 : ¬ anticipazioniRestituite b_comune_di_sannicandro_di_bari_011124002_2025 ∧ b_comune_di_sannicandro_di_bari_011124002_2025.eAnticip - b_comune_di_sannicandro_di_bari_011124002_2025.uAnticip = 124903349 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_amatrice_000012855_2025 : BilancioSiope := {
  istat            := "057002"
  ente             := "COMUNE DI AMATRICE"
  provincia        := "Rieti"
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

/-- COMUNE DI AMATRICE (Rieti, LAZIO): non restituite = 1212635.79 EUR -/
theorem l1_art222_b_comune_di_amatrice_000012855_2025 : ¬ anticipazioniRestituite b_comune_di_amatrice_000012855_2025 ∧ b_comune_di_amatrice_000012855_2025.eAnticip - b_comune_di_amatrice_000012855_2025.uAnticip = 121263579 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_santo_stefano_di_camastra_000727030_2025 : BilancioSiope := {
  istat            := "083091"
  ente             := "COMUNE DI SANTO STEFANO DI CAMASTRA"
  provincia        := "Messina"
  anno             := 2025
  totEntrate       := 2038613126
  totUscite        := 2021406913
  saldoCassa       := 17206213
  eCorrenti        := 556903538
  uCorrenti        := 494740074
  uRimbPrestiti    := 25486206
  interessiPassivi := 13646309
  eAnticip         := 861811114
  uAnticip         := 750663360
  ePartiteGiro     := 154250248
  uPartiteGiro     := 140675123
}

/-- COMUNE DI SANTO STEFANO DI CAMASTRA (Messina, SICILIA): non restituite = 1111477.54 EUR -/
theorem l1_art222_b_comune_di_santo_stefano_di_camastra_000727030_2025 : ¬ anticipazioniRestituite b_comune_di_santo_stefano_di_camastra_000727030_2025 ∧ b_comune_di_santo_stefano_di_camastra_000727030_2025.eAnticip - b_comune_di_santo_stefano_di_camastra_000727030_2025.uAnticip = 111147754 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_pachino_000028744_2025 : BilancioSiope := {
  istat            := "089014"
  ente             := "COMUNE DI PACHINO"
  provincia        := "Siracusa"
  anno             := 2025
  totEntrate       := 4126074505
  totUscite        := 4216659286
  saldoCassa       := -90584781
  eCorrenti        := 1308369859
  uCorrenti        := 1357917316
  uRimbPrestiti    := 16661080
  interessiPassivi := 63695453
  eAnticip         := 2029466993
  uAnticip         := 1919174384
  ePartiteGiro     := 503068287
  uPartiteGiro     := 529669819
}

/-- COMUNE DI PACHINO (Siracusa, SICILIA): non restituite = 1102926.09 EUR -/
theorem l1_art222_b_comune_di_pachino_000028744_2025 : ¬ anticipazioniRestituite b_comune_di_pachino_000028744_2025 ∧ b_comune_di_pachino_000028744_2025.eAnticip - b_comune_di_pachino_000028744_2025.uAnticip = 110292609 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_montecorvino_rovella_000105090_2025 : BilancioSiope := {
  istat            := "065073"
  ente             := "COMUNE DI MONTECORVINO ROVELLA"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 2917076292
  totUscite        := 2917076292
  saldoCassa       := 0
  eCorrenti        := 918880620
  uCorrenti        := 926013295
  uRimbPrestiti    := 73434235
  interessiPassivi := 40102695
  eAnticip         := 988935755
  uAnticip         := 888539921
  ePartiteGiro     := 660064942
  uPartiteGiro     := 641299144
}

/-- COMUNE DI MONTECORVINO ROVELLA (Salerno, CAMPANIA): non restituite = 1003958.34 EUR -/
theorem l1_art222_b_comune_di_montecorvino_rovella_000105090_2025 : ¬ anticipazioniRestituite b_comune_di_montecorvino_rovella_000105090_2025 ∧ b_comune_di_montecorvino_rovella_000105090_2025.eAnticip - b_comune_di_montecorvino_rovella_000105090_2025.uAnticip = 100395834 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_cariati_000728449_2025 : BilancioSiope := {
  istat            := "078025"
  ente             := "COMUNE DI CARIATI"
  provincia        := "Cosenza"
  anno             := 2025
  totEntrate       := 3312312902
  totUscite        := 3306839164
  saldoCassa       := 5473738
  eCorrenti        := 913598401
  uCorrenti        := 892698704
  uRimbPrestiti    := 66912459
  interessiPassivi := 40661682
  eAnticip         := 844545958
  uAnticip         := 755720025
  ePartiteGiro     := 1196033238
  uPartiteGiro     := 1218244880
}

/-- COMUNE DI CARIATI (Cosenza, CALABRIA): non restituite = 888259.33 EUR -/
theorem l1_art222_b_comune_di_cariati_000728449_2025 : ¬ anticipazioniRestituite b_comune_di_cariati_000728449_2025 ∧ b_comune_di_cariati_000728449_2025.eAnticip - b_comune_di_cariati_000728449_2025.uAnticip = 88825933 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_lesina_011119295_2025 : BilancioSiope := {
  istat            := "071027"
  ente             := "COMUNE DI LESINA"
  provincia        := "Foggia"
  anno             := 2025
  totEntrate       := 1725367423
  totUscite        := 1725367423
  saldoCassa       := 0
  eCorrenti        := 732799661
  uCorrenti        := 694691788
  uRimbPrestiti    := 16074915
  interessiPassivi := 22474052
  eAnticip         := 630422802
  uAnticip         := 543970843
  ePartiteGiro     := 129877101
  uPartiteGiro     := 149655546
}

/-- COMUNE DI LESINA (Foggia, PUGLIA): non restituite = 864519.59 EUR -/
theorem l1_art222_b_comune_di_lesina_011119295_2025 : ¬ anticipazioniRestituite b_comune_di_lesina_011119295_2025 ∧ b_comune_di_lesina_011119295_2025.eAnticip - b_comune_di_lesina_011119295_2025.uAnticip = 86451959 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_caltagirone_000719998_2025 : BilancioSiope := {
  istat            := "087011"
  ente             := "COMUNE DI CALTAGIRONE"
  provincia        := "Catania"
  anno             := 2025
  totEntrate       := 5044633520
  totUscite        := 5750149325
  saldoCassa       := -705515805
  eCorrenti        := 2980010806
  uCorrenti        := 3489987755
  uRimbPrestiti    := 382581530
  interessiPassivi := 138242088
  eAnticip         := 85809146
  uAnticip         := 0
  ePartiteGiro     := 1114048684
  uPartiteGiro     := 1023740595
}

/-- COMUNE DI CALTAGIRONE (Catania, SICILIA): non restituite = 858091.46 EUR -/
theorem l1_art222_b_comune_di_caltagirone_000719998_2025 : ¬ anticipazioniRestituite b_comune_di_caltagirone_000719998_2025 ∧ b_comune_di_caltagirone_000719998_2025.eAnticip - b_comune_di_caltagirone_000719998_2025.uAnticip = 85809146 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_san_fili_011135966_2025 : BilancioSiope := {
  istat            := "078116"
  ente             := "COMUNE DI SAN FILI"
  provincia        := "Cosenza"
  anno             := 2025
  totEntrate       := 969507744
  totUscite        := 993821087
  saldoCassa       := -24313343
  eCorrenti        := 250809145
  uCorrenti        := 288572616
  uRimbPrestiti    := 14708369
  interessiPassivi := 24976518
  eAnticip         := 336525189
  uAnticip         := 251333764
  ePartiteGiro     := 96842442
  uPartiteGiro     := 100161154
}

/-- COMUNE DI SAN FILI (Cosenza, CALABRIA): non restituite = 851914.25 EUR -/
theorem l1_art222_b_comune_di_san_fili_011135966_2025 : ¬ anticipazioniRestituite b_comune_di_san_fili_011135966_2025 ∧ b_comune_di_san_fili_011135966_2025.eAnticip - b_comune_di_san_fili_011135966_2025.uAnticip = 85191425 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_raffadali_000039269_2025 : BilancioSiope := {
  istat            := "084030"
  ente             := "COMUNE DI RAFFADALI"
  provincia        := "Agrigento"
  anno             := 2025
  totEntrate       := 3223540485
  totUscite        := 3223540485
  saldoCassa       := 0
  eCorrenti        := 1208345465
  uCorrenti        := 1219440698
  uRimbPrestiti    := 32241797
  interessiPassivi := 32831343
  eAnticip         := 1308411483
  uAnticip         := 1225297575
  ePartiteGiro     := 227557218
  uPartiteGiro     := 310734645
}

/-- COMUNE DI RAFFADALI (Agrigento, SICILIA): non restituite = 831139.08 EUR -/
theorem l1_art222_b_comune_di_raffadali_000039269_2025 : ¬ anticipazioniRestituite b_comune_di_raffadali_000039269_2025 ∧ b_comune_di_raffadali_000039269_2025.eAnticip - b_comune_di_raffadali_000039269_2025.uAnticip = 83113908 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_biancavilla_000705914_2025 : BilancioSiope := {
  istat            := "087008"
  ente             := "COMUNE DI BIANCAVILLA"
  provincia        := "Catania"
  anno             := 2025
  totEntrate       := 4699000967
  totUscite        := 4699000967
  saldoCassa       := 0
  eCorrenti        := 1633936709
  uCorrenti        := 1627981339
  uRimbPrestiti    := 32310640
  interessiPassivi := 28515637
  eAnticip         := 1713671798
  uAnticip         := 1630841078
  ePartiteGiro     := 882818504
  uPartiteGiro     := 920073450
}

/-- COMUNE DI BIANCAVILLA (Catania, SICILIA): non restituite = 828307.20 EUR -/
theorem l1_art222_b_comune_di_biancavilla_000705914_2025 : ¬ anticipazioniRestituite b_comune_di_biancavilla_000705914_2025 ∧ b_comune_di_biancavilla_000705914_2025.eAnticip - b_comune_di_biancavilla_000705914_2025.uAnticip = 82830720 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_san_giorgio_del_sannio_000699674_2025 : BilancioSiope := {
  istat            := "062058"
  ente             := "COMUNE DI SAN GIORGIO DEL SANNIO"
  provincia        := "Benevento"
  anno             := 2025
  totEntrate       := 1916028460
  totUscite        := 1997360560
  saldoCassa       := -81332100
  eCorrenti        := 613740131
  uCorrenti        := 528734619
  uRimbPrestiti    := 19012282
  interessiPassivi := 11575566
  eAnticip         := 778698760
  uAnticip         := 698877355
  ePartiteGiro     := 177185660
  uPartiteGiro     := 196393079
}

/-- COMUNE DI SAN GIORGIO DEL SANNIO (Benevento, CAMPANIA): non restituite = 798214.05 EUR -/
theorem l1_art222_b_comune_di_san_giorgio_del_sannio_000699674_2025 : ¬ anticipazioniRestituite b_comune_di_san_giorgio_del_sannio_000699674_2025 ∧ b_comune_di_san_giorgio_del_sannio_000699674_2025.eAnticip - b_comune_di_san_giorgio_del_sannio_000699674_2025.uAnticip = 79821405 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_paliano_002319718_2025 : BilancioSiope := {
  istat            := "060046"
  ente             := "COMUNE DI PALIANO"
  provincia        := "Frosinone"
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

/-- COMUNE DI PALIANO (Frosinone, LAZIO): non restituite = 767032.22 EUR -/
theorem l1_art222_b_comune_di_paliano_002319718_2025 : ¬ anticipazioniRestituite b_comune_di_paliano_002319718_2025 ∧ b_comune_di_paliano_002319718_2025.eAnticip - b_comune_di_paliano_002319718_2025.uAnticip = 76703222 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_sommatino_000700316_2025 : BilancioSiope := {
  istat            := "085019"
  ente             := "COMUNE DI SOMMATINO"
  provincia        := "Caltanissetta"
  anno             := 2025
  totEntrate       := 1326679984
  totUscite        := 1326679984
  saldoCassa       := 0
  eCorrenti        := 381197973
  uCorrenti        := 396743349
  uRimbPrestiti    := 16175355
  interessiPassivi := 9500728
  eAnticip         := 545800044
  uAnticip         := 469398437
  ePartiteGiro     := 189207338
  uPartiteGiro     := 198112718
}

/-- COMUNE DI SOMMATINO (Caltanissetta, SICILIA): non restituite = 764016.07 EUR -/
theorem l1_art222_b_comune_di_sommatino_000700316_2025 : ¬ anticipazioniRestituite b_comune_di_sommatino_000700316_2025 ∧ b_comune_di_sommatino_000700316_2025.eAnticip - b_comune_di_sommatino_000700316_2025.uAnticip = 76401607 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_entracque_011121081_2025 : BilancioSiope := {
  istat            := "004084"
  ente             := "COMUNE DI ENTRACQUE"
  provincia        := "Cuneo"
  anno             := 2025
  totEntrate       := 1151183171
  totUscite        := 1174111014
  saldoCassa       := -22927843
  eCorrenti        := 288732852
  uCorrenti        := 224082119
  uRimbPrestiti    := 15473115
  interessiPassivi := 12463104
  eAnticip         := 502485617
  uAnticip         := 426725280
  ePartiteGiro     := 64571360
  uPartiteGiro     := 68848157
}

/-- COMUNE DI ENTRACQUE (Cuneo, PIEMONTE): non restituite = 757603.37 EUR -/
theorem l1_art222_b_comune_di_entracque_011121081_2025 : ¬ anticipazioniRestituite b_comune_di_entracque_011121081_2025 ∧ b_comune_di_entracque_011121081_2025.eAnticip - b_comune_di_entracque_011121081_2025.uAnticip = 75760337 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_valmontone_000495693_2025 : BilancioSiope := {
  istat            := "058110"
  ente             := "COMUNE DI VALMONTONE"
  provincia        := "Roma"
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

/-- COMUNE DI VALMONTONE (Roma, LAZIO): non restituite = 748938.18 EUR -/
theorem l1_art222_b_comune_di_valmontone_000495693_2025 : ¬ anticipazioniRestituite b_comune_di_valmontone_000495693_2025 ∧ b_comune_di_valmontone_000495693_2025.eAnticip - b_comune_di_valmontone_000495693_2025.uAnticip = 74893818 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_torchiarolo_000700212_2025 : BilancioSiope := {
  istat            := "074018"
  ente             := "COMUNE DI TORCHIAROLO"
  provincia        := "Brindisi"
  anno             := 2025
  totEntrate       := 1537081584
  totUscite        := 1537081584
  saldoCassa       := 0
  eCorrenti        := 554367041
  uCorrenti        := 475524812
  uRimbPrestiti    := 36520338
  interessiPassivi := 6410147
  eAnticip         := 632293553
  uAnticip         := 557735443
  ePartiteGiro     := 97768044
  uPartiteGiro     := 166890941
}

/-- COMUNE DI TORCHIAROLO (Brindisi, PUGLIA): non restituite = 745581.10 EUR -/
theorem l1_art222_b_comune_di_torchiarolo_000700212_2025 : ¬ anticipazioniRestituite b_comune_di_torchiarolo_000700212_2025 ∧ b_comune_di_torchiarolo_000700212_2025.eAnticip - b_comune_di_torchiarolo_000700212_2025.uAnticip = 74558110 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_cancello_ed_arnone_011136609_2025 : BilancioSiope := {
  istat            := "061012"
  ente             := "COMUNE DI CANCELLO ED ARNONE"
  provincia        := "Caserta"
  anno             := 2025
  totEntrate       := 5583833063
  totUscite        := 5583833063
  saldoCassa       := 0
  eCorrenti        := 733105190
  uCorrenti        := 624113415
  uRimbPrestiti    := 27481091
  interessiPassivi := 46457577
  eAnticip         := 1445420844
  uAnticip         := 1375730731
  ePartiteGiro     := 2419601575
  uPartiteGiro     := 2434376807
}

/-- COMUNE DI CANCELLO ED ARNONE (Caserta, CAMPANIA): non restituite = 696901.13 EUR -/
theorem l1_art222_b_comune_di_cancello_ed_arnone_011136609_2025 : ¬ anticipazioniRestituite b_comune_di_cancello_ed_arnone_011136609_2025 ∧ b_comune_di_cancello_ed_arnone_011136609_2025.eAnticip - b_comune_di_cancello_ed_arnone_011136609_2025.uAnticip = 69690113 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_fiano_romano_000303518_2025 : BilancioSiope := {
  istat            := "058036"
  ente             := "COMUNE DI FIANO ROMANO"
  provincia        := "Roma"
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

/-- COMUNE DI FIANO ROMANO (Roma, LAZIO): non restituite = 665048.32 EUR -/
theorem l1_art222_b_comune_di_fiano_romano_000303518_2025 : ¬ anticipazioniRestituite b_comune_di_fiano_romano_000303518_2025 ∧ b_comune_di_fiano_romano_000303518_2025.eAnticip - b_comune_di_fiano_romano_000303518_2025.uAnticip = 66504832 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_ravanusa_012534548_2025 : BilancioSiope := {
  istat            := "084031"
  ente             := "COMUNE DI RAVANUSA"
  provincia        := "Agrigento"
  anno             := 2025
  totEntrate       := 2474701166
  totUscite        := 2474701166
  saldoCassa       := 0
  eCorrenti        := 1018602850
  uCorrenti        := 963157650
  uRimbPrestiti    := 18626469
  interessiPassivi := 33652457
  eAnticip         := 1007887154
  uAnticip         := 941426031
  ePartiteGiro     := 221623138
  uPartiteGiro     := 257351544
}

/-- COMUNE DI RAVANUSA (Agrigento, SICILIA): non restituite = 664611.23 EUR -/
theorem l1_art222_b_comune_di_ravanusa_012534548_2025 : ¬ anticipazioniRestituite b_comune_di_ravanusa_012534548_2025 ∧ b_comune_di_ravanusa_012534548_2025.eAnticip - b_comune_di_ravanusa_012534548_2025.uAnticip = 66461123 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_castel_gandolfo_000206072_2025 : BilancioSiope := {
  istat            := "058022"
  ente             := "COMUNE DI CASTEL GANDOLFO"
  provincia        := "Roma"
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

/-- COMUNE DI CASTEL GANDOLFO (Roma, LAZIO): non restituite = 626708.14 EUR -/
theorem l1_art222_b_comune_di_castel_gandolfo_000206072_2025 : ¬ anticipazioniRestituite b_comune_di_castel_gandolfo_000206072_2025 ∧ b_comune_di_castel_gandolfo_000206072_2025.eAnticip - b_comune_di_castel_gandolfo_000206072_2025.uAnticip = 62670814 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_scandale_011119050_2025 : BilancioSiope := {
  istat            := "101024"
  ente             := "COMUNE DI SCANDALE"
  provincia        := "Crotone"
  anno             := 2025
  totEntrate       := 679062234
  totUscite        := 755409122
  saldoCassa       := -76346888
  eCorrenti        := 191044400
  uCorrenti        := 195623377
  uRimbPrestiti    := 20726683
  interessiPassivi := 13044606
  eAnticip         := 110509099
  uAnticip         := 51287836
  ePartiteGiro     := 237625072
  uPartiteGiro     := 237709966
}

/-- COMUNE DI SCANDALE (Crotone, CALABRIA): non restituite = 592212.63 EUR -/
theorem l1_art222_b_comune_di_scandale_011119050_2025 : ¬ anticipazioniRestituite b_comune_di_scandale_011119050_2025 ∧ b_comune_di_scandale_011119050_2025.eAnticip - b_comune_di_scandale_011119050_2025.uAnticip = 59221263 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_san_lorenzo_000055364_2025 : BilancioSiope := {
  istat            := "080073"
  ente             := "COMUNE DI SAN LORENZO"
  provincia        := "Reggio di Calabria"
  anno             := 2025
  totEntrate       := 774841234
  totUscite        := 623847690
  saldoCassa       := 150993544
  eCorrenti        := 249885387
  uCorrenti        := 156696873
  uRimbPrestiti    := 9150849
  interessiPassivi := 3480367
  eAnticip         := 80416493
  uAnticip         := 21649705
  ePartiteGiro     := 407191736
  uPartiteGiro     := 396841094
}

/-- COMUNE DI SAN LORENZO (Reggio di Calabria, CALABRIA): non restituite = 587667.88 EUR -/
theorem l1_art222_b_comune_di_san_lorenzo_000055364_2025 : ¬ anticipazioniRestituite b_comune_di_san_lorenzo_000055364_2025 ∧ b_comune_di_san_lorenzo_000055364_2025.eAnticip - b_comune_di_san_lorenzo_000055364_2025.uAnticip = 58766788 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_acate_000006979_2025 : BilancioSiope := {
  istat            := "088001"
  ente             := "COMUNE DI ACATE"
  provincia        := "Ragusa"
  anno             := 2025
  totEntrate       := 1659299946
  totUscite        := 1659299946
  saldoCassa       := 0
  eCorrenti        := 755018083
  uCorrenti        := 686400340
  uRimbPrestiti    := 34580782
  interessiPassivi := 36549381
  eAnticip         := 558480727
  uAnticip         := 503154318
  ePartiteGiro     := 272609827
  uPartiteGiro     := 289887799
}

/-- COMUNE DI ACATE (Ragusa, SICILIA): non restituite = 553264.09 EUR -/
theorem l1_art222_b_comune_di_acate_000006979_2025 : ¬ anticipazioniRestituite b_comune_di_acate_000006979_2025 ∧ b_comune_di_acate_000006979_2025.eAnticip - b_comune_di_acate_000006979_2025.uAnticip = 55326409 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_isca_sullo_ionio_011118572_2025 : BilancioSiope := {
  istat            := "079063"
  ente             := "COMUNE DI ISCA SULLO IONIO"
  provincia        := "Catanzaro"
  anno             := 2025
  totEntrate       := 752026500
  totUscite        := 725231859
  saldoCassa       := 26794641
  eCorrenti        := 155621297
  uCorrenti        := 168034440
  uRimbPrestiti    := 14568900
  interessiPassivi := 4580191
  eAnticip         := 214823740
  uAnticip         := 160365098
  ePartiteGiro     := 265691758
  uPartiteGiro     := 261460925
}

/-- COMUNE DI ISCA SULLO IONIO (Catanzaro, CALABRIA): non restituite = 544586.42 EUR -/
theorem l1_art222_b_comune_di_isca_sullo_ionio_011118572_2025 : ¬ anticipazioniRestituite b_comune_di_isca_sullo_ionio_011118572_2025 ∧ b_comune_di_isca_sullo_ionio_011118572_2025.eAnticip - b_comune_di_isca_sullo_ionio_011118572_2025.uAnticip = 54458642 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_pellezzano_011138642_2025 : BilancioSiope := {
  istat            := "065090"
  ente             := "COMUNE DI PELLEZZANO"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 3168249821
  totUscite        := 3168249821
  saldoCassa       := 0
  eCorrenti        := 747813608
  uCorrenti        := 689910951
  uRimbPrestiti    := 92599701
  interessiPassivi := 57602984
  eAnticip         := 782803345
  uAnticip         := 728810143
  ePartiteGiro     := 1307559004
  uPartiteGiro     := 1337018590
}

/-- COMUNE DI PELLEZZANO (Salerno, CAMPANIA): non restituite = 539932.02 EUR -/
theorem l1_art222_b_comune_di_pellezzano_011138642_2025 : ¬ anticipazioniRestituite b_comune_di_pellezzano_011138642_2025 ∧ b_comune_di_pellezzano_011138642_2025.eAnticip - b_comune_di_pellezzano_011138642_2025.uAnticip = 53993202 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_ciro_011119087_2025 : BilancioSiope := {
  istat            := "101007"
  ente             := "COMUNE DI CIRO'"
  provincia        := "Crotone"
  anno             := 2025
  totEntrate       := 1155410725
  totUscite        := 1168969674
  saldoCassa       := -13558949
  eCorrenti        := 242725444
  uCorrenti        := 274202488
  uRimbPrestiti    := 22771041
  interessiPassivi := 20966372
  eAnticip         := 362759490
  uAnticip         := 310471657
  ePartiteGiro     := 394603192
  uPartiteGiro     := 396361764
}

/-- COMUNE DI CIRO' (Crotone, CALABRIA): non restituite = 522878.33 EUR -/
theorem l1_art222_b_comune_di_ciro_011119087_2025 : ¬ anticipazioniRestituite b_comune_di_ciro_011119087_2025 ∧ b_comune_di_ciro_011119087_2025.eAnticip - b_comune_di_ciro_011119087_2025.uAnticip = 52287833 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_pianopoli_000058378_2025 : BilancioSiope := {
  istat            := "079096"
  ente             := "COMUNE DI PIANOPOLI"
  provincia        := "Catanzaro"
  anno             := 2025
  totEntrate       := 467446525
  totUscite        := 467446525
  saldoCassa       := 0
  eCorrenti        := 203327918
  uCorrenti        := 195417213
  uRimbPrestiti    := 4476058
  interessiPassivi := 9013320
  eAnticip         := 207486370
  uAnticip         := 155537830
  ePartiteGiro     := 33092741
  uPartiteGiro     := 33689281
}

/-- COMUNE DI PIANOPOLI (Catanzaro, CALABRIA): non restituite = 519485.40 EUR -/
theorem l1_art222_b_comune_di_pianopoli_000058378_2025 : ¬ anticipazioniRestituite b_comune_di_pianopoli_000058378_2025 ∧ b_comune_di_pianopoli_000058378_2025.eAnticip - b_comune_di_pianopoli_000058378_2025.uAnticip = 51948540 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_petrosino_000722668_2025 : BilancioSiope := {
  istat            := "081024"
  ente             := "COMUNE DI PETROSINO"
  provincia        := "Trapani"
  anno             := 2025
  totEntrate       := 1641628174
  totUscite        := 1592477718
  saldoCassa       := 49150456
  eCorrenti        := 546489363
  uCorrenti        := 551447695
  uRimbPrestiti    := 36064366
  interessiPassivi := 6835233
  eAnticip         := 714283078
  uAnticip         := 663966577
  ePartiteGiro     := 167027723
  uPartiteGiro     := 133427542
}

/-- COMUNE DI PETROSINO (Trapani, SICILIA): non restituite = 503165.01 EUR -/
theorem l1_art222_b_comune_di_petrosino_000722668_2025 : ¬ anticipazioniRestituite b_comune_di_petrosino_000722668_2025 ∧ b_comune_di_petrosino_000722668_2025.eAnticip - b_comune_di_petrosino_000722668_2025.uAnticip = 50316501 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_motta_sant_anastasia_000108457_2025 : BilancioSiope := {
  istat            := "087030"
  ente             := "COMUNE DI MOTTA SANT'ANASTASIA"
  provincia        := "Catania"
  anno             := 2025
  totEntrate       := 1983372210
  totUscite        := 1983372210
  saldoCassa       := 0
  eCorrenti        := 902101477
  uCorrenti        := 842945470
  uRimbPrestiti    := 16073007
  interessiPassivi := 15650918
  eAnticip         := 746827767
  uAnticip         := 698393433
  ePartiteGiro     := 232678382
  uPartiteGiro     := 224076397
}

/-- COMUNE DI MOTTA SANT'ANASTASIA (Catania, SICILIA): non restituite = 484343.34 EUR -/
theorem l1_art222_b_comune_di_motta_sant_anastasia_000108457_2025 : ¬ anticipazioniRestituite b_comune_di_motta_sant_anastasia_000108457_2025 ∧ b_comune_di_motta_sant_anastasia_000108457_2025.eAnticip - b_comune_di_motta_sant_anastasia_000108457_2025.uAnticip = 48434334 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_scerni_011117815_2025 : BilancioSiope := {
  istat            := "069087"
  ente             := "COMUNE DI SCERNI"
  provincia        := "Chieti"
  anno             := 2025
  totEntrate       := 758862430
  totUscite        := 753092954
  saldoCassa       := 5769476
  eCorrenti        := 255538721
  uCorrenti        := 268126567
  uRimbPrestiti    := 25228993
  interessiPassivi := 7898057
  eAnticip         := 241587467
  uAnticip         := 194845435
  ePartiteGiro     := 109356990
  uPartiteGiro     := 109352936
}

/-- COMUNE DI SCERNI (Chieti, ABRUZZO): non restituite = 467420.32 EUR -/
theorem l1_art222_b_comune_di_scerni_011117815_2025 : ¬ anticipazioniRestituite b_comune_di_scerni_011117815_2025 ∧ b_comune_di_scerni_011117815_2025.eAnticip - b_comune_di_scerni_011117815_2025.uAnticip = 46742032 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

def b_comune_di_acquedolci_000053348_2025 : BilancioSiope := {
  istat            := "083107"
  ente             := "COMUNE DI ACQUEDOLCI"
  provincia        := "Messina"
  anno             := 2025
  totEntrate       := 1748036383
  totUscite        := 1750646785
  saldoCassa       := -2610402
  eCorrenti        := 497353871
  uCorrenti        := 507957243
  uRimbPrestiti    := 22390601
  interessiPassivi := 14578645
  eAnticip         := 571486730
  uAnticip         := 524954109
  ePartiteGiro     := 437366895
  uPartiteGiro     := 443988948
}

/-- COMUNE DI ACQUEDOLCI (Messina, SICILIA): non restituite = 465326.21 EUR -/
theorem l1_art222_b_comune_di_acquedolci_000053348_2025 : ¬ anticipazioniRestituite b_comune_di_acquedolci_000053348_2025 ∧ b_comune_di_acquedolci_000053348_2025.eAnticip - b_comune_di_acquedolci_000053348_2025.uAnticip = 46532621 := by
  exact ⟨violazione_anticipazioni (by decide), by decide⟩

-- 2. ART. 204 TUEL (PROXY CASSA): INTERESSI PASSIVI > 10% ENTRATE CORRENTI (23 su 23 nazionali, 2025)

def b_comune_di_rea_000725681_2025 : BilancioSiope := {
  istat            := "018119"
  ente             := "COMUNE DI REA"
  provincia        := "Pavia"
  anno             := 2025
  totEntrate       := 113747213
  totUscite        := 114318802
  saldoCassa       := -571589
  eCorrenti        := 44442612
  uCorrenti        := 44771468
  uRimbPrestiti    := 6387167
  interessiPassivi := 7161371
  eAnticip         := 9578915
  uAnticip         := 9578915
  ePartiteGiro     := 11605506
  uPartiteGiro     := 9515759
}

/-- COMUNE DI REA (Pavia, LOMBARDIA): interessi = 16.11% E_corr -/
theorem l4_art204_b_comune_di_rea_000725681_2025 : ¬ limiteInteressiArt204 b_comune_di_rea_000725681_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_castelmassa_000033484_2025 : BilancioSiope := {
  istat            := "029012"
  ente             := "COMUNE DI CASTELMASSA"
  provincia        := "Rovigo"
  anno             := 2025
  totEntrate       := 810507421
  totUscite        := 810507421
  saldoCassa       := 0
  eCorrenti        := 337860638
  uCorrenti        := 321924306
  uRimbPrestiti    := 13306331
  interessiPassivi := 54274286
  eAnticip         := 310363413
  uAnticip         := 341579768
  ePartiteGiro     := 58127202
  uPartiteGiro     := 56170681
}

/-- COMUNE DI CASTELMASSA (Rovigo, VENETO): interessi = 16.06% E_corr -/
theorem l4_art204_b_comune_di_castelmassa_000033484_2025 : ¬ limiteInteressiArt204 b_comune_di_castelmassa_000033484_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_pinarolo_po_000725643_2025 : BilancioSiope := {
  istat            := "018115"
  ente             := "COMUNE DI PINAROLO PO"
  provincia        := "Pavia"
  anno             := 2025
  totEntrate       := 274913191
  totUscite        := 264360901
  saldoCassa       := 10552290
  eCorrenti        := 142615157
  uCorrenti        := 143047846
  uRimbPrestiti    := 25248494
  interessiPassivi := 21994516
  eAnticip         := 37620400
  uAnticip         := 37620400
  ePartiteGiro     := 24291945
  uPartiteGiro     := 27613545
}

/-- COMUNE DI PINAROLO PO (Pavia, LOMBARDIA): interessi = 15.42% E_corr -/
theorem l4_art204_b_comune_di_pinarolo_po_000725643_2025 : ¬ limiteInteressiArt204 b_comune_di_pinarolo_po_000725643_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_bergantino_000723352_2025 : BilancioSiope := {
  istat            := "029006"
  ente             := "COMUNE DI BERGANTINO"
  provincia        := "Rovigo"
  anno             := 2025
  totEntrate       := 383874754
  totUscite        := 367080394
  saldoCassa       := 16794360
  eCorrenti        := 207624531
  uCorrenti        := 192178930
  uRimbPrestiti    := 20182762
  interessiPassivi := 30505403
  eAnticip         := 5483004
  uAnticip         := 5483004
  ePartiteGiro     := 38605530
  uPartiteGiro     := 38491745
}

/-- COMUNE DI BERGANTINO (Rovigo, VENETO): interessi = 14.69% E_corr -/
theorem l4_art204_b_comune_di_bergantino_000723352_2025 : ¬ limiteInteressiArt204 b_comune_di_bergantino_000723352_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_san_nicola_da_crissa_011118918_2025 : BilancioSiope := {
  istat            := "102035"
  ente             := "COMUNE DI SAN NICOLA DA CRISSA"
  provincia        := "Vibo Valentia"
  anno             := 2025
  totEntrate       := 669541587
  totUscite        := 669541587
  saldoCassa       := 0
  eCorrenti        := 94476708
  uCorrenti        := 119703343
  uRimbPrestiti    := 13103470
  interessiPassivi := 13257267
  eAnticip         := 232116205
  uAnticip         := 231657483
  ePartiteGiro     := 180541884
  uPartiteGiro     := 160609791
}

/-- COMUNE DI SAN NICOLA DA CRISSA (Vibo Valentia, CALABRIA): interessi = 14.03% E_corr -/
theorem l4_art204_b_comune_di_san_nicola_da_crissa_011118918_2025 : ¬ limiteInteressiArt204 b_comune_di_san_nicola_da_crissa_011118918_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_campora_011142880_2025 : BilancioSiope := {
  istat            := "065023"
  ente             := "COMUNE DI CAMPORA"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 516010795
  totUscite        := 538106400
  saldoCassa       := -22095605
  eCorrenti        := 34349699
  uCorrenti        := 51395527
  uRimbPrestiti    := 3812243
  interessiPassivi := 4367108
  eAnticip         := 132030140
  uAnticip         := 103105115
  ePartiteGiro     := 177276965
  uPartiteGiro     := 182850334
}

/-- COMUNE DI CAMPORA (Salerno, CAMPANIA): interessi = 12.71% E_corr -/
theorem l4_art204_b_comune_di_campora_011142880_2025 : ¬ limiteInteressiArt204 b_comune_di_campora_011142880_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_sant_agata_fossili_011119703_2025 : BilancioSiope := {
  istat            := "006156"
  ente             := "COMUNE DI SANT'AGATA FOSSILI"
  provincia        := "Alessandria"
  anno             := 2025
  totEntrate       := 153359182
  totUscite        := 157873227
  saldoCassa       := -4514045
  eCorrenti        := 53406372
  uCorrenti        := 49655316
  uRimbPrestiti    := 4980000
  interessiPassivi := 6504997
  eAnticip         := 37849777
  uAnticip         := 37849777
  ePartiteGiro     := 17323810
  uPartiteGiro     := 18613317
}

/-- COMUNE DI SANT'AGATA FOSSILI (Alessandria, PIEMONTE): interessi = 12.18% E_corr -/
theorem l4_art204_b_comune_di_sant_agata_fossili_011119703_2025 : ¬ limiteInteressiArt204 b_comune_di_sant_agata_fossili_011119703_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_paolisi_012503937_2025 : BilancioSiope := {
  istat            := "062048"
  ente             := "COMUNE DI PAOLISI"
  provincia        := "Benevento"
  anno             := 2025
  totEntrate       := 411363274
  totUscite        := 382176748
  saldoCassa       := 29186526
  eCorrenti        := 156536162
  uCorrenti        := 140646189
  uRimbPrestiti    := 12826382
  interessiPassivi := 18980093
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 37925495
  uPartiteGiro     := 37391587
}

/-- COMUNE DI PAOLISI (Benevento, CAMPANIA): interessi = 12.13% E_corr -/
theorem l4_art204_b_comune_di_paolisi_012503937_2025 : ¬ limiteInteressiArt204 b_comune_di_paolisi_012503937_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_pontelatone_012533632_2025 : BilancioSiope := {
  istat            := "061061"
  ente             := "COMUNE DI PONTELATONE"
  provincia        := "Caserta"
  anno             := 2025
  totEntrate       := 228398352
  totUscite        := 248007043
  saldoCassa       := -19608691
  eCorrenti        := 132247148
  uCorrenti        := 117715391
  uRimbPrestiti    := 22188587
  interessiPassivi := 15831609
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 29419589
  uPartiteGiro     := 27998496
}

/-- COMUNE DI PONTELATONE (Caserta, CAMPANIA): interessi = 11.97% E_corr -/
theorem l4_art204_b_comune_di_pontelatone_012533632_2025 : ¬ limiteInteressiArt204 b_comune_di_pontelatone_012533632_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_cannalonga_011142791_2025 : BilancioSiope := {
  istat            := "065024"
  ente             := "COMUNE DI CANNALONGA"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 364159500
  totUscite        := 391895362
  saldoCassa       := -27735862
  eCorrenti        := 83011258
  uCorrenti        := 83106847
  uRimbPrestiti    := 8644740
  interessiPassivi := 9904609
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 249586679
  uPartiteGiro     := 242696888
}

/-- COMUNE DI CANNALONGA (Salerno, CAMPANIA): interessi = 11.93% E_corr -/
theorem l4_art204_b_comune_di_cannalonga_011142791_2025 : ¬ limiteInteressiArt204 b_comune_di_cannalonga_011142791_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_melicucca_011141213_2025 : BilancioSiope := {
  istat            := "080048"
  ente             := "COMUNE DI MELICUCCA'"
  provincia        := "Reggio di Calabria"
  anno             := 2025
  totEntrate       := 715810922
  totUscite        := 723332166
  saldoCassa       := -7521244
  eCorrenti        := 88921585
  uCorrenti        := 98635314
  uRimbPrestiti    := 9828240
  interessiPassivi := 10459064
  eAnticip         := 34166527
  uAnticip         := 26574565
  ePartiteGiro     := 442019241
  uPartiteGiro     := 444983564
}

/-- COMUNE DI MELICUCCA' (Reggio di Calabria, CALABRIA): interessi = 11.76% E_corr -/
theorem l4_art204_b_comune_di_melicucca_011141213_2025 : ¬ limiteInteressiArt204 b_comune_di_melicucca_011141213_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_orria_011142874_2025 : BilancioSiope := {
  istat            := "065085"
  ente             := "COMUNE DI ORRIA"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 219261217
  totUscite        := 275229287
  saldoCassa       := -55968070
  eCorrenti        := 112286240
  uCorrenti        := 74976764
  uRimbPrestiti    := 19148556
  interessiPassivi := 13096750
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 30473926
  uPartiteGiro     := 31936342
}

/-- COMUNE DI ORRIA (Salerno, CAMPANIA): interessi = 11.66% E_corr -/
theorem l4_art204_b_comune_di_orria_011142874_2025 : ¬ limiteInteressiArt204 b_comune_di_orria_011142874_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_sant_arcangelo_trimonte_000717336_2025 : BilancioSiope := {
  istat            := "062078"
  ente             := "COMUNE DI SANT'ARCANGELO TRIMONTE"
  provincia        := "Benevento"
  anno             := 2025
  totEntrate       := 262268965
  totUscite        := 334941726
  saldoCassa       := -72672761
  eCorrenti        := 57706468
  uCorrenti        := 64480115
  uRimbPrestiti    := 8687887
  interessiPassivi := 6474328
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 102279178
  uPartiteGiro     := 103902480
}

/-- COMUNE DI SANT'ARCANGELO TRIMONTE (Benevento, CAMPANIA): interessi = 11.22% E_corr -/
theorem l4_art204_b_comune_di_sant_arcangelo_trimonte_000717336_2025 : ¬ limiteInteressiArt204 b_comune_di_sant_arcangelo_trimonte_000717336_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_torraca_011142930_2025 : BilancioSiope := {
  istat            := "065148"
  ente             := "COMUNE DI TORRACA"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 601705439
  totUscite        := 569697519
  saldoCassa       := 32007920
  eCorrenti        := 111829309
  uCorrenti        := 99866153
  uRimbPrestiti    := 14803951
  interessiPassivi := 12183048
  eAnticip         := 90681241
  uAnticip         := 97594135
  ePartiteGiro     := 265540951
  uPartiteGiro     := 247589164
}

/-- COMUNE DI TORRACA (Salerno, CAMPANIA): interessi = 10.89% E_corr -/
theorem l4_art204_b_comune_di_torraca_011142930_2025 : ¬ limiteInteressiArt204 b_comune_di_torraca_011142930_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_liveri_012516715_2025 : BilancioSiope := {
  istat            := "063040"
  ente             := "COMUNE DI LIVERI"
  provincia        := "Napoli"
  anno             := 2025
  totEntrate       := 231880726
  totUscite        := 241863154
  saldoCassa       := -9982428
  eCorrenti        := 46589209
  uCorrenti        := 116590571
  uRimbPrestiti    := 18022052
  interessiPassivi := 5046295
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 24279202
  uPartiteGiro     := 29719048
}

/-- COMUNE DI LIVERI (Napoli, CAMPANIA): interessi = 10.83% E_corr -/
theorem l4_art204_b_comune_di_liveri_012516715_2025 : ¬ limiteInteressiArt204 b_comune_di_liveri_012516715_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_fiumedinisi_000069139_2025 : BilancioSiope := {
  istat            := "083021"
  ente             := "COMUNE DI FIUMEDINISI"
  provincia        := "Messina"
  anno             := 2025
  totEntrate       := 621059731
  totUscite        := 659191138
  saldoCassa       := -38131407
  eCorrenti        := 202306186
  uCorrenti        := 203611268
  uRimbPrestiti    := 103984269
  interessiPassivi := 21315462
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 59468101
  uPartiteGiro     := 60700271
}

/-- COMUNE DI FIUMEDINISI (Messina, SICILIA): interessi = 10.54% E_corr -/
theorem l4_art204_b_comune_di_fiumedinisi_000069139_2025 : ¬ limiteInteressiArt204 b_comune_di_fiumedinisi_000069139_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_laino_000101107_2025 : BilancioSiope := {
  istat            := "013120"
  ente             := "COMUNE DI LAINO"
  provincia        := "Como"
  anno             := 2025
  totEntrate       := 107745395
  totUscite        := 97276730
  saldoCassa       := 10468665
  eCorrenti        := 73377871
  uCorrenti        := 53168369
  uRimbPrestiti    := 7996031
  interessiPassivi := 7716891
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 8673445
  uPartiteGiro     := 8480297
}

/-- COMUNE DI LAINO (Como, LOMBARDIA): interessi = 10.52% E_corr -/
theorem l4_art204_b_comune_di_laino_000101107_2025 : ¬ limiteInteressiArt204 b_comune_di_laino_000101107_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_san_giovanni_incarico_016441593_2025 : BilancioSiope := {
  istat            := "060064"
  ente             := "COMUNE DI SAN GIOVANNI INCARICO"
  provincia        := "Frosinone"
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

/-- COMUNE DI SAN GIOVANNI INCARICO (Frosinone, LAZIO): interessi = 10.49% E_corr -/
theorem l4_art204_b_comune_di_san_giovanni_incarico_016441593_2025 : ¬ limiteInteressiArt204 b_comune_di_san_giovanni_incarico_016441593_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_trentinara_011140157_2025 : BilancioSiope := {
  istat            := "065152"
  ente             := "COMUNE DI TRENTINARA"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 421035643
  totUscite        := 497776930
  saldoCassa       := -76741287
  eCorrenti        := 143990237
  uCorrenti        := 118453143
  uRimbPrestiti    := 5642862
  interessiPassivi := 15015804
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 51576110
  uPartiteGiro     := 55249400
}

/-- COMUNE DI TRENTINARA (Salerno, CAMPANIA): interessi = 10.43% E_corr -/
theorem l4_art204_b_comune_di_trentinara_011140157_2025 : ¬ limiteInteressiArt204 b_comune_di_trentinara_011140157_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_falciano_del_massico_011142315_2025 : BilancioSiope := {
  istat            := "061101"
  ente             := "COMUNE DI FALCIANO DEL MASSICO"
  provincia        := "Caserta"
  anno             := 2025
  totEntrate       := 1325245550
  totUscite        := 1325245550
  saldoCassa       := 0
  eCorrenti        := 287187210
  uCorrenti        := 243023408
  uRimbPrestiti    := 35504282
  interessiPassivi := 29861476
  eAnticip         := 432569369
  uAnticip         := 448944701
  ePartiteGiro     := 337240176
  uPartiteGiro     := 316595656
}

/-- COMUNE DI FALCIANO DEL MASSICO (Caserta, CAMPANIA): interessi = 10.4% E_corr -/
theorem l4_art204_b_comune_di_falciano_del_massico_011142315_2025 : ¬ limiteInteressiArt204 b_comune_di_falciano_del_massico_011142315_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_cupello_011142052_2025 : BilancioSiope := {
  istat            := "069028"
  ente             := "COMUNE DI CUPELLO"
  provincia        := "Chieti"
  anno             := 2025
  totEntrate       := 3100427116
  totUscite        := 3084758004
  saldoCassa       := 15669112
  eCorrenti        := 476580604
  uCorrenti        := 418244642
  uRimbPrestiti    := 48241567
  interessiPassivi := 48535295
  eAnticip         := 160382720
  uAnticip         := 160382720
  ePartiteGiro     := 1201775053
  uPartiteGiro     := 1205079559
}

/-- COMUNE DI CUPELLO (Chieti, ABRUZZO): interessi = 10.18% E_corr -/
theorem l4_art204_b_comune_di_cupello_011142052_2025 : ¬ limiteInteressiArt204 b_comune_di_cupello_011142052_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_rocca_d_evandro_000704977_2025 : BilancioSiope := {
  istat            := "061069"
  ente             := "COMUNE DI ROCCA D'EVANDRO"
  provincia        := "Caserta"
  anno             := 2025
  totEntrate       := 548036079
  totUscite        := 481119810
  saldoCassa       := 66916269
  eCorrenti        := 246107957
  uCorrenti        := 214175216
  uRimbPrestiti    := 24391578
  interessiPassivi := 25055944
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 53649195
  uPartiteGiro     := 53620208
}

/-- COMUNE DI ROCCA D'EVANDRO (Caserta, CAMPANIA): interessi = 10.18% E_corr -/
theorem l4_art204_b_comune_di_rocca_d_evandro_000704977_2025 : ¬ limiteInteressiArt204 b_comune_di_rocca_d_evandro_000704977_2025 := by
  exact violazione_art204 (by decide)

def b_comune_di_nocera_inferiore_000040791_2025 : BilancioSiope := {
  istat            := "065078"
  ente             := "COMUNE DI NOCERA INFERIORE"
  provincia        := "Salerno"
  anno             := 2025
  totEntrate       := 6517963557
  totUscite        := 6688868879
  saldoCassa       := -170905322
  eCorrenti        := 3913396628
  uCorrenti        := 3639387155
  uRimbPrestiti    := 486510954
  interessiPassivi := 394326371
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1335241057
  uPartiteGiro     := 1428186162
}

/-- COMUNE DI NOCERA INFERIORE (Salerno, CAMPANIA): interessi = 10.08% E_corr -/
theorem l4_art204_b_comune_di_nocera_inferiore_000040791_2025 : ¬ limiteInteressiArt204 b_comune_di_nocera_inferiore_000040791_2025 := by
  exact violazione_art204 (by decide)

-- 3. D.LGS. 118/2011: TOP 20 PARTITE DI GIRO SQUILIBRATE > 5% (2025)

def b_roma_capitale_800000047_2025 : BilancioSiope := {
  istat            := "058091"
  ente             := "ROMA CAPITALE"
  provincia        := "Roma"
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

/-- ROMA CAPITALE (Roma): scarto E9/U7 = -47599524.01 EUR (5.41%) -/
theorem l2_pg_b_roma_capitale_800000047_2025 : ¬ partiteGiroEntro5Pct b_roma_capitale_800000047_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_milano_800000013_2025 : BilancioSiope := {
  istat            := "015146"
  ente             := "COMUNE DI MILANO"
  provincia        := "Milano"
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

/-- COMUNE DI MILANO (Milano): scarto E9/U7 = 22293827.27 EUR (5.31%) -/
theorem l2_pg_b_comune_di_milano_800000013_2025 : ¬ partiteGiroEntro5Pct b_comune_di_milano_800000013_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_venezia_000066862_2025 : BilancioSiope := {
  istat            := "027042"
  ente             := "COMUNE DI VENEZIA"
  provincia        := "Venezia"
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

/-- COMUNE DI VENEZIA (Venezia): scarto E9/U7 = 14215328.19 EUR (8.73%) -/
theorem l2_pg_b_comune_di_venezia_000066862_2025 : ¬ partiteGiroEntro5Pct b_comune_di_venezia_000066862_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_licata_000716651_2025 : BilancioSiope := {
  istat            := "084021"
  ente             := "COMUNE DI LICATA"
  provincia        := "Agrigento"
  anno             := 2025
  totEntrate       := 4611299275
  totUscite        := 5354868936
  saldoCassa       := -743569661
  eCorrenti        := 2994504128
  uCorrenti        := 2981769319
  uRimbPrestiti    := 84815551
  interessiPassivi := 37514061
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 589593307
  uPartiteGiro     := 1451504351
}

/-- COMUNE DI LICATA (Agrigento): scarto E9/U7 = -8619110.44 EUR (59.38%) -/
theorem l2_pg_b_comune_di_licata_000716651_2025 : ¬ partiteGiroEntro5Pct b_comune_di_licata_000716651_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_monfalcone_000015885_2025 : BilancioSiope := {
  istat            := "031012"
  ente             := "COMUNE DI MONFALCONE"
  provincia        := "Gorizia"
  anno             := 2025
  totEntrate       := 9738607299
  totUscite        := 9044927771
  saldoCassa       := 693679528
  eCorrenti        := 6151574067
  uCorrenti        := 6060961324
  uRimbPrestiti    := 104413645
  interessiPassivi := 39878216
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1932990021
  uPartiteGiro     := 1088155863
}

/-- COMUNE DI MONFALCONE (Gorizia): scarto E9/U7 = 8448341.58 EUR (43.71%) -/
theorem l2_pg_b_comune_di_monfalcone_000015885_2025 : ¬ partiteGiroEntro5Pct b_comune_di_monfalcone_000015885_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_gela_000720444_2025 : BilancioSiope := {
  istat            := "085007"
  ente             := "COMUNE DI GELA"
  provincia        := "Caltanissetta"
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

/-- COMUNE DI GELA (Caltanissetta): scarto E9/U7 = 6551791.80 EUR (35.1%) -/
theorem l2_pg_b_comune_di_gela_000720444_2025 : ¬ partiteGiroEntro5Pct b_comune_di_gela_000720444_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_palagonia_000720991_2025 : BilancioSiope := {
  istat            := "087032"
  ente             := "COMUNE DI PALAGONIA"
  provincia        := "Catania"
  anno             := 2025
  totEntrate       := 3046974758
  totUscite        := 3661423137
  saldoCassa       := -614448379
  eCorrenti        := 1259130849
  uCorrenti        := 1006957773
  uRimbPrestiti    := 125589972
  interessiPassivi := 32816981
  eAnticip         := 1153250669
  uAnticip         := 1272926489
  ePartiteGiro     := 280300139
  uPartiteGiro     := 893161676
}

/-- COMUNE DI PALAGONIA (Catania): scarto E9/U7 = -6128615.37 EUR (68.62%) -/
theorem l2_pg_b_comune_di_palagonia_000720991_2025 : ¬ partiteGiroEntro5Pct b_comune_di_palagonia_000720991_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_melito_di_napoli_011139207_2025 : BilancioSiope := {
  istat            := "063045"
  ente             := "COMUNE DI MELITO DI NAPOLI"
  provincia        := "Napoli"
  anno             := 2025
  totEntrate       := 4307658629
  totUscite        := 5211278478
  saldoCassa       := -903619849
  eCorrenti        := 2942271024
  uCorrenti        := 3210952694
  uRimbPrestiti    := 183396483
  interessiPassivi := 32232271
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 358648924
  uPartiteGiro     := 866819171
}

/-- COMUNE DI MELITO DI NAPOLI (Napoli): scarto E9/U7 = -5081702.47 EUR (58.62%) -/
theorem l2_pg_b_comune_di_melito_di_napoli_011139207_2025 : ¬ partiteGiroEntro5Pct b_comune_di_melito_di_napoli_011139207_2025 := by
  unfold partiteGiroEntro5Pct; decide

/-- COMUNE DI FAVARA (Agrigento): scarto E9/U7 = -4498807.66 EUR (17.2%) -/
theorem l2_pg_b_comune_di_favara_000702014_2025 : ¬ partiteGiroEntro5Pct b_comune_di_favara_000702014_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_barcellona_pozzo_di_gotto_000007771_2025 : BilancioSiope := {
  istat            := "083005"
  ente             := "COMUNE DI BARCELLONA POZZO DI GOTTO"
  provincia        := "Messina"
  anno             := 2025
  totEntrate       := 4940621107
  totUscite        := 5339141875
  saldoCassa       := -398520768
  eCorrenti        := 2936723104
  uCorrenti        := 2860716768
  uRimbPrestiti    := 88030197
  interessiPassivi := 28617307
  eAnticip         := 765758272
  uAnticip         := 765758272
  ePartiteGiro     := 774169520
  uPartiteGiro     := 1211028364
}

/-- COMUNE DI BARCELLONA POZZO DI GOTTO (Messina): scarto E9/U7 = -4368588.44 EUR (36.07%) -/
theorem l2_pg_b_comune_di_barcellona_pozzo_di_gotto_000007771_2025 : ¬ partiteGiroEntro5Pct b_comune_di_barcellona_pozzo_di_gotto_000007771_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_santa_marinella_000523534_2025 : BilancioSiope := {
  istat            := "058097"
  ente             := "COMUNE DI SANTA MARINELLA"
  provincia        := "Roma"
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

/-- COMUNE DI SANTA MARINELLA (Roma): scarto E9/U7 = 3971496.32 EUR (52.23%) -/
theorem l2_pg_b_comune_di_santa_marinella_000523534_2025 : ¬ partiteGiroEntro5Pct b_comune_di_santa_marinella_000523534_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_frascati_000725647_2025 : BilancioSiope := {
  istat            := "058039"
  ente             := "COMUNE DI FRASCATI"
  provincia        := "Roma"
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

/-- COMUNE DI FRASCATI (Roma): scarto E9/U7 = -3793966.48 EUR (36.22%) -/
theorem l2_pg_b_comune_di_frascati_000725647_2025 : ¬ partiteGiroEntro5Pct b_comune_di_frascati_000725647_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_taranto_000705696_2025 : BilancioSiope := {
  istat            := "073027"
  ente             := "COMUNE DI TARANTO"
  provincia        := "Taranto"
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

/-- COMUNE DI TARANTO (Taranto): scarto E9/U7 = 3338735.01 EUR (8.57%) -/
theorem l2_pg_b_comune_di_taranto_000705696_2025 : ¬ partiteGiroEntro5Pct b_comune_di_taranto_000705696_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_caivano_011126663_2025 : BilancioSiope := {
  istat            := "063011"
  ente             := "COMUNE DI CAIVANO"
  provincia        := "Napoli"
  anno             := 2025
  totEntrate       := 5044781325
  totUscite        := 4543890131
  saldoCassa       := 500891194
  eCorrenti        := 3599304621
  uCorrenti        := 3067566965
  uRimbPrestiti    := 82450220
  interessiPassivi := 26542577
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 1223302560
  uPartiteGiro     := 896156757
}

/-- COMUNE DI CAIVANO (Napoli): scarto E9/U7 = 3271458.03 EUR (26.74%) -/
theorem l2_pg_b_comune_di_caivano_011126663_2025 : ¬ partiteGiroEntro5Pct b_comune_di_caivano_011126663_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_scordia_000104078_2025 : BilancioSiope := {
  istat            := "087049"
  ente             := "COMUNE DI SCORDIA"
  provincia        := "Catania"
  anno             := 2025
  totEntrate       := 1996448815
  totUscite        := 1712295879
  saldoCassa       := 284152936
  eCorrenti        := 1065770077
  uCorrenti        := 1114136341
  uRimbPrestiti    := 97520621
  interessiPassivi := 17629050
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 490022659
  uPartiteGiro     := 205784999
}

/-- COMUNE DI SCORDIA (Catania): scarto E9/U7 = 2842376.60 EUR (58.01%) -/
theorem l2_pg_b_comune_di_scordia_000104078_2025 : ¬ partiteGiroEntro5Pct b_comune_di_scordia_000104078_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_canicatti_000029922_2025 : BilancioSiope := {
  istat            := "084011"
  ente             := "COMUNE DI CANICATTI'"
  provincia        := "Agrigento"
  anno             := 2025
  totEntrate       := 3432007349
  totUscite        := 3256028487
  saldoCassa       := 175978862
  eCorrenti        := 2402438415
  uCorrenti        := 2304258900
  uRimbPrestiti    := 17348850
  interessiPassivi := 18853149
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 818252605
  uPartiteGiro     := 559103392
}

/-- COMUNE DI CANICATTI' (Agrigento): scarto E9/U7 = 2591492.13 EUR (31.67%) -/
theorem l2_pg_b_comune_di_canicatti_000029922_2025 : ¬ partiteGiroEntro5Pct b_comune_di_canicatti_000029922_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_lusciano_011139949_2025 : BilancioSiope := {
  istat            := "061046"
  ente             := "COMUNE DI LUSCIANO"
  provincia        := "Caserta"
  anno             := 2025
  totEntrate       := 1826320763
  totUscite        := 2266429761
  saldoCassa       := -440108998
  eCorrenti        := 1125946181
  uCorrenti        := 1414357418
  uRimbPrestiti    := 38713111
  interessiPassivi := 34811429
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 221649268
  uPartiteGiro     := 452085664
}

/-- COMUNE DI LUSCIANO (Caserta): scarto E9/U7 = -2304363.96 EUR (50.97%) -/
theorem l2_pg_b_comune_di_lusciano_011139949_2025 : ¬ partiteGiroEntro5Pct b_comune_di_lusciano_011139949_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_partinico_000113014_2025 : BilancioSiope := {
  istat            := "082054"
  ente             := "COMUNE DI PARTINICO"
  provincia        := "Palermo"
  anno             := 2025
  totEntrate       := 4438464126
  totUscite        := 4687226149
  saldoCassa       := -248762023
  eCorrenti        := 2971522654
  uCorrenti        := 2688097141
  uRimbPrestiti    := 57125701
  interessiPassivi := 15615778
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 623941246
  uPartiteGiro     := 835906306
}

/-- COMUNE DI PARTINICO (Palermo): scarto E9/U7 = -2119650.60 EUR (25.36%) -/
theorem l2_pg_b_comune_di_partinico_000113014_2025 : ¬ partiteGiroEntro5Pct b_comune_di_partinico_000113014_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_cuneo_011120799_2025 : BilancioSiope := {
  istat            := "004078"
  ente             := "COMUNE DI CUNEO"
  provincia        := "Cuneo"
  anno             := 2025
  totEntrate       := 13082046228
  totUscite        := 12496072439
  saldoCassa       := 585973789
  eCorrenti        := 6648905677
  uCorrenti        := 6093998779
  uRimbPrestiti    := 126278775
  interessiPassivi := 71623681
  eAnticip         := 0
  uAnticip         := 0
  ePartiteGiro     := 2765559545
  uPartiteGiro     := 2974595954
}

/-- COMUNE DI CUNEO (Cuneo): scarto E9/U7 = -2090364.09 EUR (7.03%) -/
theorem l2_pg_b_comune_di_cuneo_011120799_2025 : ¬ partiteGiroEntro5Pct b_comune_di_cuneo_011120799_2025 := by
  unfold partiteGiroEntro5Pct; decide

def b_comune_di_caserta_000700292_2025 : BilancioSiope := {
  istat            := "061022"
  ente             := "COMUNE DI CASERTA"
  provincia        := "Caserta"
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

/-- COMUNE DI CASERTA (Caserta): scarto E9/U7 = -2049505.54 EUR (18.16%) -/
theorem l2_pg_b_comune_di_caserta_000700292_2025 : ¬ partiteGiroEntro5Pct b_comune_di_caserta_000700292_2025 := by
  unfold partiteGiroEntro5Pct; decide

-- 4. D.LGS. 118/2011 OPACITA' ESTREMA: RIFIUTI=0, UTENZE=0, MANUTENZIONI=0 (6 su 6 nazionali, 2025)

/-- COMUNE DI SANTA DOMENICA TALAO (Cosenza, CALABRIA): U103 n.a.c. = 44.05% U1, Rifiuti=Utenze=Manut.=0 -/
theorem o1_buco_totale_comune_di_santa_domenica_talao_011119547_2025 : ¬ classificazioneSiopeTrasparente 67753769 29846770 0 0 0 := by
  exact violazione_buco_voci_essenziali

/-- COMUNE DI JENNE (Roma, LAZIO): U103 n.a.c. = 42.92% U1, Rifiuti=Utenze=Manut.=0 -/
theorem o1_buco_totale_comune_di_jenne_000268043_2025 : ¬ classificazioneSiopeTrasparente 103209565 44299657 0 0 0 := by
  exact violazione_buco_voci_essenziali

/-- COMUNE DI CARPINO (Foggia, PUGLIA): U103 n.a.c. = 35.37% U1, Rifiuti=Utenze=Manut.=0 -/
theorem o1_buco_totale_comune_di_carpino_011142960_2025 : ¬ classificazioneSiopeTrasparente 282825000 100044827 0 0 0 := by
  exact violazione_buco_voci_essenziali

/-- COMUNE DI NOASCA (Torino, PIEMONTE): U103 n.a.c. = 30.15% U1, Rifiuti=Utenze=Manut.=0 -/
theorem o1_buco_totale_comune_di_noasca_011142755_2025 : ¬ classificazioneSiopeTrasparente 43402588 13086875 0 0 0 := by
  exact violazione_buco_voci_essenziali

/-- COMUNE DI SCALETTA ZANCLEA (Messina, SICILIA): U103 n.a.c. = 26.69% U1, Rifiuti=Utenze=Manut.=0 -/
theorem o1_buco_totale_comune_di_scaletta_zanclea_000076503_2025 : ¬ classificazioneSiopeTrasparente 329292764 87879476 0 0 0 := by
  exact violazione_buco_voci_essenziali

/-- COMUNE DI ABRIOLA (Potenza, BASILICATA): U103 n.a.c. = 24.02% U1, Rifiuti=Utenze=Manut.=0 -/
theorem o1_buco_totale_comune_di_abriola_000044762_2025 : ¬ classificazioneSiopeTrasparente 147492290 35421856 0 0 0 := by
  exact violazione_buco_voci_essenziali

-- 5. D.LGS. 118/2011 OPACITA' PURA: U103 n.a.c. >= 20% U1 CON VOCI CORE PRESENTI (TOP 25, 2025)

/-- COMUNE DI BELLOSGUARDO (Salerno, CAMPANIA): U103 n.a.c. = 77.74% U1 -/
theorem o2_opacita_pura_comune_di_bellosguardo_011141423_2025 : ¬ classificazioneSiopeTrasparente 242015826 188155102 7698603 4716665 755778 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI CANOSA SANNITA (Chieti, ABRUZZO): U103 n.a.c. = 63.19% U1 -/
theorem o2_opacita_pura_comune_di_canosa_sannita_011117849_2025 : ¬ classificazioneSiopeTrasparente 279720061 176757729 15607101 10446159 6626809 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI MONTIERI (Grosseto, TOSCANA): U103 n.a.c. = 62.97% U1 -/
theorem o2_opacita_pura_comune_di_montieri_011139965_2025 : ¬ classificazioneSiopeTrasparente 513541210 323355121 30306742 9816781 15173469 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI MONTERODUNI (Isernia, MOLISE): U103 n.a.c. = 61.86% U1 -/
theorem o2_opacita_pura_comune_di_monteroduni_011135733_2025 : ¬ classificazioneSiopeTrasparente 262180454 162174004 20887645 24410858 6804127 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI FRESAGRANDINARIA (Chieti, ABRUZZO): U103 n.a.c. = 61.39% U1 -/
theorem o2_opacita_pura_comune_di_fresagrandinaria_011118213_2025 : ¬ classificazioneSiopeTrasparente 141189701 86676221 16675252 5630867 973543 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI ROCCASCALEGNA (Chieti, ABRUZZO): U103 n.a.c. = 59.08% U1 -/
theorem o2_opacita_pura_comune_di_roccascalegna_000717519_2025 : ¬ classificazioneSiopeTrasparente 271009007 160108671 15915867 6828738 255900 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI NOTO (Siracusa, SICILIA): U103 n.a.c. = 58.26% U1 -/
theorem o2_opacita_pura_comune_di_noto_000034327_2025 : ¬ classificazioneSiopeTrasparente 4015369417 2339384683 747096773 74941157 3244500 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI ACQUAFORMOSA (Cosenza, CALABRIA): U103 n.a.c. = 58.09% U1 -/
theorem o2_opacita_pura_comune_di_acquaformosa_011142202_2025 : ¬ classificazioneSiopeTrasparente 206667585 120054395 8079077 6015999 4864679 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI VIZZINI (Catania, SICILIA): U103 n.a.c. = 57.09% U1 -/
theorem o2_opacita_pura_comune_di_vizzini_000721075_2025 : ¬ classificazioneSiopeTrasparente 1085569839 619773008 93411807 47823268 10598116 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI ZEME (Pavia, LOMBARDIA): U103 n.a.c. = 54.78% U1 -/
theorem o2_opacita_pura_comune_di_zeme_000724013_2025 : ¬ classificazioneSiopeTrasparente 176060760 96450307 13623123 17170344 5649013 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI SIZIANO (Pavia, LOMBARDIA): U103 n.a.c. = 52.65% U1 -/
theorem o2_opacita_pura_comune_di_siziano_000091766_2025 : ¬ classificazioneSiopeTrasparente 1240889560 653389493 77486975 47036528 25798607 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI SAN SEVERINO LUCANO (Potenza, BASILICATA): U103 n.a.c. = 51.16% U1 -/
theorem o2_opacita_pura_comune_di_san_severino_lucano_000720730_2025 : ¬ classificazioneSiopeTrasparente 241268166 123420889 23609135 9554984 680695 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI OFENA (L'Aquila, ABRUZZO): U103 n.a.c. = 51.13% U1 -/
theorem o2_opacita_pura_comune_di_ofena_011136335_2025 : ¬ classificazioneSiopeTrasparente 113185043 57870644 9048230 6329693 2463238 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI ROSARNO (Reggio di Calabria, CALABRIA): U103 n.a.c. = 50.82% U1 -/
theorem o2_opacita_pura_comune_di_rosarno_000720706_2025 : ¬ classificazioneSiopeTrasparente 1432149078 727771390 102381008 142379482 2639408 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI TORRE LE NOCELLE (Avellino, CAMPANIA): U103 n.a.c. = 50.79% U1 -/
theorem o2_opacita_pura_comune_di_torre_le_nocelle_011136556_2025 : ¬ classificazioneSiopeTrasparente 184728562 93826659 8352770 14873123 211230 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI MESORACA (Crotone, CALABRIA): U103 n.a.c. = 50.07% U1 -/
theorem o2_opacita_pura_comune_di_mesoraca_000059456_2025 : ¬ classificazioneSiopeTrasparente 612045730 306466509 13989490 21565993 953944 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI POGGIOFIORITO (Chieti, ABRUZZO): U103 n.a.c. = 49.94% U1 -/
theorem o2_opacita_pura_comune_di_poggiofiorito_011117065_2025 : ¬ classificazioneSiopeTrasparente 199759081 99755877 12920099 10224598 2051007 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI CHIARAVALLE CENTRALE (Catanzaro, CALABRIA): U103 n.a.c. = 49.14% U1 -/
theorem o2_opacita_pura_comune_di_chiaravalle_centrale_000063521_2025 : ¬ classificazioneSiopeTrasparente 393934925 193584799 16371840 6770248 24329549 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI GIOIOSA IONICA (Reggio di Calabria, CALABRIA): U103 n.a.c. = 47.73% U1 -/
theorem o2_opacita_pura_comune_di_gioiosa_ionica_000716999_2025 : ¬ classificazioneSiopeTrasparente 595924020 284410600 2828287 43514553 13759424 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI BIZZARONE (Como, LOMBARDIA): U103 n.a.c. = 45.92% U1 -/
theorem o2_opacita_pura_comune_di_bizzarone_000132266_2025 : ¬ classificazioneSiopeTrasparente 114590760 52619182 3895297 8614491 3594632 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI CIVITACAMPOMARANO (Campobasso, MOLISE): U103 n.a.c. = 45.54% U1 -/
theorem o2_opacita_pura_comune_di_civitacampomarano_000004991_2025 : ¬ classificazioneSiopeTrasparente 94531406 43052174 4836922 6799208 4384411 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI SANTA CROCE DEL SANNIO (Benevento, CAMPANIA): U103 n.a.c. = 45.11% U1 -/
theorem o2_opacita_pura_comune_di_santa_croce_del_sannio_000700579_2025 : ¬ classificazioneSiopeTrasparente 141589483 63865932 14400252 7740226 2184627 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI GINESTRA (Potenza, BASILICATA): U103 n.a.c. = 44.68% U1 -/
theorem o2_opacita_pura_comune_di_ginestra_011143357_2025 : ¬ classificazioneSiopeTrasparente 88368465 39483365 2149102 1135930 1129754 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI CASTEL GANDOLFO (Roma, LAZIO): U103 n.a.c. = 44.45% U1 -/
theorem o2_opacita_pura_comune_di_castel_gandolfo_000206072_2025 : ¬ classificazioneSiopeTrasparente 855805490 380366502 384300 11270614 26555009 := by
  exact violazione_trasparenza_nac (by decide)

/-- COMUNE DI CASTEL SAN PIETRO ROMANO (Roma, LAZIO): U103 n.a.c. = 44.05% U1 -/
theorem o2_opacita_pura_comune_di_castel_san_pietro_romano_000539923_2025 : ¬ classificazioneSiopeTrasparente 130482715 57483214 18060534 7641770 3132472 := by
  exact violazione_trasparenza_nac (by decide)

-- 6. ANOMALIE TEMPORALI SIOPE: TOP 1 FLUSSI MENSILI NEGATIVI / STORNI (2025)

/-- COMUNE DI CAIVANO (Napoli) 2025/05 [E 4.02.01.01.999]: flusso mensile = -464050.82 EUR -/
theorem t1_storno_neg_comune_di_caivano_011126663_2025_1 : ¬ serieCumulataMonotona 0 (-46405082) := by
  exact violazione_monotonicita (by decide)

-- 7. CONTROLLO POSITIVO: QUADRATURA SALDO DI CASSA (E - U = SALDO) SU TUTTI I 92 COMUNI CERTIFICATI

theorem q_saldo_ok_b_comune_di_acate_000006979_2025 : quadraturaSaldoCassa b_comune_di_acate_000006979_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_acquedolci_000053348_2025 : quadraturaSaldoCassa b_comune_di_acquedolci_000053348_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_acri_000075577_2025 : quadraturaSaldoCassa b_comune_di_acri_000075577_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_amatrice_000012855_2025 : quadraturaSaldoCassa b_comune_di_amatrice_000012855_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_avola_000008781_2025 : quadraturaSaldoCassa b_comune_di_avola_000008781_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_barcellona_pozzo_di_gotto_000007771_2025 : quadraturaSaldoCassa b_comune_di_barcellona_pozzo_di_gotto_000007771_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_bergantino_000723352_2025 : quadraturaSaldoCassa b_comune_di_bergantino_000723352_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_biancavilla_000705914_2025 : quadraturaSaldoCassa b_comune_di_biancavilla_000705914_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_caivano_011126663_2025 : quadraturaSaldoCassa b_comune_di_caivano_011126663_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_caltagirone_000719998_2025 : quadraturaSaldoCassa b_comune_di_caltagirone_000719998_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_campora_011142880_2025 : quadraturaSaldoCassa b_comune_di_campora_011142880_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cancello_ed_arnone_011136609_2025 : quadraturaSaldoCassa b_comune_di_cancello_ed_arnone_011136609_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_canicatti_000029922_2025 : quadraturaSaldoCassa b_comune_di_canicatti_000029922_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cannalonga_011142791_2025 : quadraturaSaldoCassa b_comune_di_cannalonga_011142791_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_capua_016559266_2025 : quadraturaSaldoCassa b_comune_di_capua_016559266_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cariati_000728449_2025 : quadraturaSaldoCassa b_comune_di_cariati_000728449_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_caserta_000700292_2025 : quadraturaSaldoCassa b_comune_di_caserta_000700292_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_castel_gandolfo_000206072_2025 : quadraturaSaldoCassa b_comune_di_castel_gandolfo_000206072_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_castelmassa_000033484_2025 : quadraturaSaldoCassa b_comune_di_castelmassa_000033484_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_ciro_011119087_2025 : quadraturaSaldoCassa b_comune_di_ciro_011119087_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cosenza_000068371_2025 : quadraturaSaldoCassa b_comune_di_cosenza_000068371_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cuneo_011120799_2025 : quadraturaSaldoCassa b_comune_di_cuneo_011120799_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_cupello_011142052_2025 : quadraturaSaldoCassa b_comune_di_cupello_011142052_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_entracque_011121081_2025 : quadraturaSaldoCassa b_comune_di_entracque_011121081_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_falciano_del_massico_011142315_2025 : quadraturaSaldoCassa b_comune_di_falciano_del_massico_011142315_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_favara_000702014_2025 : quadraturaSaldoCassa b_comune_di_favara_000702014_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_fiano_romano_000303518_2025 : quadraturaSaldoCassa b_comune_di_fiano_romano_000303518_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_filadelfia_000058581_2025 : quadraturaSaldoCassa b_comune_di_filadelfia_000058581_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_fiuggi_000017044_2025 : quadraturaSaldoCassa b_comune_di_fiuggi_000017044_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_fiumedinisi_000069139_2025 : quadraturaSaldoCassa b_comune_di_fiumedinisi_000069139_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_frascati_000725647_2025 : quadraturaSaldoCassa b_comune_di_frascati_000725647_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_gela_000720444_2025 : quadraturaSaldoCassa b_comune_di_gela_000720444_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_isca_sullo_ionio_011118572_2025 : quadraturaSaldoCassa b_comune_di_isca_sullo_ionio_011118572_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_laino_000101107_2025 : quadraturaSaldoCassa b_comune_di_laino_000101107_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_lesina_011119295_2025 : quadraturaSaldoCassa b_comune_di_lesina_011119295_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_licata_000716651_2025 : quadraturaSaldoCassa b_comune_di_licata_000716651_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_liveri_012516715_2025 : quadraturaSaldoCassa b_comune_di_liveri_012516715_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_lusciano_011139949_2025 : quadraturaSaldoCassa b_comune_di_lusciano_011139949_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_massarosa_002268342_2025 : quadraturaSaldoCassa b_comune_di_massarosa_002268342_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_mazara_del_vallo_000720744_2025 : quadraturaSaldoCassa b_comune_di_mazara_del_vallo_000720744_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_melicucca_011141213_2025 : quadraturaSaldoCassa b_comune_di_melicucca_011141213_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_melito_di_napoli_011139207_2025 : quadraturaSaldoCassa b_comune_di_melito_di_napoli_011139207_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_milano_800000013_2025 : quadraturaSaldoCassa b_comune_di_milano_800000013_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_monfalcone_000015885_2025 : quadraturaSaldoCassa b_comune_di_monfalcone_000015885_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_montecorvino_rovella_000105090_2025 : quadraturaSaldoCassa b_comune_di_montecorvino_rovella_000105090_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_motta_sant_anastasia_000108457_2025 : quadraturaSaldoCassa b_comune_di_motta_sant_anastasia_000108457_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_nocera_inferiore_000040791_2025 : quadraturaSaldoCassa b_comune_di_nocera_inferiore_000040791_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_noto_000034327_2025 : quadraturaSaldoCassa b_comune_di_noto_000034327_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_orria_011142874_2025 : quadraturaSaldoCassa b_comune_di_orria_011142874_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_pachino_000028744_2025 : quadraturaSaldoCassa b_comune_di_pachino_000028744_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_palagonia_000720991_2025 : quadraturaSaldoCassa b_comune_di_palagonia_000720991_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_paliano_002319718_2025 : quadraturaSaldoCassa b_comune_di_paliano_002319718_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_palma_di_montechiaro_000716424_2025 : quadraturaSaldoCassa b_comune_di_palma_di_montechiaro_000716424_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_palombara_sabina_000197073_2025 : quadraturaSaldoCassa b_comune_di_palombara_sabina_000197073_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_paolisi_012503937_2025 : quadraturaSaldoCassa b_comune_di_paolisi_012503937_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_partinico_000113014_2025 : quadraturaSaldoCassa b_comune_di_partinico_000113014_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_pellezzano_011138642_2025 : quadraturaSaldoCassa b_comune_di_pellezzano_011138642_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_petrosino_000722668_2025 : quadraturaSaldoCassa b_comune_di_petrosino_000722668_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_pianopoli_000058378_2025 : quadraturaSaldoCassa b_comune_di_pianopoli_000058378_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_pinarolo_po_000725643_2025 : quadraturaSaldoCassa b_comune_di_pinarolo_po_000725643_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_pontelatone_012533632_2025 : quadraturaSaldoCassa b_comune_di_pontelatone_012533632_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_racale_011140050_2025 : quadraturaSaldoCassa b_comune_di_racale_011140050_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_raffadali_000039269_2025 : quadraturaSaldoCassa b_comune_di_raffadali_000039269_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_ravanusa_012534548_2025 : quadraturaSaldoCassa b_comune_di_ravanusa_012534548_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_rea_000725681_2025 : quadraturaSaldoCassa b_comune_di_rea_000725681_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_rocca_d_evandro_000704977_2025 : quadraturaSaldoCassa b_comune_di_rocca_d_evandro_000704977_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_fili_011135966_2025 : quadraturaSaldoCassa b_comune_di_san_fili_011135966_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_giorgio_a_cremano_000298797_2025 : quadraturaSaldoCassa b_comune_di_san_giorgio_a_cremano_000298797_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_giorgio_del_sannio_000699674_2025 : quadraturaSaldoCassa b_comune_di_san_giorgio_del_sannio_000699674_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_giovanni_in_fiore_000068473_2025 : quadraturaSaldoCassa b_comune_di_san_giovanni_in_fiore_000068473_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_giovanni_incarico_016441593_2025 : quadraturaSaldoCassa b_comune_di_san_giovanni_incarico_016441593_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_lorenzo_000055364_2025 : quadraturaSaldoCassa b_comune_di_san_lorenzo_000055364_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_san_nicola_da_crissa_011118918_2025 : quadraturaSaldoCassa b_comune_di_san_nicola_da_crissa_011118918_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_sannicandro_di_bari_011124002_2025 : quadraturaSaldoCassa b_comune_di_sannicandro_di_bari_011124002_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_sant_agata_fossili_011119703_2025 : quadraturaSaldoCassa b_comune_di_sant_agata_fossili_011119703_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_sant_arcangelo_trimonte_000717336_2025 : quadraturaSaldoCassa b_comune_di_sant_arcangelo_trimonte_000717336_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_santa_marinella_000523534_2025 : quadraturaSaldoCassa b_comune_di_santa_marinella_000523534_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_santo_stefano_di_camastra_000727030_2025 : quadraturaSaldoCassa b_comune_di_santo_stefano_di_camastra_000727030_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_scandale_011119050_2025 : quadraturaSaldoCassa b_comune_di_scandale_011119050_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_scerni_011117815_2025 : quadraturaSaldoCassa b_comune_di_scerni_011117815_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_scordia_000104078_2025 : quadraturaSaldoCassa b_comune_di_scordia_000104078_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_sommatino_000700316_2025 : quadraturaSaldoCassa b_comune_di_sommatino_000700316_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_taranto_000705696_2025 : quadraturaSaldoCassa b_comune_di_taranto_000705696_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_torchiarolo_000700212_2025 : quadraturaSaldoCassa b_comune_di_torchiarolo_000700212_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_torraca_011142930_2025 : quadraturaSaldoCassa b_comune_di_torraca_011142930_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_trabia_000728477_2025 : quadraturaSaldoCassa b_comune_di_trabia_000728477_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_trentinara_011140157_2025 : quadraturaSaldoCassa b_comune_di_trentinara_011140157_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_trepuzzi_000088777_2025 : quadraturaSaldoCassa b_comune_di_trepuzzi_000088777_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_urgnano_000711513_2025 : quadraturaSaldoCassa b_comune_di_urgnano_000711513_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_valmontone_000495693_2025 : quadraturaSaldoCassa b_comune_di_valmontone_000495693_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_comune_di_venezia_000066862_2025 : quadraturaSaldoCassa b_comune_di_venezia_000066862_2025 := by unfold quadraturaSaldoCassa; decide
theorem q_saldo_ok_b_roma_capitale_800000047_2025 : quadraturaSaldoCassa b_roma_capitale_800000047_2025 := by unfold quadraturaSaldoCassa; decide

end BilanciComuni.Italy2025
