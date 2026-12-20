import BilanciComuni.Regole

/-! Controlli sul rendiconto 2016 del comune Siracusa (codice ente 5190760170).
File generato da scripts/gen_lean.py: non modificare a mano. -/

namespace BilanciComuni
namespace Siracusa2016

/-- Q02 r9 Imposte tasse e proventi assimilati: EP = RS - RR + R -/
theorem r1_residui_0000 : RigaResidui.coerente ⟨7160731628, 1188672133, 585818397, 6557877892⟩ := by decide

/-- Q02 r10 Compartecipazioni di tributi: EP = RS - RR + R -/
theorem r1_residui_0001 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r11 Fondi perequativi da Amministrazioni Centrali: EP = RS - RR + R -/
theorem r1_residui_0002 : RigaResidui.coerente ⟨114305116, 55180660, (-59124456), 0⟩ := by decide

/-- Q02 r12 Fondi perequativi dalla Regione o Provincia autonoma: EP = RS - RR + R -/
theorem r1_residui_0003 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r13 Totale TITOLO 1: EP = RS - RR + R -/
theorem r1_residui_0004 : RigaResidui.coerente ⟨7275036744, 1243852793, 526693941, 6557877892⟩ := by decide

/-- Q02 r15 Trasferimenti correnti da Amministrazioni pubbliche: EP = RS - RR + R -/
theorem r1_residui_0005 : RigaResidui.coerente ⟨3294161524, 1445385371, (-33970340), 1814805813⟩ := by decide

/-- Q02 r16 Trasferimenti correnti da Famiglie: EP = RS - RR + R -/
theorem r1_residui_0006 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r17 Trasferimenti correnti da Imprese: EP = RS - RR + R -/
theorem r1_residui_0007 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r18 Trasferimenti correnti da Istituzioni Sociali Private: EP = RS - RR + R -/
theorem r1_residui_0008 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r19 Trasferimenti correnti dall'Unione Europea e dal Resto del Mondo: EP = RS - RR + R -/
theorem r1_residui_0009 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r20 Totale TITOLO 2: EP = RS - RR + R -/
theorem r1_residui_0010 : RigaResidui.coerente ⟨3294161524, 1445385371, (-33970340), 1814805813⟩ := by decide

/-- Q02 r22 Vendita di beni e servizi e proventi derivanti dalla gestione dei beni: EP = RS - RR + R -/
theorem r1_residui_0011 : RigaResidui.coerente ⟨1080702297, 161461526, (-64371037), 854869734⟩ := by decide

/-- Q02 r23 Proventi derivanti dall'attività di controllo e repressione delle irre: EP = RS - RR + R -/
theorem r1_residui_0012 : RigaResidui.coerente ⟨703243932, 25015373, 4164947, 682393506⟩ := by decide

/-- Q02 r24 Interessi attivi: EP = RS - RR + R -/
theorem r1_residui_0013 : RigaResidui.coerente ⟨4864706, 2208911, 173240, 2829035⟩ := by decide

/-- Q02 r25 Altre entrate da redditi da capitale: EP = RS - RR + R -/
theorem r1_residui_0014 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r26 Rimborsi e altre entrate correnti: EP = RS - RR + R -/
theorem r1_residui_0015 : RigaResidui.coerente ⟨304505815, 18050100, (-113789757), 172665958⟩ := by decide

/-- Q02 r27 Totale TITOLO 3: EP = RS - RR + R -/
theorem r1_residui_0016 : RigaResidui.coerente ⟨2093316750, 206735910, (-173822607), 1712758233⟩ := by decide

/-- Q02 r29 Tributi in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0017 : RigaResidui.coerente ⟨0, 735887, 735887, 0⟩ := by decide

/-- Q02 r30 Contributi agli investimenti: EP = RS - RR + R -/
theorem r1_residui_0018 : RigaResidui.coerente ⟨709348138, 19766836, (-13977180), 675604122⟩ := by decide

/-- Q02 r31 Altri trasferimenti in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0019 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r32 Entrate da alienazione di beni materiali e immateriali: EP = RS - RR + R -/
theorem r1_residui_0020 : RigaResidui.coerente ⟨500519252, 0, (-125731079), 374788173⟩ := by decide

/-- Q02 r33 Altre entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0021 : RigaResidui.coerente ⟨359107752, 3337991, (-19209067), 336560694⟩ := by decide

/-- Q02 r34 Totale TITOLO 4: EP = RS - RR + R -/
theorem r1_residui_0022 : RigaResidui.coerente ⟨1568975142, 23840714, (-158181439), 1386952989⟩ := by decide

/-- Q02 r36 Alienazione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0023 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r37 Riscossione di crediti di breve termine: EP = RS - RR + R -/
theorem r1_residui_0024 : RigaResidui.coerente ⟨205598, 0, (-205598), 0⟩ := by decide

/-- Q02 r38 Riscossione di crediti di medio e lungo termine: EP = RS - RR + R -/
theorem r1_residui_0025 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r39 Altre entrate per riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0026 : RigaResidui.coerente ⟨430308, 108699, (-120670), 200939⟩ := by decide

/-- Q02 r40 Totale TITOLO 5: EP = RS - RR + R -/
theorem r1_residui_0027 : RigaResidui.coerente ⟨635906, 108699, (-326268), 200939⟩ := by decide

/-- Q02 r42 Emissione di titoli obbligazionari: EP = RS - RR + R -/
theorem r1_residui_0028 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r43 Accensione Prestiti a breve termine: EP = RS - RR + R -/
theorem r1_residui_0029 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r44 Accensione Mutui e altri finanziamenti a medio lungo termine: EP = RS - RR + R -/
theorem r1_residui_0030 : RigaResidui.coerente ⟨438666237, 115116296, (-26016161), 297533780⟩ := by decide

/-- Q02 r45 Altre forme di indebitamento: EP = RS - RR + R -/
theorem r1_residui_0031 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r46 Totale TITOLO 6: EP = RS - RR + R -/
theorem r1_residui_0032 : RigaResidui.coerente ⟨438666237, 115116296, (-26016161), 297533780⟩ := by decide

/-- Q02 r48 Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0033 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r49 Totale TITOLO 7: EP = RS - RR + R -/
theorem r1_residui_0034 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r51 Entrate per partite di giro: EP = RS - RR + R -/
theorem r1_residui_0035 : RigaResidui.coerente ⟨718738125, 8140312, (-709321113), 1276700⟩ := by decide

/-- Q02 r52 Entrate per conto terzi: EP = RS - RR + R -/
theorem r1_residui_0036 : RigaResidui.coerente ⟨276857004, 0, (-18948493), 257908511⟩ := by decide

/-- Q02 r53 Totale TITOLO 9: EP = RS - RR + R -/
theorem r1_residui_0037 : RigaResidui.coerente ⟨995595129, 8140312, (-728269606), 259185211⟩ := by decide

/-- Q02 r55 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0038 : RigaResidui.coerente ⟨15666387432, 3043180095, (-593892480), 12029314857⟩ := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0039 : RigaResidui.coerente ⟨15666387432, 3043180095, (-593892480), 12029314857⟩ := by decide

/-- Q03 r9 TITOLO 1 - Entrate correnti di natura tributaria, contributiva e pereq: EP = RS - RR + R -/
theorem r1_residui_0040 : RigaResidui.coerente ⟨7275036744, 1243852793, 526693941, 6557877892⟩ := by decide

/-- Q03 r10 TITOLO 2 - Trasferimenti correnti: EP = RS - RR + R -/
theorem r1_residui_0041 : RigaResidui.coerente ⟨3294161524, 1445385371, (-33970340), 1814805813⟩ := by decide

/-- Q03 r11 TITOLO 3 - Entrate extratributarie: EP = RS - RR + R -/
theorem r1_residui_0042 : RigaResidui.coerente ⟨2093316750, 206735910, (-173822607), 1712758233⟩ := by decide

/-- Q03 r12 TITOLO 4 - Entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0043 : RigaResidui.coerente ⟨1568975142, 23840714, (-158181439), 1386952989⟩ := by decide

/-- Q03 r13 TITOLO 5 - Entrate da riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0044 : RigaResidui.coerente ⟨635906, 108699, (-326268), 200939⟩ := by decide

/-- Q03 r14 TITOLO 6 - Accensione prestiti: EP = RS - RR + R -/
theorem r1_residui_0045 : RigaResidui.coerente ⟨438666237, 115116296, (-26016161), 297533780⟩ := by decide

/-- Q03 r15 TITOLO 7 - Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0046 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r16 TITOLO 9 - Entrate per conto terzi e partite di giro: EP = RS - RR + R -/
theorem r1_residui_0047 : RigaResidui.coerente ⟨995595129, 8140312, (-728269606), 259185211⟩ := by decide

/-- Q03 r17 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0048 : RigaResidui.coerente ⟨15666387432, 3043180095, (-593892480), 12029314857⟩ := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0049 : RigaResidui.coerente ⟨15666387432, 3043180095, (-593892480), 12029314857⟩ := by decide

/-- Q04 r8 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0050 : RigaResidui.coerente ⟨85664304, 35041521, (-43029044), 7593739⟩ := by decide

/-- Q04 r9 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0051 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r10 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0052 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r11 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0053 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r12 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0054 : RigaResidui.coerente ⟨85664304, 35041521, (-43029044), 7593739⟩ := by decide

/-- Q04 r14 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0055 : RigaResidui.coerente ⟨74491835, 22174466, (-43820363), 8497006⟩ := by decide

/-- Q04 r15 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0056 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r16 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0057 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r17 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0058 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r18 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0059 : RigaResidui.coerente ⟨74491835, 22174466, (-43820363), 8497006⟩ := by decide

/-- Q04 r20 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0060 : RigaResidui.coerente ⟨176176287, 12455677, (-96121566), 67599044⟩ := by decide

/-- Q04 r21 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0061 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r22 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0062 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r23 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0063 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r24 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0064 : RigaResidui.coerente ⟨176176287, 12455677, (-96121566), 67599044⟩ := by decide

/-- Q04 r26 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0065 : RigaResidui.coerente ⟨43881568, 30897746, (-411167), 12572655⟩ := by decide

/-- Q04 r27 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0066 : RigaResidui.coerente ⟨1230660, 0, 0, 1230660⟩ := by decide

/-- Q04 r28 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0067 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r29 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0068 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r30 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0069 : RigaResidui.coerente ⟨45112228, 30897746, (-411167), 13803315⟩ := by decide

/-- Q04 r32 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0070 : RigaResidui.coerente ⟨105666364, 33363502, (-115708), 72187154⟩ := by decide

/-- Q04 r33 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0071 : RigaResidui.coerente ⟨25181668, 14668240, 0, 10513428⟩ := by decide

/-- Q04 r34 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0072 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r35 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0073 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r36 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0074 : RigaResidui.coerente ⟨130848032, 48031742, (-115708), 82700582⟩ := by decide

/-- Q04 r38 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0075 : RigaResidui.coerente ⟨51918779, 38750643, (-237674), 12930462⟩ := by decide

/-- Q04 r39 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0076 : RigaResidui.coerente ⟨37093235, 1537200, (-1735905), 33820130⟩ := by decide

/-- Q04 r40 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0077 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r41 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0078 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r42 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0079 : RigaResidui.coerente ⟨89012014, 40287843, (-1973579), 46750592⟩ := by decide

/-- Q04 r44 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0080 : RigaResidui.coerente ⟨6116781, 4207170, (-43057), 1866554⟩ := by decide

/-- Q04 r45 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0081 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r46 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0082 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r47 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0083 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r48 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0084 : RigaResidui.coerente ⟨6116781, 4207170, (-43057), 1866554⟩ := by decide

/-- Q04 r50 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0085 : RigaResidui.coerente ⟨36139498, 29292098, (-1538116), 5309284⟩ := by decide

/-- Q04 r51 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0086 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r52 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0087 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r53 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0088 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r54 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0089 : RigaResidui.coerente ⟨36139498, 29292098, (-1538116), 5309284⟩ := by decide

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
theorem r1_residui_0095 : RigaResidui.coerente ⟨19092430, 7852507, (-1175119), 10064804⟩ := by decide

/-- Q04 r63 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0096 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r64 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0097 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r65 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0098 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r66 Totale Programma 10: EP = RS - PR + R -/
theorem r1_residui_0099 : RigaResidui.coerente ⟨19092430, 7852507, (-1175119), 10064804⟩ := by decide

