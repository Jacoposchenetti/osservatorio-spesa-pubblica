"""
Scarica gli archivi ufficiali MEF-RGS (Piattaforma Crediti Commerciali - PCC)
per singola amministrazione:
- Tempi medi ponderati di pagamento (TMP) e ritardo (TMR) 2025 e 2024
- Stock di debito commerciale scaduto al 31/12/2025 e 31/12/2024
"""
import os
import urllib.request

BASE = "https://www.rgs.mef.gov.it/_Documenti/VERSIONE-I/tempi_di_pagamento_e_debiti_commerciali_delle_pubbliche_amministrazioni/monitoraggio_dei_tempi_di_pagamento_delle_pubbliche_amministrazioni/il_monitoraggio_dello_stock_di_debiti_commerciali_residui"

FILES = {
    "pcc_tempi_2026_s1.xlsx": f"{BASE}/2026/Tempi-di-pagamento/Fatture-primo-semestre-del-2026-Pagamenti-effettuati-e-relativi-tempi-medi-ponderati-di-pagamento-e-di-ritardo.xlsx",
    "pcc_debito_2026_s1.xlsx": f"{BASE}/2026/Debito/Debito-scaduto-al-30-giugno-2026.xlsx",
    "pcc_tempi_2025.xlsx": f"{BASE}/2025/Tempi-di-pagamento/Fatture-del-2025-Pagamenti-e-relativi-tempi-medi-ponderati-di-pagamento-e-di-ritardo.xlsx",
    "pcc_tempi_2024.xlsx": f"{BASE}/2024/Tempi-di-pagamento/Fatture-del-2024-Pagamenti-e-relativi-tempi-medi-ponderati-di-pagamento-e-di-ritardo.xlsx",
    "pcc_debito_2025.xlsx": f"{BASE}/2025/Debito/Debito-scaduto-al-31-dicembre-2025.xlsx",
    "pcc_debito_2024.xlsx": f"{BASE}/2024/Debito/Debito-scaduto-al-31-dicembre-2024.xlsx",
}

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "pcc")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0"}

for fname, url in FILES.items():
    dst = os.path.join(OUT_DIR, fname)
    if os.path.exists(dst) and os.path.getsize(dst) > 10000:
        print(f"[SKIP] {fname} ({os.path.getsize(dst)/1e6:.2f} MB)")
        continue
    print(f"[GET]  {fname} ...")
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=45) as r, open(dst, "wb") as f:
        data = r.read()
        f.write(data)
    print(f"  OK   {len(data)/1e6:.2f} MB")
