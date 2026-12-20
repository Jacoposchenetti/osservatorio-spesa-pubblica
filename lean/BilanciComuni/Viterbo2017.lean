import BilanciComuni.Regole

/-! Controlli sul rendiconto 2017 del comune Viterbo (codice ente 3120910580).
File generato da scripts/gen_lean.py: non modificare a mano. -/

namespace BilanciComuni
namespace Viterbo2017

/-- Q02 r9 Imposte tasse e proventi assimilati: EP = RS - RR + R -/
theorem r1_residui_0000 : RigaResidui.coerente ⟨2228435027, 744140702, 55828941, 1540123266⟩ := by decide

/-- Q02 r10 Compartecipazioni di tributi: EP = RS - RR + R -/
theorem r1_residui_0001 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r11 Fondi perequativi da Amministrazioni Centrali: EP = RS - RR + R -/
theorem r1_residui_0002 : RigaResidui.coerente ⟨56952435, 38907711, 0, 18044724⟩ := by decide

/-- Q02 r12 Fondi perequativi dalla Regione o Provincia autonoma: EP = RS - RR + R -/
theorem r1_residui_0003 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r13 Totale TITOLO 1: EP = RS - RR + R -/
theorem r1_residui_0004 : RigaResidui.coerente ⟨2285387462, 783048413, 55828941, 1558167990⟩ := by decide

/-- Q02 r15 Trasferimenti correnti da Amministrazioni pubbliche: EP = RS - RR + R -/
theorem r1_residui_0005 : RigaResidui.coerente ⟨309661597, 149148010, 427629, 160941216⟩ := by decide

/-- Q02 r16 Trasferimenti correnti da Famiglie: EP = RS - RR + R -/
theorem r1_residui_0006 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r17 Trasferimenti correnti da Imprese: EP = RS - RR + R -/
theorem r1_residui_0007 : RigaResidui.coerente ⟨9978800, 0, 0, 9978800⟩ := by decide

/-- Q02 r18 Trasferimenti correnti da Istituzioni Sociali Private: EP = RS - RR + R -/
theorem r1_residui_0008 : RigaResidui.coerente ⟨2498135, 1358135, (-200000), 940000⟩ := by decide

/-- Q02 r19 Trasferimenti correnti dall'Unione Europea e dal Resto del Mondo: EP = RS - RR + R -/
theorem r1_residui_0009 : RigaResidui.coerente ⟨33773549, 33773549, 0, 0⟩ := by decide

/-- Q02 r20 Totale TITOLO 2: EP = RS - RR + R -/
theorem r1_residui_0010 : RigaResidui.coerente ⟨355912081, 184279694, 227629, 171860016⟩ := by decide

/-- Q02 r22 Vendita di beni e servizi e proventi derivanti dalla gestione dei beni: EP = RS - RR + R -/
theorem r1_residui_0011 : RigaResidui.coerente ⟨1052311064, 72100263, 3612474, 983823275⟩ := by decide

/-- Q02 r23 Proventi derivanti dall'attività di controllo e repressione delle irre: EP = RS - RR + R -/
theorem r1_residui_0012 : RigaResidui.coerente ⟨545570537, 54107269, 59670073, 551133341⟩ := by decide

/-- Q02 r24 Interessi attivi: EP = RS - RR + R -/
theorem r1_residui_0013 : RigaResidui.coerente ⟨13834, 13834, 0, 0⟩ := by decide

/-- Q02 r25 Altre entrate da redditi da capitale: EP = RS - RR + R -/
theorem r1_residui_0014 : RigaResidui.coerente ⟨11810008, 0, 0, 11810008⟩ := by decide

/-- Q02 r26 Rimborsi e altre entrate correnti: EP = RS - RR + R -/
theorem r1_residui_0015 : RigaResidui.coerente ⟨561103424, 27431611, (-5332440), 528339373⟩ := by decide

/-- Q02 r27 Totale TITOLO 3: EP = RS - RR + R -/
theorem r1_residui_0016 : RigaResidui.coerente ⟨2170808867, 153652977, 57950107, 2075105997⟩ := by decide

/-- Q02 r29 Tributi in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0017 : RigaResidui.coerente ⟨101863, 96851, (-4942), 70⟩ := by decide

/-- Q02 r30 Contributi agli investimenti: EP = RS - RR + R -/
theorem r1_residui_0018 : RigaResidui.coerente ⟨341423957, 125024695, 0, 216399262⟩ := by decide

/-- Q02 r31 Altri trasferimenti in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0019 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r32 Entrate da alienazione di beni materiali e immateriali: EP = RS - RR + R -/
theorem r1_residui_0020 : RigaResidui.coerente ⟨44216678, 5421131, (-139750), 38655797⟩ := by decide

/-- Q02 r33 Altre entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0021 : RigaResidui.coerente ⟨43005737, 37260652, (-2674851), 3070234⟩ := by decide

/-- Q02 r34 Totale TITOLO 4: EP = RS - RR + R -/
theorem r1_residui_0022 : RigaResidui.coerente ⟨428748235, 167803329, (-2819543), 258125363⟩ := by decide

/-- Q02 r36 Alienazione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0023 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r37 Riscossione di crediti di breve termine: EP = RS - RR + R -/
theorem r1_residui_0024 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r38 Riscossione di crediti di medio e lungo termine: EP = RS - RR + R -/
theorem r1_residui_0025 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r39 Altre entrate per riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0026 : RigaResidui.coerente ⟨189197043, 22339438, (-19348844), 147508761⟩ := by decide

/-- Q02 r40 Totale TITOLO 5: EP = RS - RR + R -/
theorem r1_residui_0027 : RigaResidui.coerente ⟨189197043, 22339438, (-19348844), 147508761⟩ := by decide

/-- Q02 r42 Emissione di titoli obbligazionari: EP = RS - RR + R -/
theorem r1_residui_0028 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r43 Accensione Prestiti a breve termine: EP = RS - RR + R -/
theorem r1_residui_0029 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r44 Accensione Mutui e altri finanziamenti a medio lungo termine: EP = RS - RR + R -/
theorem r1_residui_0030 : RigaResidui.coerente ⟨609525669, 252642803, 0, 356882866⟩ := by decide

/-- Q02 r45 Altre forme di indebitamento: EP = RS - RR + R -/
theorem r1_residui_0031 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r46 Totale TITOLO 6: EP = RS - RR + R -/
theorem r1_residui_0032 : RigaResidui.coerente ⟨609525669, 252642803, 0, 356882866⟩ := by decide

/-- Q02 r48 Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0033 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r49 Totale TITOLO 7: EP = RS - RR + R -/
theorem r1_residui_0034 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r51 Entrate per partite di giro: EP = RS - RR + R -/
theorem r1_residui_0035 : RigaResidui.coerente ⟨642112, 368827, (-119156), 154129⟩ := by decide

/-- Q02 r52 Entrate per conto terzi: EP = RS - RR + R -/
theorem r1_residui_0036 : RigaResidui.coerente ⟨117919834, 21484743, 0, 96435091⟩ := by decide

/-- Q02 r53 Totale TITOLO 9: EP = RS - RR + R -/
theorem r1_residui_0037 : RigaResidui.coerente ⟨118561946, 21853570, (-119156), 96589220⟩ := by decide

/-- Q02 r55 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0038 : RigaResidui.coerente ⟨6158141303, 1585620224, 91719134, 4664240213⟩ := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0039 : RigaResidui.coerente ⟨6158141303, 1585620224, 91719134, 4664240213⟩ := by decide

/-- Q03 r9 TITOLO 1 - Entrate correnti di natura tributaria, contributiva e pereq: EP = RS - RR + R -/
theorem r1_residui_0040 : RigaResidui.coerente ⟨2285387462, 783048413, 55828941, 1558167990⟩ := by decide

/-- Q03 r10 TITOLO 2 - Trasferimenti correnti: EP = RS - RR + R -/
theorem r1_residui_0041 : RigaResidui.coerente ⟨355912081, 184279694, 227629, 171860016⟩ := by decide

/-- Q03 r11 TITOLO 3 - Entrate extratributarie: EP = RS - RR + R -/
theorem r1_residui_0042 : RigaResidui.coerente ⟨2170808867, 153652977, 57950107, 2075105997⟩ := by decide

/-- Q03 r12 TITOLO 4 - Entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0043 : RigaResidui.coerente ⟨428748235, 167803329, (-2819543), 258125363⟩ := by decide

/-- Q03 r13 TITOLO 5 - Entrate da riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0044 : RigaResidui.coerente ⟨189197043, 22339438, (-19348844), 147508761⟩ := by decide

/-- Q03 r14 TITOLO 6 - Accensione prestiti: EP = RS - RR + R -/
theorem r1_residui_0045 : RigaResidui.coerente ⟨609525669, 252642803, 0, 356882866⟩ := by decide

/-- Q03 r15 TITOLO 7 - Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0046 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r16 TITOLO 9 - Entrate per conto terzi e partite di giro: EP = RS - RR + R -/
theorem r1_residui_0047 : RigaResidui.coerente ⟨118561946, 21853570, (-119156), 96589220⟩ := by decide

/-- Q03 r17 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0048 : RigaResidui.coerente ⟨6158141303, 1585620224, 91719134, 4664240213⟩ := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0049 : RigaResidui.coerente ⟨6158141303, 1585620224, 91719134, 4664240213⟩ := by decide

/-- Q04 r8 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0050 : RigaResidui.coerente ⟨25116730, 7081329, (-14945493), 3089908⟩ := by decide

/-- Q04 r9 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0051 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r10 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0052 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r11 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0053 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r12 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0054 : RigaResidui.coerente ⟨25116730, 7081329, (-14945493), 3089908⟩ := by decide

/-- Q04 r14 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0055 : RigaResidui.coerente ⟨3654092, 2365670, (-881504), 406918⟩ := by decide

/-- Q04 r15 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0056 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r16 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0057 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r17 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0058 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r18 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0059 : RigaResidui.coerente ⟨3654092, 2365670, (-881504), 406918⟩ := by decide

/-- Q04 r20 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0060 : RigaResidui.coerente ⟨12312849, 9441244, (-749160), 2122445⟩ := by decide

/-- Q04 r21 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0061 : RigaResidui.coerente ⟨1618630, 1488852, (-44500), 85278⟩ := by decide

/-- Q04 r22 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0062 : RigaResidui.coerente ⟨189197043, 169848199, (-19348844), 0⟩ := by decide

/-- Q04 r23 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0063 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r24 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0064 : RigaResidui.coerente ⟨203128522, 180778295, (-20142504), 2207723⟩ := by decide

/-- Q04 r26 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0065 : RigaResidui.coerente ⟨120097975, 15681653, (-325816), 104090506⟩ := by decide

/-- Q04 r27 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0066 : RigaResidui.coerente ⟨450000, 450000, 0, 0⟩ := by decide

