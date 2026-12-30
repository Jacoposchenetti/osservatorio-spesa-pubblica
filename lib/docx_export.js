/**
 * Pure-JS, zero-dependency, 100% offline OOXML (.docx) generator for Bilanci Comuni Italia.
 * Produces valid Microsoft Word / LibreOffice / Google Docs .docx files with styled headings,
 * KPI callout boxes, tables, and Italian UTF-8 support.
 */
(function (global) {
  'use strict';

  // ---- Minimal PKZIP (STORE) writer with CRC-32 ----
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[i] = c >>> 0;
  }
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  const encoder = new TextEncoder();

  function buildZip(entries) {
    // entries: [{ name: string, content: string | Uint8Array }]
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content;
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local file header (30 bytes + name)
      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034B50, true); // signature
      lv.setUint16(4, 20, true);         // version needed
      lv.setUint16(6, 0x0800, true);     // UTF-8 flag
      lv.setUint16(8, 0, true);          // method 0 = STORE
      lv.setUint16(10, 0, true);         // mod time
      lv.setUint16(12, 0x5993, true);    // mod date
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      // Central directory header (46 bytes + name)
      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014B50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5993, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + dataBytes.length;
    }

    const centralOffset = offset;
    let centralSize = 0;
    for (const p of centralParts) centralSize += p.length;

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, centralOffset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
  }

  // ---- OOXML helpers ----
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function pRun(text, opts = {}) {
    const rPr = [];
    if (opts.bold) rPr.push('<w:b/>');
    if (opts.italic) rPr.push('<w:i/>');
    if (opts.color) rPr.push(`<w:color w:val="${opts.color}"/>`);
    if (opts.size) rPr.push(`<w:sz w:val="${opts.size}"/><w:szCs w:val="${opts.size}"/>`);
    if (opts.font) rPr.push(`<w:rFonts w:ascii="${opts.font}" w:hAnsi="${opts.font}"/>`);
    return `<w:r>${rPr.length ? `<w:rPr>${rPr.join('')}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  }

  function pPara(runsXml, opts = {}) {
    const pPr = [];
    if (opts.spaceBefore != null || opts.spaceAfter != null) {
      pPr.push(`<w:spacing w:before="${opts.spaceBefore || 0}" w:after="${opts.spaceAfter || 100}"/>`);
    }
    if (opts.align) pPr.push(`<w:jc w:val="${opts.align}"/>`);
    if (opts.shading) pPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${opts.shading}"/>`);
    if (opts.leftBorder) {
      pPr.push(`<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="${opts.leftBorder}"/></w:pBdr>`);
      pPr.push(`<w:ind w:left="180" w:right="120"/>`);
    }
    if (opts.bottomBorder) {
      pPr.push(`<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="${opts.bottomBorder}"/></w:pBdr>`);
    }
    return `<w:p>${pPr.length ? `<w:pPr>${pPr.join('')}</w:pPr>` : ''}${runsXml}</w:p>`;
  }

  function heading(text, level = 1, opts = {}) {
    const cleanHex = (h, fb) => {
      const m = String(h || '').trim().match(/^#?([0-9a-f]{6})$/i);
      return m ? m[1].toUpperCase() : fb;
    };
    if (level === 1) {
      return pPara(
        pRun(text, { bold: true, size: 32, color: cleanHex(opts.color, '0F2942') }),
        { spaceBefore: 120, spaceAfter: 80, bottomBorder: cleanHex(opts.borderColor, '1E4E79'), align: opts.align || undefined }
      );
    }
    if (level === 2) {
      return pPara(
        pRun(text, { bold: true, size: 24, color: cleanHex(opts.color, '1E4E79') }),
        { spaceBefore: 220, spaceAfter: 80 }
      );
    }
    return pPara(pRun(text, { bold: true, size: 20, color: cleanHex(opts.color, '334155') }), { spaceBefore: 140, spaceAfter: 60 });
  }

  function callout(title, body, borderColor = '1E4E79', fill = 'F1F5F9') {
    const runs = (title ? pRun(title + ' — ', { bold: true, size: 19, color: '0F2942' }) : '') +
                 pRun(body, { size: 19, color: '1E293B' });
    return pPara(runs, { spaceBefore: 100, spaceAfter: 120, shading: fill, leftBorder: borderColor });
  }

  function makeTable(headers, rows, colWidthsTwips) {
    const tblPr = `<w:tblPr>
      <w:tblW w:w="0" w:type="auto"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
        <w:left w:val="none"/><w:right w:val="none"/><w:insideV w:val="none"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/>
        <w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>`;

    const grid = `<w:tblGrid>${colWidthsTwips.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;

    const headerRow = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${headers.map((h, i) => `
      <w:tc>
        <w:tcPr><w:tcW w:w="${colWidthsTwips[i]}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="0F2942"/></w:tcPr>
        ${pPara(pRun(h, { bold: true, size: 17, color: 'FFFFFF' }), { spaceAfter: 0 })}
      </w:tc>`).join('')}</w:tr>`;

    const bodyRows = rows.map((row, rIdx) => {
      const bg = rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';
      return `<w:tr>${row.map((cell, i) => `
        <w:tc>
          <w:tcPr><w:tcW w:w="${colWidthsTwips[i]}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${bg}"/></w:tcPr>
          ${pPara(pRun(cell, { size: 17, color: '1E293B', bold: i === 0 }), { spaceAfter: 0 })}
        </w:tc>`).join('')}</w:tr>`;
    }).join('');

    return `<w:tbl>${tblPr}${grid}${headerRow}${bodyRows}</w:tbl>`;
  }

  function dataUrlToBytes(dataUrl) {
    if (!dataUrl || typeof dataUrl !== 'string') return null;
    const m = dataUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);
    if (!m) return null;
    const ext = m[1].toLowerCase() === 'png' ? 'png' : 'jpeg';
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { ext, bytes };
  }

  function makeImagePara(rId, docPrId, widthIn, heightIn, name) {
    const cx = Math.round(widthIn * 914400);
    const cy = Math.round(heightIn * 914400);
    const safeName = esc(name || `image_${docPrId}`);
    return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="120"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${docPrId}" name="${safeName}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="${safeName}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  }

  function wrapDocx(bodyXml, landscape = false, mediaItems = []) {
    const pgSz = landscape
      ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>'
      : '<w:pgSz w:w="11906" w:h="16838"/>';

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      ${pgSz}
      <w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="500" w:footer="500" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Default Extension="jpeg" ContentType="image/jpeg"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const mediaRelsXml = mediaItems.map(m =>
      `  <Relationship Id="${m.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.filename}"/>`
    ).join('\n');
    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
${mediaRelsXml}
</Relationships>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="20"/><w:szCs w:val="20"/>
        <w:color w:val="1E293B"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>`;

    const zipEntries = [
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rels },
      { name: 'word/_rels/document.xml.rels', content: docRels },
      { name: 'word/styles.xml', content: stylesXml },
      { name: 'word/document.xml', content: documentXml }
    ];
    for (const m of mediaItems) {
      zipEntries.push({ name: `word/media/${m.filename}`, content: m.bytes });
    }
    return buildZip(zipEntries);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function fmtEur(n) {
    if (n == null || isNaN(n)) return '—';
    return '€ ' + Number(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtInt(n) {
    if (n == null || isNaN(n)) return '—';
    return Number(n).toLocaleString('it-IT');
  }

  function downloadSearchReport(opts) {
    const parts = [];
    parts.push(heading(opts.title || 'Report Audit Bilanci Comunali Italiani', 1));
    parts.push(pPara(pRun(opts.subtitle || 'Analisi SIOPE 2025–2026 (Banca d\'Italia / MEF-RGS), ANAC BDNCP, BDAP-MOP e Verifica Formale Lean 4', { italic: true, size: 19, color: '475569' }), { spaceAfter: 120 }));
    parts.push(callout('Filtri e proxy applicati', opts.filtersDesc || 'Tutti i comuni italiani', '1E4E79', 'F1F5F9'));

    if (opts.kpis && opts.kpis.length) {
      parts.push(heading('Indicatori sintetici della selezione', 2));
      const kpiRows = opts.kpis.map(k => [k.label, String(k.value), k.note || '']);
      parts.push(makeTable(['Indicatore', 'Valore', 'Dettaglio'], kpiRows, [4800, 3200, 7000]));
    }

    if (opts.rows && opts.rows.length) {
      const cap = Math.min(opts.rows.length, opts.maxRows || 100);
      parts.push(heading(`Elenco comuni estratti (primi ${cap} su ${fmtInt(opts.rows.length)})`, 2));
      const tblRows = opts.rows.slice(0, cap).map(r => [
        `${r.ente} (${r.prov})`,
        r.reg,
        fmtInt(r.pop),
        String(r.sevScore),
        r.recAny != null ? `${r.recAny}/9` : '—',
        r.l1 > 0 ? fmtEur(r.l1) : '—',
        r.nacPct != null ? r.nacPct.toFixed(1) + '%' : '—',
        r.cont25 > 0 ? fmtEur(r.cont25) : '—',
        r.flagsLabel || '—'
      ]);
      parts.push(makeTable(
        ['Comune', 'Regione', 'Abitanti', 'Grav.', 'Recid.', 'Anticip. non rest.', 'Opac. %', 'Contenziosi', 'Proxy / Note attive'],
        tblRows,
        [2500, 1550, 1000, 750, 800, 1850, 1050, 1700, 3800]
      ));
    }

    parts.push(pPara(pRun('Nota metodologica: i dati SIOPE rilevano flussi di cassa di tesoreria (anno chiuso 2025 + cronicità 2026). Art. 222 TUEL, partite di giro, opacità n.a.c. e anomalie ANAC sono riscontri diretti; art. 204 TUEL ed equilibrio corrente sono proxy di cassa. Gli outlier statistici sono piste di verifica da riscontrare sugli atti ufficiali del Comune.', { italic: true, size: 16, color: '64748B' }), { spaceBefore: 240 }));

    const blob = wrapDocx(parts.join('\n'), true);
    triggerDownload(blob, opts.filename || 'Report_Bilanci_Comuni_Italia.docx');
  }

  function downloadMunicipalityCard(m, ctx) {
    const parts = [];
    parts.push(heading(`Scheda Audit: ${m.ente} (${m.prov})`, 1));
    parts.push(pPara(pRun(`Regione: ${m.reg}  |  Abitanti: ${fmtInt(m.pop)}  |  Codice Fiscale: ${m.cf || '—'}  |  ISTAT: ${m.istat || '—'}  |  Data report: ${ctx.dateStr}`, { size: 18, color: '475569' }), { spaceAfter: 120 }));

    if (m.l2b) {
      const col = m.l2b.cat === 'confermato' ? 'DC2626' : (m.l2b.cat === 'sommerso' ? '7C3AED' : 'D97706');
      const fill = m.l2b.cat === 'confermato' ? 'FEF2F2' : (m.l2b.cat === 'sommerso' ? 'F5F3FF' : 'FFFBEB');
      parts.push(callout(`Esito Verifica Livello 2B (${m.l2b.badge})`, m.l2b.summary, col, fill));
    }

    if (m.shockText) {
      parts.push(callout('Rilevazione Salti Improvvisi (2024–2025 vs 2017–2023)', m.shockText, '0284C7', 'F0F9FF'));
    }

    if (m.userNote) {
      parts.push(callout('Note operative (Watchlist)', m.userNote, 'D97706', 'FFFBEB'));
    }

    parts.push(heading('1. Quadro sintetico SIOPE 2025 (flussi di cassa) & PCC (tempi/debiti fornitori)', 2));
    const finRows = [
      ['Entrate totali / Uscite totali', `${fmtEur(m.totE)} / ${fmtEur(m.totU)}`, `Saldo di cassa 2025: ${fmtEur(m.saldo)}`],
      ['Entrate correnti (E1+E2+E3)', fmtEur(m.eCorr), `Spese correnti U1: ${fmtEur(m.u1)} (Rimborso prestiti U4: ${fmtEur(m.u4)})`],
      ['Anticipazioni tesoreria (art. 222 TUEL)', m.l1 > 0 ? fmtEur(m.l1) + ' NON restituite' : 'Regolari (nessun residuo > € 1.000)', `Incassate E7: ${fmtEur(m.eAnt)} | Chiuse U5: ${fmtEur(m.uAnt)}`],
      ['Interessi passivi (proxy art. 204 TUEL)', `${m.intPct.toFixed(2)}% su E. correnti`, `Interessi pagati U107: ${fmtEur(m.interessi)} (soglia di legge: 10%)`],
      ['Partite di giro (E9 vs U7, D.Lgs. 118/2011)', `Scarto ${fmtEur(m.pgDiff)} (${m.pgPct.toFixed(1)}%)`, `Entrate E9: ${fmtEur(m.ePg)} | Uscite U7: ${fmtEur(m.uPg)}`],
      ['Opacità contabile SIOPE (U103 n.a.c.)', `${fmtEur(m.nac)} (${m.nacPct.toFixed(1)}% su U1)`, m.miss.length ? 'Voci essenziali a € 0: ' + m.miss.join(', ') : 'Rifiuti, Utenze e Manutenzioni regolarmente presenti'],
      ['Contenziosi e risarcimenti danni', `2025: ${fmtEur(m.cont25)} (€ ${m.contPc.toFixed(2)}/ab.)`, `Cronicità 2026: ${fmtEur(m.cont26)}`],
      ['Patrocinio legale esterno (U1030211006)', `2025: ${fmtEur(m.pat25)} (€ ${m.patPc.toFixed(2)}/ab.)`, `Cronicità 2026: ${fmtEur(m.pat26)}`],
      ['Rimborsi organi istituzionali / Eventi', `Rimborsi: ${fmtEur(m.rimbOrg)} | Eventi: ${fmtEur(m.eventi)}`, `Rifiuti 2025: ${fmtEur(m.rif)} (€ ${m.rifPc.toFixed(2)}/ab.)`]
    ];
    if (m.pccSummary) {
      finRows.push(['Tempi pagamento fornitori (MEF-RGS PCC)', m.pccSummary.tempi, m.pccSummary.tempiDet]);
      finRows.push(['Debito commerciale scaduto 31/12/2025 (PCC)', m.pccSummary.debito, m.pccSummary.debitoDet]);
    }
    parts.push(makeTable(['Indicatore', 'Valore rilevato', 'Dettaglio contabile'], finRows, [3400, 2900, 3800]));

    if (m.spendRows && m.spendRows.length) {
      parts.push(heading(`1b. Dove vanno i soldi — Scomposizione spesa SIOPE 2025 vs pari (${m.fa})`, 2));
      parts.push(makeTable(
        ['Categoria di spesa', 'Totale 2025', '€/ab.', 'vs Italia', 'vs Regione'],
        m.spendRows,
        [3300, 2000, 1500, 1650, 1650]
      ));
    }
    if (m.revRows && m.revRows.length) {
      parts.push(heading(`1c. Da dove arrivano i soldi — Entrate SIOPE 2025${m.autonText ? ' (' + m.autonText + ')' : ''}`, 2));
      parts.push(makeTable(
        ['Fonte di entrata', 'Totale 2025', '€/ab.', 'vs Italia', 'vs Regione'],
        m.revRows,
        [3300, 2000, 1500, 1650, 1650]
      ));
    }
    if (m.decSummary) {
      parts.push(callout('Stagionalità mensile 2025 (Effetto Dicembre & Storni)', m.decSummary, 'D97706', 'FFFBEB'));
    }

    parts.push(heading('2. Incrocio Livello 2A (ANAC BDNCP + BDAP-MOP Opere Pubbliche)', 2));
    const l2aRows = [
      ['Appalti ANAC BDNCP (12 mesi)', `${fmtInt(m.anacCnt)} CIG — ${fmtEur(m.anacImp)}`, m.anacLeg > 0 ? `Servizi legali CPV 791*: ${fmtEur(m.anacLeg)}` : 'Nessun appalto legale CPV 791* rilevante'],
      ['Anomalie ANAC (contratto > bilancio)', m.anacAnomCnt > 0 ? `${m.anacAnomCnt} anomalie (${fmtEur(m.anacAnomImp)})` : 'Nessuna anomalia di scala', m.anacAnomDesc || '—'],
      ['Opere pubbliche BDAP-MOP', `${fmtInt(m.bdapCnt)} opere (${fmtInt(m.bdapOpen)} aperte)`, `Finanziamenti pubblici totali: ${fmtEur(m.bdapFin)}`]
    ];
    parts.push(makeTable(['Fonte esterna', 'Sintesi', 'Dettaglio'], l2aRows, [3200, 3100, 3800]));

    if (m.historyRows && m.historyRows.length) {
      parts.push(heading('2b. Serie storica omogenea SIOPE 2017–2025 (9 anni chiusi)', 2));
      const hRows = m.historyRows.map(h => [
        String(h.y),
        fmtEur(h.totE),
        fmtEur(h.totU),
        h.l1 > 0 ? fmtEur(h.l1) : '€ 0',
        h.intPct.toFixed(1) + '%',
        h.nacPct.toFixed(1) + '%',
        h.cont > 0 ? fmtEur(h.cont) : '€ 0',
        h.pat > 0 ? fmtEur(h.pat) : '€ 0'
      ]);
      parts.push(makeTable(
        ['Anno', 'Entrate', 'Uscite', 'Anticip. scoperte', 'Int. %', 'Opac. %', 'Contenziosi', 'Patrocinio'],
        hRows,
        [800, 1550, 1550, 1550, 850, 900, 1450, 1450]
      ));
    }

    if (m.leanTheorems && m.leanTheorems.length) {
      parts.push(heading('3. Certificazione Formale Lean 4 (kernel v4.24.0, zero sorry)', 2));
      for (const th of m.leanTheorems) {
        parts.push(callout(th.name, th.stmt, '0F766E', 'F0FDFA'));
      }
    }

    parts.push(pPara(pRun('Generato da Osservatorio Spesa Pubblica Italia (SIOPE Banca d\'Italia 2017–2025 + MEF-RGS PCC + ANAC BDNCP + BDAP-MOP + Lean 4). Ogni anomalia statistica va verificata sui rendiconti ufficiali e sulle delibere del Comune.', { italic: true, size: 16, color: '64748B' }), { spaceBefore: 240 }));

    const safeName = m.ente.replace(/[^a-zA-Z0-9]+/g, '_');
    const blob = wrapDocx(parts.join('\n'), false);
    triggerDownload(blob, `Scheda_Audit_${safeName}_2025.docx`);
  }

  function downloadComparisonReport(opts) {
    const parts = [];
    parts.push(heading(opts.title || 'Confronto Bilanci Comunali', 1));
    parts.push(pPara(pRun(`Data report: ${opts.dateStr || ''}  |  Fonti: SIOPE 2017–2025, MEF-RGS PCC 2025, ANAC BDNCP, BDAP-MOP`, { italic: true, size: 18, color: '475569' }), { spaceAfter: 120 }));

    const n = opts.headers.length;
    const labelW = 3600;
    const colW = Math.floor((15000 - labelW) / Math.max(n - 1, 1));
    const widths = [labelW, ...Array(n - 1).fill(colW)];

    parts.push(heading('1. Quadro comparativo indicatori principali (2025 & PCC)', 2));
    parts.push(makeTable(opts.headers, opts.mainRows, widths));

    if (opts.spendRows && opts.spendRows.length) {
      parts.push(heading('2. Scomposizione spesa pro-capite SIOPE 2025 (€/abitante)', 2));
      parts.push(makeTable(opts.headers, opts.spendRows, widths));
    }

    parts.push(pPara(pRun('Generato da Osservatorio Spesa Pubblica Italia — Confronto affiancato (SIOPE + MEF-RGS PCC + ANAC).', { italic: true, size: 16, color: '64748B' }), { spaceBefore: 200 }));
    const blob = wrapDocx(parts.join('\n'), true);
    triggerDownload(blob, opts.filename || 'Confronto_Bilanci_Comuni.docx');
  }

  function downloadWatchlistDossier(opts) {
    const parts = [];
    parts.push(heading(opts.title || 'Dossier Watchlist Bilanci Comunali', 1));
    parts.push(pPara(pRun(`Comuni nel dossier: ${opts.items.length}  |  Data generazione: ${opts.dateStr || ''}  |  Fonti: SIOPE 2017–2025, MEF-RGS PCC 2025, ANAC, BDAP-MOP, Lean 4`, { italic: true, size: 18, color: '475569' }), { spaceAfter: 140 }));

    const sumRows = opts.items.map(it => [
      `${it.ente} (${it.sigla})`,
      it.reg,
      fmtInt(it.pop),
      `${it.recAny}/9`,
      it.l1 > 0 ? fmtEur(it.l1) : '€ 0',
      it.tmrTxt,
      it.debTxt,
      it.nacPct.toFixed(1) + '%'
    ]);
    parts.push(heading('Quadro riepilogativo dei comuni selezionati', 2));
    parts.push(makeTable(
      ['Comune', 'Regione', 'Abitanti', 'Recid.', 'Anticip. L1', 'Ritardo PCC', 'Debito PCC', 'Opacità'],
      sumRows,
      [2800, 1750, 1100, 900, 2100, 1450, 2200, 1200]
    ));

    parts.push(heading('Schede sintetiche e note operative', 2));
    for (const it of opts.items) {
      parts.push(heading(`${it.ente} (${it.prov}, ${it.reg}) — ${fmtInt(it.pop)} ab.`, 3));
      parts.push(pPara(pRun(`CF: ${it.cf || '—'} · ISTAT: ${it.ist} · Recidiva 2017–25: ${it.recAny}/9 anni · Anticipazioni L1: ${fmtEur(it.l1)} · PCC 2025: ${it.tmrTxt} / Debito scaduto ${it.debTxt} · Opacità n.a.c.: ${it.nacPct.toFixed(1)}% · Contenziosi 2025: ${fmtEur(it.cont25)}`, { size: 18, color: '334155' })));
      if (it.shockText) {
        parts.push(callout('Salto improvviso 2024–2025', it.shockText, '0284C7', 'F0F9FF'));
      }
      if (it.l2bSummary) {
        parts.push(callout(`Esito Livello 2B (${it.l2bBadge})`, it.l2bSummary, 'DC2626', 'FEF2F2'));
      }
      if (it.note) {
        parts.push(callout('Note operative', it.note, 'D97706', 'FFFBEB'));
      }
    }

    const safeTitle = (opts.title || 'Dossier_Watchlist').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 40);
    const blob = wrapDocx(parts.join('\n'), false);
    triggerDownload(blob, `${safeTitle}.docx`);
  }

  function downloadProcurementReport(opts) {
    const parts = [];
    parts.push(heading(opts.title || 'Osservatorio Spesa Pubblica Italia — Report Statistico ANAC BDNCP', 1));
    parts.push(pPara(pRun(`Generato il ${opts.dateStr || ''}  |  Fonte: ANAC BDNCP Open Data 2025–2026 (CC BY 4.0) — CIG, Aggiudicazioni, Aggiudicatari, Varianti`, { italic: true, size: 18, color: '475569' }), { spaceAfter: 100 }));
    if (opts.filtersDesc) {
      parts.push(callout('Vista e filtri applicati', opts.filtersDesc, '1E4E79', 'F1F5F9'));
    }
    const cap = Math.min(opts.rows.length, opts.maxRows || 120);
    parts.push(heading(`Risultati estratti (primi ${cap} su ${fmtInt(opts.rows.length)})`, 2));
    parts.push(makeTable(opts.headers, opts.rows.slice(0, cap), opts.widths));
    parts.push(pPara(pRun('Nota metodologica: i red flag (affidamenti diretti ripetuti sopra soglia annua, offerente unico, concentrazione fornitori, somma urgenza, varianti, bandi lampo) sono indicatori statistici di rischio elaborati su dati ufficiali ANAC BDNCP. Ogni segnalazione va riscontrata sulle determine di affidamento e sui documenti di gara ufficiali dell\'ente.', { italic: true, size: 16, color: '64748B' }), { spaceBefore: 200 }));
    const blob = wrapDocx(parts.join('\n'), true);
    triggerDownload(blob, opts.filename || 'Radar_Appalti_ANAC_Italia.docx');
  }

  function downloadCustomReport(report) {
    const parts = [];
    const mediaItems = [];
    let imgCounter = 0;
    const isLandscape = report.orientation === 'landscape';
    const maxWIn = isLandscape ? 10.2 : 6.7;
    const totalTwips = isLandscape ? 15000 : 10100;

    const rSt = report.style || {};
    parts.push(heading(report.title || 'Report Personalizzato — Osservatorio Spesa Pubblica Italia', 1, {
      color: rSt.titleColor,
      borderColor: rSt.accentColor || rSt.titleColor,
      align: rSt.titleAlign === 'center' ? 'center' : undefined,
    }));
    if (report.subtitle) {
      parts.push(pPara(pRun(report.subtitle, { bold: true, size: 22, color: '334155' }), { spaceBefore: 40, spaceAfter: 80 }));
    }
    const statusMap = { bozza: 'BOZZA REDAZIONALE', verifica: 'IN VERIFICA LEGALE', pronto: 'PRONTO PER PUBBLICAZIONE' };
    const metaLine = [
      report.status && statusMap[report.status] ? `Stato: ${statusMap[report.status]}` : '',
      report.author ? `Autore: ${report.author}` : '',
      report.dateStr ? `Data: ${report.dateStr}` : '',
      `Parti incluse: ${(report.blocks || []).length}`,
      'Osservatorio Spesa Pubblica Italia'
    ].filter(Boolean).join('  |  ');
    parts.push(pPara(pRun(metaLine, { italic: true, size: 17, color: '475569' }), { spaceAfter: 140 }));

    if (report.summary && report.summary.trim()) {
      parts.push(callout('Sintesi introduttiva', report.summary.trim(), '1E4E79', 'F1F5F9'));
    }

    for (let bi = 0; bi < (report.blocks || []).length; bi++) {
      const b = report.blocks[bi];
      const numPrefix = `${bi + 1}. `;
      const bSt = b.style || {};
      parts.push(heading(`${numPrefix}${b.title || 'Sezione'}`, 2, { color: bSt.titleColor || rSt.headingColor || rSt.accentColor }));

      if (b.badge || b.filtersDesc) {
        const meta = [b.badge ? `[${b.badge}]` : '', b.filtersDesc || ''].filter(Boolean).join(' · ');
        parts.push(pPara(pRun(meta, { italic: true, size: 17, color: '475569' }), { spaceAfter: 80 }));
      }

      if (b.kpis && b.kpis.length) {
        const kpiText = b.kpis.map(k => `${k.label}: ${k.value}`).join('   ·   ');
        parts.push(callout('Indicatori chiave', kpiText, '0284C7', 'F0F9FF'));
      }

      if (b.imageDataUrl) {
        const parsed = dataUrlToBytes(b.imageDataUrl);
        if (parsed) {
          imgCounter += 1;
          const rId = `rIdImg${imgCounter}`;
          const filename = `image${imgCounter}.${parsed.ext}`;
          mediaItems.push({ rId, filename, bytes: parsed.bytes });
          const aspect = b.imgAspect && b.imgAspect > 0.3 && b.imgAspect < 4 ? b.imgAspect : (1600 / 1040);
          let wIn = Math.min(maxWIn, b.kind === 'map' ? 5.6 : maxWIn);
          let hIn = wIn / aspect;
          const maxHIn = isLandscape ? 5.6 : 6.4;
          if (hIn > maxHIn) { hIn = maxHIn; wIn = hIn * aspect; }
          parts.push(makeImagePara(rId, imgCounter, wIn, hIn, b.title || filename));
        }
      }

      if (b.headers && b.headers.length && b.rows && b.rows.length) {
        const cap = Math.min(b.rows.length, b.maxRows || 30);
        const cols = b.headers.length;
        // Weight first column slightly wider if >= 4 columns
        const widths = [];
        if (cols >= 4) {
          const w0 = Math.round(totalTwips * 0.25);
          const rest = Math.round((totalTwips - w0) / (cols - 1));
          widths.push(w0);
          for (let c = 1; c < cols; c++) widths.push(rest);
        } else {
          const w = Math.round(totalTwips / cols);
          for (let c = 0; c < cols; c++) widths.push(w);
        }
        const safeRows = b.rows.slice(0, cap).map(r => b.headers.map((_, idx) => String(r[idx] == null ? '' : r[idx])));
        parts.push(makeTable(b.headers.map(String), safeRows, widths));
        if (b.rows.length > cap) {
          parts.push(pPara(pRun(`Mostrate le prime ${cap} righe su ${fmtInt(b.rows.length)} catturate nel blocco.`, { italic: true, size: 16, color: '64748B' }), { spaceBefore: 60, spaceAfter: 80 }));
        }
      }

      if (b.note && b.note.trim()) {
        if (b.kind === 'text') {
          for (const line of b.note.trim().split(/\n+/)) {
            parts.push(pPara(pRun(line, { size: 20, color: '1E293B' }), { spaceBefore: 40, spaceAfter: 100 }));
          }
        } else {
          parts.push(callout('Commento / Analisi', b.note.trim(), 'D97706', 'FFFBEB'));
        }
      }

      if (b.source || b.filtersDesc) {
        const provTxt = [
          b.source ? `Fonte ufficiale: ${b.source}` : '',
          b.filtersDesc ? `Perimetro / Filtri: ${b.filtersDesc}` : ''
        ].filter(Boolean).join('  |  ');
        parts.push(pPara(pRun(provTxt, { italic: true, size: 15, color: '64748B' }), { spaceBefore: 40, spaceAfter: 140 }));
      }
    }

    // Legal & Editorial Verification Appendix (for newsroom / legal desk fact-checking)
    const inferPrimaryPortal = (srcStr) => {
      const s = String(srcStr || '').toLowerCase();
      const urls = [];
      if (s.includes('anac') || s.includes('bdncp')) urls.push('https://dati.anticorruzione.it/opendata');
      if (s.includes('siope')) urls.push('https://www.siope.it/');
      if (s.includes('pcc') || s.includes('mef') || s.includes('tusp')) urls.push('https://www.rgs.mef.gov.it/');
      if (s.includes('lea') || s.includes('salute')) urls.push('https://www.salute.gov.it/');
      if (s.includes('tar') || s.includes('openga') || s.includes('giustizia')) urls.push('https://openga.giustizia-amministrativa.it/');
      if (s.includes('ted')) urls.push('https://ted.europa.eu/');
      if (s.includes('normattiva') || s.includes('manovr') || s.includes('bilancio')) urls.push('https://www.normattiva.it/');
      if (s.includes('partiti') || s.includes('3/2019') || s.includes('parlamento')) urls.push('https://parlamento19.camera.it/');
      if (s.includes('agcm')) urls.push('https://www.agcm.it/');
      if (s.includes('opensanctions') || s.includes('edes')) urls.push('https://www.opensanctions.org/');
      if (s.includes('mur') || s.includes('universit')) urls.push('https://bandi.mur.gov.it/');
      if (s.includes('interno') || s.includes('dait') || s.includes('143')) urls.push('https://dait.interno.gov.it/');
      return urls.length ? urls.join(' · ') : 'https://www.dati.gov.it/';
    };

    if (report.blocks && report.blocks.length) {
      parts.push(heading('Appendice di Verifica Redazionale & Legale (Fonti Primarie)', 2));
      const vRows = report.blocks.map((b, i) => [
        `Parte ${i + 1}`,
        b.title || 'Sezione',
        b.source || 'Open Data ufficiali PA',
        b.filtersDesc || '—',
        inferPrimaryPortal(b.source)
      ]);
      const vw = isLandscape ? [1200, 3100, 3200, 3900, 3600] : [900, 2100, 2200, 2600, 2300];
      parts.push(makeTable(['Parte', 'Sezione', 'Fonte Ufficiale', 'Filtri / Perimetro', 'Portale Verifica Atti'], vRows, vw));
      parts.push(callout(
        'Garanzia GDPR 0-PF & Clausola di Verifica Giornalistica',
        'I dati elaborati derivano esclusivamente da banche dati pubbliche istituzionali (persone giuridiche / P.IVA e amministrazioni pubbliche; 0 codici fiscali di persone fisiche). Gli indicatori di rischio (RF1–RF6, punteggi statistici, incroci) hanno natura descrittiva e non costituiscono accertamenti di illeciti: prima della pubblicazione verificare sempre gli atti originali tramite CIG, CF/P.IVA, numero di sentenza o comma di legge.',
        '0F766E', 'F0FDFA'
      ));
    }

    if (report.footerNote && report.footerNote.trim()) {
      parts.push(heading('Nota metodologica e fonti', 2));
      parts.push(pPara(pRun(report.footerNote.trim(), { italic: true, size: 17, color: '475569' }), { spaceBefore: 60, spaceAfter: 100 }));
    }

    const safeTitle = (report.title || 'Report_Osservatorio').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'Report_Osservatorio';
    const blob = wrapDocx(parts.join('\n'), isLandscape, mediaItems);
    triggerDownload(blob, `${safeTitle}.docx`);
  }

  function downloadFoiaLetter(opts) {
    const parts = [];
    parts.push(heading('ISTANZA DI ACCESSO CIVICO GENERALIZZATO (FOIA)', 1));
    parts.push(pPara(pRun('ai sensi dell\'art. 5, comma 2, del D.Lgs. 14 marzo 2013, n. 33 (e s.m.i.)', { italic: true, size: 19, color: '475569' }), { spaceAfter: 160 }));
    if (opts.ente || opts.pec) {
      parts.push(callout(
        'Destinatario istituzionale (IndicePA)',
        `${opts.ente || ''}${opts.cf ? ' — CF: ' + opts.cf : ''}${opts.pec ? '\nPEC ufficiale: ' + opts.pec : ''}${opts.addr ? '\nSede: ' + opts.addr : ''}`,
        '0B1F3A', 'F1F5F9'
      ));
    }
    if (opts.subject) {
      parts.push(pPara(pRun(`OGGETTO: ${opts.subject}`, { bold: true, size: 21, color: '0B1F3A' }), { spaceBefore: 120, spaceAfter: 140 }));
    }
    for (const para of String(opts.bodyText || '').split(/\r?\n/)) {
      if (!para.trim()) {
        parts.push(pPara(pRun(' ', { size: 16 }), { spaceAfter: 40 }));
      } else {
        const isHead = /^(Spett\.le|Al |Alla |Premesso|CHIEDE|Documenti|Modalit|Si ricorda|Distinti|Luogo)/i.test(para.trim());
        parts.push(pPara(pRun(para, { bold: isHead, size: 20, color: '1E293B' }), { spaceBefore: isHead ? 80 : 20, spaceAfter: 60 }));
      }
    }
    parts.push(pPara(pRun('Bozza generata client-side da Osservatorio Spesa Pubblica Italia su Open Data pubblici (ANAC BDNCP, SIOPE, MEF, IndicePA). Verificare e completare i propri dati anagrafici prima dell\'invio via PEC.', { italic: true, size: 15, color: '64748B' }), { spaceBefore: 200 }));
    const safeName = (opts.filename || 'Istanza_FOIA').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 52);
    const blob = wrapDocx(parts.join('\n'), false);
    triggerDownload(blob, `${safeName}.docx`);
  }

  global.DocxExport = { downloadSearchReport, downloadMunicipalityCard, downloadComparisonReport, downloadWatchlistDossier, downloadProcurementReport, downloadCustomReport, downloadFoiaLetter };
})(window);
