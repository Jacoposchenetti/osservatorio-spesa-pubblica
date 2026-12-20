import BilanciComuni.Regole

/-! Controlli sul rendiconto 2018 del comune Brindisi (codice ente 4160160010).
File generato da scripts/gen_lean.py: non modificare a mano. -/

namespace BilanciComuni
namespace Brindisi2018

/-- Q02 r9 Imposte tasse e proventi assimilati: EP = RS - RR + R -/
theorem r1_residui_0000 : RigaResidui.coerente ⟨5560480562, 1240698261, 65043218, 4384825519⟩ := by decide

/-- Q02 r10 Compartecipazioni di tributi: EP = RS - RR + R -/
theorem r1_residui_0001 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r11 Fondi perequativi da Amministrazioni Centrali: EP = RS - RR + R -/
theorem r1_residui_0002 : RigaResidui.coerente ⟨62786561, 62786561, 0, 0⟩ := by decide

/-- Q02 r12 Fondi perequativi dalla Regione o Provincia autonoma: EP = RS - RR + R -/
theorem r1_residui_0003 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r13 Totale TITOLO 1: EP = RS - RR + R -/
theorem r1_residui_0004 : RigaResidui.coerente ⟨5623267123, 1303484822, 65043218, 4384825519⟩ := by decide

/-- Q02 r15 Trasferimenti correnti da Amministrazioni pubbliche: EP = RS - RR + R -/
theorem r1_residui_0005 : RigaResidui.coerente ⟨1405341549, 214947258, (-277667674), 912726617⟩ := by decide

/-- Q02 r16 Trasferimenti correnti da Famiglie: EP = RS - RR + R -/
theorem r1_residui_0006 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r17 Trasferimenti correnti da Imprese: EP = RS - RR + R -/
theorem r1_residui_0007 : RigaResidui.coerente ⟨45117093, 45117093, 0, 0⟩ := by decide

/-- Q02 r18 Trasferimenti correnti da Istituzioni Sociali Private: EP = RS - RR + R -/
theorem r1_residui_0008 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r19 Trasferimenti correnti dall'Unione Europea e dal Resto del Mondo: EP = RS - RR + R -/
theorem r1_residui_0009 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r20 Totale TITOLO 2: EP = RS - RR + R -/
theorem r1_residui_0010 : RigaResidui.coerente ⟨1450458642, 260064351, (-277667674), 912726617⟩ := by decide

/-- Q02 r22 Vendita di beni e servizi e proventi derivanti dalla gestione dei beni: EP = RS - RR + R -/
theorem r1_residui_0011 : RigaResidui.coerente ⟨1252237029, 160491123, (-17611105), 1074134801⟩ := by decide

/-- Q02 r23 Proventi derivanti dall'attività di controllo e repressione delle irre: EP = RS - RR + R -/
theorem r1_residui_0012 : RigaResidui.coerente ⟨236765747, 10601680, (-500000), 225664067⟩ := by decide

/-- Q02 r24 Interessi attivi: EP = RS - RR + R -/
theorem r1_residui_0013 : RigaResidui.coerente ⟨208043, 109188, 0, 98855⟩ := by decide

/-- Q02 r25 Altre entrate da redditi da capitale: EP = RS - RR + R -/
theorem r1_residui_0014 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r26 Rimborsi e altre entrate correnti: EP = RS - RR + R -/
theorem r1_residui_0015 : RigaResidui.coerente ⟨1661547970, 317827612, (-13957625), 1329762733⟩ := by decide

/-- Q02 r27 Totale TITOLO 3: EP = RS - RR + R -/
theorem r1_residui_0016 : RigaResidui.coerente ⟨3150758789, 489029603, (-32068730), 2629660456⟩ := by decide

/-- Q02 r29 Tributi in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0017 : RigaResidui.coerente ⟨1125752, 988678, 0, 137074⟩ := by decide

/-- Q02 r30 Contributi agli investimenti: EP = RS - RR + R -/
theorem r1_residui_0018 : RigaResidui.coerente ⟨1812979034, 524987454, (-251510983), 1036480597⟩ := by decide

/-- Q02 r31 Altri trasferimenti in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0019 : RigaResidui.coerente ⟨46491507, 32464971, 0, 14026536⟩ := by decide

/-- Q02 r32 Entrate da alienazione di beni materiali e immateriali: EP = RS - RR + R -/
theorem r1_residui_0020 : RigaResidui.coerente ⟨25036121, 2525800, 0, 22510321⟩ := by decide

/-- Q02 r33 Altre entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0021 : RigaResidui.coerente ⟨168847945, 114038036, 409275, 55219184⟩ := by decide

/-- Q02 r34 Totale TITOLO 4: EP = RS - RR + R -/
theorem r1_residui_0022 : RigaResidui.coerente ⟨2054480359, 675004939, (-251101708), 1128373712⟩ := by decide

/-- Q02 r36 Alienazione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0023 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r37 Riscossione di crediti di breve termine: EP = RS - RR + R -/
theorem r1_residui_0024 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r38 Riscossione di crediti di medio e lungo termine: EP = RS - RR + R -/
theorem r1_residui_0025 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r39 Altre entrate per riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0026 : RigaResidui.coerente ⟨1484120182, 210177226, 0, 1273942956⟩ := by decide

/-- Q02 r40 Totale TITOLO 5: EP = RS - RR + R -/
theorem r1_residui_0027 : RigaResidui.coerente ⟨1484120182, 210177226, 0, 1273942956⟩ := by decide

/-- Q02 r42 Emissione di titoli obbligazionari: EP = RS - RR + R -/
theorem r1_residui_0028 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r43 Accensione Prestiti a breve termine: EP = RS - RR + R -/
theorem r1_residui_0029 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r44 Accensione Mutui e altri finanziamenti a medio lungo termine: EP = RS - RR + R -/
theorem r1_residui_0030 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r45 Altre forme di indebitamento: EP = RS - RR + R -/
theorem r1_residui_0031 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r46 Totale TITOLO 6: EP = RS - RR + R -/
theorem r1_residui_0032 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r48 Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0033 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r49 Totale TITOLO 7: EP = RS - RR + R -/
theorem r1_residui_0034 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q02 r51 Entrate per partite di giro: EP = RS - RR + R -/
theorem r1_residui_0035 : RigaResidui.coerente ⟨34272102, 2093192, (-22952781), 9226129⟩ := by decide

/-- Q02 r52 Entrate per conto terzi: EP = RS - RR + R -/
theorem r1_residui_0036 : RigaResidui.coerente ⟨149898205, 37780356, (-47500000), 64617849⟩ := by decide

/-- Q02 r53 Totale TITOLO 9: EP = RS - RR + R -/
theorem r1_residui_0037 : RigaResidui.coerente ⟨184170307, 39873548, (-70452781), 73843978⟩ := by decide

/-- Q02 r55 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0038 : RigaResidui.coerente ⟨13947255402, 2977634489, (-566247675), 10403373238⟩ := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0039 : RigaResidui.coerente ⟨13947255402, 2977634489, (-566247675), 10403373238⟩ := by decide

/-- Q03 r9 TITOLO 1 - Entrate correnti di natura tributaria, contributiva e pereq: EP = RS - RR + R -/
theorem r1_residui_0040 : RigaResidui.coerente ⟨5623267123, 1303484822, 65043218, 4384825519⟩ := by decide

/-- Q03 r10 TITOLO 2 - Trasferimenti correnti: EP = RS - RR + R -/
theorem r1_residui_0041 : RigaResidui.coerente ⟨1450458642, 260064351, (-277667674), 912726617⟩ := by decide

/-- Q03 r11 TITOLO 3 - Entrate extratributarie: EP = RS - RR + R -/
theorem r1_residui_0042 : RigaResidui.coerente ⟨3150758789, 489029603, (-32068730), 2629660456⟩ := by decide

/-- Q03 r12 TITOLO 4 - Entrate in conto capitale: EP = RS - RR + R -/
theorem r1_residui_0043 : RigaResidui.coerente ⟨2054480359, 675004939, (-251101708), 1128373712⟩ := by decide

/-- Q03 r13 TITOLO 5 - Entrate da riduzione di attività finanziarie: EP = RS - RR + R -/
theorem r1_residui_0044 : RigaResidui.coerente ⟨1484120182, 210177226, 0, 1273942956⟩ := by decide

/-- Q03 r14 TITOLO 6 - Accensione prestiti: EP = RS - RR + R -/
theorem r1_residui_0045 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r15 TITOLO 7 - Anticipazioni da istituto tesoriere/cassiere: EP = RS - RR + R -/
theorem r1_residui_0046 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q03 r16 TITOLO 9 - Entrate per conto terzi e partite di giro: EP = RS - RR + R -/
theorem r1_residui_0047 : RigaResidui.coerente ⟨184170307, 39873548, (-70452781), 73843978⟩ := by decide

/-- Q03 r17 TOTALE TITOLI: EP = RS - RR + R -/
theorem r1_residui_0048 : RigaResidui.coerente ⟨13947255402, 2977634489, (-566247675), 10403373238⟩ := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE: EP = RS - RR + R -/
theorem r1_residui_0049 : RigaResidui.coerente ⟨13947255402, 2977634489, (-566247675), 10403373238⟩ := by decide

/-- Q04 r8 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0050 : RigaResidui.coerente ⟨154508466, 47945545, (-84241034), 22321887⟩ := by decide

/-- Q04 r9 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0051 : RigaResidui.coerente ⟨18373620, 4087934, (-14285683), 3⟩ := by decide

/-- Q04 r10 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0052 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r11 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0053 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r12 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0054 : RigaResidui.coerente ⟨172882086, 52033479, (-98526717), 22321890⟩ := by decide

/-- Q04 r14 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0055 : RigaResidui.coerente ⟨200004537, 123775641, (-39710732), 36518164⟩ := by decide

/-- Q04 r15 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0056 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r16 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0057 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r17 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0058 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r18 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0059 : RigaResidui.coerente ⟨200004537, 123775641, (-39710732), 36518164⟩ := by decide

/-- Q04 r20 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0060 : RigaResidui.coerente ⟨52777790, 41429382, (-5780148), 5568260⟩ := by decide

/-- Q04 r21 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0061 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r22 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0062 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r23 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0063 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r24 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0064 : RigaResidui.coerente ⟨52777790, 41429382, (-5780148), 5568260⟩ := by decide

/-- Q04 r26 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0065 : RigaResidui.coerente ⟨125921626, 123348676, (-2004996), 567954⟩ := by decide

/-- Q04 r27 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0066 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r28 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0067 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r29 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0068 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r30 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0069 : RigaResidui.coerente ⟨125921626, 123348676, (-2004996), 567954⟩ := by decide

/-- Q04 r32 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0070 : RigaResidui.coerente ⟨62754732, 20463437, (-588675), 41702620⟩ := by decide

/-- Q04 r33 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0071 : RigaResidui.coerente ⟨51380780, 43190571, 0, 8190209⟩ := by decide

/-- Q04 r34 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0072 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r35 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0073 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r36 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0074 : RigaResidui.coerente ⟨114135512, 63654008, (-588675), 49892829⟩ := by decide

/-- Q04 r38 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0075 : RigaResidui.coerente ⟨72016868, 24417944, (-27351955), 20246969⟩ := by decide

/-- Q04 r39 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0076 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r40 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0077 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r41 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0078 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r42 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0079 : RigaResidui.coerente ⟨72016868, 24417944, (-27351955), 20246969⟩ := by decide

/-- Q04 r44 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0080 : RigaResidui.coerente ⟨17060513, 9715650, (-5152848), 2192015⟩ := by decide

/-- Q04 r45 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0081 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r46 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0082 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r47 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0083 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r48 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0084 : RigaResidui.coerente ⟨17060513, 9715650, (-5152848), 2192015⟩ := by decide

/-- Q04 r50 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0085 : RigaResidui.coerente ⟨16461282, 13895732, (-2423050), 142500⟩ := by decide

