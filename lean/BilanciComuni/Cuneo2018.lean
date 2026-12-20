import BilanciComuni.Regole

/-! Controlli sul rendiconto 2018 del comune Cuneo (codice ente 1010270780).
File generato da scripts/gen_lean.py: non modificare a mano. -/

namespace BilanciComuni
namespace Cuneo2018

/-- Q02 r9 Imposte tasse e proventi assimilati: EP = RS - RR + R -/
theorem r1_residui_0000 : RigaResidui.coerente ⟨1237827657, 872311945, (-38217765), 327297947⟩ := by decide

/-- Q02 r10 Compartecipazioni di tributi: EP = RS - RR + R -/
theorem r1_residui_0001 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r11 Fondi perequativi da Amministrazioni Centrali: EP = RS - RR + R -/
theorem r1_residui_0002 : RigaResidui.coerente ⟨13232626, 13232626, 0, 0⟩ := by decide

/-- Q02 r12 Fondi perequativi dalla Regione o Provincia autonoma: EP = RS - RR + R -/
theorem r1_residui_0003 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r13 Totale TITOLO 1: EP = RS - RR + R -/
theorem r1_residui_0004 : RigaResidui.coerente ⟨1251060283, 885544571, (-38217765), 327297947⟩ := by decide

/-- Q02 r15 Trasferimenti correnti da Amministrazioni pubbliche: EP = RS - RR + R -/
theorem r1_residui_0005 : RigaResidui.coerente ⟨57969847, 34403436, (-1013287), 22553124⟩ := by decide

/-- Q02 r16 Trasferimenti correnti da Famiglie: EP = RS - RR + R -/
theorem r1_residui_0006 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r17 Trasferimenti correnti da Imprese: EP = RS - RR + R -/
theorem r1_residui_0007 : RigaResidui.coerente ⟨2814012, 2288412, 0, 525600⟩ := by decide

/-- Q02 r18 Trasferimenti correnti da Istituzioni Sociali Private: EP = RS - RR + R -/
theorem r1_residui_0008 : RigaResidui.coerente ⟨41705990, 20677992, (-600000), 20427998⟩ := by decide

/-- Q02 r19 Trasferimenti correnti dall'Unione Europea e dal Resto del Mondo: EP = RS - RR + R -/
theorem r1_residui_0009 : RigaResidui.coerente ⟨28354430, 18408365, (-47152), 9898913⟩ := by decide

/-- Q02 r20 Totale TITOLO 2: EP = RS - RR + R -/
theorem r1_residui_0010 : RigaResidui.coerente ⟨130844279, 75778205, (-1660439), 53405635⟩ := by decide

/-- Q02 r22 Vendita di beni e servizi e proventi derivanti dalla gestione dei beni: EP = RS - RR + R -/
theorem r1_residui_0011 : RigaResidui.coerente ⟨203577004, 136171348, (-9737632), 57668024⟩ := by decide

/-- Q02 r23 Proventi derivanti dall'attività di controllo e repressione delle irre: EP = RS - RR + R -/
theorem r1_residui_0012 : RigaResidui.coerente ⟨402632836, 27360484, (-41249781), 334022571⟩ := by decide

/-- Q02 r24 Interessi attivi: EP = RS - RR + R -/
theorem r1_residui_0013 : RigaResidui.coerente ⟨119613, 5925, 0, 113688⟩ := by decide

/-- Q02 r25 Altre entrate da redditi da capitale: EP = RS - RR + R -/
theorem r1_residui_0014 : RigaResidui.coerente ⟨3023444, 3023444, 0, 0⟩ := by decide

/-- Q02 r26 Rimborsi e altre entrate correnti: EP = RS - RR + R -/
theorem r1_residui_0015 : RigaResidui.coerente ⟨45772820, 31662730, (-2962075), 11148015⟩ := by decide

/-- Q02 r27 Totale TITOLO 3: EP = RS - RR + R -/
theorem r1_residui_0016 : RigaResidui.coerente ⟨655125717, 198223931, (-53949488), 402952298⟩ := by decide

/-- Q02 r29 Tributi in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0017 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r30 Contributi agli investimenti: EP = RS - RR + R -/
theorem r1_residui_0018 : RigaResidui.coerente ⟨357151523, 182171403, (-2030405), 172949715⟩ := by decide

/-- Q02 r31 Altri trasferimenti in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0019 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r32 Entrate da alienazione di beni materiali e immateriali: EP = RS - RR + R -/
theorem r1_residui_0020 : RigaResidui.coerente ⟨4280000, 4210000, 0, 70000⟩ := by decide

/-- Q02 r33 Altre entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0021 : RigaResidui.coerente ⟨8729642, 2905926, (-255361), 5568355⟩ := by decide

/-- Q02 r34 Totale TITOLO 4: EP = RS - RR + R -/
theorem r1_residui_0022 : RigaResidui.coerente ⟨370161165, 189287329, (-2285766), 178588070⟩ := by decide

/-- Q02 r36 Alienazione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0023 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r37 Riscossione di crediti di breve termine: EP = RS - RR + R -/
theorem r1_residui_0024 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r38 Riscossione di crediti di medio e lungo termine: EP = RS - RR + R -/
theorem r1_residui_0025 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r39 Altre entrate per riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0026 : RigaResidui.coerente ⟨66505933, 12821390, (-39308114), 14376429⟩ := by decide

/-- Q02 r40 Totale TITOLO 5: EP = RS - RR + R -/
theorem r1_residui_0027 : RigaResidui.coerente ⟨66505933, 12821390, (-39308114), 14376429⟩ := by decide

/-- Q02 r42 Emissione di titoli obbligazionari: EP = RS - RR + R -/
theorem r1_residui_0028 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r43 Accensione Prestiti a breve termine: EP = RS - RR + R -/
theorem r1_residui_0029 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r44 Accensione Mutui e altri finanziamenti a medio lungo termine: EP = RS - RR + R -/
theorem r1_residui_0030 : RigaResidui.coerente ⟨15000000, 15000000, 0, 0⟩ := by decide

/-- Q02 r45 Altre forme di indebitamento: EP = RS - RR + R -/
theorem r1_residui_0031 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r46 Totale TITOLO 6: EP = RS - RR + R -/
theorem r1_residui_0032 : RigaResidui.coerente ⟨15000000, 15000000, 0, 0⟩ := by decide

/-- Q02 r48 Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0033 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r49 Totale TITOLO 7: EP = RS - RR + R -/
theorem r1_residui_0034 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r51 Entrate per partite di giro: EP = RS - RR + R -/
theorem r1_residui_0035 : RigaResidui.coerente ⟨4000000, 4000000, 0, 0⟩ := by decide

/-- Q02 r52 Entrate per conto terzi: EP = RS - RR + R -/
theorem r1_residui_0036 : RigaResidui.coerente ⟨6594314, 2724256, (-855005), 3015053⟩ := by decide

/-- Q02 r53 Totale TITOLO 9: EP = RS - RR + R -/
theorem r1_residui_0037 : RigaResidui.coerente ⟨10594314, 6724256, (-855005), 3015053⟩ := by decide

/-- Q02 r55 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0038 : RigaResidui.coerente ⟨2499291691, 1383379682, (-136276577), 979635432⟩ := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0039 : RigaResidui.coerente ⟨2499291691, 1383379682, (-136276577), 979635432⟩ := by decide

/-- Q03 r9 TITOLO 1 - Entrate correnti di natura tributaria, contributiva e pereq: EP = RS - RR + R -/
theorem r1_residui_0040 : RigaResidui.coerente ⟨1251060283, 885544571, (-38217765), 327297947⟩ := by decide

/-- Q03 r10 TITOLO 2 - Trasferimenti correnti: EP = RS - RR + R -/
theorem r1_residui_0041 : RigaResidui.coerente ⟨130844279, 75778205, (-1660439), 53405635⟩ := by decide

/-- Q03 r11 TITOLO 3 - Entrate extratributarie: EP = RS - RR + R -/
theorem r1_residui_0042 : RigaResidui.coerente ⟨655125717, 198223931, (-53949488), 402952298⟩ := by decide

/-- Q03 r12 TITOLO 4 - Entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0043 : RigaResidui.coerente ⟨370161165, 189287329, (-2285766), 178588070⟩ := by decide

/-- Q03 r13 TITOLO 5 - Entrate da riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0044 : RigaResidui.coerente ⟨66505933, 12821390, (-39308114), 14376429⟩ := by decide

/-- Q03 r14 TITOLO 6 - Accensione prestiti: EP = RS - RR + R -/
theorem r1_residui_0045 : RigaResidui.coerente ⟨15000000, 15000000, 0, 0⟩ := by decide

/-- Q03 r15 TITOLO 7 - Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0046 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r16 TITOLO 9 - Entrate per conto terzi e partite di giro: EP = RS - RR + R -/
theorem r1_residui_0047 : RigaResidui.coerente ⟨10594314, 6724256, (-855005), 3015053⟩ := by decide

/-- Q03 r17 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0048 : RigaResidui.coerente ⟨2499291691, 1383379682, (-136276577), 979635432⟩ := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0049 : RigaResidui.coerente ⟨2499291691, 1383379682, (-136276577), 979635432⟩ := by decide

/-- Q04 r8 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0050 : RigaResidui.coerente ⟨10681586, 10508176, (-53410), 120000⟩ := by decide

/-- Q04 r9 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0051 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r10 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0052 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r11 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0053 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r12 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0054 : RigaResidui.coerente ⟨10681586, 10508176, (-53410), 120000⟩ := by decide

/-- Q04 r14 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0055 : RigaResidui.coerente ⟨532604, 532604, 0, 0⟩ := by decide

/-- Q04 r15 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0056 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r16 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0057 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r17 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0058 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r18 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0059 : RigaResidui.coerente ⟨532604, 532604, 0, 0⟩ := by decide

/-- Q04 r20 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0060 : RigaResidui.coerente ⟨10037256, 10037256, 0, 0⟩ := by decide

/-- Q04 r21 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0061 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r22 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0062 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r23 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0063 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r24 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0064 : RigaResidui.coerente ⟨10037256, 10037256, 0, 0⟩ := by decide

/-- Q04 r26 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0065 : RigaResidui.coerente ⟨1095588, 1052709, (-42879), 0⟩ := by decide

/-- Q04 r27 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0066 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r28 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0067 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r29 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0068 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r30 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0069 : RigaResidui.coerente ⟨1095588, 1052709, (-42879), 0⟩ := by decide

/-- Q04 r32 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0070 : RigaResidui.coerente ⟨45282337, 41100074, (-3806269), 375994⟩ := by decide

/-- Q04 r33 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0071 : RigaResidui.coerente ⟨10159568, 10159568, 0, 0⟩ := by decide

/-- Q04 r34 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0072 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r35 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0073 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r36 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0074 : RigaResidui.coerente ⟨55441905, 51259642, (-3806269), 375994⟩ := by decide

/-- Q04 r38 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0075 : RigaResidui.coerente ⟨8385181, 7779600, (-605581), 0⟩ := by decide

/-- Q04 r39 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0076 : RigaResidui.coerente ⟨371497, 371497, 0, 0⟩ := by decide

/-- Q04 r40 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0077 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r41 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0078 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r42 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0079 : RigaResidui.coerente ⟨8756678, 8151097, (-605581), 0⟩ := by decide

/-- Q04 r44 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0080 : RigaResidui.coerente ⟨536668, 427950, (-108718), 0⟩ := by decide

/-- Q04 r45 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0081 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r46 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0082 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r47 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0083 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r48 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0084 : RigaResidui.coerente ⟨536668, 427950, (-108718), 0⟩ := by decide