/-- VIOLAZIONE. Q04 r68 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem violazione_r1_residui_0100 : ¬ RigaResidui.coerente ⟨426970372, 398757377, (-2820655), 25385839⟩ := by decide

/-- Q04 r69 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0101 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r70 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0102 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r71 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0103 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- VIOLAZIONE. Q04 r72 Totale Programma 11: EP = RS - PR + R -/
theorem violazione_r1_residui_0104 : ¬ RigaResidui.coerente ⟨426970372, 398757377, (-2820655), 25385839⟩ := by decide

/-- VIOLAZIONE. Q04 r74 TOTALE MISSIONE 01: EP = RS - PR + R -/
theorem violazione_r1_residui_0105 : ¬ RigaResidui.coerente ⟨1089623781, 628998147, (-191048374), 269570759⟩ := by decide

/-- Q04 r78 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0106 : RigaResidui.coerente ⟨76524609, 24280158, (-210900), 52033551⟩ := by decide

/-- Q04 r79 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0107 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r80 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0108 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r81 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0109 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r82 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0110 : RigaResidui.coerente ⟨76524609, 24280158, (-210900), 52033551⟩ := by decide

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
theorem r1_residui_0116 : RigaResidui.coerente ⟨76524609, 24280158, (-210900), 52033551⟩ := by decide

/-- Q04 r94 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0117 : RigaResidui.coerente ⟨127454948, 88061773, (-2372381), 37020794⟩ := by decide

/-- Q04 r95 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0118 : RigaResidui.coerente ⟨3468138, 2887033, (-328814), 252291⟩ := by decide

/-- Q04 r96 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0119 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r97 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0120 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r98 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0121 : RigaResidui.coerente ⟨130923086, 90948806, (-2701195), 37273085⟩ := by decide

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
theorem r1_residui_0127 : RigaResidui.coerente ⟨130923086, 90948806, (-2701195), 37273085⟩ := by decide

/-- Q04 r110 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0128 : RigaResidui.coerente ⟨15637234, 11953121, 0, 3684113⟩ := by decide

/-- Q04 r111 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0129 : RigaResidui.coerente ⟨980163, 0, 0, 980163⟩ := by decide

/-- Q04 r112 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0130 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r113 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0131 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r114 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0132 : RigaResidui.coerente ⟨16617397, 11953121, 0, 4664276⟩ := by decide

/-- Q04 r116 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0133 : RigaResidui.coerente ⟨49596919, 34852323, (-152905), 14591691⟩ := by decide

/-- Q04 r117 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0134 : RigaResidui.coerente ⟨122105368, 80477103, (-5324073), 36304192⟩ := by decide

/-- Q04 r118 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0135 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r119 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0136 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r120 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0137 : RigaResidui.coerente ⟨171702287, 115329426, (-5476978), 50895883⟩ := by decide

/-- Q04 r122 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0138 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r123 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0139 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r124 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0140 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r125 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0141 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r126 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0142 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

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
theorem r1_residui_0148 : RigaResidui.coerente ⟨56780660, 7470723, (-5222855), 44087082⟩ := by decide

/-- Q04 r135 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0149 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r136 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0150 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r137 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0151 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r138 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0152 : RigaResidui.coerente ⟨56780660, 7470723, (-5222855), 44087082⟩ := by decide

/-- Q04 r140 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0153 : RigaResidui.coerente ⟨107865104, 29391439, (-52482663), 25991002⟩ := by decide

/-- Q04 r141 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0154 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r142 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0155 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r143 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0156 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r144 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0157 : RigaResidui.coerente ⟨107865104, 29391439, (-52482663), 25991002⟩ := by decide

/-- Q04 r146 TOTALE MISSIONE 04: EP = RS - PR + R -/
theorem r1_residui_0158 : RigaResidui.coerente ⟨352965448, 164144709, (-63182496), 125638243⟩ := by decide

/-- Q04 r150 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0159 : RigaResidui.coerente ⟨8101049, 4132181, (-96938), 3871930⟩ := by decide

/-- Q04 r151 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0160 : RigaResidui.coerente ⟨688621717, 73386931, (-22313684), 592921102⟩ := by decide

/-- Q04 r152 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0161 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r153 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0162 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r154 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0163 : RigaResidui.coerente ⟨696722766, 77519112, (-22410622), 596793032⟩ := by decide

/-- Q04 r156 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0164 : RigaResidui.coerente ⟨23044363, 11143396, (-6217037), 5683930⟩ := by decide

/-- Q04 r157 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0165 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r158 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0166 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r159 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0167 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r160 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0168 : RigaResidui.coerente ⟨23044363, 11143396, (-6217037), 5683930⟩ := by decide

/-- Q04 r162 TOTALE MISSIONE 05: EP = RS - PR + R -/
theorem r1_residui_0169 : RigaResidui.coerente ⟨719767129, 88662508, (-28627659), 602476962⟩ := by decide

/-- Q04 r166 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0170 : RigaResidui.coerente ⟨77513032, 47867863, (-434282), 29210887⟩ := by decide

/-- Q04 r167 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0171 : RigaResidui.coerente ⟨7934693, 875186, (-210060), 6849447⟩ := by decide

/-- Q04 r168 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0172 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r169 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0173 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r170 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0174 : RigaResidui.coerente ⟨85447725, 48743049, (-644342), 36060334⟩ := by decide

/-- Q04 r172 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0175 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r173 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0176 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r174 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0177 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r175 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0178 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r176 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0179 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r178 TOTALE MISSIONE 06: EP = RS - PR + R -/
theorem r1_residui_0180 : RigaResidui.coerente ⟨85447725, 48743049, (-644342), 36060334⟩ := by decide

/-- Q04 r182 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0181 : RigaResidui.coerente ⟨2494275, 1426263, (-117204), 950808⟩ := by decide

/-- Q04 r183 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0182 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r184 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0183 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r185 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0184 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r186 Totale programma 01: EP = RS - PR + R -/
theorem r1_residui_0185 : RigaResidui.coerente ⟨2494275, 1426263, (-117204), 950808⟩ := by decide

/-- Q04 r188 TOTALE MISSIONE 07: EP = RS - PR + R -/
theorem r1_residui_0186 : RigaResidui.coerente ⟨2494275, 1426263, (-117204), 950808⟩ := by decide

/-- Q04 r192 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0187 : RigaResidui.coerente ⟨38573228, 21583295, (-25486), 16964447⟩ := by decide

/-- Q04 r193 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0188 : RigaResidui.coerente ⟨6091548, 1532000, 0, 4559548⟩ := by decide

/-- Q04 r194 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0189 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r195 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0190 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r196 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0191 : RigaResidui.coerente ⟨44664776, 23115295, (-25486), 21523995⟩ := by decide

/-- Q04 r198 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0192 : RigaResidui.coerente ⟨10047741, 8966687, (-5063), 1075991⟩ := by decide

/-- Q04 r199 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0193 : RigaResidui.coerente ⟨38798247, 2998602, (-6952), 35792693⟩ := by decide

/-- Q04 r200 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0194 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r201 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0195 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r202 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0196 : RigaResidui.coerente ⟨48845988, 11965289, (-12015), 36868684⟩ := by decide

/-- Q04 r204 TOTALE MISSIONE 08: EP = RS - PR + R -/
theorem r1_residui_0197 : RigaResidui.coerente ⟨93510764, 35080584, (-37501), 58392679⟩ := by decide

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
theorem r1_residui_0203 : RigaResidui.coerente ⟨104871670, 22917058, (-24151), 81930461⟩ := by decide

/-- Q04 r215 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0204 : RigaResidui.coerente ⟨698733943, 50458312, (-573639760), 74635871⟩ := by decide

/-- Q04 r216 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0205 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r217 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0206 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r218 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0207 : RigaResidui.coerente ⟨803605613, 73375370, (-573663911), 156566332⟩ := by decide

/-- Q04 r220 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0208 : RigaResidui.coerente ⟨1090627163, 680262064, (-260523), 410104576⟩ := by decide

/-- Q04 r221 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0209 : RigaResidui.coerente ⟨47670082, 0, 0, 47670082⟩ := by decide

/-- Q04 r222 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0210 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r223 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0211 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r224 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0212 : RigaResidui.coerente ⟨1138297245, 680262064, (-260523), 457774658⟩ := by decide

/-- Q04 r226 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0213 : RigaResidui.coerente ⟨52322508, 87918, 0, 52234590⟩ := by decide

/-- Q04 r227 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0214 : RigaResidui.coerente ⟨60461843, 18996413, (-2686862), 38778568⟩ := by decide

/-- Q04 r228 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0215 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r229 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0216 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r230 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0217 : RigaResidui.coerente ⟨112784351, 19084331, (-2686862), 91013158⟩ := by decide

/-- Q04 r232 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0218 : RigaResidui.coerente ⟨3098536, 3098448, (-88), 0⟩ := by decide

/-- Q04 r233 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0219 : RigaResidui.coerente ⟨34000000, 10000000, 0, 24000000⟩ := by decide

/-- Q04 r234 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0220 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r235 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0221 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r236 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0222 : RigaResidui.coerente ⟨37098536, 13098448, (-88), 24000000⟩ := by decide

/-- Q04 r238 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0223 : RigaResidui.coerente ⟨225000, 96405, (-40728), 87867⟩ := by decide

/-- Q04 r239 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0224 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r240 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0225 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r241 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0226 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r242 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0227 : RigaResidui.coerente ⟨225000, 96405, (-40728), 87867⟩ := by decide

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
theorem r1_residui_0233 : RigaResidui.coerente ⟨158300, 68943, (-31057), 58300⟩ := by decide

/-- Q04 r251 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0234 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r252 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0235 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r253 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0236 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r254 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0237 : RigaResidui.coerente ⟨158300, 68943, (-31057), 58300⟩ := by decide

/-- Q04 r256 TOTALE MISSIONE 09: EP = RS - PR + R -/
theorem r1_residui_0238 : RigaResidui.coerente ⟨2092169045, 785985561, (-576683169), 729500315⟩ := by decide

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
theorem r1_residui_0244 : RigaResidui.coerente ⟨409680050, 190308674, 0, 219371376⟩ := by decide

/-- Q04 r267 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0245 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r268 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0246 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r269 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0247 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r270 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0248 : RigaResidui.coerente ⟨409680050, 190308674, 0, 219371376⟩ := by decide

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
theorem r1_residui_0254 : RigaResidui.coerente ⟨373977, 0, 0, 373977⟩ := by decide

/-- Q04 r279 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0255 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r280 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0256 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r281 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0257 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r282 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0258 : RigaResidui.coerente ⟨373977, 0, 0, 373977⟩ := by decide

/-- Q04 r284 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0259 : RigaResidui.coerente ⟨36301344, 27124929, (-80456), 9095959⟩ := by decide

/-- Q04 r285 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0260 : RigaResidui.coerente ⟨145127529, 54745679, (-59480122), 30901728⟩ := by decide

/-- Q04 r286 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0261 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r287 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0262 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r288 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0263 : RigaResidui.coerente ⟨181428873, 81870608, (-59560578), 39997687⟩ := by decide

/-- Q04 r290 TOTALE MISSIONE 10: EP = RS - PR + R -/
theorem r1_residui_0264 : RigaResidui.coerente ⟨591482900, 272179282, (-59560578), 259743040⟩ := by decide

/-- Q04 r294 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0265 : RigaResidui.coerente ⟨7370771, 4360555, (-1214490), 1795726⟩ := by decide

/-- Q04 r295 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0266 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r296 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0267 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r297 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0268 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r298 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0269 : RigaResidui.coerente ⟨7370771, 4360555, (-1214490), 1795726⟩ := by decide

/-- Q04 r300 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0270 : RigaResidui.coerente ⟨277475, 0, 0, 277475⟩ := by decide

/-- Q04 r301 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0271 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r302 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0272 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r303 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0273 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r304 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0274 : RigaResidui.coerente ⟨277475, 0, 0, 277475⟩ := by decide

/-- Q04 r306 TOTALE MISSIONE 11: EP = RS - PR + R -/
theorem r1_residui_0275 : RigaResidui.coerente ⟨7648246, 4360555, (-1214490), 2073201⟩ := by decide

/-- Q04 r310 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0276 : RigaResidui.coerente ⟨500569544, 215524269, (-4183064), 280862211⟩ := by decide

/-- Q04 r311 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0277 : RigaResidui.coerente ⟨6500000, 0, (-5520378), 979622⟩ := by decide

/-- Q04 r312 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0278 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r313 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0279 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r314 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0280 : RigaResidui.coerente ⟨507069544, 215524269, (-9703442), 281841833⟩ := by decide

