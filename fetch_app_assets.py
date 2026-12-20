import os
import time
import requests

APP_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\app"
LIB_DIR = os.path.join(APP_DIR, "lib")
GEO_DIR = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica\data\geo"
os.makedirs(LIB_DIR, exist_ok=True)
os.makedirs(GEO_DIR, exist_ok=True)

DOWNLOADS = [
    # Geo assets
    (os.path.join(GEO_DIR, "limits_IT_regions.geojson"), "https://raw.githubusercontent.com/openpolis/geojson-italy/master/geojson/limits_IT_regions.geojson"),
    (os.path.join(GEO_DIR, "limits_IT_provinces.geojson"), "https://raw.githubusercontent.com/openpolis/geojson-italy/master/geojson/limits_IT_provinces.geojson"),
    (os.path.join(GEO_DIR, "comuni_coords.csv"), "https://raw.githubusercontent.com/opendatasicilia/comuni-italiani/main/dati/main.csv"),
    (os.path.join(GEO_DIR, "italy_geo.json"), "https://raw.githubusercontent.com/MatteoHenryChinaski/Comuni-Italiani-2018-Sql-Json-excel/master/italy_geo.json"),
    # Offline JS libs for app/lib/
    (os.path.join(LIB_DIR, "chart.umd.min.js"), "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"),
    (os.path.join(LIB_DIR, "jspdf.umd.min.js"), "https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"),
    (os.path.join(LIB_DIR, "jspdf.plugin.autotable.min.js"), "https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js"),
]

for dest, url in DOWNLOADS:
    t0 = time.time()
    r = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=30)
    r.raise_for_status()
    with open(dest, "wb") as f:
        f.write(r.content)
    print(f"OK {os.path.basename(dest)}: {len(r.content)/1024:.1f} KB in {time.time()-t0:.1f}s")
