import BilanciComuni.Regole

/-! Controlli sul rendiconto 2016 del comune Trapani (codice ente 5190820210).
File generato da scripts/gen_lean.py: non modificare a mano. -/

namespace BilanciComuni
namespace Trapani2016

/-- Q02 r9 Imposte tasse e proventi assimilati: EP = RS - RR + R -/
theorem r1_residui_0000 : RigaResidui.coerente ⟨5130192918, 303005487, (-155388989), 4671798442⟩ := by decide

/-- Q02 r10 Compartecipazioni di tributi: EP = RS - RR + R -/
theorem r1_residui_0001 : RigaResidui.coerente ⟨132430942, 132430882, (-60), 0⟩ := by decide

/-- Q02 r11 Fondi perequativi da Amministrazioni Centrali: EP = RS - RR + R -/
theorem r1_residui_0002 : RigaResidui.coerente ⟨36778211, 36778211, 0, 0⟩ := by decide

/-- Q02 r12 Fondi perequativi dalla Regione o Provincia autonoma: EP = RS - RR + R -/
theorem r1_residui_0003 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r13 Totale TITOLO 1: EP = RS - RR + R -/
theorem r1_residui_0004 : RigaResidui.coerente ⟨5299402071, 472214580, (-155389049), 4671798442⟩ := by decide

/-- Q02 r15 Trasferimenti correnti da Amministrazioni pubbliche: EP = RS - RR + R -/
theorem r1_residui_0005 : RigaResidui.coerente ⟨867742472, 412676830, (-32596175), 422469467⟩ := by decide

/-- Q02 r16 Trasferimenti correnti da Famiglie: EP = RS - RR + R -/
theorem r1_residui_0006 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r17 Trasferimenti correnti da Imprese: EP = RS - RR + R -/
theorem r1_residui_0007 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r18 Trasferimenti correnti da Istituzioni Sociali Private: EP = RS - RR + R -/
theorem r1_residui_0008 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r19 Trasferimenti correnti dall'Unione Europea e dal Resto del Mondo: EP = RS - RR + R -/
theorem r1_residui_0009 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r20 Totale TITOLO 2: EP = RS - RR + R -/
theorem r1_residui_0010 : RigaResidui.coerente ⟨867742472, 412676830, (-32596175), 422469467⟩ := by decide

/-- Q02 r22 Vendita di beni e servizi e proventi derivanti dalla gestione dei beni: EP = RS - RR + R -/
theorem r1_residui_0011 : RigaResidui.coerente ⟨2771488763, 645265904, 518555, 2126741414⟩ := by decide

/-- Q02 r23 Proventi derivanti dall'attività di controllo e repressione delle irre: EP = RS - RR + R -/
theorem r1_residui_0012 : RigaResidui.coerente ⟨1506276566, 37414550, 8298684, 1477160700⟩ := by decide

/-- Q02 r24 Interessi attivi: EP = RS - RR + R -/
theorem r1_residui_0013 : RigaResidui.coerente ⟨131077737, 2872482, (-3359021), 124846234⟩ := by decide

/-- Q02 r25 Altre entrate da redditi da capitale: EP = RS - RR + R -/
theorem r1_residui_0014 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r26 Rimborsi e altre entrate correnti: EP = RS - RR + R -/
theorem r1_residui_0015 : RigaResidui.coerente ⟨76356670, 8315546, (-8285114), 59756010⟩ := by decide

/-- Q02 r27 Totale TITOLO 3: EP = RS - RR + R -/
theorem r1_residui_0016 : RigaResidui.coerente ⟨4485199736, 693868482, (-2826896), 3788504358⟩ := by decide

/-- Q02 r29 Tributi in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0017 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r30 Contributi agli investimenti: EP = RS - RR + R -/
theorem r1_residui_0018 : RigaResidui.coerente ⟨168927949, 92257467, (-5753701), 70916781⟩ := by decide

/-- Q02 r31 Altri trasferimenti in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0019 : RigaResidui.coerente ⟨70425325, 0, 0, 70425325⟩ := by decide

/-- Q02 r32 Entrate da alienazione di beni materiali e immateriali: EP = RS - RR + R -/
theorem r1_residui_0020 : RigaResidui.coerente ⟨6811208, 6811208, 0, 0⟩ := by decide

/-- Q02 r33 Altre entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0021 : RigaResidui.coerente ⟨136708984, 55044992, 0, 81663992⟩ := by decide

/-- Q02 r34 Totale TITOLO 4: EP = RS - RR + R -/
theorem r1_residui_0022 : RigaResidui.coerente ⟨382873466, 154113667, (-5753701), 223006098⟩ := by decide

/-- Q02 r36 Alienazione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0023 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r37 Riscossione di crediti di breve termine: EP = RS - RR + R -/
theorem r1_residui_0024 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r38 Riscossione di crediti di medio e lungo termine: EP = RS - RR + R -/
theorem r1_residui_0025 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r39 Altre entrate per riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0026 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r40 Totale TITOLO 5: EP = RS - RR + R -/
theorem r1_residui_0027 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r42 Emissione di titoli obbligazionari: EP = RS - RR + R -/
theorem r1_residui_0028 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r43 Accensione Prestiti a breve termine: EP = RS - RR + R -/
theorem r1_residui_0029 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r44 Accensione Mutui e altri finanziamenti a medio lungo termine: EP = RS - RR + R -/
theorem r1_residui_0030 : RigaResidui.coerente ⟨618214669, 618214669, 0, 0⟩ := by decide

/-- Q02 r45 Altre forme di indebitamento: EP = RS - RR + R -/
theorem r1_residui_0031 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r46 Totale TITOLO 6: EP = RS - RR + R -/
theorem r1_residui_0032 : RigaResidui.coerente ⟨618214669, 618214669, 0, 0⟩ := by decide

/-- Q02 r48 Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0033 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r49 Totale TITOLO 7: EP = RS - RR + R -/
theorem r1_residui_0034 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r51 Entrate per partite di giro: EP = RS - RR + R -/
theorem r1_residui_0035 : RigaResidui.coerente ⟨32913883, 11066054, (-11721417), 10126412⟩ := by decide

/-- Q02 r52 Entrate per conto terzi: EP = RS - RR + R -/
theorem r1_residui_0036 : RigaResidui.coerente ⟨73605016, 5493349, (-1627703), 66483964⟩ := by decide

/-- Q02 r53 Totale TITOLO 9: EP = RS - RR + R -/
theorem r1_residui_0037 : RigaResidui.coerente ⟨106518899, 16559403, (-13349120), 76610376⟩ := by decide

/-- Q02 r55 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0038 : RigaResidui.coerente ⟨11759951313, 2367647631, (-209914941), 9182388741⟩ := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0039 : RigaResidui.coerente ⟨11759951313, 2367647631, (-209914941), 9182388741⟩ := by decide

/-- Q03 r9 TITOLO 1 - Entrate correnti di natura tributaria, contributiva e pereq: EP = RS - RR + R -/
theorem r1_residui_0040 : RigaResidui.coerente ⟨5299402071, 472214580, (-155389049), 4671798442⟩ := by decide

/-- Q03 r10 TITOLO 2 - Trasferimenti correnti: EP = RS - RR + R -/
theorem r1_residui_0041 : RigaResidui.coerente ⟨867742472, 412676830, (-32596175), 422469467⟩ := by decide

/-- Q03 r11 TITOLO 3 - Entrate extratributarie: EP = RS - RR + R -/
theorem r1_residui_0042 : RigaResidui.coerente ⟨4485199736, 693868482, (-2826896), 3788504358⟩ := by decide

/-- Q03 r12 TITOLO 4 - Entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0043 : RigaResidui.coerente ⟨382873466, 154113667, (-5753701), 223006098⟩ := by decide

/-- Q03 r13 TITOLO 5 - Entrate da riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0044 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r14 TITOLO 6 - Accensione prestiti: EP = RS - RR + R -/
theorem r1_residui_0045 : RigaResidui.coerente ⟨618214669, 618214669, 0, 0⟩ := by decide

/-- Q03 r15 TITOLO 7 - Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0046 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r16 TITOLO 9 - Entrate per conto terzi e partite di giro: EP = RS - RR + R -/
theorem r1_residui_0047 : RigaResidui.coerente ⟨106518899, 16559403, (-13349120), 76610376⟩ := by decide

/-- Q03 r17 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0048 : RigaResidui.coerente ⟨11759951313, 2367647631, (-209914941), 9182388741⟩ := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0049 : RigaResidui.coerente ⟨11759951313, 2367647631, (-209914941), 9182388741⟩ := by decide

/-- Q04 r8 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0050 : RigaResidui.coerente ⟨46049847, 16005620, (-22326139), 7718088⟩ := by decide

/-- Q04 r9 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0051 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r10 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0052 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r11 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0053 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r12 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0054 : RigaResidui.coerente ⟨46049847, 16005620, (-22326139), 7718088⟩ := by decide

/-- Q04 r14 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0055 : RigaResidui.coerente ⟨18466645, 12359592, (-5665935), 441118⟩ := by decide

/-- Q04 r15 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0056 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r16 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0057 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r17 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0058 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r18 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0059 : RigaResidui.coerente ⟨18466645, 12359592, (-5665935), 441118⟩ := by decide

/-- Q04 r20 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0060 : RigaResidui.coerente ⟨1322126, 1140941, (-181185), 0⟩ := by decide

/-- Q04 r21 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0061 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r22 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0062 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r23 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0063 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r24 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0064 : RigaResidui.coerente ⟨1322126, 1140941, (-181185), 0⟩ := by decide

/-- Q04 r26 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0065 : RigaResidui.coerente ⟨122731942, 34787484, (-3670879), 84273579⟩ := by decide

/-- Q04 r27 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0066 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r28 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0067 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r29 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0068 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r30 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0069 : RigaResidui.coerente ⟨122731942, 34787484, (-3670879), 84273579⟩ := by decide

/-- Q04 r32 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0070 : RigaResidui.coerente ⟨28969491, 3403045, (-17580), 25548866⟩ := by decide

/-- Q04 r33 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0071 : RigaResidui.coerente ⟨8854426, 3035014, (-5756787), 62625⟩ := by decide

/-- Q04 r34 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0072 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r35 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0073 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r36 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0074 : RigaResidui.coerente ⟨37823917, 6438059, (-5774367), 25611491⟩ := by decide

/-- Q04 r38 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0075 : RigaResidui.coerente ⟨9300618, 2995917, (-3976904), 2327797⟩ := by decide

/-- Q04 r39 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0076 : RigaResidui.coerente ⟨229888, 229888, 0, 0⟩ := by decide

/-- Q04 r40 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0077 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r41 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0078 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r42 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0079 : RigaResidui.coerente ⟨9530506, 3225805, (-3976904), 2327797⟩ := by decide

/-- Q04 r44 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0080 : RigaResidui.coerente ⟨3976066, 1624716, (-439131), 1912219⟩ := by decide

