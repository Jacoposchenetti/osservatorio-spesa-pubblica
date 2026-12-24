"""
Estrae da https://dati.senato.it/sparql (Open Data ufficiali del Senato)
gli estremi parlamentari completi delle 8 Leggi di Bilancio (2019–2026):
  - Legislatura, Atto Senato (AS), Atto Camera (AC)
  - Data presentazione, proponente (descrIniziativa)
  - Relatori ufficiali in Commissione Bilancio al Senato (con gruppo parlamentare)
  - Numero di emendamenti censiti su dati.senato.it
  - Link ufficiali alle schede DDL su senato.it e camera.it
Output: data/leggi_bilancio/parlamento_iter.json
"""
import json
import os
import urllib.parse
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "data", "leggi_bilancio", "parlamento_iter.json")

# Verified DDL IDs on dati.senato.it from official query
LAWS_PARL = {
    2019: {"leg": 18, "as": "981",  "asId": "51034", "ac": "1334",     "firstBranch": "Camera"},
    2020: {"leg": 18, "as": "1586", "asId": "52474", "ac": "2305",     "firstBranch": "Senato"},
    2021: {"leg": 18, "as": "2054", "asId": "53613", "ac": "2790-bis", "firstBranch": "Camera"},
    2022: {"leg": 18, "as": "2448", "asId": "54559", "ac": "3424",     "firstBranch": "Senato"},
    2023: {"leg": 19, "as": "442",  "asId": "56372", "ac": "643-bis",  "firstBranch": "Camera"},
    2024: {"leg": 19, "as": "926",  "asId": "57654", "ac": "1627",     "firstBranch": "Senato"},
    2025: {"leg": 19, "as": "1330", "asId": "58757", "ac": "2112-bis", "firstBranch": "Camera"},
    2026: {"leg": 19, "as": "1689", "asId": "59654", "ac": "2750",     "firstBranch": "Senato"},
}


def sparql(q):
    u = "https://dati.senato.it/sparql?format=json&query=" + urllib.parse.quote(q)
    req = urllib.request.Request(u, headers={"Accept": "application/sparql-results+json", "User-Agent": "CivicAudit/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    out = {}
    for yr, info in sorted(LAWS_PARL.items()):
        uri = f"http://dati.senato.it/ddl/{info['asId']}"
        leg = info["leg"]
        # 1) Core metadata
        r1 = sparql(f"""
        PREFIX osr: <http://dati.senato.it/osr/>
        SELECT ?dt ?iniz ?stato WHERE {{
          OPTIONAL {{ <{uri}> osr:dataPresentazione ?dt }}
          OPTIONAL {{ <{uri}> osr:descrIniziativa ?iniz }}
          OPTIONAL {{ <{uri}> osr:statoDdl ?stato }}
        }} LIMIT 1
        """)
        b1 = r1["results"]["bindings"][0] if r1["results"]["bindings"] else {}
        dt_pres = b1.get("dt", {}).get("value", "")
        iniz = b1.get("iniz", {}).get("value", "")

        # 2) Relatori at Senato + their Parliamentary Group
        r2 = sparql(f"""
        PREFIX osr: <http://dati.senato.it/osr/>
        PREFIX foaf: <http://xmlns.com/foaf/0.1/>
        PREFIX ocd: <http://dati.camera.it/ocd/>
        SELECT DISTINCT ?nome ?cogn ?grp WHERE {{
          <{uri}> osr:relatore ?rel .
          ?rel osr:senatore ?sen .
          ?sen foaf:firstName ?nome ; foaf:lastName ?cogn .
          OPTIONAL {{
            ?sen ocd:aderisce ?ad .
            ?ad ocd:rif_gruppoParlamentare ?g .
            ?g osr:denominazione ?grp .
          }}
        }}
        """)
        rel_map = {}
        for b in r2["results"]["bindings"]:
            full = f"{b['nome']['value']} {b['cogn']['value']}".strip()
            grp = b.get("grp", {}).get("value", "")
            if full not in rel_map or (grp and not rel_map[full]):
                rel_map[full] = grp
        relatori = [{"nome": k, "gruppo": v} for k, v in sorted(rel_map.items())]

        # 3) Amendments count at Senato
        r3 = sparql(f"""
        PREFIX osr: <http://dati.senato.it/osr/>
        SELECT (COUNT(?e) AS ?cnt) WHERE {{
          ?ogg osr:relativoA <{uri}> .
          ?e a osr:Emendamento ; osr:oggetto ?ogg .
        }}
        """)
        em_cnt = int(r3["results"]["bindings"][0]["cnt"]["value"]) if r3["results"]["bindings"] else 0

        ac_num = info["ac"].split("-")[0]
        rec = {
            "yr": yr,
            "leg": leg,
            "as": f"AS {info['as']}",
            "ac": f"AC {info['ac']}",
            "firstBranch": info["firstBranch"],
            "dataPres": dt_pres,
            "iniziativa": iniz,
            "relatori": relatori,
            "senatoEmendCount": em_cnt,
            "senatoUrl": f"https://www.senato.it/leg/{leg}/BGT/Schede/Ddliter/{info['asId']}.htm",
            "cameraUrl": f"https://www.camera.it/leg{leg}/126?leg={leg}&idDocumento={ac_num}",
        }
        out[str(yr)] = rec
        print(f"  LdB {yr} (Leg {leg} | {rec['as']} / {rec['ac']} | 1a lett. {rec['firstBranch']}): {em_cnt:5d} emend. Senato | Relatori: {[x['nome'] for x in relatori]}")

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"Saved {OUT}")


if __name__ == "__main__":
    main()
