"""Applica le regole contabili ai fatti estratti e scrive data/parsed/<ente>_checks.json.

Ogni controllo e' un'uguaglianza o disuguaglianza tra interi (centesimi):
  lhs == rhs   oppure   lhs >= rhs
Lo stesso elenco viene poi tradotto in Lean da gen_lean.py, dove ogni esito
(rispettato o violato) diventa un teorema verificato dal kernel.
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHECKS = []
ERRORI = []


class guard:
    """Se una famiglia di regole non si applica (quadro con struttura diversa), registra e prosegue."""
    def __init__(self, anno, fam):
        self.anno, self.fam = anno, fam
    def __enter__(self):
        return self
    def __exit__(self, et, ev, tb):
        if et is not None:
            ERRORI.append(dict(anno=self.anno, famiglia=self.fam, errore=f'{et.__name__}: {ev}'[:300]))
            return True


def add(anno, regola, desc, lhs, rhs, op='==', terms=None, fonte=''):
    ok = (lhs == rhs) if op == '==' else (lhs >= rhs)
    CHECKS.append(dict(anno=anno, regola=regola, desc=desc, op=op, lhs=lhs, rhs=rhs, ok=ok,
                       diff=lhs - rhs, terms=terms or {}, fonte=fonte))


def pick(d, pattern, field=None):
    keys = [k for k in d if re.search(pattern, k, re.I)]
    if len(keys) != 1:
        raise KeyError(f'{pattern!r}: {keys}')
    v = d[keys[0]]
    return v[field] if field else v


def titolo_num(label):
    m = re.search(r'(?i)titolo\s+(\d)', label)
    return m.group(1) if m else None


def missione_num(label):
    m = re.search(r'(?i)missione\s+(\d{2})', label)
    return m.group(1) if m else None


def run(facts):
    anni = sorted(facts)
    for anno in anni:
        y = facts[anno]
        X = {'02': 'RR', '03': 'RR', '04': 'PR', '05': 'PR', '06': 'PR'}

        # R1  identita' dei residui: EP = RS - (RR|PR) + R, riga per riga
        with guard(anno, 'R1'):
            for r in y['residui']:
                add(anno, 'R1_residui', f"Q{r['quadro']} r{r['riga']} {r['label'][:70]}: EP = RS - {X[r['quadro']]} + R",
                    r['EP'], r['RS'] - r['X'] + r['R'], terms=dict(RS=r['RS'], X=r['X'], R=r['R']), fonte=f"Q{r['quadro']}")

        # R2  somme gerarchiche: totale = somma delle parti (per ciascuna colonna)
        with guard(anno, 'R2'):
            for g in y['groups']:
                for col in ('RS', 'X', 'R', 'EP'):
                    add(anno, 'R2_somme', f"Q{g['quadro']} r{g['total']['riga']} {g['total']['label'][:50]} [{col}] = somma di {len(g['parts'])} righe",
                        g['total'][col], sum(p[col] for p in g['parts']),
                        terms={p['label'][:40] + f" (r{p['riga']})": p[col] for p in g['parts']}, fonte=f"Q{g['quadro']}")

        res = {q: [r for r in y['residui'] if r['quadro'] == q] for q in ('02', '03', '04', '05', '06')}

        # R3  coerenza tra quadri: Q03 titolo n = Q02 "Totale TITOLO n"
        with guard(anno, 'R3'):
            q02t = {titolo_num(r['label']): r for r in res['02'] if r['label'].lower().startswith('totale titolo')}
            for r in res['03']:
                n = titolo_num(r['label'])
                if n and n in q02t:
                    for col in ('RS', 'X', 'R', 'EP'):
                        add(anno, 'R3_q03_q02', f"Titolo {n} [{col}]: Q03 = Q02 totale", r[col], q02t[n][col], fonte='Q03,Q02')

        # R4  Q06 missione nn = Q04 "TOTALE MISSIONE nn"
        with guard(anno, 'R4'):
            q04m = {missione_num(r['label']): r for r in res['04'] if r['label'].upper().startswith('TOTALE MISSIONE')}
            for r in res['06']:
                n = missione_num(r['label'])
                if n and n in q04m:
                    for col in ('RS', 'X', 'R', 'EP'):
                        add(anno, 'R4_q06_q04', f"Missione {n} [{col}]: Q06 = Q04 totale", r[col], q04m[n][col], fonte='Q06,Q04')

        # R5  Q05 titolo n = somma su tutti i programmi del Q04 delle righe "Titolo n"
        with guard(anno, 'R5'):
            for r in res['05']:
                n = titolo_num(r['label'])
                if not n or r['label'].upper().startswith('TOTALE'):
                    continue
                parts = [p for p in res['04'] if p['label'].startswith(f'Titolo {n} ')]
                for col in ('RS', 'X', 'R', 'EP'):
                    add(anno, 'R5_q05_q04', f"Titolo {n} spese [{col}]: Q05 = somma Q04 ({len(parts)} programmi)",
                        r[col], sum(p[col] for p in parts), fonte='Q05,Q04')

        # R6-R8  prospetto del risultato di amministrazione (Q14)
        with guard(anno, 'R6-R8'):
            q = y['q14']
            fci = pick(q, r'^Fondo cassa al 1', 'tot')
            risc, pag = pick(q, r'^RISCOSSIONI'), pick(q, r'^PAGAMENTI \(')
            saldo = pick(q, r'^SALDO DI CASSA', 'tot')
            az_es = pick(q, r'^PAGAMENTI per azioni esecutive', 'tot')
            fcf = pick(q, r'^FONDO DI CASSA AL 31', 'tot')
            ra, rp = pick(q, r'^RESIDUI ATTIVI'), pick(q, r'^RESIDUI PASSIVI')
            fpvc = pick(q, r'^FONDO PLURIENNALE VINCOLATO PER SPESE CORRENTI', 'tot')
            fpvk = pick(q, r'^FONDO PLURIENNALE VINCOLATO PER SPESE IN CONTO CAPITALE', 'tot')
            A = pick(q, r'^RISULTATO DI AMMINISTRAZIONE AL 31', 'tot')
            for nome, v in (('riscossioni', risc), ('pagamenti', pag), ('residui attivi', ra), ('residui passivi', rp)):
                add(anno, 'R6_cassa', f"Q14 {nome}: totale = residui + competenza", v['tot'], v['res'] + v['comp'], fonte='Q14')
            add(anno, 'R6_cassa', "Q14 saldo di cassa = fondo iniziale + riscossioni - pagamenti",
                saldo, fci + risc['tot'] - pag['tot'], terms=dict(fondo_iniziale=fci, riscossioni=risc['tot'], pagamenti=pag['tot']), fonte='Q14')
            add(anno, 'R6_cassa', "Q14 fondo di cassa al 31/12 = saldo - pagamenti per azioni esecutive", fcf, saldo - az_es, fonte='Q14')
            add(anno, 'R7_risultato', "Q14 risultato (A) = fondo cassa + residui attivi - residui passivi - FPV correnti - FPV capitale",
                A, fcf + ra['tot'] - rp['tot'] - fpvc - fpvk,
                terms=dict(fondo_cassa=fcf, residui_attivi=ra['tot'], residui_passivi=rp['tot'], fpv_correnti=fpvc, fpv_capitale=fpvk), fonte='Q14')
            # voci accantonate: tutte le righe tra il FCDE e il totale B (alcune etichette non hanno il prefisso)
            ks = list(q)
            i0 = next(i for i, k in enumerate(ks) if re.search(r'Fondo crediti di dubbia', k))
            i1 = next(i for i, k in enumerate(ks) if re.search(r'Totale parte accantonata', k))
            acc = [q[k]['tot'] for k in ks[i0:i1]]
            B = pick(q, r'Totale parte accantonata', 'tot')
            vin = [v['tot'] for k, v in q.items() if k.startswith('Parte vincolata') and 'Totale' not in k]
            C = pick(q, r'Totale parte vincolata', 'tot')
            D = pick(q, r'Totale della parte destinata', 'tot')
            E = pick(q, r'Totale parte disponibile', 'tot')
            add(anno, 'R8_composizione', f"Q14 parte accantonata (B) = somma di {len(acc)} fondi", B, sum(acc), fonte='Q14')
            add(anno, 'R8_composizione', f"Q14 parte vincolata (C) = somma di {len(vin)} vincoli", C, sum(vin), fonte='Q14')
            try:
                cc, ck = pick(q, r'di cui parte corrente', 'tot'), pick(q, r'di cui in conto capitale', 'tot')
                if cc == 0 and ck == 0 and C != 0:
                    add(anno, 'N_non_compilato', "Q14 ripartizione della parte vincolata (corrente/capitale) non compilata",
                        0, 1, op='>=', fonte='Q14')
                else:
                    add(anno, 'R8_composizione', "Q14 parte vincolata (C) = di cui corrente + di cui capitale", C, cc + ck, fonte='Q14')
            except KeyError:
                pass
            add(anno, 'R8_composizione', "Q14 parte disponibile E = A - B - C - D", E, A - B - C - D,
                terms=dict(A=A, B=B, C=C, D=D), fonte='Q14')

        # R9  Q14 contro Q03/Q05 (residui da esercizi precedenti)
        with guard(anno, 'R9'):
            t03 = [r for r in res['03'] if r['label'].upper().startswith('TOTALE TITOLI')][0]
            t05 = [r for r in res['05'] if r['label'].upper().startswith('TOTALE TITOLI')][0]
            add(anno, 'R9_q14_q03', "Riscossioni in c/residui: Q14 = Q03", risc['res'], t03['X'], fonte='Q14,Q03')
            add(anno, 'R9_q14_q03', "Residui attivi da esercizi precedenti: Q14 = Q03 (EP)", ra['res'], t03['EP'], fonte='Q14,Q03')
            add(anno, 'R9_q14_q05', "Pagamenti in c/residui: Q14 = Q05", pag['res'], t05['X'], fonte='Q14,Q05')
            add(anno, 'R9_q14_q05', "Residui passivi da esercizi precedenti: Q14 = Q05 (EP)", rp['res'], t05['EP'], fonte='Q14,Q05')

        # R10-R11  quadro generale riassuntivo (Q07)
        with guard(anno, 'R10-R11'):
            ea, ei = y['q07_entrate'], y['q07_incassi']
            sp, pg = y['q07_spese'], y['q07_pagamenti']
            add(anno, 'R10_q14_q07', "Riscossioni totali: Q14 = Q07 incassi dell'esercizio", risc['tot'], pick(ei, r'^Totale entrate dell'), fonte='Q14,Q07')
            add(anno, 'R10_q14_q07', "Pagamenti totali: Q14 = Q07 pagamenti dell'esercizio", pag['tot'], pick(pg, r'^Totale spese dell'), fonte='Q14,Q07')
            # il Q07 riporta il saldo di cassa prima dei pagamenti per azioni esecutive non regolarizzate
            add(anno, 'R10_q14_q07', "Saldo di cassa al 31/12: Q14 = Q07 (fondo di cassa, prima delle azioni esecutive)",
                saldo, pick(pg, r'^AVANZO DI COMPETENZA'), fonte='Q14,Q07')
            add(anno, 'R10_q14_q07', "Fondo di cassa iniziale: Q14 = Q07", fci, pick(ei, r'^Fondo di cassa all'), fonte='Q14,Q07')
            for nome, d in (('accertamenti', ea), ('incassi', ei)):
                tit = [pick(d, rf'^Titolo {n} ') for n in (1, 2, 3, 4, 5)]
                fin = pick(d, r'^Totale entrate finali')
                add(anno, 'R11_q07', f"Q07 entrate finali ({nome}) = Titoli 1-5", fin, sum(tit), fonte='Q07')
                es = pick(d, r'^Totale entrate dell')
                add(anno, 'R11_q07', f"Q07 entrate dell'esercizio ({nome}) = finali + Titoli 6, 7, 9", es,
                    fin + sum(pick(d, rf'^Titolo {n} ') for n in (6, 7, 9)), fonte='Q07')
                compl = pick(d, r'^TOTALE COMPLESSIVO ENTRATE')
                pre = (pick(d, r'^Fondo di cassa all') + pick(d, r'^Utilizzo avanzo') +
                       pick(d, r'^Fondo pluriennale vincolato di parte corrente') + pick(d, r'^Fondo pluriennale vincolato in c/capitale'))
                add(anno, 'R11_q07', f"Q07 totale complessivo entrate ({nome}) = esercizio + cassa iniziale/avanzo/FPV", compl, es + pre, fonte='Q07')
                add(anno, 'R11_q07', f"Q07 totale a pareggio entrate ({nome}) = complessivo + disavanzo",
                    pick(d, r'^TOTALE A PAREGGIO'), compl + pick(d, r'^DISAVANZO DELL'), fonte='Q07')
            for nome, d in (('impegni', sp), ('pagamenti', pg)):
                fin = pick(d, r'^Totale spese finali')
                parts = [pick(d, r'^Titolo 1 '), pick(d, r'^Titolo 2 '), pick(d, r'^Titolo 3 '),
                         pick(d, r'^Fondo pluriennale vincolato di parte corrente'), pick(d, r'^Fondo pluriennale vincolato in c/capitale')]
                try:
                    parts.append(pick(d, r'^Fondo pluriennale vincolato per attivit'))
                except KeyError:
                    pass
                add(anno, 'R11_q07', f"Q07 spese finali ({nome}) = Titoli 1-3 + FPV", fin, sum(parts), fonte='Q07')
                es = pick(d, r'^Totale spese dell')
                add(anno, 'R11_q07', f"Q07 spese dell'esercizio ({nome}) = finali + Titoli 4, 5, 7", es,
                    fin + sum(pick(d, rf'^Titolo {n} ') for n in (4, 5, 7)), fonte='Q07')
                compl = pick(d, r'^TOTALE COMPLESSIVO SPESE')
                add(anno, 'R11_q07', f"Q07 totale complessivo spese ({nome}) = esercizio + disavanzo di amministrazione",
                    compl, es + pick(d, r'^Disavanzo di amministrazione'), fonte='Q07')
                add(anno, 'R11_q07', f"Q07 totale a pareggio spese ({nome}) = complessivo + avanzo/fondo cassa",
                    pick(d, r'^TOTALE A PAREGGIO'), compl + pick(d, r'^AVANZO DI COMPETENZA'), fonte='Q07')
            add(anno, 'R11_q07', "Q07 pareggio: totale entrate = totale spese (competenza)", pick(ea, r'^TOTALE A PAREGGIO'), pick(sp, r'^TOTALE A PAREGGIO'), fonte='Q07')
            add(anno, 'R11_q07', "Q07 pareggio: totale incassi = totale pagamenti (cassa)", pick(ei, r'^TOTALE A PAREGGIO'), pick(pg, r'^TOTALE A PAREGGIO'), fonte='Q07')

        # R12  verifica equilibri (Q08) e vincolo dell'art. 162 TUEL
        with guard(anno, 'R12'):
            e = y['q08']
            g = lambda k: e.get(k, 0)
            add(anno, 'R12_equilibri', "Q08 G = A - AA + B + C - D - DD - E - F",
                g('G'), g('A') - g('AA') + g('B') + g('C') - g('D') - g('DD') - g('E') - g('F'), fonte='Q08')
            add(anno, 'R12_equilibri', "Q08 O = G + H + I - L + M", g('O'), g('G') + g('H') + g('I') - g('L') + g('M'), fonte='Q08')
            add(anno, 'R12_equilibri', "Q08 Z = P + Q + R - C - I - S1 - S2 - T + L - M - U - UU - V + E",
                g('Z'), g('P') + g('Q') + g('R') - g('C') - g('I') - g('S1') - g('S2') - g('T') + g('L') - g('M') - g('U') - g('UU') - g('V') + g('E'), fonte='Q08')
            add(anno, 'R12_equilibri', "Q08 W = O + Z + S1 + S2 + T - X1 - X2 - Y",
                g('W'), g('O') + g('Z') + g('S1') + g('S2') + g('T') - g('X1') - g('X2') - g('Y'), fonte='Q08')
            add(anno, 'R12_equilibri', "Q08 equilibrio di parte corrente O >= 0 (art. 162 TUEL)", g('O'), 0, op='>=', fonte='Q08')
            add(anno, 'R12_equilibri', "Q08 equilibrio finale W >= 0", g('W'), 0, op='>=', fonte='Q08')
            add(anno, 'I12_q07_q08', "Riconciliazione (informativa): Q08 W = Q07 avanzo di competenza", g('W'), pick(sp, r'^AVANZO DI COMPETENZA'), fonte='Q08,Q07')

        # R13  fondo crediti di dubbia esigibilita' (Q18)
        with guard(anno, 'R13'):
            for r in y['q18']:
                T = dict(a=r['a'], b=r['b'], c=r['c'], d=r['d'], e=r['e'])
                add(anno, 'R13_fcde', f"Q18 r{r['riga']} {r['label'][:60]}: totale residui (c) = (a) + (b)", r['c'], r['a'] + r['b'], terms=T, fonte='Q18')
                if r['d'] or r['e']:
                    add(anno, 'R13_fcde_minimo', f"Q18 r{r['riga']} {r['label'][:60]}: fondo (e) >= importo minimo (d)", r['e'], r['d'], op='>=', terms=T, fonte='Q18')
                if r['d'] > r['c'] and r['c'] >= 0:
                    add(anno, 'R13_fcde_minimo', f"Q18 r{r['riga']} {r['label'][:60]}: importo minimo (d) <= residui (c)", r['c'], r['d'], op='>=', terms=T, fonte='Q18')
            tg = [r for r in y['q18'] if r['label'].upper() == 'TOTALE GENERALE']
            if tg:
                add(anno, 'R13_fcde', "FCDE: Q18 totale generale (e) = Q14 parte accantonata FCDE",
                    tg[0]['e'], pick(q, r'Fondo crediti di dubbia', 'tot'), fonte='Q18,Q14')
                t4 = [r for r in y['q18'] if r['label'].upper() == 'TOTALE TITOLO 4']
                cap = [r for r in y['q18'] if "C/CAPITALE" in r['label'].upper() and r['label'].upper().startswith('DI CUI')]
                cor = [r for r in y['q18'] if 'PARTE CORRENTE' in r['label'].upper() and r['label'].upper().startswith('DI CUI')]
                if t4 and cap:
                    add(anno, 'R13_fcde_dicui', "Q18 'di cui FCDE in c/capitale': residui (c) = totale Titolo 4 (entrate in c/capitale)",
                        cap[0]['c'], t4[0]['c'], fonte='Q18')
                if t4 and cor:
                    add(anno, 'R13_fcde_dicui', "Q18 'di cui FCDE di parte corrente': residui (c) = totale generale - Titolo 4",
                        cor[0]['c'], tg[0]['c'] - t4[0]['c'], fonte='Q18')

    # R14  continuita' tra un anno e il successivo
    for a0, a1 in zip(anni, anni[1:]):
      with guard(a1, 'R14'):
            y0, y1 = facts[a0], facts[a1]
            q0, q1 = y0['q14'], y1['q14']
            add(a1, 'R14_continuita', f"Fondo cassa iniziale {a1} = fondo cassa finale {a0}",
                pick(q1, r'^Fondo cassa al 1', 'tot'), pick(q0, r'^FONDO DI CASSA AL 31', 'tot'), fonte='Q14')
            t03 = [r for r in y1['residui'] if r['quadro'] == '03' and r['label'].upper().startswith('TOTALE TITOLI')][0]
            t05 = [r for r in y1['residui'] if r['quadro'] == '05' and r['label'].upper().startswith('TOTALE TITOLI')][0]
            add(a1, 'R14_continuita', f"Residui attivi al 1/1/{a1} (Q03 RS) = residui attivi al 31/12/{a0} (Q14)",
                t03['RS'], pick(q0, r'^RESIDUI ATTIVI', 'tot'), fonte='Q03,Q14')
            add(a1, 'R14_continuita', f"Residui passivi al 1/1/{a1} (Q05 RS) = residui passivi al 31/12/{a0} (Q14)",
                t05['RS'], pick(q0, r'^RESIDUI PASSIVI', 'tot'), fonte='Q05,Q14')
            add(a1, 'R14_continuita', f"FPV di parte corrente in entrata {a1} = FPV corrente in spesa {a0}",
                pick(y1['q07_entrate'], r'^Fondo pluriennale vincolato di parte corrente'), pick(y0['q07_spese'], r'^Fondo pluriennale vincolato di parte corrente'), fonte='Q07')
            fpv_af = y0['q07_spese'].get(next((k for k in y0['q07_spese'] if k.startswith('Fondo pluriennale vincolato per attivit')), ''), 0)
            add(a1, 'R14_continuita', f"FPV in c/capitale in entrata {a1} = FPV capitale + FPV attivita' finanziarie in spesa {a0}",
                pick(y1['q07_entrate'], r'^Fondo pluriennale vincolato in c/capitale'),
                pick(y0['q07_spese'], r'^Fondo pluriennale vincolato in c/capitale') + fpv_af, fonte='Q07')


def main(ente, quiet=False):
    CHECKS.clear(); ERRORI.clear()
    facts = json.load(open(ROOT / 'data' / 'parsed' / f'{ente}_facts.json', encoding='utf-8'))
    run(facts)
    out = ROOT / 'data' / 'parsed' / f'{ente}_checks.json'
    out.write_text(json.dumps(CHECKS, ensure_ascii=False, indent=1), encoding='utf-8')
    (ROOT / 'data' / 'parsed' / f'{ente}_errori.json').write_text(json.dumps(ERRORI, ensure_ascii=False, indent=1), encoding='utf-8')
    if not quiet:
        from collections import Counter
        tot, ko = Counter(), Counter()
        for c in CHECKS:
            tot[c['regola']] += 1
            ko[c['regola']] += (not c['ok'])
        for k in sorted(tot):
            print(f'{k:22s} {tot[k]:5d} controlli  {ko[k]:4d} violati')
        print('TOTALE', len(CHECKS), 'violati', sum(ko.values()), 'famiglie non applicabili', len(ERRORI))
    return list(CHECKS), list(ERRORI)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '3120700900')