/-- Q04 r45 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0081 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r46 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0082 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r47 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0083 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r48 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0084 : RigaResidui.coerente ⟨3976066, 1624716, (-439131), 1912219⟩ := by decide

/-- Q04 r50 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0085 : RigaResidui.coerente ⟨2143301, 2143178, (-123), 0⟩ := by decide

/-- Q04 r51 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0086 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r52 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0087 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r53 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0088 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r54 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0089 : RigaResidui.coerente ⟨2143301, 2143178, (-123), 0⟩ := by decide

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
theorem r1_residui_0095 : RigaResidui.coerente ⟨8372520, 6815949, (-211251), 1345320⟩ := by decide

/-- Q04 r63 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0096 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r64 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0097 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r65 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0098 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r66 Totale Programma 10: EP = RS - PR + R -/
theorem r1_residui_0099 : RigaResidui.coerente ⟨8372520, 6815949, (-211251), 1345320⟩ := by decide

/-- Q04 r68 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0100 : RigaResidui.coerente ⟨43064238, 35975929, (-1419122), 5669187⟩ := by decide

/-- Q04 r69 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0101 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r70 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0102 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r71 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0103 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r72 Totale Programma 11: EP = RS - PR + R -/
theorem r1_residui_0104 : RigaResidui.coerente ⟨43064238, 35975929, (-1419122), 5669187⟩ := by decide

/-- Q04 r74 TOTALE MISSIONE 01: EP = RS - PR + R -/
theorem r1_residui_0105 : RigaResidui.coerente ⟨293481108, 120517273, (-43665036), 129298799⟩ := by decide

/-- Q04 r78 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0106 : RigaResidui.coerente ⟨10710533, 3279595, (-5004726), 2426212⟩ := by decide

/-- Q04 r79 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0107 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r80 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0108 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r81 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0109 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r82 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0110 : RigaResidui.coerente ⟨10710533, 3279595, (-5004726), 2426212⟩ := by decide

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
theorem r1_residui_0116 : RigaResidui.coerente ⟨10710533, 3279595, (-5004726), 2426212⟩ := by decide

/-- Q04 r94 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0117 : RigaResidui.coerente ⟨27325148, 11370597, (-4216941), 11737610⟩ := by decide

/-- Q04 r95 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0118 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r96 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0119 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r97 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0120 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r98 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0121 : RigaResidui.coerente ⟨27325148, 11370597, (-4216941), 11737610⟩ := by decide

/-- Q04 r100 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0122 : RigaResidui.coerente ⟨1383945, 1383944, (-1), 0⟩ := by decide

/-- Q04 r101 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0123 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r102 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0124 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r103 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0125 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r104 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0126 : RigaResidui.coerente ⟨1383945, 1383944, (-1), 0⟩ := by decide

/-- Q04 r106 TOTALE MISSIONE 03: EP = RS - PR + R -/
theorem r1_residui_0127 : RigaResidui.coerente ⟨28709093, 12754541, (-4216942), 11737610⟩ := by decide

/-- Q04 r110 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0128 : RigaResidui.coerente ⟨3506568, 2360847, (-9086), 1136635⟩ := by decide

/-- Q04 r111 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0129 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r112 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0130 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r113 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0131 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r114 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0132 : RigaResidui.coerente ⟨3506568, 2360847, (-9086), 1136635⟩ := by decide

/-- Q04 r116 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0133 : RigaResidui.coerente ⟨15711215, 10405037, (-2031047), 3275131⟩ := by decide

/-- Q04 r117 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0134 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r118 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0135 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r119 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0136 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r120 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0137 : RigaResidui.coerente ⟨15711215, 10405037, (-2031047), 3275131⟩ := by decide

/-- Q04 r122 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0138 : RigaResidui.coerente ⟨15493707, 15493707, 0, 0⟩ := by decide

/-- Q04 r123 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0139 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r124 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0140 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r125 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0141 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r126 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0142 : RigaResidui.coerente ⟨15493707, 15493707, 0, 0⟩ := by decide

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
theorem r1_residui_0148 : RigaResidui.coerente ⟨35553190, 33269307, (-2010420), 273463⟩ := by decide

/-- Q04 r135 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0149 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r136 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0150 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r137 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0151 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r138 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0152 : RigaResidui.coerente ⟨35553190, 33269307, (-2010420), 273463⟩ := by decide

/-- Q04 r140 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0153 : RigaResidui.coerente ⟨8452541, 133999, (-2500), 8316042⟩ := by decide

/-- Q04 r141 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0154 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r142 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0155 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r143 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0156 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r144 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0157 : RigaResidui.coerente ⟨8452541, 133999, (-2500), 8316042⟩ := by decide

/-- Q04 r146 TOTALE MISSIONE 04: EP = RS - PR + R -/
theorem r1_residui_0158 : RigaResidui.coerente ⟨78717221, 61662897, (-4053053), 13001271⟩ := by decide

/-- Q04 r150 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0159 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r151 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0160 : RigaResidui.coerente ⟨1610000, 0, 0, 1610000⟩ := by decide

/-- Q04 r152 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0161 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r153 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0162 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r154 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0163 : RigaResidui.coerente ⟨1610000, 0, 0, 1610000⟩ := by decide

/-- Q04 r156 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0164 : RigaResidui.coerente ⟨28936505, 25944271, (-221005), 2771229⟩ := by decide

/-- Q04 r157 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0165 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r158 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0166 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r159 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0167 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r160 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0168 : RigaResidui.coerente ⟨28936505, 25944271, (-221005), 2771229⟩ := by decide

/-- Q04 r162 TOTALE MISSIONE 05: EP = RS - PR + R -/
theorem r1_residui_0169 : RigaResidui.coerente ⟨30546505, 25944271, (-221005), 4381229⟩ := by decide

/-- Q04 r166 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0170 : RigaResidui.coerente ⟨23548740, 20758890, (-1879382), 910468⟩ := by decide

/-- Q04 r167 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0171 : RigaResidui.coerente ⟨5187715, 5187715, 0, 0⟩ := by decide

/-- Q04 r168 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0172 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r169 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0173 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r170 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0174 : RigaResidui.coerente ⟨28736455, 25946605, (-1879382), 910468⟩ := by decide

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
theorem r1_residui_0180 : RigaResidui.coerente ⟨28736455, 25946605, (-1879382), 910468⟩ := by decide

/-- Q04 r182 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0181 : RigaResidui.coerente ⟨150000, 0, 0, 150000⟩ := by decide

/-- Q04 r183 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0182 : RigaResidui.coerente ⟨2136705, 2136704, (-1), 0⟩ := by decide

/-- Q04 r184 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0183 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r185 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0184 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r186 Totale programma 01: EP = RS - PR + R -/
theorem r1_residui_0185 : RigaResidui.coerente ⟨2286705, 2136704, (-1), 150000⟩ := by decide

/-- Q04 r188 TOTALE MISSIONE 07: EP = RS - PR + R -/
theorem r1_residui_0186 : RigaResidui.coerente ⟨2286705, 2136704, (-1), 150000⟩ := by decide

/-- Q04 r192 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0187 : RigaResidui.coerente ⟨3842757, 1407496, (-230000), 2205261⟩ := by decide

/-- Q04 r193 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0188 : RigaResidui.coerente ⟨81638013, 80000000, 0, 1638013⟩ := by decide

/-- Q04 r194 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0189 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r195 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0190 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r196 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0191 : RigaResidui.coerente ⟨85480770, 81407496, (-230000), 3843274⟩ := by decide

/-- Q04 r198 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0192 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r199 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0193 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r200 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0194 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r201 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0195 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r202 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0196 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r204 TOTALE MISSIONE 08: EP = RS - PR + R -/
theorem r1_residui_0197 : RigaResidui.coerente ⟨85480770, 81407496, (-230000), 3843274⟩ := by decide

/-- Q04 r208 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0198 : RigaResidui.coerente ⟨36914445, 36914445, 0, 0⟩ := by decide

/-- Q04 r209 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0199 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r210 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0200 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r211 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0201 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r212 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0202 : RigaResidui.coerente ⟨36914445, 36914445, 0, 0⟩ := by decide

/-- Q04 r214 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0203 : RigaResidui.coerente ⟨4827805, 3094804, (-1), 1733000⟩ := by decide

/-- Q04 r215 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0204 : RigaResidui.coerente ⟨2206519, 0, (-206376), 2000143⟩ := by decide

/-- Q04 r216 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0205 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r217 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0206 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r218 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0207 : RigaResidui.coerente ⟨7034324, 3094804, (-206377), 3733143⟩ := by decide

/-- Q04 r220 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0208 : RigaResidui.coerente ⟨359716130, 227254322, (-56813821), 75647987⟩ := by decide

/-- Q04 r221 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0209 : RigaResidui.coerente ⟨47524939, 3393054, (-23011560), 21120325⟩ := by decide

/-- Q04 r222 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0210 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r223 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0211 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r224 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0212 : RigaResidui.coerente ⟨407241069, 230647376, (-79825381), 96768312⟩ := by decide

/-- Q04 r226 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0213 : RigaResidui.coerente ⟨132568656, 68320562, (-35083760), 29164334⟩ := by decide

/-- Q04 r227 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0214 : RigaResidui.coerente ⟨1263510, 839796, 0, 423714⟩ := by decide

/-- Q04 r228 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0215 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r229 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0216 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r230 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0217 : RigaResidui.coerente ⟨133832166, 69160358, (-35083760), 29588048⟩ := by decide

/-- Q04 r232 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0218 : RigaResidui.coerente ⟨116551, 104961, 0, 11590⟩ := by decide

/-- Q04 r233 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0219 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r234 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0220 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r235 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0221 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r236 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0222 : RigaResidui.coerente ⟨116551, 104961, 0, 11590⟩ := by decide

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
theorem r1_residui_0238 : RigaResidui.coerente ⟨585138555, 339921944, (-115115518), 130101093⟩ := by decide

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
theorem r1_residui_0244 : RigaResidui.coerente ⟨129570596, 34539301, 0, 95031295⟩ := by decide

/-- Q04 r267 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0245 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r268 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0246 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r269 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0247 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r270 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0248 : RigaResidui.coerente ⟨129570596, 34539301, 0, 95031295⟩ := by decide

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
theorem r1_residui_0259 : RigaResidui.coerente ⟨62179827, 50922638, (-790215), 10466974⟩ := by decide

/-- Q04 r285 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0260 : RigaResidui.coerente ⟨9882770, 2862165, (-4282850), 2737755⟩ := by decide

/-- Q04 r286 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0261 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r287 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0262 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r288 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0263 : RigaResidui.coerente ⟨72062597, 53784803, (-5073065), 13204729⟩ := by decide

/-- Q04 r290 TOTALE MISSIONE 10: EP = RS - PR + R -/
theorem r1_residui_0264 : RigaResidui.coerente ⟨201633193, 88324104, (-5073065), 108236024⟩ := by decide