/-- Q04 r51 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0086 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r52 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0087 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r53 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0088 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r54 Totale Programma 08: EP = RS - PR + R -/
theorem r1_residui_0089 : RigaResidui.coerente ⟨16461282, 13895732, (-2423050), 142500⟩ := by decide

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
theorem r1_residui_0095 : RigaResidui.coerente ⟨9658830, 2871253, (-3510785), 3276792⟩ := by decide

/-- Q04 r63 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0096 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r64 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0097 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r65 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0098 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r66 Totale Programma 10: EP = RS - PR + R -/
theorem r1_residui_0099 : RigaResidui.coerente ⟨9658830, 2871253, (-3510785), 3276792⟩ := by decide

/-- Q04 r68 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0100 : RigaResidui.coerente ⟨32183353, 22858707, (-1461666), 7862980⟩ := by decide

/-- Q04 r69 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0101 : RigaResidui.coerente ⟨619651, 0, 0, 619651⟩ := by decide

/-- Q04 r70 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0102 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r71 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0103 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r72 Totale Programma 11: EP = RS - PR + R -/
theorem r1_residui_0104 : RigaResidui.coerente ⟨32803004, 22858707, (-1461666), 8482631⟩ := by decide

/-- Q04 r74 TOTALE MISSIONE 01: EP = RS - PR + R -/
theorem r1_residui_0105 : RigaResidui.coerente ⟨813722048, 478000472, (-186511572), 149210004⟩ := by decide

/-- Q04 r78 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0106 : RigaResidui.coerente ⟨66423628, 5028410, (-15451812), 45943406⟩ := by decide

/-- Q04 r79 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0107 : RigaResidui.coerente ⟨1861367, 1267220, (-1), 594146⟩ := by decide

/-- Q04 r80 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0108 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r81 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0109 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r82 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0110 : RigaResidui.coerente ⟨68284995, 6295630, (-15451813), 46537552⟩ := by decide

/-- Q04 r84 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0111 : RigaResidui.coerente ⟨2000000, 2000000, 0, 0⟩ := by decide

/-- Q04 r85 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0112 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r86 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0113 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r87 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0114 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r88 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0115 : RigaResidui.coerente ⟨2000000, 2000000, 0, 0⟩ := by decide

/-- Q04 r90 TOTALE MISSIONE 02: EP = RS - PR + R -/
theorem r1_residui_0116 : RigaResidui.coerente ⟨70284995, 8295630, (-15451813), 46537552⟩ := by decide

/-- Q04 r94 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0117 : RigaResidui.coerente ⟨69503439, 49403592, (-15051273), 5048574⟩ := by decide

/-- Q04 r95 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0118 : RigaResidui.coerente ⟨6860602, 6153438, 0, 707164⟩ := by decide

/-- Q04 r96 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0119 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r97 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0120 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r98 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0121 : RigaResidui.coerente ⟨76364041, 55557030, (-15051273), 5755738⟩ := by decide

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
theorem r1_residui_0127 : RigaResidui.coerente ⟨76364041, 55557030, (-15051273), 5755738⟩ := by decide

/-- Q04 r110 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0128 : RigaResidui.coerente ⟨25306473, 18801742, (-5036660), 1468071⟩ := by decide

/-- Q04 r111 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0129 : RigaResidui.coerente ⟨3000, 3000, 0, 0⟩ := by decide

/-- Q04 r112 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0130 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r113 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0131 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r114 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0132 : RigaResidui.coerente ⟨25309473, 18804742, (-5036660), 1468071⟩ := by decide

/-- Q04 r116 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0133 : RigaResidui.coerente ⟨58173841, 47846845, (-30553), 10296443⟩ := by decide

/-- Q04 r117 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0134 : RigaResidui.coerente ⟨14773110, 7587480, 0, 7185630⟩ := by decide

/-- Q04 r118 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0135 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r119 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0136 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r120 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0137 : RigaResidui.coerente ⟨72946951, 55434325, (-30553), 17482073⟩ := by decide

/-- Q04 r122 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0138 : RigaResidui.coerente ⟨333160111, 110370766, (-91089345), 131700000⟩ := by decide

/-- Q04 r123 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0139 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r124 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0140 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r125 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0141 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r126 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0142 : RigaResidui.coerente ⟨333160111, 110370766, (-91089345), 131700000⟩ := by decide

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
theorem r1_residui_0148 : RigaResidui.coerente ⟨209814557, 165644437, (-23386662), 20783458⟩ := by decide

/-- Q04 r135 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0149 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r136 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0150 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r137 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0151 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r138 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0152 : RigaResidui.coerente ⟨209814557, 165644437, (-23386662), 20783458⟩ := by decide

/-- Q04 r140 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0153 : RigaResidui.coerente ⟨35709995, 23619542, (-10048336), 2042117⟩ := by decide

/-- Q04 r141 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0154 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r142 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0155 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r143 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0156 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r144 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0157 : RigaResidui.coerente ⟨35709995, 23619542, (-10048336), 2042117⟩ := by decide

/-- Q04 r146 TOTALE MISSIONE 04: EP = RS - PR + R -/
theorem r1_residui_0158 : RigaResidui.coerente ⟨676941087, 373873812, (-129591556), 173475719⟩ := by decide

/-- Q04 r150 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0159 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r151 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0160 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r152 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0161 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r153 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0162 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r154 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0163 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r156 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0164 : RigaResidui.coerente ⟨52418183, 22091432, (-15375221), 14951530⟩ := by decide

/-- Q04 r157 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0165 : RigaResidui.coerente ⟨12761692, 1905489, 0, 10856203⟩ := by decide

/-- Q04 r158 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0166 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r159 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0167 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r160 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0168 : RigaResidui.coerente ⟨65179875, 23996921, (-15375221), 25807733⟩ := by decide

/-- Q04 r162 TOTALE MISSIONE 05: EP = RS - PR + R -/
theorem r1_residui_0169 : RigaResidui.coerente ⟨65179875, 23996921, (-15375221), 25807733⟩ := by decide

/-- Q04 r166 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0170 : RigaResidui.coerente ⟨78986597, 71321101, (-361299), 7304197⟩ := by decide

/-- Q04 r167 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0171 : RigaResidui.coerente ⟨8120295, 5465062, 0, 2655233⟩ := by decide

/-- Q04 r168 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0172 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r169 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0173 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r170 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0174 : RigaResidui.coerente ⟨87106892, 76786163, (-361299), 9959430⟩ := by decide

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
theorem r1_residui_0180 : RigaResidui.coerente ⟨87106892, 76786163, (-361299), 9959430⟩ := by decide

/-- Q04 r182 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0181 : RigaResidui.coerente ⟨8557436, 1079571, (-2886665), 4591200⟩ := by decide

/-- Q04 r183 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0182 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r184 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0183 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r185 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0184 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r186 Totale programma 01: EP = RS - PR + R -/
theorem r1_residui_0185 : RigaResidui.coerente ⟨8557436, 1079571, (-2886665), 4591200⟩ := by decide

/-- Q04 r188 TOTALE MISSIONE 07: EP = RS - PR + R -/
theorem r1_residui_0186 : RigaResidui.coerente ⟨8557436, 1079571, (-2886665), 4591200⟩ := by decide

/-- Q04 r192 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0187 : RigaResidui.coerente ⟨52983654, 19315353, (-31489521), 2178780⟩ := by decide

/-- Q04 r193 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0188 : RigaResidui.coerente ⟨35865035, 15557533, 0, 20307502⟩ := by decide

/-- Q04 r194 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0189 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r195 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0190 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r196 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0191 : RigaResidui.coerente ⟨88848689, 34872886, (-31489521), 22486282⟩ := by decide

/-- Q04 r198 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0192 : RigaResidui.coerente ⟨12173314, 3094465, 0, 9078849⟩ := by decide

/-- Q04 r199 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0193 : RigaResidui.coerente ⟨8712764, 0, 0, 8712764⟩ := by decide

/-- Q04 r200 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0194 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r201 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0195 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r202 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0196 : RigaResidui.coerente ⟨20886078, 3094465, 0, 17791613⟩ := by decide

/-- Q04 r204 TOTALE MISSIONE 08: EP = RS - PR + R -/
theorem r1_residui_0197 : RigaResidui.coerente ⟨109734767, 37967351, (-31489521), 40277895⟩ := by decide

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
theorem r1_residui_0203 : RigaResidui.coerente ⟨118336554, 74171178, (-26066038), 18099338⟩ := by decide

/-- Q04 r215 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0204 : RigaResidui.coerente ⟨105904400, 46124342, (-28560790), 31219268⟩ := by decide

/-- Q04 r216 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0205 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r217 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0206 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r218 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0207 : RigaResidui.coerente ⟨224240954, 120295520, (-54626828), 49318606⟩ := by decide

/-- Q04 r220 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0208 : RigaResidui.coerente ⟨947390269, 607282246, (-43240352), 296867671⟩ := by decide

/-- Q04 r221 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0209 : RigaResidui.coerente ⟨101160723, 83388186, (-10984532), 6788005⟩ := by decide

/-- Q04 r222 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0210 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r223 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0211 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r224 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0212 : RigaResidui.coerente ⟨1048550992, 690670432, (-54224884), 303655676⟩ := by decide

/-- Q04 r226 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0213 : RigaResidui.coerente ⟨8278029, 8230413, (-42616), 5000⟩ := by decide

/-- Q04 r227 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0214 : RigaResidui.coerente ⟨19471059, 8180061, (-3062632), 8228366⟩ := by decide

/-- Q04 r228 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0215 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r229 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0216 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r230 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0217 : RigaResidui.coerente ⟨27749088, 16410474, (-3105248), 8233366⟩ := by decide

/-- Q04 r232 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0218 : RigaResidui.coerente ⟨21909231, 1165000, (-11234471), 9509760⟩ := by decide

/-- Q04 r233 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0219 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r234 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0220 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r235 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0221 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r236 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0222 : RigaResidui.coerente ⟨21909231, 1165000, (-11234471), 9509760⟩ := by decide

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
theorem r1_residui_0238 : RigaResidui.coerente ⟨1322450265, 828541426, (-123191431), 370717408⟩ := by decide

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
theorem r1_residui_0244 : RigaResidui.coerente ⟨288403767, 268960066, (-5641663), 13802038⟩ := by decide

/-- Q04 r267 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0245 : RigaResidui.coerente ⟨71742749, 34725039, 0, 37017710⟩ := by decide

/-- Q04 r268 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0246 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r269 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0247 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r270 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0248 : RigaResidui.coerente ⟨360146516, 303685105, (-5641663), 50819748⟩ := by decide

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
theorem r1_residui_0259 : RigaResidui.coerente ⟨106081255, 88482132, (-371942), 17227181⟩ := by decide

/-- Q04 r285 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0260 : RigaResidui.coerente ⟨1209669513, 117097202, (-267843612), 824728699⟩ := by decide

/-- Q04 r286 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0261 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r287 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0262 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r288 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0263 : RigaResidui.coerente ⟨1315750768, 205579334, (-268215554), 841955880⟩ := by decide

/-- Q04 r290 TOTALE MISSIONE 10: EP = RS - PR + R -/
theorem r1_residui_0264 : RigaResidui.coerente ⟨1675897284, 509264439, (-273857217), 892775628⟩ := by decide

/-- Q04 r294 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0265 : RigaResidui.coerente ⟨7861847, 6305817, (-1106030), 450000⟩ := by decide

/-- Q04 r295 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0266 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r296 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0267 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r297 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0268 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r298 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0269 : RigaResidui.coerente ⟨7861847, 6305817, (-1106030), 450000⟩ := by decide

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
theorem r1_residui_0275 : RigaResidui.coerente ⟨7861847, 6305817, (-1106030), 450000⟩ := by decide

/-- Q04 r310 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0276 : RigaResidui.coerente ⟨333416295, 284760877, (-43574940), 5080478⟩ := by decide

/-- Q04 r311 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0277 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r312 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0278 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r313 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0279 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r314 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0280 : RigaResidui.coerente ⟨333416295, 284760877, (-43574940), 5080478⟩ := by decide