/-- Q04 r28 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0067 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r29 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0068 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r30 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0069 : RigaResidui.coerente ⟨120547975, 16131653, (-325816), 104090506⟩ := by decide

/-- Q04 r32 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0070 : RigaResidui.coerente ⟨136832657, 7470807, (-1130362), 128231488⟩ := by decide

/-- Q04 r33 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0071 : RigaResidui.coerente ⟨9599803, 7153431, (-914278), 1532094⟩ := by decide

/-- Q04 r34 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0072 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r35 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0073 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r36 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0074 : RigaResidui.coerente ⟨146432460, 14624238, (-2044640), 129763582⟩ := by decide

/-- Q04 r38 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0075 : RigaResidui.coerente ⟨71672856, 29091359, (-3261386), 39320111⟩ := by decide

/-- Q04 r39 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0076 : RigaResidui.coerente ⟨17448297, 14344019, (-241432), 2862846⟩ := by decide

/-- Q04 r40 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0077 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r41 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0078 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r42 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0079 : RigaResidui.coerente ⟨89121153, 43435378, (-3502818), 42182957⟩ := by decide

/-- Q04 r44 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0080 : RigaResidui.coerente ⟨8808553, 6632152, (-345647), 1830754⟩ := by decide

/-- Q04 r45 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0081 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r46 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0082 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r47 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0083 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r48 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0084 : RigaResidui.coerente ⟨8808553, 6632152, (-345647), 1830754⟩ := by decide

/-- Q04 r50 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0085 : RigaResidui.coerente ⟨2341366, 1723756, (-230166), 387444⟩ := by decide

/-- Q04 r51 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0086 : RigaResidui.coerente ⟨141975, 141975, 0, 0⟩ := by decide

/-- Q04 r52 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0087 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r53 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0088 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r54 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0089 : RigaResidui.coerente ⟨2483341, 1865731, (-230166), 387444⟩ := by decide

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
theorem r1_residui_0095 : RigaResidui.coerente ⟨4608861, 2279139, (-391005), 1938717⟩ := by decide

/-- Q04 r63 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0096 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r64 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0097 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r65 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0098 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r66 Totale Programma 10: EP = RS - PR + R -/
theorem r1_residui_0099 : RigaResidui.coerente ⟨4608861, 2279139, (-391005), 1938717⟩ := by decide

/-- Q04 r68 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0100 : RigaResidui.coerente ⟨43596319, 17076453, (-13386961), 13132905⟩ := by decide

/-- Q04 r69 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0101 : RigaResidui.coerente ⟨75360, 0, (-75360), 0⟩ := by decide

/-- Q04 r70 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0102 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r71 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0103 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r72 Totale Programma 11: EP = RS - PR + R -/
theorem r1_residui_0104 : RigaResidui.coerente ⟨43671679, 17076453, (-13462321), 13132905⟩ := by decide

/-- Q04 r74 TOTALE MISSIONE 01: EP = RS - PR + R -/
theorem r1_residui_0105 : RigaResidui.coerente ⟨647573366, 292270038, (-56271914), 299031414⟩ := by decide

/-- Q04 r78 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0106 : RigaResidui.coerente ⟨8826810, 0, 0, 8826810⟩ := by decide

/-- Q04 r79 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0107 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r80 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0108 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r81 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0109 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r82 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0110 : RigaResidui.coerente ⟨8826810, 0, 0, 8826810⟩ := by decide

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
theorem r1_residui_0116 : RigaResidui.coerente ⟨8826810, 0, 0, 8826810⟩ := by decide

/-- Q04 r94 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0117 : RigaResidui.coerente ⟨42096148, 10763790, (-5170050), 26162308⟩ := by decide

/-- Q04 r95 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0118 : RigaResidui.coerente ⟨1553384, 1553384, 0, 0⟩ := by decide

/-- Q04 r96 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0119 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r97 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0120 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r98 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0121 : RigaResidui.coerente ⟨43649532, 12317174, (-5170050), 26162308⟩ := by decide

/-- Q04 r100 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0122 : RigaResidui.coerente ⟨543860, 0, 0, 543860⟩ := by decide

/-- Q04 r101 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0123 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r102 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0124 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r103 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0125 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r104 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0126 : RigaResidui.coerente ⟨543860, 0, 0, 543860⟩ := by decide

/-- Q04 r106 TOTALE MISSIONE 03: EP = RS - PR + R -/
theorem r1_residui_0127 : RigaResidui.coerente ⟨44193392, 12317174, (-5170050), 26706168⟩ := by decide

/-- Q04 r110 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0128 : RigaResidui.coerente ⟨15183820, 7297375, (-247744), 7638701⟩ := by decide

/-- Q04 r111 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0129 : RigaResidui.coerente ⟨46426772, 1583361, 0, 44843411⟩ := by decide

/-- Q04 r112 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0130 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r113 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0131 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r114 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0132 : RigaResidui.coerente ⟨61610592, 8880736, (-247744), 52482112⟩ := by decide

/-- Q04 r116 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0133 : RigaResidui.coerente ⟨43016640, 22513921, (-958248), 19544471⟩ := by decide

/-- Q04 r117 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0134 : RigaResidui.coerente ⟨6952007, 6917306, 0, 34701⟩ := by decide

/-- Q04 r118 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0135 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r119 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0136 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r120 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0137 : RigaResidui.coerente ⟨49968647, 29431227, (-958248), 19579172⟩ := by decide

/-- Q04 r122 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0138 : RigaResidui.coerente ⟨2000000, 0, 0, 2000000⟩ := by decide

/-- Q04 r123 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0139 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r124 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0140 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r125 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0141 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r126 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0142 : RigaResidui.coerente ⟨2000000, 0, 0, 2000000⟩ := by decide

/-- Q04 r128 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0143 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r129 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0144 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r130 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0145 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r131 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0146 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r132 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0147 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r134 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0148 : RigaResidui.coerente ⟨32350890, 21966699, (-2942138), 7442053⟩ := by decide

/-- Q04 r135 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0149 : RigaResidui.coerente ⟨350000, 350000, 0, 0⟩ := by decide

/-- Q04 r136 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0150 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r137 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0151 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r138 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0152 : RigaResidui.coerente ⟨32700890, 22316699, (-2942138), 7442053⟩ := by decide

/-- Q04 r140 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0153 : RigaResidui.coerente ⟨4619594, 4264722, 0, 354872⟩ := by decide

/-- Q04 r141 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0154 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r142 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0155 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r143 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0156 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r144 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0157 : RigaResidui.coerente ⟨4619594, 4264722, 0, 354872⟩ := by decide

/-- Q04 r146 TOTALE MISSIONE 04: EP = RS - PR + R -/
theorem r1_residui_0158 : RigaResidui.coerente ⟨150899723, 64893384, (-4148130), 81858209⟩ := by decide

/-- Q04 r150 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0159 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r151 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0160 : RigaResidui.coerente ⟨91438552, 87403452, 0, 4035100⟩ := by decide

/-- Q04 r152 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0161 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r153 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0162 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r154 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0163 : RigaResidui.coerente ⟨91438552, 87403452, 0, 4035100⟩ := by decide

/-- Q04 r156 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0164 : RigaResidui.coerente ⟨39622023, 31704310, (-685578), 7232135⟩ := by decide

/-- Q04 r157 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0165 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r158 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0166 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r159 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0167 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r160 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0168 : RigaResidui.coerente ⟨39622023, 31704310, (-685578), 7232135⟩ := by decide

/-- Q04 r162 TOTALE MISSIONE 05: EP = RS - PR + R -/
theorem r1_residui_0169 : RigaResidui.coerente ⟨131060575, 119107762, (-685578), 11267235⟩ := by decide

/-- Q04 r166 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0170 : RigaResidui.coerente ⟨21647440, 3796671, (-87391), 17763378⟩ := by decide

/-- Q04 r167 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0171 : RigaResidui.coerente ⟨7269396, 7154844, 0, 114552⟩ := by decide

/-- Q04 r168 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0172 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r169 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0173 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r170 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0174 : RigaResidui.coerente ⟨28916836, 10951515, (-87391), 17877930⟩ := by decide

/-- Q04 r172 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0175 : RigaResidui.coerente ⟨4426448, 2725334, (-135614), 1565500⟩ := by decide

/-- Q04 r173 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0176 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r174 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0177 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r175 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0178 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r176 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0179 : RigaResidui.coerente ⟨4426448, 2725334, (-135614), 1565500⟩ := by decide

/-- Q04 r178 TOTALE MISSIONE 06: EP = RS - PR + R -/
theorem r1_residui_0180 : RigaResidui.coerente ⟨33343284, 13676849, (-223005), 19443430⟩ := by decide

/-- Q04 r182 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0181 : RigaResidui.coerente ⟨21050847, 15081876, (-476324), 5492647⟩ := by decide

/-- Q04 r183 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0182 : RigaResidui.coerente ⟨8701125, 2913940, 0, 5787185⟩ := by decide

/-- Q04 r184 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0183 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r185 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0184 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r186 Totale programma 01: EP = RS - PR + R -/
theorem r1_residui_0185 : RigaResidui.coerente ⟨29751972, 17995816, (-476324), 11279832⟩ := by decide

/-- Q04 r188 TOTALE MISSIONE 07: EP = RS - PR + R -/
theorem r1_residui_0186 : RigaResidui.coerente ⟨29751972, 17995816, (-476324), 11279832⟩ := by decide

/-- Q04 r192 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0187 : RigaResidui.coerente ⟨2774149, 1889667, (-287578), 596904⟩ := by decide

/-- Q04 r193 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0188 : RigaResidui.coerente ⟨1006324, 879444, 0, 126880⟩ := by decide

/-- Q04 r194 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0189 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r195 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0190 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r196 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0191 : RigaResidui.coerente ⟨3780473, 2769111, (-287578), 723784⟩ := by decide

/-- Q04 r198 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0192 : RigaResidui.coerente ⟨3948443, 1457889, (-1165730), 1324824⟩ := by decide

/-- Q04 r199 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0193 : RigaResidui.coerente ⟨144200, 0, 0, 144200⟩ := by decide

/-- Q04 r200 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0194 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r201 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0195 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r202 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0196 : RigaResidui.coerente ⟨4092643, 1457889, (-1165730), 1469024⟩ := by decide

/-- Q04 r204 TOTALE MISSIONE 08: EP = RS - PR + R -/
theorem r1_residui_0197 : RigaResidui.coerente ⟨7873116, 4227000, (-1453308), 2192808⟩ := by decide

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
theorem r1_residui_0203 : RigaResidui.coerente ⟨66419157, 41869880, (-229736), 24319541⟩ := by decide

/-- Q04 r215 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0204 : RigaResidui.coerente ⟨2826899, 2826899, 0, 0⟩ := by decide

/-- Q04 r216 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0205 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r217 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0206 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r218 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0207 : RigaResidui.coerente ⟨69246056, 44696779, (-229736), 24319541⟩ := by decide

/-- Q04 r220 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0208 : RigaResidui.coerente ⟨191058726, 163647793, (-1085849), 26325084⟩ := by decide

