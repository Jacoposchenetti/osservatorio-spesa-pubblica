"""
Scarica i testi integrali ufficiali di TUTTE le 8 Leggi di Bilancio italiane 2019–2026 da Normattiva
(Coprendo 4 Governi: Conte I, Conte II, Draghi, Meloni) in data/leggi_bilancio/raw/.
"""
import http.cookiejar
import os
import re
import ssl
import time
import urllib.request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_DIR = os.path.join(BASE_DIR, "data", "leggi_bilancio", "raw")
os.makedirs(RAW_DIR, exist_ok=True)

CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE
UA = "OsservatorioSpesaPubblicaBot/1.0 (+https://github.com/Jacoposchenetti/osservatorio-spesa-pubblica)"

BUDGET_LAWS = [
    (2019, "L. 145/2018", "Conte I",  "urn:nir:stato:legge:2018-12-30;145"),
    (2020, "L. 160/2019", "Conte II", "urn:nir:stato:legge:2019-12-27;160"),
    (2021, "L. 178/2020", "Conte II", "urn:nir:stato:legge:2020-12-30;178"),
    (2022, "L. 234/2021", "Draghi",   "urn:nir:stato:legge:2021-12-30;234"),
    (2023, "L. 197/2022", "Meloni",   "urn:nir:stato:legge:2022-12-29;197"),
    (2024, "L. 213/2023", "Meloni",   "urn:nir:stato:legge:2023-12-30;213"),
    (2025, "L. 207/2024", "Meloni",   "urn:nir:stato:legge:2024-12-30;207"),
    (2026, "L. 199/2025", "Meloni",   "urn:nir:stato:legge:2025-12-30;199"),
]


def fetch_one(yr, law, gov, urn):
    dest = os.path.join(RAW_DIR, f"ldb_{yr}.html")
    if os.path.exists(dest) and os.path.getsize(dest) > 100_000:
        return ("skip", yr, os.path.getsize(dest))
    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(cj),
        urllib.request.HTTPSHandler(context=CTX),
    )
    opener.addheaders = [("User-Agent", UA)]
    u_land = f"https://www.normattiva.it/uri-res/N2Ls?{urn}"
    html1 = opener.open(u_land, timeout=25).read().decode("utf-8", "replace")
    m = re.search(r'href=["\'](/esporta/attoCompleto[^"\']+)["\']', html1)
    if not m:
        raise RuntimeError(f"Export link not found for {law} ({urn})")
    u_exp = "https://www.normattiva.it" + m.group(1).replace("&amp;", "&")
    full_html = opener.open(u_exp, timeout=45).read().decode("utf-8", "replace")
    with open(dest, "w", encoding="utf-8") as f:
        f.write(full_html)
    return ("ok", yr, len(full_html))


def main():
    t0 = time.time()
    for yr, law, gov, urn in BUDGET_LAWS:
        try:
            st, _, sz = fetch_one(yr, law, gov, urn)
            print(f"  LdB {yr} ({law:11s} | {gov:8s}): {st:4s} | {sz/1024:7.1f} KB", flush=True)
            time.sleep(0.5)
        except Exception as e:
            print(f"  LdB {yr} ({law}) ERR: {e}", flush=True)
    print(f"Done in {time.time()-t0:.1f}s")


if __name__ == "__main__":
    main()
