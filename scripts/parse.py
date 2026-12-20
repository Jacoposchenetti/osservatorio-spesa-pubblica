"""Converte l'HTML grezzo dei quadri in righe CSV: anno, quadro, tabella, riga, celle."""
import csv, html, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

def cells_of(row_html):
    out = []
    for c in re.findall(r'<t[dh]([^>]*)>(.*?)</t[dh]>', row_html, re.S):
        txt = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', c[1]))).strip()
        m = re.search(r'colspan="?(\d+)', c[0])
        out.append(txt)
        out.extend([''] * (int(m.group(1)) - 1 if m else 0))
    return out

def parse_file(p):
    t = p.read_text(encoding='latin-1')
    t = t[t.find('Estrazione dati'):] if 'Estrazione dati' in t else t
    tables = re.findall(r'<table[^>]*>(.*?)</table>', t, re.S)
    for ti, tb in enumerate(tables):
        for ri, r in enumerate(re.findall(r'<tr[^>]*>(.*?)</tr>', tb, re.S)):
            cells = cells_of(r)
            if any(cells):
                yield ti, ri, cells

def main(ente):
    out = ROOT / 'data' / 'parsed' / f'{ente}_rows.csv'
    with out.open('w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['anno', 'quadro', 'tabella', 'riga', 'celle'])
        n = 0
        for p in sorted((ROOT / 'data' / 'raw' / ente).glob('*/q*.html')):
            for ti, ri, cells in parse_file(p):
                w.writerow([p.parent.name, p.stem[1:], ti, ri, '\t'.join(cells)]); n += 1
    print(out, n)

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '3120700900')
