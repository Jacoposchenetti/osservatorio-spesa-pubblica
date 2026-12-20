"""Scarica i quadri dei certificati consuntivi (contabilita' armonizzata) dal sito
Finanza Locale del Ministero dell'Interno. Salva l'HTML grezzo in data/raw/<ente>/<anno>/qNN.html.

  python scripts/download.py 3120700900 2016 2017 2018      # un ente
  python scripts/download.py --lista data/ref/capoluoghi.csv  # tutti gli enti della lista (2016-2018)

Riprende da dove si era fermato: i file gia' presenti non vengono riscaricati.
"""
import csv, sys, time, pathlib, urllib.request

BASE = ("https://finanzalocale.interno.gov.it/apps/floc.php/certificati/index/"
        "codice_ente/{ente}/cod/4/anno/{anno}/md/0/cod_modello/CCOX/tipo_modello/X/cod_quadro/{q}")
QUADRI = ["01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16","17","18","20","50"]
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAUSA = 0.5


def fetch(url, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "osservatorio-spesa-pubblica/0.1 (ricerca)"})
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read()
        except Exception as e:  # rete instabile: ritenta con attesa crescente
            if k == tries - 1:
                raise
            time.sleep(5 * (k + 1))


def scarica(ente: str, anni: list[str]):
    for anno in anni:
        d = ROOT / "data" / "raw" / ente / anno
        d.mkdir(parents=True, exist_ok=True)
        for q in QUADRI:
            out = d / f"q{q}.html"
            if out.exists() and out.stat().st_size > 5000:
                continue
            try:
                out.write_bytes(fetch(BASE.format(ente=ente, anno=anno, q=q)))
            except Exception as e:
                print(f"ERRORE {ente} {anno} q{q}: {e}", flush=True)
            time.sleep(PAUSA)
        print(ente, anno, "ok", flush=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--lista":
        enti = [r["codice_ente"] for r in csv.DictReader(open(args[1], encoding="utf-8"))]
        anni = args[2:] or ["2016", "2017", "2018"]
        for i, e in enumerate(enti, 1):
            print(f"[{i}/{len(enti)}]", end=" ", flush=True)
            scarica(e, anni)
    else:
        scarica(args[0] if args else "3120700900", args[1:] or ["2016", "2017", "2018"])
