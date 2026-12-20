import os
import zipfile
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright

BASE = r"c:\Users\jsche\Desktop\osservatorio-spesa-pubblica"
APP_DIR = os.path.join(BASE, "app")
ZIP_OUT = os.path.join(BASE, "Osservatorio_Spesa_Pubblica_Italia.zip")
APP_URL = "file:///C:/Users/jsche/Desktop/osservatorio-spesa-pubblica/app/index.html"
OUT_DIR = os.path.join(BASE, "data", "test_exports")
os.makedirs(OUT_DIR, exist_ok=True)

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge")
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    page = ctx.new_page()
    page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
    page.on("console", lambda msg: errors.append(f"CONSOLE_ERR: {msg.text}") if msg.type == "error" else None)

    page.goto(APP_URL, wait_until="networkidle")
    page.wait_for_timeout(800)

    kpis_2025 = page.locator(".kpi-card .kpi-val").all_text_contents()
    print("KPIs 2025:", kpis_2025)

    # Switch to 2017 and verify KPIs update to 2017 historical figures
    page.click('.year-pill[data-year="2017"]')
    page.wait_for_timeout(400)
    kpis_2017 = page.locator(".kpi-card .kpi-val").all_text_contents()
    print("KPIs 2017:", kpis_2017)
    assert "383" in kpis_2017[2], f"Expected 2017 L1 ~383M, got {kpis_2017}"
    page.screenshot(path=os.path.join(OUT_DIR, "07_overview_2017.png"))

    # Switch back to 2025 & test Recidiva preset in Explorer
    page.click('.year-pill[data-year="2025"]')
    page.wait_for_timeout(300)
    page.click('[data-tab="explorer"]')
    page.click('[data-preset="recidiva"]')
    page.wait_for_timeout(300)
    top_rec = page.locator("#exp-tbody tr").first.text_content()
    print("Top recidivo row:", " ".join(top_rec.split())[:120])

    # Click top recidivo row -> opens drawer with 9-year strip + historical chart!
    page.locator("#exp-tbody tr").first.click()
    page.wait_for_timeout(500)
    dr_title = page.locator("#dr-title").text_content()
    rec_cells = page.locator("#dr-rec-strip .rec-cell").count()
    print(f"Drawer opened: {dr_title} | 9-year strip cells: {rec_cells}")
    assert rec_cells == 9, f"Expected 9 year cells, got {rec_cells}"
    page.screenshot(path=os.path.join(OUT_DIR, "08_drawer_history.png"))

    # Download municipality DOCX & PDF (with 2017-2025 table)
    with page.expect_download() as dl1:
        page.click("#dr-btn-docx")
    docx_m = os.path.join(OUT_DIR, dl1.value.suggested_filename)
    dl1.value.save_as(docx_m)

    with page.expect_download() as dl2:
        page.click("#dr-btn-pdf")
    pdf_m = os.path.join(OUT_DIR, dl2.value.suggested_filename)
    dl2.value.save_as(pdf_m)

    # Download full search report DOCX & PDF
    page.click("#dr-close")
    with page.expect_download() as dl3:
        page.click("#btn-exp-docx")
    docx_r = os.path.join(OUT_DIR, dl3.value.suggested_filename)
    dl3.value.save_as(docx_r)

    with page.expect_download() as dl4:
        page.click("#btn-exp-pdf")
    pdf_r = os.path.join(OUT_DIR, dl4.value.suggested_filename)
    dl4.value.save_as(pdf_r)

    browser.close()

# Verify OOXML integrity + presence of 2017-2025 historical table inside muni DOCX
for dp in [docx_m, docx_r]:
    with zipfile.ZipFile(dp) as z:
        assert z.testzip() is None
        doc_xml = z.read("word/document.xml").decode("utf-8")
        ET.fromstring(doc_xml)
        if dp == docx_m:
            assert "2017" in doc_xml and "2025" in doc_xml, "Missing historical table in muni DOCX!"
    print(f"VERIFIED VALID OOXML DOCX: {os.path.basename(dp)} ({os.path.getsize(dp)} bytes)")

for pp in [pdf_m, pdf_r]:
    raw = open(pp, "rb").read()
    assert raw.startswith(b"%PDF-")
    print(f"VERIFIED VALID PDF: {os.path.basename(pp)} ({len(raw)} bytes)")

assert len(errors) == 0, f"Console/Page errors: {errors}"
print("ALL MULTI-YEAR E2E CHECKS PASSED WITH 0 ERRORS!")

# Package final portable ZIP
with zipfile.ZipFile(ZIP_OUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for root, _, files in os.walk(APP_DIR):
        for fn in sorted(files):
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, APP_DIR)
            z.write(full, os.path.join("Osservatorio_Spesa_Pubblica_Italia", rel))

print(f"PACKAGED FINAL ZIP: {ZIP_OUT} ({os.path.getsize(ZIP_OUT)/(1024*1024):.2f} MB)")