/-- Q04 r50 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0085 : RigaResidui.coerente ⟨8238696, 7771107, (-467589), 0⟩ := by decide

/-- Q04 r51 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0086 : RigaResidui.coerente ⟨1297592, 1297592, 0, 0⟩ := by decide

/-- Q04 r52 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0087 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r53 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0088 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r54 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0089 : RigaResidui.coerente ⟨9536288, 9068699, (-467589), 0⟩ := by decide

/-- Q04 r56 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0090 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r57 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0091 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r58 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0092 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r59 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0093 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r60 Totale Programma 09: EP = RS - PR + R -/
theorem r1_residui_0094 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r62 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0095 : RigaResidui.coerente ⟨2264718, 2264718, 0, 0⟩ := by decide

/-- Q04 r63 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0096 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r64 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0097 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r65 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0098 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r66 Totale Programma 10: EP = RS - PR + R -/
theorem r1_residui_0099 : RigaResidui.coerente ⟨2264718, 2264718, 0, 0⟩ := by decide

/-- Q04 r68 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0100 : RigaResidui.coerente ⟨1309096, 1309096, 0, 0⟩ := by decide

/-- Q04 r69 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0101 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r70 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0102 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r71 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0103 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r72 Totale Programma 11: EP = RS - PR + R -/
theorem r1_residui_0104 : RigaResidui.coerente ⟨1309096, 1309096, 0, 0⟩ := by decide

/-- Q04 r74 TOTALE MISSIONE 01: EP = RS - PR + R -/
theorem r1_residui_0105 : RigaResidui.coerente ⟨100192387, 94611947, (-5084446), 495994⟩ := by decide

/-- Q04 r78 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0106 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r79 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0107 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r80 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0108 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r81 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0109 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r82 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0110 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r84 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0111 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r85 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0112 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r86 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0113 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r87 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0114 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r88 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0115 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r90 TOTALE MISSIONE 02: EP = RS - PR + R -/
theorem r1_residui_0116 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r94 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0117 : RigaResidui.coerente ⟨6007598, 5839233, (-168365), 0⟩ := by decide

/-- Q04 r95 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0118 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r96 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0119 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r97 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0120 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r98 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0121 : RigaResidui.coerente ⟨6007598, 5839233, (-168365), 0⟩ := by decide

/-- Q04 r100 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0122 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r101 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0123 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r102 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0124 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r103 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0125 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r104 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0126 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r106 TOTALE MISSIONE 03: EP = RS - PR + R -/
theorem r1_residui_0127 : RigaResidui.coerente ⟨6007598, 5839233, (-168365), 0⟩ := by decide

/-- Q04 r110 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0128 : RigaResidui.coerente ⟨2258274, 2258274, 0, 0⟩ := by decide

/-- Q04 r111 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0129 : RigaResidui.coerente ⟨3263935, 3263935, 0, 0⟩ := by decide

/-- Q04 r112 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0130 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r113 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0131 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r114 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0132 : RigaResidui.coerente ⟨5522209, 5522209, 0, 0⟩ := by decide

/-- Q04 r116 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0133 : RigaResidui.coerente ⟨1514440, 1514440, 0, 0⟩ := by decide

/-- Q04 r117 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0134 : RigaResidui.coerente ⟨8472098, 8472098, 0, 0⟩ := by decide

/-- Q04 r118 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0135 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r119 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0136 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r120 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0137 : RigaResidui.coerente ⟨9986538, 9986538, 0, 0⟩ := by decide

/-- Q04 r122 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0138 : RigaResidui.coerente ⟨30152717, 29652795, (-499922), 0⟩ := by decide

/-- Q04 r123 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0139 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r124 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0140 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r125 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0141 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r126 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0142 : RigaResidui.coerente ⟨30152717, 29652795, (-499922), 0⟩ := by decide

/-- Q04 r128 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0143 : RigaResidui.coerente ⟨313933, 313933, 0, 0⟩ := by decide

/-- Q04 r129 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0144 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r130 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0145 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r131 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0146 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r132 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0147 : RigaResidui.coerente ⟨313933, 313933, 0, 0⟩ := by decide

/-- Q04 r134 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0148 : RigaResidui.coerente ⟨49662656, 49028315, (-609661), 24680⟩ := by decide

/-- Q04 r135 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0149 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r136 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0150 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r137 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0151 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r138 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0152 : RigaResidui.coerente ⟨49662656, 49028315, (-609661), 24680⟩ := by decide

/-- Q04 r140 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0153 : RigaResidui.coerente ⟨11347, 11347, 0, 0⟩ := by decide

/-- Q04 r141 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0154 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r142 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0155 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r143 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0156 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r144 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0157 : RigaResidui.coerente ⟨11347, 11347, 0, 0⟩ := by decide

/-- Q04 r146 TOTALE MISSIONE 04: EP = RS - PR + R -/
theorem r1_residui_0158 : RigaResidui.coerente ⟨95649400, 94515137, (-1109583), 24680⟩ := by decide

/-- Q04 r150 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0159 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r151 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0160 : RigaResidui.coerente ⟨1154364, 1154364, 0, 0⟩ := by decide

/-- Q04 r152 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0161 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r153 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0162 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r154 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0163 : RigaResidui.coerente ⟨1154364, 1154364, 0, 0⟩ := by decide

/-- Q04 r156 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0164 : RigaResidui.coerente ⟨31921096, 30520282, (-1278814), 122000⟩ := by decide

/-- Q04 r157 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0165 : RigaResidui.coerente ⟨5585600, 5585600, 0, 0⟩ := by decide

/-- Q04 r158 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0166 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r159 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0167 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r160 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0168 : RigaResidui.coerente ⟨37506696, 36105882, (-1278814), 122000⟩ := by decide

/-- Q04 r162 TOTALE MISSIONE 05: EP = RS - PR + R -/
theorem r1_residui_0169 : RigaResidui.coerente ⟨38661060, 37260246, (-1278814), 122000⟩ := by decide

/-- Q04 r166 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0170 : RigaResidui.coerente ⟨30558047, 29090692, (-1467355), 0⟩ := by decide

/-- Q04 r167 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0171 : RigaResidui.coerente ⟨229887, 229887, 0, 0⟩ := by decide

/-- Q04 r168 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0172 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r169 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0173 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r170 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0174 : RigaResidui.coerente ⟨30787934, 29320579, (-1467355), 0⟩ := by decide

/-- Q04 r172 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0175 : RigaResidui.coerente ⟨2406423, 2406423, 0, 0⟩ := by decide

/-- Q04 r173 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0176 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r174 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0177 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r175 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0178 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r176 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0179 : RigaResidui.coerente ⟨2406423, 2406423, 0, 0⟩ := by decide

/-- Q04 r178 TOTALE MISSIONE 06: EP = RS - PR + R -/
theorem r1_residui_0180 : RigaResidui.coerente ⟨33194357, 31727002, (-1467355), 0⟩ := by decide

/-- Q04 r182 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0181 : RigaResidui.coerente ⟨5719502, 5710403, (-9099), 0⟩ := by decide

/-- Q04 r183 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0182 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r184 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0183 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r185 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0184 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r186 Totale programma 01: EP = RS - PR + R -/
theorem r1_residui_0185 : RigaResidui.coerente ⟨5719502, 5710403, (-9099), 0⟩ := by decide

/-- Q04 r188 TOTALE MISSIONE 07: EP = RS - PR + R -/
theorem r1_residui_0186 : RigaResidui.coerente ⟨5719502, 5710403, (-9099), 0⟩ := by decide

/-- Q04 r192 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0187 : RigaResidui.coerente ⟨376241, 268508, (-107733), 0⟩ := by decide

/-- Q04 r193 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0188 : RigaResidui.coerente ⟨1498834, 1498834, 0, 0⟩ := by decide

/-- Q04 r194 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0189 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r195 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0190 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r196 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0191 : RigaResidui.coerente ⟨1875075, 1767342, (-107733), 0⟩ := by decide

/-- Q04 r198 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0192 : RigaResidui.coerente ⟨1800695, 1800695, 0, 0⟩ := by decide

/-- Q04 r199 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0193 : RigaResidui.coerente ⟨2447862, 2447862, 0, 0⟩ := by decide

/-- Q04 r200 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0194 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r201 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0195 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r202 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0196 : RigaResidui.coerente ⟨4248557, 4248557, 0, 0⟩ := by decide

/-- Q04 r204 TOTALE MISSIONE 08: EP = RS - PR + R -/
theorem r1_residui_0197 : RigaResidui.coerente ⟨6123632, 6015899, (-107733), 0⟩ := by decide

/-- Q04 r208 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0198 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r209 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0199 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r210 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0200 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r211 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0201 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r212 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0202 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r214 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0203 : RigaResidui.coerente ⟨22589817, 22572949, (-16868), 0⟩ := by decide

/-- Q04 r215 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0204 : RigaResidui.coerente ⟨3685796, 3685796, 0, 0⟩ := by decide

/-- Q04 r216 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0205 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r217 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0206 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r218 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0207 : RigaResidui.coerente ⟨26275613, 26258745, (-16868), 0⟩ := by decide

/-- Q04 r220 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0208 : RigaResidui.coerente ⟨219613340, 219613340, 0, 0⟩ := by decide

/-- Q04 r221 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0209 : RigaResidui.coerente ⟨1164405, 1164405, 0, 0⟩ := by decide

/-- Q04 r222 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0210 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r223 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0211 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r224 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0212 : RigaResidui.coerente ⟨220777745, 220777745, 0, 0⟩ := by decide

/-- Q04 r226 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0213 : RigaResidui.coerente ⟨2408109, 1804043, (-604066), 0⟩ := by decide

/-- Q04 r227 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0214 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r228 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0215 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r229 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0216 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r230 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0217 : RigaResidui.coerente ⟨2408109, 1804043, (-604066), 0⟩ := by decide

/-- Q04 r232 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0218 : RigaResidui.coerente ⟨10993776, 10892390, (-101386), 0⟩ := by decide

/-- Q04 r233 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0219 : RigaResidui.coerente ⟨2243273, 2243273, 0, 0⟩ := by decide

/-- Q04 r234 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0220 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r235 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0221 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r236 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0222 : RigaResidui.coerente ⟨13237049, 13135663, (-101386), 0⟩ := by decide

/-- Q04 r238 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0223 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r239 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0224 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r240 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0225 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r241 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0226 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r242 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0227 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r244 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0228 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r245 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0229 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r246 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0230 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r247 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0231 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r248 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0232 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r250 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0233 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r251 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0234 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r252 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0235 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r253 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0236 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r254 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0237 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r256 TOTALE MISSIONE 09: EP = RS - PR + R -/
theorem r1_residui_0238 : RigaResidui.coerente ⟨262698516, 261976196, (-722320), 0⟩ := by decide

/-- Q04 r260 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0239 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r261 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0240 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r262 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0241 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r263 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0242 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r264 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0243 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r266 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0244 : RigaResidui.coerente ⟨26760328, 26760328, 0, 0⟩ := by decide

/-- Q04 r267 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0245 : RigaResidui.coerente ⟨2000000, 2000000, 0, 0⟩ := by decide

/-- Q04 r268 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0246 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r269 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0247 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r270 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0248 : RigaResidui.coerente ⟨28760328, 28760328, 0, 0⟩ := by decide

/-- Q04 r272 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0249 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r273 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0250 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r274 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0251 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r275 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0252 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r276 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0253 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r278 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0254 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r279 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0255 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r280 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0256 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r281 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0257 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r282 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0258 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r284 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0259 : RigaResidui.coerente ⟨62644177, 59508718, (-3135459), 0⟩ := by decide