/-- Q04 r221 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0209 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r222 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0210 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r223 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0211 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r224 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0212 : RigaResidui.coerente ⟨191058726, 163647793, (-1085849), 26325084⟩ := by decide

/-- Q04 r226 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0213 : RigaResidui.coerente ⟨20155003, 157563, 0, 19997440⟩ := by decide

/-- Q04 r227 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0214 : RigaResidui.coerente ⟨6954034, 935790, 0, 6018244⟩ := by decide

/-- Q04 r228 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0215 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r229 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0216 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r230 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0217 : RigaResidui.coerente ⟨27109037, 1093353, 0, 26015684⟩ := by decide

/-- Q04 r232 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0218 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r233 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0219 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r234 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0220 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r235 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0221 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r236 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0222 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r238 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0223 : RigaResidui.coerente ⟨4580763, 3585925, (-27992), 966846⟩ := by decide

/-- Q04 r239 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0224 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r240 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0225 : RigaResidui.coerente ⟨96000, 0, (-96000), 0⟩ := by decide

/-- Q04 r241 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0226 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r242 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0227 : RigaResidui.coerente ⟨4676763, 3585925, (-123992), 966846⟩ := by decide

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
theorem r1_residui_0238 : RigaResidui.coerente ⟨292090582, 213023850, (-1439577), 77627155⟩ := by decide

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
theorem r1_residui_0244 : RigaResidui.coerente ⟨118298217, 115298217, 0, 3000000⟩ := by decide

/-- Q04 r267 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0245 : RigaResidui.coerente ⟨164139, 0, 0, 164139⟩ := by decide

/-- Q04 r268 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0246 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r269 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0247 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r270 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0248 : RigaResidui.coerente ⟨118462356, 115298217, 0, 3164139⟩ := by decide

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
theorem r1_residui_0259 : RigaResidui.coerente ⟨96097274, 90338911, (-430481), 5327882⟩ := by decide

/-- Q04 r285 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0260 : RigaResidui.coerente ⟨66469968, 59238152, (-36431), 7195385⟩ := by decide

/-- Q04 r286 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0261 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r287 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0262 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r288 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0263 : RigaResidui.coerente ⟨162567242, 149577063, (-466912), 12523267⟩ := by decide

/-- Q04 r290 TOTALE MISSIONE 10: EP = RS - PR + R -/
theorem r1_residui_0264 : RigaResidui.coerente ⟨281029598, 264875280, (-466912), 15687406⟩ := by decide

/-- Q04 r294 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0265 : RigaResidui.coerente ⟨1210188, 1044112, (-89116), 76960⟩ := by decide

/-- Q04 r295 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0266 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r296 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0267 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r297 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0268 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r298 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0269 : RigaResidui.coerente ⟨1210188, 1044112, (-89116), 76960⟩ := by decide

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
theorem r1_residui_0275 : RigaResidui.coerente ⟨1210188, 1044112, (-89116), 76960⟩ := by decide

/-- Q04 r310 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0276 : RigaResidui.coerente ⟨42618287, 23922653, (-8823337), 9872297⟩ := by decide

/-- Q04 r311 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0277 : RigaResidui.coerente ⟨585381, 400000, 0, 185381⟩ := by decide

/-- Q04 r312 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0278 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r313 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0279 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r314 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0280 : RigaResidui.coerente ⟨43203668, 24322653, (-8823337), 10057678⟩ := by decide

/-- Q04 r316 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0281 : RigaResidui.coerente ⟨156783809, 55018739, (-6301757), 95463313⟩ := by decide

/-- Q04 r317 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0282 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r318 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0283 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r319 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0284 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r320 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0285 : RigaResidui.coerente ⟨156783809, 55018739, (-6301757), 95463313⟩ := by decide

/-- Q04 r322 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0286 : RigaResidui.coerente ⟨176592814, 149267926, (-8198085), 19126803⟩ := by decide

/-- Q04 r323 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0287 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r324 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0288 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r325 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0289 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r326 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0290 : RigaResidui.coerente ⟨176592814, 149267926, (-8198085), 19126803⟩ := by decide

/-- Q04 r328 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0291 : RigaResidui.coerente ⟨41990993, 36916940, (-681251), 4392802⟩ := by decide

/-- Q04 r329 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0292 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r330 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0293 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r331 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0294 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r332 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0295 : RigaResidui.coerente ⟨41990993, 36916940, (-681251), 4392802⟩ := by decide

/-- Q04 r334 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0296 : RigaResidui.coerente ⟨19348856, 1904724, (-9595132), 7849000⟩ := by decide

/-- Q04 r335 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0297 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r336 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0298 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r337 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0299 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r338 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0300 : RigaResidui.coerente ⟨19348856, 1904724, (-9595132), 7849000⟩ := by decide

/-- Q04 r340 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0301 : RigaResidui.coerente ⟨31550878, 2236624, (-14474520), 14839734⟩ := by decide

/-- Q04 r341 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0302 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r342 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0303 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r343 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0304 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r344 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0305 : RigaResidui.coerente ⟨31550878, 2236624, (-14474520), 14839734⟩ := by decide

/-- Q04 r346 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0306 : RigaResidui.coerente ⟨46096201, 8249111, (-4381969), 33465121⟩ := by decide

/-- Q04 r347 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0307 : RigaResidui.coerente ⟨1505784, 1505784, 0, 0⟩ := by decide

/-- Q04 r348 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0308 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r349 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0309 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r350 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0310 : RigaResidui.coerente ⟨47601985, 9754895, (-4381969), 33465121⟩ := by decide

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
theorem r1_residui_0316 : RigaResidui.coerente ⟨15104364, 7836634, (-551153), 6716577⟩ := by decide

/-- Q04 r359 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0317 : RigaResidui.coerente ⟨9293048, 8172806, (-115000), 1005242⟩ := by decide

/-- Q04 r360 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0318 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r361 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0319 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r362 Totale Programma 09: EP = RS - PR + R -/
theorem r1_residui_0320 : RigaResidui.coerente ⟨24397412, 16009440, (-666153), 7721819⟩ := by decide

/-- Q04 r364 TOTALE MISSIONE 12: EP = RS - PR + R -/
theorem r1_residui_0321 : RigaResidui.coerente ⟨541470415, 295431941, (-53122204), 192916270⟩ := by decide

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
theorem r1_residui_0333 : RigaResidui.coerente ⟨13892375, 5351682, (-507907), 8032786⟩ := by decide

/-- Q04 r385 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0334 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r386 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0335 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r387 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0336 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r388 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0337 : RigaResidui.coerente ⟨13892375, 5351682, (-507907), 8032786⟩ := by decide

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
theorem r1_residui_0343 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r397 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0344 : RigaResidui.coerente ⟨605120, 605120, 0, 0⟩ := by decide

/-- Q04 r398 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0345 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r399 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0346 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r400 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0347 : RigaResidui.coerente ⟨605120, 605120, 0, 0⟩ := by decide

/-- Q04 r402 TOTALE MISSIONE 14: EP = RS - PR + R -/
theorem r1_residui_0348 : RigaResidui.coerente ⟨14497495, 5956802, (-507907), 8032786⟩ := by decide

/-- Q04 r406 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0349 : RigaResidui.coerente ⟨1160570, 1160570, 0, 0⟩ := by decide

/-- Q04 r407 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0350 : RigaResidui.coerente ⟨127500, 0, 0, 127500⟩ := by decide

/-- Q04 r408 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0351 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r409 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0352 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r410 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0353 : RigaResidui.coerente ⟨1288070, 1160570, 0, 127500⟩ := by decide

/-- Q04 r412 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0354 : RigaResidui.coerente ⟨2000000, 0, 0, 2000000⟩ := by decide

/-- Q04 r413 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0355 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r414 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0356 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r415 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0357 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r416 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0358 : RigaResidui.coerente ⟨2000000, 0, 0, 2000000⟩ := by decide

/-- Q04 r418 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0359 : RigaResidui.coerente ⟨28900, 28900, 0, 0⟩ := by decide

/-- Q04 r419 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0360 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r420 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0361 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r421 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0362 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r422 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0363 : RigaResidui.coerente ⟨28900, 28900, 0, 0⟩ := by decide

/-- Q04 r424 TOTALE MISSIONE 15: EP = RS - PR + R -/
theorem r1_residui_0364 : RigaResidui.coerente ⟨3316970, 1189470, 0, 2127500⟩ := by decide

/-- Q04 r428 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0365 : RigaResidui.coerente ⟨3244741, 2019731, (-67486), 1157524⟩ := by decide

/-- Q04 r429 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0366 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r430 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0367 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r431 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0368 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r432 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0369 : RigaResidui.coerente ⟨3244741, 2019731, (-67486), 1157524⟩ := by decide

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
theorem r1_residui_0375 : RigaResidui.coerente ⟨3244741, 2019731, (-67486), 1157524⟩ := by decide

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
theorem r1_residui_0414 : RigaResidui.coerente ⟨400730336, 23642577, (-448751), 376639008⟩ := by decide

/-- Q04 r510 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0415 : RigaResidui.coerente ⟨400730336, 23642577, (-448751), 376639008⟩ := by decide

/-- Q04 r512 TOTALE MISSIONE 99: EP = RS - PR + R -/
theorem r1_residui_0416 : RigaResidui.coerente ⟨400730336, 23642577, (-448751), 376639008⟩ := by decide

/-- Q04 r516 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0417 : RigaResidui.coerente ⟨2591112563, 1331671786, (-124570262), 1134870515⟩ := by decide

/-- Q04 r520 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0418 : RigaResidui.coerente ⟨2591112563, 1331671786, (-124570262), 1134870515⟩ := by decide

/-- Q05 r7 TITOLO 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0419 : RigaResidui.coerente ⟨1719381486, 932162451, (-103249666), 683969369⟩ := by decide

/-- Q05 r8 TITOLO 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0420 : RigaResidui.coerente ⟨281707698, 206018559, (-1427001), 74262138⟩ := by decide

/-- Q05 r9 TITOLO 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0421 : RigaResidui.coerente ⟨189293043, 169848199, (-19444844), 0⟩ := by decide

/-- Q05 r10 TITOLO 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0422 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r11 TITOLO 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0423 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r12 TITOLO 7 - Uscite per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0424 : RigaResidui.coerente ⟨400730336, 23642577, (-448751), 376639008⟩ := by decide

/-- Q05 r13 TOTALE TITOLI: EP = RS - PR + R -/
theorem r1_residui_0425 : RigaResidui.coerente ⟨2591112563, 1331671786, (-124570262), 1134870515⟩ := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0426 : RigaResidui.coerente ⟨2591112563, 1331671786, (-124570262), 1134870515⟩ := by decide

/-- Q06 r7 MISSIONE 01 - Servizi istituzionali e generali, di gestione: EP = RS - PR + R -/
theorem r1_residui_0427 : RigaResidui.coerente ⟨647573366, 292270038, (-56271914), 299031414⟩ := by decide