/-- Q04 r294 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0265 : RigaResidui.coerente ⟨16610460, 2436147, (-13666572), 507741⟩ := by decide

/-- Q04 r295 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0266 : RigaResidui.coerente ⟨2478318, 272918, (-1266848), 938552⟩ := by decide

/-- Q04 r296 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0267 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r297 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0268 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r298 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0269 : RigaResidui.coerente ⟨19088778, 2709065, (-14933420), 1446293⟩ := by decide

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
theorem r1_residui_0275 : RigaResidui.coerente ⟨19088778, 2709065, (-14933420), 1446293⟩ := by decide

/-- Q04 r310 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0276 : RigaResidui.coerente ⟨51370218, 41553148, (-8278244), 1538826⟩ := by decide

/-- Q04 r311 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0277 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r312 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0278 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r313 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0279 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r314 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0280 : RigaResidui.coerente ⟨51370218, 41553148, (-8278244), 1538826⟩ := by decide

/-- Q04 r316 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0281 : RigaResidui.coerente ⟨101087736, 62545306, (-13803140), 24739290⟩ := by decide

/-- Q04 r317 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0282 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r318 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0283 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r319 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0284 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r320 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0285 : RigaResidui.coerente ⟨101087736, 62545306, (-13803140), 24739290⟩ := by decide

/-- Q04 r322 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0286 : RigaResidui.coerente ⟨123994022, 82512727, (-15163442), 26317853⟩ := by decide

/-- Q04 r323 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0287 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r324 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0288 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r325 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0289 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r326 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0290 : RigaResidui.coerente ⟨123994022, 82512727, (-15163442), 26317853⟩ := by decide

/-- Q04 r328 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0291 : RigaResidui.coerente ⟨244522887, 145495539, (-11399998), 87627350⟩ := by decide

/-- Q04 r329 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0292 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r330 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0293 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r331 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0294 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r332 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0295 : RigaResidui.coerente ⟨244522887, 145495539, (-11399998), 87627350⟩ := by decide

/-- Q04 r334 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0296 : RigaResidui.coerente ⟨643221, 282718, (-360503), 0⟩ := by decide

/-- Q04 r335 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0297 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r336 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0298 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r337 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0299 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r338 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0300 : RigaResidui.coerente ⟨643221, 282718, (-360503), 0⟩ := by decide

/-- Q04 r340 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0301 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r341 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0302 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r342 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0303 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r343 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0304 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r344 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0305 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r346 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0306 : RigaResidui.coerente ⟨4967977, 2230490, (-252852), 2484635⟩ := by decide

/-- Q04 r347 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0307 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r348 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0308 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r349 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0309 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r350 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0310 : RigaResidui.coerente ⟨4967977, 2230490, (-252852), 2484635⟩ := by decide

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
theorem r1_residui_0316 : RigaResidui.coerente ⟨1762499, 705042, (-348448), 709009⟩ := by decide

/-- Q04 r359 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0317 : RigaResidui.coerente ⟨3916065, 3916065, 0, 0⟩ := by decide

/-- Q04 r360 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0318 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r361 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0319 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r362 Totale Programma 09: EP = RS - PR + R -/
theorem r1_residui_0320 : RigaResidui.coerente ⟨5678564, 4621107, (-348448), 709009⟩ := by decide

/-- Q04 r364 TOTALE MISSIONE 12: EP = RS - PR + R -/
theorem r1_residui_0321 : RigaResidui.coerente ⟨532264625, 339241035, (-49606627), 143416963⟩ := by decide

/-- Q04 r368 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0322 : RigaResidui.coerente ⟨27294919, 22770689, (-1227886), 3296344⟩ := by decide

/-- Q04 r369 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0323 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r370 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0324 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r371 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0325 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r372 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0326 : RigaResidui.coerente ⟨27294919, 22770689, (-1227886), 3296344⟩ := by decide

/-- Q04 r374 TOTALE MISSIONE 13: EP = RS - PR + R -/
theorem r1_residui_0327 : RigaResidui.coerente ⟨27294919, 22770689, (-1227886), 3296344⟩ := by decide

/-- Q04 r378 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0328 : RigaResidui.coerente ⟨7300000, 1000000, 0, 6300000⟩ := by decide

/-- Q04 r379 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0329 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r380 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0330 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r381 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0331 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r382 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0332 : RigaResidui.coerente ⟨7300000, 1000000, 0, 6300000⟩ := by decide

/-- Q04 r384 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0333 : RigaResidui.coerente ⟨1048400, 833674, (-214726), 0⟩ := by decide

/-- Q04 r385 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0334 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r386 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0335 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r387 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0336 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r388 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0337 : RigaResidui.coerente ⟨1048400, 833674, (-214726), 0⟩ := by decide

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
theorem r1_residui_0343 : RigaResidui.coerente ⟨6778180, 1887577, (-115000), 4775603⟩ := by decide

/-- Q04 r397 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0344 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r398 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0345 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r399 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0346 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r400 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0347 : RigaResidui.coerente ⟨6778180, 1887577, (-115000), 4775603⟩ := by decide

/-- Q04 r402 TOTALE MISSIONE 14: EP = RS - PR + R -/
theorem r1_residui_0348 : RigaResidui.coerente ⟨15126580, 3721251, (-329726), 11075603⟩ := by decide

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
theorem r1_residui_0365 : RigaResidui.coerente ⟨24000, 12000, 0, 12000⟩ := by decide

/-- Q04 r429 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0366 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r430 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0367 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r431 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0368 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r432 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0369 : RigaResidui.coerente ⟨24000, 12000, 0, 12000⟩ := by decide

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
theorem r1_residui_0375 : RigaResidui.coerente ⟨24000, 12000, 0, 12000⟩ := by decide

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

/-- Q04 r484 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0402 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r486 TOTALE MISSIONE 20: EP = RS - PR + R -/
theorem r1_residui_0403 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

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
theorem r1_residui_0410 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r502 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0411 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r504 TOTALE MISSIONE 60: EP = RS - PR + R -/
theorem r1_residui_0412 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r508 Titolo 7 - Spese per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0413 : RigaResidui.coerente ⟨163806194, 70199982, (-10571528), 83034684⟩ := by decide

/-- Q04 r509 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0414 : RigaResidui.coerente ⟨163806194, 70199982, (-10571528), 83034684⟩ := by decide

/-- Q04 r511 TOTALE MISSIONE 99: EP = RS - PR + R -/
theorem r1_residui_0415 : RigaResidui.coerente ⟨163806194, 70199982, (-10571528), 83034684⟩ := by decide

/-- Q04 r515 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0416 : RigaResidui.coerente ⟨2103045234, 1200549452, (-256127915), 646367867⟩ := by decide

/-- Q04 r519 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0417 : RigaResidui.coerente ⟨2103045234, 1200549452, (-256127915), 646367867⟩ := by decide

/-- Q05 r7 TITOLO 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0418 : RigaResidui.coerente ⟨1772310172, 1028476151, (-211031965), 532802056⟩ := by decide

/-- Q05 r8 TITOLO 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0419 : RigaResidui.coerente ⟨166928868, 101873319, (-34524422), 30531127⟩ := by decide

/-- Q05 r9 TITOLO 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0420 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r10 TITOLO 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0421 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r11 TITOLO 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0422 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r12 TITOLO 7 - Uscite per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0423 : RigaResidui.coerente ⟨163806194, 70199982, (-10571528), 83034684⟩ := by decide

/-- Q05 r13 TOTALE TITOLI: EP = RS - PR + R -/
theorem r1_residui_0424 : RigaResidui.coerente ⟨2103045234, 1200549452, (-256127915), 646367867⟩ := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0425 : RigaResidui.coerente ⟨2103045234, 1200549452, (-256127915), 646367867⟩ := by decide

/-- Q06 r7 MISSIONE 01 - Servizi istituzionali e generali, di gestione: EP = RS - PR + R -/
theorem r1_residui_0426 : RigaResidui.coerente ⟨293481108, 120517273, (-43665036), 129298799⟩ := by decide

/-- Q06 r8 MISSIONE 02 - Giustizia: EP = RS - PR + R -/
theorem r1_residui_0427 : RigaResidui.coerente ⟨10710533, 3279595, (-5004726), 2426212⟩ := by decide

/-- Q06 r9 MISSIONE 03 - Ordine pubblico e sicurezza: EP = RS - PR + R -/
theorem r1_residui_0428 : RigaResidui.coerente ⟨28709093, 12754541, (-4216942), 11737610⟩ := by decide

/-- Q06 r10 MISSIONE 04 - Istruzione e diritto allo studio: EP = RS - PR + R -/
theorem r1_residui_0429 : RigaResidui.coerente ⟨78717221, 61662897, (-4053053), 13001271⟩ := by decide

/-- Q06 r11 MISSIONE 05 - Tutela e valorizzazione dei beni e delle attività cultur: EP = RS - PR + R -/
theorem r1_residui_0430 : RigaResidui.coerente ⟨30546505, 25944271, (-221005), 4381229⟩ := by decide

/-- Q06 r12 MISSIONE 06 - Politiche giovanili, sport e tempo libero: EP = RS - PR + R -/
theorem r1_residui_0431 : RigaResidui.coerente ⟨28736455, 25946605, (-1879382), 910468⟩ := by decide

/-- Q06 r13 MISSIONE 07 - Turismo: EP = RS - PR + R -/
theorem r1_residui_0432 : RigaResidui.coerente ⟨2286705, 2136704, (-1), 150000⟩ := by decide

/-- Q06 r14 MISSIONE 08 - Assetto del territorio ed edilizia abitativa: EP = RS - PR + R -/
theorem r1_residui_0433 : RigaResidui.coerente ⟨85480770, 81407496, (-230000), 3843274⟩ := by decide

/-- Q06 r15 MISSIONE 09 - Sviluppo sostenibile e tutela del territorio e dell'ambi: EP = RS - PR + R -/
theorem r1_residui_0434 : RigaResidui.coerente ⟨585138555, 339921944, (-115115518), 130101093⟩ := by decide

/-- Q06 r16 MISSIONE 10 - Trasporti e diritto alla mobilità: EP = RS - PR + R -/
theorem r1_residui_0435 : RigaResidui.coerente ⟨201633193, 88324104, (-5073065), 108236024⟩ := by decide

/-- Q06 r17 MISSIONE 11 - Soccorso civile: EP = RS - PR + R -/
theorem r1_residui_0436 : RigaResidui.coerente ⟨19088778, 2709065, (-14933420), 1446293⟩ := by decide

/-- Q06 r18 MISSIONE 12 - Diritti sociali, politiche sociali e famiglia: EP = RS - PR + R -/
theorem r1_residui_0437 : RigaResidui.coerente ⟨532264625, 339241035, (-49606627), 143416963⟩ := by decide