/-- Q04 r285 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0260 : RigaResidui.coerente ⟨4160420, 3413245, 0, 747175⟩ := by decide

/-- Q04 r286 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0261 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r287 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0262 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r288 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0263 : RigaResidui.coerente ⟨66804597, 62921963, (-3135459), 747175⟩ := by decide

/-- Q04 r290 TOTALE MISSIONE 10: EP = RS - PR + R -/
theorem r1_residui_0264 : RigaResidui.coerente ⟨95564925, 91682291, (-3135459), 747175⟩ := by decide

/-- Q04 r294 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0265 : RigaResidui.coerente ⟨504374, 485622, (-18752), 0⟩ := by decide

/-- Q04 r295 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0266 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r296 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0267 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r297 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0268 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r298 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0269 : RigaResidui.coerente ⟨504374, 485622, (-18752), 0⟩ := by decide

/-- Q04 r300 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0270 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r301 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0271 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r302 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0272 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r303 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0273 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r304 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0274 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r306 TOTALE MISSIONE 11: EP = RS - PR + R -/
theorem r1_residui_0275 : RigaResidui.coerente ⟨504374, 485622, (-18752), 0⟩ := by decide

/-- Q04 r310 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0276 : RigaResidui.coerente ⟨14544438, 14365675, (-178763), 0⟩ := by decide

/-- Q04 r311 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0277 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r312 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0278 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r313 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0279 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r314 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0280 : RigaResidui.coerente ⟨14544438, 14365675, (-178763), 0⟩ := by decide

/-- Q04 r316 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0281 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r317 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0282 : RigaResidui.coerente ⟨3213859, 0, (-2597929), 615930⟩ := by decide

/-- Q04 r318 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0283 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r319 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0284 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r320 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0285 : RigaResidui.coerente ⟨3213859, 0, (-2597929), 615930⟩ := by decide

/-- Q04 r322 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0286 : RigaResidui.coerente ⟨2097617, 1917487, (-180130), 0⟩ := by decide

/-- Q04 r323 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0287 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r324 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0288 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r325 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0289 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r326 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0290 : RigaResidui.coerente ⟨2097617, 1917487, (-180130), 0⟩ := by decide

/-- Q04 r328 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0291 : RigaResidui.coerente ⟨6037540, 5830456, (-207084), 0⟩ := by decide

/-- Q04 r329 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0292 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r330 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0293 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r331 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0294 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r332 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0295 : RigaResidui.coerente ⟨6037540, 5830456, (-207084), 0⟩ := by decide

/-- Q04 r334 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0296 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r335 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0297 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r336 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0298 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r337 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0299 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r338 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0300 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r340 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0301 : RigaResidui.coerente ⟨5487932, 5487932, 0, 0⟩ := by decide

/-- Q04 r341 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0302 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r342 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0303 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r343 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0304 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r344 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0305 : RigaResidui.coerente ⟨5487932, 5487932, 0, 0⟩ := by decide

/-- Q04 r346 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0306 : RigaResidui.coerente ⟨3165496, 2959281, (-206215), 0⟩ := by decide

/-- Q04 r347 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0307 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r348 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0308 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r349 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0309 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r350 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0310 : RigaResidui.coerente ⟨3165496, 2959281, (-206215), 0⟩ := by decide

/-- Q04 r352 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0311 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r353 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0312 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r354 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0313 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r355 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0314 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r356 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0315 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r358 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0316 : RigaResidui.coerente ⟨4492380, 4360671, (-131709), 0⟩ := by decide

/-- Q04 r359 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0317 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r360 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0318 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r361 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0319 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r362 Totale Programma 09: EP = RS - PR + R -/
theorem r1_residui_0320 : RigaResidui.coerente ⟨4492380, 4360671, (-131709), 0⟩ := by decide

/-- Q04 r364 TOTALE MISSIONE 12: EP = RS - PR + R -/
theorem r1_residui_0321 : RigaResidui.coerente ⟨39039262, 34921502, (-3501830), 615930⟩ := by decide

/-- Q04 r368 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0322 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r369 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0323 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r370 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0324 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r371 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0325 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r372 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0326 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r374 TOTALE MISSIONE 13: EP = RS - PR + R -/
theorem r1_residui_0327 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r378 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0328 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r379 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0329 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r380 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0330 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r381 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0331 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r382 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0332 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r384 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0333 : RigaResidui.coerente ⟨1564970, 1377741, (-187229), 0⟩ := by decide

/-- Q04 r385 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0334 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r386 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0335 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r387 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0336 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r388 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0337 : RigaResidui.coerente ⟨1564970, 1377741, (-187229), 0⟩ := by decide

/-- Q04 r390 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0338 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r391 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0339 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r392 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0340 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r393 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0341 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r394 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0342 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r396 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0343 : RigaResidui.coerente ⟨2878853, 2870250, (-8603), 0⟩ := by decide

/-- Q04 r397 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0344 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r398 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0345 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r399 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0346 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r400 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0347 : RigaResidui.coerente ⟨2878853, 2870250, (-8603), 0⟩ := by decide

/-- Q04 r402 TOTALE MISSIONE 14: EP = RS - PR + R -/
theorem r1_residui_0348 : RigaResidui.coerente ⟨4443823, 4247991, (-195832), 0⟩ := by decide

/-- Q04 r406 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0349 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r407 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0350 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r408 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0351 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r409 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0352 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r410 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0353 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r412 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0354 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r413 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0355 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r414 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0356 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r415 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0357 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r416 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0358 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r418 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0359 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r419 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0360 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r420 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0361 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r421 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0362 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r422 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0363 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r424 TOTALE MISSIONE 15: EP = RS - PR + R -/
theorem r1_residui_0364 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r428 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0365 : RigaResidui.coerente ⟨1590980, 1590980, 0, 0⟩ := by decide

/-- Q04 r429 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0366 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r430 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0367 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r431 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0368 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r432 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0369 : RigaResidui.coerente ⟨1590980, 1590980, 0, 0⟩ := by decide

/-- Q04 r434 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0370 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r435 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0371 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r436 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0372 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r437 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0373 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r438 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0374 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r440 TOTALE MISSIONE 16: EP = RS - PR + R -/
theorem r1_residui_0375 : RigaResidui.coerente ⟨1590980, 1590980, 0, 0⟩ := by decide

/-- Q04 r444 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0376 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r445 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0377 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r446 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0378 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r447 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0379 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r448 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0380 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r450 TOTALE MISSIONE 17: EP = RS - PR + R -/
theorem r1_residui_0381 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r454 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0382 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r455 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0383 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r456 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0384 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r457 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0385 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r458 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0386 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r460 TOTALE MISSIONE 18: EP = RS - PR + R -/
theorem r1_residui_0387 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r464 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0388 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r465 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0389 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r466 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0390 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r467 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0391 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r468 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0392 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r470 TOTALE MISSIONE 19: EP = RS - PR + R -/
theorem r1_residui_0393 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r474 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0394 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r475 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0395 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r476 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0396 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r478 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0397 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r479 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0398 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r480 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0399 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r482 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0400 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r483 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0401 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r484 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0402 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r485 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0403 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r487 TOTALE MISSIONE 20: EP = RS - PR + R -/
theorem r1_residui_0404 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r491 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0405 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r492 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0406 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r494 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0407 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r495 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0408 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r497 TOTALE MISSIONE 50: EP = RS - PR + R -/
theorem r1_residui_0409 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r501 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0410 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r502 Titolo 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0411 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r503 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0412 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r505 TOTALE MISSIONE 60: EP = RS - PR + R -/
theorem r1_residui_0413 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r509 Titolo 7 - Spese per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0414 : RigaResidui.coerente ⟨70884048, 47827797, (-685405), 22370846⟩ := by decide

/-- Q04 r510 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0415 : RigaResidui.coerente ⟨70884048, 47827797, (-685405), 22370846⟩ := by decide

/-- Q04 r512 TOTALE MISSIONE 99: EP = RS - PR + R -/
theorem r1_residui_0416 : RigaResidui.coerente ⟨70884048, 47827797, (-685405), 22370846⟩ := by decide

/-- Q04 r516 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0417 : RigaResidui.coerente ⟨760273864, 718412246, (-17484993), 24376625⟩ := by decide

/-- Q04 r520 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0418 : RigaResidui.coerente ⟨760273864, 718412246, (-17484993), 24376625⟩ := by decide

/-- Q05 r7 TITOLO 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0419 : RigaResidui.coerente ⟨638440826, 623596493, (-14201659), 642674⟩ := by decide

/-- Q05 r8 TITOLO 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0420 : RigaResidui.coerente ⟨50948990, 46987956, (-2597929), 1363105⟩ := by decide

/-- Q05 r9 TITOLO 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0421 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r10 TITOLO 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0422 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r11 TITOLO 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0423 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r12 TITOLO 7 - Uscite per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0424 : RigaResidui.coerente ⟨70884048, 47827797, (-685405), 22370846⟩ := by decide

/-- Q05 r13 TOTALE TITOLI: EP = RS - PR + R -/
theorem r1_residui_0425 : RigaResidui.coerente ⟨760273864, 718412246, (-17484993), 24376625⟩ := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0426 : RigaResidui.coerente ⟨760273864, 718412246, (-17484993), 24376625⟩ := by decide

/-- Q06 r7 MISSIONE 01 - Servizi istituzionali e generali, di gestione: EP = RS - PR + R -/
theorem r1_residui_0427 : RigaResidui.coerente ⟨100192387, 94611947, (-5084446), 495994⟩ := by decide

/-- Q06 r8 MISSIONE 02 - Giustizia: EP = RS - PR + R -/
theorem r1_residui_0428 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r9 MISSIONE 03 - Ordine pubblico e sicurezza: EP = RS - PR + R -/
theorem r1_residui_0429 : RigaResidui.coerente ⟨6007598, 5839233, (-168365), 0⟩ := by decide

/-- Q06 r10 MISSIONE 04 - Istruzione e diritto allo studio: EP = RS - PR + R -/
theorem r1_residui_0430 : RigaResidui.coerente ⟨95649400, 94515137, (-1109583), 24680⟩ := by decide

/-- Q06 r11 MISSIONE 05 - Tutela e valorizzazione dei beni e delle attività cultur: EP = RS - PR + R -/
theorem r1_residui_0431 : RigaResidui.coerente ⟨38661060, 37260246, (-1278814), 122000⟩ := by decide

/-- Q06 r12 MISSIONE 06 - Politiche giovanili, sport e tempo libero: EP = RS - PR + R -/
theorem r1_residui_0432 : RigaResidui.coerente ⟨33194357, 31727002, (-1467355), 0⟩ := by decide

/-- Q06 r13 MISSIONE 07 - Turismo: EP = RS - PR + R -/
theorem r1_residui_0433 : RigaResidui.coerente ⟨5719502, 5710403, (-9099), 0⟩ := by decide

/-- Q06 r14 MISSIONE 08 - Assetto del territorio ed edilizia abitativa: EP = RS - PR + R -/
theorem r1_residui_0434 : RigaResidui.coerente ⟨6123632, 6015899, (-107733), 0⟩ := by decide

/-- Q06 r15 MISSIONE 09 - Sviluppo sostenibile e tutela del territorio e dell'ambi: EP = RS - PR + R -/
theorem r1_residui_0435 : RigaResidui.coerente ⟨262698516, 261976196, (-722320), 0⟩ := by decide

