"""Esegue parse -> extract -> checks per ogni ente della lista con dati completi.

  python scripts/run_all.py data/ref/capoluoghi.csv

Scrive data/parsed/riepilogo_<lista>.json con, per ente: controlli, violazioni ed errori.
"""
import csv, json, pathlib, sys, traceback
from collections import Counter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import parse, extract, checks  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
ANNI = ['2016', '2017', '2018']


def completo(ente):
    d = ROOT / 'data' / 'raw' / ente
    return all(len([p for p in (d / a).glob('q*.html') if p.stat().st_size > 5000]) == 20 for a in ANNI) if d.exists() else False


def main(lista):
    enti = list(csv.DictReader(open(lista, encoding='utf-8')))
    riepilogo = []
    for e in enti:
        ente, nome = e['codice_ente'], e['nome']
        rec = dict(ente=ente, nome=nome, sigla=e.get('sigla', ''))
        if not completo(ente):
            rec['stato'] = 'dati incompleti'
            riepilogo.append(rec); continue
        try:
            import io, contextlib
            with contextlib.redirect_stdout(io.StringIO()):
                parse.main(ente)
                extract.main(ente)
            C, E = checks.main(ente, quiet=True)
            rec.update(stato='ok', controlli=len(C), violati=sum(not c['ok'] for c in C), non_applicabili=len(E),
                       per_regola={k: [v, sum(1 for c in C if c['regola'] == k and not c['ok'])]
                                   for k, v in Counter(c['regola'] for c in C).items()},
                       errori=E)
        except Exception as ex:
            rec.update(stato='errore', errore=f'{type(ex).__name__}: {ex}'[:300], trace=traceback.format_exc()[-800:])
        riepilogo.append(rec)
        print(f"{nome:28s} {rec['stato']:8s} {rec.get('controlli', '')!s:>6} {rec.get('violati', '')!s:>4} na={rec.get('non_applicabili', '')}", flush=True)
    out = ROOT / 'data' / 'parsed' / f'riepilogo_{pathlib.Path(lista).stem}.json'
    out.write_text(json.dumps(riepilogo, ensure_ascii=False, indent=1), encoding='utf-8')
    st = Counter(r['stato'] for r in riepilogo)
    print('stati', dict(st), '| controlli', sum(r.get('controlli', 0) for r in riepilogo),
          '| violati', sum(r.get('violati', 0) for r in riepilogo))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else str(ROOT / 'data' / 'ref' / 'capoluoghi.csv'))