/-- Q04 r316 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0281 : RigaResidui.coerente ⟨290934967, 122893108, (-36905209), 131136650⟩ := by decide

/-- Q04 r317 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0282 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r318 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0283 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r319 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0284 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r320 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0285 : RigaResidui.coerente ⟨290934967, 122893108, (-36905209), 131136650⟩ := by decide

/-- Q04 r322 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0286 : RigaResidui.coerente ⟨261760506, 83764203, (-196164), 177800139⟩ := by decide

/-- Q04 r323 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0287 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r324 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0288 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r325 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0289 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r326 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0290 : RigaResidui.coerente ⟨261760506, 83764203, (-196164), 177800139⟩ := by decide

/-- Q04 r328 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0291 : RigaResidui.coerente ⟨153646578, 25913731, (-3211230), 124521617⟩ := by decide

/-- Q04 r329 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0292 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r330 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0293 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r331 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0294 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r332 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0295 : RigaResidui.coerente ⟨153646578, 25913731, (-3211230), 124521617⟩ := by decide

/-- Q04 r334 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0296 : RigaResidui.coerente ⟨92811766, 24765250, 0, 68046516⟩ := by decide

/-- Q04 r335 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0297 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r336 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0298 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r337 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0299 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r338 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0300 : RigaResidui.coerente ⟨92811766, 24765250, 0, 68046516⟩ := by decide

/-- Q04 r340 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0301 : RigaResidui.coerente ⟨13802898, 11674760, 0, 2128138⟩ := by decide

/-- Q04 r341 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0302 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r342 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0303 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r343 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0304 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r344 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0305 : RigaResidui.coerente ⟨13802898, 11674760, 0, 2128138⟩ := by decide

/-- Q04 r346 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0306 : RigaResidui.coerente ⟨141752206, 57902023, (-61906300), 21943883⟩ := by decide

/-- Q04 r347 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0307 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r348 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0308 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r349 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0309 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r350 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0310 : RigaResidui.coerente ⟨141752206, 57902023, (-61906300), 21943883⟩ := by decide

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
theorem r1_residui_0316 : RigaResidui.coerente ⟨8047426, 6647413, (-114085), 1285928⟩ := by decide

/-- Q04 r359 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0317 : RigaResidui.coerente ⟨643, 643, 0, 0⟩ := by decide

/-- Q04 r360 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0318 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r361 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0319 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r362 Totale Programma 09: EP = RS - PR + R -/
theorem r1_residui_0320 : RigaResidui.coerente ⟨8048069, 6648056, (-114085), 1285928⟩ := by decide

/-- Q04 r364 TOTALE MISSIONE 12: EP = RS - PR + R -/
theorem r1_residui_0321 : RigaResidui.coerente ⟨1469826534, 549085400, (-112036430), 808704704⟩ := by decide

/-- Q04 r368 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0322 : RigaResidui.coerente ⟨2793214, 955075, 0, 1838139⟩ := by decide

/-- Q04 r369 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0323 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r370 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0324 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r371 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0325 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r372 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0326 : RigaResidui.coerente ⟨2793214, 955075, 0, 1838139⟩ := by decide

/-- Q04 r374 TOTALE MISSIONE 13: EP = RS - PR + R -/
theorem r1_residui_0327 : RigaResidui.coerente ⟨2793214, 955075, 0, 1838139⟩ := by decide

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
theorem r1_residui_0333 : RigaResidui.coerente ⟨29804817, 16839911, (-7584866), 5380040⟩ := by decide

/-- Q04 r385 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0334 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r386 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0335 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r387 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0336 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r388 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0337 : RigaResidui.coerente ⟨29804817, 16839911, (-7584866), 5380040⟩ := by decide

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
theorem r1_residui_0343 : RigaResidui.coerente ⟨3012759, 1214735, (-47520), 1750504⟩ := by decide

/-- Q04 r397 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0344 : RigaResidui.coerente ⟨5895127, 617181, 0, 5277946⟩ := by decide

/-- Q04 r398 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0345 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r399 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0346 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r400 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0347 : RigaResidui.coerente ⟨8907886, 1831916, (-47520), 7028450⟩ := by decide

/-- Q04 r402 TOTALE MISSIONE 14: EP = RS - PR + R -/
theorem r1_residui_0348 : RigaResidui.coerente ⟨38712703, 18671827, (-7632386), 12408490⟩ := by decide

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
theorem r1_residui_0359 : RigaResidui.coerente ⟨38552248, 37110296, (-80387), 1361565⟩ := by decide

/-- Q04 r419 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0360 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r420 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0361 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r421 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0362 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r422 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0363 : RigaResidui.coerente ⟨38552248, 37110296, (-80387), 1361565⟩ := by decide

/-- Q04 r424 TOTALE MISSIONE 15: EP = RS - PR + R -/
theorem r1_residui_0364 : RigaResidui.coerente ⟨38552248, 37110296, (-80387), 1361565⟩ := by decide

/-- Q04 r428 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0365 : RigaResidui.coerente ⟨1202735, 1174061, (-28674), 0⟩ := by decide

/-- Q04 r429 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0366 : RigaResidui.coerente ⟨56860, 56860, 0, 0⟩ := by decide

/-- Q04 r430 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0367 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r431 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0368 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r432 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0369 : RigaResidui.coerente ⟨1259595, 1230921, (-28674), 0⟩ := by decide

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
theorem r1_residui_0375 : RigaResidui.coerente ⟨1259595, 1230921, (-28674), 0⟩ := by decide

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
theorem r1_residui_0400 : RigaResidui.coerente ⟨57433482, 44469112, (-5190), 12959180⟩ := by decide

/-- Q04 r483 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0401 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r484 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0402 : RigaResidui.coerente ⟨57433482, 44469112, (-5190), 12959180⟩ := by decide

/-- Q04 r486 TOTALE MISSIONE 20: EP = RS - PR + R -/
theorem r1_residui_0403 : RigaResidui.coerente ⟨57433482, 44469112, (-5190), 12959180⟩ := by decide

/-- Q04 r490 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0404 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r491 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0405 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r493 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0406 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r494 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0407 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r496 TOTALE MISSIONE 50: EP = RS - PR + R -/
theorem r1_residui_0408 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r500 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0409 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r501 Titolo 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0410 : RigaResidui.coerente ⟨1024374699, 1024374699, 0, 0⟩ := by decide

/-- Q04 r502 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0411 : RigaResidui.coerente ⟨1024374699, 1024374699, 0, 0⟩ := by decide

/-- Q04 r504 TOTALE MISSIONE 60: EP = RS - PR + R -/
theorem r1_residui_0412 : RigaResidui.coerente ⟨1024374699, 1024374699, 0, 0⟩ := by decide

/-- Q04 r508 Titolo 7 - Spese per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0413 : RigaResidui.coerente ⟨840787593, 12661561, (-756638797), 71487235⟩ := by decide

/-- Q04 r509 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0414 : RigaResidui.coerente ⟨840787593, 12661561, (-756638797), 71487235⟩ := by decide

/-- Q04 r511 TOTALE MISSIONE 99: EP = RS - PR + R -/
theorem r1_residui_0415 : RigaResidui.coerente ⟨840787593, 12661561, (-756638797), 71487235⟩ := by decide

/-- VIOLAZIONE. Q04 r515 TOTALE MISSIONI: EP = RS - PR + R -/
theorem violazione_r1_residui_0416 : ¬ RigaResidui.coerente ⟨8716297076, 3833368513, (-1800449772), 3082472290⟩ := by decide

/-- VIOLAZIONE. Q04 r519 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem violazione_r1_residui_0417 : ¬ RigaResidui.coerente ⟨8716297076, 3833368513, (-1800449772), 3082472290⟩ := by decide

/-- VIOLAZIONE. Q05 r7 TITOLO 1 - Spese correnti: EP = RS - PR + R -/
theorem violazione_r1_residui_0418 : ¬ RigaResidui.coerente ⟨4921183320, 2483094870, (-372564365), 2065517584⟩ := by decide

/-- Q05 r8 TITOLO 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0419 : RigaResidui.coerente ⟨1929951464, 313237383, (-671246610), 945467471⟩ := by decide

/-- Q05 r9 TITOLO 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0420 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r10 TITOLO 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0421 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r11 TITOLO 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0422 : RigaResidui.coerente ⟨1024374699, 1024374699, 0, 0⟩ := by decide

/-- Q05 r12 TITOLO 7 - Uscite per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0423 : RigaResidui.coerente ⟨840787593, 12661561, (-756638797), 71487235⟩ := by decide

/-- VIOLAZIONE. Q05 r13 TOTALE TITOLI: EP = RS - PR + R -/
theorem violazione_r1_residui_0424 : ¬ RigaResidui.coerente ⟨8716297076, 3833368513, (-1800449772), 3082472290⟩ := by decide

/-- VIOLAZIONE. Q05 r14 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem violazione_r1_residui_0425 : ¬ RigaResidui.coerente ⟨8716297076, 3833368513, (-1800449772), 3082472290⟩ := by decide

/-- VIOLAZIONE. Q06 r7 MISSIONE 01 - Servizi istituzionali e generali, di gestione: EP = RS - PR + R -/
theorem violazione_r1_residui_0426 : ¬ RigaResidui.coerente ⟨1089623781, 628998147, (-191048374), 269570759⟩ := by decide

/-- Q06 r8 MISSIONE 02 - Giustizia: EP = RS - PR + R -/
theorem r1_residui_0427 : RigaResidui.coerente ⟨76524609, 24280158, (-210900), 52033551⟩ := by decide

/-- Q06 r9 MISSIONE 03 - Ordine pubblico e sicurezza: EP = RS - PR + R -/
theorem r1_residui_0428 : RigaResidui.coerente ⟨130923086, 90948806, (-2701195), 37273085⟩ := by decide

/-- Q06 r10 MISSIONE 04 - Istruzione e diritto allo studio: EP = RS - PR + R -/
theorem r1_residui_0429 : RigaResidui.coerente ⟨352965448, 164144709, (-63182496), 125638243⟩ := by decide

/-- Q06 r11 MISSIONE 05 - Tutela e valorizzazione dei beni e delle attività cultur: EP = RS - PR + R -/
theorem r1_residui_0430 : RigaResidui.coerente ⟨719767129, 88662508, (-28627659), 602476962⟩ := by decide

/-- Q06 r12 MISSIONE 06 - Politiche giovanili, sport e tempo libero: EP = RS - PR + R -/
theorem r1_residui_0431 : RigaResidui.coerente ⟨85447725, 48743049, (-644342), 36060334⟩ := by decide

/-- Q06 r13 MISSIONE 07 - Turismo: EP = RS - PR + R -/
theorem r1_residui_0432 : RigaResidui.coerente ⟨2494275, 1426263, (-117204), 950808⟩ := by decide

/-- Q06 r14 MISSIONE 08 - Assetto del territorio ed edilizia abitativa: EP = RS - PR + R -/
theorem r1_residui_0433 : RigaResidui.coerente ⟨93510764, 35080584, (-37501), 58392679⟩ := by decide

/-- Q06 r15 MISSIONE 09 - Sviluppo sostenibile e tutela del territorio e dell'ambi: EP = RS - PR + R -/
theorem r1_residui_0434 : RigaResidui.coerente ⟨2092169045, 785985561, (-576683169), 729500315⟩ := by decide

/-- Q06 r16 MISSIONE 10 - Trasporti e diritto alla mobilità: EP = RS - PR + R -/
theorem r1_residui_0435 : RigaResidui.coerente ⟨591482900, 272179282, (-59560578), 259743040⟩ := by decide

/-- Q06 r17 MISSIONE 11 - Soccorso civile: EP = RS - PR + R -/
theorem r1_residui_0436 : RigaResidui.coerente ⟨7648246, 4360555, (-1214490), 2073201⟩ := by decide

/-- Q06 r18 MISSIONE 12 - Diritti sociali, politiche sociali e famiglia: EP = RS - PR + R -/
theorem r1_residui_0437 : RigaResidui.coerente ⟨1469826534, 549085400, (-112036430), 808704704⟩ := by decide

/-- Q06 r19 MISSIONE 13 - Tutela della salute: EP = RS - PR + R -/
theorem r1_residui_0438 : RigaResidui.coerente ⟨2793214, 955075, 0, 1838139⟩ := by decide

/-- Q06 r20 MISSIONE 14 - Sviluppo economico e competitività: EP = RS - PR + R -/
theorem r1_residui_0439 : RigaResidui.coerente ⟨38712703, 18671827, (-7632386), 12408490⟩ := by decide