/-- Q04 r316 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0281 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r317 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0282 : RigaResidui.coerente ⟨4716258, 0, 0, 4716258⟩ := by decide

/-- Q04 r318 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0283 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r319 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0284 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r320 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0285 : RigaResidui.coerente ⟨4716258, 0, 0, 4716258⟩ := by decide

/-- Q04 r322 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0286 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r323 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0287 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r324 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0288 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r325 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0289 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r326 Totale Programma 03: EP = RS - PR + R -/
theorem r1_residui_0290 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r328 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0291 : RigaResidui.coerente ⟨8000000, 1333520, 0, 6666480⟩ := by decide

/-- Q04 r329 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0292 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r330 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0293 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r331 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0294 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r332 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0295 : RigaResidui.coerente ⟨8000000, 1333520, 0, 6666480⟩ := by decide

/-- Q04 r334 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0296 : RigaResidui.coerente ⟨745322727, 259051868, (-350983118), 135287741⟩ := by decide

/-- Q04 r335 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0297 : RigaResidui.coerente ⟨623569, 0, 0, 623569⟩ := by decide

/-- Q04 r336 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0298 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r337 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0299 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r338 Totale Programma 05: EP = RS - PR + R -/
theorem r1_residui_0300 : RigaResidui.coerente ⟨745946296, 259051868, (-350983118), 135911310⟩ := by decide

/-- Q04 r340 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0301 : RigaResidui.coerente ⟨107013665, 49144083, 0, 57869582⟩ := by decide

/-- Q04 r341 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0302 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r342 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0303 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r343 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0304 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r344 Totale Programma 06: EP = RS - PR + R -/
theorem r1_residui_0305 : RigaResidui.coerente ⟨107013665, 49144083, 0, 57869582⟩ := by decide

/-- Q04 r346 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0306 : RigaResidui.coerente ⟨6400000, 0, (-6400000), 0⟩ := by decide

/-- Q04 r347 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0307 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r348 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0308 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r349 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0309 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r350 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0310 : RigaResidui.coerente ⟨6400000, 0, (-6400000), 0⟩ := by decide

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
theorem r1_residui_0316 : RigaResidui.coerente ⟨41358576, 11597043, (-340062), 29421471⟩ := by decide

/-- Q04 r359 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0317 : RigaResidui.coerente ⟨21406385, 39000, (-6452584), 14914801⟩ := by decide

/-- Q04 r360 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0318 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r361 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0319 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r362 Totale Programma 09: EP = RS - PR + R -/
theorem r1_residui_0320 : RigaResidui.coerente ⟨62764961, 11636043, (-6792646), 44336272⟩ := by decide

/-- Q04 r364 TOTALE MISSIONE 12: EP = RS - PR + R -/
theorem r1_residui_0321 : RigaResidui.coerente ⟨1268257475, 605926391, (-407750704), 254580380⟩ := by decide

/-- Q04 r368 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0322 : RigaResidui.coerente ⟨23958587, 8822242, (-7173720), 7962625⟩ := by decide

/-- Q04 r369 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0323 : RigaResidui.coerente ⟨454904, 454904, 0, 0⟩ := by decide

/-- Q04 r370 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0324 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r371 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0325 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r372 Totale Programma 07: EP = RS - PR + R -/
theorem r1_residui_0326 : RigaResidui.coerente ⟨24413491, 9277146, (-7173720), 7962625⟩ := by decide

/-- Q04 r374 TOTALE MISSIONE 13: EP = RS - PR + R -/
theorem r1_residui_0327 : RigaResidui.coerente ⟨24413491, 9277146, (-7173720), 7962625⟩ := by decide

/-- Q04 r378 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0328 : RigaResidui.coerente ⟨31152551, 12957785, (-15387383), 2807383⟩ := by decide

/-- Q04 r379 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0329 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r380 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0330 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r381 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0331 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r382 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0332 : RigaResidui.coerente ⟨31152551, 12957785, (-15387383), 2807383⟩ := by decide

/-- Q04 r384 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0333 : RigaResidui.coerente ⟨12737171, 11081306, (-354495), 1301370⟩ := by decide

/-- Q04 r385 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0334 : RigaResidui.coerente ⟨1106240, 1106240, 0, 0⟩ := by decide

/-- Q04 r386 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0335 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r387 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0336 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r388 Totale Programma 02: EP = RS - PR + R -/
theorem r1_residui_0337 : RigaResidui.coerente ⟨13843411, 12187546, (-354495), 1301370⟩ := by decide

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
theorem r1_residui_0343 : RigaResidui.coerente ⟨6190670, 3185375, (-579484), 2425811⟩ := by decide

/-- Q04 r397 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0344 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r398 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0345 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r399 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0346 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r400 Totale Programma 04: EP = RS - PR + R -/
theorem r1_residui_0347 : RigaResidui.coerente ⟨6190670, 3185375, (-579484), 2425811⟩ := by decide

/-- Q04 r402 TOTALE MISSIONE 14: EP = RS - PR + R -/
theorem r1_residui_0348 : RigaResidui.coerente ⟨51186632, 28330706, (-16321362), 6534564⟩ := by decide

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
theorem r1_residui_0365 : RigaResidui.coerente ⟨139686, 0, 0, 139686⟩ := by decide

/-- Q04 r429 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0366 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r430 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0367 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r431 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0368 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r432 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0369 : RigaResidui.coerente ⟨139686, 0, 0, 139686⟩ := by decide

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
theorem r1_residui_0375 : RigaResidui.coerente ⟨139686, 0, 0, 139686⟩ := by decide

/-- Q04 r444 Titolo 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0376 : RigaResidui.coerente ⟨43471800, 2358498, (-28184898), 12928404⟩ := by decide

/-- Q04 r445 Titolo 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0377 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r446 Titolo 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0378 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r447 Titolo 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0379 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q04 r448 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0380 : RigaResidui.coerente ⟨43471800, 2358498, (-28184898), 12928404⟩ := by decide

/-- Q04 r450 TOTALE MISSIONE 17: EP = RS - PR + R -/
theorem r1_residui_0381 : RigaResidui.coerente ⟨43471800, 2358498, (-28184898), 12928404⟩ := by decide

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
theorem r1_residui_0414 : RigaResidui.coerente ⟨662785331, 134320177, (-129534959), 398930195⟩ := by decide

/-- Q04 r510 Totale Programma 01: EP = RS - PR + R -/
theorem r1_residui_0415 : RigaResidui.coerente ⟨662785331, 134320177, (-129534959), 398930195⟩ := by decide

/-- Q04 r512 TOTALE MISSIONE 99: EP = RS - PR + R -/
theorem r1_residui_0416 : RigaResidui.coerente ⟨662785331, 134320177, (-129534959), 398930195⟩ := by decide

/-- Q04 r516 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0417 : RigaResidui.coerente ⟨6964354952, 3179881550, (-1383839241), 2400634161⟩ := by decide

/-- Q04 r520 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0418 : RigaResidui.coerente ⟨6964354952, 3179881550, (-1383839241), 2400634161⟩ := by decide

/-- Q05 r7 TITOLO 1 - Spese correnti: EP = RS - PR + R -/
theorem r1_residui_0419 : RigaResidui.coerente ⟨4605981905, 2669228672, (-923114448), 1013638785⟩ := by decide

/-- Q05 r8 TITOLO 2 - Spese in conto capitale: EP = RS - PR + R -/
theorem r1_residui_0420 : RigaResidui.coerente ⟨1695587716, 376332701, (-331189834), 988065181⟩ := by decide

/-- Q05 r9 TITOLO 3 - Spese per incremento di attività finanziarie: EP = RS - PR + R -/
theorem r1_residui_0421 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r10 TITOLO 4 - Rimborso di prestiti: EP = RS - PR + R -/
theorem r1_residui_0422 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r11 TITOLO 5 - Chiusura Anticipazioni ricevute da istituto tesoriere/cassi: EP = RS - PR + R -/
theorem r1_residui_0423 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q05 r12 TITOLO 7 - Uscite per conto terzi e partite di giro: EP = RS - PR + R -/
theorem r1_residui_0424 : RigaResidui.coerente ⟨662785331, 134320177, (-129534959), 398930195⟩ := by decide

/-- Q05 r13 TOTALE TITOLI: EP = RS - PR + R -/
theorem r1_residui_0425 : RigaResidui.coerente ⟨6964354952, 3179881550, (-1383839241), 2400634161⟩ := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0426 : RigaResidui.coerente ⟨6964354952, 3179881550, (-1383839241), 2400634161⟩ := by decide

/-- Q06 r7 MISSIONE 01 - Servizi istituzionali e generali, di gestione: EP = RS - PR + R -/
theorem r1_residui_0427 : RigaResidui.coerente ⟨813722048, 478000472, (-186511572), 149210004⟩ := by decide

/-- Q06 r8 MISSIONE 02 - Giustizia: EP = RS - PR + R -/
theorem r1_residui_0428 : RigaResidui.coerente ⟨70284995, 8295630, (-15451813), 46537552⟩ := by decide

/-- Q06 r9 MISSIONE 03 - Ordine pubblico e sicurezza: EP = RS - PR + R -/
theorem r1_residui_0429 : RigaResidui.coerente ⟨76364041, 55557030, (-15051273), 5755738⟩ := by decide

/-- Q06 r10 MISSIONE 04 - Istruzione e diritto allo studio: EP = RS - PR + R -/
theorem r1_residui_0430 : RigaResidui.coerente ⟨676941087, 373873812, (-129591556), 173475719⟩ := by decide

/-- Q06 r11 MISSIONE 05 - Tutela e valorizzazione dei beni e delle attività cultur: EP = RS - PR + R -/
theorem r1_residui_0431 : RigaResidui.coerente ⟨65179875, 23996921, (-15375221), 25807733⟩ := by decide

/-- Q06 r12 MISSIONE 06 - Politiche giovanili, sport e tempo libero: EP = RS - PR + R -/
theorem r1_residui_0432 : RigaResidui.coerente ⟨87106892, 76786163, (-361299), 9959430⟩ := by decide

/-- Q06 r13 MISSIONE 07 - Turismo: EP = RS - PR + R -/
theorem r1_residui_0433 : RigaResidui.coerente ⟨8557436, 1079571, (-2886665), 4591200⟩ := by decide

/-- Q06 r14 MISSIONE 08 - Assetto del territorio ed edilizia abitativa: EP = RS - PR + R -/
theorem r1_residui_0434 : RigaResidui.coerente ⟨109734767, 37967351, (-31489521), 40277895⟩ := by decide

/-- Q06 r15 MISSIONE 09 - Sviluppo sostenibile e tutela del territorio e dell'ambi: EP = RS - PR + R -/
theorem r1_residui_0435 : RigaResidui.coerente ⟨1322450265, 828541426, (-123191431), 370717408⟩ := by decide

/-- Q06 r16 MISSIONE 10 - Trasporti e diritto alla mobilità: EP = RS - PR + R -/
theorem r1_residui_0436 : RigaResidui.coerente ⟨1675897284, 509264439, (-273857217), 892775628⟩ := by decide

/-- Q06 r17 MISSIONE 11 - Soccorso civile: EP = RS - PR + R -/
theorem r1_residui_0437 : RigaResidui.coerente ⟨7861847, 6305817, (-1106030), 450000⟩ := by decide

/-- Q06 r18 MISSIONE 12 - Diritti sociali, politiche sociali e famiglia: EP = RS - PR + R -/
theorem r1_residui_0438 : RigaResidui.coerente ⟨1268257475, 605926391, (-407750704), 254580380⟩ := by decide

/-- Q06 r19 MISSIONE 13 - Tutela della salute: EP = RS - PR + R -/
theorem r1_residui_0439 : RigaResidui.coerente ⟨24413491, 9277146, (-7173720), 7962625⟩ := by decide

/-- Q06 r20 MISSIONE 14 - Sviluppo economico e competitività: EP = RS - PR + R -/
theorem r1_residui_0440 : RigaResidui.coerente ⟨51186632, 28330706, (-16321362), 6534564⟩ := by decide

