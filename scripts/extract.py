"""Estrae dai quadri parsati i "fatti" contabili (importi in centesimi, interi) usati dalle regole.

Uscita: data/parsed/<ente>_facts.json con, per ogni anno:
  residui   righe RS / RR|PR / R / EP  (quadri 02, 03, 04, 05, 06)
  groups    gruppi elementi -> totale  (stessi quadri)
  q07, q08, q14  voci con nome
  q18       righe FCDE (a, b, c, d, e, perc)
"""
import csv, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def cents(s: str):
    s = s.strip()
    if not re.fullmatch(r'-?[\d.]+,\d{2}', s):
        return None
    neg = s.startswith('-')
    v = int(s.lstrip('-').replace('.', '').replace(',', ''))
    return -v if neg else v


def load_rows(ente):
    rows = list(csv.DictReader(open(ROOT / 'data' / 'parsed' / f'{ente}_rows.csv', encoding='utf-8')))
    for r in rows:
        r['c'] = r['celle'].split('\t')
        r['riga'] = int(r['riga']); r['tabella'] = int(r['tabella'])
    return rows


def residui_row(c):
    """Riconosce le righe del tipo  label | RS | v | RR|PR | v | R | v | | | EP | v."""
    if len(c) < 11 or c[1] != 'RS' or c[9] != 'EP':
        return None
    vals = [cents(c[2]), cents(c[4]), cents(c[6]), cents(c[10])]
    if None in vals:
        return None
    return dict(label=c[0], RS=vals[0], X=vals[1], R=vals[2], EP=vals[3], xcode=c[3])


def is_total(label):
    return bool(re.match(r'(?i)^totale\b', label))


def build_groups(items, quadro, anno):
    """Gruppi gerarchici: una riga 'Totale ...' chiude gli elementi aperti dopo
    l'ultimo totale; se non ci sono elementi aperti chiude i sottototali aperti.
    Un totale che segue subito un altro totale con lo stesso livello (es. TOTALE
    GENERALE dopo TOTALE TITOLI) viene confrontato per uguaglianza."""
    groups, pend_items, pend_sub, last_total = [], [], [], None
    for it in items:
        if it.get('header'):
            continue
        if not is_total(it['label']):
            pend_items.append(it); last_total = None
            continue
        if pend_items:
            groups.append(dict(anno=anno, quadro=quadro, total=it, parts=pend_items))
            pend_sub.append(it); pend_items = []
        elif pend_sub and len(pend_sub) > 1:
            groups.append(dict(anno=anno, quadro=quadro, total=it, parts=pend_sub))
            pend_sub = [it]
        elif last_total is not None:
            groups.append(dict(anno=anno, quadro=quadro, total=it, parts=[last_total]))
        last_total = it
    return groups


def named(rows, quadro, col):
    """Voci con nome: {label: valore in centesimi} per la colonna col."""
    out = {}
    for r in rows:
        if r['quadro'] != quadro or r['tabella'] != 0 or len(r['c']) <= col:
            continue
        v = cents(r['c'][col])
        if v is not None:
            out[r['c'][0]] = v
    return out


def main(ente):
    rows = load_rows(ente)
    facts = {}
    for anno in sorted({r['anno'] for r in rows}):
        ra = [r for r in rows if r['anno'] == anno]
        y = facts[anno] = {'residui': [], 'groups': []}
        for q in ['02', '03', '04', '05', '06']:
            items = []
            for r in ra:
                if r['quadro'] != q or r['tabella'] != 0:
                    continue
                rr = residui_row(r['c'])
                if rr:
                    rr.update(anno=anno, quadro=q, riga=r['riga'])
                    items.append(rr)
                elif r['c'][0] and r['c'][0].startswith('QUADRO'):
                    items.append({'header': True, 'label': r['c'][0]})
                    # una nuova sezione azzera i gruppi aperti
                    y['groups'] += build_groups(items[:-1], q, anno); items = []
            y['groups'] += build_groups(items, q, anno)
            y['residui'] += [i for i in items if not i.get('header')]
            # le righe prima dell'ultima intestazione sono gia' state aggiunte via build_groups;
            # raccoglile comunque tutte per l'identita' EP = RS - X + R
        y['residui'] = []
        for r in ra:
            if r['quadro'] in ('02', '03', '04', '05', '06') and r['tabella'] == 0:
                rr = residui_row(r['c'])
                if rr:
                    rr.update(anno=anno, quadro=r['quadro'], riga=r['riga'])
                    y['residui'].append(rr)
        split = min(r['riga'] for r in ra if r['quadro'] == '07' and r['c'][0].startswith('QUADRO 7 - SPESE'))
        ent = [r for r in ra if r['riga'] < split]
        spe = [r for r in ra if r['riga'] > split]
        y['q07_entrate'], y['q07_incassi'] = named(ent, '07', 1), named(ent, '07', 2)
        y['q07_spese'], y['q07_pagamenti'] = named(spe, '07', 1), named(spe, '07', 2)
        y['q08'] = {}
        for r in ra:
            if r['quadro'] == '08' and r['tabella'] == 0 and len(r['c']) >= 3:
                v = cents(r['c'][2]); cassa = cents(r['c'][1])
                if v is None:
                    continue
                m = re.match(r'^\s*([A-Z]{1,2}\d?)\s*\)', r['c'][0])
                key = m.group(1) if m else r['c'][0]
                # alcune lettere compaiono due volte (C, I, L, M, E, S1...) con segno opposto: tieni la prima
                y['q08'].setdefault(key, v)
                for k2, pat in [('O', r'EQUILIBRIO DI PARTE CORRENTE'), ('Z', r'EQUILIBRIO DI PARTE CAPITALE'),
                                ('W', r'EQUILIBRIO FINALE'), ('G', r'Somma finale')]:
                    if re.search(pat, r['c'][0]):
                        y['q08'][k2] = v
                if r['c'][0].startswith('Fondo di cassa'):
                    y['q08']['cassa_iniziale'] = cassa
        y['q14'] = {}
        for r in ra:
            if r['quadro'] == '14' and r['tabella'] == 0:
                c = r['c']
                vals = [cents(x) for x in c[1:4]]
                if len(c) >= 4 and vals[2] is not None:
                    y['q14'][c[0]] = {'res': vals[0], 'comp': vals[1], 'tot': vals[2]}
                elif len(c) >= 2 and cents(c[1]) is not None:
                    y['q14'][c[0]] = {'tot': cents(c[1])}
        y['q18'] = []
        for r in ra:
            if r['quadro'] == '18' and r['tabella'] == 0 and len(r['c']) >= 7:
                v = [cents(x) for x in r['c'][1:6]]
                if None in v:
                    continue
                p = r['c'][6].replace(',', '.')
                y['q18'].append(dict(riga=r['riga'], label=r['c'][0], a=v[0], b=v[1], c=v[2], d=v[3], e=v[4],
                                     perc=float(p) if re.fullmatch(r'-?\d+(\.\d+)?', p) else None))
    out = ROOT / 'data' / 'parsed' / f'{ente}_facts.json'
    out.write_text(json.dumps(facts, ensure_ascii=False, indent=1), encoding='utf-8')
    for anno, y in facts.items():
        print(anno, 'residui', len(y['residui']), 'gruppi', len(y['groups']), 'q08', len(y['q08']),
              'q14', len(y['q14']), 'q18', len(y['q18']))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '3120700900')