/-- Q06 r21 MISSIONE 15 - Politiche per il lavoro e la formazione professionale: EP = RS - PR + R -/
theorem r1_residui_0440 : RigaResidui.coerente ⟨38552248, 37110296, (-80387), 1361565⟩ := by decide

/-- Q06 r22 MISSIONE 16 - Agricoltura, politiche agroalimentari e pesca: EP = RS - PR + R -/
theorem r1_residui_0441 : RigaResidui.coerente ⟨1259595, 1230921, (-28674), 0⟩ := by decide

/-- Q06 r23 MISSIONE 17 - Energia e diversificazione delle fonti energetiche: EP = RS - PR + R -/
theorem r1_residui_0442 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r24 MISSIONE 18 - Relazioni con le altre autonomie territoriali e locali: EP = RS - PR + R -/
theorem r1_residui_0443 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r25 MISSIONE 19 - Relazioni internazionali: EP = RS - PR + R -/
theorem r1_residui_0444 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r26 MISSIONE 20 - Fondi e accantonamenti: EP = RS - PR + R -/
theorem r1_residui_0445 : RigaResidui.coerente ⟨57433482, 44469112, (-5190), 12959180⟩ := by decide

/-- Q06 r27 MISSIONE 50 - Debito pubblico: EP = RS - PR + R -/
theorem r1_residui_0446 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r28 MISSIONE 60 - Anticipazioni finanziarie: EP = RS - PR + R -/
theorem r1_residui_0447 : RigaResidui.coerente ⟨1024374699, 1024374699, 0, 0⟩ := by decide

/-- Q06 r29 MISSIONE 99 - Servizi per conto terzi: EP = RS - PR + R -/
theorem r1_residui_0448 : RigaResidui.coerente ⟨840787593, 12661561, (-756638797), 71487235⟩ := by decide

/-- VIOLAZIONE. Q06 r30 TOTALE MISSIONI: EP = RS - PR + R -/
theorem violazione_r1_residui_0449 : ¬ RigaResidui.coerente ⟨8716297076, 3833368513, (-1800449772), 3082472290⟩ := by decide

/-- VIOLAZIONE. Q06 r31 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem violazione_r1_residui_0450 : ¬ RigaResidui.coerente ⟨8716297076, 3833368513, (-1800449772), 3082472290⟩ := by decide

