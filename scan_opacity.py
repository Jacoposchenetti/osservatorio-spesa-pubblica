import glob
import json
import os

DATA_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\siope"
TARGETS_PATH = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\targets.json"
OUT_JSON = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\opacity_2025.json"

with open(TARGETS_PATH, encoding="utf-8") as f:
    targets_map = {t["istat"]: t for t in json.load(f)}

def cents(x):
    return int(round(float(x or 0) * 100))

def eur(c):
    return f"€ {c/100:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

results = []

for fp in sorted(glob.glob(os.path.join(DATA_DIR, "*.json"))):
    istat = os.path.splitext(os.path.basename(fp))[0]
    meta = targets_map.get(istat, {"nome": istat, "provincia": "?", "popolazione": 0})
    with open(fp, encoding="utf-8") as f:
        d = json.load(f)
    yd = d.get("per_anno", {}).get("2025")
    if not yd or yd.get("parziale"):
        continue
    voci = yd.get("voci", [])
    pop = int(yd.get("popolazione") or meta.get("popolazione") or 0)
    ente = yd.get("ente_siope") or meta["nome"]

    u1 = sum(cents(v.get("importo_cumulato")) for v in voci if (v.get("codice_titolo") or "").startswith("U1"))
    if u1 <= 0:
        continue

    # Pure opaque services/goods n.a.c. (U103...999, excluding U104 transfers to other PA like Bolzano)
    nac_u103 = sum(
        cents(v.get("importo_cumulato"))
        for v in voci
        if (v.get("codice_gestionale") or "").startswith("U103")
        and ("n.a.c." in (v.get("desc_gestionale") or "").lower() or "non altrimenti" in (v.get("desc_gestionale") or "").lower())
    )
    altri_serv_nac = sum(
        cents(v.get("importo_cumulato"))
        for v in voci
        if (v.get("codice_gestionale") or "") == "U1030299999"
    )
    rifiuti = sum(
        cents(v.get("importo_cumulato"))
        for v in voci
        if (v.get("codice_titolo") or "").startswith("U1") and "rifiut" in (v.get("desc_gestionale") or "").lower()
    )
    utenze = sum(
        cents(v.get("importo_cumulato"))
        for v in voci
        if (v.get("codice_gestionale") or "").startswith("U1030205")
    )
    manutenzioni = sum(
        cents(v.get("importo_cumulato"))
        for v in voci
        if (v.get("codice_gestionale") or "").startswith("U1030209")
    )
    personale = sum(
        cents(v.get("importo_cumulato"))
        for v in voci
        if (v.get("codice_gestionale") or "").startswith("U101")
    )

    missing_core = []
    if rifiuti == 0:
        missing_core.append("RIFIUTI=0")
    if utenze == 0:
        missing_core.append("UTENZE=0")
    if manutenzioni == 0:
        missing_core.append("MANUTENZIONI=0")

    nac_pct = 100.0 * nac_u103 / u1
    altri_pct = 100.0 * altri_serv_nac / u1

    # Flag if: (nac_u103 >= 20% U1) OR (len(missing_core) >= 2 and nac_u103 >= 10% U1)
    if nac_pct >= 20.0 or (len(missing_core) >= 2 and nac_pct >= 10.0):
        results.append({
            "istat": istat, "ente": ente, "provincia": meta["provincia"], "pop": pop,
            "u1_cents": u1, "nac_u103_cents": nac_u103, "altri_serv_nac_cents": altri_serv_nac,
            "nac_pct": round(nac_pct, 2), "altri_pct": round(altri_pct, 2),
            "rifiuti_cents": rifiuti, "utenze_cents": utenze, "manut_cents": manutenzioni,
            "personale_cents": personale, "missing_core": missing_core,
            "tipo": "OPACITA_CON_BUCHI_CORE" if missing_core else "OPACITA_PURA_SU_NAC"
        })

results.sort(key=lambda x: -x["nac_pct"])
print(f"Totale comuni con opacita' contabile SIOPE (U103 n.a.c. >= 20% U1 o >=10% con >=2 voci core a zero): {len(results)} / 474")
buchi = [r for r in results if r["missing_core"]]
pura = [r for r in results if not r["missing_core"]]
print(f"  - Con almeno una voce essenziale (Rifiuti/Utenze/Manutenzioni) a ZERO: {len(buchi)}")
print(f"  - Con voci essenziali presenti ma comunque >=20% U1 in U103 n.a.c. (opacita' pura): {len(pura)}")

print("\n=== TOP 15 PER % U103 n.a.c. SU SPESA CORRENTE (2025) ===")
for r in results[:15]:
    miss = ", ".join(r["missing_core"]) if r["missing_core"] else "voci core presenti"
    print(f"  - {r['ente']} ({r['provincia']}, {r['pop']:,} ab.): U103 n.a.c.={eur(r['nac_u103_cents'])} ({r['nac_pct']:.1f}% U1, di cui U1030299999={r['altri_pct']:.1f}%) | {miss}")

print("\n=== TOP 10 COMUNI >= 10.000 AB. CON OPACITA' U103 n.a.c. ===")
big = [r for r in results if r["pop"] >= 10000]
for r in big[:10]:
    miss = ", ".join(r["missing_core"]) if r["missing_core"] else "voci core presenti"
    print(f"  - {r['ente']} ({r['provincia']}, {r['pop']:,} ab.): U103 n.a.c.={eur(r['nac_u103_cents'])} ({r['nac_pct']:.1f}% U1, di cui U1030299999={r['altri_pct']:.1f}%) | {miss}")

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)