/-- Q06 r21 MISSIONE 15 - Politiche per il lavoro e la formazione professionale: EP = RS - PR + R -/
theorem r1_residui_0441 : RigaResidui.coerente ⟨0, 0, 0, 0⟩ := by decide

/-- Q06 r22 MISSIONE 16 - Agricoltura, politiche agroalimentari e pesca: EP = RS - PR + R -/
theorem r1_residui_0442 : RigaResidui.coerente ⟨139686, 0, 0, 139686⟩ := by decide

/-- Q06 r23 MISSIONE 17 - Energia e diversificazione delle fonti energetiche: EP = RS - PR + R -/
theorem r1_residui_0443 : RigaResidui.coerente ⟨43471800, 2358498, (-28184898), 12928404⟩ := by decide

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
theorem r1_residui_0449 : RigaResidui.coerente ⟨662785331, 134320177, (-129534959), 398930195⟩ := by decide

/-- Q06 r30 TOTALE MISSIONI: EP = RS - PR + R -/
theorem r1_residui_0450 : RigaResidui.coerente ⟨6964354952, 3179881550, (-1383839241), 2400634161⟩ := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE: EP = RS - PR + R -/
theorem r1_residui_0451 : RigaResidui.coerente ⟨6964354952, 3179881550, (-1383839241), 2400634161⟩ := by decide