/-- Q02 r13 Totale TITOLO 1 [RS] = somma di 4 righe -/
theorem r2_somme_0451 : sommaOk 7275036744 [7160731628, 0, 114305116, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [X] = somma di 4 righe -/
theorem r2_somme_0452 : sommaOk 1243852793 [1188672133, 0, 55180660, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [R] = somma di 4 righe -/
theorem r2_somme_0453 : sommaOk 526693941 [585818397, 0, (-59124456), 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [EP] = somma di 4 righe -/
theorem r2_somme_0454 : sommaOk 6557877892 [6557877892, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [RS] = somma di 5 righe -/
theorem r2_somme_0455 : sommaOk 3294161524 [3294161524, 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [X] = somma di 5 righe -/
theorem r2_somme_0456 : sommaOk 1445385371 [1445385371, 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [R] = somma di 5 righe -/
theorem r2_somme_0457 : sommaOk (-33970340) [(-33970340), 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [EP] = somma di 5 righe -/
theorem r2_somme_0458 : sommaOk 1814805813 [1814805813, 0, 0, 0, 0] := by decide

/-- Q02 r27 Totale TITOLO 3 [RS] = somma di 5 righe -/
theorem r2_somme_0459 : sommaOk 2093316750 [1080702297, 703243932, 4864706, 0, 304505815] := by decide

/-- Q02 r27 Totale TITOLO 3 [X] = somma di 5 righe -/
theorem r2_somme_0460 : sommaOk 206735910 [161461526, 25015373, 2208911, 0, 18050100] := by decide

/-- Q02 r27 Totale TITOLO 3 [R] = somma di 5 righe -/
theorem r2_somme_0461 : sommaOk (-173822607) [(-64371037), 4164947, 173240, 0, (-113789757)] := by decide

/-- Q02 r27 Totale TITOLO 3 [EP] = somma di 5 righe -/
theorem r2_somme_0462 : sommaOk 1712758233 [854869734, 682393506, 2829035, 0, 172665958] := by decide

/-- Q02 r34 Totale TITOLO 4 [RS] = somma di 5 righe -/
theorem r2_somme_0463 : sommaOk 1568975142 [0, 709348138, 0, 500519252, 359107752] := by decide

/-- Q02 r34 Totale TITOLO 4 [X] = somma di 5 righe -/
theorem r2_somme_0464 : sommaOk 23840714 [735887, 19766836, 0, 0, 3337991] := by decide

/-- Q02 r34 Totale TITOLO 4 [R] = somma di 5 righe -/
theorem r2_somme_0465 : sommaOk (-158181439) [735887, (-13977180), 0, (-125731079), (-19209067)] := by decide

/-- Q02 r34 Totale TITOLO 4 [EP] = somma di 5 righe -/
theorem r2_somme_0466 : sommaOk 1386952989 [0, 675604122, 0, 374788173, 336560694] := by decide

/-- Q02 r40 Totale TITOLO 5 [RS] = somma di 4 righe -/
theorem r2_somme_0467 : sommaOk 635906 [0, 205598, 0, 430308] := by decide

/-- Q02 r40 Totale TITOLO 5 [X] = somma di 4 righe -/
theorem r2_somme_0468 : sommaOk 108699 [0, 0, 0, 108699] := by decide

/-- Q02 r40 Totale TITOLO 5 [R] = somma di 4 righe -/
theorem r2_somme_0469 : sommaOk (-326268) [0, (-205598), 0, (-120670)] := by decide

/-- Q02 r40 Totale TITOLO 5 [EP] = somma di 4 righe -/
theorem r2_somme_0470 : sommaOk 200939 [0, 0, 0, 200939] := by decide

/-- Q02 r46 Totale TITOLO 6 [RS] = somma di 4 righe -/
theorem r2_somme_0471 : sommaOk 438666237 [0, 0, 438666237, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [X] = somma di 4 righe -/
theorem r2_somme_0472 : sommaOk 115116296 [0, 0, 115116296, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [R] = somma di 4 righe -/
theorem r2_somme_0473 : sommaOk (-26016161) [0, 0, (-26016161), 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [EP] = somma di 4 righe -/
theorem r2_somme_0474 : sommaOk 297533780 [0, 0, 297533780, 0] := by decide

/-- Q02 r49 Totale TITOLO 7 [RS] = somma di 1 righe -/
theorem r2_somme_0475 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [X] = somma di 1 righe -/
theorem r2_somme_0476 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [R] = somma di 1 righe -/
theorem r2_somme_0477 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [EP] = somma di 1 righe -/
theorem r2_somme_0478 : sommaOk 0 [0] := by decide

/-- Q02 r53 Totale TITOLO 9 [RS] = somma di 2 righe -/
theorem r2_somme_0479 : sommaOk 995595129 [718738125, 276857004] := by decide

/-- Q02 r53 Totale TITOLO 9 [X] = somma di 2 righe -/
theorem r2_somme_0480 : sommaOk 8140312 [8140312, 0] := by decide

/-- Q02 r53 Totale TITOLO 9 [R] = somma di 2 righe -/
theorem r2_somme_0481 : sommaOk (-728269606) [(-709321113), (-18948493)] := by decide

/-- Q02 r53 Totale TITOLO 9 [EP] = somma di 2 righe -/
theorem r2_somme_0482 : sommaOk 259185211 [1276700, 257908511] := by decide

/-- Q02 r55 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0483 : sommaOk 15666387432 [7275036744, 3294161524, 2093316750, 1568975142, 635906, 438666237, 0, 995595129] := by decide

/-- Q02 r55 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0484 : sommaOk 3043180095 [1243852793, 1445385371, 206735910, 23840714, 108699, 115116296, 0, 8140312] := by decide

/-- Q02 r55 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0485 : sommaOk (-593892480) [526693941, (-33970340), (-173822607), (-158181439), (-326268), (-26016161), 0, (-728269606)] := by decide

/-- Q02 r55 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0486 : sommaOk 12029314857 [6557877892, 1814805813, 1712758233, 1386952989, 200939, 297533780, 0, 259185211] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0487 : sommaOk 15666387432 [15666387432] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0488 : sommaOk 3043180095 [3043180095] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0489 : sommaOk (-593892480) [(-593892480)] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0490 : sommaOk 12029314857 [12029314857] := by decide

/-- Q03 r17 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0491 : sommaOk 15666387432 [7275036744, 3294161524, 2093316750, 1568975142, 635906, 438666237, 0, 995595129] := by decide

/-- Q03 r17 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0492 : sommaOk 3043180095 [1243852793, 1445385371, 206735910, 23840714, 108699, 115116296, 0, 8140312] := by decide

/-- Q03 r17 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0493 : sommaOk (-593892480) [526693941, (-33970340), (-173822607), (-158181439), (-326268), (-26016161), 0, (-728269606)] := by decide

/-- Q03 r17 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0494 : sommaOk 12029314857 [6557877892, 1814805813, 1712758233, 1386952989, 200939, 297533780, 0, 259185211] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0495 : sommaOk 15666387432 [15666387432] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0496 : sommaOk 3043180095 [3043180095] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0497 : sommaOk (-593892480) [(-593892480)] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0498 : sommaOk 12029314857 [12029314857] := by decide

/-- Q04 r12 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0499 : sommaOk 85664304 [85664304, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0500 : sommaOk 35041521 [35041521, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0501 : sommaOk (-43029044) [(-43029044), 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0502 : sommaOk 7593739 [7593739, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0503 : sommaOk 74491835 [74491835, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0504 : sommaOk 22174466 [22174466, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0505 : sommaOk (-43820363) [(-43820363), 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0506 : sommaOk 8497006 [8497006, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0507 : sommaOk 176176287 [176176287, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0508 : sommaOk 12455677 [12455677, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0509 : sommaOk (-96121566) [(-96121566), 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0510 : sommaOk 67599044 [67599044, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0511 : sommaOk 45112228 [43881568, 1230660, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0512 : sommaOk 30897746 [30897746, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0513 : sommaOk (-411167) [(-411167), 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0514 : sommaOk 13803315 [12572655, 1230660, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0515 : sommaOk 130848032 [105666364, 25181668, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0516 : sommaOk 48031742 [33363502, 14668240, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0517 : sommaOk (-115708) [(-115708), 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0518 : sommaOk 82700582 [72187154, 10513428, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0519 : sommaOk 89012014 [51918779, 37093235, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0520 : sommaOk 40287843 [38750643, 1537200, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0521 : sommaOk (-1973579) [(-237674), (-1735905), 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0522 : sommaOk 46750592 [12930462, 33820130, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0523 : sommaOk 6116781 [6116781, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0524 : sommaOk 4207170 [4207170, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0525 : sommaOk (-43057) [(-43057), 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0526 : sommaOk 1866554 [1866554, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0527 : sommaOk 36139498 [36139498, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0528 : sommaOk 29292098 [29292098, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0529 : sommaOk (-1538116) [(-1538116), 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0530 : sommaOk 5309284 [5309284, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0531 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0532 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0533 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0534 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [RS] = somma di 4 righe -/
theorem r2_somme_0535 : sommaOk 19092430 [19092430, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [X] = somma di 4 righe -/
theorem r2_somme_0536 : sommaOk 7852507 [7852507, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [R] = somma di 4 righe -/
theorem r2_somme_0537 : sommaOk (-1175119) [(-1175119), 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [EP] = somma di 4 righe -/
theorem r2_somme_0538 : sommaOk 10064804 [10064804, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [RS] = somma di 4 righe -/
theorem r2_somme_0539 : sommaOk 426970372 [426970372, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [X] = somma di 4 righe -/
theorem r2_somme_0540 : sommaOk 398757377 [398757377, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [R] = somma di 4 righe -/
theorem r2_somme_0541 : sommaOk (-2820655) [(-2820655), 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [EP] = somma di 4 righe -/
theorem r2_somme_0542 : sommaOk 25385839 [25385839, 0, 0, 0] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [RS] = somma di 11 righe -/
theorem r2_somme_0543 : sommaOk 1089623781 [85664304, 74491835, 176176287, 45112228, 130848032, 89012014, 6116781, 36139498, 0, 19092430, 426970372] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [X] = somma di 11 righe -/
theorem r2_somme_0544 : sommaOk 628998147 [35041521, 22174466, 12455677, 30897746, 48031742, 40287843, 4207170, 29292098, 0, 7852507, 398757377] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [R] = somma di 11 righe -/
theorem r2_somme_0545 : sommaOk (-191048374) [(-43029044), (-43820363), (-96121566), (-411167), (-115708), (-1973579), (-43057), (-1538116), 0, (-1175119), (-2820655)] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [EP] = somma di 11 righe -/
theorem r2_somme_0546 : sommaOk 269570759 [7593739, 8497006, 67599044, 13803315, 82700582, 46750592, 1866554, 5309284, 0, 10064804, 25385839] := by decide

/-- Q04 r82 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0547 : sommaOk 76524609 [76524609, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0548 : sommaOk 24280158 [24280158, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0549 : sommaOk (-210900) [(-210900), 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0550 : sommaOk 52033551 [52033551, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0551 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0552 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0553 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0554 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [RS] = somma di 2 righe -/
theorem r2_somme_0555 : sommaOk 76524609 [76524609, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [X] = somma di 2 righe -/
theorem r2_somme_0556 : sommaOk 24280158 [24280158, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [R] = somma di 2 righe -/
theorem r2_somme_0557 : sommaOk (-210900) [(-210900), 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [EP] = somma di 2 righe -/
theorem r2_somme_0558 : sommaOk 52033551 [52033551, 0] := by decide

/-- Q04 r98 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0559 : sommaOk 130923086 [127454948, 3468138, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0560 : sommaOk 90948806 [88061773, 2887033, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0561 : sommaOk (-2701195) [(-2372381), (-328814), 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0562 : sommaOk 37273085 [37020794, 252291, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0563 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0564 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0565 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0566 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [RS] = somma di 2 righe -/
theorem r2_somme_0567 : sommaOk 130923086 [130923086, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [X] = somma di 2 righe -/
theorem r2_somme_0568 : sommaOk 90948806 [90948806, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [R] = somma di 2 righe -/
theorem r2_somme_0569 : sommaOk (-2701195) [(-2701195), 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [EP] = somma di 2 righe -/
theorem r2_somme_0570 : sommaOk 37273085 [37273085, 0] := by decide

/-- Q04 r114 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0571 : sommaOk 16617397 [15637234, 980163, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0572 : sommaOk 11953121 [11953121, 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0573 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0574 : sommaOk 4664276 [3684113, 980163, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0575 : sommaOk 171702287 [49596919, 122105368, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0576 : sommaOk 115329426 [34852323, 80477103, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0577 : sommaOk (-5476978) [(-152905), (-5324073), 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0578 : sommaOk 50895883 [14591691, 36304192, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0579 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0580 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0581 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0582 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0583 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0584 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0585 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0586 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0587 : sommaOk 56780660 [56780660, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0588 : sommaOk 7470723 [7470723, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0589 : sommaOk (-5222855) [(-5222855), 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0590 : sommaOk 44087082 [44087082, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0591 : sommaOk 107865104 [107865104, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0592 : sommaOk 29391439 [29391439, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0593 : sommaOk (-52482663) [(-52482663), 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0594 : sommaOk 25991002 [25991002, 0, 0, 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [RS] = somma di 6 righe -/
theorem r2_somme_0595 : sommaOk 352965448 [16617397, 171702287, 0, 0, 56780660, 107865104] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [X] = somma di 6 righe -/
theorem r2_somme_0596 : sommaOk 164144709 [11953121, 115329426, 0, 0, 7470723, 29391439] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [R] = somma di 6 righe -/
theorem r2_somme_0597 : sommaOk (-63182496) [0, (-5476978), 0, 0, (-5222855), (-52482663)] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [EP] = somma di 6 righe -/
theorem r2_somme_0598 : sommaOk 125638243 [4664276, 50895883, 0, 0, 44087082, 25991002] := by decide

/-- Q04 r154 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0599 : sommaOk 696722766 [8101049, 688621717, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0600 : sommaOk 77519112 [4132181, 73386931, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0601 : sommaOk (-22410622) [(-96938), (-22313684), 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0602 : sommaOk 596793032 [3871930, 592921102, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0603 : sommaOk 23044363 [23044363, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0604 : sommaOk 11143396 [11143396, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0605 : sommaOk (-6217037) [(-6217037), 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0606 : sommaOk 5683930 [5683930, 0, 0, 0] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [RS] = somma di 2 righe -/
theorem r2_somme_0607 : sommaOk 719767129 [696722766, 23044363] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [X] = somma di 2 righe -/
theorem r2_somme_0608 : sommaOk 88662508 [77519112, 11143396] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [R] = somma di 2 righe -/
theorem r2_somme_0609 : sommaOk (-28627659) [(-22410622), (-6217037)] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [EP] = somma di 2 righe -/
theorem r2_somme_0610 : sommaOk 602476962 [596793032, 5683930] := by decide

/-- Q04 r170 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0611 : sommaOk 85447725 [77513032, 7934693, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0612 : sommaOk 48743049 [47867863, 875186, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0613 : sommaOk (-644342) [(-434282), (-210060), 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0614 : sommaOk 36060334 [29210887, 6849447, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0615 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0616 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0617 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0618 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [RS] = somma di 2 righe -/
theorem r2_somme_0619 : sommaOk 85447725 [85447725, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [X] = somma di 2 righe -/
theorem r2_somme_0620 : sommaOk 48743049 [48743049, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [R] = somma di 2 righe -/
theorem r2_somme_0621 : sommaOk (-644342) [(-644342), 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [EP] = somma di 2 righe -/
theorem r2_somme_0622 : sommaOk 36060334 [36060334, 0] := by decide

/-- Q04 r186 Totale programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0623 : sommaOk 2494275 [2494275, 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0624 : sommaOk 1426263 [1426263, 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0625 : sommaOk (-117204) [(-117204), 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0626 : sommaOk 950808 [950808, 0, 0, 0] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [RS] = somma di 1 righe -/
theorem r2_somme_0627 : sommaOk 2494275 [2494275] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [X] = somma di 1 righe -/
theorem r2_somme_0628 : sommaOk 1426263 [1426263] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [R] = somma di 1 righe -/
theorem r2_somme_0629 : sommaOk (-117204) [(-117204)] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [EP] = somma di 1 righe -/
theorem r2_somme_0630 : sommaOk 950808 [950808] := by decide

/-- Q04 r196 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0631 : sommaOk 44664776 [38573228, 6091548, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0632 : sommaOk 23115295 [21583295, 1532000, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0633 : sommaOk (-25486) [(-25486), 0, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0634 : sommaOk 21523995 [16964447, 4559548, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0635 : sommaOk 48845988 [10047741, 38798247, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0636 : sommaOk 11965289 [8966687, 2998602, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0637 : sommaOk (-12015) [(-5063), (-6952), 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0638 : sommaOk 36868684 [1075991, 35792693, 0, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [RS] = somma di 2 righe -/
theorem r2_somme_0639 : sommaOk 93510764 [44664776, 48845988] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [X] = somma di 2 righe -/
theorem r2_somme_0640 : sommaOk 35080584 [23115295, 11965289] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [R] = somma di 2 righe -/
theorem r2_somme_0641 : sommaOk (-37501) [(-25486), (-12015)] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [EP] = somma di 2 righe -/
theorem r2_somme_0642 : sommaOk 58392679 [21523995, 36868684] := by decide

/-- Q04 r212 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0643 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0644 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0645 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0646 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0647 : sommaOk 803605613 [104871670, 698733943, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0648 : sommaOk 73375370 [22917058, 50458312, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0649 : sommaOk (-573663911) [(-24151), (-573639760), 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0650 : sommaOk 156566332 [81930461, 74635871, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0651 : sommaOk 1138297245 [1090627163, 47670082, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0652 : sommaOk 680262064 [680262064, 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0653 : sommaOk (-260523) [(-260523), 0, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0654 : sommaOk 457774658 [410104576, 47670082, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0655 : sommaOk 112784351 [52322508, 60461843, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0656 : sommaOk 19084331 [87918, 18996413, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0657 : sommaOk (-2686862) [0, (-2686862), 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0658 : sommaOk 91013158 [52234590, 38778568, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0659 : sommaOk 37098536 [3098536, 34000000, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0660 : sommaOk 13098448 [3098448, 10000000, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0661 : sommaOk (-88) [(-88), 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0662 : sommaOk 24000000 [0, 24000000, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0663 : sommaOk 225000 [225000, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0664 : sommaOk 96405 [96405, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0665 : sommaOk (-40728) [(-40728), 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0666 : sommaOk 87867 [87867, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0667 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0668 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0669 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0670 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0671 : sommaOk 158300 [158300, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0672 : sommaOk 68943 [68943, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0673 : sommaOk (-31057) [(-31057), 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0674 : sommaOk 58300 [58300, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [RS] = somma di 8 righe -/
theorem r2_somme_0675 : sommaOk 2092169045 [0, 803605613, 1138297245, 112784351, 37098536, 225000, 0, 158300] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [X] = somma di 8 righe -/
theorem r2_somme_0676 : sommaOk 785985561 [0, 73375370, 680262064, 19084331, 13098448, 96405, 0, 68943] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [R] = somma di 8 righe -/
theorem r2_somme_0677 : sommaOk (-576683169) [0, (-573663911), (-260523), (-2686862), (-88), (-40728), 0, (-31057)] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [EP] = somma di 8 righe -/
theorem r2_somme_0678 : sommaOk 729500315 [0, 156566332, 457774658, 91013158, 24000000, 87867, 0, 58300] := by decide

/-- Q04 r264 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0679 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0680 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0681 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0682 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0683 : sommaOk 409680050 [409680050, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0684 : sommaOk 190308674 [190308674, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0685 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0686 : sommaOk 219371376 [219371376, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0687 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0688 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0689 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0690 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0691 : sommaOk 373977 [373977, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0692 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0693 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0694 : sommaOk 373977 [373977, 0, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0695 : sommaOk 181428873 [36301344, 145127529, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0696 : sommaOk 81870608 [27124929, 54745679, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0697 : sommaOk (-59560578) [(-80456), (-59480122), 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0698 : sommaOk 39997687 [9095959, 30901728, 0, 0] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [RS] = somma di 5 righe -/
theorem r2_somme_0699 : sommaOk 591482900 [0, 409680050, 0, 373977, 181428873] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [X] = somma di 5 righe -/
theorem r2_somme_0700 : sommaOk 272179282 [0, 190308674, 0, 0, 81870608] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [R] = somma di 5 righe -/
theorem r2_somme_0701 : sommaOk (-59560578) [0, 0, 0, 0, (-59560578)] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [EP] = somma di 5 righe -/
theorem r2_somme_0702 : sommaOk 259743040 [0, 219371376, 0, 373977, 39997687] := by decide

/-- Q04 r298 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0703 : sommaOk 7370771 [7370771, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0704 : sommaOk 4360555 [4360555, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0705 : sommaOk (-1214490) [(-1214490), 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0706 : sommaOk 1795726 [1795726, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0707 : sommaOk 277475 [277475, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0708 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0709 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0710 : sommaOk 277475 [277475, 0, 0, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [RS] = somma di 2 righe -/
theorem r2_somme_0711 : sommaOk 7648246 [7370771, 277475] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [X] = somma di 2 righe -/
theorem r2_somme_0712 : sommaOk 4360555 [4360555, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [R] = somma di 2 righe -/
theorem r2_somme_0713 : sommaOk (-1214490) [(-1214490), 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [EP] = somma di 2 righe -/
theorem r2_somme_0714 : sommaOk 2073201 [1795726, 277475] := by decide

/-- Q04 r314 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0715 : sommaOk 507069544 [500569544, 6500000, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0716 : sommaOk 215524269 [215524269, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0717 : sommaOk (-9703442) [(-4183064), (-5520378), 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0718 : sommaOk 281841833 [280862211, 979622, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0719 : sommaOk 290934967 [290934967, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0720 : sommaOk 122893108 [122893108, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0721 : sommaOk (-36905209) [(-36905209), 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0722 : sommaOk 131136650 [131136650, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0723 : sommaOk 261760506 [261760506, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0724 : sommaOk 83764203 [83764203, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0725 : sommaOk (-196164) [(-196164), 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0726 : sommaOk 177800139 [177800139, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0727 : sommaOk 153646578 [153646578, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0728 : sommaOk 25913731 [25913731, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0729 : sommaOk (-3211230) [(-3211230), 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0730 : sommaOk 124521617 [124521617, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0731 : sommaOk 92811766 [92811766, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0732 : sommaOk 24765250 [24765250, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0733 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0734 : sommaOk 68046516 [68046516, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0735 : sommaOk 13802898 [13802898, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0736 : sommaOk 11674760 [11674760, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0737 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0738 : sommaOk 2128138 [2128138, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0739 : sommaOk 141752206 [141752206, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0740 : sommaOk 57902023 [57902023, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0741 : sommaOk (-61906300) [(-61906300), 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0742 : sommaOk 21943883 [21943883, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0743 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0744 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0745 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0746 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0747 : sommaOk 8048069 [8047426, 643, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0748 : sommaOk 6648056 [6647413, 643, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0749 : sommaOk (-114085) [(-114085), 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0750 : sommaOk 1285928 [1285928, 0, 0, 0] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [RS] = somma di 9 righe -/
theorem r2_somme_0751 : sommaOk 1469826534 [507069544, 290934967, 261760506, 153646578, 92811766, 13802898, 141752206, 0, 8048069] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [X] = somma di 9 righe -/
theorem r2_somme_0752 : sommaOk 549085400 [215524269, 122893108, 83764203, 25913731, 24765250, 11674760, 57902023, 0, 6648056] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [R] = somma di 9 righe -/
theorem r2_somme_0753 : sommaOk (-112036430) [(-9703442), (-36905209), (-196164), (-3211230), 0, 0, (-61906300), 0, (-114085)] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [EP] = somma di 9 righe -/
theorem r2_somme_0754 : sommaOk 808704704 [281841833, 131136650, 177800139, 124521617, 68046516, 2128138, 21943883, 0, 1285928] := by decide

/-- Q04 r372 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0755 : sommaOk 2793214 [2793214, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0756 : sommaOk 955075 [955075, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0757 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0758 : sommaOk 1838139 [1838139, 0, 0, 0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [RS] = somma di 1 righe -/
theorem r2_somme_0759 : sommaOk 2793214 [2793214] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [X] = somma di 1 righe -/
theorem r2_somme_0760 : sommaOk 955075 [955075] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [R] = somma di 1 righe -/
theorem r2_somme_0761 : sommaOk 0 [0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [EP] = somma di 1 righe -/
theorem r2_somme_0762 : sommaOk 1838139 [1838139] := by decide

/-- Q04 r382 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0763 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0764 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0765 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0766 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0767 : sommaOk 29804817 [29804817, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0768 : sommaOk 16839911 [16839911, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0769 : sommaOk (-7584866) [(-7584866), 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0770 : sommaOk 5380040 [5380040, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0771 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0772 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0773 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0774 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0775 : sommaOk 8907886 [3012759, 5895127, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0776 : sommaOk 1831916 [1214735, 617181, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0777 : sommaOk (-47520) [(-47520), 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0778 : sommaOk 7028450 [1750504, 5277946, 0, 0] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [RS] = somma di 4 righe -/
theorem r2_somme_0779 : sommaOk 38712703 [0, 29804817, 0, 8907886] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [X] = somma di 4 righe -/
theorem r2_somme_0780 : sommaOk 18671827 [0, 16839911, 0, 1831916] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [R] = somma di 4 righe -/
theorem r2_somme_0781 : sommaOk (-7632386) [0, (-7584866), 0, (-47520)] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [EP] = somma di 4 righe -/
theorem r2_somme_0782 : sommaOk 12408490 [0, 5380040, 0, 7028450] := by decide

/-- Q04 r410 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0783 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0784 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0785 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r410 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0786 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0787 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0788 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0789 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r416 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0790 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0791 : sommaOk 38552248 [38552248, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0792 : sommaOk 37110296 [37110296, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0793 : sommaOk (-80387) [(-80387), 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0794 : sommaOk 1361565 [1361565, 0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [RS] = somma di 3 righe -/
theorem r2_somme_0795 : sommaOk 38552248 [0, 0, 38552248] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [X] = somma di 3 righe -/
theorem r2_somme_0796 : sommaOk 37110296 [0, 0, 37110296] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [R] = somma di 3 righe -/
theorem r2_somme_0797 : sommaOk (-80387) [0, 0, (-80387)] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [EP] = somma di 3 righe -/
theorem r2_somme_0798 : sommaOk 1361565 [0, 0, 1361565] := by decide

/-- Q04 r432 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0799 : sommaOk 1259595 [1202735, 56860, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0800 : sommaOk 1230921 [1174061, 56860, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0801 : sommaOk (-28674) [(-28674), 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0802 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0803 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0804 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0805 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0806 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [RS] = somma di 2 righe -/
theorem r2_somme_0807 : sommaOk 1259595 [1259595, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [X] = somma di 2 righe -/
theorem r2_somme_0808 : sommaOk 1230921 [1230921, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [R] = somma di 2 righe -/
theorem r2_somme_0809 : sommaOk (-28674) [(-28674), 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [EP] = somma di 2 righe -/
theorem r2_somme_0810 : sommaOk 0 [0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0811 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0812 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0813 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0814 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [RS] = somma di 1 righe -/
theorem r2_somme_0815 : sommaOk 0 [0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [X] = somma di 1 righe -/
theorem r2_somme_0816 : sommaOk 0 [0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [R] = somma di 1 righe -/
theorem r2_somme_0817 : sommaOk 0 [0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [EP] = somma di 1 righe -/
theorem r2_somme_0818 : sommaOk 0 [0] := by decide

/-- Q04 r458 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0819 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r458 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0820 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r458 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0821 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r458 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0822 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [RS] = somma di 1 righe -/
theorem r2_somme_0823 : sommaOk 0 [0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [X] = somma di 1 righe -/
theorem r2_somme_0824 : sommaOk 0 [0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [R] = somma di 1 righe -/
theorem r2_somme_0825 : sommaOk 0 [0] := by decide

/-- Q04 r460 TOTALE MISSIONE 18 [EP] = somma di 1 righe -/
theorem r2_somme_0826 : sommaOk 0 [0] := by decide

/-- Q04 r468 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0827 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r468 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0828 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r468 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0829 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r468 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0830 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [RS] = somma di 1 righe -/
theorem r2_somme_0831 : sommaOk 0 [0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [X] = somma di 1 righe -/
theorem r2_somme_0832 : sommaOk 0 [0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [R] = somma di 1 righe -/
theorem r2_somme_0833 : sommaOk 0 [0] := by decide

/-- Q04 r470 TOTALE MISSIONE 19 [EP] = somma di 1 righe -/
theorem r2_somme_0834 : sommaOk 0 [0] := by decide

/-- Q04 r476 Totale Programma 01 [RS] = somma di 2 righe -/
theorem r2_somme_0835 : sommaOk 0 [0, 0] := by decide

/-- Q04 r476 Totale Programma 01 [X] = somma di 2 righe -/
theorem r2_somme_0836 : sommaOk 0 [0, 0] := by decide

/-- Q04 r476 Totale Programma 01 [R] = somma di 2 righe -/
theorem r2_somme_0837 : sommaOk 0 [0, 0] := by decide

/-- Q04 r476 Totale Programma 01 [EP] = somma di 2 righe -/
theorem r2_somme_0838 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [RS] = somma di 2 righe -/
theorem r2_somme_0839 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [X] = somma di 2 righe -/
theorem r2_somme_0840 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [R] = somma di 2 righe -/
theorem r2_somme_0841 : sommaOk 0 [0, 0] := by decide

/-- Q04 r480 Totale Programma 02 [EP] = somma di 2 righe -/
theorem r2_somme_0842 : sommaOk 0 [0, 0] := by decide

/-- Q04 r484 Totale Programma 03 [RS] = somma di 2 righe -/
theorem r2_somme_0843 : sommaOk 57433482 [57433482, 0] := by decide

/-- Q04 r484 Totale Programma 03 [X] = somma di 2 righe -/
theorem r2_somme_0844 : sommaOk 44469112 [44469112, 0] := by decide

/-- Q04 r484 Totale Programma 03 [R] = somma di 2 righe -/
theorem r2_somme_0845 : sommaOk (-5190) [(-5190), 0] := by decide

/-- Q04 r484 Totale Programma 03 [EP] = somma di 2 righe -/
theorem r2_somme_0846 : sommaOk 12959180 [12959180, 0] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [RS] = somma di 3 righe -/
theorem r2_somme_0847 : sommaOk 57433482 [0, 0, 57433482] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [X] = somma di 3 righe -/
theorem r2_somme_0848 : sommaOk 44469112 [0, 0, 44469112] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [R] = somma di 3 righe -/
theorem r2_somme_0849 : sommaOk (-5190) [0, 0, (-5190)] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [EP] = somma di 3 righe -/
theorem r2_somme_0850 : sommaOk 12959180 [0, 0, 12959180] := by decide

/-- Q04 r491 Totale Programma 01 [RS] = somma di 1 righe -/
theorem r2_somme_0851 : sommaOk 0 [0] := by decide

/-- Q04 r491 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0852 : sommaOk 0 [0] := by decide

/-- Q04 r491 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0853 : sommaOk 0 [0] := by decide

/-- Q04 r491 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0854 : sommaOk 0 [0] := by decide

/-- Q04 r494 Totale Programma 02 [RS] = somma di 1 righe -/
theorem r2_somme_0855 : sommaOk 0 [0] := by decide

/-- Q04 r494 Totale Programma 02 [X] = somma di 1 righe -/
theorem r2_somme_0856 : sommaOk 0 [0] := by decide

/-- Q04 r494 Totale Programma 02 [R] = somma di 1 righe -/
theorem r2_somme_0857 : sommaOk 0 [0] := by decide

/-- Q04 r494 Totale Programma 02 [EP] = somma di 1 righe -/
theorem r2_somme_0858 : sommaOk 0 [0] := by decide

/-- Q04 r496 TOTALE MISSIONE 50 [RS] = somma di 2 righe -/
theorem r2_somme_0859 : sommaOk 0 [0, 0] := by decide

/-- Q04 r496 TOTALE MISSIONE 50 [X] = somma di 2 righe -/
theorem r2_somme_0860 : sommaOk 0 [0, 0] := by decide

/-- Q04 r496 TOTALE MISSIONE 50 [R] = somma di 2 righe -/
theorem r2_somme_0861 : sommaOk 0 [0, 0] := by decide

/-- Q04 r496 TOTALE MISSIONE 50 [EP] = somma di 2 righe -/
theorem r2_somme_0862 : sommaOk 0 [0, 0] := by decide

/-- Q04 r502 Totale Programma 01 [RS] = somma di 2 righe -/
theorem r2_somme_0863 : sommaOk 1024374699 [0, 1024374699] := by decide

/-- Q04 r502 Totale Programma 01 [X] = somma di 2 righe -/
theorem r2_somme_0864 : sommaOk 1024374699 [0, 1024374699] := by decide

/-- Q04 r502 Totale Programma 01 [R] = somma di 2 righe -/
theorem r2_somme_0865 : sommaOk 0 [0, 0] := by decide

/-- Q04 r502 Totale Programma 01 [EP] = somma di 2 righe -/
theorem r2_somme_0866 : sommaOk 0 [0, 0] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [RS] = somma di 1 righe -/
theorem r2_somme_0867 : sommaOk 1024374699 [1024374699] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [X] = somma di 1 righe -/
theorem r2_somme_0868 : sommaOk 1024374699 [1024374699] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [R] = somma di 1 righe -/
theorem r2_somme_0869 : sommaOk 0 [0] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [EP] = somma di 1 righe -/
theorem r2_somme_0870 : sommaOk 0 [0] := by decide

/-- Q04 r509 Totale Programma 01 [RS] = somma di 1 righe -/
theorem r2_somme_0871 : sommaOk 840787593 [840787593] := by decide

/-- Q04 r509 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0872 : sommaOk 12661561 [12661561] := by decide

/-- Q04 r509 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0873 : sommaOk (-756638797) [(-756638797)] := by decide

/-- Q04 r509 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0874 : sommaOk 71487235 [71487235] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [RS] = somma di 1 righe -/
theorem r2_somme_0875 : sommaOk 840787593 [840787593] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [X] = somma di 1 righe -/
theorem r2_somme_0876 : sommaOk 12661561 [12661561] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [R] = somma di 1 righe -/
theorem r2_somme_0877 : sommaOk (-756638797) [(-756638797)] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [EP] = somma di 1 righe -/
theorem r2_somme_0878 : sommaOk 71487235 [71487235] := by decide

/-- Q05 r13 TOTALE TITOLI [RS] = somma di 6 righe -/
theorem r2_somme_0879 : sommaOk 8716297076 [4921183320, 1929951464, 0, 0, 1024374699, 840787593] := by decide

/-- Q05 r13 TOTALE TITOLI [X] = somma di 6 righe -/
theorem r2_somme_0880 : sommaOk 3833368513 [2483094870, 313237383, 0, 0, 1024374699, 12661561] := by decide

/-- Q05 r13 TOTALE TITOLI [R] = somma di 6 righe -/
theorem r2_somme_0881 : sommaOk (-1800449772) [(-372564365), (-671246610), 0, 0, 0, (-756638797)] := by decide

/-- Q05 r13 TOTALE TITOLI [EP] = somma di 6 righe -/
theorem r2_somme_0882 : sommaOk 3082472290 [2065517584, 945467471, 0, 0, 0, 71487235] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0883 : sommaOk 8716297076 [8716297076] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0884 : sommaOk 3833368513 [3833368513] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0885 : sommaOk (-1800449772) [(-1800449772)] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0886 : sommaOk 3082472290 [3082472290] := by decide

/-- Q06 r30 TOTALE MISSIONI [RS] = somma di 23 righe -/
theorem r2_somme_0887 : sommaOk 8716297076 [1089623781, 76524609, 130923086, 352965448, 719767129, 85447725, 2494275, 93510764, 2092169045, 591482900, 7648246, 1469826534, 2793214, 38712703, 38552248, 1259595, 0, 0, 0, 57433482, 0, 1024374699, 840787593] := by decide

/-- Q06 r30 TOTALE MISSIONI [X] = somma di 23 righe -/
theorem r2_somme_0888 : sommaOk 3833368513 [628998147, 24280158, 90948806, 164144709, 88662508, 48743049, 1426263, 35080584, 785985561, 272179282, 4360555, 549085400, 955075, 18671827, 37110296, 1230921, 0, 0, 0, 44469112, 0, 1024374699, 12661561] := by decide

/-- Q06 r30 TOTALE MISSIONI [R] = somma di 23 righe -/
theorem r2_somme_0889 : sommaOk (-1800449772) [(-191048374), (-210900), (-2701195), (-63182496), (-28627659), (-644342), (-117204), (-37501), (-576683169), (-59560578), (-1214490), (-112036430), 0, (-7632386), (-80387), (-28674), 0, 0, 0, (-5190), 0, 0, (-756638797)] := by decide

/-- Q06 r30 TOTALE MISSIONI [EP] = somma di 23 righe -/
theorem r2_somme_0890 : sommaOk 3082472290 [269570759, 52033551, 37273085, 125638243, 602476962, 36060334, 950808, 58392679, 729500315, 259743040, 2073201, 808704704, 1838139, 12408490, 1361565, 0, 0, 0, 0, 12959180, 0, 0, 71487235] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0891 : sommaOk 8716297076 [8716297076] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0892 : sommaOk 3833368513 [3833368513] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0893 : sommaOk (-1800449772) [(-1800449772)] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0894 : sommaOk 3082472290 [3082472290] := by decide

/-- Titolo 1 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0895 : concorda 7275036744 7275036744 := by decide

/-- Titolo 1 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0896 : concorda 1243852793 1243852793 := by decide

/-- Titolo 1 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0897 : concorda 526693941 526693941 := by decide

/-- Titolo 1 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0898 : concorda 6557877892 6557877892 := by decide

/-- Titolo 2 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0899 : concorda 3294161524 3294161524 := by decide

/-- Titolo 2 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0900 : concorda 1445385371 1445385371 := by decide

/-- Titolo 2 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0901 : concorda (-33970340) (-33970340) := by decide

/-- Titolo 2 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0902 : concorda 1814805813 1814805813 := by decide

/-- Titolo 3 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0903 : concorda 2093316750 2093316750 := by decide

/-- Titolo 3 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0904 : concorda 206735910 206735910 := by decide

/-- Titolo 3 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0905 : concorda (-173822607) (-173822607) := by decide

/-- Titolo 3 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0906 : concorda 1712758233 1712758233 := by decide

/-- Titolo 4 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0907 : concorda 1568975142 1568975142 := by decide

/-- Titolo 4 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0908 : concorda 23840714 23840714 := by decide

/-- Titolo 4 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0909 : concorda (-158181439) (-158181439) := by decide

/-- Titolo 4 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0910 : concorda 1386952989 1386952989 := by decide

/-- Titolo 5 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0911 : concorda 635906 635906 := by decide

/-- Titolo 5 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0912 : concorda 108699 108699 := by decide

/-- Titolo 5 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0913 : concorda (-326268) (-326268) := by decide

/-- Titolo 5 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0914 : concorda 200939 200939 := by decide

/-- Titolo 6 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0915 : concorda 438666237 438666237 := by decide

/-- Titolo 6 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0916 : concorda 115116296 115116296 := by decide

/-- Titolo 6 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0917 : concorda (-26016161) (-26016161) := by decide

/-- Titolo 6 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0918 : concorda 297533780 297533780 := by decide

/-- Titolo 7 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0919 : concorda 0 0 := by decide

/-- Titolo 7 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0920 : concorda 0 0 := by decide

/-- Titolo 7 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0921 : concorda 0 0 := by decide

/-- Titolo 7 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0922 : concorda 0 0 := by decide

/-- Titolo 9 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0923 : concorda 995595129 995595129 := by decide

/-- Titolo 9 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0924 : concorda 8140312 8140312 := by decide

/-- Titolo 9 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0925 : concorda (-728269606) (-728269606) := by decide

/-- Titolo 9 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0926 : concorda 259185211 259185211 := by decide

/-- Missione 01 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0927 : concorda 1089623781 1089623781 := by decide

/-- Missione 01 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0928 : concorda 628998147 628998147 := by decide

/-- Missione 01 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0929 : concorda (-191048374) (-191048374) := by decide

/-- Missione 01 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0930 : concorda 269570759 269570759 := by decide

/-- Missione 02 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0931 : concorda 76524609 76524609 := by decide

/-- Missione 02 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0932 : concorda 24280158 24280158 := by decide

/-- Missione 02 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0933 : concorda (-210900) (-210900) := by decide

/-- Missione 02 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0934 : concorda 52033551 52033551 := by decide

/-- Missione 03 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0935 : concorda 130923086 130923086 := by decide

/-- Missione 03 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0936 : concorda 90948806 90948806 := by decide

/-- Missione 03 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0937 : concorda (-2701195) (-2701195) := by decide

/-- Missione 03 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0938 : concorda 37273085 37273085 := by decide

/-- Missione 04 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0939 : concorda 352965448 352965448 := by decide

/-- Missione 04 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0940 : concorda 164144709 164144709 := by decide

/-- Missione 04 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0941 : concorda (-63182496) (-63182496) := by decide

/-- Missione 04 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0942 : concorda 125638243 125638243 := by decide

/-- Missione 05 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0943 : concorda 719767129 719767129 := by decide

/-- Missione 05 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0944 : concorda 88662508 88662508 := by decide

/-- Missione 05 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0945 : concorda (-28627659) (-28627659) := by decide

/-- Missione 05 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0946 : concorda 602476962 602476962 := by decide

/-- Missione 06 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0947 : concorda 85447725 85447725 := by decide

/-- Missione 06 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0948 : concorda 48743049 48743049 := by decide

/-- Missione 06 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0949 : concorda (-644342) (-644342) := by decide

/-- Missione 06 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0950 : concorda 36060334 36060334 := by decide

/-- Missione 07 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0951 : concorda 2494275 2494275 := by decide

/-- Missione 07 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0952 : concorda 1426263 1426263 := by decide

/-- Missione 07 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0953 : concorda (-117204) (-117204) := by decide

/-- Missione 07 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0954 : concorda 950808 950808 := by decide

/-- Missione 08 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0955 : concorda 93510764 93510764 := by decide

/-- Missione 08 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0956 : concorda 35080584 35080584 := by decide

/-- Missione 08 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0957 : concorda (-37501) (-37501) := by decide

/-- Missione 08 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0958 : concorda 58392679 58392679 := by decide

/-- Missione 09 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0959 : concorda 2092169045 2092169045 := by decide

/-- Missione 09 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0960 : concorda 785985561 785985561 := by decide

/-- Missione 09 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0961 : concorda (-576683169) (-576683169) := by decide

/-- Missione 09 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0962 : concorda 729500315 729500315 := by decide

/-- Missione 10 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0963 : concorda 591482900 591482900 := by decide

/-- Missione 10 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0964 : concorda 272179282 272179282 := by decide

/-- Missione 10 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0965 : concorda (-59560578) (-59560578) := by decide

/-- Missione 10 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0966 : concorda 259743040 259743040 := by decide

/-- Missione 11 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0967 : concorda 7648246 7648246 := by decide

/-- Missione 11 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0968 : concorda 4360555 4360555 := by decide

/-- Missione 11 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0969 : concorda (-1214490) (-1214490) := by decide

/-- Missione 11 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0970 : concorda 2073201 2073201 := by decide

/-- Missione 12 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0971 : concorda 1469826534 1469826534 := by decide

/-- Missione 12 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0972 : concorda 549085400 549085400 := by decide

/-- Missione 12 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0973 : concorda (-112036430) (-112036430) := by decide

/-- Missione 12 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0974 : concorda 808704704 808704704 := by decide

/-- Missione 13 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0975 : concorda 2793214 2793214 := by decide

/-- Missione 13 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0976 : concorda 955075 955075 := by decide

/-- Missione 13 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0977 : concorda 0 0 := by decide

/-- Missione 13 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0978 : concorda 1838139 1838139 := by decide

/-- Missione 14 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0979 : concorda 38712703 38712703 := by decide

/-- Missione 14 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0980 : concorda 18671827 18671827 := by decide

/-- Missione 14 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0981 : concorda (-7632386) (-7632386) := by decide

/-- Missione 14 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0982 : concorda 12408490 12408490 := by decide

/-- Missione 15 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0983 : concorda 38552248 38552248 := by decide

/-- Missione 15 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0984 : concorda 37110296 37110296 := by decide

/-- Missione 15 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0985 : concorda (-80387) (-80387) := by decide

/-- Missione 15 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0986 : concorda 1361565 1361565 := by decide

/-- Missione 16 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0987 : concorda 1259595 1259595 := by decide

/-- Missione 16 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0988 : concorda 1230921 1230921 := by decide

/-- Missione 16 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0989 : concorda (-28674) (-28674) := by decide

/-- Missione 16 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0990 : concorda 0 0 := by decide

/-- Missione 17 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0991 : concorda 0 0 := by decide

/-- Missione 17 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0992 : concorda 0 0 := by decide

/-- Missione 17 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0993 : concorda 0 0 := by decide

/-- Missione 17 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0994 : concorda 0 0 := by decide

/-- Missione 18 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0995 : concorda 0 0 := by decide

/-- Missione 18 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0996 : concorda 0 0 := by decide

/-- Missione 18 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0997 : concorda 0 0 := by decide

/-- Missione 18 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0998 : concorda 0 0 := by decide

/-- Missione 19 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0999 : concorda 0 0 := by decide

/-- Missione 19 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1000 : concorda 0 0 := by decide

/-- Missione 19 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1001 : concorda 0 0 := by decide

/-- Missione 19 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1002 : concorda 0 0 := by decide

/-- Missione 20 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1003 : concorda 57433482 57433482 := by decide

/-- Missione 20 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1004 : concorda 44469112 44469112 := by decide

/-- Missione 20 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1005 : concorda (-5190) (-5190) := by decide

/-- Missione 20 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1006 : concorda 12959180 12959180 := by decide

/-- Missione 50 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1007 : concorda 0 0 := by decide

/-- Missione 50 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1008 : concorda 0 0 := by decide

/-- Missione 50 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1009 : concorda 0 0 := by decide

/-- Missione 50 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1010 : concorda 0 0 := by decide

/-- Missione 60 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1011 : concorda 1024374699 1024374699 := by decide

/-- Missione 60 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1012 : concorda 1024374699 1024374699 := by decide

/-- Missione 60 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1013 : concorda 0 0 := by decide

/-- Missione 60 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1014 : concorda 0 0 := by decide

/-- Missione 99 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1015 : concorda 840787593 840787593 := by decide

/-- Missione 99 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1016 : concorda 12661561 12661561 := by decide

/-- Missione 99 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1017 : concorda (-756638797) (-756638797) := by decide

/-- Missione 99 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1018 : concorda 71487235 71487235 := by decide

/-- Titolo 1 spese [RS]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1019 : concorda 4921183320 4921183320 := by decide

/-- Titolo 1 spese [X]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1020 : concorda 2483094870 2483094870 := by decide

/-- Titolo 1 spese [R]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1021 : concorda (-372564365) (-372564365) := by decide

/-- Titolo 1 spese [EP]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1022 : concorda 2065517584 2065517584 := by decide

/-- Titolo 2 spese [RS]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1023 : concorda 1929951464 1929951464 := by decide

/-- Titolo 2 spese [X]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1024 : concorda 313237383 313237383 := by decide

/-- Titolo 2 spese [R]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1025 : concorda (-671246610) (-671246610) := by decide

/-- Titolo 2 spese [EP]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1026 : concorda 945467471 945467471 := by decide

/-- Titolo 3 spese [RS]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1027 : concorda 0 0 := by decide

/-- Titolo 3 spese [X]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1028 : concorda 0 0 := by decide

/-- Titolo 3 spese [R]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1029 : concorda 0 0 := by decide

/-- Titolo 3 spese [EP]: Q05 = somma Q04 (65 programmi) -/
theorem r5_q05_q04_1030 : concorda 0 0 := by decide

/-- Titolo 4 spese [RS]: Q05 = somma Q04 (66 programmi) -/
theorem r5_q05_q04_1031 : concorda 0 0 := by decide

/-- Titolo 4 spese [X]: Q05 = somma Q04 (66 programmi) -/
theorem r5_q05_q04_1032 : concorda 0 0 := by decide

/-- Titolo 4 spese [R]: Q05 = somma Q04 (66 programmi) -/
theorem r5_q05_q04_1033 : concorda 0 0 := by decide

/-- Titolo 4 spese [EP]: Q05 = somma Q04 (66 programmi) -/
theorem r5_q05_q04_1034 : concorda 0 0 := by decide

/-- Titolo 5 spese [RS]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1035 : concorda 1024374699 1024374699 := by decide

/-- Titolo 5 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1036 : concorda 1024374699 1024374699 := by decide

/-- Titolo 5 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1037 : concorda 0 0 := by decide

/-- Titolo 5 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1038 : concorda 0 0 := by decide

/-- Titolo 7 spese [RS]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1039 : concorda 840787593 840787593 := by decide

/-- Titolo 7 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1040 : concorda 12661561 12661561 := by decide

/-- Titolo 7 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1041 : concorda (-756638797) (-756638797) := by decide

/-- Titolo 7 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1042 : concorda 71487235 71487235 := by decide

/-- Q14 riscossioni: totale = residui + competenza -/
theorem r6_cassa_1043 : concorda 22292493015 22292493015 := by decide

/-- Q14 pagamenti: totale = residui + competenza -/
theorem r6_cassa_1044 : concorda 22323787266 22323787266 := by decide

/-- Q14 residui attivi: totale = residui + competenza -/
theorem r6_cassa_1045 : concorda 16383876304 16383876304 := by decide

/-- Q14 residui passivi: totale = residui + competenza -/
theorem r6_cassa_1046 : concorda 7550447333 7550447333 := by decide

/-- Q14 saldo di cassa = fondo iniziale + riscossioni - pagamenti -/
theorem r6_cassa_1047 : Cassa.ok ⟨89738051, 22292493015, 22323787266, 58443800⟩ := by decide

/-- Q14 fondo di cassa al 31/12 = saldo - pagamenti per azioni esecutive -/
theorem r6_cassa_1048 : concorda 58443800 58443800 := by decide

/-- Q14 risultato (A) = fondo cassa + residui attivi - residui passivi - FPV correnti - FPV capitale -/
theorem r7_risultato_1049 : Risultato.ok ⟨58443800, 16383876304, 7550447333, 43877800, 474320707, 8373674264⟩ := by decide

/-- Q14 parte accantonata (B) = somma di 3 fondi -/
theorem r8_composizione_1050 : concorda 7458812316 7458812316 := by decide

/-- Q14 parte vincolata (C) = somma di 5 vincoli -/
theorem r8_composizione_1051 : concorda 2804418102 2804418102 := by decide

/-- Q14 parte disponibile E = A - B - C - D -/
theorem r8_composizione_1052 : Composizione.ok ⟨8373674264, 7458812316, 2804418102, 8528075, (-1898084229)⟩ := by decide

/-- Riscossioni in c/residui: Q14 = Q03 -/
theorem r9_q14_q03_1053 : concorda 3043180095 3043180095 := by decide

/-- Residui attivi da esercizi precedenti: Q14 = Q03 (EP) -/
theorem r9_q14_q03_1054 : concorda 12029314857 12029314857 := by decide

/-- Pagamenti in c/residui: Q14 = Q05 -/
theorem r9_q14_q05_1055 : concorda 3833368513 3833368513 := by decide

/-- Residui passivi da esercizi precedenti: Q14 = Q05 (EP) -/
theorem r9_q14_q05_1056 : concorda 3082472290 3082472290 := by decide

/-- Riscossioni totali: Q14 = Q07 incassi dell'esercizio -/
theorem r10_q14_q07_1057 : concorda 22292493015 22292493015 := by decide

/-- Pagamenti totali: Q14 = Q07 pagamenti dell'esercizio -/
theorem r10_q14_q07_1058 : concorda 22323787266 22323787266 := by decide

/-- Saldo di cassa al 31/12: Q14 = Q07 (fondo di cassa, prima delle azioni esecutive) -/
theorem r10_q14_q07_1059 : concorda 58443800 58443800 := by decide

/-- Fondo di cassa iniziale: Q14 = Q07 -/
theorem r10_q14_q07_1060 : concorda 89738051 89738051 := by decide

/-- Q07 entrate finali (accertamenti) = Titoli 1-5 -/
theorem r11_q07_1061 : concorda 12035640034 12035640034 := by decide

/-- Q07 entrate dell'esercizio (accertamenti) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1062 : concorda 23603874367 23603874367 := by decide

/-- Q07 totale complessivo entrate (accertamenti) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1063 : concorda 25813032420 25813032420 := by decide

/-- Q07 totale a pareggio entrate (accertamenti) = complessivo + disavanzo -/
theorem r11_q07_1064 : concorda 25813032420 25813032420 := by decide

/-- Q07 entrate finali (incassi) = Titoli 1-5 -/
theorem r11_q07_1065 : concorda 11047077497 11047077497 := by decide

/-- Q07 entrate dell'esercizio (incassi) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1066 : concorda 22292493015 22292493015 := by decide

/-- Q07 totale complessivo entrate (incassi) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1067 : concorda 22382231066 22382231066 := by decide

/-- Q07 totale a pareggio entrate (incassi) = complessivo + disavanzo -/
theorem r11_q07_1068 : concorda 22382231066 22382231066 := by decide

/-- Q07 spese finali (impegni) = Titoli 1-3 + FPV -/
theorem r11_q07_1069 : concorda 11864280332 11864280332 := by decide

/-- Q07 spese dell'esercizio (impegni) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1070 : concorda 23476592303 23476592303 := by decide

/-- Q07 totale complessivo spese (impegni) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1071 : concorda 23544970503 23544970503 := by decide

/-- Q07 totale a pareggio spese (impegni) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1072 : concorda 25813032420 25813032420 := by decide

/-- Q07 spese finali (pagamenti) = Titoli 1-3 + FPV -/
theorem r11_q07_1073 : concorda 10879624233 10879624233 := by decide

/-- Q07 spese dell'esercizio (pagamenti) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1074 : concorda 22323787266 22323787266 := by decide

/-- Q07 totale complessivo spese (pagamenti) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1075 : concorda 22323787266 22323787266 := by decide

/-- Q07 totale a pareggio spese (pagamenti) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1076 : concorda 22382231066 22382231066 := by decide

/-- Q07 pareggio: totale entrate = totale spese (competenza) -/
theorem r11_q07_1077 : concorda 25813032420 25813032420 := by decide

/-- Q07 pareggio: totale incassi = totale pagamenti (cassa) -/
theorem r11_q07_1078 : concorda 22382231066 22382231066 := by decide

/-- Q08 G = A - AA + B + C - D - DD - E - F -/
theorem r12_equilibri_1079 : concorda 1014385339 1014385339 := by decide

/-- Q08 O = G + H + I - L + M -/
theorem r12_equilibri_1080 : concorda 1143235790 1143235790 := by decide

/-- Q08 Z = P + Q + R - C - I - S1 - S2 - T + L - M - U - UU - V + E -/
theorem r12_equilibri_1081 : concorda 683937442 683937442 := by decide

/-- Q08 W = O + Z + S1 + S2 + T - X1 - X2 - Y -/
theorem r12_equilibri_1082 : concorda 1827173232 1827173232 := by decide

/-- Q08 equilibrio di parte corrente O >= 0 (art. 162 TUEL) -/
theorem r12_equilibri_1083 : almeno 1143235790 0 := by decide

/-- Q08 equilibrio finale W >= 0 -/
theorem r12_equilibri_1084 : almeno 1827173232 0 := by decide

/-- VIOLAZIONE. Riconciliazione (informativa): Q08 W = Q07 avanzo di competenza -/
theorem violazione_i12_q07_q08_1085 : ¬ concorda 1827173232 2268061917 := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1086 : RigaFCDE.totaleOk (⟨2799991390, 6557877892, 9357869282, 5126211422, 5299359846⟩ : RigaFCDE) := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1087 : RigaFCDE.minimoRispettato (⟨2799991390, 6557877892, 9357869282, 5126211422, 5299359846⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1088 : RigaFCDE.totaleOk (⟨2806811971, 6557877892, 9364689863, 5126211422, 5299359846⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1089 : RigaFCDE.minimoRispettato (⟨2806811971, 6557877892, 9364689863, 5126211422, 5299359846⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1090 : RigaFCDE.totaleOk (⟨144335359, 854869734, 999205093, 708067728, 704481227⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1091 : ¬ RigaFCDE.minimoRispettato (⟨144335359, 854869734, 999205093, 708067728, 704481227⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : totale residui (c) = (a) + (b) -/
theorem r13_fcde_1092 : RigaFCDE.totaleOk (⟨15674076, 682393506, 698067582, 557752828, 557752828⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1093 : RigaFCDE.minimoRispettato (⟨15674076, 682393506, 698067582, 557752828, 557752828⟩ : RigaFCDE) := by decide

/-- Q18 r22 Interessi attivi: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1094 : RigaFCDE.totaleOk (⟨11936154, 2829035, 14765189, 5359012, 5359012⟩ : RigaFCDE) := by decide

/-- Q18 r22 Interessi attivi: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1095 : RigaFCDE.minimoRispettato (⟨11936154, 2829035, 14765189, 5359012, 5359012⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1096 : RigaFCDE.totaleOk (⟨27650570, 172665958, 200316528, 152348920, 152599328⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1097 : RigaFCDE.minimoRispettato (⟨27650570, 172665958, 200316528, 152348920, 152599328⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1098 : RigaFCDE.totaleOk (⟨199596159, 1712758233, 1912354392, 1423528488, 1420192395⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. Q18 r25 TOTALE TITOLO 3: fondo (e) >= importo minimo (d) -/
theorem violazione_r13_fcde_minimo_1099 : ¬ RigaFCDE.minimoRispettato (⟨199596159, 1712758233, 1912354392, 1423528488, 1420192395⟩ : RigaFCDE) := by decide

/-- Q18 r37 Altre entrate in conto capitale: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1100 : RigaFCDE.totaleOk (⟨9445131, 336560694, 346005825, 285997373, 285997373⟩ : RigaFCDE) := by decide

/-- Q18 r37 Altre entrate in conto capitale: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1101 : RigaFCDE.minimoRispettato (⟨9445131, 336560694, 346005825, 285997373, 285997373⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1102 : RigaFCDE.totaleOk (⟨3893053749, 11472595866, 15365649615, 6836095698, 7005908029⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1103 : RigaFCDE.minimoRispettato (⟨3893053749, 11472595866, 15365649615, 6836095698, 7005908029⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1104 : RigaFCDE.totaleOk (⟨3849824624, 10085642877, 13935467501, 6549739910, 6719552241⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1105 : RigaFCDE.minimoRispettato (⟨3849824624, 10085642877, 13935467501, 6549739910, 6719552241⟩ : RigaFCDE) := by decide

/-- FCDE: Q18 totale generale (e) = Q14 parte accantonata FCDE -/
theorem r13_fcde_1106 : concorda 7005908029 7005908029 := by decide

end Siracusa2016
end BilanciComuni