/-- Q06 r19 MISSIONE 13 - Tutela della salute: EP = RS - PR + R -/
theorem r1_residui_0438 : RigaResidui.coerente ⟨27294919, 22770689, (-1227886), 3296344⟩ := by decide

/-- Q06 r20 MISSIONE 14 - Sviluppo economico e competitività: EP = RS - PR + R -/
theorem r1_residui_0439 : RigaResidui.coerente ⟨15126580, 3721251, (-329726), 11075603⟩ := by decide

/-- Q06 r21 MISSIONE 15 - Politiche per il lavoro e la formazione professionale: EP = RS - PR + R -/
theorem r1_residui_0440 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r22 MISSIONE 16 - Agricoltura, politiche agroalimentari e pesca: EP = RS - PR + R -/
theorem r1_residui_0441 : RigaResidui.coerente ⟨24000, 12000, 0, 12000⟩ := by decide

/-- Q06 r23 MISSIONE 17 - Energia e diversificazione delle fonti energetiche: EP = RS - PR + R -/
theorem r1_residui_0442 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r24 MISSIONE 18 - Relazioni con le altre autonomie territoriali e locali: EP = RS - PR + R -/
theorem r1_residui_0443 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r25 MISSIONE 19 - Relazioni internazionali: EP = RS - PR + R -/
theorem r1_residui_0444 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r26 MISSIONE 20 - Fondi e accantonamenti: EP = RS - PR + R -/
theorem r1_residui_0445 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r27 MISSIONE 50 - Debito pubblico: EP = RS - PR + R -/
theorem r1_residui_0446 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r28 MISSIONE 60 - Anticipazioni finanziarie: EP = RS - PR + R -/
theorem r1_residui_0447 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r29 MISSIONE 99 - Servizi per conto terzi: EP = RS - PR + R -/
theorem r1_residui_0448 : RigaResidui.coerente ⟨163806194, 70199982, (-10571528), 83034684⟩ := by decide

/-- Q06 r30 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0449 : RigaResidui.coerente ⟨2103045234, 1200549452, (-256127915), 646367867⟩ := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0450 : RigaResidui.coerente ⟨2103045234, 1200549452, (-256127915), 646367867⟩ := by decide