/-- Q06 r16 MISSIONE 10 - Trasporti e diritto alla mobilità: EP = RS - PR + R -/
theorem r1_residui_0436 : RigaResidui.coerente ⟨95564925, 91682291, (-3135459), 747175⟩ := by decide

/-- Q06 r17 MISSIONE 11 - Soccorso civile: EP = RS - PR + R -/
theorem r1_residui_0437 : RigaResidui.coerente ⟨504374, 485622, (-18752), 0⟩ := by decide

/-- Q06 r18 MISSIONE 12 - Diritti sociali, politiche sociali e famiglia: EP = RS - PR + R -/
theorem r1_residui_0438 : RigaResidui.coerente ⟨39039262, 34921502, (-3501830), 615930⟩ := by decide

/-- Q06 r19 MISSIONE 13 - Tutela della salute: EP = RS - PR + R -/
theorem r1_residui_0439 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r20 MISSIONE 14 - Sviluppo economico e competitività: EP = RS - PR + R -/
theorem r1_residui_0440 : RigaResidui.coerente ⟨4443823, 4247991, (-195832), 0⟩ := by decide

/-- Q06 r21 MISSIONE 15 - Politiche per il lavoro e la formazione professionale: EP = RS - PR + R -/
theorem r1_residui_0441 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r22 MISSIONE 16 - Agricoltura, politiche agroalimentari e pesca: EP = RS - PR + R -/
theorem r1_residui_0442 : RigaResidui.coerente ⟨1590980, 1590980, 0, 0⟩ := by decide

/-- Q06 r23 MISSIONE 17 - Energia e diversificazione delle fonti energetiche: EP = RS - PR + R -/
theorem r1_residui_0443 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r24 MISSIONE 18 - Relazioni con le altre autonomie territoriali e locali: EP = RS - PR + R -/
theorem r1_residui_0444 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r25 MISSIONE 19 - Relazioni internazionali: EP = RS - PR + R -/
theorem r1_residui_0445 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r26 MISSIONE 20 - Fondi e accantonamenti: EP = RS - PR + R -/
theorem r1_residui_0446 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r27 MISSIONE 50 - Debito pubblico: EP = RS - PR + R -/
theorem r1_residui_0447 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r28 MISSIONE 60 - Anticipazioni finanziarie: EP = RS - PR + R -/
theorem r1_residui_0448 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r29 MISSIONE 99 - Servizi per conto terzi: EP = RS - PR + R -/
theorem r1_residui_0449 : RigaResidui.coerente ⟨70884048, 47827797, (-685405), 22370846⟩ := by decide

/-- Q06 r30 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0450 : RigaResidui.coerente ⟨760273864, 718412246, (-17484993), 24376625⟩ := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0451 : RigaResidui.coerente ⟨760273864, 718412246, (-17484993), 24376625⟩ := by decide

