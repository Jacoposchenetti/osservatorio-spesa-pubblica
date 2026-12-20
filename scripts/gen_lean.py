"""Traduce data/parsed/<ente>_checks.json in teoremi Lean (lean/BilanciComuni/<Nome><anno>.lean).

Controllo rispettato  ->  theorem ... : regola dati := by decide
Controllo violato     ->  theorem violazione_... : ¬ regola dati := by decide
"""
import csv, json, pathlib, re, sys, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
LEAN = ROOT / 'lean' / 'BilanciComuni'


def L(v: int) -> str:
    return f'({v})' if v < 0 else str(v)


def statement(c):
    t, r, d = c['terms'], c['regola'], c['desc']
    if r == 'R1_residui':
        return f"RigaResidui.coerente ⟨{L(t['RS'])}, {L(t['X'])}, {L(t['R'])}, {L(c['lhs'])}⟩"
    if r == 'R2_somme':
        return f"sommaOk {L(c['lhs'])} [{', '.join(L(v) for v in t.values())}]"
    if r == 'R6_cassa' and 'saldo di cassa' in d:
        return f"Cassa.ok ⟨{L(t['fondo_iniziale'])}, {L(t['riscossioni'])}, {L(t['pagamenti'])}, {L(c['lhs'])}⟩"
    if r == 'R7_risultato':
        return (f"Risultato.ok ⟨{L(t['fondo_cassa'])}, {L(t['residui_attivi'])}, {L(t['residui_passivi'])}, "
                f"{L(t['fpv_correnti'])}, {L(t['fpv_capitale'])}, {L(c['lhs'])}⟩")
    if r == 'R8_composizione' and 'E = A - B - C - D' in d:
        return f"Composizione.ok ⟨{L(t['A'])}, {L(t['B'])}, {L(t['C'])}, {L(t['D'])}, {L(c['lhs'])}⟩"
    if r.startswith('R13') and set(t) == {'a', 'b', 'c', 'd', 'e'}:
        f = f"(⟨{L(t['a'])}, {L(t['b'])}, {L(t['c'])}, {L(t['d'])}, {L(t['e'])}⟩ : RigaFCDE)"
        if '(c) = (a) + (b)' in d:
            return f"RigaFCDE.totaleOk {f}"
        if 'fondo (e) >= importo minimo (d)' in d:
            return f"RigaFCDE.minimoRispettato {f}"
        if 'importo minimo (d) <= residui (c)' in d:
            return f"RigaFCDE.minimoAmmissibile {f}"
    if c['op'] == '>=':
        return f"almeno {L(c['lhs'])} {L(c['rhs'])}"
    return f"concorda {L(c['lhs'])} {L(c['rhs'])}"


def modulo(nome):
    """Nome di modulo Lean valido: ASCII, CamelCase, senza apostrofi."""
    s = unicodedata.normalize('NFKD', nome).encode('ascii', 'ignore').decode()
    return ''.join(w[:1].upper() + w[1:] for w in re.split(r"[^A-Za-z0-9]+", s) if w)


def main(ente, nome):
    nome = modulo(nome)
    checks = json.load(open(ROOT / 'data' / 'parsed' / f'{ente}_checks.json', encoding='utf-8'))
    LEAN.mkdir(parents=True, exist_ok=True)
    moduli = []
    for anno in sorted({c['anno'] for c in checks}):
        mod = f'{nome}{anno}'
        moduli.append(mod)
        out = [f'import BilanciComuni.Regole', '',
               f'/-! Controlli sul rendiconto {anno} del comune {nome} (codice ente {ente}).',
               'File generato da scripts/gen_lean.py: non modificare a mano. -/', '',
               'namespace BilanciComuni', f'namespace {mod}', '']
        n_ok = n_ko = 0
        for i, c in enumerate(c for c in checks if c['anno'] == anno):
            doc = c['desc'].replace('-/', '- /').replace('/-', '/ -')
            name = f"{c['regola'].lower()}_{i:04d}"
            st = statement(c)
            if c['ok']:
                out += [f'/-- {doc} -/', f'theorem {name} : {st} := by decide', '']
                n_ok += 1
            else:
                out += [f'/-- VIOLAZIONE. {doc} -/', f'theorem violazione_{name} : ¬ {st} := by decide', '']
                n_ko += 1
        out += [f'end {mod}', 'end BilanciComuni', '']
        (LEAN / f'{mod}.lean').write_text('\n'.join(out), encoding='utf-8')
        print(mod, 'rispettati', n_ok, 'violati', n_ko)
    scrivi_radice()


def scrivi_radice():
    # solo i moduli scritti da questo generatore: la cartella ospita anche altri file Lean
    # (Rules.lean, Certificates*.lean della pipeline SIOPE) che non vanno importati qui
    mods = sorted(p.stem for p in LEAN.glob('*.lean')
                  if 'File generato da scripts/gen_lean.py' in p.read_text(encoding='utf-8')[:400])
    root = ['import BilanciComuni.Regole'] + [f'import BilanciComuni.{m}' for m in mods]
    (ROOT / 'lean' / 'BilanciComuni.lean').write_text('\n'.join(root) + '\n', encoding='utf-8')

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--lista':
        for r in csv.DictReader(open(sys.argv[2], encoding='utf-8')):
            if (ROOT / 'data' / 'parsed' / f"{r['codice_ente']}_checks.json").exists():
                main(r['codice_ente'], r['nome'])
        sys.exit()
    main(sys.argv[1] if len(sys.argv) > 1 else '3120700900', sys.argv[2] if len(sys.argv) > 2 else 'Roma')