/-- Q06 r8 MISSIONE 02 - Giustizia: EP = RS - PR + R -/
theorem r1_residui_0428 : RigaResidui.coerente ⟨8826810, 0, 0, 8826810⟩ := by decide

/-- Q06 r9 MISSIONE 03 - Ordine pubblico e sicurezza: EP = RS - PR + R -/
theorem r1_residui_0429 : RigaResidui.coerente ⟨44193392, 12317174, (-5170050), 26706168⟩ := by decide

/-- Q06 r10 MISSIONE 04 - Istruzione e diritto allo studio: EP = RS - PR + R -/
theorem r1_residui_0430 : RigaResidui.coerente ⟨150899723, 64893384, (-4148130), 81858209⟩ := by decide

/-- Q06 r11 MISSIONE 05 - Tutela e valorizzazione dei beni e delle attività cultur: EP = RS - PR + R -/
theorem r1_residui_0431 : RigaResidui.coerente ⟨131060575, 119107762, (-685578), 11267235⟩ := by decide

/-- Q06 r12 MISSIONE 06 - Politiche giovanili, sport e tempo libero: EP = RS - PR + R -/
theorem r1_residui_0432 : RigaResidui.coerente ⟨33343284, 13676849, (-223005), 19443430⟩ := by decide

/-- Q06 r13 MISSIONE 07 - Turismo: EP = RS - PR + R -/
theorem r1_residui_0433 : RigaResidui.coerente ⟨29751972, 17995816, (-476324), 11279832⟩ := by decide

/-- Q06 r14 MISSIONE 08 - Assetto del territorio ed edilizia abitativa: EP = RS - PR + R -/
theorem r1_residui_0434 : RigaResidui.coerente ⟨7873116, 4227000, (-1453308), 2192808⟩ := by decide

/-- Q06 r15 MISSIONE 09 - Sviluppo sostenibile e tutela del territorio e dell'ambi: EP = RS - PR + R -/
theorem r1_residui_0435 : RigaResidui.coerente ⟨292090582, 213023850, (-1439577), 77627155⟩ := by decide

/-- Q06 r16 MISSIONE 10 - Trasporti e diritto alla mobilità: EP = RS - PR + R -/
theorem r1_residui_0436 : RigaResidui.coerente ⟨281029598, 264875280, (-466912), 15687406⟩ := by decide

/-- Q06 r17 MISSIONE 11 - Soccorso civile: EP = RS - PR + R -/
theorem r1_residui_0437 : RigaResidui.coerente ⟨1210188, 1044112, (-89116), 76960⟩ := by decide

/-- Q06 r18 MISSIONE 12 - Diritti sociali, politiche sociali e famiglia: EP = RS - PR + R -/
theorem r1_residui_0438 : RigaResidui.coerente ⟨541470415, 295431941, (-53122204), 192916270⟩ := by decide

/-- Q06 r19 MISSIONE 13 - Tutela della salute: EP = RS - PR + R -/
theorem r1_residui_0439 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r20 MISSIONE 14 - Sviluppo economico e competitività: EP = RS - PR + R -/
theorem r1_residui_0440 : RigaResidui.coerente ⟨14497495, 5956802, (-507907), 8032786⟩ := by decide

/-- Q06 r21 MISSIONE 15 - Politiche per il lavoro e la formazione professionale: EP = RS - PR + R -/
theorem r1_residui_0441 : RigaResidui.coerente ⟨3316970, 1189470, 0, 2127500⟩ := by decide

/-- Q06 r22 MISSIONE 16 - Agricoltura, politiche agroalimentari e pesca: EP = RS - PR + R -/
theorem r1_residui_0442 : RigaResidui.coerente ⟨3244741, 2019731, (-67486), 1157524⟩ := by decide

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
theorem r1_residui_0449 : RigaResidui.coerente ⟨400730336, 23642577, (-448751), 376639008⟩ := by decide

/-- Q06 r30 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0450 : RigaResidui.coerente ⟨2591112563, 1331671786, (-124570262), 1134870515⟩ := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0451 : RigaResidui.coerente ⟨2591112563, 1331671786, (-124570262), 1134870515⟩ := by decide

