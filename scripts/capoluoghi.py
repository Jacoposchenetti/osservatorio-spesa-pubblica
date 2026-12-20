"""Elenco dei capoluoghi (ISTAT) abbinati ai codici ente del Viminale -> data/ref/capoluoghi.csv"""
import csv, io, json, pathlib, re, unicodedata, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent

def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().upper()
    return re.sub(r'[^A-Z]', '', s)

raw = (ROOT / 'data/ref/istat_comuni.csv').read_bytes().decode('latin-1')
rows = list(csv.reader(io.StringIO(raw), delimiter=';'))
h = rows[0]
ic = next(i for i, x in enumerate(h) if x.startswith('Flag Comune capoluogo'))
inome = h.index('Denominazione in italiano'); isig = h.index('Sigla automobilistica')
cap = [(r[inome], r[isig]) for r in rows[1:] if len(r) > ic and r[ic].strip() == '1']

anag_p = ROOT / 'data/ref/anag.json'
if not anag_p.exists():
    anag_p.write_bytes(urllib.request.urlopen('https://finanzalocale.interno.gov.it/apps/json/anag.json', timeout=60).read())
co = json.loads(anag_p.read_text(encoding='utf-8-sig'))['CO']
idx = {}
for e in co:
    m = re.match(r'^(.*) \(([A-Z]{2})\)', e['nome'])
    if m and 'cessato' not in e['nome']:
        idx[(norm(m.group(1)), m.group(2))] = (e['id'], e['nome'])

out, miss = [], []
for nome, sig in cap:
    k = (norm(nome), sig)
    hit = idx.get(k) or next((v for (n, s), v in idx.items() if s == sig and (n.startswith(norm(nome)[:8]))), None)
    (out.append((hit[0], nome, sig)) if hit else miss.append((nome, sig)))
with open(ROOT / 'data/ref/capoluoghi.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['codice_ente', 'nome', 'sigla']); w.writerows(sorted(out, key=lambda x: x[1]))
print('capoluoghi ISTAT', len(cap), 'abbinati', len(out), 'mancanti', miss)