/-- Q02 r13 Totale TITOLO 1 [RS] = somma di 4 righe -/
theorem r2_somme_0451 : sommaOk 5299402071 [5130192918, 132430942, 36778211, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [X] = somma di 4 righe -/
theorem r2_somme_0452 : sommaOk 472214580 [303005487, 132430882, 36778211, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [R] = somma di 4 righe -/
theorem r2_somme_0453 : sommaOk (-155389049) [(-155388989), (-60), 0, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [EP] = somma di 4 righe -/
theorem r2_somme_0454 : sommaOk 4671798442 [4671798442, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [RS] = somma di 5 righe -/
theorem r2_somme_0455 : sommaOk 867742472 [867742472, 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [X] = somma di 5 righe -/
theorem r2_somme_0456 : sommaOk 412676830 [412676830, 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [R] = somma di 5 righe -/
theorem r2_somme_0457 : sommaOk (-32596175) [(-32596175), 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [EP] = somma di 5 righe -/
theorem r2_somme_0458 : sommaOk 422469467 [422469467, 0, 0, 0, 0] := by decide

/-- Q02 r27 Totale TITOLO 3 [RS] = somma di 5 righe -/
theorem r2_somme_0459 : sommaOk 4485199736 [2771488763, 1506276566, 131077737, 0, 76356670] := by decide

/-- Q02 r27 Totale TITOLO 3 [X] = somma di 5 righe -/
theorem r2_somme_0460 : sommaOk 693868482 [645265904, 37414550, 2872482, 0, 8315546] := by decide

/-- Q02 r27 Totale TITOLO 3 [R] = somma di 5 righe -/
theorem r2_somme_0461 : sommaOk (-2826896) [518555, 8298684, (-3359021), 0, (-8285114)] := by decide

/-- Q02 r27 Totale TITOLO 3 [EP] = somma di 5 righe -/
theorem r2_somme_0462 : sommaOk 3788504358 [2126741414, 1477160700, 124846234, 0, 59756010] := by decide

/-- Q02 r34 Totale TITOLO 4 [RS] = somma di 5 righe -/
theorem r2_somme_0463 : sommaOk 382873466 [0, 168927949, 70425325, 6811208, 136708984] := by decide

/-- Q02 r34 Totale TITOLO 4 [X] = somma di 5 righe -/
theorem r2_somme_0464 : sommaOk 154113667 [0, 92257467, 0, 6811208, 55044992] := by decide

/-- Q02 r34 Totale TITOLO 4 [R] = somma di 5 righe -/
theorem r2_somme_0465 : sommaOk (-5753701) [0, (-5753701), 0, 0, 0] := by decide

/-- Q02 r34 Totale TITOLO 4 [EP] = somma di 5 righe -/
theorem r2_somme_0466 : sommaOk 223006098 [0, 70916781, 70425325, 0, 81663992] := by decide

/-- Q02 r40 Totale TITOLO 5 [RS] = somma di 4 righe -/
theorem r2_somme_0467 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r40 Totale TITOLO 5 [X] = somma di 4 righe -/
theorem r2_somme_0468 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r40 Totale TITOLO 5 [R] = somma di 4 righe -/
theorem r2_somme_0469 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r40 Totale TITOLO 5 [EP] = somma di 4 righe -/
theorem r2_somme_0470 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [RS] = somma di 4 righe -/
theorem r2_somme_0471 : sommaOk 618214669 [0, 0, 618214669, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [X] = somma di 4 righe -/
theorem r2_somme_0472 : sommaOk 618214669 [0, 0, 618214669, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [R] = somma di 4 righe -/
theorem r2_somme_0473 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [EP] = somma di 4 righe -/
theorem r2_somme_0474 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r49 Totale TITOLO 7 [RS] = somma di 1 righe -/
theorem r2_somme_0475 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [X] = somma di 1 righe -/
theorem r2_somme_0476 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [R] = somma di 1 righe -/
theorem r2_somme_0477 : sommaOk 0 [0] := by decide

/-- Q02 r49 Totale TITOLO 7 [EP] = somma di 1 righe -/
theorem r2_somme_0478 : sommaOk 0 [0] := by decide

/-- Q02 r53 Totale TITOLO 9 [RS] = somma di 2 righe -/
theorem r2_somme_0479 : sommaOk 106518899 [32913883, 73605016] := by decide

/-- Q02 r53 Totale TITOLO 9 [X] = somma di 2 righe -/
theorem r2_somme_0480 : sommaOk 16559403 [11066054, 5493349] := by decide

/-- Q02 r53 Totale TITOLO 9 [R] = somma di 2 righe -/
theorem r2_somme_0481 : sommaOk (-13349120) [(-11721417), (-1627703)] := by decide

/-- Q02 r53 Totale TITOLO 9 [EP] = somma di 2 righe -/
theorem r2_somme_0482 : sommaOk 76610376 [10126412, 66483964] := by decide

/-- Q02 r55 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0483 : sommaOk 11759951313 [5299402071, 867742472, 4485199736, 382873466, 0, 618214669, 0, 106518899] := by decide

/-- Q02 r55 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0484 : sommaOk 2367647631 [472214580, 412676830, 693868482, 154113667, 0, 618214669, 0, 16559403] := by decide

/-- Q02 r55 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0485 : sommaOk (-209914941) [(-155389049), (-32596175), (-2826896), (-5753701), 0, 0, 0, (-13349120)] := by decide

/-- Q02 r55 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0486 : sommaOk 9182388741 [4671798442, 422469467, 3788504358, 223006098, 0, 0, 0, 76610376] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0487 : sommaOk 11759951313 [11759951313] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0488 : sommaOk 2367647631 [2367647631] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0489 : sommaOk (-209914941) [(-209914941)] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0490 : sommaOk 9182388741 [9182388741] := by decide

/-- Q03 r17 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0491 : sommaOk 11759951313 [5299402071, 867742472, 4485199736, 382873466, 0, 618214669, 0, 106518899] := by decide

/-- Q03 r17 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0492 : sommaOk 2367647631 [472214580, 412676830, 693868482, 154113667, 0, 618214669, 0, 16559403] := by decide

/-- Q03 r17 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0493 : sommaOk (-209914941) [(-155389049), (-32596175), (-2826896), (-5753701), 0, 0, 0, (-13349120)] := by decide

/-- Q03 r17 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0494 : sommaOk 9182388741 [4671798442, 422469467, 3788504358, 223006098, 0, 0, 0, 76610376] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0495 : sommaOk 11759951313 [11759951313] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0496 : sommaOk 2367647631 [2367647631] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0497 : sommaOk (-209914941) [(-209914941)] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0498 : sommaOk 9182388741 [9182388741] := by decide

/-- Q04 r12 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0499 : sommaOk 46049847 [46049847, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0500 : sommaOk 16005620 [16005620, 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0501 : sommaOk (-22326139) [(-22326139), 0, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0502 : sommaOk 7718088 [7718088, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0503 : sommaOk 18466645 [18466645, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0504 : sommaOk 12359592 [12359592, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0505 : sommaOk (-5665935) [(-5665935), 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0506 : sommaOk 441118 [441118, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0507 : sommaOk 1322126 [1322126, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0508 : sommaOk 1140941 [1140941, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0509 : sommaOk (-181185) [(-181185), 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0510 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0511 : sommaOk 122731942 [122731942, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0512 : sommaOk 34787484 [34787484, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0513 : sommaOk (-3670879) [(-3670879), 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0514 : sommaOk 84273579 [84273579, 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0515 : sommaOk 37823917 [28969491, 8854426, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0516 : sommaOk 6438059 [3403045, 3035014, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0517 : sommaOk (-5774367) [(-17580), (-5756787), 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0518 : sommaOk 25611491 [25548866, 62625, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0519 : sommaOk 9530506 [9300618, 229888, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0520 : sommaOk 3225805 [2995917, 229888, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0521 : sommaOk (-3976904) [(-3976904), 0, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0522 : sommaOk 2327797 [2327797, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0523 : sommaOk 3976066 [3976066, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0524 : sommaOk 1624716 [1624716, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0525 : sommaOk (-439131) [(-439131), 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0526 : sommaOk 1912219 [1912219, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0527 : sommaOk 2143301 [2143301, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0528 : sommaOk 2143178 [2143178, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0529 : sommaOk (-123) [(-123), 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0530 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0531 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0532 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0533 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0534 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [RS] = somma di 4 righe -/
theorem r2_somme_0535 : sommaOk 8372520 [8372520, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [X] = somma di 4 righe -/
theorem r2_somme_0536 : sommaOk 6815949 [6815949, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [R] = somma di 4 righe -/
theorem r2_somme_0537 : sommaOk (-211251) [(-211251), 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [EP] = somma di 4 righe -/
theorem r2_somme_0538 : sommaOk 1345320 [1345320, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [RS] = somma di 4 righe -/
theorem r2_somme_0539 : sommaOk 43064238 [43064238, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [X] = somma di 4 righe -/
theorem r2_somme_0540 : sommaOk 35975929 [35975929, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [R] = somma di 4 righe -/
theorem r2_somme_0541 : sommaOk (-1419122) [(-1419122), 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [EP] = somma di 4 righe -/
theorem r2_somme_0542 : sommaOk 5669187 [5669187, 0, 0, 0] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [RS] = somma di 11 righe -/
theorem r2_somme_0543 : sommaOk 293481108 [46049847, 18466645, 1322126, 122731942, 37823917, 9530506, 3976066, 2143301, 0, 8372520, 43064238] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [X] = somma di 11 righe -/
theorem r2_somme_0544 : sommaOk 120517273 [16005620, 12359592, 1140941, 34787484, 6438059, 3225805, 1624716, 2143178, 0, 6815949, 35975929] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [R] = somma di 11 righe -/
theorem r2_somme_0545 : sommaOk (-43665036) [(-22326139), (-5665935), (-181185), (-3670879), (-5774367), (-3976904), (-439131), (-123), 0, (-211251), (-1419122)] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [EP] = somma di 11 righe -/
theorem r2_somme_0546 : sommaOk 129298799 [7718088, 441118, 0, 84273579, 25611491, 2327797, 1912219, 0, 0, 1345320, 5669187] := by decide

/-- Q04 r82 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0547 : sommaOk 10710533 [10710533, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0548 : sommaOk 3279595 [3279595, 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0549 : sommaOk (-5004726) [(-5004726), 0, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0550 : sommaOk 2426212 [2426212, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0551 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0552 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0553 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0554 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [RS] = somma di 2 righe -/
theorem r2_somme_0555 : sommaOk 10710533 [10710533, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [X] = somma di 2 righe -/
theorem r2_somme_0556 : sommaOk 3279595 [3279595, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [R] = somma di 2 righe -/
theorem r2_somme_0557 : sommaOk (-5004726) [(-5004726), 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [EP] = somma di 2 righe -/
theorem r2_somme_0558 : sommaOk 2426212 [2426212, 0] := by decide

/-- Q04 r98 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0559 : sommaOk 27325148 [27325148, 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0560 : sommaOk 11370597 [11370597, 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0561 : sommaOk (-4216941) [(-4216941), 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0562 : sommaOk 11737610 [11737610, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0563 : sommaOk 1383945 [1383945, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0564 : sommaOk 1383944 [1383944, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0565 : sommaOk (-1) [(-1), 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0566 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [RS] = somma di 2 righe -/
theorem r2_somme_0567 : sommaOk 28709093 [27325148, 1383945] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [X] = somma di 2 righe -/
theorem r2_somme_0568 : sommaOk 12754541 [11370597, 1383944] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [R] = somma di 2 righe -/
theorem r2_somme_0569 : sommaOk (-4216942) [(-4216941), (-1)] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [EP] = somma di 2 righe -/
theorem r2_somme_0570 : sommaOk 11737610 [11737610, 0] := by decide

/-- Q04 r114 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0571 : sommaOk 3506568 [3506568, 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0572 : sommaOk 2360847 [2360847, 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0573 : sommaOk (-9086) [(-9086), 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0574 : sommaOk 1136635 [1136635, 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0575 : sommaOk 15711215 [15711215, 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0576 : sommaOk 10405037 [10405037, 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0577 : sommaOk (-2031047) [(-2031047), 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0578 : sommaOk 3275131 [3275131, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0579 : sommaOk 15493707 [15493707, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0580 : sommaOk 15493707 [15493707, 0, 0, 0] := by decide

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
theorem r2_somme_0587 : sommaOk 35553190 [35553190, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0588 : sommaOk 33269307 [33269307, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0589 : sommaOk (-2010420) [(-2010420), 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0590 : sommaOk 273463 [273463, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0591 : sommaOk 8452541 [8452541, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0592 : sommaOk 133999 [133999, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0593 : sommaOk (-2500) [(-2500), 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0594 : sommaOk 8316042 [8316042, 0, 0, 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [RS] = somma di 6 righe -/
theorem r2_somme_0595 : sommaOk 78717221 [3506568, 15711215, 15493707, 0, 35553190, 8452541] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [X] = somma di 6 righe -/
theorem r2_somme_0596 : sommaOk 61662897 [2360847, 10405037, 15493707, 0, 33269307, 133999] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [R] = somma di 6 righe -/
theorem r2_somme_0597 : sommaOk (-4053053) [(-9086), (-2031047), 0, 0, (-2010420), (-2500)] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [EP] = somma di 6 righe -/
theorem r2_somme_0598 : sommaOk 13001271 [1136635, 3275131, 0, 0, 273463, 8316042] := by decide

/-- Q04 r154 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0599 : sommaOk 1610000 [0, 1610000, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0600 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0601 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0602 : sommaOk 1610000 [0, 1610000, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0603 : sommaOk 28936505 [28936505, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0604 : sommaOk 25944271 [25944271, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0605 : sommaOk (-221005) [(-221005), 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0606 : sommaOk 2771229 [2771229, 0, 0, 0] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [RS] = somma di 2 righe -/
theorem r2_somme_0607 : sommaOk 30546505 [1610000, 28936505] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [X] = somma di 2 righe -/
theorem r2_somme_0608 : sommaOk 25944271 [0, 25944271] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [R] = somma di 2 righe -/
theorem r2_somme_0609 : sommaOk (-221005) [0, (-221005)] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [EP] = somma di 2 righe -/
theorem r2_somme_0610 : sommaOk 4381229 [1610000, 2771229] := by decide

/-- Q04 r170 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0611 : sommaOk 28736455 [23548740, 5187715, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0612 : sommaOk 25946605 [20758890, 5187715, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0613 : sommaOk (-1879382) [(-1879382), 0, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0614 : sommaOk 910468 [910468, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0615 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0616 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0617 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0618 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [RS] = somma di 2 righe -/
theorem r2_somme_0619 : sommaOk 28736455 [28736455, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [X] = somma di 2 righe -/
theorem r2_somme_0620 : sommaOk 25946605 [25946605, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [R] = somma di 2 righe -/
theorem r2_somme_0621 : sommaOk (-1879382) [(-1879382), 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [EP] = somma di 2 righe -/
theorem r2_somme_0622 : sommaOk 910468 [910468, 0] := by decide

/-- Q04 r186 Totale programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0623 : sommaOk 2286705 [150000, 2136705, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0624 : sommaOk 2136704 [0, 2136704, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0625 : sommaOk (-1) [0, (-1), 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0626 : sommaOk 150000 [150000, 0, 0, 0] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [RS] = somma di 1 righe -/
theorem r2_somme_0627 : sommaOk 2286705 [2286705] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [X] = somma di 1 righe -/
theorem r2_somme_0628 : sommaOk 2136704 [2136704] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [R] = somma di 1 righe -/
theorem r2_somme_0629 : sommaOk (-1) [(-1)] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [EP] = somma di 1 righe -/
theorem r2_somme_0630 : sommaOk 150000 [150000] := by decide

/-- Q04 r196 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0631 : sommaOk 85480770 [3842757, 81638013, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0632 : sommaOk 81407496 [1407496, 80000000, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0633 : sommaOk (-230000) [(-230000), 0, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0634 : sommaOk 3843274 [2205261, 1638013, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0635 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0636 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0637 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0638 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [RS] = somma di 2 righe -/
theorem r2_somme_0639 : sommaOk 85480770 [85480770, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [X] = somma di 2 righe -/
theorem r2_somme_0640 : sommaOk 81407496 [81407496, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [R] = somma di 2 righe -/
theorem r2_somme_0641 : sommaOk (-230000) [(-230000), 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [EP] = somma di 2 righe -/
theorem r2_somme_0642 : sommaOk 3843274 [3843274, 0] := by decide

/-- Q04 r212 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0643 : sommaOk 36914445 [36914445, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0644 : sommaOk 36914445 [36914445, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0645 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0646 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0647 : sommaOk 7034324 [4827805, 2206519, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0648 : sommaOk 3094804 [3094804, 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0649 : sommaOk (-206377) [(-1), (-206376), 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0650 : sommaOk 3733143 [1733000, 2000143, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0651 : sommaOk 407241069 [359716130, 47524939, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0652 : sommaOk 230647376 [227254322, 3393054, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0653 : sommaOk (-79825381) [(-56813821), (-23011560), 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0654 : sommaOk 96768312 [75647987, 21120325, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0655 : sommaOk 133832166 [132568656, 1263510, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0656 : sommaOk 69160358 [68320562, 839796, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0657 : sommaOk (-35083760) [(-35083760), 0, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0658 : sommaOk 29588048 [29164334, 423714, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0659 : sommaOk 116551 [116551, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0660 : sommaOk 104961 [104961, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0661 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0662 : sommaOk 11590 [11590, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0663 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0664 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0665 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r242 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0666 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0667 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0668 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0669 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r248 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0670 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0671 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0672 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0673 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r254 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0674 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [RS] = somma di 8 righe -/
theorem r2_somme_0675 : sommaOk 585138555 [36914445, 7034324, 407241069, 133832166, 116551, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [X] = somma di 8 righe -/
theorem r2_somme_0676 : sommaOk 339921944 [36914445, 3094804, 230647376, 69160358, 104961, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [R] = somma di 8 righe -/
theorem r2_somme_0677 : sommaOk (-115115518) [0, (-206377), (-79825381), (-35083760), 0, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [EP] = somma di 8 righe -/
theorem r2_somme_0678 : sommaOk 130101093 [0, 3733143, 96768312, 29588048, 11590, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0679 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0680 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0681 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0682 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0683 : sommaOk 129570596 [129570596, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0684 : sommaOk 34539301 [34539301, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0685 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0686 : sommaOk 95031295 [95031295, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0687 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0688 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0689 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r276 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0690 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0691 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0692 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0693 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r282 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0694 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0695 : sommaOk 72062597 [62179827, 9882770, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0696 : sommaOk 53784803 [50922638, 2862165, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0697 : sommaOk (-5073065) [(-790215), (-4282850), 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0698 : sommaOk 13204729 [10466974, 2737755, 0, 0] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [RS] = somma di 5 righe -/
theorem r2_somme_0699 : sommaOk 201633193 [0, 129570596, 0, 0, 72062597] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [X] = somma di 5 righe -/
theorem r2_somme_0700 : sommaOk 88324104 [0, 34539301, 0, 0, 53784803] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [R] = somma di 5 righe -/
theorem r2_somme_0701 : sommaOk (-5073065) [0, 0, 0, 0, (-5073065)] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [EP] = somma di 5 righe -/
theorem r2_somme_0702 : sommaOk 108236024 [0, 95031295, 0, 0, 13204729] := by decide

/-- Q04 r298 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0703 : sommaOk 19088778 [16610460, 2478318, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0704 : sommaOk 2709065 [2436147, 272918, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0705 : sommaOk (-14933420) [(-13666572), (-1266848), 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0706 : sommaOk 1446293 [507741, 938552, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0707 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0708 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0709 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0710 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [RS] = somma di 2 righe -/
theorem r2_somme_0711 : sommaOk 19088778 [19088778, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [X] = somma di 2 righe -/
theorem r2_somme_0712 : sommaOk 2709065 [2709065, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [R] = somma di 2 righe -/
theorem r2_somme_0713 : sommaOk (-14933420) [(-14933420), 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [EP] = somma di 2 righe -/
theorem r2_somme_0714 : sommaOk 1446293 [1446293, 0] := by decide

/-- Q04 r314 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0715 : sommaOk 51370218 [51370218, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0716 : sommaOk 41553148 [41553148, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0717 : sommaOk (-8278244) [(-8278244), 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0718 : sommaOk 1538826 [1538826, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0719 : sommaOk 101087736 [101087736, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0720 : sommaOk 62545306 [62545306, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0721 : sommaOk (-13803140) [(-13803140), 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0722 : sommaOk 24739290 [24739290, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0723 : sommaOk 123994022 [123994022, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0724 : sommaOk 82512727 [82512727, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0725 : sommaOk (-15163442) [(-15163442), 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0726 : sommaOk 26317853 [26317853, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0727 : sommaOk 244522887 [244522887, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0728 : sommaOk 145495539 [145495539, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0729 : sommaOk (-11399998) [(-11399998), 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0730 : sommaOk 87627350 [87627350, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0731 : sommaOk 643221 [643221, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0732 : sommaOk 282718 [282718, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0733 : sommaOk (-360503) [(-360503), 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0734 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0735 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0736 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0737 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0738 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0739 : sommaOk 4967977 [4967977, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0740 : sommaOk 2230490 [2230490, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0741 : sommaOk (-252852) [(-252852), 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0742 : sommaOk 2484635 [2484635, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0743 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0744 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0745 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r356 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0746 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0747 : sommaOk 5678564 [1762499, 3916065, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0748 : sommaOk 4621107 [705042, 3916065, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0749 : sommaOk (-348448) [(-348448), 0, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0750 : sommaOk 709009 [709009, 0, 0, 0] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [RS] = somma di 9 righe -/
theorem r2_somme_0751 : sommaOk 532264625 [51370218, 101087736, 123994022, 244522887, 643221, 0, 4967977, 0, 5678564] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [X] = somma di 9 righe -/
theorem r2_somme_0752 : sommaOk 339241035 [41553148, 62545306, 82512727, 145495539, 282718, 0, 2230490, 0, 4621107] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [R] = somma di 9 righe -/
theorem r2_somme_0753 : sommaOk (-49606627) [(-8278244), (-13803140), (-15163442), (-11399998), (-360503), 0, (-252852), 0, (-348448)] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [EP] = somma di 9 righe -/
theorem r2_somme_0754 : sommaOk 143416963 [1538826, 24739290, 26317853, 87627350, 0, 0, 2484635, 0, 709009] := by decide

/-- Q04 r372 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0755 : sommaOk 27294919 [27294919, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0756 : sommaOk 22770689 [22770689, 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0757 : sommaOk (-1227886) [(-1227886), 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0758 : sommaOk 3296344 [3296344, 0, 0, 0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [RS] = somma di 1 righe -/
theorem r2_somme_0759 : sommaOk 27294919 [27294919] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [X] = somma di 1 righe -/
theorem r2_somme_0760 : sommaOk 22770689 [22770689] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [R] = somma di 1 righe -/
theorem r2_somme_0761 : sommaOk (-1227886) [(-1227886)] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [EP] = somma di 1 righe -/
theorem r2_somme_0762 : sommaOk 3296344 [3296344] := by decide

/-- Q04 r382 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0763 : sommaOk 7300000 [7300000, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0764 : sommaOk 1000000 [1000000, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0765 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0766 : sommaOk 6300000 [6300000, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0767 : sommaOk 1048400 [1048400, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0768 : sommaOk 833674 [833674, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0769 : sommaOk (-214726) [(-214726), 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0770 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0771 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0772 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0773 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0774 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0775 : sommaOk 6778180 [6778180, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0776 : sommaOk 1887577 [1887577, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0777 : sommaOk (-115000) [(-115000), 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0778 : sommaOk 4775603 [4775603, 0, 0, 0] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [RS] = somma di 4 righe -/
theorem r2_somme_0779 : sommaOk 15126580 [7300000, 1048400, 0, 6778180] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [X] = somma di 4 righe -/
theorem r2_somme_0780 : sommaOk 3721251 [1000000, 833674, 0, 1887577] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [R] = somma di 4 righe -/
theorem r2_somme_0781 : sommaOk (-329726) [0, (-214726), 0, (-115000)] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [EP] = somma di 4 righe -/
theorem r2_somme_0782 : sommaOk 11075603 [6300000, 0, 0, 4775603] := by decide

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
theorem r2_somme_0791 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0792 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0793 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r422 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0794 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [RS] = somma di 3 righe -/
theorem r2_somme_0795 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [X] = somma di 3 righe -/
theorem r2_somme_0796 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [R] = somma di 3 righe -/
theorem r2_somme_0797 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r424 TOTALE MISSIONE 15 [EP] = somma di 3 righe -/
theorem r2_somme_0798 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0799 : sommaOk 24000 [24000, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0800 : sommaOk 12000 [12000, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0801 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0802 : sommaOk 12000 [12000, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0803 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0804 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0805 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0806 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [RS] = somma di 2 righe -/
theorem r2_somme_0807 : sommaOk 24000 [24000, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [X] = somma di 2 righe -/
theorem r2_somme_0808 : sommaOk 12000 [12000, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [R] = somma di 2 righe -/
theorem r2_somme_0809 : sommaOk 0 [0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [EP] = somma di 2 righe -/
theorem r2_somme_0810 : sommaOk 12000 [12000, 0] := by decide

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
theorem r2_somme_0843 : sommaOk 0 [0, 0] := by decide

/-- Q04 r484 Totale Programma 03 [X] = somma di 2 righe -/
theorem r2_somme_0844 : sommaOk 0 [0, 0] := by decide

/-- Q04 r484 Totale Programma 03 [R] = somma di 2 righe -/
theorem r2_somme_0845 : sommaOk 0 [0, 0] := by decide

/-- Q04 r484 Totale Programma 03 [EP] = somma di 2 righe -/
theorem r2_somme_0846 : sommaOk 0 [0, 0] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [RS] = somma di 3 righe -/
theorem r2_somme_0847 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [X] = somma di 3 righe -/
theorem r2_somme_0848 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [R] = somma di 3 righe -/
theorem r2_somme_0849 : sommaOk 0 [0, 0, 0] := by decide

/-- Q04 r486 TOTALE MISSIONE 20 [EP] = somma di 3 righe -/
theorem r2_somme_0850 : sommaOk 0 [0, 0, 0] := by decide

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
theorem r2_somme_0863 : sommaOk 0 [0, 0] := by decide

/-- Q04 r502 Totale Programma 01 [X] = somma di 2 righe -/
theorem r2_somme_0864 : sommaOk 0 [0, 0] := by decide

/-- Q04 r502 Totale Programma 01 [R] = somma di 2 righe -/
theorem r2_somme_0865 : sommaOk 0 [0, 0] := by decide

/-- Q04 r502 Totale Programma 01 [EP] = somma di 2 righe -/
theorem r2_somme_0866 : sommaOk 0 [0, 0] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [RS] = somma di 1 righe -/
theorem r2_somme_0867 : sommaOk 0 [0] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [X] = somma di 1 righe -/
theorem r2_somme_0868 : sommaOk 0 [0] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [R] = somma di 1 righe -/
theorem r2_somme_0869 : sommaOk 0 [0] := by decide

/-- Q04 r504 TOTALE MISSIONE 60 [EP] = somma di 1 righe -/
theorem r2_somme_0870 : sommaOk 0 [0] := by decide

/-- Q04 r509 Totale Programma 01 [RS] = somma di 1 righe -/
theorem r2_somme_0871 : sommaOk 163806194 [163806194] := by decide

/-- Q04 r509 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0872 : sommaOk 70199982 [70199982] := by decide

/-- Q04 r509 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0873 : sommaOk (-10571528) [(-10571528)] := by decide

/-- Q04 r509 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0874 : sommaOk 83034684 [83034684] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [RS] = somma di 1 righe -/
theorem r2_somme_0875 : sommaOk 163806194 [163806194] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [X] = somma di 1 righe -/
theorem r2_somme_0876 : sommaOk 70199982 [70199982] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [R] = somma di 1 righe -/
theorem r2_somme_0877 : sommaOk (-10571528) [(-10571528)] := by decide

/-- Q04 r511 TOTALE MISSIONE 99 [EP] = somma di 1 righe -/
theorem r2_somme_0878 : sommaOk 83034684 [83034684] := by decide

/-- Q05 r13 TOTALE TITOLI [RS] = somma di 6 righe -/
theorem r2_somme_0879 : sommaOk 2103045234 [1772310172, 166928868, 0, 0, 0, 163806194] := by decide

/-- Q05 r13 TOTALE TITOLI [X] = somma di 6 righe -/
theorem r2_somme_0880 : sommaOk 1200549452 [1028476151, 101873319, 0, 0, 0, 70199982] := by decide

/-- Q05 r13 TOTALE TITOLI [R] = somma di 6 righe -/
theorem r2_somme_0881 : sommaOk (-256127915) [(-211031965), (-34524422), 0, 0, 0, (-10571528)] := by decide

/-- Q05 r13 TOTALE TITOLI [EP] = somma di 6 righe -/
theorem r2_somme_0882 : sommaOk 646367867 [532802056, 30531127, 0, 0, 0, 83034684] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0883 : sommaOk 2103045234 [2103045234] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0884 : sommaOk 1200549452 [1200549452] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0885 : sommaOk (-256127915) [(-256127915)] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0886 : sommaOk 646367867 [646367867] := by decide

/-- Q06 r30 TOTALE MISSIONI [RS] = somma di 23 righe -/
theorem r2_somme_0887 : sommaOk 2103045234 [293481108, 10710533, 28709093, 78717221, 30546505, 28736455, 2286705, 85480770, 585138555, 201633193, 19088778, 532264625, 27294919, 15126580, 0, 24000, 0, 0, 0, 0, 0, 0, 163806194] := by decide

/-- Q06 r30 TOTALE MISSIONI [X] = somma di 23 righe -/
theorem r2_somme_0888 : sommaOk 1200549452 [120517273, 3279595, 12754541, 61662897, 25944271, 25946605, 2136704, 81407496, 339921944, 88324104, 2709065, 339241035, 22770689, 3721251, 0, 12000, 0, 0, 0, 0, 0, 0, 70199982] := by decide

/-- Q06 r30 TOTALE MISSIONI [R] = somma di 23 righe -/
theorem r2_somme_0889 : sommaOk (-256127915) [(-43665036), (-5004726), (-4216942), (-4053053), (-221005), (-1879382), (-1), (-230000), (-115115518), (-5073065), (-14933420), (-49606627), (-1227886), (-329726), 0, 0, 0, 0, 0, 0, 0, 0, (-10571528)] := by decide

/-- Q06 r30 TOTALE MISSIONI [EP] = somma di 23 righe -/
theorem r2_somme_0890 : sommaOk 646367867 [129298799, 2426212, 11737610, 13001271, 4381229, 910468, 150000, 3843274, 130101093, 108236024, 1446293, 143416963, 3296344, 11075603, 0, 12000, 0, 0, 0, 0, 0, 0, 83034684] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0891 : sommaOk 2103045234 [2103045234] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0892 : sommaOk 1200549452 [1200549452] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0893 : sommaOk (-256127915) [(-256127915)] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0894 : sommaOk 646367867 [646367867] := by decide

/-- Titolo 1 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0895 : concorda 5299402071 5299402071 := by decide

/-- Titolo 1 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0896 : concorda 472214580 472214580 := by decide

/-- Titolo 1 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0897 : concorda (-155389049) (-155389049) := by decide

/-- Titolo 1 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0898 : concorda 4671798442 4671798442 := by decide

/-- Titolo 2 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0899 : concorda 867742472 867742472 := by decide

/-- Titolo 2 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0900 : concorda 412676830 412676830 := by decide

/-- Titolo 2 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0901 : concorda (-32596175) (-32596175) := by decide

/-- Titolo 2 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0902 : concorda 422469467 422469467 := by decide

/-- Titolo 3 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0903 : concorda 4485199736 4485199736 := by decide

/-- Titolo 3 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0904 : concorda 693868482 693868482 := by decide

/-- Titolo 3 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0905 : concorda (-2826896) (-2826896) := by decide

/-- Titolo 3 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0906 : concorda 3788504358 3788504358 := by decide

/-- Titolo 4 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0907 : concorda 382873466 382873466 := by decide

/-- Titolo 4 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0908 : concorda 154113667 154113667 := by decide

/-- Titolo 4 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0909 : concorda (-5753701) (-5753701) := by decide

/-- Titolo 4 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0910 : concorda 223006098 223006098 := by decide

/-- Titolo 5 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0911 : concorda 0 0 := by decide

/-- Titolo 5 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0912 : concorda 0 0 := by decide

/-- Titolo 5 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0913 : concorda 0 0 := by decide

/-- Titolo 5 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0914 : concorda 0 0 := by decide

/-- Titolo 6 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0915 : concorda 618214669 618214669 := by decide

/-- Titolo 6 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0916 : concorda 618214669 618214669 := by decide

/-- Titolo 6 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0917 : concorda 0 0 := by decide

/-- Titolo 6 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0918 : concorda 0 0 := by decide

/-- Titolo 7 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0919 : concorda 0 0 := by decide

/-- Titolo 7 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0920 : concorda 0 0 := by decide

/-- Titolo 7 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0921 : concorda 0 0 := by decide

/-- Titolo 7 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0922 : concorda 0 0 := by decide

/-- Titolo 9 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0923 : concorda 106518899 106518899 := by decide

/-- Titolo 9 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0924 : concorda 16559403 16559403 := by decide

/-- Titolo 9 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0925 : concorda (-13349120) (-13349120) := by decide

/-- Titolo 9 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0926 : concorda 76610376 76610376 := by decide

/-- Missione 01 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0927 : concorda 293481108 293481108 := by decide

/-- Missione 01 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0928 : concorda 120517273 120517273 := by decide

/-- Missione 01 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0929 : concorda (-43665036) (-43665036) := by decide

/-- Missione 01 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0930 : concorda 129298799 129298799 := by decide

/-- Missione 02 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0931 : concorda 10710533 10710533 := by decide

/-- Missione 02 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0932 : concorda 3279595 3279595 := by decide

/-- Missione 02 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0933 : concorda (-5004726) (-5004726) := by decide

/-- Missione 02 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0934 : concorda 2426212 2426212 := by decide

/-- Missione 03 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0935 : concorda 28709093 28709093 := by decide

/-- Missione 03 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0936 : concorda 12754541 12754541 := by decide

/-- Missione 03 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0937 : concorda (-4216942) (-4216942) := by decide

/-- Missione 03 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0938 : concorda 11737610 11737610 := by decide

/-- Missione 04 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0939 : concorda 78717221 78717221 := by decide

/-- Missione 04 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0940 : concorda 61662897 61662897 := by decide

/-- Missione 04 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0941 : concorda (-4053053) (-4053053) := by decide

/-- Missione 04 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0942 : concorda 13001271 13001271 := by decide

/-- Missione 05 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0943 : concorda 30546505 30546505 := by decide

/-- Missione 05 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0944 : concorda 25944271 25944271 := by decide

/-- Missione 05 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0945 : concorda (-221005) (-221005) := by decide

/-- Missione 05 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0946 : concorda 4381229 4381229 := by decide

/-- Missione 06 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0947 : concorda 28736455 28736455 := by decide

/-- Missione 06 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0948 : concorda 25946605 25946605 := by decide

/-- Missione 06 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0949 : concorda (-1879382) (-1879382) := by decide

/-- Missione 06 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0950 : concorda 910468 910468 := by decide

/-- Missione 07 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0951 : concorda 2286705 2286705 := by decide

/-- Missione 07 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0952 : concorda 2136704 2136704 := by decide

/-- Missione 07 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0953 : concorda (-1) (-1) := by decide

/-- Missione 07 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0954 : concorda 150000 150000 := by decide

/-- Missione 08 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0955 : concorda 85480770 85480770 := by decide

/-- Missione 08 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0956 : concorda 81407496 81407496 := by decide

/-- Missione 08 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0957 : concorda (-230000) (-230000) := by decide

/-- Missione 08 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0958 : concorda 3843274 3843274 := by decide

/-- Missione 09 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0959 : concorda 585138555 585138555 := by decide

/-- Missione 09 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0960 : concorda 339921944 339921944 := by decide

/-- Missione 09 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0961 : concorda (-115115518) (-115115518) := by decide

/-- Missione 09 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0962 : concorda 130101093 130101093 := by decide

/-- Missione 10 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0963 : concorda 201633193 201633193 := by decide

/-- Missione 10 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0964 : concorda 88324104 88324104 := by decide

/-- Missione 10 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0965 : concorda (-5073065) (-5073065) := by decide

/-- Missione 10 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0966 : concorda 108236024 108236024 := by decide

/-- Missione 11 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0967 : concorda 19088778 19088778 := by decide

/-- Missione 11 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0968 : concorda 2709065 2709065 := by decide

/-- Missione 11 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0969 : concorda (-14933420) (-14933420) := by decide

/-- Missione 11 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0970 : concorda 1446293 1446293 := by decide

/-- Missione 12 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0971 : concorda 532264625 532264625 := by decide

/-- Missione 12 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0972 : concorda 339241035 339241035 := by decide

/-- Missione 12 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0973 : concorda (-49606627) (-49606627) := by decide

/-- Missione 12 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0974 : concorda 143416963 143416963 := by decide

/-- Missione 13 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0975 : concorda 27294919 27294919 := by decide

/-- Missione 13 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0976 : concorda 22770689 22770689 := by decide

/-- Missione 13 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0977 : concorda (-1227886) (-1227886) := by decide

/-- Missione 13 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0978 : concorda 3296344 3296344 := by decide

/-- Missione 14 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0979 : concorda 15126580 15126580 := by decide

/-- Missione 14 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0980 : concorda 3721251 3721251 := by decide

/-- Missione 14 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0981 : concorda (-329726) (-329726) := by decide

/-- Missione 14 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0982 : concorda 11075603 11075603 := by decide

/-- Missione 15 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0983 : concorda 0 0 := by decide

/-- Missione 15 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0984 : concorda 0 0 := by decide

/-- Missione 15 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0985 : concorda 0 0 := by decide

/-- Missione 15 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0986 : concorda 0 0 := by decide

/-- Missione 16 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0987 : concorda 24000 24000 := by decide

/-- Missione 16 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0988 : concorda 12000 12000 := by decide

/-- Missione 16 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0989 : concorda 0 0 := by decide

/-- Missione 16 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0990 : concorda 12000 12000 := by decide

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
theorem r4_q06_q04_1003 : concorda 0 0 := by decide

/-- Missione 20 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1004 : concorda 0 0 := by decide

/-- Missione 20 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1005 : concorda 0 0 := by decide

/-- Missione 20 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1006 : concorda 0 0 := by decide

/-- Missione 50 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1007 : concorda 0 0 := by decide

/-- Missione 50 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1008 : concorda 0 0 := by decide

/-- Missione 50 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1009 : concorda 0 0 := by decide

/-- Missione 50 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1010 : concorda 0 0 := by decide

/-- Missione 60 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1011 : concorda 0 0 := by decide

/-- Missione 60 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1012 : concorda 0 0 := by decide

/-- Missione 60 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1013 : concorda 0 0 := by decide

/-- Missione 60 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1014 : concorda 0 0 := by decide

/-- Missione 99 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_1015 : concorda 163806194 163806194 := by decide

/-- Missione 99 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1016 : concorda 70199982 70199982 := by decide

/-- Missione 99 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1017 : concorda (-10571528) (-10571528) := by decide

/-- Missione 99 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1018 : concorda 83034684 83034684 := by decide

/-- Titolo 1 spese [RS]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1019 : concorda 1772310172 1772310172 := by decide

/-- Titolo 1 spese [X]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1020 : concorda 1028476151 1028476151 := by decide

/-- Titolo 1 spese [R]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1021 : concorda (-211031965) (-211031965) := by decide

/-- Titolo 1 spese [EP]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1022 : concorda 532802056 532802056 := by decide

/-- Titolo 2 spese [RS]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1023 : concorda 166928868 166928868 := by decide

/-- Titolo 2 spese [X]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1024 : concorda 101873319 101873319 := by decide

/-- Titolo 2 spese [R]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1025 : concorda (-34524422) (-34524422) := by decide

/-- Titolo 2 spese [EP]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1026 : concorda 30531127 30531127 := by decide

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
theorem r5_q05_q04_1035 : concorda 0 0 := by decide

/-- Titolo 5 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1036 : concorda 0 0 := by decide

/-- Titolo 5 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1037 : concorda 0 0 := by decide

/-- Titolo 5 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1038 : concorda 0 0 := by decide

/-- Titolo 7 spese [RS]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1039 : concorda 163806194 163806194 := by decide

/-- Titolo 7 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1040 : concorda 70199982 70199982 := by decide

/-- Titolo 7 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1041 : concorda (-10571528) (-10571528) := by decide

/-- Titolo 7 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1042 : concorda 83034684 83034684 := by decide

/-- Q14 riscossioni: totale = residui + competenza -/
theorem r6_cassa_1043 : concorda 7957392416 7957392416 := by decide

/-- Q14 pagamenti: totale = residui + competenza -/
theorem r6_cassa_1044 : concorda 7709570475 7709570475 := by decide

/-- Q14 residui attivi: totale = residui + competenza -/
theorem r6_cassa_1045 : concorda 12077206455 12077206455 := by decide

/-- Q14 residui passivi: totale = residui + competenza -/
theorem r6_cassa_1046 : concorda 1929247047 1929247047 := by decide

/-- Q14 saldo di cassa = fondo iniziale + riscossioni - pagamenti -/
theorem r6_cassa_1047 : Cassa.ok ⟨3329713545, 7957392416, 7709570475, 3577535486⟩ := by decide

/-- Q14 fondo di cassa al 31/12 = saldo - pagamenti per azioni esecutive -/
theorem r6_cassa_1048 : concorda 3577535486 3577535486 := by decide

/-- Q14 risultato (A) = fondo cassa + residui attivi - residui passivi - FPV correnti - FPV capitale -/
theorem r7_risultato_1049 : Risultato.ok ⟨3577535486, 12077206455, 1929247047, 414247947, 537473571, 12773773376⟩ := by decide

/-- Q14 parte accantonata (B) = somma di 3 fondi -/
theorem r8_composizione_1050 : concorda 8645042855 8645042855 := by decide

/-- Q14 parte vincolata (C) = somma di 5 vincoli -/
theorem r8_composizione_1051 : concorda 3226073618 3226073618 := by decide

/-- Q14 parte disponibile E = A - B - C - D -/
theorem r8_composizione_1052 : Composizione.ok ⟨12773773376, 8645042855, 3226073618, 669195995, 233460908⟩ := by decide

/-- Riscossioni in c/residui: Q14 = Q03 -/
theorem r9_q14_q03_1053 : concorda 2367647631 2367647631 := by decide

/-- Residui attivi da esercizi precedenti: Q14 = Q03 (EP) -/
theorem r9_q14_q03_1054 : concorda 9182388741 9182388741 := by decide

/-- Pagamenti in c/residui: Q14 = Q05 -/
theorem r9_q14_q05_1055 : concorda 1200549452 1200549452 := by decide

/-- Residui passivi da esercizi precedenti: Q14 = Q05 (EP) -/
theorem r9_q14_q05_1056 : concorda 646367867 646367867 := by decide

/-- Riscossioni totali: Q14 = Q07 incassi dell'esercizio -/
theorem r10_q14_q07_1057 : concorda 7957392416 7957392416 := by decide

/-- Pagamenti totali: Q14 = Q07 pagamenti dell'esercizio -/
theorem r10_q14_q07_1058 : concorda 7709570475 7709570475 := by decide

/-- Saldo di cassa al 31/12: Q14 = Q07 (fondo di cassa, prima delle azioni esecutive) -/
theorem r10_q14_q07_1059 : concorda 3577535486 3577535486 := by decide

/-- Fondo di cassa iniziale: Q14 = Q07 -/
theorem r10_q14_q07_1060 : concorda 3329713545 3329713545 := by decide

/-- Q07 entrate finali (accertamenti) = Titoli 1-5 -/
theorem r11_q07_1061 : concorda 7480869265 7480869265 := by decide

/-- Q07 entrate dell'esercizio (accertamenti) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1062 : concorda 8484562499 8484562499 := by decide

/-- Q07 totale complessivo entrate (accertamenti) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1063 : concorda 9993362776 9993362776 := by decide

/-- Q07 totale a pareggio entrate (accertamenti) = complessivo + disavanzo -/
theorem r11_q07_1064 : concorda 9993362776 9993362776 := by decide

/-- Q07 entrate finali (incassi) = Titoli 1-5 -/
theorem r11_q07_1065 : concorda 6413739774 6413739774 := by decide

/-- Q07 entrate dell'esercizio (incassi) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1066 : concorda 7957392416 7957392416 := by decide

/-- Q07 totale complessivo entrate (incassi) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1067 : concorda 11287105961 11287105961 := by decide

/-- Q07 totale a pareggio entrate (incassi) = complessivo + disavanzo -/
theorem r11_q07_1068 : concorda 11287105961 11287105961 := by decide

/-- Q07 spese finali (impegni) = Titoli 1-3 + FPV -/
theorem r11_q07_1069 : concorda 7566755289 7566755289 := by decide

/-- Q07 spese dell'esercizio (impegni) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1070 : concorda 8743621721 8743621721 := by decide

/-- Q07 totale complessivo spese (impegni) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1071 : concorda 8743621721 8743621721 := by decide

/-- Q07 totale a pareggio spese (impegni) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1072 : concorda 9993362776 9993362776 := by decide

/-- Q07 spese finali (pagamenti) = Titoli 1-3 + FPV -/
theorem r11_q07_1073 : concorda 6678685230 6678685230 := by decide

/-- Q07 spese dell'esercizio (pagamenti) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1074 : concorda 7709570475 7709570475 := by decide

/-- Q07 totale complessivo spese (pagamenti) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1075 : concorda 7709570475 7709570475 := by decide

/-- Q07 totale a pareggio spese (pagamenti) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1076 : concorda 11287105961 11287105961 := by decide

/-- Q07 pareggio: totale entrate = totale spese (competenza) -/
theorem r11_q07_1077 : concorda 9993362776 9993362776 := by decide

/-- Q07 pareggio: totale incassi = totale pagamenti (cassa) -/
theorem r11_q07_1078 : concorda 11287105961 11287105961 := by decide

/-- Q08 G = A - AA + B + C - D - DD - E - F -/
theorem r12_equilibri_1079 : concorda 789516768 789516768 := by decide

/-- Q08 O = G + H + I - L + M -/
theorem r12_equilibri_1080 : concorda 1221252980 1221252980 := by decide

/-- Q08 Z = P + Q + R - C - I - S1 - S2 - T + L - M - U - UU - V + E -/
theorem r12_equilibri_1081 : concorda 28488075 28488075 := by decide

/-- Q08 W = O + Z + S1 + S2 + T - X1 - X2 - Y -/
theorem r12_equilibri_1082 : concorda 1249741055 1249741055 := by decide

/-- Q08 equilibrio di parte corrente O >= 0 (art. 162 TUEL) -/
theorem r12_equilibri_1083 : almeno 1221252980 0 := by decide

/-- Q08 equilibrio finale W >= 0 -/
theorem r12_equilibri_1084 : almeno 1249741055 0 := by decide

/-- Riconciliazione (informativa): Q08 W = Q07 avanzo di competenza -/
theorem i12_q07_q08_1085 : concorda 1249741055 1249741055 := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1086 : RigaFCDE.totaleOk (⟨664701046, 4671798442, 5336499488, 4401709258, 4421087431⟩ : RigaFCDE) := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1087 : RigaFCDE.minimoRispettato (⟨664701046, 4671798442, 5336499488, 4401709258, 4421087431⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1088 : RigaFCDE.totaleOk (⟨733766091, 4671798442, 5405564533, 4401709258, 4421087431⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1089 : RigaFCDE.minimoRispettato (⟨733766091, 4671798442, 5405564533, 4401709258, 4421087431⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1090 : RigaFCDE.totaleOk (⟨696631195, 2126741414, 2823372609, 1807598086, 1950935297⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1091 : RigaFCDE.minimoRispettato (⟨696631195, 2126741414, 2823372609, 1807598086, 1950935297⟩ : RigaFCDE) := by decide

/-- Q18 r22 Interessi attivi: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1092 : RigaFCDE.totaleOk (⟨508742, 124846234, 125354976, 109473405, 125314282⟩ : RigaFCDE) := by decide

/-- Q18 r22 Interessi attivi: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1093 : RigaFCDE.minimoRispettato (⟨508742, 124846234, 125354976, 109473405, 125314282⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1094 : RigaFCDE.totaleOk (⟨34682604, 59756010, 94438614, 33384489, 51857301⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1095 : RigaFCDE.minimoRispettato (⟨34682604, 59756010, 94438614, 33384489, 51857301⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1096 : RigaFCDE.totaleOk (⟨1001383806, 3788504358, 4789888164, 3634699947, 3866540404⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1097 : RigaFCDE.minimoRispettato (⟨1001383806, 3788504358, 4789888164, 3634699947, 3866540404⟩ : RigaFCDE) := by decide

/-- Q18 r37 Altre entrate in conto capitale: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1098 : RigaFCDE.totaleOk (⟨27172880, 81663992, 108836872, 35654624, 67116720⟩ : RigaFCDE) := by decide

/-- Q18 r37 Altre entrate in conto capitale: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1099 : RigaFCDE.minimoRispettato (⟨27172880, 81663992, 108836872, 35654624, 67116720⟩ : RigaFCDE) := by decide

/-- Q18 r38 TOTALE TITOLO 4: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1100 : RigaFCDE.totaleOk (⟨147861768, 223006098, 370867866, 35654624, 67116720⟩ : RigaFCDE) := by decide

/-- Q18 r38 TOTALE TITOLO 4: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1101 : RigaFCDE.minimoRispettato (⟨147861768, 223006098, 370867866, 35654624, 67116720⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1102 : RigaFCDE.totaleOk (⟨2800003050, 9105778365, 11905781415, 8072063829, 8354744555⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1103 : RigaFCDE.minimoRispettato (⟨2800003050, 9105778365, 11905781415, 8072063829, 8354744555⟩ : RigaFCDE) := by decide

/-- Q18 r47 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' IN C/CAPITALE: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1104 : RigaFCDE.totaleOk (⟨147861768, 223006098, 370867866, 35654624, 67116720⟩ : RigaFCDE) := by decide

/-- Q18 r47 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' IN C/CAPITALE: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1105 : RigaFCDE.minimoRispettato (⟨147861768, 223006098, 370867866, 35654624, 67116720⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1106 : RigaFCDE.totaleOk (⟨2652141282, 8882772267, 11534913549, 8036409205, 8287627835⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1107 : RigaFCDE.minimoRispettato (⟨2652141282, 8882772267, 11534913549, 8036409205, 8287627835⟩ : RigaFCDE) := by decide

/-- FCDE: Q18 totale generale (e) = Q14 parte accantonata FCDE -/
theorem r13_fcde_1108 : concorda 8354744555 8354744555 := by decide

/-- Q18 'di cui FCDE in c/capitale': residui (c) = totale Titolo 4 (entrate in c/capitale) -/
theorem r13_fcde_dicui_1109 : concorda 370867866 370867866 := by decide

/-- Q18 'di cui FCDE di parte corrente': residui (c) = totale generale - Titolo 4 -/
theorem r13_fcde_dicui_1110 : concorda 11534913549 11534913549 := by decide

end Trapani2016
end BilanciComuni