/-- Q02 r13 Totale TITOLO 1 [RS] = somma di 4 righe -/
theorem r2_somme_0452 : sommaOk 2285387462 [2228435027, 0, 56952435, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [X] = somma di 4 righe -/
theorem r2_somme_0453 : sommaOk 783048413 [744140702, 0, 38907711, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [R] = somma di 4 righe -/
theorem r2_somme_0454 : sommaOk 55828941 [55828941, 0, 0, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [EP] = somma di 4 righe -/
theorem r2_somme_0455 : sommaOk 1558167990 [1540123266, 0, 18044724, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [RS] = somma di 5 righe -/
theorem r2_somme_0456 : sommaOk 355912081 [309661597, 0, 9978800, 2498135, 33773549] := by decide

/-- Q02 r20 Totale TITOLO 2 [X] = somma di 5 righe -/
theorem r2_somme_0457 : sommaOk 184279694 [149148010, 0, 0, 1358135, 33773549] := by decide

/-- Q02 r20 Totale TITOLO 2 [R] = somma di 5 righe -/
theorem r2_somme_0458 : sommaOk 227629 [427629, 0, 0, (-200000), 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [EP] = somma di 5 righe -/
theorem r2_somme_0459 : sommaOk 171860016 [160941216, 0, 9978800, 940000, 0] := by decide

/-- Q02 r27 Totale TITOLO 3 [RS] = somma di 5 righe -/
theorem r2_somme_0460 : sommaOk 2170808867 [1052311064, 545570537, 13834, 11810008, 561103424] := by decide

/-- Q02 r27 Totale TITOLO 3 [X] = somma di 5 righe -/
theorem r2_somme_0461 : sommaOk 153652977 [72100263, 54107269, 13834, 0, 27431611] := by decide

/-- Q02 r27 Totale TITOLO 3 [R] = somma di 5 righe -/
theorem r2_somme_0462 : sommaOk 57950107 [3612474, 59670073, 0, 0, (-5332440)] := by decide

/-- Q02 r27 Totale TITOLO 3 [EP] = somma di 5 righe -/
theorem r2_somme_0463 : sommaOk 2075105997 [983823275, 551133341, 0, 11810008, 528339373] := by decide

/-- Q02 r34 Totale TITOLO 4 [RS] = somma di 5 righe -/
theorem r2_somme_0464 : sommaOk 428748235 [101863, 341423957, 0, 44216678, 43005737] := by decide

/-- Q02 r34 Totale TITOLO 4 [X] = somma di 5 righe -/
theorem r2_somme_0465 : sommaOk 167803329 [96851, 125024695, 0, 5421131, 37260652] := by decide

/-- Q02 r34 Totale TITOLO 4 [R] = somma di 5 righe -/
theorem r2_somme_0466 : sommaOk (-2819543) [(-4942), 0, 0, (-139750), (-2674851)] := by decide

/-- Q02 r34 Totale TITOLO 4 [EP] = somma di 5 righe -/
theorem r2_somme_0467 : sommaOk 258125363 [70, 216399262, 0, 38655797, 3070234] := by decide

/-- Q02 r40 Totale TITOLO 5 [RS] = somma di 4 righe -/
theorem r2_somme_0468 : sommaOk 189197043 [0, 0, 0, 189197043] := by decide

/-- Q02 r40 Totale TITOLO 5 [X] = somma di 4 righe -/
theorem r2_somme_0469 : sommaOk 22339438 [0, 0, 0, 22339438] := by decide

/-- Q02 r40 Totale TITOLO 5 [R] = somma di 4 righe -/
theorem r2_somme_0470 : sommaOk (-19348844) [0, 0, 0, (-19348844)] := by decide

/-- Q02 r40 Totale TITOLO 5 [EP] = somma di 4 righe -/
theorem r2_somme_0471 : sommaOk 147508761 [0, 0, 0, 147508761] := by decide

/-- Q02 r46 Totale TITOLO 6 [RS] = somma di 4 righe -/
theorem r2_somme_0472 : sommaOk 609525669 [0, 0, 609525669, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [X] = somma di 4 righe -/
theorem r2_somme_0473 : sommaOk 252642803 [0, 0, 252642803, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [R] = somma di 4 righe -/
theorem r2_somme_0474 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [EP] = somma di 4 righe -/
theorem r2_somme_0475 : sommaOk 356882866 [0, 0, 356882866, 0] := by decide

/-- Q02 r49 Totale TITOLO 7 [RS] = somma di 1 righe -/
theorem r2_somme_0476 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [X] = somma di 1 righe -/
theorem r2_somme_0477 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [R] = somma di 1 righe -/
theorem r2_somme_0478 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [EP] = somma di 1 righe -/
theorem r2_somme_0479 : sommaOk 0 [0] := by decide

/-- Q02 r53 Totale TITOLO 9 [RS] = somma di 2 righe -/
theorem r2_somme_0480 : sommaOk 118561946 [642112, 117919834] := by decide

/-- Q02 r53 Totale TITOLO 9 [X] = somma di 2 righe -/
theorem r2_somme_0481 : sommaOk 21853570 [368827, 21484743] := by decide

/-- Q02 r53 Totale TITOLO 9 [R] = somma di 2 righe -/
theorem r2_somme_0482 : sommaOk (-119156) [(-119156), 0] := by decide

/-- Q02 r53 Totale TITOLO 9 [EP] = somma di 2 righe -/
theorem r2_somme_0483 : sommaOk 96589220 [154129, 96435091] := by decide

/-- Q02 r55 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0484 : sommaOk 6158141303 [2285387462, 355912081, 2170808867, 428748235, 189197043, 609525669, 0, 118561946] := by decide

/-- Q02 r55 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0485 : sommaOk 1585620224 [783048413, 184279694, 153652977, 167803329, 22339438, 252642803, 0, 21853570] := by decide

/-- Q02 r55 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0486 : sommaOk 91719134 [55828941, 227629, 57950107, (-2819543), (-19348844), 0, 0, (-119156)] := by decide

/-- Q02 r55 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0487 : sommaOk 4664240213 [1558167990, 171860016, 2075105997, 258125363, 147508761, 356882866, 0, 96589220] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0488 : sommaOk 6158141303 [6158141303] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0489 : sommaOk 1585620224 [1585620224] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0490 : sommaOk 91719134 [91719134] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0491 : sommaOk 4664240213 [4664240213] := by decide

/-- Q03 r17 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0492 : sommaOk 6158141303 [2285387462, 355912081, 2170808867, 428748235, 189197043, 609525669, 0, 118561946] := by decide

/-- Q03 r17 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0493 : sommaOk 1585620224 [783048413, 184279694, 153652977, 167803329, 22339438, 252642803, 0, 21853570] := by decide

/-- Q03 r17 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0494 : sommaOk 91719134 [55828941, 227629, 57950107, (-2819543), (-19348844), 0, 0, (-119156)] := by decide

/-- Q03 r17 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0495 : sommaOk 4664240213 [1558167990, 171860016, 2075105997, 258125363, 147508761, 356882866, 0, 96589220] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0496 : sommaOk 6158141303 [6158141303] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0497 : sommaOk 1585620224 [1585620224] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0498 : sommaOk 91719134 [91719134] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0499 : sommaOk 4664240213 [4664240213] := by decide

/-- Q04 r12 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0500 : sommaOk 25116730 [25116730, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0501 : sommaOk 7081329 [7081329, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0502 : sommaOk (-14945493) [(-14945493), 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0503 : sommaOk 3089908 [3089908, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0504 : sommaOk 3654092 [3654092, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0505 : sommaOk 2365670 [2365670, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0506 : sommaOk (-881504) [(-881504), 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0507 : sommaOk 406918 [406918, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0508 : sommaOk 203128522 [12312849, 1618630, 189197043, 0] := by decide

/-- Q04 r24 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0509 : sommaOk 180778295 [9441244, 1488852, 169848199, 0] := by decide

/-- Q04 r24 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0510 : sommaOk (-20142504) [(-749160), (-44500), (-19348844), 0] := by decide

/-- Q04 r24 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0511 : sommaOk 2207723 [2122445, 85278, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0512 : sommaOk 120547975 [120097975, 450000, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0513 : sommaOk 16131653 [15681653, 450000, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0514 : sommaOk (-325816) [(-325816), 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0515 : sommaOk 104090506 [104090506, 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0516 : sommaOk 146432460 [136832657, 9599803, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0517 : sommaOk 14624238 [7470807, 7153431, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0518 : sommaOk (-2044640) [(-1130362), (-914278), 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0519 : sommaOk 129763582 [128231488, 1532094, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0520 : sommaOk 89121153 [71672856, 17448297, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0521 : sommaOk 43435378 [29091359, 14344019, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0522 : sommaOk (-3502818) [(-3261386), (-241432), 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0523 : sommaOk 42182957 [39320111, 2862846, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0524 : sommaOk 8808553 [8808553, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0525 : sommaOk 6632152 [6632152, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0526 : sommaOk (-345647) [(-345647), 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0527 : sommaOk 1830754 [1830754, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0528 : sommaOk 2483341 [2341366, 141975, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0529 : sommaOk 1865731 [1723756, 141975, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0530 : sommaOk (-230166) [(-230166), 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0531 : sommaOk 387444 [387444, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0532 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0533 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0534 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0535 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [RS] = somma di 4 righe -/
theorem r2_somme_0536 : sommaOk 4608861 [4608861, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [X] = somma di 4 righe -/
theorem r2_somme_0537 : sommaOk 2279139 [2279139, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [R] = somma di 4 righe -/
theorem r2_somme_0538 : sommaOk (-391005) [(-391005), 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [EP] = somma di 4 righe -/
theorem r2_somme_0539 : sommaOk 1938717 [1938717, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [RS] = somma di 4 righe -/
theorem r2_somme_0540 : sommaOk 43671679 [43596319, 75360, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [X] = somma di 4 righe -/
theorem r2_somme_0541 : sommaOk 17076453 [17076453, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [R] = somma di 4 righe -/
theorem r2_somme_0542 : sommaOk (-13462321) [(-13386961), (-75360), 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [EP] = somma di 4 righe -/
theorem r2_somme_0543 : sommaOk 13132905 [13132905, 0, 0, 0] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [RS] = somma di 11 righe -/
theorem r2_somme_0544 : sommaOk 647573366 [25116730, 3654092, 203128522, 120547975, 146432460, 89121153, 8808553, 2483341, 0, 4608861, 43671679] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [X] = somma di 11 righe -/
theorem r2_somme_0545 : sommaOk 292270038 [7081329, 2365670, 180778295, 16131653, 14624238, 43435378, 6632152, 1865731, 0, 2279139, 17076453] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [R] = somma di 11 righe -/
theorem r2_somme_0546 : sommaOk (-56271914) [(-14945493), (-881504), (-20142504), (-325816), (-2044640), (-3502818), (-345647), (-230166), 0, (-391005), (-13462321)] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [EP] = somma di 11 righe -/
theorem r2_somme_0547 : sommaOk 299031414 [3089908, 406918, 2207723, 104090506, 129763582, 42182957, 1830754, 387444, 0, 1938717, 13132905] := by decide

/-- Q04 r82 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0548 : sommaOk 8826810 [8826810, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0549 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0550 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0551 : sommaOk 8826810 [8826810, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0552 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0553 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0554 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0555 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [RS] = somma di 2 righe -/
theorem r2_somme_0556 : sommaOk 8826810 [8826810, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [X] = somma di 2 righe -/
theorem r2_somme_0557 : sommaOk 0 [0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [R] = somma di 2 righe -/
theorem r2_somme_0558 : sommaOk 0 [0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [EP] = somma di 2 righe -/
theorem r2_somme_0559 : sommaOk 8826810 [8826810, 0] := by decide

/-- Q04 r98 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0560 : sommaOk 43649532 [42096148, 1553384, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0561 : sommaOk 12317174 [10763790, 1553384, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0562 : sommaOk (-5170050) [(-5170050), 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0563 : sommaOk 26162308 [26162308, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0564 : sommaOk 543860 [543860, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0565 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0566 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0567 : sommaOk 543860 [543860, 0, 0, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [RS] = somma di 2 righe -/
theorem r2_somme_0568 : sommaOk 44193392 [43649532, 543860] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [X] = somma di 2 righe -/
theorem r2_somme_0569 : sommaOk 12317174 [12317174, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [R] = somma di 2 righe -/
theorem r2_somme_0570 : sommaOk (-5170050) [(-5170050), 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [EP] = somma di 2 righe -/
theorem r2_somme_0571 : sommaOk 26706168 [26162308, 543860] := by decide

/-- Q04 r114 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0572 : sommaOk 61610592 [15183820, 46426772, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0573 : sommaOk 8880736 [7297375, 1583361, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0574 : sommaOk (-247744) [(-247744), 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0575 : sommaOk 52482112 [7638701, 44843411, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0576 : sommaOk 49968647 [43016640, 6952007, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0577 : sommaOk 29431227 [22513921, 6917306, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0578 : sommaOk (-958248) [(-958248), 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0579 : sommaOk 19579172 [19544471, 34701, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0580 : sommaOk 2000000 [2000000, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0581 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0582 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0583 : sommaOk 2000000 [2000000, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0584 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0585 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0586 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0587 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0588 : sommaOk 32700890 [32350890, 350000, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0589 : sommaOk 22316699 [21966699, 350000, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0590 : sommaOk (-2942138) [(-2942138), 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0591 : sommaOk 7442053 [7442053, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0592 : sommaOk 4619594 [4619594, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0593 : sommaOk 4264722 [4264722, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0594 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0595 : sommaOk 354872 [354872, 0, 0, 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [RS] = somma di 6 righe -/
theorem r2_somme_0596 : sommaOk 150899723 [61610592, 49968647, 2000000, 0, 32700890, 4619594] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [X] = somma di 6 righe -/
theorem r2_somme_0597 : sommaOk 64893384 [8880736, 29431227, 0, 0, 22316699, 4264722] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [R] = somma di 6 righe -/
theorem r2_somme_0598 : sommaOk (-4148130) [(-247744), (-958248), 0, 0, (-2942138), 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [EP] = somma di 6 righe -/
theorem r2_somme_0599 : sommaOk 81858209 [52482112, 19579172, 2000000, 0, 7442053, 354872] := by decide

/-- Q04 r154 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0600 : sommaOk 91438552 [0, 91438552, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0601 : sommaOk 87403452 [0, 87403452, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0602 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0603 : sommaOk 4035100 [0, 4035100, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0604 : sommaOk 39622023 [39622023, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0605 : sommaOk 31704310 [31704310, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0606 : sommaOk (-685578) [(-685578), 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0607 : sommaOk 7232135 [7232135, 0, 0, 0] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [RS] = somma di 2 righe -/
theorem r2_somme_0608 : sommaOk 131060575 [91438552, 39622023] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [X] = somma di 2 righe -/
theorem r2_somme_0609 : sommaOk 119107762 [87403452, 31704310] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [R] = somma di 2 righe -/
theorem r2_somme_0610 : sommaOk (-685578) [0, (-685578)] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [EP] = somma di 2 righe -/
theorem r2_somme_0611 : sommaOk 11267235 [4035100, 7232135] := by decide

/-- Q04 r170 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0612 : sommaOk 28916836 [21647440, 7269396, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0613 : sommaOk 10951515 [3796671, 7154844, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0614 : sommaOk (-87391) [(-87391), 0, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0615 : sommaOk 17877930 [17763378, 114552, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0616 : sommaOk 4426448 [4426448, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0617 : sommaOk 2725334 [2725334, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0618 : sommaOk (-135614) [(-135614), 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0619 : sommaOk 1565500 [1565500, 0, 0, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [RS] = somma di 2 righe -/
theorem r2_somme_0620 : sommaOk 33343284 [28916836, 4426448] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [X] = somma di 2 righe -/
theorem r2_somme_0621 : sommaOk 13676849 [10951515, 2725334] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [R] = somma di 2 righe -/
theorem r2_somme_0622 : sommaOk (-223005) [(-87391), (-135614)] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [EP] = somma di 2 righe -/
theorem r2_somme_0623 : sommaOk 19443430 [17877930, 1565500] := by decide

/-- Q04 r186 Totale programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0624 : sommaOk 29751972 [21050847, 8701125, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0625 : sommaOk 17995816 [15081876, 2913940, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0626 : sommaOk (-476324) [(-476324), 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0627 : sommaOk 11279832 [5492647, 5787185, 0, 0] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [RS] = somma di 1 righe -/
theorem r2_somme_0628 : sommaOk 29751972 [29751972] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [X] = somma di 1 righe -/
theorem r2_somme_0629 : sommaOk 17995816 [17995816] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [R] = somma di 1 righe -/
theorem r2_somme_0630 : sommaOk (-476324) [(-476324)] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [EP] = somma di 1 righe -/
theorem r2_somme_0631 : sommaOk 11279832 [11279832] := by decide

/-- Q04 r196 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0632 : sommaOk 3780473 [2774149, 1006324, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0633 : sommaOk 2769111 [1889667, 879444, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0634 : sommaOk (-287578) [(-287578), 0, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0635 : sommaOk 723784 [596904, 126880, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0636 : sommaOk 4092643 [3948443, 144200, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0637 : sommaOk 1457889 [1457889, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0638 : sommaOk (-1165730) [(-1165730), 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0639 : sommaOk 1469024 [1324824, 144200, 0, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [RS] = somma di 2 righe -/
theorem r2_somme_0640 : sommaOk 7873116 [3780473, 4092643] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [X] = somma di 2 righe -/
theorem r2_somme_0641 : sommaOk 4227000 [2769111, 1457889] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [R] = somma di 2 righe -/
theorem r2_somme_0642 : sommaOk (-1453308) [(-287578), (-1165730)] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [EP] = somma di 2 righe -/
theorem r2_somme_0643 : sommaOk 2192808 [723784, 1469024] := by decide

/-- Q04 r212 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0644 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0645 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0646 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0647 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0648 : sommaOk 69246056 [66419157, 2826899, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0649 : sommaOk 44696779 [41869880, 2826899, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0650 : sommaOk (-229736) [(-229736), 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0651 : sommaOk 24319541 [24319541, 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0652 : sommaOk 191058726 [191058726, 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0653 : sommaOk 163647793 [163647793, 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0654 : sommaOk (-1085849) [(-1085849), 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0655 : sommaOk 26325084 [26325084, 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0656 : sommaOk 27109037 [20155003, 6954034, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0657 : sommaOk 1093353 [157563, 935790, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0658 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0659 : sommaOk 26015684 [19997440, 6018244, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0660 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0661 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0662 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0663 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0664 : sommaOk 4676763 [4580763, 0, 96000, 0] := by decide

/-- Q04 r242 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0665 : sommaOk 3585925 [3585925, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0666 : sommaOk (-123992) [(-27992), 0, (-96000), 0] := by decide

/-- Q04 r242 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0667 : sommaOk 966846 [966846, 0, 0, 0] := by decide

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
theorem r2_somme_0676 : sommaOk 292090582 [0, 69246056, 191058726, 27109037, 0, 4676763, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [X] = somma di 8 righe -/
theorem r2_somme_0677 : sommaOk 213023850 [0, 44696779, 163647793, 1093353, 0, 3585925, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [R] = somma di 8 righe -/
theorem r2_somme_0678 : sommaOk (-1439577) [0, (-229736), (-1085849), 0, 0, (-123992), 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [EP] = somma di 8 righe -/
theorem r2_somme_0679 : sommaOk 77627155 [0, 24319541, 26325084, 26015684, 0, 966846, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0680 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0681 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0682 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0683 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0684 : sommaOk 118462356 [118298217, 164139, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0685 : sommaOk 115298217 [115298217, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0686 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0687 : sommaOk 3164139 [3000000, 164139, 0, 0] := by decide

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
theorem r2_somme_0696 : sommaOk 162567242 [96097274, 66469968, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0697 : sommaOk 149577063 [90338911, 59238152, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0698 : sommaOk (-466912) [(-430481), (-36431), 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0699 : sommaOk 12523267 [5327882, 7195385, 0, 0] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [RS] = somma di 5 righe -/
theorem r2_somme_0700 : sommaOk 281029598 [0, 118462356, 0, 0, 162567242] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [X] = somma di 5 righe -/
theorem r2_somme_0701 : sommaOk 264875280 [0, 115298217, 0, 0, 149577063] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [R] = somma di 5 righe -/
theorem r2_somme_0702 : sommaOk (-466912) [0, 0, 0, 0, (-466912)] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [EP] = somma di 5 righe -/
theorem r2_somme_0703 : sommaOk 15687406 [0, 3164139, 0, 0, 12523267] := by decide

/-- Q04 r298 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0704 : sommaOk 1210188 [1210188, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0705 : sommaOk 1044112 [1044112, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0706 : sommaOk (-89116) [(-89116), 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0707 : sommaOk 76960 [76960, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0708 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0709 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0710 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0711 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [RS] = somma di 2 righe -/
theorem r2_somme_0712 : sommaOk 1210188 [1210188, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [X] = somma di 2 righe -/
theorem r2_somme_0713 : sommaOk 1044112 [1044112, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [R] = somma di 2 righe -/
theorem r2_somme_0714 : sommaOk (-89116) [(-89116), 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [EP] = somma di 2 righe -/
theorem r2_somme_0715 : sommaOk 76960 [76960, 0] := by decide

/-- Q04 r314 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0716 : sommaOk 43203668 [42618287, 585381, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0717 : sommaOk 24322653 [23922653, 400000, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0718 : sommaOk (-8823337) [(-8823337), 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0719 : sommaOk 10057678 [9872297, 185381, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0720 : sommaOk 156783809 [156783809, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0721 : sommaOk 55018739 [55018739, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0722 : sommaOk (-6301757) [(-6301757), 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0723 : sommaOk 95463313 [95463313, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0724 : sommaOk 176592814 [176592814, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0725 : sommaOk 149267926 [149267926, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0726 : sommaOk (-8198085) [(-8198085), 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0727 : sommaOk 19126803 [19126803, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0728 : sommaOk 41990993 [41990993, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0729 : sommaOk 36916940 [36916940, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0730 : sommaOk (-681251) [(-681251), 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0731 : sommaOk 4392802 [4392802, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0732 : sommaOk 19348856 [19348856, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0733 : sommaOk 1904724 [1904724, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0734 : sommaOk (-9595132) [(-9595132), 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0735 : sommaOk 7849000 [7849000, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0736 : sommaOk 31550878 [31550878, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0737 : sommaOk 2236624 [2236624, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0738 : sommaOk (-14474520) [(-14474520), 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0739 : sommaOk 14839734 [14839734, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0740 : sommaOk 47601985 [46096201, 1505784, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0741 : sommaOk 9754895 [8249111, 1505784, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0742 : sommaOk (-4381969) [(-4381969), 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0743 : sommaOk 33465121 [33465121, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0744 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0745 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0746 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0747 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0748 : sommaOk 24397412 [15104364, 9293048, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0749 : sommaOk 16009440 [7836634, 8172806, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0750 : sommaOk (-666153) [(-551153), (-115000), 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0751 : sommaOk 7721819 [6716577, 1005242, 0, 0] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [RS] = somma di 9 righe -/
theorem r2_somme_0752 : sommaOk 541470415 [43203668, 156783809, 176592814, 41990993, 19348856, 31550878, 47601985, 0, 24397412] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [X] = somma di 9 righe -/
theorem r2_somme_0753 : sommaOk 295431941 [24322653, 55018739, 149267926, 36916940, 1904724, 2236624, 9754895, 0, 16009440] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [R] = somma di 9 righe -/
theorem r2_somme_0754 : sommaOk (-53122204) [(-8823337), (-6301757), (-8198085), (-681251), (-9595132), (-14474520), (-4381969), 0, (-666153)] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [EP] = somma di 9 righe -/
theorem r2_somme_0755 : sommaOk 192916270 [10057678, 95463313, 19126803, 4392802, 7849000, 14839734, 33465121, 0, 7721819] := by decide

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
theorem r2_somme_0768 : sommaOk 13892375 [13892375, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0769 : sommaOk 5351682 [5351682, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0770 : sommaOk (-507907) [(-507907), 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0771 : sommaOk 8032786 [8032786, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0772 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0773 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0774 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0775 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0776 : sommaOk 605120 [0, 605120, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0777 : sommaOk 605120 [0, 605120, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0778 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0779 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [RS] = somma di 4 righe -/
theorem r2_somme_0780 : sommaOk 14497495 [0, 13892375, 0, 605120] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [X] = somma di 4 righe -/
theorem r2_somme_0781 : sommaOk 5956802 [0, 5351682, 0, 605120] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [R] = somma di 4 righe -/
theorem r2_somme_0782 : sommaOk (-507907) [0, (-507907), 0, 0] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [EP] = somma di 4 righe -/
theorem r2_somme_0783 : sommaOk 8032786 [0, 8032786, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0784 : sommaOk 1288070 [1160570, 127500, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0785 : sommaOk 1160570 [1160570, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0786 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0787 : sommaOk 127500 [0, 127500, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0788 : sommaOk 2000000 [2000000, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0789 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0790 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0791 : sommaOk 2000000 [2000000, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0792 : sommaOk 28900 [28900, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0793 : sommaOk 28900 [28900, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0794 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0795 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [RS] = somma di 3 righe -/
theorem r2_somme_0796 : sommaOk 3316970 [1288070, 2000000, 28900] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [X] = somma di 3 righe -/
theorem r2_somme_0797 : sommaOk 1189470 [1160570, 0, 28900] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [R] = somma di 3 righe -/
theorem r2_somme_0798 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [EP] = somma di 3 righe -/
theorem r2_somme_0799 : sommaOk 2127500 [127500, 2000000, 0] := by decide

/-- Q04 r432 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0800 : sommaOk 3244741 [3244741, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0801 : sommaOk 2019731 [2019731, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0802 : sommaOk (-67486) [(-67486), 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0803 : sommaOk 1157524 [1157524, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0804 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0805 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0806 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0807 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [RS] = somma di 2 righe -/
theorem r2_somme_0808 : sommaOk 3244741 [3244741, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [X] = somma di 2 righe -/
theorem r2_somme_0809 : sommaOk 2019731 [2019731, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [R] = somma di 2 righe -/
theorem r2_somme_0810 : sommaOk (-67486) [(-67486), 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [EP] = somma di 2 righe -/
theorem r2_somme_0811 : sommaOk 1157524 [1157524, 0] := by decide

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
theorem r2_somme_0872 : sommaOk 400730336 [400730336] := by decide

/-- Q04 r510 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0873 : sommaOk 23642577 [23642577] := by decide

/-- Q04 r510 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0874 : sommaOk (-448751) [(-448751)] := by decide

/-- Q04 r510 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0875 : sommaOk 376639008 [376639008] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [RS] = somma di 1 righe -/
theorem r2_somme_0876 : sommaOk 400730336 [400730336] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [X] = somma di 1 righe -/
theorem r2_somme_0877 : sommaOk 23642577 [23642577] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [R] = somma di 1 righe -/
theorem r2_somme_0878 : sommaOk (-448751) [(-448751)] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [EP] = somma di 1 righe -/
theorem r2_somme_0879 : sommaOk 376639008 [376639008] := by decide

/-- Q05 r13 TOTALE TITOLI [RS] = somma di 6 righe -/
theorem r2_somme_0880 : sommaOk 2591112563 [1719381486, 281707698, 189293043, 0, 0, 400730336] := by decide

/-- Q05 r13 TOTALE TITOLI [X] = somma di 6 righe -/
theorem r2_somme_0881 : sommaOk 1331671786 [932162451, 206018559, 169848199, 0, 0, 23642577] := by decide

/-- Q05 r13 TOTALE TITOLI [R] = somma di 6 righe -/
theorem r2_somme_0882 : sommaOk (-124570262) [(-103249666), (-1427001), (-19444844), 0, 0, (-448751)] := by decide

/-- Q05 r13 TOTALE TITOLI [EP] = somma di 6 righe -/
theorem r2_somme_0883 : sommaOk 1134870515 [683969369, 74262138, 0, 0, 0, 376639008] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0884 : sommaOk 2591112563 [2591112563] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0885 : sommaOk 1331671786 [1331671786] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0886 : sommaOk (-124570262) [(-124570262)] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0887 : sommaOk 1134870515 [1134870515] := by decide

/-- Q06 r30 TOTALE MISSIONI [RS] = somma di 23 righe -/
theorem r2_somme_0888 : sommaOk 2591112563 [647573366, 8826810, 44193392, 150899723, 131060575, 33343284, 29751972, 7873116, 292090582, 281029598, 1210188, 541470415, 0, 14497495, 3316970, 3244741, 0, 0, 0, 0, 0, 0, 400730336] := by decide

/-- Q06 r30 TOTALE MISSIONI [X] = somma di 23 righe -/
theorem r2_somme_0889 : sommaOk 1331671786 [292270038, 0, 12317174, 64893384, 119107762, 13676849, 17995816, 4227000, 213023850, 264875280, 1044112, 295431941, 0, 5956802, 1189470, 2019731, 0, 0, 0, 0, 0, 0, 23642577] := by decide

/-- Q06 r30 TOTALE MISSIONI [R] = somma di 23 righe -/
theorem r2_somme_0890 : sommaOk (-124570262) [(-56271914), 0, (-5170050), (-4148130), (-685578), (-223005), (-476324), (-1453308), (-1439577), (-466912), (-89116), (-53122204), 0, (-507907), 0, (-67486), 0, 0, 0, 0, 0, 0, (-448751)] := by decide

/-- Q06 r30 TOTALE MISSIONI [EP] = somma di 23 righe -/
theorem r2_somme_0891 : sommaOk 1134870515 [299031414, 8826810, 26706168, 81858209, 11267235, 19443430, 11279832, 2192808, 77627155, 15687406, 76960, 192916270, 0, 8032786, 2127500, 1157524, 0, 0, 0, 0, 0, 0, 376639008] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0892 : sommaOk 2591112563 [2591112563] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0893 : sommaOk 1331671786 [1331671786] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0894 : sommaOk (-124570262) [(-124570262)] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0895 : sommaOk 1134870515 [1134870515] := by decide

/-- Titolo 1 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0896 : concorda 2285387462 2285387462 := by decide

/-- Titolo 1 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0897 : concorda 783048413 783048413 := by decide

/-- Titolo 1 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0898 : concorda 55828941 55828941 := by decide

/-- Titolo 1 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0899 : concorda 1558167990 1558167990 := by decide

/-- Titolo 2 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0900 : concorda 355912081 355912081 := by decide

/-- Titolo 2 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0901 : concorda 184279694 184279694 := by decide

/-- Titolo 2 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0902 : concorda 227629 227629 := by decide

/-- Titolo 2 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0903 : concorda 171860016 171860016 := by decide

/-- Titolo 3 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0904 : concorda 2170808867 2170808867 := by decide

/-- Titolo 3 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0905 : concorda 153652977 153652977 := by decide

/-- Titolo 3 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0906 : concorda 57950107 57950107 := by decide

/-- Titolo 3 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0907 : concorda 2075105997 2075105997 := by decide

/-- Titolo 4 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0908 : concorda 428748235 428748235 := by decide

/-- Titolo 4 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0909 : concorda 167803329 167803329 := by decide

/-- Titolo 4 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0910 : concorda (-2819543) (-2819543) := by decide

/-- Titolo 4 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0911 : concorda 258125363 258125363 := by decide

/-- Titolo 5 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0912 : concorda 189197043 189197043 := by decide

/-- Titolo 5 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0913 : concorda 22339438 22339438 := by decide

/-- Titolo 5 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0914 : concorda (-19348844) (-19348844) := by decide

/-- Titolo 5 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0915 : concorda 147508761 147508761 := by decide

/-- Titolo 6 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0916 : concorda 609525669 609525669 := by decide

/-- Titolo 6 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0917 : concorda 252642803 252642803 := by decide

/-- Titolo 6 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0918 : concorda 0 0 := by decide

/-- Titolo 6 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0919 : concorda 356882866 356882866 := by decide

/-- Titolo 7 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0920 : concorda 0 0 := by decide

/-- Titolo 7 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0921 : concorda 0 0 := by decide

/-- Titolo 7 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0922 : concorda 0 0 := by decide

/-- Titolo 7 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0923 : concorda 0 0 := by decide

/-- Titolo 9 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0924 : concorda 118561946 118561946 := by decide

/-- Titolo 9 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0925 : concorda 21853570 21853570 := by decide

/-- Titolo 9 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0926 : concorda (-119156) (-119156) := by decide

/-- Titolo 9 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0927 : concorda 96589220 96589220 := by decide

/-- Missione 01 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0928 : concorda 647573366 647573366 := by decide

/-- Missione 01 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0929 : concorda 292270038 292270038 := by decide

/-- Missione 01 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0930 : concorda (-56271914) (-56271914) := by decide

/-- Missione 01 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0931 : concorda 299031414 299031414 := by decide

/-- Missione 02 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0932 : concorda 8826810 8826810 := by decide

/-- Missione 02 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0933 : concorda 0 0 := by decide

/-- Missione 02 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0934 : concorda 0 0 := by decide

/-- Missione 02 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0935 : concorda 8826810 8826810 := by decide

/-- Missione 03 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0936 : concorda 44193392 44193392 := by decide

/-- Missione 03 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0937 : concorda 12317174 12317174 := by decide

/-- Missione 03 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0938 : concorda (-5170050) (-5170050) := by decide

/-- Missione 03 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0939 : concorda 26706168 26706168 := by decide

/-- Missione 04 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0940 : concorda 150899723 150899723 := by decide

/-- Missione 04 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0941 : concorda 64893384 64893384 := by decide

/-- Missione 04 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0942 : concorda (-4148130) (-4148130) := by decide

/-- Missione 04 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0943 : concorda 81858209 81858209 := by decide

/-- Missione 05 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0944 : concorda 131060575 131060575 := by decide

/-- Missione 05 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0945 : concorda 119107762 119107762 := by decide

/-- Missione 05 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0946 : concorda (-685578) (-685578) := by decide

/-- Missione 05 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0947 : concorda 11267235 11267235 := by decide

/-- Missione 06 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0948 : concorda 33343284 33343284 := by decide

/-- Missione 06 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0949 : concorda 13676849 13676849 := by decide

/-- Missione 06 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0950 : concorda (-223005) (-223005) := by decide

/-- Missione 06 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0951 : concorda 19443430 19443430 := by decide

/-- Missione 07 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0952 : concorda 29751972 29751972 := by decide

/-- Missione 07 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0953 : concorda 17995816 17995816 := by decide

/-- Missione 07 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0954 : concorda (-476324) (-476324) := by decide

/-- Missione 07 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0955 : concorda 11279832 11279832 := by decide

/-- Missione 08 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0956 : concorda 7873116 7873116 := by decide

/-- Missione 08 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0957 : concorda 4227000 4227000 := by decide

/-- Missione 08 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0958 : concorda (-1453308) (-1453308) := by decide

/-- Missione 08 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0959 : concorda 2192808 2192808 := by decide

/-- Missione 09 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0960 : concorda 292090582 292090582 := by decide

/-- Missione 09 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0961 : concorda 213023850 213023850 := by decide

/-- Missione 09 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0962 : concorda (-1439577) (-1439577) := by decide

/-- Missione 09 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0963 : concorda 77627155 77627155 := by decide

/-- Missione 10 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0964 : concorda 281029598 281029598 := by decide

/-- Missione 10 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0965 : concorda 264875280 264875280 := by decide

/-- Missione 10 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0966 : concorda (-466912) (-466912) := by decide

/-- Missione 10 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0967 : concorda 15687406 15687406 := by decide

/-- Missione 11 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0968 : concorda 1210188 1210188 := by decide

/-- Missione 11 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0969 : concorda 1044112 1044112 := by decide

/-- Missione 11 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0970 : concorda (-89116) (-89116) := by decide

/-- Missione 11 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0971 : concorda 76960 76960 := by decide

/-- Missione 12 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0972 : concorda 541470415 541470415 := by decide

/-- Missione 12 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0973 : concorda 295431941 295431941 := by decide

/-- Missione 12 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0974 : concorda (-53122204) (-53122204) := by decide

/-- Missione 12 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0975 : concorda 192916270 192916270 := by decide

/-- Missione 13 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0976 : concorda 0 0 := by decide

/-- Missione 13 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0977 : concorda 0 0 := by decide

/-- Missione 13 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0978 : concorda 0 0 := by decide

/-- Missione 13 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0979 : concorda 0 0 := by decide

/-- Missione 14 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0980 : concorda 14497495 14497495 := by decide

/-- Missione 14 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0981 : concorda 5956802 5956802 := by decide

/-- Missione 14 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0982 : concorda (-507907) (-507907) := by decide

/-- Missione 14 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0983 : concorda 8032786 8032786 := by decide

/-- Missione 15 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0984 : concorda 3316970 3316970 := by decide

/-- Missione 15 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0985 : concorda 1189470 1189470 := by decide

/-- Missione 15 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0986 : concorda 0 0 := by decide

/-- Missione 15 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0987 : concorda 2127500 2127500 := by decide

/-- Missione 16 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0988 : concorda 3244741 3244741 := by decide

/-- Missione 16 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0989 : concorda 2019731 2019731 := by decide

/-- Missione 16 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0990 : concorda (-67486) (-67486) := by decide

/-- Missione 16 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0991 : concorda 1157524 1157524 := by decide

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
theorem r4_q06_q04_1016 : concorda 400730336 400730336 := by decide

/-- Missione 99 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1017 : concorda 23642577 23642577 := by decide

/-- Missione 99 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1018 : concorda (-448751) (-448751) := by decide

/-- Missione 99 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1019 : concorda 376639008 376639008 := by decide

/-- Titolo 1 spese [RS]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1020 : concorda 1719381486 1719381486 := by decide

/-- Titolo 1 spese [X]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1021 : concorda 932162451 932162451 := by decide

/-- Titolo 1 spese [R]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1022 : concorda (-103249666) (-103249666) := by decide

/-- Titolo 1 spese [EP]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1023 : concorda 683969369 683969369 := by decide

/-- Titolo 2 spese [RS]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1024 : concorda 281707698 281707698 := by decide

/-- Titolo 2 spese [X]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1025 : concorda 206018559 206018559 := by decide

/-- Titolo 2 spese [R]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1026 : concorda (-1427001) (-1427001) := by decide

/-- Titolo 2 spese [EP]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1027 : concorda 74262138 74262138 := by decide

/-- Titolo 3 spese [RS]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1028 : concorda 189293043 189293043 := by decide

/-- Titolo 3 spese [X]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1029 : concorda 169848199 169848199 := by decide

/-- Titolo 3 spese [R]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1030 : concorda (-19444844) (-19444844) := by decide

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
theorem r5_q05_q04_1040 : concorda 400730336 400730336 := by decide

/-- Titolo 7 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1041 : concorda 23642577 23642577 := by decide

/-- Titolo 7 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1042 : concorda (-448751) (-448751) := by decide

/-- Titolo 7 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1043 : concorda 376639008 376639008 := by decide

/-- Q14 riscossioni: totale = residui + competenza -/
theorem r6_cassa_1044 : concorda 6257004609 6257004609 := by decide

/-- Q14 pagamenti: totale = residui + competenza -/
theorem r6_cassa_1045 : concorda 6236914110 6236914110 := by decide

/-- Q14 residui attivi: totale = residui + competenza -/
theorem r6_cassa_1046 : concorda 7566752412 7566752412 := by decide

/-- Q14 residui passivi: totale = residui + competenza -/
theorem r6_cassa_1047 : concorda 3109965793 3109965793 := by decide

/-- Q14 saldo di cassa = fondo iniziale + riscossioni - pagamenti -/
theorem r6_cassa_1048 : Cassa.ok ⟨3021337240, 6257004609, 6236914110, 3041427739⟩ := by decide

/-- Q14 fondo di cassa al 31/12 = saldo - pagamenti per azioni esecutive -/
theorem r6_cassa_1049 : concorda 3041427739 3041427739 := by decide

/-- Q14 risultato (A) = fondo cassa + residui attivi - residui passivi - FPV correnti - FPV capitale -/
theorem r7_risultato_1050 : Risultato.ok ⟨3041427739, 7566752412, 3109965793, 327286239, 1043507780, 6127420339⟩ := by decide

/-- Q14 parte accantonata (B) = somma di 5 fondi -/
theorem r8_composizione_1051 : concorda 4050700865 4050700865 := by decide

/-- Q14 parte vincolata (C) = somma di 5 vincoli -/
theorem r8_composizione_1052 : concorda 1732763353 1732763353 := by decide

/-- VIOLAZIONE. Q14 ripartizione della parte vincolata (corrente/capitale) non compilata -/
theorem violazione_n_non_compilato_1053 : ¬ almeno 0 1 := by decide

/-- Q14 parte disponibile E = A - B - C - D -/
theorem r8_composizione_1054 : Composizione.ok ⟨6127420339, 4050700865, 1732763353, 236896513, 107059608⟩ := by decide

/-- Riscossioni in c/residui: Q14 = Q03 -/
theorem r9_q14_q03_1055 : concorda 1585620224 1585620224 := by decide

/-- Residui attivi da esercizi precedenti: Q14 = Q03 (EP) -/
theorem r9_q14_q03_1056 : concorda 4664240213 4664240213 := by decide

/-- Pagamenti in c/residui: Q14 = Q05 -/
theorem r9_q14_q05_1057 : concorda 1331671786 1331671786 := by decide

/-- Residui passivi da esercizi precedenti: Q14 = Q05 (EP) -/
theorem r9_q14_q05_1058 : concorda 1134870515 1134870515 := by decide

/-- Riscossioni totali: Q14 = Q07 incassi dell'esercizio -/
theorem r10_q14_q07_1059 : concorda 6257004609 6257004609 := by decide

/-- Pagamenti totali: Q14 = Q07 pagamenti dell'esercizio -/
theorem r10_q14_q07_1060 : concorda 6236914110 6236914110 := by decide

/-- Saldo di cassa al 31/12: Q14 = Q07 (fondo di cassa, prima delle azioni esecutive) -/
theorem r10_q14_q07_1061 : concorda 3041427739 3041427739 := by decide

/-- Fondo di cassa iniziale: Q14 = Q07 -/
theorem r10_q14_q07_1062 : concorda 3021337240 3021337240 := by decide

/-- Q07 entrate finali (accertamenti) = Titoli 1-5 -/
theorem r11_q07_1063 : concorda 6615473350 6615473350 := by decide

/-- Q07 entrate dell'esercizio (accertamenti) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1064 : concorda 7573896584 7573896584 := by decide

/-- Q07 totale complessivo entrate (accertamenti) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1065 : concorda 9405526021 9405526021 := by decide

/-- Q07 totale a pareggio entrate (accertamenti) = complessivo + disavanzo -/
theorem r11_q07_1066 : concorda 9405526021 9405526021 := by decide

/-- Q07 entrate finali (incassi) = Titoli 1-5 -/
theorem r11_q07_1067 : concorda 5217901484 5217901484 := by decide

/-- Q07 entrate dell'esercizio (incassi) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1068 : concorda 6257004609 6257004609 := by decide

/-- Q07 totale complessivo entrate (incassi) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1069 : concorda 9278341849 9278341849 := by decide

/-- Q07 totale a pareggio entrate (incassi) = complessivo + disavanzo -/
theorem r11_q07_1070 : concorda 9278341849 9278341849 := by decide

/-- Q07 spese finali (impegni) = Titoli 1-3 + FPV -/
theorem r11_q07_1071 : concorda 7274025739 7274025739 := by decide

/-- Q07 spese dell'esercizio (impegni) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1072 : concorda 8251131621 8251131621 := by decide

/-- Q07 totale complessivo spese (impegni) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1073 : concorda 8260183786 8260183786 := by decide

/-- Q07 totale a pareggio spese (impegni) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1074 : concorda 9405526021 9405526021 := by decide

/-- Q07 spese finali (pagamenti) = Titoli 1-3 + FPV -/
theorem r11_q07_1075 : concorda 5377505752 5377505752 := by decide

/-- Q07 spese dell'esercizio (pagamenti) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1076 : concorda 6236914110 6236914110 := by decide

/-- Q07 totale complessivo spese (pagamenti) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1077 : concorda 6236914110 6236914110 := by decide

/-- Q07 totale a pareggio spese (pagamenti) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1078 : concorda 9278341849 9278341849 := by decide

/-- Q07 pareggio: totale entrate = totale spese (competenza) -/
theorem r11_q07_1079 : concorda 9405526021 9405526021 := by decide

/-- Q07 pareggio: totale incassi = totale pagamenti (cassa) -/
theorem r11_q07_1080 : concorda 9278341849 9278341849 := by decide

/-- Q08 G = A - AA + B + C - D - DD - E - F -/
theorem r12_equilibri_1081 : concorda 664575938 664575938 := by decide

/-- Q08 O = G + H + I - L + M -/
theorem r12_equilibri_1082 : concorda 824810273 824810273 := by decide

/-- Q08 Z = P + Q + R - C - I - S1 - S2 - T + L - M - U - UU - V + E -/
theorem r12_equilibri_1083 : concorda 264260611 264260611 := by decide

/-- Q08 W = O + Z + S1 + S2 + T - X1 - X2 - Y -/
theorem r12_equilibri_1084 : concorda 1145342235 1145342235 := by decide

/-- Q08 equilibrio di parte corrente O >= 0 (art. 162 TUEL) -/
theorem r12_equilibri_1085 : almeno 824810273 0 := by decide

/-- Q08 equilibrio finale W >= 0 -/
theorem r12_equilibri_1086 : almeno 1145342235 0 := by decide

/-- Riconciliazione (informativa): Q08 W = Q07 avanzo di competenza -/
theorem i12_q07_q08_1087 : concorda 1145342235 1145342235 := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1088 : RigaFCDE.totaleOk (⟨1635175036, 1540123266, 3175298302, 1751323698, 1639552972⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r3 Imposte, tasse e proventi assimilati: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1089 : ¬ RigaFCDE.minimoRispettato (⟨1635175036, 1540123266, 3175298302, 1751323698, 1639552972⟩ : RigaFCDE) := by decide

/-- Q18 r5 Imposte, tasse e proventi assimilati non accertati per cassa: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1090 : RigaFCDE.totaleOk (⟨1616774937, 1540123266, 3156898203, 1751323698, 1639552972⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r5 Imposte, tasse e proventi assimilati non accertati per cassa: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1091 : ¬ RigaFCDE.minimoRispettato (⟨1616774937, 1540123266, 3156898203, 1751323698, 1639552972⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1092 : RigaFCDE.totaleOk (⟨1647237963, 1558167990, 3205405953, 1751323698, 1639552972⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r9 TOTALE TITOLO 1: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1093 : ¬ RigaFCDE.minimoRispettato (⟨1647237963, 1558167990, 3205405953, 1751323698, 1639552972⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1094 : RigaFCDE.totaleOk (⟨165448819, 983823275, 1149272094, 845120984, 839744930⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1095 : ¬ RigaFCDE.minimoRispettato (⟨165448819, 983823275, 1149272094, 845120984, 839744930⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : totale residui (c) = (a) + (b) -/
theorem r13_fcde_1096 : RigaFCDE.totaleOk (⟨150449014, 551133341, 701582355, 613386928, 574681962⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r21 Proventi derivanti dall'attività di controllo e repressione : fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1097 : ¬ RigaFCDE.minimoRispettato (⟨150449014, 551133341, 701582355, 613386928, 574681962⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1098 : RigaFCDE.totaleOk (⟨177376781, 528339373, 705716154, 200971589, 200971589⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1099 : RigaFCDE.minimoRispettato (⟨177376781, 528339373, 705716154, 200971589, 200971589⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1100 : RigaFCDE.totaleOk (⟨493324187, 2075105997, 2568430184, 1659479501, 1615398481⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r25 TOTALE TITOLO 3: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1101 : ¬ RigaFCDE.minimoRispettato (⟨493324187, 2075105997, 2568430184, 1659479501, 1615398481⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1102 : RigaFCDE.totaleOk (⟨2708695717, 4210768127, 6919463844, 3410803199, 3254951453⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r46 TOTALE GENERALE: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1103 : ¬ RigaFCDE.minimoRispettato (⟨2708695717, 4210768127, 6919463844, 3410803199, 3254951453⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1104 : RigaFCDE.totaleOk (⟨2378967661, 3952642764, 6331610425, 3410803199, 3254951453⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1105 : ¬ RigaFCDE.minimoRispettato (⟨2378967661, 3952642764, 6331610425, 3410803199, 3254951453⟩ : RigaFCDE) := by decide

/-- FCDE: Q18 totale generale (e) = Q14 parte accantonata FCDE -/
theorem r13_fcde_1106 : concorda 3254951453 3254951453 := by decide

/-- Fondo cassa iniziale 2017 = fondo cassa finale 2016 -/
theorem r14_continuita_1107 : concorda 3021337240 3021337240 := by decide

/-- Residui attivi al 1/1/2017 (Q03 RS) = residui attivi al 31/12/2016 (Q14) -/
theorem r14_continuita_1108 : concorda 6158141303 6158141303 := by decide

/-- Residui passivi al 1/1/2017 (Q05 RS) = residui passivi al 31/12/2016 (Q14) -/
theorem r14_continuita_1109 : concorda 2591112563 2591112563 := by decide

/-- FPV di parte corrente in entrata 2017 = FPV corrente in spesa 2016 -/
theorem r14_continuita_1110 : concorda 299614030 299614030 := by decide

/-- FPV in c/capitale in entrata 2017 = FPV capitale + FPV attivita' finanziarie in spesa 2016 -/
theorem r14_continuita_1111 : concorda 661845739 661845739 := by decide

end Viterbo2017
end BilanciComuni
