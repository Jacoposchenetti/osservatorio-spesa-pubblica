"""Aggrega i controlli di tutti gli enti di una lista.

  python scripts/aggregate.py data/ref/capoluoghi.csv

Uscite in data/parsed/:
  aggregato_<lista>_regole.csv    per regola: enti controllati, enti con violazioni, violazioni
  aggregato_<lista>_violazioni.csv  una riga per violazione (ente, anno, regola, descrizione, valori)
Una regola violata in molti enti segnala piu' probabilmente un limite della regola o del modello
ministeriale che un errore dei singoli comuni: va esaminata prima di attribuire anomalie.
"""
import csv, json, pathlib, re, sys
from collections import defaultdict

# Classi di una violazione, nell'ordine in cui vengono assegnate:
#   informativo   regole I_* (riconciliazioni non garantite dal modello) e N_* (quadri non compilati)
#   da_verificare FCDE sotto il minimo: fino al 2018 era ammesso il metodo semplificato
#   immateriale   |differenza| < 10 euro (arrotondamenti nella compilazione)
#   diffuso       stessa regola e stessa voce violate in almeno DIFFUSO enti: piu' probabile un
#                 limite del modello o un'ambiguita' di compilazione che un errore del singolo comune
#   candidato     il resto: anomalia da confrontare con il rendiconto approvato
SOGLIA_IMMATERIALE = 1000  # centesimi
DIFFUSO = 15


def voce(desc):
    return re.sub(r'r\d+', 'r#', re.sub(r'\d{2,}', '#', desc))

ROOT = pathlib.Path(__file__).resolve().parent.parent
P = ROOT / 'data' / 'parsed'


def euro(c):
    return f"{c / 100:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')


def main(lista):
    stem = pathlib.Path(lista).stem
    enti = list(csv.DictReader(open(lista, encoding='utf-8')))
    per_regola = defaultdict(lambda: dict(enti=set(), enti_ko=set(), n=0, ko=0))
    viol = []
    errori = defaultdict(list)
    for e in enti:
        f = P / f"{e['codice_ente']}_checks.json"
        if not f.exists():
            continue
        for c in json.load(open(f, encoding='utf-8')):
            r = per_regola[c['regola']]
            r['enti'].add(e['nome']); r['n'] += 1
            if not c['ok']:
                r['enti_ko'].add(e['nome']); r['ko'] += 1
                viol.append(dict(ente=e['codice_ente'], nome=e['nome'], anno=c['anno'], regola=c['regola'], desc=c['desc'],
                                 lhs=euro(c['lhs']), op=c['op'], rhs=euro(c['rhs']), diff=euro(c['diff']), diff_cent=c['diff']))
        fe = P / f"{e['codice_ente']}_errori.json"
        if fe.exists():
            for x in json.load(open(fe, encoding='utf-8')):
                errori[x['famiglia']].append(f"{e['nome']} {x['anno']}: {x['errore'][:120]}")
    with open(P / f'aggregato_{stem}_regole.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['regola', 'enti_controllati', 'enti_con_violazioni', 'quota_enti', 'controlli', 'violazioni'])
        for k in sorted(per_regola):
            r = per_regola[k]
            w.writerow([k, len(r['enti']), len(r['enti_ko']), f"{len(r['enti_ko']) / max(1, len(r['enti'])):.2f}", r['n'], r['ko']])
            print(f"{k:22s} enti {len(r['enti']):3d}  con violazioni {len(r['enti_ko']):3d}  controlli {r['n']:7d}  violati {r['ko']:5d}")
    enti_voce = defaultdict(set)
    for v in viol:
        enti_voce[(v['regola'], voce(v['desc']))].add(v['nome'])
    for v in viol:
        if v['regola'][0] in 'IN':
            v['classe'] = 'informativo'
        elif v['regola'] == 'R13_fcde_minimo':
            v['classe'] = 'da_verificare'
        elif abs(v['diff_cent']) < SOGLIA_IMMATERIALE:
            v['classe'] = 'immateriale'
        elif len(enti_voce[(v['regola'], voce(v['desc']))]) >= DIFFUSO:
            v['classe'] = 'diffuso'
        else:
            v['classe'] = 'candidato'
    with open(P / f'aggregato_{stem}_violazioni.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(viol[0]) if viol else ['ente'])
        w.writeheader(); w.writerows(viol)
    cl = defaultdict(lambda: [0, set()])
    for v in viol:
        cl[v['classe']][0] += 1; cl[v['classe']][1].add(v['nome'])
    print('violazioni totali', len(viol))
    for k in ('candidato', 'diffuso', 'da_verificare', 'immateriale', 'informativo'):
        print(f"  {k:14s} {cl[k][0]:4d} violazioni in {len(cl[k][1]):3d} enti")
    for fam, xs in sorted(errori.items()):
        print(f'NON APPLICABILE {fam}: {len(xs)} casi, es. {xs[0]}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else str(ROOT / 'data' / 'ref' / 'capoluoghi.csv'))