/-- Q02 r13 Totale TITOLO 1 [RS] = somma di 4 righe -/
theorem r2_somme_0452 : sommaOk 5623267123 [5560480562, 0, 62786561, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [X] = somma di 4 righe -/
theorem r2_somme_0453 : sommaOk 1303484822 [1240698261, 0, 62786561, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [R] = somma di 4 righe -/
theorem r2_somme_0454 : sommaOk 65043218 [65043218, 0, 0, 0] := by decide

/-- Q02 r13 Totale TITOLO 1 [EP] = somma di 4 righe -/
theorem r2_somme_0455 : sommaOk 4384825519 [4384825519, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [RS] = somma di 5 righe -/
theorem r2_somme_0456 : sommaOk 1450458642 [1405341549, 0, 45117093, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [X] = somma di 5 righe -/
theorem r2_somme_0457 : sommaOk 260064351 [214947258, 0, 45117093, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [R] = somma di 5 righe -/
theorem r2_somme_0458 : sommaOk (-277667674) [(-277667674), 0, 0, 0, 0] := by decide

/-- Q02 r20 Totale TITOLO 2 [EP] = somma di 5 righe -/
theorem r2_somme_0459 : sommaOk 912726617 [912726617, 0, 0, 0, 0] := by decide

/-- Q02 r27 Totale TITOLO 3 [RS] = somma di 5 righe -/
theorem r2_somme_0460 : sommaOk 3150758789 [1252237029, 236765747, 208043, 0, 1661547970] := by decide

/-- Q02 r27 Totale TITOLO 3 [X] = somma di 5 righe -/
theorem r2_somme_0461 : sommaOk 489029603 [160491123, 10601680, 109188, 0, 317827612] := by decide

/-- Q02 r27 Totale TITOLO 3 [R] = somma di 5 righe -/
theorem r2_somme_0462 : sommaOk (-32068730) [(-17611105), (-500000), 0, 0, (-13957625)] := by decide

/-- Q02 r27 Totale TITOLO 3 [EP] = somma di 5 righe -/
theorem r2_somme_0463 : sommaOk 2629660456 [1074134801, 225664067, 98855, 0, 1329762733] := by decide

/-- Q02 r34 Totale TITOLO 4 [RS] = somma di 5 righe -/
theorem r2_somme_0464 : sommaOk 2054480359 [1125752, 1812979034, 46491507, 25036121, 168847945] := by decide

/-- Q02 r34 Totale TITOLO 4 [X] = somma di 5 righe -/
theorem r2_somme_0465 : sommaOk 675004939 [988678, 524987454, 32464971, 2525800, 114038036] := by decide

/-- Q02 r34 Totale TITOLO 4 [R] = somma di 5 righe -/
theorem r2_somme_0466 : sommaOk (-251101708) [0, (-251510983), 0, 0, 409275] := by decide

/-- Q02 r34 Totale TITOLO 4 [EP] = somma di 5 righe -/
theorem r2_somme_0467 : sommaOk 1128373712 [137074, 1036480597, 14026536, 22510321, 55219184] := by decide

/-- Q02 r40 Totale TITOLO 5 [RS] = somma di 4 righe -/
theorem r2_somme_0468 : sommaOk 1484120182 [0, 0, 0, 1484120182] := by decide

/-- Q02 r40 Totale TITOLO 5 [X] = somma di 4 righe -/
theorem r2_somme_0469 : sommaOk 210177226 [0, 0, 0, 210177226] := by decide

/-- Q02 r40 Totale TITOLO 5 [R] = somma di 4 righe -/
theorem r2_somme_0470 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r40 Totale TITOLO 5 [EP] = somma di 4 righe -/
theorem r2_somme_0471 : sommaOk 1273942956 [0, 0, 0, 1273942956] := by decide

/-- Q02 r46 Totale TITOLO 6 [RS] = somma di 4 righe -/
theorem r2_somme_0472 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q02 r46 Totale TITOLO 6 [X] = somma di 4 righe -/
theorem r2_somme_0473 : sommaOk 0 [0, 0, 0, 0] := by decide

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
theorem r2_somme_0480 : sommaOk 184170307 [34272102, 149898205] := by decide

/-- Q02 r53 Totale TITOLO 9 [X] = somma di 2 righe -/
theorem r2_somme_0481 : sommaOk 39873548 [2093192, 37780356] := by decide

/-- Q02 r53 Totale TITOLO 9 [R] = somma di 2 righe -/
theorem r2_somme_0482 : sommaOk (-70452781) [(-22952781), (-47500000)] := by decide

/-- Q02 r53 Totale TITOLO 9 [EP] = somma di 2 righe -/
theorem r2_somme_0483 : sommaOk 73843978 [9226129, 64617849] := by decide

/-- Q02 r55 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0484 : sommaOk 13947255402 [5623267123, 1450458642, 3150758789, 2054480359, 1484120182, 0, 0, 184170307] := by decide

/-- Q02 r55 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0485 : sommaOk 2977634489 [1303484822, 260064351, 489029603, 675004939, 210177226, 0, 0, 39873548] := by decide

/-- Q02 r55 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0486 : sommaOk (-566247675) [65043218, (-277667674), (-32068730), (-251101708), 0, 0, 0, (-70452781)] := by decide

/-- Q02 r55 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0487 : sommaOk 10403373238 [4384825519, 912726617, 2629660456, 1128373712, 1273942956, 0, 0, 73843978] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0488 : sommaOk 13947255402 [13947255402] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0489 : sommaOk 2977634489 [2977634489] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0490 : sommaOk (-566247675) [(-566247675)] := by decide

/-- Q02 r57 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0491 : sommaOk 10403373238 [10403373238] := by decide

/-- Q03 r17 TOTALE TITOLI [RS] = somma di 8 righe -/
theorem r2_somme_0492 : sommaOk 13947255402 [5623267123, 1450458642, 3150758789, 2054480359, 1484120182, 0, 0, 184170307] := by decide

/-- Q03 r17 TOTALE TITOLI [X] = somma di 8 righe -/
theorem r2_somme_0493 : sommaOk 2977634489 [1303484822, 260064351, 489029603, 675004939, 210177226, 0, 0, 39873548] := by decide

/-- Q03 r17 TOTALE TITOLI [R] = somma di 8 righe -/
theorem r2_somme_0494 : sommaOk (-566247675) [65043218, (-277667674), (-32068730), (-251101708), 0, 0, 0, (-70452781)] := by decide

/-- Q03 r17 TOTALE TITOLI [EP] = somma di 8 righe -/
theorem r2_somme_0495 : sommaOk 10403373238 [4384825519, 912726617, 2629660456, 1128373712, 1273942956, 0, 0, 73843978] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [RS] = somma di 1 righe -/
theorem r2_somme_0496 : sommaOk 13947255402 [13947255402] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [X] = somma di 1 righe -/
theorem r2_somme_0497 : sommaOk 2977634489 [2977634489] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [R] = somma di 1 righe -/
theorem r2_somme_0498 : sommaOk (-566247675) [(-566247675)] := by decide

/-- Q03 r18 TOTALE GENERALE DELLE ENTRATE [EP] = somma di 1 righe -/
theorem r2_somme_0499 : sommaOk 10403373238 [10403373238] := by decide

/-- Q04 r12 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0500 : sommaOk 172882086 [154508466, 18373620, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0501 : sommaOk 52033479 [47945545, 4087934, 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0502 : sommaOk (-98526717) [(-84241034), (-14285683), 0, 0] := by decide

/-- Q04 r12 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0503 : sommaOk 22321890 [22321887, 3, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0504 : sommaOk 200004537 [200004537, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0505 : sommaOk 123775641 [123775641, 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0506 : sommaOk (-39710732) [(-39710732), 0, 0, 0] := by decide

/-- Q04 r18 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0507 : sommaOk 36518164 [36518164, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0508 : sommaOk 52777790 [52777790, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0509 : sommaOk 41429382 [41429382, 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0510 : sommaOk (-5780148) [(-5780148), 0, 0, 0] := by decide

/-- Q04 r24 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0511 : sommaOk 5568260 [5568260, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0512 : sommaOk 125921626 [125921626, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0513 : sommaOk 123348676 [123348676, 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0514 : sommaOk (-2004996) [(-2004996), 0, 0, 0] := by decide

/-- Q04 r30 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0515 : sommaOk 567954 [567954, 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0516 : sommaOk 114135512 [62754732, 51380780, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0517 : sommaOk 63654008 [20463437, 43190571, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0518 : sommaOk (-588675) [(-588675), 0, 0, 0] := by decide

/-- Q04 r36 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0519 : sommaOk 49892829 [41702620, 8190209, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0520 : sommaOk 72016868 [72016868, 0, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0521 : sommaOk 24417944 [24417944, 0, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0522 : sommaOk (-27351955) [(-27351955), 0, 0, 0] := by decide

/-- Q04 r42 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0523 : sommaOk 20246969 [20246969, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0524 : sommaOk 17060513 [17060513, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0525 : sommaOk 9715650 [9715650, 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0526 : sommaOk (-5152848) [(-5152848), 0, 0, 0] := by decide

/-- Q04 r48 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0527 : sommaOk 2192015 [2192015, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [RS] = somma di 4 righe -/
theorem r2_somme_0528 : sommaOk 16461282 [16461282, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [X] = somma di 4 righe -/
theorem r2_somme_0529 : sommaOk 13895732 [13895732, 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [R] = somma di 4 righe -/
theorem r2_somme_0530 : sommaOk (-2423050) [(-2423050), 0, 0, 0] := by decide

/-- Q04 r54 Totale Programma 08 [EP] = somma di 4 righe -/
theorem r2_somme_0531 : sommaOk 142500 [142500, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [RS] = somma di 4 righe -/
theorem r2_somme_0532 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0533 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0534 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r60 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0535 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [RS] = somma di 4 righe -/
theorem r2_somme_0536 : sommaOk 9658830 [9658830, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [X] = somma di 4 righe -/
theorem r2_somme_0537 : sommaOk 2871253 [2871253, 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [R] = somma di 4 righe -/
theorem r2_somme_0538 : sommaOk (-3510785) [(-3510785), 0, 0, 0] := by decide

/-- Q04 r66 Totale Programma 10 [EP] = somma di 4 righe -/
theorem r2_somme_0539 : sommaOk 3276792 [3276792, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [RS] = somma di 4 righe -/
theorem r2_somme_0540 : sommaOk 32803004 [32183353, 619651, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [X] = somma di 4 righe -/
theorem r2_somme_0541 : sommaOk 22858707 [22858707, 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [R] = somma di 4 righe -/
theorem r2_somme_0542 : sommaOk (-1461666) [(-1461666), 0, 0, 0] := by decide

/-- Q04 r72 Totale Programma 11 [EP] = somma di 4 righe -/
theorem r2_somme_0543 : sommaOk 8482631 [7862980, 619651, 0, 0] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [RS] = somma di 11 righe -/
theorem r2_somme_0544 : sommaOk 813722048 [172882086, 200004537, 52777790, 125921626, 114135512, 72016868, 17060513, 16461282, 0, 9658830, 32803004] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [X] = somma di 11 righe -/
theorem r2_somme_0545 : sommaOk 478000472 [52033479, 123775641, 41429382, 123348676, 63654008, 24417944, 9715650, 13895732, 0, 2871253, 22858707] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [R] = somma di 11 righe -/
theorem r2_somme_0546 : sommaOk (-186511572) [(-98526717), (-39710732), (-5780148), (-2004996), (-588675), (-27351955), (-5152848), (-2423050), 0, (-3510785), (-1461666)] := by decide

/-- Q04 r74 TOTALE MISSIONE 01 [EP] = somma di 11 righe -/
theorem r2_somme_0547 : sommaOk 149210004 [22321890, 36518164, 5568260, 567954, 49892829, 20246969, 2192015, 142500, 0, 3276792, 8482631] := by decide

/-- Q04 r82 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0548 : sommaOk 68284995 [66423628, 1861367, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0549 : sommaOk 6295630 [5028410, 1267220, 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0550 : sommaOk (-15451813) [(-15451812), (-1), 0, 0] := by decide

/-- Q04 r82 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0551 : sommaOk 46537552 [45943406, 594146, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0552 : sommaOk 2000000 [2000000, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0553 : sommaOk 2000000 [2000000, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0554 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r88 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0555 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [RS] = somma di 2 righe -/
theorem r2_somme_0556 : sommaOk 70284995 [68284995, 2000000] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [X] = somma di 2 righe -/
theorem r2_somme_0557 : sommaOk 8295630 [6295630, 2000000] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [R] = somma di 2 righe -/
theorem r2_somme_0558 : sommaOk (-15451813) [(-15451813), 0] := by decide

/-- Q04 r90 TOTALE MISSIONE 02 [EP] = somma di 2 righe -/
theorem r2_somme_0559 : sommaOk 46537552 [46537552, 0] := by decide

/-- Q04 r98 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0560 : sommaOk 76364041 [69503439, 6860602, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0561 : sommaOk 55557030 [49403592, 6153438, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0562 : sommaOk (-15051273) [(-15051273), 0, 0, 0] := by decide

/-- Q04 r98 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0563 : sommaOk 5755738 [5048574, 707164, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0564 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0565 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0566 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r104 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0567 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [RS] = somma di 2 righe -/
theorem r2_somme_0568 : sommaOk 76364041 [76364041, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [X] = somma di 2 righe -/
theorem r2_somme_0569 : sommaOk 55557030 [55557030, 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [R] = somma di 2 righe -/
theorem r2_somme_0570 : sommaOk (-15051273) [(-15051273), 0] := by decide

/-- Q04 r106 TOTALE MISSIONE 03 [EP] = somma di 2 righe -/
theorem r2_somme_0571 : sommaOk 5755738 [5755738, 0] := by decide

/-- Q04 r114 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0572 : sommaOk 25309473 [25306473, 3000, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0573 : sommaOk 18804742 [18801742, 3000, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0574 : sommaOk (-5036660) [(-5036660), 0, 0, 0] := by decide

/-- Q04 r114 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0575 : sommaOk 1468071 [1468071, 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0576 : sommaOk 72946951 [58173841, 14773110, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0577 : sommaOk 55434325 [47846845, 7587480, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0578 : sommaOk (-30553) [(-30553), 0, 0, 0] := by decide

/-- Q04 r120 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0579 : sommaOk 17482073 [10296443, 7185630, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0580 : sommaOk 333160111 [333160111, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0581 : sommaOk 110370766 [110370766, 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0582 : sommaOk (-91089345) [(-91089345), 0, 0, 0] := by decide

/-- Q04 r126 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0583 : sommaOk 131700000 [131700000, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0584 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0585 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0586 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r132 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0587 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0588 : sommaOk 209814557 [209814557, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0589 : sommaOk 165644437 [165644437, 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0590 : sommaOk (-23386662) [(-23386662), 0, 0, 0] := by decide

/-- Q04 r138 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0591 : sommaOk 20783458 [20783458, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0592 : sommaOk 35709995 [35709995, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0593 : sommaOk 23619542 [23619542, 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0594 : sommaOk (-10048336) [(-10048336), 0, 0, 0] := by decide

/-- Q04 r144 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0595 : sommaOk 2042117 [2042117, 0, 0, 0] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [RS] = somma di 6 righe -/
theorem r2_somme_0596 : sommaOk 676941087 [25309473, 72946951, 333160111, 0, 209814557, 35709995] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [X] = somma di 6 righe -/
theorem r2_somme_0597 : sommaOk 373873812 [18804742, 55434325, 110370766, 0, 165644437, 23619542] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [R] = somma di 6 righe -/
theorem r2_somme_0598 : sommaOk (-129591556) [(-5036660), (-30553), (-91089345), 0, (-23386662), (-10048336)] := by decide

/-- Q04 r146 TOTALE MISSIONE 04 [EP] = somma di 6 righe -/
theorem r2_somme_0599 : sommaOk 173475719 [1468071, 17482073, 131700000, 0, 20783458, 2042117] := by decide

/-- Q04 r154 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0600 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0601 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0602 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r154 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0603 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0604 : sommaOk 65179875 [52418183, 12761692, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0605 : sommaOk 23996921 [22091432, 1905489, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0606 : sommaOk (-15375221) [(-15375221), 0, 0, 0] := by decide

/-- Q04 r160 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0607 : sommaOk 25807733 [14951530, 10856203, 0, 0] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [RS] = somma di 2 righe -/
theorem r2_somme_0608 : sommaOk 65179875 [0, 65179875] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [X] = somma di 2 righe -/
theorem r2_somme_0609 : sommaOk 23996921 [0, 23996921] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [R] = somma di 2 righe -/
theorem r2_somme_0610 : sommaOk (-15375221) [0, (-15375221)] := by decide

/-- Q04 r162 TOTALE MISSIONE 05 [EP] = somma di 2 righe -/
theorem r2_somme_0611 : sommaOk 25807733 [0, 25807733] := by decide

/-- Q04 r170 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0612 : sommaOk 87106892 [78986597, 8120295, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0613 : sommaOk 76786163 [71321101, 5465062, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0614 : sommaOk (-361299) [(-361299), 0, 0, 0] := by decide

/-- Q04 r170 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0615 : sommaOk 9959430 [7304197, 2655233, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0616 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0617 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0618 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r176 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0619 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [RS] = somma di 2 righe -/
theorem r2_somme_0620 : sommaOk 87106892 [87106892, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [X] = somma di 2 righe -/
theorem r2_somme_0621 : sommaOk 76786163 [76786163, 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [R] = somma di 2 righe -/
theorem r2_somme_0622 : sommaOk (-361299) [(-361299), 0] := by decide

/-- Q04 r178 TOTALE MISSIONE 06 [EP] = somma di 2 righe -/
theorem r2_somme_0623 : sommaOk 9959430 [9959430, 0] := by decide

/-- Q04 r186 Totale programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0624 : sommaOk 8557436 [8557436, 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0625 : sommaOk 1079571 [1079571, 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0626 : sommaOk (-2886665) [(-2886665), 0, 0, 0] := by decide

/-- Q04 r186 Totale programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0627 : sommaOk 4591200 [4591200, 0, 0, 0] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [RS] = somma di 1 righe -/
theorem r2_somme_0628 : sommaOk 8557436 [8557436] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [X] = somma di 1 righe -/
theorem r2_somme_0629 : sommaOk 1079571 [1079571] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [R] = somma di 1 righe -/
theorem r2_somme_0630 : sommaOk (-2886665) [(-2886665)] := by decide

/-- Q04 r188 TOTALE MISSIONE 07 [EP] = somma di 1 righe -/
theorem r2_somme_0631 : sommaOk 4591200 [4591200] := by decide

/-- Q04 r196 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0632 : sommaOk 88848689 [52983654, 35865035, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0633 : sommaOk 34872886 [19315353, 15557533, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0634 : sommaOk (-31489521) [(-31489521), 0, 0, 0] := by decide

/-- Q04 r196 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0635 : sommaOk 22486282 [2178780, 20307502, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0636 : sommaOk 20886078 [12173314, 8712764, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0637 : sommaOk 3094465 [3094465, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0638 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r202 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0639 : sommaOk 17791613 [9078849, 8712764, 0, 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [RS] = somma di 2 righe -/
theorem r2_somme_0640 : sommaOk 109734767 [88848689, 20886078] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [X] = somma di 2 righe -/
theorem r2_somme_0641 : sommaOk 37967351 [34872886, 3094465] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [R] = somma di 2 righe -/
theorem r2_somme_0642 : sommaOk (-31489521) [(-31489521), 0] := by decide

/-- Q04 r204 TOTALE MISSIONE 08 [EP] = somma di 2 righe -/
theorem r2_somme_0643 : sommaOk 40277895 [22486282, 17791613] := by decide

/-- Q04 r212 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0644 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0645 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0646 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r212 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0647 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0648 : sommaOk 224240954 [118336554, 105904400, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0649 : sommaOk 120295520 [74171178, 46124342, 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0650 : sommaOk (-54626828) [(-26066038), (-28560790), 0, 0] := by decide

/-- Q04 r218 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0651 : sommaOk 49318606 [18099338, 31219268, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0652 : sommaOk 1048550992 [947390269, 101160723, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0653 : sommaOk 690670432 [607282246, 83388186, 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0654 : sommaOk (-54224884) [(-43240352), (-10984532), 0, 0] := by decide

/-- Q04 r224 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0655 : sommaOk 303655676 [296867671, 6788005, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0656 : sommaOk 27749088 [8278029, 19471059, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0657 : sommaOk 16410474 [8230413, 8180061, 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0658 : sommaOk (-3105248) [(-42616), (-3062632), 0, 0] := by decide

/-- Q04 r230 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0659 : sommaOk 8233366 [5000, 8228366, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0660 : sommaOk 21909231 [21909231, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0661 : sommaOk 1165000 [1165000, 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0662 : sommaOk (-11234471) [(-11234471), 0, 0, 0] := by decide

/-- Q04 r236 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0663 : sommaOk 9509760 [9509760, 0, 0, 0] := by decide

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
theorem r2_somme_0676 : sommaOk 1322450265 [0, 224240954, 1048550992, 27749088, 21909231, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [X] = somma di 8 righe -/
theorem r2_somme_0677 : sommaOk 828541426 [0, 120295520, 690670432, 16410474, 1165000, 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [R] = somma di 8 righe -/
theorem r2_somme_0678 : sommaOk (-123191431) [0, (-54626828), (-54224884), (-3105248), (-11234471), 0, 0, 0] := by decide

/-- Q04 r256 TOTALE MISSIONE 09 [EP] = somma di 8 righe -/
theorem r2_somme_0679 : sommaOk 370717408 [0, 49318606, 303655676, 8233366, 9509760, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0680 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0681 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0682 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r264 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0683 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0684 : sommaOk 360146516 [288403767, 71742749, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0685 : sommaOk 303685105 [268960066, 34725039, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0686 : sommaOk (-5641663) [(-5641663), 0, 0, 0] := by decide

/-- Q04 r270 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0687 : sommaOk 50819748 [13802038, 37017710, 0, 0] := by decide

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
theorem r2_somme_0696 : sommaOk 1315750768 [106081255, 1209669513, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0697 : sommaOk 205579334 [88482132, 117097202, 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0698 : sommaOk (-268215554) [(-371942), (-267843612), 0, 0] := by decide

/-- Q04 r288 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0699 : sommaOk 841955880 [17227181, 824728699, 0, 0] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [RS] = somma di 5 righe -/
theorem r2_somme_0700 : sommaOk 1675897284 [0, 360146516, 0, 0, 1315750768] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [X] = somma di 5 righe -/
theorem r2_somme_0701 : sommaOk 509264439 [0, 303685105, 0, 0, 205579334] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [R] = somma di 5 righe -/
theorem r2_somme_0702 : sommaOk (-273857217) [0, (-5641663), 0, 0, (-268215554)] := by decide

/-- Q04 r290 TOTALE MISSIONE 10 [EP] = somma di 5 righe -/
theorem r2_somme_0703 : sommaOk 892775628 [0, 50819748, 0, 0, 841955880] := by decide

/-- Q04 r298 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0704 : sommaOk 7861847 [7861847, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0705 : sommaOk 6305817 [6305817, 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0706 : sommaOk (-1106030) [(-1106030), 0, 0, 0] := by decide

/-- Q04 r298 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0707 : sommaOk 450000 [450000, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0708 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0709 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0710 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r304 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0711 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [RS] = somma di 2 righe -/
theorem r2_somme_0712 : sommaOk 7861847 [7861847, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [X] = somma di 2 righe -/
theorem r2_somme_0713 : sommaOk 6305817 [6305817, 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [R] = somma di 2 righe -/
theorem r2_somme_0714 : sommaOk (-1106030) [(-1106030), 0] := by decide

/-- Q04 r306 TOTALE MISSIONE 11 [EP] = somma di 2 righe -/
theorem r2_somme_0715 : sommaOk 450000 [450000, 0] := by decide

/-- Q04 r314 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0716 : sommaOk 333416295 [333416295, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0717 : sommaOk 284760877 [284760877, 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0718 : sommaOk (-43574940) [(-43574940), 0, 0, 0] := by decide

/-- Q04 r314 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0719 : sommaOk 5080478 [5080478, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0720 : sommaOk 4716258 [0, 4716258, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0721 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0722 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r320 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0723 : sommaOk 4716258 [0, 4716258, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0724 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0725 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0726 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r326 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0727 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0728 : sommaOk 8000000 [8000000, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0729 : sommaOk 1333520 [1333520, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0730 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r332 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0731 : sommaOk 6666480 [6666480, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [RS] = somma di 4 righe -/
theorem r2_somme_0732 : sommaOk 745946296 [745322727, 623569, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [X] = somma di 4 righe -/
theorem r2_somme_0733 : sommaOk 259051868 [259051868, 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [R] = somma di 4 righe -/
theorem r2_somme_0734 : sommaOk (-350983118) [(-350983118), 0, 0, 0] := by decide

/-- Q04 r338 Totale Programma 05 [EP] = somma di 4 righe -/
theorem r2_somme_0735 : sommaOk 135911310 [135287741, 623569, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [RS] = somma di 4 righe -/
theorem r2_somme_0736 : sommaOk 107013665 [107013665, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [X] = somma di 4 righe -/
theorem r2_somme_0737 : sommaOk 49144083 [49144083, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [R] = somma di 4 righe -/
theorem r2_somme_0738 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r344 Totale Programma 06 [EP] = somma di 4 righe -/
theorem r2_somme_0739 : sommaOk 57869582 [57869582, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0740 : sommaOk 6400000 [6400000, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0741 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r350 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0742 : sommaOk (-6400000) [(-6400000), 0, 0, 0] := by decide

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
theorem r2_somme_0748 : sommaOk 62764961 [41358576, 21406385, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [X] = somma di 4 righe -/
theorem r2_somme_0749 : sommaOk 11636043 [11597043, 39000, 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [R] = somma di 4 righe -/
theorem r2_somme_0750 : sommaOk (-6792646) [(-340062), (-6452584), 0, 0] := by decide

/-- Q04 r362 Totale Programma 09 [EP] = somma di 4 righe -/
theorem r2_somme_0751 : sommaOk 44336272 [29421471, 14914801, 0, 0] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [RS] = somma di 9 righe -/
theorem r2_somme_0752 : sommaOk 1268257475 [333416295, 4716258, 0, 8000000, 745946296, 107013665, 6400000, 0, 62764961] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [X] = somma di 9 righe -/
theorem r2_somme_0753 : sommaOk 605926391 [284760877, 0, 0, 1333520, 259051868, 49144083, 0, 0, 11636043] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [R] = somma di 9 righe -/
theorem r2_somme_0754 : sommaOk (-407750704) [(-43574940), 0, 0, 0, (-350983118), 0, (-6400000), 0, (-6792646)] := by decide

/-- Q04 r364 TOTALE MISSIONE 12 [EP] = somma di 9 righe -/
theorem r2_somme_0755 : sommaOk 254580380 [5080478, 4716258, 0, 6666480, 135911310, 57869582, 0, 0, 44336272] := by decide

/-- Q04 r372 Totale Programma 07 [RS] = somma di 4 righe -/
theorem r2_somme_0756 : sommaOk 24413491 [23958587, 454904, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [X] = somma di 4 righe -/
theorem r2_somme_0757 : sommaOk 9277146 [8822242, 454904, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [R] = somma di 4 righe -/
theorem r2_somme_0758 : sommaOk (-7173720) [(-7173720), 0, 0, 0] := by decide

/-- Q04 r372 Totale Programma 07 [EP] = somma di 4 righe -/
theorem r2_somme_0759 : sommaOk 7962625 [7962625, 0, 0, 0] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [RS] = somma di 1 righe -/
theorem r2_somme_0760 : sommaOk 24413491 [24413491] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [X] = somma di 1 righe -/
theorem r2_somme_0761 : sommaOk 9277146 [9277146] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [R] = somma di 1 righe -/
theorem r2_somme_0762 : sommaOk (-7173720) [(-7173720)] := by decide

/-- Q04 r374 TOTALE MISSIONE 13 [EP] = somma di 1 righe -/
theorem r2_somme_0763 : sommaOk 7962625 [7962625] := by decide

/-- Q04 r382 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0764 : sommaOk 31152551 [31152551, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0765 : sommaOk 12957785 [12957785, 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0766 : sommaOk (-15387383) [(-15387383), 0, 0, 0] := by decide

/-- Q04 r382 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0767 : sommaOk 2807383 [2807383, 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0768 : sommaOk 13843411 [12737171, 1106240, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0769 : sommaOk 12187546 [11081306, 1106240, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0770 : sommaOk (-354495) [(-354495), 0, 0, 0] := by decide

/-- Q04 r388 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0771 : sommaOk 1301370 [1301370, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [RS] = somma di 4 righe -/
theorem r2_somme_0772 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [X] = somma di 4 righe -/
theorem r2_somme_0773 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [R] = somma di 4 righe -/
theorem r2_somme_0774 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r394 Totale Programma 03 [EP] = somma di 4 righe -/
theorem r2_somme_0775 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [RS] = somma di 4 righe -/
theorem r2_somme_0776 : sommaOk 6190670 [6190670, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [X] = somma di 4 righe -/
theorem r2_somme_0777 : sommaOk 3185375 [3185375, 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [R] = somma di 4 righe -/
theorem r2_somme_0778 : sommaOk (-579484) [(-579484), 0, 0, 0] := by decide

/-- Q04 r400 Totale Programma 04 [EP] = somma di 4 righe -/
theorem r2_somme_0779 : sommaOk 2425811 [2425811, 0, 0, 0] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [RS] = somma di 4 righe -/
theorem r2_somme_0780 : sommaOk 51186632 [31152551, 13843411, 0, 6190670] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [X] = somma di 4 righe -/
theorem r2_somme_0781 : sommaOk 28330706 [12957785, 12187546, 0, 3185375] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [R] = somma di 4 righe -/
theorem r2_somme_0782 : sommaOk (-16321362) [(-15387383), (-354495), 0, (-579484)] := by decide

/-- Q04 r402 TOTALE MISSIONE 14 [EP] = somma di 4 righe -/
theorem r2_somme_0783 : sommaOk 6534564 [2807383, 1301370, 0, 2425811] := by decide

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
theorem r2_somme_0800 : sommaOk 139686 [139686, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0801 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0802 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r432 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0803 : sommaOk 139686 [139686, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [RS] = somma di 4 righe -/
theorem r2_somme_0804 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [X] = somma di 4 righe -/
theorem r2_somme_0805 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [R] = somma di 4 righe -/
theorem r2_somme_0806 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r438 Totale Programma 02 [EP] = somma di 4 righe -/
theorem r2_somme_0807 : sommaOk 0 [0, 0, 0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [RS] = somma di 2 righe -/
theorem r2_somme_0808 : sommaOk 139686 [139686, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [X] = somma di 2 righe -/
theorem r2_somme_0809 : sommaOk 0 [0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [R] = somma di 2 righe -/
theorem r2_somme_0810 : sommaOk 0 [0, 0] := by decide

/-- Q04 r440 TOTALE MISSIONE 16 [EP] = somma di 2 righe -/
theorem r2_somme_0811 : sommaOk 139686 [139686, 0] := by decide

/-- Q04 r448 Totale Programma 01 [RS] = somma di 4 righe -/
theorem r2_somme_0812 : sommaOk 43471800 [43471800, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [X] = somma di 4 righe -/
theorem r2_somme_0813 : sommaOk 2358498 [2358498, 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [R] = somma di 4 righe -/
theorem r2_somme_0814 : sommaOk (-28184898) [(-28184898), 0, 0, 0] := by decide

/-- Q04 r448 Totale Programma 01 [EP] = somma di 4 righe -/
theorem r2_somme_0815 : sommaOk 12928404 [12928404, 0, 0, 0] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [RS] = somma di 1 righe -/
theorem r2_somme_0816 : sommaOk 43471800 [43471800] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [X] = somma di 1 righe -/
theorem r2_somme_0817 : sommaOk 2358498 [2358498] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [R] = somma di 1 righe -/
theorem r2_somme_0818 : sommaOk (-28184898) [(-28184898)] := by decide

/-- Q04 r450 TOTALE MISSIONE 17 [EP] = somma di 1 righe -/
theorem r2_somme_0819 : sommaOk 12928404 [12928404] := by decide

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
theorem r2_somme_0872 : sommaOk 662785331 [662785331] := by decide

/-- Q04 r510 Totale Programma 01 [X] = somma di 1 righe -/
theorem r2_somme_0873 : sommaOk 134320177 [134320177] := by decide

/-- Q04 r510 Totale Programma 01 [R] = somma di 1 righe -/
theorem r2_somme_0874 : sommaOk (-129534959) [(-129534959)] := by decide

/-- Q04 r510 Totale Programma 01 [EP] = somma di 1 righe -/
theorem r2_somme_0875 : sommaOk 398930195 [398930195] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [RS] = somma di 1 righe -/
theorem r2_somme_0876 : sommaOk 662785331 [662785331] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [X] = somma di 1 righe -/
theorem r2_somme_0877 : sommaOk 134320177 [134320177] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [R] = somma di 1 righe -/
theorem r2_somme_0878 : sommaOk (-129534959) [(-129534959)] := by decide

/-- Q04 r512 TOTALE MISSIONE 99 [EP] = somma di 1 righe -/
theorem r2_somme_0879 : sommaOk 398930195 [398930195] := by decide

/-- Q05 r13 TOTALE TITOLI [RS] = somma di 6 righe -/
theorem r2_somme_0880 : sommaOk 6964354952 [4605981905, 1695587716, 0, 0, 0, 662785331] := by decide

/-- Q05 r13 TOTALE TITOLI [X] = somma di 6 righe -/
theorem r2_somme_0881 : sommaOk 3179881550 [2669228672, 376332701, 0, 0, 0, 134320177] := by decide

/-- Q05 r13 TOTALE TITOLI [R] = somma di 6 righe -/
theorem r2_somme_0882 : sommaOk (-1383839241) [(-923114448), (-331189834), 0, 0, 0, (-129534959)] := by decide

/-- Q05 r13 TOTALE TITOLI [EP] = somma di 6 righe -/
theorem r2_somme_0883 : sommaOk 2400634161 [1013638785, 988065181, 0, 0, 0, 398930195] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0884 : sommaOk 6964354952 [6964354952] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0885 : sommaOk 3179881550 [3179881550] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0886 : sommaOk (-1383839241) [(-1383839241)] := by decide

/-- Q05 r14 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0887 : sommaOk 2400634161 [2400634161] := by decide

/-- Q06 r30 TOTALE MISSIONI [RS] = somma di 23 righe -/
theorem r2_somme_0888 : sommaOk 6964354952 [813722048, 70284995, 76364041, 676941087, 65179875, 87106892, 8557436, 109734767, 1322450265, 1675897284, 7861847, 1268257475, 24413491, 51186632, 0, 139686, 43471800, 0, 0, 0, 0, 0, 662785331] := by decide

/-- Q06 r30 TOTALE MISSIONI [X] = somma di 23 righe -/
theorem r2_somme_0889 : sommaOk 3179881550 [478000472, 8295630, 55557030, 373873812, 23996921, 76786163, 1079571, 37967351, 828541426, 509264439, 6305817, 605926391, 9277146, 28330706, 0, 0, 2358498, 0, 0, 0, 0, 0, 134320177] := by decide

/-- Q06 r30 TOTALE MISSIONI [R] = somma di 23 righe -/
theorem r2_somme_0890 : sommaOk (-1383839241) [(-186511572), (-15451813), (-15051273), (-129591556), (-15375221), (-361299), (-2886665), (-31489521), (-123191431), (-273857217), (-1106030), (-407750704), (-7173720), (-16321362), 0, 0, (-28184898), 0, 0, 0, 0, 0, (-129534959)] := by decide

/-- Q06 r30 TOTALE MISSIONI [EP] = somma di 23 righe -/
theorem r2_somme_0891 : sommaOk 2400634161 [149210004, 46537552, 5755738, 173475719, 25807733, 9959430, 4591200, 40277895, 370717408, 892775628, 450000, 254580380, 7962625, 6534564, 0, 139686, 12928404, 0, 0, 0, 0, 0, 398930195] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [RS] = somma di 1 righe -/
theorem r2_somme_0892 : sommaOk 6964354952 [6964354952] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [X] = somma di 1 righe -/
theorem r2_somme_0893 : sommaOk 3179881550 [3179881550] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [R] = somma di 1 righe -/
theorem r2_somme_0894 : sommaOk (-1383839241) [(-1383839241)] := by decide

/-- Q06 r31 TOTALE GENERALE DELLE SPESE [EP] = somma di 1 righe -/
theorem r2_somme_0895 : sommaOk 2400634161 [2400634161] := by decide

/-- Titolo 1 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0896 : concorda 5623267123 5623267123 := by decide

/-- Titolo 1 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0897 : concorda 1303484822 1303484822 := by decide

/-- Titolo 1 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0898 : concorda 65043218 65043218 := by decide

/-- Titolo 1 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0899 : concorda 4384825519 4384825519 := by decide

/-- Titolo 2 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0900 : concorda 1450458642 1450458642 := by decide

/-- Titolo 2 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0901 : concorda 260064351 260064351 := by decide

/-- Titolo 2 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0902 : concorda (-277667674) (-277667674) := by decide

/-- Titolo 2 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0903 : concorda 912726617 912726617 := by decide

/-- Titolo 3 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0904 : concorda 3150758789 3150758789 := by decide

/-- Titolo 3 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0905 : concorda 489029603 489029603 := by decide

/-- Titolo 3 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0906 : concorda (-32068730) (-32068730) := by decide

/-- Titolo 3 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0907 : concorda 2629660456 2629660456 := by decide

/-- Titolo 4 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0908 : concorda 2054480359 2054480359 := by decide

/-- Titolo 4 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0909 : concorda 675004939 675004939 := by decide

/-- Titolo 4 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0910 : concorda (-251101708) (-251101708) := by decide

/-- Titolo 4 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0911 : concorda 1128373712 1128373712 := by decide

/-- Titolo 5 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0912 : concorda 1484120182 1484120182 := by decide

/-- Titolo 5 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0913 : concorda 210177226 210177226 := by decide

/-- Titolo 5 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0914 : concorda 0 0 := by decide

/-- Titolo 5 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0915 : concorda 1273942956 1273942956 := by decide

/-- Titolo 6 [RS]: Q03 = Q02 totale -/
theorem r3_q03_q02_0916 : concorda 0 0 := by decide

/-- Titolo 6 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0917 : concorda 0 0 := by decide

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
theorem r3_q03_q02_0924 : concorda 184170307 184170307 := by decide

/-- Titolo 9 [X]: Q03 = Q02 totale -/
theorem r3_q03_q02_0925 : concorda 39873548 39873548 := by decide

/-- Titolo 9 [R]: Q03 = Q02 totale -/
theorem r3_q03_q02_0926 : concorda (-70452781) (-70452781) := by decide

/-- Titolo 9 [EP]: Q03 = Q02 totale -/
theorem r3_q03_q02_0927 : concorda 73843978 73843978 := by decide

/-- Missione 01 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0928 : concorda 813722048 813722048 := by decide

/-- Missione 01 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0929 : concorda 478000472 478000472 := by decide

/-- Missione 01 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0930 : concorda (-186511572) (-186511572) := by decide

/-- Missione 01 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0931 : concorda 149210004 149210004 := by decide

/-- Missione 02 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0932 : concorda 70284995 70284995 := by decide

/-- Missione 02 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0933 : concorda 8295630 8295630 := by decide

/-- Missione 02 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0934 : concorda (-15451813) (-15451813) := by decide

/-- Missione 02 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0935 : concorda 46537552 46537552 := by decide

/-- Missione 03 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0936 : concorda 76364041 76364041 := by decide

/-- Missione 03 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0937 : concorda 55557030 55557030 := by decide

/-- Missione 03 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0938 : concorda (-15051273) (-15051273) := by decide

/-- Missione 03 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0939 : concorda 5755738 5755738 := by decide

/-- Missione 04 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0940 : concorda 676941087 676941087 := by decide

/-- Missione 04 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0941 : concorda 373873812 373873812 := by decide

/-- Missione 04 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0942 : concorda (-129591556) (-129591556) := by decide

/-- Missione 04 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0943 : concorda 173475719 173475719 := by decide

/-- Missione 05 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0944 : concorda 65179875 65179875 := by decide

/-- Missione 05 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0945 : concorda 23996921 23996921 := by decide

/-- Missione 05 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0946 : concorda (-15375221) (-15375221) := by decide

/-- Missione 05 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0947 : concorda 25807733 25807733 := by decide

/-- Missione 06 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0948 : concorda 87106892 87106892 := by decide

/-- Missione 06 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0949 : concorda 76786163 76786163 := by decide

/-- Missione 06 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0950 : concorda (-361299) (-361299) := by decide

/-- Missione 06 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0951 : concorda 9959430 9959430 := by decide

/-- Missione 07 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0952 : concorda 8557436 8557436 := by decide

/-- Missione 07 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0953 : concorda 1079571 1079571 := by decide

/-- Missione 07 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0954 : concorda (-2886665) (-2886665) := by decide

/-- Missione 07 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0955 : concorda 4591200 4591200 := by decide

/-- Missione 08 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0956 : concorda 109734767 109734767 := by decide

/-- Missione 08 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0957 : concorda 37967351 37967351 := by decide

/-- Missione 08 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0958 : concorda (-31489521) (-31489521) := by decide

/-- Missione 08 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0959 : concorda 40277895 40277895 := by decide

/-- Missione 09 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0960 : concorda 1322450265 1322450265 := by decide

/-- Missione 09 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0961 : concorda 828541426 828541426 := by decide

/-- Missione 09 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0962 : concorda (-123191431) (-123191431) := by decide

/-- Missione 09 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0963 : concorda 370717408 370717408 := by decide

/-- Missione 10 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0964 : concorda 1675897284 1675897284 := by decide

/-- Missione 10 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0965 : concorda 509264439 509264439 := by decide

/-- Missione 10 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0966 : concorda (-273857217) (-273857217) := by decide

/-- Missione 10 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0967 : concorda 892775628 892775628 := by decide

/-- Missione 11 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0968 : concorda 7861847 7861847 := by decide

/-- Missione 11 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0969 : concorda 6305817 6305817 := by decide

/-- Missione 11 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0970 : concorda (-1106030) (-1106030) := by decide

/-- Missione 11 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0971 : concorda 450000 450000 := by decide

/-- Missione 12 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0972 : concorda 1268257475 1268257475 := by decide

/-- Missione 12 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0973 : concorda 605926391 605926391 := by decide

/-- Missione 12 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0974 : concorda (-407750704) (-407750704) := by decide

/-- Missione 12 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0975 : concorda 254580380 254580380 := by decide

/-- Missione 13 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0976 : concorda 24413491 24413491 := by decide

/-- Missione 13 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0977 : concorda 9277146 9277146 := by decide

/-- Missione 13 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0978 : concorda (-7173720) (-7173720) := by decide

/-- Missione 13 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0979 : concorda 7962625 7962625 := by decide

/-- Missione 14 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0980 : concorda 51186632 51186632 := by decide

/-- Missione 14 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0981 : concorda 28330706 28330706 := by decide

/-- Missione 14 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0982 : concorda (-16321362) (-16321362) := by decide

/-- Missione 14 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0983 : concorda 6534564 6534564 := by decide

/-- Missione 15 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0984 : concorda 0 0 := by decide

/-- Missione 15 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0985 : concorda 0 0 := by decide

/-- Missione 15 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0986 : concorda 0 0 := by decide

/-- Missione 15 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0987 : concorda 0 0 := by decide

/-- Missione 16 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0988 : concorda 139686 139686 := by decide

/-- Missione 16 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0989 : concorda 0 0 := by decide

/-- Missione 16 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0990 : concorda 0 0 := by decide

/-- Missione 16 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0991 : concorda 139686 139686 := by decide

/-- Missione 17 [RS]: Q06 = Q04 totale -/
theorem r4_q06_q04_0992 : concorda 43471800 43471800 := by decide

/-- Missione 17 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_0993 : concorda 2358498 2358498 := by decide

/-- Missione 17 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_0994 : concorda (-28184898) (-28184898) := by decide

/-- Missione 17 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_0995 : concorda 12928404 12928404 := by decide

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
theorem r4_q06_q04_1016 : concorda 662785331 662785331 := by decide

/-- Missione 99 [X]: Q06 = Q04 totale -/
theorem r4_q06_q04_1017 : concorda 134320177 134320177 := by decide

/-- Missione 99 [R]: Q06 = Q04 totale -/
theorem r4_q06_q04_1018 : concorda (-129534959) (-129534959) := by decide

/-- Missione 99 [EP]: Q06 = Q04 totale -/
theorem r4_q06_q04_1019 : concorda 398930195 398930195 := by decide

/-- Titolo 1 spese [RS]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1020 : concorda 4605981905 4605981905 := by decide

/-- Titolo 1 spese [X]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1021 : concorda 2669228672 2669228672 := by decide

/-- Titolo 1 spese [R]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1022 : concorda (-923114448) (-923114448) := by decide

/-- Titolo 1 spese [EP]: Q05 = somma Q04 (70 programmi) -/
theorem r5_q05_q04_1023 : concorda 1013638785 1013638785 := by decide

/-- Titolo 2 spese [RS]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1024 : concorda 1695587716 1695587716 := by decide

/-- Titolo 2 spese [X]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1025 : concorda 376332701 376332701 := by decide

/-- Titolo 2 spese [R]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1026 : concorda (-331189834) (-331189834) := by decide

/-- Titolo 2 spese [EP]: Q05 = somma Q04 (68 programmi) -/
theorem r5_q05_q04_1027 : concorda 988065181 988065181 := by decide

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
theorem r5_q05_q04_1040 : concorda 662785331 662785331 := by decide

/-- Titolo 7 spese [X]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1041 : concorda 134320177 134320177 := by decide

/-- Titolo 7 spese [R]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1042 : concorda (-129534959) (-129534959) := by decide

/-- Titolo 7 spese [EP]: Q05 = somma Q04 (1 programmi) -/
theorem r5_q05_q04_1043 : concorda 398930195 398930195 := by decide

/-- Q14 riscossioni: totale = residui + competenza -/
theorem r6_cassa_1044 : concorda 19725099260 19725099260 := by decide

/-- Q14 pagamenti: totale = residui + competenza -/
theorem r6_cassa_1045 : concorda 19792551879 19792551879 := by decide

/-- Q14 residui attivi: totale = residui + competenza -/
theorem r6_cassa_1046 : concorda 13479627273 13479627273 := by decide

/-- Q14 residui passivi: totale = residui + competenza -/
theorem r6_cassa_1047 : concorda 4977639503 4977639503 := by decide

/-- Q14 saldo di cassa = fondo iniziale + riscossioni - pagamenti -/
theorem r6_cassa_1048 : Cassa.ok ⟨107765587, 19725099260, 19792551879, 40312968⟩ := by decide

/-- Q14 fondo di cassa al 31/12 = saldo - pagamenti per azioni esecutive -/
theorem r6_cassa_1049 : concorda 40312968 40312968 := by decide

/-- Q14 risultato (A) = fondo cassa + residui attivi - residui passivi - FPV correnti - FPV capitale -/
theorem r7_risultato_1050 : Risultato.ok ⟨40312968, 13479627273, 4977639503, 331103255, 1632313533, 6578883950⟩ := by decide

/-- Q14 parte accantonata (B) = somma di 5 fondi -/
theorem r8_composizione_1051 : concorda 5188595658 5188595658 := by decide

/-- Q14 parte vincolata (C) = somma di 5 vincoli -/
theorem r8_composizione_1052 : concorda 869328613 869328613 := by decide

/-- VIOLAZIONE. Q14 ripartizione della parte vincolata (corrente/capitale) non compilata -/
theorem violazione_n_non_compilato_1053 : ¬ almeno 0 1 := by decide

/-- Q14 parte disponibile E = A - B - C - D -/
theorem r8_composizione_1054 : Composizione.ok ⟨6578883950, 5188595658, 869328613, 660507996, (-139548317)⟩ := by decide

/-- Riscossioni in c/residui: Q14 = Q03 -/
theorem r9_q14_q03_1055 : concorda 2977634489 2977634489 := by decide

/-- Residui attivi da esercizi precedenti: Q14 = Q03 (EP) -/
theorem r9_q14_q03_1056 : concorda 10403373238 10403373238 := by decide

/-- Pagamenti in c/residui: Q14 = Q05 -/
theorem r9_q14_q05_1057 : concorda 3179881550 3179881550 := by decide

/-- Residui passivi da esercizi precedenti: Q14 = Q05 (EP) -/
theorem r9_q14_q05_1058 : concorda 2400634161 2400634161 := by decide

/-- Riscossioni totali: Q14 = Q07 incassi dell'esercizio -/
theorem r10_q14_q07_1059 : concorda 19725099260 19725099260 := by decide

/-- Pagamenti totali: Q14 = Q07 pagamenti dell'esercizio -/
theorem r10_q14_q07_1060 : concorda 19792551879 19792551879 := by decide

/-- Saldo di cassa al 31/12: Q14 = Q07 (fondo di cassa, prima delle azioni esecutive) -/
theorem r10_q14_q07_1061 : concorda 40312968 40312968 := by decide

/-- Fondo di cassa iniziale: Q14 = Q07 -/
theorem r10_q14_q07_1062 : concorda 107765587 107765587 := by decide

/-- Q07 entrate finali (accertamenti) = Titoli 1-5 -/
theorem r11_q07_1063 : concorda 10517976132 10517976132 := by decide

/-- Q07 entrate dell'esercizio (accertamenti) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1064 : concorda 19823718806 19823718806 := by decide

/-- Q07 totale complessivo entrate (accertamenti) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1065 : concorda 22610490931 22610490931 := by decide

/-- Q07 totale a pareggio entrate (accertamenti) = complessivo + disavanzo -/
theorem r11_q07_1066 : concorda 22610490931 22610490931 := by decide

/-- Q07 entrate finali (incassi) = Titoli 1-5 -/
theorem r11_q07_1067 : concorda 10463914456 10463914456 := by decide

/-- Q07 entrate dell'esercizio (incassi) = finali + Titoli 6, 7, 9 -/
theorem r11_q07_1068 : concorda 19725099260 19725099260 := by decide

/-- Q07 totale complessivo entrate (incassi) = esercizio + cassa iniziale/avanzo/FPV -/
theorem r11_q07_1069 : concorda 19832864847 19832864847 := by decide

/-- Q07 totale a pareggio entrate (incassi) = complessivo + disavanzo -/
theorem r11_q07_1070 : concorda 19832864847 19832864847 := by decide

/-- Q07 spese finali (impegni) = Titoli 1-3 + FPV -/
theorem r11_q07_1071 : concorda 11529907044 11529907044 := by decide

/-- Q07 spese dell'esercizio (impegni) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1072 : concorda 21153092459 21153092459 := by decide

/-- Q07 totale complessivo spese (impegni) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1073 : concorda 21214730955 21214730955 := by decide

/-- Q07 totale a pareggio spese (impegni) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1074 : concorda 22610490931 22610490931 := by decide

/-- Q07 spese finali (pagamenti) = Titoli 1-3 + FPV -/
theorem r11_q07_1075 : concorda 10395080832 10395080832 := by decide

/-- Q07 spese dell'esercizio (pagamenti) = finali + Titoli 4, 5, 7 -/
theorem r11_q07_1076 : concorda 19792551879 19792551879 := by decide

/-- Q07 totale complessivo spese (pagamenti) = esercizio + disavanzo di amministrazione -/
theorem r11_q07_1077 : concorda 19792551879 19792551879 := by decide

/-- Q07 totale a pareggio spese (pagamenti) = complessivo + avanzo/fondo cassa -/
theorem r11_q07_1078 : concorda 19832864847 19832864847 := by decide

/-- Q07 pareggio: totale entrate = totale spese (competenza) -/
theorem r11_q07_1079 : concorda 22610490931 22610490931 := by decide

/-- Q07 pareggio: totale incassi = totale pagamenti (cassa) -/
theorem r11_q07_1080 : concorda 19832864847 19832864847 := by decide

/-- Q08 G = A - AA + B + C - D - DD - E - F -/
theorem r12_equilibri_1081 : concorda 801730405 801730405 := by decide

/-- Q08 O = G + H + I - L + M -/
theorem r12_equilibri_1082 : concorda 924425173 924425173 := by decide

/-- Q08 Z = P + Q + R - C - I - S1 - S2 - T + L - M - U - UU - V + E -/
theorem r12_equilibri_1083 : concorda 168205887 168205887 := by decide

/-- Q08 W = O + Z + S1 + S2 + T - X1 - X2 - Y -/
theorem r12_equilibri_1084 : concorda 1092631060 1092631060 := by decide

/-- Q08 equilibrio di parte corrente O >= 0 (art. 162 TUEL) -/
theorem r12_equilibri_1085 : almeno 924425173 0 := by decide

/-- Q08 equilibrio finale W >= 0 -/
theorem r12_equilibri_1086 : almeno 1092631060 0 := by decide

/-- VIOLAZIONE. Riconciliazione (informativa): Q08 W = Q07 avanzo di competenza -/
theorem violazione_i12_q07_q08_1087 : ¬ concorda 1092631060 1395759976 := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1088 : RigaFCDE.totaleOk (⟨2107455049, 4384825519, 6492280568, 3724156672, 3724156672⟩ : RigaFCDE) := by decide

/-- Q18 r3 Imposte, tasse e proventi assimilati: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1089 : RigaFCDE.minimoRispettato (⟨2107455049, 4384825519, 6492280568, 3724156672, 3724156672⟩ : RigaFCDE) := by decide

/-- Q18 r5 Imposte, tasse e proventi assimilati non accertati per cassa: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1090 : RigaFCDE.totaleOk (⟨1839889441, 4278804103, 6118693544, 3724156672, 3724156672⟩ : RigaFCDE) := by decide

/-- Q18 r5 Imposte, tasse e proventi assimilati non accertati per cassa: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1091 : RigaFCDE.minimoRispettato (⟨1839889441, 4278804103, 6118693544, 3724156672, 3724156672⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1092 : RigaFCDE.totaleOk (⟨2107638239, 4384825519, 6492463758, 3724156672, 3724156672⟩ : RigaFCDE) := by decide

/-- Q18 r9 TOTALE TITOLO 1: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1093 : RigaFCDE.minimoRispettato (⟨2107638239, 4384825519, 6492463758, 3724156672, 3724156672⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1094 : RigaFCDE.totaleOk (⟨291826314, 1074134801, 1365961115, 965505394, 965505394⟩ : RigaFCDE) := by decide

/-- Q18 r20 Vendita di beni e servizi e proventi derivanti dalla gestion: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1095 : RigaFCDE.minimoRispettato (⟨291826314, 1074134801, 1365961115, 965505394, 965505394⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : totale residui (c) = (a) + (b) -/
theorem r13_fcde_1096 : RigaFCDE.totaleOk (⟨107072593, 225664067, 332736660, 179369386, 179369386⟩ : RigaFCDE) := by decide

/-- Q18 r21 Proventi derivanti dall'attività di controllo e repressione : fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1097 : RigaFCDE.minimoRispettato (⟨107072593, 225664067, 332736660, 179369386, 179369386⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1098 : RigaFCDE.totaleOk (⟨131034526, 1329762733, 1460797259, 136777303, 136777303⟩ : RigaFCDE) := by decide

/-- Q18 r24 Rimborsi e altre entrate correnti: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1099 : RigaFCDE.minimoRispettato (⟨131034526, 1329762733, 1460797259, 136777303, 136777303⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1100 : RigaFCDE.totaleOk (⟨540505133, 2629660456, 3170165589, 1281652083, 1281652083⟩ : RigaFCDE) := by decide

/-- Q18 r25 TOTALE TITOLO 3: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1101 : RigaFCDE.minimoRispettato (⟨540505133, 2629660456, 3170165589, 1281652083, 1281652083⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1102 : RigaFCDE.totaleOk (⟨2991822617, 10329529260, 13321351877, 5058280555, 5058280555⟩ : RigaFCDE) := by decide

/-- Q18 r46 TOTALE GENERALE: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1103 : RigaFCDE.minimoRispettato (⟨2991822617, 10329529260, 13321351877, 5058280555, 5058280555⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: totale residui (c) = (a) + (b) -/
theorem r13_fcde_1104 : RigaFCDE.totaleOk (⟨2798014624, 9201155548, 11999170172, 5005808755, 5005808755⟩ : RigaFCDE) := by decide

/-- Q18 r48 DI CUI FONDO CREDITI DI DUBBIA ESIGIBILITA' DI PARTE CORRENT: fondo (e) >= importo minimo (d) -/
theorem r13_fcde_minimo_1105 : RigaFCDE.minimoRispettato (⟨2798014624, 9201155548, 11999170172, 5005808755, 5005808755⟩ : RigaFCDE) := by decide

/-- VIOLAZIONE. FCDE: Q18 totale generale (e) = Q14 parte accantonata FCDE -/
theorem violazione_r13_fcde_1106 : ¬ concorda 5058280555 5058280558 := by decide

/-- Fondo cassa iniziale 2018 = fondo cassa finale 2017 -/
theorem r14_continuita_1107 : concorda 107765587 107765587 := by decide

/-- Residui attivi al 1/1/2018 (Q03 RS) = residui attivi al 31/12/2017 (Q14) -/
theorem r14_continuita_1108 : concorda 13947255402 13947255402 := by decide

/-- Residui passivi al 1/1/2018 (Q05 RS) = residui passivi al 31/12/2017 (Q14) -/
theorem r14_continuita_1109 : concorda 6964354952 6964354952 := by decide

/-- FPV di parte corrente in entrata 2018 = FPV corrente in spesa 2017 -/
theorem r14_continuita_1110 : concorda 257947751 257947751 := by decide

/-- FPV in c/capitale in entrata 2018 = FPV capitale + FPV attivita' finanziarie in spesa 2017 -/
theorem r14_continuita_1111 : concorda 1878328454 1878328454 := by decide

end Brindisi2018
end BilanciComuni
