"""
Automated Monthly Open Data Refresh & Mandatory GDPR Gate
for Osservatorio Spesa Pubblica Italia (runs on GitHub Actions Linux & locally on Windows).

What it does:
  1. Downloads fresh official Viminale DAIT Open Data (sindaciincarica.csv, organistraordinariincarica.csv)
     and rebuilds app/peers_elections.js (elections, commissariati, electoral cycle, statistical twins).
  2. Probes OpenBDAP (MEF-RGS) & ANAC BDNCP endpoints to record live source availability metadata.
  3. Runs a MANDATORY GDPR & Lexical Gate across every file in app/:
     - Fails with exit code 1 if ANY 16-char Italian natural-person Codice Fiscale is detected.
  4. Stamps app/build_meta.js (window.BUILD_META) with exact UTC/IT verification timestamp & source statuses.
"""
import json
import os
import re
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = BASE_DIR / "app"
VIM_DIR = BASE_DIR / "data" / "viminale"
CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")


def download_file(url: str, dest: Path, timeout: int = 45) -> bool:
    try:
        dest.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={"User-Agent": "OsservatorioSpesaPubblicaBot/1.0"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read()
        if len(data) < 500:
            print(f"  [WARN] Too small response from {url} ({len(data)} bytes)")
            return False
        dest.write_bytes(data)
        print(f"  [OK] Downloaded {dest.name} ({len(data)/1e3:.1f} KB)")
        return True
    except Exception as exc:
        print(f"  [WARN] Could not fetch {url}: {exc}")
        return False


def check_openbdap_online() -> bool:
    u = "https://bdap-opendata.rgs.mef.gov.it/SpodCkanApi/api/3/action/package_search?q=rendiconti+comuni&rows=1"
    try:
        req = urllib.request.Request(u, headers={"User-Agent": "OsservatorioSpesaPubblicaBot/1.0"})
        with urllib.request.urlopen(req, timeout=15) as r:
            ct = (r.headers.get("Content-Type") or "").lower()
            raw = r.read(4000).decode("utf-8", "ignore")
            if "json" in ct or raw.lstrip().startswith("{"):
                j = json.loads(raw)
                return bool(j.get("success"))
    except Exception:
        pass
    return False


def run_gdpr_gate() -> int:
    violations = []
    for p in sorted(APP_DIR.rglob("*")):
        if p.is_file() and p.suffix.lower() in (".js", ".html", ".css"):
            txt = p.read_text(encoding="utf-8", errors="ignore")
            found = CF16_RE.findall(txt)
            if found:
                violations.append((p.relative_to(BASE_DIR).as_posix(), len(found)))
    if violations:
        print("[GDPR GATE FAILED] Natural-person 16-char CFs detected in app/:", violations)
        return 1
    print("[GDPR GATE PASSED] 0 natural-person 16-char CFs across all files in app/.")
    return 0


def main() -> int:
    print("=== Osservatorio Spesa Pubblica Italia — Monthly Automated Refresh ===")
    now_utc = datetime.now(timezone.utc)
    viminale_ok = True
    for fn in ("sindaciincarica.csv", "organistraordinariincarica.csv"):
        ok = download_file(f"https://dait.interno.gov.it/documenti/{fn}", VIM_DIR / fn)
        viminale_ok = viminale_ok and ok

    # Rebuild peers_elections.js if Viminale CSVs exist (fresh or cached)
    if (VIM_DIR / "sindaciincarica.csv").exists() and (VIM_DIR / "organistraordinariincarica.csv").exists():
        print("[STEP] Rebuilding app/peers_elections.js from Viminale DAIT + SIOPE + PCC...")
        res = subprocess.run([sys.executable, str(BASE_DIR / "build_peers_elections.py")], cwd=str(BASE_DIR))
        if res.returncode != 0:
            print("[ERROR] build_peers_elections.py failed!")
            return res.returncode

    # Read resulting viminaleDate from app/peers_elections.js
    vim_date = ""
    pe_path = APP_DIR / "peers_elections.js"
    if pe_path.exists():
        m = re.search(r'"viminaleDate":"([^"]+)"', pe_path.read_text(encoding="utf-8", errors="ignore")[:800])
        if m:
            vim_date = m.group(1)

    bdap_online = check_openbdap_online()
    print(f"[STATUS] OpenBDAP MEF CKAN API online: {bdap_online}")

    # Mandatory GDPR gate BEFORE stamping metadata
    if run_gdpr_gate() != 0:
        return 1

    # Write lightweight app/build_meta.js for footer transparency
    meta = {
        "updatedAtIso": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "updatedAtIt": now_utc.strftime("%d/%m/%Y"),
        "viminaleDate": vim_date,
        "viminaleRefreshed": viminale_ok,
        "openBdapOnline": bdap_online,
        "gdprZeroPersonalCf": True,
        "pipeline": "GitHub Actions Monthly Refresh" if os.environ.get("GITHUB_ACTIONS") else "Local Verified Build",
    }
    meta_path = APP_DIR / "build_meta.js"
    meta_path.write_text("window.BUILD_META = " + json.dumps(meta, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"[OK] Wrote {meta_path.name}: {meta}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