/-- Q02 r13 Totale TITOLO 1 [RS] = somma di 4 righe -/
theorem r2_somme_0452 : sommaOk 1251060283 [1237827657, 0, 13232626, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [X] = somma di 4 righe -/
theorem r2_somme_0453 : sommaOk 885544571 [872311945, 0, 13232626, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [R] = somma di 4 righe -/
theorem r2_somme_0454 : sommaOk (-38217765) [(-38217765), 0, 0, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [EP] = somma di 4 righe -/
theorem r2_somme_0455 : sommaOk 327297947 [327297947, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [RS] = somma di 5 righe -/
theorem r2_somme_0456 : sommaOk 130844279 [57969847, 0, 2814012, 41705990, 28354430] := by decide

/-- Q02 r20 Totale TITOLO 2 [X] = somma di 5 righe -/
theorem r2_somme_0457 : sommaOk 75778205 [34403436, 0, 2288412, 20677992, 18408365] := by decide

/-- Q02 r20 Totale TITOLO 2 [R] = somma di 5 righe -/
theorem r2_somme_0458 : sommaOk (-1660439) [(-1013287), 0, 0, (-600000), (-47152)] := by decide

/-- Q02 r20 Totale TITOLO 2 [EP] = somma di 5 righe -/
theorem r2_somme_0459 : sommaOk 53405635 [22553124, 0, 525600, 20427998, 9898913] := by decide

/-- Q02 r27 Totale TITOLO 3 [RS] = somma di 5 righe -/
theorem r2_somme_0460 : sommaOk 655125717 [203577004, 402632836, 119613, 3023444, 45772820] := by decide

/-- Q02 r27 Totale TITOLO 3 [X] = somma di 5 righe -/
theorem r2_somme_0461 : sommaOk 198223931 [136171348, 27360484, 5925, 3023444, 31662730] := by decide

/-- Q02 r27 Totale TITOLO 3 [R] = somma di 5 righe -/
theorem r2_somme_0462 : sommaOk (-53949488) [(-9737632), (-41249781), 0, 0, (-2962075)] := by decide

/-- Q02 r27 Totale TITOLO 3 [EP] = somma di 5 righe -/
theorem r2_somme_0463 : sommaOk 402952298 [57668024, 334022571, 113688, 0, 11148015] := by decide

/-- Q02 r34 Totale TITOLO 4 [RS] = somma di 5 righe -/
theorem r2_somme_0464 : sommaOk 370161165 [0, 357151523, 0, 4280000, 8729642] := by decide

/-- Q02 r34 Totale TITOLO 4 [X] = somma di 5 righe -/
theorem r2_somme_0465 : sommaOk 189287329 [0, 182171403, 0, 4210000, 2905926] := by decide

/-- Q02 r34 Totale TITOLO 4 [R] = somma di 5 righe -/
theorem r2_somme_0466 : sommaOk (-2285766) [0, (-2030405), 0, 0, (-255361)] := by decide

/-- Q02 r34 Totale TITOLO 4 [EP] = somma di 5 righe -/
theorem r2_somme_0467 : sommaOk 178588070 [0, 172949715, 0, 70000, 5568355] := by decide

/-- Q02 r40 Totale TITOLO 5 [RS] = somma di 4 righe -/
theorem r2_somme_0468 : sommaOk 66505933 [0, 0, 0, 66505933] := by decide

/-- Q02 r40 Totale TITOLO 5 [X] = somma di 4 righe -/
theorem r2_somme_0469 : sommaOk 12821390 [0, 0, 0, 12821390] := by decide

/-- Q02 r40 Totale TITOLO 5 [R] = somma di 4 righe -/
theorem r2_somme_0470 : sommaOk (-39308114) [0, 0, 0, (-39308114)] := by decide

/-- Q02 r40 Totale TITOLO 5 [EP] = somma di 4 righe -/
theorem r2_somme_0471 : sommaOk 14376429 [0, 0, 0, 14376429] := by decide

/-- Q02 r46 Totale TITOLO 6 [RS] = somma di 4 righe -/
theorem r2_somme_0472 : sommaOk 15000000 [0, 0, 15000000, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [X] = somma di 4 righe -/
theorem r2_somme_0473 : sommaOk 15000000 [0, 0, 15000000, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [R] = somma di 4 righe -/
theorem r2_somme_0474 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [EP] = somma di 4 righe -/
theorem r2_somme_0475 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r49 Totale TITOLO 7 [RS] = somma di 1 righe -/
theorem r2_somme_0476 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [X] = somma di 1 righe -/
theorem r2_somme_0477 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [R] = somma di 1 righe -/
theorem r2_somme_0478 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [EP] = somma di 1 righe -/
theorem r2_somme_0479 : sommaOk 0 [0] := by decide

/-- Q02 r53 Totale TITOLO 9 [RS] = somma di 2 righe -/
theorem r2_somme_0480 : sommaOk 10594314 [4000000, 6594314] := by decide

/-- Q02 r53 Totale TITOLO 9 [X] = somma di 2 righe -/
theorem r2_somme_0481 : sommaOk 6724256 [4000000, 2724256] := by decide

/-- Q02 r53 Totale TITOLO 9 [R] = somma di 2 righe -/
theorem r2_somme_0482 : sommaOk (-855005) [0, (-855005)] := by decide

/-- Q02 r53 Totale TITOLO 9 [EP] = somma di 2 righe -/
theorem r2_somme_0483 : sommaOk 3015053 [0, 3015053] := by decide

/-- Q02 r55 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0484 : sommaOk 2499291691 [1251060283, 130844279, 655125717, 370161165, 66505933, 15000000, 0, 10594314] := by decide

/-- Q02 r55 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0485 : sommaOk 1383379682 [885544571, 75778205, 198223931, 189287329, 12821390, 15000000, 0, 6724256] := by decide

/-- Q02 r55 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0486 : sommaOk (-136276577) [(-38217765), (-1660439), (-53949488), (-2285766), (-39308114), 0, 0, (-855005)] := by decide

/-- Q02 r55 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0487 : sommaOk 979635432 [327297947, 53405635, 402952298, 178588070, 14376429, 0, 0, 3015053] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0488 : sommaOk 2499291691 [2499291691] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0489 : sommaOk 1383379682 [1383379682] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0490 : sommaOk (-136276577) [(-136276577)] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0491 : sommaOk 979635432 [979635432] := by decide

/-- Q03 r17 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0492 : sommaOk 2499291691 [1251060283, 130844279, 655125717, 370161165, 66505933, 15000000, 0, 10594314] := by decide

/-- Q03 r17 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0493 : sommaOk 1383379682 [885544571, 75778205, 198223931, 189287329, 12821390, 15000000, 0, 6724256] := by decide

/-- Q03 r17 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0494 : sommaOk (-136276577) [(-38217765), (-1660439), (-53949488), (-2285766), (-39308114), 0, 0, (-855005)] := by decide

/-- Q03 r17 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0495 : sommaOk 979635432 [327297947, 53405635, 402952298, 178588070, 14376429, 0, 0, 3015053] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0496 : sommaOk 2499291691 [2499291691] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0497 : sommaOk 1383379682 [1383379682] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0498 : sommaOk (-136276577) [(-136276577)] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0499 : sommaOk 979635432 [979635432] := by decide

/-- Q04 r12 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0500 : sommaOk 10681586 [10681586, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0501 : sommaOk 10508176 [10508176, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0502 : sommaOk (-53410) [(-53410), 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0503 : sommaOk 120000 [120000, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0504 : sommaOk 532604 [532604, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0505 : sommaOk 532604 [532604, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0506 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0507 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0508 : sommaOk 10037256 [10037256, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0509 : sommaOk 10037256 [10037256, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0510 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0511 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0512 : sommaOk 1095588 [1095588, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0513 : sommaOk 1052709 [1052709, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0514 : sommaOk (-42879) [(-42879), 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0515 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0516 : sommaOk 55441905 [45282337, 10159568, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0517 : sommaOk 51259642 [41100074, 10159568, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0518 : sommaOk (-3806269) [(-3806269), 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0519 : sommaOk 375994 [375994, 0, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0520 : sommaOk 8756678 [8385181, 371497, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0521 : sommaOk 8151097 [7779600, 371497, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0522 : sommaOk (-605581) [(-605581), 0, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0523 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0524 : sommaOk 536668 [536668, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0525 : sommaOk 427950 [427950, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0526 : sommaOk (-108718) [(-108718), 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0527 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0528 : sommaOk 9536288 [8238696, 1297592, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0529 : sommaOk 9068699 [7771107, 1297592, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0530 : sommaOk (-467589) [(-467589), 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0531 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0532 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0533 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0534 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0535 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [RS] = somma di 4 righe -/
theorem r2_somme_0536 : sommaOk 2264718 [2264718, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [X] = somma di 4 righe -/
theorem r2_somme_0537 : sommaOk 2264718 [2264718, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [R] = somma di 4 righe -/
theorem r2_somme_0538 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [EP] = somma di 4 righe -/
theorem r2_somme_0539 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [RS] = somma di 4 righe -/
theorem r2_somme_0540 : sommaOk 1309096 [1309096, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [X] = somma di 4 righe -/
theorem r2_somme_0541 : sommaOk 1309096 [1309096, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [R] = somma di 4 righe -/
theorem r2_somme_0542 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [EP] = somma di 4 righe -/
theorem r2_somme_0543 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [RS] = somma di 11 righe -/
theorem r2_somme_0544 : sommaOk 100192387 [10681586, 532604, 10037256, 1095588, 55441905, 8756678, 536668, 9536288, 0, 2264718, 1309096] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [X] = somma di 11 righe -/
theorem r2_somme_0545 : sommaOk 94611947 [10508176, 532604, 10037256, 1052709, 51259642, 8151097, 427950, 9068699, 0, 2264718, 1309096] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [R] = somma di 11 righe -/
theorem r2_somme_0546 : sommaOk (-5084446) [(-53410), 0, 0, (-42879), (-3806269), (-605581), (-108718), (-467589), 0, 0, 0] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [EP] = somma di 11 righe -/
theorem r2_somme_0547 : sommaOk 495994 [120000, 0, 0, 0, 375994, 0, 0, 0, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0548 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0549 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0550 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0551 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0552 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0553 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0554 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0555 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [RS] = somma di 2 righe -/
theorem r2_somme_0556 : sommaOk 0 [0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [X] = somma di 2 righe -/
theorem r2_somme_0557 : sommaOk 0 [0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [R] = somma di 2 righe -/
theorem r2_somme_0558 : sommaOk 0 [0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [EP] = somma di 2 righe -/
theorem r2_somme_0559 : sommaOk 0 [0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0560 : sommaOk 6007598 [6007598, 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0561 : sommaOk 5839233 [5839233, 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0562 : sommaOk (-168365) [(-168365), 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0563 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0564 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0565 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0566 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0567 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [RS] = somma di 2 righe -/
theorem r2_somme_0568 : sommaOk 6007598 [6007598, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [X] = somma di 2 righe -/
theorem r2_somme_0569 : sommaOk 5839233 [5839233, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [R] = somma di 2 righe -/
theorem r2_somme_0570 : sommaOk (-168365) [(-168365), 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [EP] = somma di 2 righe -/
theorem r2_somme_0571 : sommaOk 0 [0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0572 : sommaOk 5522209 [2258274, 3263935, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0573 : sommaOk 5522209 [2258274, 3263935, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0574 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0575 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0576 : sommaOk 9986538 [1514440, 8472098, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0577 : sommaOk 9986538 [1514440, 8472098, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0578 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0579 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0580 : sommaOk 30152717 [30152717, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0581 : sommaOk 29652795 [29652795, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0582 : sommaOk (-499922) [(-499922), 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0583 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0584 : sommaOk 313933 [313933, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0585 : sommaOk 313933 [313933, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0586 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0587 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0588 : sommaOk 49662656 [49662656, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0589 : sommaOk 49028315 [49028315, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0590 : sommaOk (-609661) [(-609661), 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0591 : sommaOk 24680 [24680, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0592 : sommaOk 11347 [11347, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0593 : sommaOk 11347 [11347, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0594 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0595 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [RS] = somma di 6 righe -/
theorem r2_somme_0596 : sommaOk 95649400 [5522209, 9986538, 30152717, 313933, 49662656, 11347] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [X] = somma di 6 righe -/
theorem r2_somme_0597 : sommaOk 94515137 [5522209, 9986538, 29652795, 313933, 49028315, 11347] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [R] = somma di 6 righe -/
theorem r2_somme_0598 : sommaOk (-1109583) [0, 0, (-499922), 0, (-609661), 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [EP] = somma di 6 righe -/
theorem r2_somme_0599 : sommaOk 24680 [0, 0, 0, 0, 24680, 0] := by decide

/-- Q04 r154 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0600 : sommaOk 1154364 [0, 1154364, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0601 : sommaOk 1154364 [0, 1154364, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0602 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0603 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0604 : sommaOk 37506696 [31921096, 5585600, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0605 : sommaOk 36105882 [30520282, 5585600, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0606 : sommaOk (-1278814) [(-1278814), 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0607 : sommaOk 122000 [122000, 0, 0, 0] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [RS] = somma di 2 righe -/
theorem r2_somme_0608 : sommaOk 38661060 [1154364, 37506696] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [X] = somma di 2 righe -/
theorem r2_somme_0609 : sommaOk 37260246 [1154364, 36105882] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [R] = somma di 2 righe -/
theorem r2_somme_0610 : sommaOk (-1278814) [0, (-1278814)] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [EP] = somma di 2 righe -/
theorem r2_somme_0611 : sommaOk 122000 [0, 122000] := by decide

/-- Q04 r170 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0612 : sommaOk 30787934 [30558047, 229887, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0613 : sommaOk 29320579 [29090692, 229887, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0614 : sommaOk (-1467355) [(-1467355), 0, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0615 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0616 : sommaOk 2406423 [2406423, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0617 : sommaOk 2406423 [2406423, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0618 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0619 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [RS] = somma di 2 righe -/
theorem r2_somme_0620 : sommaOk 33194357 [30787934, 2406423] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [X] = somma di 2 righe -/
theorem r2_somme_0621 : sommaOk 31727002 [29320579, 2406423] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [R] = somma di 2 righe -/
theorem r2_somme_0622 : sommaOk (-1467355) [(-1467355), 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [EP] = somma di 2 righe -/
theorem r2_somme_0623 : sommaOk 0 [0, 0] := by decide

/-- Q04 r186 Totale programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0624 : sommaOk 5719502 [5719502, 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0625 : sommaOk 5710403 [5710403, 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0626 : sommaOk (-9099) [(-9099), 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0627 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [RS] = somma di 1 righe -/
theorem r2_somme_0628 : sommaOk 5719502 [5719502] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [X] = somma di 1 righe -/
theorem r2_somme_0629 : sommaOk 5710403 [5710403] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [R] = somma di 1 righe -/
theorem r2_somme_0630 : sommaOk (-9099) [(-9099)] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [EP] = somma di 1 righe -/
theorem r2_somme_0631 : sommaOk 0 [0] := by decide

/-- Q04 r196 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0632 : sommaOk 1875075 [376241, 1498834, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0633 : sommaOk 1767342 [268508, 1498834, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0634 : sommaOk (-107733) [(-107733), 0, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0635 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0636 : sommaOk 4248557 [1800695, 2447862, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0637 : sommaOk 4248557 [1800695, 2447862, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0638 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0639 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [RS] = somma di 2 righe -/
theorem r2_somme_0640 : sommaOk 6123632 [1875075, 4248557] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [X] = somma di 2 righe -/
theorem r2_somme_0641 : sommaOk 6015899 [1767342, 4248557] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [R] = somma di 2 righe -/
theorem r2_somme_0642 : sommaOk (-107733) [(-107733), 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [EP] = somma di 2 righe -/
theorem r2_somme_0643 : sommaOk 0 [0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0644 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0645 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0646 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0647 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0648 : sommaOk 26275613 [22589817, 3685796, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0649 : sommaOk 26258745 [22572949, 3685796, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0650 : sommaOk (-16868) [(-16868), 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0651 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0652 : sommaOk 220777745 [219613340, 1164405, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0653 : sommaOk 220777745 [219613340, 1164405, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0654 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0655 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0656 : sommaOk 2408109 [2408109, 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0657 : sommaOk 1804043 [1804043, 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0658 : sommaOk (-604066) [(-604066), 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0659 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0660 : sommaOk 13237049 [10993776, 2243273, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0661 : sommaOk 13135663 [10892390, 2243273, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0662 : sommaOk (-101386) [(-101386), 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0663 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0664 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0665 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0666 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0667 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0668 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0669 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0670 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0671 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0672 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0673 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0674 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0675 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [RS] = somma di 8 righe -/
theorem r2_somme_0676 : sommaOk 262698516 [0, 26275613, 220777745, 2408109, 13237049, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [X] = somma di 8 righe -/
theorem r2_somme_0677 : sommaOk 261976196 [0, 26258745, 220777745, 1804043, 13135663, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [R] = somma di 8 righe -/
theorem r2_somme_0678 : sommaOk (-722320) [0, (-16868), 0, (-604066), (-101386), 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [EP] = somma di 8 righe -/
theorem r2_somme_0679 : sommaOk 0 [0, 0, 0, 0, 0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0680 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0681 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0682 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0683 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0684 : sommaOk 28760328 [26760328, 2000000, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0685 : sommaOk 28760328 [26760328, 2000000, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0686 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0687 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0688 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0689 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0690 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0691 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0692 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0693 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0694 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0695 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0696 : sommaOk 66804597 [62644177, 4160420, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0697 : sommaOk 62921963 [59508718, 3413245, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0698 : sommaOk (-3135459) [(-3135459), 0, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0699 : sommaOk 747175 [0, 747175, 0, 0] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [RS] = somma di 5 righe -/
theorem r2_somme_0700 : sommaOk 95564925 [0, 28760328, 0, 0, 66804597] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [X] = somma di 5 righe -/
theorem r2_somme_0701 : sommaOk 91682291 [0, 28760328, 0, 0, 62921963] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [R] = somma di 5 righe -/
theorem r2_somme_0702 : sommaOk (-3135459) [0, 0, 0, 0, (-3135459)] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [EP] = somma di 5 righe -/
theorem r2_somme_0703 : sommaOk 747175 [0, 0, 0, 0, 747175] := by decide

/-- Q04 r298 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0704 : sommaOk 504374 [504374, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0705 : sommaOk 485622 [485622, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0706 : sommaOk (-18752) [(-18752), 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0707 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0708 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0709 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0710 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0711 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [RS] = somma di 2 righe -/
theorem r2_somme_0712 : sommaOk 504374 [504374, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [X] = somma di 2 righe -/
theorem r2_somme_0713 : sommaOk 485622 [485622, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [R] = somma di 2 righe -/
theorem r2_somme_0714 : sommaOk (-18752) [(-18752), 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [EP] = somma di 2 righe -/
theorem r2_somme_0715 : sommaOk 0 [0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0716 : sommaOk 14544438 [14544438, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0717 : sommaOk 14365675 [14365675, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0718 : sommaOk (-178763) [(-178763), 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0719 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0720 : sommaOk 3213859 [0, 3213859, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0721 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0722 : sommaOk (-2597929) [0, (-2597929), 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0723 : sommaOk 615930 [0, 615930, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0724 : sommaOk 2097617 [2097617, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0725 : sommaOk 1917487 [1917487, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0726 : sommaOk (-180130) [(-180130), 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0727 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0728 : sommaOk 6037540 [6037540, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0729 : sommaOk 5830456 [5830456, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0730 : sommaOk (-207084) [(-207084), 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0731 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0732 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0733 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0734 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0735 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0736 : sommaOk 5487932 [5487932, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0737 : sommaOk 5487932 [5487932, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0738 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0739 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0740 : sommaOk 3165496 [3165496, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0741 : sommaOk 2959281 [2959281, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0742 : sommaOk (-206215) [(-206215), 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0743 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0744 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0745 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0746 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0747 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0748 : sommaOk 4492380 [4492380, 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0749 : sommaOk 4360671 [4360671, 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0750 : sommaOk (-131709) [(-131709), 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0751 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [RS] = somma di 9 righe -/
theorem r2_somme_0752 : sommaOk 39039262 [14544438, 3213859, 2097617, 6037540, 0, 5487932, 3165496, 0, 4492380] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [X] = somma di 9 righe -/
theorem r2_somme_0753 : sommaOk 34921502 [14365675, 0, 1917487, 5830456, 0, 5487932, 2959281, 0, 4360671] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [R] = somma di 9 righe -/
theorem r2_somme_0754 : sommaOk (-3501830) [(-178763), (-2597929), (-180130), (-207084), 0, 0, (-206215), 0, (-131709)] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [EP] = somma di 9 righe -/
theorem r2_somme_0755 : sommaOk 615930 [0, 615930, 0, 0, 0, 0, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0756 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0757 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0758 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0759 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [RS] = somma di 1 righe -/
theorem r2_somme_0760 : sommaOk 0 [0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [X] = somma di 1 righe -/
theorem r2_somme_0761 : sommaOk 0 [0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [R] = somma di 1 righe -/
theorem r2_somme_0762 : sommaOk 0 [0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [EP] = somma di 1 righe -/
theorem r2_somme_0763 : sommaOk 0 [0] := by decide

/-- Q04 r382 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0764 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0765 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0766 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0767 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0768 : sommaOk 1564970 [1564970, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0769 : sommaOk 1377741 [1377741, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0770 : sommaOk (-187229) [(-187229), 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0771 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0772 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0773 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0774 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0775 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0776 : sommaOk 2878853 [2878853, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0777 : sommaOk 2870250 [2870250, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0778 : sommaOk (-8603) [(-8603), 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0779 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [RS] = somma di 4 righe -/
theorem r2_somme_0780 : sommaOk 4443823 [0, 1564970, 0, 2878853] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [X] = somma di 4 righe -/
theorem r2_somme_0781 : sommaOk 4247991 [0, 1377741, 0, 2870250] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [R] = somma di 4 righe -/
theorem r2_somme_0782 : sommaOk (-195832) [0, (-187229), 0, (-8603)] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [EP] = somma di 4 righe -/
theorem r2_somme_0783 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0784 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0785 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0786 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0787 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0788 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0789 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0790 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0791 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0792 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0793 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0794 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0795 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [RS] = somma di 3 righe -/
theorem r2_somme_0796 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [X] = somma di 3 righe -/
theorem r2_somme_0797 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [R] = somma di 3 righe -/
theorem r2_somme_0798 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [EP] = somma di 3 righe -/
theorem r2_somme_0799 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0800 : sommaOk 1590980 [1590980, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0801 : sommaOk 1590980 [1590980, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0802 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0803 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0804 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0805 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0806 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0807 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [RS] = somma di 2 righe -/
theorem r2_somme_0808 : sommaOk 1590980 [1590980, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [X] = somma di 2 righe -/
theorem r2_somme_0809 : sommaOk 1590980 [1590980, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [R] = somma di 2 righe -/
theorem r2_somme_0810 : sommaOk 0 [0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [EP] = somma di 2 righe -/
theorem r2_somme_0811 : sommaOk 0 [0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0812 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0813 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0814 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0815 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [RS] = somma di 1 righe -/
theorem r2_somme_0816 : sommaOk 0 [0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [X] = somma di 1 righe -/
theorem r2_somme_0817 : sommaOk 0 [0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [R] = somma di 1 righe -/
theorem r2_somme_0818 : sommaOk 0 [0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [EP] = somma di 1 righe -/
theorem r2_somme_0819 : sommaOk 0 [0] := by decide

/-- Q04 r458 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0820 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r458 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0821 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r458 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0822 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r458 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0823 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [RS] = somma di 1 righe -/
theorem r2_somme_0824 : sommaOk 0 [0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [X] = somma di 1 righe -/
theorem r2_somme_0825 : sommaOk 0 [0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [R] = somma di 1 righe -/
theorem r2_somme_0826 : sommaOk 0 [0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [EP] = somma di 1 righe -/
theorem r2_somme_0827 : sommaOk 0 [0] := by decide

/-- Q04 r468 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0828 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r468 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0829 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r468 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0830 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r468 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0831 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [RS] = somma di 1 righe -/
theorem r2_somme_0832 : sommaOk 0 [0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [X] = somma di 1 righe -/
theorem r2_somme_0833 : sommaOk 0 [0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [R] = somma di 1 righe -/
theorem r2_somme_0834 : sommaOk 0 [0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [EP] = somma di 1 righe -/
theorem r2_somme_0835 : sommaOk 0 [0] := by decide

/-- Q04 r476 Totale Programma 01 [RS] = somma di 2 righe -/
theorem r2_somme_0836 : sommaOk 0 [0, 0] := by decide

/-- Q04 r476 Totale Programma 01 [X] = somma di 2 righe -/
theorem r2_somme_0837 : sommaOk 0 [0, 0] := by decide

/-- Q04 r476 Totale Programma 01 [R] = somma di 2 righe -/
theorem r2_somme_0838 : sommaOk 0 [0, 0] := by decide

/-- Q04 r476 Totale Programma 01 [EP] = somma di 2 righe -/
theorem r2_somme_0839 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [RS] = somma di 2 righe -/
theorem r2_somme_0840 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [X] = somma di 2 righe -/
theorem r2_somme_0841 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [R] = somma di 2 righe -/
theorem r2_somme_0842 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [EP] = somma di 2 righe -/
theorem r2_somme_0843 : sommaOk 0 [0, 0] := by decide

/-- Q04 r485 Totale Programma 03 [RS] = somma di 3 righe -/
theorem r2_somme_0844 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r485 Totale Programma 03 [X] = somma di 3 righe -/
theorem r2_somme_0845 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r485 Totale Programma 03 [R] = somma di 3 righe -/
theorem r2_somme_0846 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r485 Totale Programma 03 [EP] = somma di 3 righe -/
theorem r2_somme_0847 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r487 TOTALE MISSIONE 20 [RS] = somma di 3 righe -/
theorem r2_somme_0848 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r487 TOTALE MISSIONE 20 [X] = somma di 3 righe -/
theorem r2_somme_0849 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r487 TOTALE MISSIONE 20 [R] = somma di 3 righe -/
theorem r2_somme_0850 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r487 TOTALE MISSIONE 20 [EP] = somma di 3 righe -/
theorem r2_somme_0851 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r492 Totale Programma 01 [RS] = somma di 1 righe -/
theorem r2_somme_0852 : sommaOk 0 [0] := by decide

/-- Q04 r492 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0853 : sommaOk 0 [0] := by decide

/-- Q04 r492 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0854 : sommaOk 0 [0] := by decide

/-- Q04 r492 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0855 : sommaOk 0 [0] := by decide

/-- Q04 r495 Totale Programma 02 [RS] = somma di 1 righe -/
theorem r2_somme_0856 : sommaOk 0 [0] := by decide

/-- Q04 r495 Totale Programma 02 [X] = somma di 1 righe -/
theorem r2_somme_0857 : sommaOk 0 [0] := by decide

/-- Q04 r495 Totale Programma 02 [R] = somma di 1 righe -/
theorem r2_somme_0858 : sommaOk 0 [0] := by decide

/-- Q04 r495 Totale Programma 02 [EP] = somma di 1 righe -/
theorem r2_somme_0859 : sommaOk 0 [0] := by decide

/-- Q04 r497 TOTALE MISSIONE 50 [RS] = somma di 2 righe -/
theorem r2_somme_0860 : sommaOk 0 [0, 0] := by decide

/-- Q04 r497 TOTALE MISSIONE 50 [X] = somma di 2 righe -/
theorem r2_somme_0861 : sommaOk 0 [0, 0] := by decide

/-- Q04 r497 TOTALE MISSIONE 50 [R] = somma di 2 righe -/
theorem r2_somme_0862 : sommaOk 0 [0, 0] := by decide

/-- Q04 r497 TOTALE MISSIONE 50 [EP] = somma di 2 righe -/
theorem r2_somme_0863 : sommaOk 0 [0, 0] := by decide

/-- Q04 r503 Totale Programma 01 [RS] = somma di 2 righe -/
theorem r2_somme_0864 : sommaOk 0 [0, 0] := by decide

/-- Q04 r503 Totale Programma 01 [X] = somma di 2 righe -/
theorem r2_somme_0865 : sommaOk 0 [0, 0] := by decide

/-- Q04 r503 Totale Programma 01 [R] = somma di 2 righe -/
theorem r2_somme_0866 : sommaOk 0 [0, 0] := by decide

/-- Q04 r503 Totale Programma 01 [EP] = somma di 2 righe -/
theorem r2_somme_0867 : sommaOk 0 [0, 0] := by decide

/-- Q04 r505 TOTALE MISSIONE 60 [RS] = somma di 1 righe -/
theorem r2_somme_0868 : sommaOk 0 [0] := by decide

/-- Q04 r505 TOTALE MISSIONE 60 [X] = somma di 1 righe -/
theorem r2_somme_0869 : sommaOk 0 [0] := by decide

/-- Q04 r505 TOTALE MISSIONE 60 [R] = somma di 1 righe -/
theorem r2_somme_0870 : sommaOk 0 [0] := by decide

/-- Q04 r505 TOTALE MISSIONE 60 [EP] = somma di 1 righe -/
theorem r2_somme_0871 : sommaOk 0 [0] := by decide

/-- Q04 r510 Totale Programma 01 [RS] = somma di 1 righe -/
theorem r2_somme_0872 : sommaOk 70884048 [70884048] := by decide

/-- Q04 r510 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0873 : sommaOk 47827797 [47827797] := by decide

/-- Q04 r510 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0874 : sommaOk (-685405) [(-685405)] := by decide

/-- Q04 r510 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0875 : sommaOk 22370846 [22370846] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [RS] = somma di 1 righe -/
theorem r2_somme_0876 : sommaOk 70884048 [70884048] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [X] = somma di 1 righe -/
theorem r2_somme_0877 : sommaOk 47827797 [47827797] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [R] = somma di 1 righe -/
theorem r2_somme_0878 : sommaOk (-685405) [(-685405)] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [EP] = somma di 1 righe -/
theorem r2_somme_0879 : sommaOk 22370846 [22370846] := by decide

/-- Q05 r13 TOTALE TITOLI [RS] = somma di 6 righe -/
theorem r2_somme_0880 : sommaOk 760273864 [638440826, 50948990, 0, 0, 0, 70884048] := by decide

/-- Q05 r13 TOTALE TITOLI [X] = somma di 6 righe -/
theorem r2_somme_0881 : sommaOk 718412246 [623596493, 46987956, 0, 0, 0, 47827797] := by decide

/-- Q05 r13 TOTALE TITOLI [R] = somma di 6 righe -/
theorem r2_somme_0882 : sommaOk (-17484993) [(-14201659), (-2597929), 0, 0, 0, (-685405)] := by decide

/-- Q05 r13 TOTALE TITOLI [EP] = somma di 6 righe -/
theorem r2_somme_0883 : sommaOk 24376625 [642674, 1363105, 0, 0, 0, 22370846] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0884 : sommaOk 760273864 [760273864] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0885 : sommaOk 718412246 [718412246] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0886 : sommaOk (-17484993) [(-17484993)] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0887 : sommaOk 24376625 [24376625] := by decide

/-- Q06 r30 TOTALE MISSIONI [RS] = somma di 23 righe -/
theorem r2_somme_0888 : sommaOk 760273864 [100192387, 0, 6007598, 95649400, 38661060, 33194357, 5719502, 6123632, 262698516, 95564925, 504374, 39039262, 0, 4443823, 0, 1590980, 0, 0, 0, 0, 0, 0, 70884048] := by decide

/-- Q06 r30 TOTALE MISSIONI [X] = somma di 23 righe -/
theorem r2_somme_0889 : sommaOk 718412246 [94611947, 0, 5839233, 94515137, 37260246, 31727002, 5710403, 6015899, 261976196, 91682291, 485622, 34921502, 0, 4247991, 0, 1590980, 0, 0, 0, 0, 0, 0, 47827797] := by decide

/-- Q06 r30 TOTALE MISSIONI [R] = somma di 23 righe -/
theorem r2_somme_0890 : sommaOk (-17484993) [(-5084446), 0, (-168365), (-1109583), (-1278814), (-1467355), (-9099), (-107733), (-722320), (-3135459), (-18752), (-3501830), 0, (-195832), 0, 0, 0, 0, 0, 0, 0, 0, (-685405)] := by decide

/-- Q06 r30 TOTALE MISSIONI [EP] = somma di 23 righe -/
theorem r2_somme_0891 : sommaOk 24376625 [495994, 0, 0, 24680, 122000, 0, 0, 0, 0, 747175, 0, 615930, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 22370846] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0892 : sommaOk 760273864 [760273864] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0893 : sommaOk 718412246 [718412246] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0894 : sommaOk (-17484993) [(-17484993)] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0895 : sommaOk 24376625 [24376625] := by decide

/-- Titolo 1 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0896 : concorda 1251060283 1251060283 := by decide

/-- Titolo 1 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0897 : concorda 885544571 885544571 := by decide

/-- Titolo 1 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0898 : concorda (-38217765) (-38217765) := by decide

/-- Titolo 1 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0899 : concorda 327297947 327297947 := by decide

/-- Titolo 2 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0900 : concorda 130844279 130844279 := by decide

/-- Titolo 2 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0901 : concorda 75778205 75778205 := by decide

/-- Titolo 2 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0902 : concorda (-1660439) (-1660439) := by decide

/-- Titolo 2 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0903 : concorda 53405635 53405635 := by decide

/-- Titolo 3 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0904 : concorda 655125717 655125717 := by decide

/-- Titolo 3 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0905 : concorda 198223931 198223931 := by decide

/-- Titolo 3 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0906 : concorda (-53949488) (-53949488) := by decide

/-- Titolo 3 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0907 : concorda 402952298 402952298 := by decide

/-- Titolo 4 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0908 : concorda 370161165 370161165 := by decide

/-- Titolo 4 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0909 : concorda 189287329 189287329 := by decide

/-- Titolo 4 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0910 : concorda (-2285766) (-2285766) := by decide

/-- Titolo 4 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0911 : concorda 178588070 178588070 := by decide

/-- Titolo 5 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0912 : concorda 66505933 66505933 := by decide

/-- Titolo 5 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0913 : concorda 12821390 12821390 := by decide

/-- Titolo 5 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0914 : concorda (-39308114) (-39308114) := by decide

/-- Titolo 5 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0915 : concorda 14376429 14376429 := by decide

/-- Titolo 6 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0916 : concorda 15000000 15000000 := by decide

/-- Titolo 6 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0917 : concorda 15000000 15000000 := by decide

/-- Titolo 6 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0918 : concorda 0 0 := by decide

/-- Titolo 6 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0919 : concorda 0 0 := by decide

/-- Titolo 7 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0920 : concorda 0 0 := by decide

/-- Titolo 7 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0921 : concorda 0 0 := by decide

/-- Titolo 7 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0922 : concorda 0 0 := by decide

/-- Titolo 7 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0923 : concorda 0 0 := by decide

/-- Titolo 9 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0924 : concorda 10594314 10594314 := by decide

/-- Titolo 9 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0925 : concorda 6724256 6724256 := by decide

/-- Titolo 9 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0926 : concorda (-855005) (-855005) := by decide

/-- Titolo 9 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0927 : concorda 3015053 3015053 := by decide

/-- Missione 01 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0928 : concorda 100192387 100192387 := by decide

/-- Missione 01 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0929 : concorda 94611947 94611947 := by decide

/-- Missione 01 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0930 : concorda (-5084446) (-5084446) := by decide

/-- Missione 01 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0931 : concorda 495994 495994 := by decide

/-- Missione 02 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0932 : concorda 0 0 := by decide

/-- Missione 02 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0933 : concorda 0 0 := by decide

/-- Missione 02 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0934 : concorda 0 0 := by decide

/-- Missione 02 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0935 : concorda 0 0 := by decide

/-- Missione 03 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0936 : concorda 6007598 6007598 := by decide

/-- Missione 03 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0937 : concorda 5839233 5839233 := by decide

/-- Missione 03 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0938 : concorda (-168365) (-168365) := by decide

/-- Missione 03 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0939 : concorda 0 0 := by decide

/-- Missione 04 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0940 : concorda 95649400 95649400 := by decide

/-- Missione 04 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0941 : concorda 94515137 94515137 := by decide

/-- Missione 04 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0942 : concorda (-1109583) (-1109583) := by decide

/-- Missione 04 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0943 : concorda 24680 24680 := by decide

/-- Missione 05 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0944 : concorda 38661060 38661060 := by decide

/-- Missione 05 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0945 : concorda 37260246 37260246 := by decide

/-- Missione 05 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0946 : concorda (-1278814) (-1278814) := by decide

/-- Missione 05 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0947 : concorda 122000 122000 := by decide

/-- Missione 06 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0948 : concorda 33194357 33194357 := by decide

/-- Missione 06 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0949 : concorda 31727002 31727002 := by decide

/-- Missione 06 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0950 : concorda (-1467355) (-1467355) := by decide

/-- Missione 06 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0951 : concorda 0 0 := by decide

/-- Missione 07 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0952 : concorda 5719502 5719502 := by decide

/-- Missione 07 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0953 : concorda 5710403 5710403 := by decide

/-- Missione 07 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0954 : concorda (-9099) (-9099) := by decide

/-- Missione 07 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0955 : concorda 0 0 := by decide

/-- Missione 08 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0956 : concorda 6123632 6123632 := by decide

/-- Missione 08 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0957 : concorda 6015899 6015899 := by decide

/-- Missione 08 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0958 : concorda (-107733) (-107733) := by decide

/-- Missione 08 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0959 : concorda 0 0 := by decide

/-- Missione 09 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0960 : concorda 262698516 262698516 := by decide

/-- Missione 09 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0961 : concorda 261976196 261976196 := by decide

/-- Missione 09 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0962 : concorda (-722320) (-722320) := by decide

/-- Missione 09 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0963 : concorda 0 0 := by decide

/-- Missione 10 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0964 : concorda 95564925 95564925 := by decide

/-- Missione 10 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0965 : concorda 91682291 91682291 := by decide

/-- Missione 10 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0966 : concorda (-3135459) (-3135459) := by decide

/-- Missione 10 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0967 : concorda 747175 747175 := by decide

/-- Missione 11 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0968 : concorda 504374 504374 := by decide

/-- Missione 11 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0969 : concorda 485622 485622 := by decide

/-- Missione 11 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0970 : concorda (-18752) (-18752) := by decide

/-- Missione 11 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0971 : concorda 0 0 := by decide

/-- Missione 12 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0972 : concorda 39039262 39039262 := by decide

/-- Missione 12 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0973 : concorda 34921502 34921502 := by decide

/-- Missione 12 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0974 : concorda (-3501830) (-3501830) := by decide

/-- Missione 12 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0975 : concorda 615930 615930 := by decide

/-- Missione 13 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0976 : concorda 0 0 := by decide

/-- Missione 13 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0977 : concorda 0 0 := by decide

/-- Missione 13 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0978 : concorda 0 0 := by decide

/-- Missione 13 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0979 : concorda 0 0 := by decide

/-- Missione 14 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0980 : concorda 4443823 4443823 := by decide

/-- Missione 14 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0981 : concorda 4247991 4247991 := by decide

/-- Missione 14 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0982 : concorda (-195832) (-195832) := by decide

/-- Missione 14 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0983 : concorda 0 0 := by decide

/-- Missione 15 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0984 : concorda 0 0 := by decide

/-- Missione 15 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0985 : concorda 0 0 := by decide

/-- Missione 15 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0986 : concorda 0 0 := by decide

/-- Missione 15 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0987 : concorda 0 0 := by decide

/-- Missione 16 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0988 : concorda 1590980 1590980 := by decide

/-- Missione 16 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0989 : concorda 1590980 1590980 := by decide

/-- Missione 16 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0990 : concorda 0 0 := by decide

/-- Missione 16 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0991 : concorda 0 0 := by decide

/-- Missione 17 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0992 : concorda 0 0 := by decide

/-- Missione 17 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0993 : concorda 0 0 := by decide

/-- Missione 17 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0994 : concorda 0 0 := by decide

/-- Missione 17 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0995 : concorda 0 0 := by decide

/-- Missione 18 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0996 : concorda 0 0 := by decide

/-- Missione 18 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0997 : concorda 0 0 := by decide

/-- Missione 18 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0998 : concorda 0 0 := by decide

/-- Missione 18 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0999 : concorda 0 0 := by decide

/-- Missione 19 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1000 : concorda 0 0 := by decide

/-- Missione 19 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1001 : concorda 0 0 := by decide

/-- Missione 19 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1002 : concorda 0 0 := by decide

/-- Missione 19 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1003 : concorda 0 0 := by decide

/-- Missione 20 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1004 : concorda 0 0 := by decide

/-- Missione 20 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1005 : concorda 0 0 := by decide

/-- Missione 20 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1006 : concorda 0 0 := by decide

/-- Missione 20 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1007 : concorda 0 0 := by decide

/-- Missione 50 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1008 : concorda 0 0 := by decide

/-- Missione 50 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1009 : concorda 0 0 := by decide

/-- Missione 50 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1010 : concorda 0 0 := by decide

/-- Missione 50 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1011 : concorda 0 0 := by decide

/-- Missione 60 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1012 : concorda 0 0 := by decide

/-- Missione 60 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1013 : concorda 0 0 := by decide

/-- Missione 60 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1014 : concorda 0 0 := by decide

/-- Missione 60 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1015 : concorda 0 0 := by decide

/-- Missione 99 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1016 : concorda 70884048 70884048 := by decide

/-- Missione 99 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1017 : concorda 47827797 47827797 := by decide

/-- Missione 99 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1018 : concorda (-685405) (-685405) := by decide

/-- Missione 99 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1019 : concorda 22370846 22370846 := by decide

/-- Titolo 1 spese [RS]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1020 : concorda 638440826 638440826 := by decide

/-- Titolo 1 spese [X]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1021 : concorda 623596493 623596493 := by decide

/-- Titolo 1 spese [R]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1022 : concorda (-14201659) (-14201659) := by decide

/-- Titolo 1 spese [EP]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1023 : concorda 642674 642674 := by decide

/-- Titolo 2 spese [RS]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1024 : concorda 50948990 50948990 := by decide

/-- Titolo 2 spese [X]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1025 : concorda 46987956 46987956 := by decide

/-- Titolo 2 spese [R]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1026 : concorda (-2597929) (-2597929) := by decide

/-- Titolo 2 spese [EP]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1027 : concorda 1363105 1363105 := by decide

/-- Titolo 3 spese [RS]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1028 : concorda 0 0 := by decide

/-- Titolo 3 spese [X]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1029 : concorda 0 0 := by decide

/-- Titolo 3 spese [R]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1030 : concorda 0 0 := by decide

/-- Titolo 3 spese [EP]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1031 : concorda 0 0 := by decide

/-- Titolo 4 spese [RS]: Q05 = somma Q04 (67 programmi) -/
theorem r5_q05_q04_1032 : concorda 0 0 := by decide

/-- Titolo 4 spese [X]: Q05 = somma Q04 (67 programmi) -/
theorem r5_q05_q04_1033 : concorda 0 0 := by decide

/-- Titolo 4 spese [R]: Q05 = somma Q04 (67 programmi) -/
theorem r5_q05_q04_1034 : concorda 0 0 := by decide

/-- Titolo 4 spese [EP]: Q05 = somma Q04 (67 programmi) -/
theorem r5_q05_q04_1035 : concorda 0 0 := by decide

/-- Titolo 5 spese [RS]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1036 : concorda 0 0 := by decide

/-- Titolo 5 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1037 : concorda 0 0 := by decide

/-- Titolo 5 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1038 : concorda 0 0 := by decide

/-- Titolo 5 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1039 : concorda 0 0 := by decide

/-- Titolo 7 spese [RS]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1040 : concorda 70884048 70884048 := by decide

/-- Titolo 7 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1041 : concorda 47827797 47827797 := by decide

/-- Titolo 7 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1042 : concorda (-685405) (-685405) := by decide

/-- Titolo 7 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1043 : concorda 22370846 22370846 := by decide

/-- Q14 riscossioni: totale = residui + competenza -/
theorem r6_cassa_1044 : concorda 6980131381 6980131381 := by decide

/-- Q14 pagamenti: totale = residui + competenza -/
theorem r6_cassa_1045 : concorda 6534966774 6534966774 := by decide

/-- Q14 residui attivi: totale = residui + competenza -/
theorem r6_cassa_1046 : concorda 2289482002 2289482002 := by decide

/-- Q14 residui passivi: totale = residui + competenza -/
theorem r6_cassa_1047 : concorda 849191853 849191853 := by decide

/-- Q14 saldo di cassa = fondo iniziale + riscossioni - pagamenti -/
theorem r6_cassa_1048 : Cassa.ok ⟨1225359117, 6980131381, 6534966774, 1670523724⟩ := by decide

/-- Q14 fondo di cassa al 31/12 = saldo - pagamenti per azioni esecutive -/
theorem r6_cassa_1049 : concorda 1670523724 1670523724 := by decide

/-- Q14 risultato (A) = fondo cassa + residui attivi - residui passivi - FPV correnti - FPV capitale -/
theorem r7_risultato_1050 : Risultato.ok ⟨1670523724, 2289482002, 849191853, 134173479, 753933855, 2222706539⟩ := by decide

/-- Q14 parte accantonata (B) = somma di 5 fondi -/
theorem r8_composizione_1051 : concorda 891069774 891069774 := by decide

/-- Q14 parte vincolata (C) = somma di 5 vincoli -/
theorem r8_composizione_1052 : concorda 1217099428 1217099428 := by decide

/-- VIOLAZIONE. Q14 ripartizione della parte vincolata (corrente/capitale) non compilata -/
theorem violazione_n_non_compilato_1053 : ¬ almeno 0 1 := by decide

/-- Q14 parte disponibile E = A - B - C - D -/
theorem r8_composizione_1054 : Composizione.ok ⟨2222706539, 891069774, 1217099428, 43389830, 71147507⟩ := by decide

/-- Riscossioni in c/residui: Q14 = Q03 -/
theorem r9_q14_q03_1055 : concorda 1383379682 1383379682 := by decide

/-- Residui attivi da esercizi precedenti: Q14 = Q03 (EP) -/
theorem r9_q14_q03_1056 : concorda 979635432 979635432 := by decide

/-- Pagamenti in c/residui: Q14 = Q05 -/
theorem r9_q14_q05_1057 : concorda 718412246 718412246 := by decide

/-- Residui passivi da esercizi precedenti: Q14 = Q05 (EP) -/
theorem r9_q14_q05_1058 : concorda 24376625 24376625 := by decide

/-- Riscossioni totali: Q14 = Q07 incassi dell'esercizio -/
theorem r10_q14_q07_1059 : concorda 6980131381 6980131381 := by decide

/-- Pagamenti totali: Q14 = Q07 pagamenti dell'esercizio -/
theorem r10_q14_q07_1060 : concorda 6534966774 6534966774 := by decide

/-- Saldo di cassa al 31/12: Q14 = Q07 (fondo di cassa, prima delle azioni esecutive) -/
theorem r10_q14_q07_1061 : concorda 1670523724 1670523724 := by decide

/-- Fondo di cassa iniziale: Q14 = Q07 -/
theorem r10_q14_q07_1062 : concorda 1225359117 1225359117 := by decide

/-- Q07 entrate finali (accertamenti) = Titoli 1-5 -/
theorem r11_q07_1063 : concorda 5983630344 5983630344 := by decide

/-- Q07 entrate dell'esercizio (accertamenti) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1064 : concorda 6906598269 6906598269 := by decide

/-- Q07 totale complessivo entrate (accertamenti) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1065 : concorda 8176012573 8176012573 := by decide

/-- Q07 totale a pareggio entrate (accertamenti) = complessivo + disavanzo -/
theorem r11_q07_1066 : concorda 8176012573 8176012573 := by decide

/-- Q07 entrate finali (incassi) = Titoli 1-5 -/
theorem r11_q07_1067 : concorda 6042441838 6042441838 := by decide

/-- Q07 entrate dell'esercizio (incassi) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1068 : concorda 6980131381 6980131381 := by decide

/-- Q07 totale complessivo entrate (incassi) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1069 : concorda 8205490498 8205490498 := by decide

/-- Q07 totale a pareggio entrate (incassi) = complessivo + disavanzo -/
theorem r11_q07_1070 : concorda 8205490498 8205490498 := by decide

/-- Q07 spese finali (impegni) = Titoli 1-3 + FPV -/
theorem r11_q07_1071 : concorda 6614000824 6614000824 := by decide

/-- Q07 spese dell'esercizio (impegni) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1072 : concorda 7529477090 7529477090 := by decide

/-- Q07 totale complessivo spese (impegni) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1073 : concorda 7529477090 7529477090 := by decide

/-- Q07 totale a pareggio spese (impegni) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1074 : concorda 8176012573 8176012573 := by decide

/-- Q07 spese finali (pagamenti) = Titoli 1-3 + FPV -/
theorem r11_q07_1075 : concorda 5643320882 5643320882 := by decide

/-- Q07 spese dell'esercizio (pagamenti) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1076 : concorda 6534966774 6534966774 := by decide

/-- Q07 totale complessivo spese (pagamenti) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1077 : concorda 6534966774 6534966774 := by decide

/-- Q07 totale a pareggio spese (pagamenti) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1078 : concorda 8205490498 8205490498 := by decide

/-- Q07 pareggio: totale entrate = totale spese (competenza) -/
theorem r11_q07_1079 : concorda 8176012573 8176012573 := by decide

/-- Q07 pareggio: totale incassi = totale pagamenti (cassa) -/
theorem r11_q07_1080 : concorda 8205490498 8205490498 := by decide

/-- Q08 G = A - AA + B + C - D - DD - E - F -/
theorem r12_equilibri_1081 : concorda 237055132 237055132 := by decide

/-- Q08 O = G + H + I - L + M -/
theorem r12_equilibri_1082 : concorda 321091936 321091936 := by decide

/-- Q08 Z = P + Q + R - C - I - S1 - S2 - T + L - M - U - UU - V + E -/
theorem r12_equilibri_1083 : concorda 325443547 325443547 := by decide

/-- Q08 W = O + Z + S1 + S2 + T - X1 - X2 - Y -/
theorem r12_equilibri_1084 : concorda 646535483 646535483 := by decide

/-- Q08 equilibrio di parte corrente O >= 0 (art. 162 TUEL) -/
theorem r12_equilibri_1085 : almeno 321091936 0 := by decide

/-- Q08 equilibrio finale W >= 0 -/
theorem r12_equilibri_1086 : almeno 646535483 0 := by decide

/-- Riconciliazione (informativa): Q08 W = Q07 avanzo di competenza -/
theorem i12_q07_q08_1087 : concorda 646535483 646535483 := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1088 : RigaFCDE.totaleOk (⟨612856111, 327297947, 940154058, 345621985, 377517612⟩ : RigaFCDE) := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1089 : RigaFCDE.minimoRispettato (⟨612856111, 327297947, 940154058, 345621985, 377517612⟩ : RigaFCDE) := by decide

/-- Q18 r5 Imposte, tasse e proventi assimilati non accertati per cassa: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1090 : RigaFCDE.totaleOk (⟨612856111, 327297947, 940154058, 345621985, 377517612⟩ : RigaFCDE) := by decide

/-- Q18 r5 Imposte, tasse e proventi assimilati non accertati per cassa: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1091 : RigaFCDE.minimoRispettato (⟨612856111, 327297947, 940154058, 345621985, 377517612⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1092 : RigaFCDE.totaleOk (⟨612856111, 327297947, 940154058, 345621985, 377517612⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1093 : RigaFCDE.minimoRispettato (⟨612856111, 327297947, 940154058, 345621985, 377517612⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1094 : RigaFCDE.totaleOk (⟨176576236, 57668024, 234244260, 23531154, 24486971⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1095 : RigaFCDE.minimoRispettato (⟨176576236, 57668024, 234244260, 23531154, 24486971⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : totale residui (c) = (a) + (b) -/
theorem r13_fcde_1096 : RigaFCDE.totaleOk (⟨97486098, 334022571, 431508669, 403629354, 428685683⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1097 : RigaFCDE.minimoRispettato (⟨97486098, 334022571, 431508669, 403629354, 428685683⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1098 : RigaFCDE.totaleOk (⟨312621121, 402952298, 715573419, 427160508, 453172654⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1099 : RigaFCDE.minimoRispettato (⟨312621121, 402952298, 715573419, 427160508, 453172654⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1100 : RigaFCDE.totaleOk (⟨1302843932, 976620379, 2279464311, 772782493, 830690266⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1101 : RigaFCDE.minimoRispettato (⟨1302843932, 976620379, 2279464311, 772782493, 830690266⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1102 : RigaFCDE.totaleOk (⟨1221750015, 798032309, 2019782324, 772782493, 830690266⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1103 : RigaFCDE.minimoRispettato (⟨1221750015, 798032309, 2019782324, 772782493, 830690266⟩ : RigaFCDE) := by decide

/-- FCDE: Q18 totale generale (e) = Q14 parte accantonata FCDE -/
theorem r13_fcde_1104 : concorda 830690266 830690266 := by decide

/-- Fondo cassa iniziale 2018 = fondo cassa finale 2017 -/
theorem r14_continuita_1105 : concorda 1225359117 1225359117 := by decide

/-- Residui attivi al 1/1/2018 (Q03 RS) = residui attivi al 31/12/2017 (Q14) -/
theorem r14_continuita_1106 : concorda 2499291691 2499291691 := by decide

/-- Residui passivi al 1/1/2018 (Q05 RS) = residui passivi al 31/12/2017 (Q14) -/
theorem r14_continuita_1107 : concorda 760273864 760273864 := by decide

/-- FPV di parte corrente in entrata 2018 = FPV corrente in spesa 2017 -/
theorem r14_continuita_1108 : concorda 165834502 165834502 := by decide

/-- FPV in c/capitale in entrata 2018 = FPV capitale + FPV attivita' finanziarie in spesa 2017 -/
theorem r14_continuita_1109 : concorda 493364571 493364571 := by decide

end Cuneo2018
end BilanciComuni
