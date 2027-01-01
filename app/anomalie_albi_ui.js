/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — Modulo Unificato:
 *  1) Radar "Top Anomalie Incrociate Italia" (5 Piste) + Grafo Visivo "Follow the Money"
 *  2) Motore Universale Albi Pretori & Determine (7.896/7.896 Comuni)
 *  3) Scheda Comune Drawer Card (Albo Pretorio + ISPRA IdroGEO)
 *  4) Export Editoriale HD (PNG 3x / SVG) per Grafi & Grafici
 *  5) Connettore B2B Client-Side BYOK Registro Imprese (Openapi.com)
 * GDPR 0-CF16 / 0 persone fisiche garantito a monte.
 * ============================================================================ */
(function () {
  'use strict';

  const LS_BYOK_KEY = 'osp_byok_openapi_key_v1';
  const LS_BYOK_ENV = 'osp_byok_openapi_env_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInt(n) {
    return Math.round(Number(n) || 0).toLocaleString('it-IT');
  }

  function fmtEur(n) {
    const v = Number(n) || 0;
    if (!v) return '—';
    if (Math.abs(v) >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (Math.abs(v) >= 1e6) return '€ ' + (v / 1e6).toFixed(2).replace('.', ',') + ' M';
    if (Math.abs(v) >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return '€ ' + v.toFixed(0);
  }

  function toastMsg(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
    else console.info('[OSS]', msg);
  }

  function triggerDownload(blob, filename) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 400);
  }

  // ==========================================================================
  // 1) EXPORT HD (PNG 3x + SVG con intestazione editoriale & footer fonti)
  // ==========================================================================
  function exportSvgAsSvg(svgEl, title, source, filename) {
    if (!svgEl) return;
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const vb = (svgEl.getAttribute('viewBox') || '0 0 920 460').split(/\s+/).map(Number);
    const w = vb[2] || 920, h = vb[3] || 460;
    const padTop = 54, padBot = 34;
    const wrap = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + padTop + padBot}" width="${w}" height="${h + padTop + padBot}" style="background:#ffffff;font-family:Inter,system-ui,-apple-system,sans-serif;">
      <rect width="100%" height="100%" fill="#ffffff"/>
      <text x="20" y="26" font-size="16" font-weight="800" fill="#0f172a">${esc(title || 'Osservatorio Spesa Pubblica Italia')}</text>
      <text x="20" y="44" font-size="11" fill="#64748b">Grafo relazioni multi-archivio · Solo Persone Giuridiche (GDPR 0-CF16)</text>
      <g transform="translate(0,${padTop})">${clone.innerHTML}</g>
      <line x1="20" y1="${h + padTop + 8}" x2="${w - 20}" y2="${h + padTop + 8}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="20" y="${h + padTop + 24}" font-size="10.5" fill="#64748b">Fonte: ${esc(source || 'Osservatorio Spesa Pubblica Italia — Open Data Ufficiali')} · ${new Date().toISOString().slice(0, 10)}</text>
    </svg>`;
    const blob = new Blob([wrap], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, (filename || 'osservatorio_grafo') + '.svg');
    toastMsg('Esportato SVG vettoriale ad alta definizione.');
  }

  function exportSvgAsPngHD(svgEl, title, source, filename, scale) {
    if (!svgEl) return;
    const sc = scale || 3;
    const vb = (svgEl.getAttribute('viewBox') || '0 0 920 460').split(/\s+/).map(Number);
    const w = vb[2] || 920, h = vb[3] || 460;
    const padTop = 58, padBot = 36;
    const totH = h + padTop + padBot;
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${totH}" width="${w * sc}" height="${totH * sc}" style="font-family:Inter,system-ui,-apple-system,sans-serif;">
      <rect width="100%" height="100%" fill="#ffffff"/>
      <text x="20" y="28" font-size="16" font-weight="800" fill="#0f172a">${esc(title || 'Osservatorio Spesa Pubblica Italia')}</text>
      <text x="20" y="46" font-size="11" fill="#64748b">Osservatorio Spesa Pubblica Italia · Solo Persone Giuridiche (GDPR 0-CF16)</text>
      <g transform="translate(0,${padTop})">${clone.innerHTML}</g>
      <line x1="20" y1="${h + padTop + 8}" x2="${w - 20}" y2="${h + padTop + 8}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="20" y="${h + padTop + 25}" font-size="10.5" fill="#64748b">Fonte: ${esc(source || 'Banche Dati Istituzionali Open Data')} · ${new Date().toISOString().slice(0, 10)}</text>
    </svg>`;
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w * sc;
      c.height = totH * sc;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((pngBlob) => {
        if (pngBlob) {
          triggerDownload(pngBlob, (filename || 'osservatorio_infografica_hd') + '.png');
          toastMsg(`Esportato PNG HD (${sc}×) pronto per stampa e social.`);
        }
      }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toastMsg('Impossibile convertire in PNG.'); };
    img.src = url;
  }

  function exportCanvasAsPngHD(canvasEl, title, source, filename) {
    if (!canvasEl) return;
    const padX = 28, padTop = 60, padBot = 36;
    const w = Math.max(canvasEl.width, 900);
    const ratio = w / Math.max(1, canvasEl.width);
    const ch = Math.round(canvasEl.height * ratio);
    const out = document.createElement('canvas');
    out.width = w + padX * 2;
    out.height = ch + padTop + padBot;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 20px Inter, system-ui, sans-serif';
    ctx.fillText(title || 'Osservatorio Spesa Pubblica Italia', padX, 30);
    ctx.fillStyle = '#64748b';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.fillText('Infografica HD · Open Data Ufficiali (GDPR 0-CF16)', padX, 48);
    ctx.drawImage(canvasEl, padX, padTop, w, ch);
    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(padX, padTop + ch + 8);
    ctx.lineTo(out.width - padX, padTop + ch + 8);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.fillText(`Fonte: ${source || 'Osservatorio Spesa Pubblica Italia'} · ${new Date().toISOString().slice(0, 10)}`, padX, padTop + ch + 25);
    out.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, (filename || 'osservatorio_chart_hd') + '.png');
        toastMsg('Esportato grafico PNG HD con testata e fonte.');
      }
    }, 'image/png');
  }

  window.OSS_EXPORT_HD = { exportSvgAsSvg, exportSvgAsPngHD, exportCanvasAsPngHD };

  // ==========================================================================
  // 2) RADAR "TOP ANOMALIE INCROCIATE ITALIA" + GRAFO "FOLLOW THE MONEY"
  // ==========================================================================
  const anomState = {
    track: 'p4', // p4 | p1 | p2 | p3 | p5 | graph
    q: '',
    selectedHubIdx: 0,
  };

  function buildFollowTheMoneySvg(hub) {
    if (!hub) return '<div style="padding:20px;color:#64748b;">Seleziona un soggetto dall\'elenco per generare il grafo.</div>';
    const cx = 480, cy = 238;
    const spokes = [];
    if (hub.anacEur > 0) spokes.push({ label: 'Appalti ANAC (10a)', val: fmtEur(hub.anacEur), color: '#1d4ed8', bg: '#eff6ff', stroke: '#93c5fd', badge: 'ANAC' });
    if (hub.ftsEur > 0) spokes.push({ label: 'Fondi UE Diretti (FTS)', val: fmtEur(hub.ftsEur), color: '#0f766e', bg: '#f0fdfa', stroke: '#5eead4', badge: 'UE FTS' });
    if (hub.inEuLobby) spokes.push({ label: 'Lobbying UE Bruxelles', val: hub.euLobbyEur > 0 ? fmtEur(hub.euLobbyEur) + '/anno' : 'Iscritto TR UE', extra: hub.epBadges > 0 ? `${hub.epBadges} pass PE` : '', color: '#7c3aed', bg: '#f5f3ff', stroke: '#c4b5fd', badge: 'LOBBY UE' });
    if (hub.inCamLobby) spokes.push({ label: 'Lobbying Camera IT', val: 'Rappresentante Interessi', color: '#4338ca', bg: '#eef2ff', stroke: '#a5b4fc', badge: 'CAMERA' });
    if (hub.donEur > 0) spokes.push({ label: 'Donazioni Partiti (L.3/19)', val: fmtEur(hub.donEur), color: '#be123c', bg: '#fff1f2', stroke: '#fda4af', badge: 'PARTITI' });
    if (hub.ldbEur > 0) spokes.push({ label: 'Legge Bilancio / Manovra', val: fmtEur(hub.ldbEur), color: '#b45309', bg: '#fffbeb', stroke: '#fcd34d', badge: 'MANOVRA' });
    if (hub.agcmSanzEur > 0) spokes.push({ label: 'Sanzioni Antitrust AGCM', val: fmtEur(hub.agcmSanzEur), color: '#dc2626', bg: '#fef2f2', stroke: '#fca5a5', badge: 'AGCM' });

    const n = Math.max(1, spokes.length);
    const rx = 355, ry = 176;
    let edgesSvg = '';
    let nodesSvg = '';

    spokes.forEach((sp, i) => {
      const ang = (-Math.PI / 2) + (i * 2 * Math.PI / n);
      const nx = Math.round(cx + rx * Math.cos(ang));
      const ny = Math.round(cy + ry * Math.sin(ang));
      const mx = Math.round(cx + (nx - cx) * 0.62);
      const my = Math.round(cy + (ny - cy) * 0.56);
      const pillW = Math.max(96, Math.min(148, sp.val.length * 6.5 + 22));
      edgesSvg += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${sp.stroke}" stroke-width="3" stroke-dasharray="5,3"/>`;
      edgesSvg += `<rect x="${Math.round(mx - pillW / 2)}" y="${my - 11}" width="${Math.round(pillW)}" height="22" rx="11" fill="#ffffff" stroke="${sp.stroke}" stroke-width="1.2"/>`;
      edgesSvg += `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${sp.color}">${esc(sp.val)}</text>`;

      const bw = 186, bh = sp.extra ? 58 : 48;
      nodesSvg += `<g transform="translate(${nx - bw / 2},${ny - bh / 2})">
        <rect width="${bw}" height="${bh}" rx="10" fill="${sp.bg}" stroke="${sp.stroke}" stroke-width="1.6"/>
        <text x="12" y="18" font-size="9.5" font-weight="800" fill="${sp.color}" letter-spacing="0.04em">${esc(sp.badge)}</text>
        <text x="12" y="34" font-size="12" font-weight="700" fill="#0f172a">${esc(sp.label)}</text>
        ${sp.extra ? `<text x="12" y="49" font-size="10.5" font-weight="600" fill="#475569">${esc(sp.extra)}</text>` : ''}
      </g>`;
    });

    const centerName = (hub.nome || '').length > 34 ? hub.nome.slice(0, 32) + '…' : (hub.nome || '');
    const centerSvg = `<g transform="translate(${cx - 122},${cy - 40})">
      <rect width="244" height="80" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2.4"/>
      <text x="122" y="23" text-anchor="middle" font-size="10" font-weight="800" fill="#38bdf8" letter-spacing="0.06em">SOGGETTO UNIFICATO (${hub.nSources} ARCHIVI)</text>
      <text x="122" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">${esc(centerName)}</text>
      <text x="122" y="64" text-anchor="middle" font-size="10.5" fill="#cbd5e1">${hub.cf ? 'P.IVA / CF: ' + esc(hub.cf) : 'Persona Giuridica · Score ' + hub.score}</text>
    </g>`;

    return `<svg id="ftm-graph-svg" viewBox="0 0 960 476" style="width:100%;height:auto;max-height:480px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;display:block;">
      ${edgesSvg}
      ${nodesSvg}
      ${centerSvg}
    </svg>`;
  }

  function renderAnomalieRadar(container) {
    if (!container) return;
    const D = window.ANOMALIE_INCROCIATE_DATA;
    if (!D) {
      container.innerHTML = `<div class="card"><div class="card-title">Radar Anomalie Incrociate non caricato</div><div class="card-sub">Rigenerare con <code>python build_anomalie_incrociate.py</code>.</div></div>`;
      return;
    }
    const m = D.meta || {};
    const hubs = D.graphHubs || [];
    const curHub = hubs[anomState.selectedHubIdx] || hubs[0] || null;
    const qNorm = (anomState.q || '').trim().toLowerCase();

    const filterList = (arr, fieldsFn) => {
      if (!qNorm) return arr || [];
      return (arr || []).filter(r => fieldsFn(r).toLowerCase().includes(qNorm));
    };

    const tabs = [
      { id: 'p4', label: `Triangolo Lobby × Fondi × Partiti (${m.p4Count || 0})` },
      { id: 'graph', label: `Grafo "Follow the Money" (${hubs.length} Hub)` },
      { id: 'p1', label: `Sanzionati × ANAC (${m.p1Count || 0})` },
      { id: 'p2', label: `Neo-ETS / € 0 5×1000 (${m.p2Count || 0})` },
      { id: 'p3', label: `Partecipate Critiche × PerlaPA (${m.p3Count || 0})` },
      { id: 'p5', label: `Comuni Multi-Rischio (${m.p5Count || 0})` },
    ];

    let bodyHtml = '';

    if (anomState.track === 'graph') {
      const hubOpts = hubs.map((h, i) => `<option value="${i}" ${i === anomState.selectedHubIdx ? 'selected' : ''}>${esc(h.nome)} (${h.nSources} archivi · ${fmtEur(h.anacEur + h.ftsEur)})</option>`).join('');
      bodyHtml = `
        <div class="card" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
            <div style="flex:1;min-width:260px;">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#1d4ed8;letter-spacing:.04em;">Entity Resolution Multi-Archivio · Solo Persone Giuridiche</div>
              <select id="ftm-hub-sel" style="margin-top:4px;width:100%;max-width:520px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;font-weight:700;color:#0f172a;background:#fff;">${hubOpts}</select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="ftm-btn-png">↓ PNG HD (3×)</button>
              <button type="button" class="btn btn-outline btn-sm" id="ftm-btn-svg">↓ SVG Vettoriale</button>
              ${curHub && curHub.cf ? `<button type="button" class="btn btn-outline btn-sm" id="ftm-btn-byok" style="border-color:#7c3aed;color:#6d28d9;font-weight:700;">🏢 Visura BYOK</button>` : ''}
              <button type="button" class="btn btn-sm rep-tb-ai-btn" id="ftm-btn-ai">✦ Analizza Hub con AI</button>
            </div>
          </div>
          ${buildFollowTheMoneySvg(curHub)}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:#475569;">
            <span><strong>Archivi collegati:</strong> ${(curHub && curHub.sources || []).map(s => `<span class="badge" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;">${esc(s)}</span>`).join(' ')}</span>
          </div>
        </div>
      `;
    } else if (anomState.track === 'p4') {
      const rows = filterList(D.triangoloLobbyFondi, r => `${r.nome} ${r.cf} ${(r.sources || []).join(' ')}`);
      bodyHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Soggetti unificati (Entity Resolution per P.IVA/denominazione) presenti simultaneamente in <strong>2–6 archivi</strong> (Appalti ANAC, Fondi UE FTS, Lobbying Camera, Lobbying UE Bruxelles, Donazioni Partiti L. 3/2019, Manovre, Sanzioni AGCM). Clicca <strong>Grafo</strong> per visualizzare i flussi.</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Soggetto (Persona Giuridica)</th><th>Archivi</th><th>Appalti ANAC</th><th>Fondi UE FTS</th><th>Lobby UE / Pass PE</th><th>Donazioni Partiti</th><th>Azioni</th></tr></thead>
              <tbody>
                ${rows.slice(0, 80).map((r) => {
                  const hIdx = hubs.findIndex(h => h.nome === r.nome);
                  return `<tr>
                    <td><strong>${esc(r.nome)}</strong>${r.cf ? `<div style="font-size:11px;color:#64748b;font-family:monospace;">P.IVA ${esc(r.cf)}</div>` : ''}</td>
                    <td><span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:${r.nSources >= 4 ? '#fee2e2' : '#eff6ff'};color:${r.nSources >= 4 ? '#b91c1c' : '#1d4ed8'};">${r.nSources} fonti</span><div style="font-size:10.5px;color:#64748b;margin-top:2px;">${esc((r.sources || []).join(' · '))}</div></td>
                    <td style="font-weight:700;color:#1d4ed8;">${fmtEur(r.anacEur)}</td>
                    <td style="font-weight:700;color:#0f766e;">${fmtEur(r.ftsEur)}</td>
                    <td>${r.inEuLobby ? `${fmtEur(r.euLobbyEur)}/a${r.epBadges ? ` · <strong>${r.epBadges} PE</strong>` : ''}` : (r.inCamLobby ? 'Camera IT' : '—')}</td>
                    <td style="font-weight:700;color:#be123c;">${fmtEur(r.donEur)}</td>
                    <td style="white-space:nowrap;">
                      ${hIdx >= 0 ? `<button type="button" class="btn btn-outline btn-sm ftm-open-graph" data-hidx="${hIdx}">Grafo</button>` : ''}
                      <button type="button" class="btn btn-outline btn-sm ftm-search-aleph" data-q="${esc(r.cf || r.nome)}">Archivi</button>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (anomState.track === 'p1') {
      const rows = filterList(D.sanzionatiAnac, r => `${r.nome} ${r.cf} ${r.auth} ${r.detail}`);
      bodyHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Società con <strong>Sanzioni AGCM, Banca d'Italia (AML/Vigilanza), CONSOB o Rating di Legalità Revocato/Sospeso</strong> incrociate con gli appalti pubblici ANAC 2017–2026.</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Impresa / Intermediario (PG)</th><th>Autorità &amp; Segnale</th><th>Dettaglio Provvedimento</th><th>Sanzione (€)</th><th>Appalti ANAC</th><th>Azioni</th></tr></thead>
              <tbody>
                ${rows.slice(0, 80).map(r => `<tr>
                  <td><strong>${esc(r.nome)}</strong>${r.cf ? `<div style="font-size:11px;color:#64748b;font-family:monospace;">P.IVA ${esc(r.cf)}</div>` : ''}</td>
                  <td><span style="padding:2px 7px;border-radius:999px;font-size:11px;font-weight:700;background:#fef2f2;color:#b91c1c;">${esc(r.auth)}</span></td>
                  <td style="font-size:12px;color:#334155;">${esc(r.detail)}</td>
                  <td style="font-weight:700;color:#b91c1c;">${fmtEur(r.sanzEur)}</td>
                  <td style="font-weight:700;color:#1d4ed8;">${fmtEur(r.anacEur)}${r.anacCnt ? ` <span style="font-size:11px;color:#64748b;">(${fmtInt(r.anacCnt)} CIG)</span>` : ''}</td>
                  <td><button type="button" class="btn btn-outline btn-sm ftm-search-aleph" data-q="${esc(r.cf || r.nome)}">Dossier</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (anomState.track === 'p2') {
      const rows = filterList(D.neoEtsSproporzione, r => `${r.nome} ${r.cf} ${r.fonte} ${(r.flags || []).join(' ')}`);
      bodyHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Enti del Terzo Settore / Fondazioni destinatari di fondi diretti in <strong>Legge di Bilancio / Tesoretto</strong> con iscrizione <strong>Neo-ETS RUNTS</strong>, <strong>€ 0 nel 5×1000</strong> o sproporzione estrema tra stanziamento parlamentare e firme spontanee dei cittadini.</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Ente / Fondazione</th><th>Fonte Parlamentare</th><th>Stanziamento (€)</th><th>5×1000 AdE</th><th>Segnali Forensi</th><th>Azioni</th></tr></thead>
              <tbody>
                ${rows.slice(0, 80).map(r => `<tr>
                  <td><strong>${esc(r.nome)}</strong>${r.cf ? `<div style="font-size:11px;color:#64748b;font-family:monospace;">CF ${esc(r.cf)}</div>` : ''}</td>
                  <td style="font-size:12px;">${esc(r.fonte)}</td>
                  <td style="font-weight:700;color:#b45309;">${fmtEur(r.grantEur)}</td>
                  <td>${r.eur5x1000 > 0 ? fmtEur(r.eur5x1000) + (r.ratio5 ? ` <strong style="color:#b91c1c;">(${r.ratio5}×)</strong>` : '') : '<strong style="color:#b91c1c;">€ 0</strong>'}</td>
                  <td>${(r.flags || []).map(f => `<span style="display:inline-block;margin:1px 3px 1px 0;padding:2px 6px;border-radius:999px;font-size:10.5px;font-weight:700;background:#fff7ed;color:#c2410c;border:1px solid #fed7aa;">${esc(f)}</span>`).join('')}</td>
                  <td><button type="button" class="btn btn-outline btn-sm ftm-search-aleph" data-q="${esc(r.cf || r.nome)}">Verifica</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (anomState.track === 'p3') {
      const rows = filterList(D.partecipateCritiche, r => `${r.nome} ${r.cf} ${r.reg} ${r.topSocio}`);
      bodyHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Società partecipate pubbliche (MEF TUSP) con <strong>perdite croniche, 0 dipendenti o CdA > addetti</strong> incrociate con appalti ANAC e consulenze esterne PerlaPA.</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Società Partecipata</th><th>Regione &amp; Socio</th><th>Addetti / CdA</th><th>Anni Perdita</th><th>Appalti ANAC</th><th>Segnali TUSP</th></tr></thead>
              <tbody>
                ${rows.slice(0, 80).map(r => `<tr>
                  <td><strong>${esc(r.nome)}</strong>${r.cf ? `<div style="font-size:11px;color:#64748b;font-family:monospace;">CF ${esc(r.cf)}</div>` : ''}</td>
                  <td style="font-size:12px;">${esc(r.reg)}<div style="font-size:11px;color:#64748b;">${esc(r.topSocio)}</div></td>
                  <td>${r.addetti != null ? fmtInt(r.addetti) : '—'} / ${r.amm != null ? fmtInt(r.amm) : '—'}</td>
                  <td style="font-weight:700;color:${r.lossYrs >= 4 ? '#b91c1c' : '#334155'};">${r.lossYrs || 0} / 5</td>
                  <td style="font-weight:700;color:#1d4ed8;">${fmtEur(r.anacEur)}</td>
                  <td>${(r.flags || []).map(f => `<span style="display:inline-block;margin:1px 3px 1px 0;padding:2px 6px;border-radius:999px;font-size:10.5px;font-weight:700;background:#fef2f2;color:#b91c1c;">${esc(f)}</span>`).join('')}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (anomState.track === 'p5') {
      const rows = filterList(D.comuniMultiRischio, r => `${r.comune} ${r.prov} ${r.reg} ${(r.flags || []).join(' ')}`);
      bodyHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Comuni con <strong>convergenza multi-rischio</strong>: scioglimenti ripetuti per mafia (Art. 143 TUEL), dissesto finanziario OSL, beni confiscati ANBSC, contenzioso TAR antimafia ed esposizione idrogeologica ISPRA IdroGEO. Clicca per aprire la Scheda Comune completa.</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Comune</th><th>Art. 143</th><th>Beni ANBSC</th><th>TAR Antimafia</th><th>Segnali Convergenti</th><th>Scheda</th></tr></thead>
              <tbody>
                ${rows.slice(0, 80).map(r => `<tr>
                  <td><strong>${esc(r.comune)}</strong> (${esc(r.prov)})<div style="font-size:11px;color:#64748b;">${esc(r.reg)}</div></td>
                  <td style="font-weight:800;color:#b91c1c;">${r.cnt143}× <span style="font-size:11px;font-weight:400;color:#64748b;">(${(r.years || []).join(', ')})</span></td>
                  <td>${r.beniTot ? `<strong>${fmtInt(r.beniTot)}</strong>${r.destPct != null ? ` (${r.destPct}% dest.)` : ''}` : '—'}</td>
                  <td>${r.tarAntim ? `<strong>${fmtInt(r.tarAntim)}</strong>` : '—'}</td>
                  <td>${(r.flags || []).map(f => `<span style="display:inline-block;margin:1px 3px 1px 0;padding:2px 6px;border-radius:999px;font-size:10.5px;font-weight:700;background:#fff1f2;color:#be123c;border:1px solid #fecdd3;">${esc(f)}</span>`).join('')}</td>
                  <td>${r.cid ? `<button type="button" class="btn btn-outline btn-sm ftm-open-comune" data-cid="${esc(r.cid)}">Apri Comune →</button>` : '—'}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-lbl">Segnali Incrociati Totali</div><div class="kpi-val" style="color:#0f172a;">${fmtInt(m.totalSignals)}</div><div class="kpi-sub">Entity Resolution su 45+ archivi (0-PF)</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Hub Triangolo Lobby × Fondi</div><div class="kpi-val" style="color:#1d4ed8;">${fmtInt(m.p4Count)}</div><div class="kpi-sub">Presenti in 2–6 banche dati contemporaneamente</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Sanzionati × ANAC / Vigilanza</div><div class="kpi-val" style="color:#b91c1c;">${fmtInt(m.p1Count)}</div><div class="kpi-sub">AGCM, Banca d'Italia AML, CONSOB, Rating rev.</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Neo-ETS / € 0 5×1000 &amp; Comuni</div><div class="kpi-val" style="color:#b45309;">${fmtInt((m.p2Count || 0) + (m.p5Count || 0))}</div><div class="kpi-sub">${fmtInt(m.p2Count)} enti Manovra · ${fmtInt(m.p5Count)} Comuni Multi-Rischio</div></div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${tabs.map(t => `<button type="button" class="btn btn-sm ${anomState.track === t.id ? 'btn-primary' : 'btn-outline'} anom-tab-btn" data-tr="${t.id}">${esc(t.label)}</button>`).join('')}
        </div>
        ${anomState.track !== 'graph' ? `<input type="text" id="anom-search-in" value="${esc(anomState.q)}" placeholder="Filtra ente, società, P.IVA, comune..." style="padding:7px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;min-width:240px;" />` : ''}
      </div>

      ${bodyHtml}
    `;

    container.querySelectorAll('.anom-tab-btn').forEach(b => {
      b.onclick = () => { anomState.track = b.dataset.tr; renderAnomalieRadar(container); };
    });
    const sin = container.querySelector('#anom-search-in');
    if (sin) {
      let tm = null;
      sin.oninput = () => {
        clearTimeout(tm);
        anomState.q = sin.value;
        tm = setTimeout(() => renderAnomalieRadar(container), 180);
      };
    }
    const sel = container.querySelector('#ftm-hub-sel');
    if (sel) sel.onchange = () => { anomState.selectedHubIdx = Number(sel.value) || 0; renderAnomalieRadar(container); };
    const bPng = container.querySelector('#ftm-btn-png');
    if (bPng && curHub) bPng.onclick = () => exportSvgAsPngHD(container.querySelector('#ftm-graph-svg'), `Follow the Money — ${curHub.nome}`, 'ANAC · UE FTS · Lobbying Camera & UE · Donazioni L.3/19 · AGCM', 'grafo_follow_the_money', 3);
    const bSvg = container.querySelector('#ftm-btn-svg');
    if (bSvg && curHub) bSvg.onclick = () => exportSvgAsSvg(container.querySelector('#ftm-graph-svg'), `Follow the Money — ${curHub.nome}`, 'ANAC · UE FTS · Lobbying Camera & UE · Donazioni L.3/19 · AGCM', 'grafo_follow_the_money');
    const bByok = container.querySelector('#ftm-btn-byok');
    if (bByok && curHub && curHub.cf) bByok.onclick = () => openByokModal(curHub.cf, curHub.nome);
    const bAi = container.querySelector('#ftm-btn-ai');
    if (bAi && curHub) bAi.onclick = () => {
      const pr = `Analizza il soggetto multi-archivio "${curHub.nome}"${curHub.cf ? ' (P.IVA ' + curHub.cf + ')' : ''}: presente in ${curHub.nSources} archivi (${(curHub.sources || []).join(', ')}), Appalti ANAC ${fmtEur(curHub.anacEur)}, Fondi UE FTS ${fmtEur(curHub.ftsEur)}, Donazioni Partiti ${fmtEur(curHub.donEur)}, Lobbying UE ${fmtEur(curHub.euLobbyEur)}/anno (${curHub.epBadges} pass PE). Riassumi i possibili spunti giornalistici e le verifiche documentali da fare.`;
      if (window.OSS_AGENT && window.OSS_AGENT.ask) window.OSS_AGENT.ask(pr);
      else if (window.OSS_AGENT && window.OSS_AGENT.open) window.OSS_AGENT.open(pr);
    };
    container.querySelectorAll('.ftm-open-graph').forEach(b => {
      b.onclick = () => { anomState.selectedHubIdx = Number(b.dataset.hidx) || 0; anomState.track = 'graph'; renderAnomalieRadar(container); };
    });
    container.querySelectorAll('.ftm-search-aleph').forEach(b => {
      b.onclick = () => {
        if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) window.ALEPH_SEARCH.open(b.dataset.q);
      };
    });
    container.querySelectorAll('.ftm-open-comune').forEach(b => {
      b.onclick = () => {
        if (window.OSS_API && window.OSS_API.openDrawerById) window.OSS_API.openDrawerById(b.dataset.cid);
        else if (typeof window.openDrawer === 'function') window.openDrawer(b.dataset.cid);
      };
    });
  }

  // ==========================================================================
  // 3) MOTORE UNIVERSALE ALBI PRETORI & DETERMINE (7.896/7.896 COMUNI)
  // ==========================================================================
  const albiState = {
    mode: 'dir', // dir | acts
    q: '',
    reg: '',
    onlyRss: false,
    customKw: '',
    selectedCom: null,
    dirRes: null,
    actsRes: null,
    loading: false,
  };

  function buildSiteSearchUrl(domain, queryExpr) {
    if (!domain) return '';
    return 'https://www.google.com/search?q=' + encodeURIComponent(`site:${domain} ${queryExpr}`);
  }

  function buildFoiaAlboMailto(c) {
    const subj = `Istanza di Accesso Civico Generalizzato (Art. 5 c. 2 D.Lgs. 33/2013) — Determine e Atti Albo Pretorio ${c.com}`;
    const body = `Spett.le Comune di ${c.com} (${c.prov}),\n\nAi sensi dell'art. 5, comma 2, del D.Lgs. 33/2013 (FOIA), si richiede l'ostensione in formato aperto (PDF/CSV) dell'elenco delle determinazioni a contrarre, degli affidamenti diretti e delle delibere di Giunta/Consiglio adottate negli ultimi 12 mesi in materia di appalti, incarichi, contributi e concessioni, con indicazione di CIG/CUP, oggetto, importo e soggetto beneficiario (Persone Giuridiche).\n\nDistinti saluti.`;
    return `mailto:${encodeURIComponent(c.pec || '')}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  }

  async function renderAlbiPretori(container) {
    if (!container) return;
    const S = window.ALBI_PRETORI_DATA || {};
    const m = S.meta || {};
    const regs = ['ABRUZZO','BASILICATA','CALABRIA','CAMPANIA','EMILIA-ROMAGNA','FRIULI-VENEZIA GIULIA','LAZIO','LIGURIA','LOMBARDIA','MARCHE','MOLISE','PIEMONTE','PUGLIA','SARDEGNA','SICILIA','TOSCANA','TRENTINO-ALTO ADIGE','UMBRIA','VALLE D\'AOSTA','VENETO'];

    if (!albiState.dirRes && window.FULL_ARCHIVES && window.FULL_ARCHIVES.searchAlbiDir) {
      albiState.loading = true;
      albiState.dirRes = await window.FULL_ARCHIVES.searchAlbiDir(albiState.q, { reg: albiState.reg, onlyRss: albiState.onlyRss, limit: 40 }).catch(() => ({ total: 0, rows: [] }));
      albiState.loading = false;
    }
    if (albiState.mode === 'acts' && !albiState.actsRes && window.FULL_ARCHIVES && window.FULL_ARCHIVES.searchAlbiPretori) {
      albiState.actsRes = await window.FULL_ARCHIVES.searchAlbiPretori(albiState.q, { limit: 80 }).catch(() => ({ total: 0, rows: [] }));
    }

    const selC = albiState.selectedCom;
    const selCardHtml = selC ? `
      <div class="card" style="padding:16px;margin-bottom:14px;border:2px solid #0284c7;background:#f0f9ff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:11px;font-weight:800;color:#0369a1;text-transform:uppercase;letter-spacing:.04em;">Cruscotto Albo Pretorio &amp; Determine · Comune Selezionato</div>
            <h3 style="margin:3px 0 2px;font-size:18px;color:#0f172a;">${esc(selC.com)} (${esc(selC.prov)}) — ${esc(selC.reg)}</h3>
            <div style="font-size:12px;color:#475569;">
              Dominio ufficiale: <code>${esc(selC.domain || 'n.d.')}</code>
              ${selC.cms ? ` · CMS AT: <strong>${esc(selC.cms)}</strong>` : ''}
              ${selC.nDocs ? ` · <strong>${fmtInt(selC.nDocs)}</strong> atti AT già indicizzati` : ''}
              ${selC.hasRss ? ` · <span style="padding:1px 6px;border-radius:999px;background:#dcfce7;color:#15803d;font-weight:700;">AlboPOP RSS Live</span>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${selC.alboUrl ? `<a href="${esc(selC.alboUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="text-decoration:none;">Apri Albo Pretorio Online ↗</a>` : ''}
            ${selC.atUrl ? `<a href="${esc(selC.atUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">Amministrazione Trasparente ↗</a>` : ''}
            ${selC.pec ? `<a href="${esc(buildFoiaAlboMailto(selC))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;border-color:#0f766e;color:#0f766e;font-weight:700;">✉ Istanza FOIA PEC</a>` : ''}
            ${selC.cid ? `<button type="button" class="btn btn-outline btn-sm" id="albi-open-drawer" style="background:#fff;">Scheda Bilancio →</button>` : ''}
          </div>
        </div>
        ${selC.domain ? `
          <div style="margin-top:12px;padding-top:10px;border-top:1px solid #bae6fd;">
            <div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:7px;">Ricerca Mirata Istantanea dentro Determine, Delibere &amp; PDF del sito <code>${esc(selC.domain)}</code> (1 clic):</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
              <a target="_blank" rel="noopener" href="${esc(buildSiteSearchUrl(selC.domain, '("determina a contrarre" OR "affidamento diretto" OR "CIG") filetype:pdf'))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">📄 Determine &amp; Affidamenti (PDF) ↗</a>
              <a target="_blank" rel="noopener" href="${esc(buildSiteSearchUrl(selC.domain, '("delibera di giunta" OR "delibera di consiglio")'))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">🏛 Delibere Giunta/Consiglio ↗</a>
              <a target="_blank" rel="noopener" href="${esc(buildSiteSearchUrl(selC.domain, '("variante in corso" OR "somma urgenza" OR "subappalto")'))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">🚧 Varianti &amp; Somme Urgenze ↗</a>
              <a target="_blank" rel="noopener" href="${esc(buildSiteSearchUrl(selC.domain, '("concessione" OR "chiosco" OR "demanio" OR "locazione")'))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">🏖 Concessioni &amp; Demanio ↗</a>
              <a target="_blank" rel="noopener" href="${esc(buildSiteSearchUrl(selC.domain, '("contributo" OR "sovvenzione" OR "associazione" OR "patrocinio")'))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">🤝 Contributi &amp; Associazioni ↗</a>
              <a target="_blank" rel="noopener" href="${esc(buildSiteSearchUrl(selC.domain, '("incarico" OR "consulenza" OR "avvocato" OR "legale")'))}" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;">⚖️ Consulenze &amp; Legali ↗</a>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <input type="text" id="albi-custom-kw" value="${esc(albiState.customKw)}" placeholder="Parola chiave libera (es. nome azienda, via, mensa, asfalto, P.IVA)..." style="flex:1;min-width:240px;padding:7px 10px;border:1px solid #93c5fd;border-radius:7px;font-size:12.5px;background:#fff;" />
              <button type="button" class="btn btn-primary btn-sm" id="albi-custom-go">Cerca su ${esc(selC.domain)} ↗</button>
            </div>
          </div>
        ` : ''}
      </div>
    ` : '';

    let tableHtml = '';
    if (albiState.mode === 'dir') {
      const rows = (albiState.dirRes && albiState.dirRes.rows) || [];
      tableHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:8px;">Trovati <strong>${fmtInt(albiState.dirRes ? albiState.dirRes.total : 0)}</strong> Comuni su <strong>7.896</strong> mappati. Clicca una riga per aprire il cruscotto di ricerca mirata Determine/Delibere/PDF e il FOIA PEC.</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Comune</th><th>Regione</th><th>Dominio &amp; CMS AT</th><th>Albo / RSS</th><th>Atti AT</th><th>Azione</th></tr></thead>
              <tbody>
                ${rows.map((r, i) => `<tr class="uni-row-click albi-pick-row" data-idx="${i}">
                  <td><strong>${esc(r.com)}</strong> (${esc(r.prov)})<div style="font-size:11px;color:#64748b;font-family:monospace;">CF ${esc(r.cf || '—')}</div></td>
                  <td style="font-size:12px;">${esc(r.reg)}</td>
                  <td style="font-size:12px;"><code>${esc(r.domain || '—')}</code>${r.cms ? `<div style="font-size:11px;color:#0f766e;">${esc(r.cms)}</div>` : ''}</td>
                  <td>${r.hasRss ? '<span style="padding:2px 7px;border-radius:999px;font-size:11px;font-weight:700;background:#dcfce7;color:#15803d;">AlboPOP RSS</span>' : (r.alboUrl ? '<span style="font-size:11.5px;color:#0369a1;">Albo Online</span>' : '—')}</td>
                  <td>${r.nDocs ? fmtInt(r.nDocs) : '—'}</td>
                  <td><button type="button" class="btn btn-outline btn-sm albi-pick-btn" data-idx="${i}">Apri Albo →</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      const rows = (albiState.actsRes && albiState.actsRes.rows) || [];
      tableHtml = `
        <div class="card" style="padding:14px;">
          <div style="font-size:12px;color:#475569;margin-bottom:8px;">Trovati <strong>${fmtInt(albiState.actsRes ? albiState.actsRes.total : 0)}</strong> atti pubblici di spesa su <strong>${fmtInt(m.actsIndexed || 8570)}</strong> indicizzati (AlboPOP RSS live + Amministrazione Trasparente Art. 26/30 · GDPR 0-PF).</div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Data</th><th>Fonte</th><th>Comune</th><th>Oggetto Atto / Determina</th><th>Link</th></tr></thead>
              <tbody>
                ${rows.map(r => `<tr>
                  <td style="white-space:nowrap;font-size:12px;">${esc(r.dt)}</td>
                  <td><span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;background:${String(r.src).includes('RSS') ? '#dcfce7' : '#eff6ff'};color:${String(r.src).includes('RSS') ? '#15803d' : '#1d4ed8'};">${esc(r.src)}</span></td>
                  <td style="font-size:12px;"><strong>${esc(r.com)}</strong>${r.prov ? ` (${esc(r.prov)})` : ''}</td>
                  <td style="font-size:12.5px;color:#0f172a;">${esc(r.tit)}</td>
                  <td>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;">Atto ↗</a>` : '—'}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-lbl">Comuni Mappati</div><div class="kpi-val" style="color:#0f172a;">${fmtInt(m.comuniTotal || 7896)}</div><div class="kpi-sub">100% d'Italia · ${fmtInt(m.withOfficialSite || 7882)} siti ufficiali IndicePA</div></div>
        <div class="kpi-card"><div class="kpi-lbl">CMS &amp; Amm. Trasparente</div><div class="kpi-val" style="color:#0f766e;">${fmtInt(m.withCmsMapped || 4120)}</div><div class="kpi-sub">Halley, Designers Italia, ISWeb, DigitalPA, Maggioli</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Feed AlboPOP 2.0</div><div class="kpi-val" style="color:#15803d;">${fmtInt(m.withAlbopop || 252)}</div><div class="kpi-sub">${fmtInt(m.liveRssFeedsOk || 91)} feed RSS live · ${fmtInt(m.liveRssActs || 800)} determine fresche</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Atti Indicizzati Full-Text</div><div class="kpi-val" style="color:#1d4ed8;">${fmtInt(m.actsIndexed || 8570)}</div><div class="kpi-sub">Solo atti di spesa pubblica · GDPR 0-PF / 0-CF16</div></div>
      </div>

      ${selCardHtml}

      <div class="card" style="padding:12px 14px;margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-sm ${albiState.mode === 'dir' ? 'btn-primary' : 'btn-outline'} albi-mode-btn" data-m="dir">Directory 7.896 Comuni</button>
          <button type="button" class="btn btn-sm ${albiState.mode === 'acts' ? 'btn-primary' : 'btn-outline'} albi-mode-btn" data-m="acts">Atti Indicizzati Live (${fmtInt(m.actsIndexed || 8570)})</button>
        </div>
        <input type="text" id="albi-q-in" value="${esc(albiState.q)}" placeholder="${albiState.mode === 'dir' ? 'Cerca qualsiasi Comune italiano (es. Milano, Campora, Frascati, Halley)...' : 'Cerca parola chiave negli atti (es. asfalto, mensa, PNRR, affidamento)...'}" style="flex:1;min-width:240px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;" />
        ${albiState.mode === 'dir' ? `
          <select id="albi-reg-sel" style="padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;">
            <option value="">Tutte le 20 Regioni</option>
            ${regs.map(rg => `<option value="${esc(rg)}" ${albiState.reg === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
          </select>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;cursor:pointer;">
            <input type="checkbox" id="albi-rss-chk" ${albiState.onlyRss ? 'checked' : ''} /> Solo AlboPOP RSS
          </label>
        ` : ''}
        <button type="button" class="btn btn-primary btn-sm" id="albi-search-btn">Cerca</button>
      </div>

      ${tableHtml}
    `;

    const runSearch = async () => {
      if (albiState.mode === 'dir') {
        albiState.dirRes = await window.FULL_ARCHIVES.searchAlbiDir(albiState.q, { reg: albiState.reg, onlyRss: albiState.onlyRss, limit: 40 });
      } else {
        albiState.actsRes = await window.FULL_ARCHIVES.searchAlbiPretori(albiState.q, { limit: 80 });
      }
      renderAlbiPretori(container);
    };

    container.querySelectorAll('.albi-mode-btn').forEach(b => {
      b.onclick = () => { albiState.mode = b.dataset.m; runSearch(); };
    });
    const qIn = container.querySelector('#albi-q-in');
    if (qIn) {
      qIn.onkeydown = (e) => { if (e.key === 'Enter') { albiState.q = qIn.value; runSearch(); } };
      qIn.oninput = () => { albiState.q = qIn.value; };
    }
    const rSel = container.querySelector('#albi-reg-sel');
    if (rSel) rSel.onchange = () => { albiState.reg = rSel.value; runSearch(); };
    const rssChk = container.querySelector('#albi-rss-chk');
    if (rssChk) rssChk.onchange = () => { albiState.onlyRss = rssChk.checked; runSearch(); };
    const sBtn = container.querySelector('#albi-search-btn');
    if (sBtn) sBtn.onclick = () => { if (qIn) albiState.q = qIn.value; runSearch(); };

    const rows = (albiState.dirRes && albiState.dirRes.rows) || [];
    container.querySelectorAll('.albi-pick-row, .albi-pick-btn').forEach(el => {
      el.onclick = (e) => {
        e.stopPropagation();
        const r = rows[Number(el.dataset.idx)];
        if (r) { albiState.selectedCom = r; renderAlbiPretori(container); }
      };
    });
    const kwIn = container.querySelector('#albi-custom-kw');
    const kwGo = container.querySelector('#albi-custom-go');
    if (kwIn && kwGo && selC && selC.domain) {
      kwIn.oninput = () => { albiState.customKw = kwIn.value; };
      const go = () => {
        const kw = (kwIn.value || '').trim();
        if (!kw) return toastMsg('Inserisci una parola chiave da cercare nel sito del Comune.');
        window.open(buildSiteSearchUrl(selC.domain, kw), '_blank', 'noopener');
      };
      kwGo.onclick = go;
      kwIn.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    const drBtn = container.querySelector('#albi-open-drawer');
    if (drBtn && selC && selC.cid) drBtn.onclick = () => {
      if (window.OSS_API && window.OSS_API.openDrawerById) window.OSS_API.openDrawerById(selC.cid);
      else if (typeof window.openDrawer === 'function') window.openDrawer(selC.cid);
    };
  }

  // ==========================================================================
  // 4) SCHEDA COMUNE DRAWER INJECTION (ALBO PRETORIO + ISPRA IDROGEO)
  // ==========================================================================
  async function injectComuneDrawerCard(c, bodyEl) {
    if (!c || !bodyEl || !window.FULL_ARCHIVES) return;
    let slot = bodyEl.querySelector('#dr-albo-idrogeo-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'dr-albo-idrogeo-slot';
      slot.style.cssText = 'margin:12px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;';
      const firstChild = bodyEl.firstElementChild;
      if (firstChild && firstChild.nextElementSibling) bodyEl.insertBefore(slot, firstChild.nextElementSibling);
      else bodyEl.appendChild(slot);
    }
    slot.innerHTML = `<div style="padding:10px;border:1px dashed #cbd5e1;border-radius:10px;font-size:12px;color:#64748b;">Caricamento Albo Pretorio &amp; Rischio Idrogeologico ISPRA IdroGEO…</div>`;
    const [albo, idro] = await Promise.all([
      window.FULL_ARCHIVES.getAlboByCid(c.id, c.cf).catch(() => null),
      window.FULL_ARCHIVES.getIdrogeoByCid(c.id).catch(() => null),
    ]);
    const alboCard = albo ? `
      <div style="border:1px solid #bae6fd;background:#f0f9ff;border-radius:10px;padding:11px 13px;">
        <div style="font-size:10.5px;font-weight:800;color:#0369a1;text-transform:uppercase;letter-spacing:.04em;">Albo Pretorio &amp; Determine (${esc(albo.cms || 'Portale Comune')})</div>
        <div style="font-size:12px;color:#334155;margin:4px 0 8px;">Dominio: <code>${esc(albo.domain || 'n.d.')}</code>${albo.hasRss ? ' · <strong style="color:#15803d;">RSS AlboPOP</strong>' : ''}${albo.nDocs ? ` · ${fmtInt(albo.nDocs)} atti AT` : ''}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${albo.alboUrl ? `<a href="${esc(albo.alboUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="text-decoration:none;font-size:11.5px;padding:4px 8px;">Albo Online ↗</a>` : ''}
          ${albo.atUrl ? `<a href="${esc(albo.atUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;font-size:11.5px;padding:4px 8px;">Amm. Trasp. ↗</a>` : ''}
          ${albo.domain ? `<a href="${esc(buildSiteSearchUrl(albo.domain, '("determina a contrarre" OR "affidamento diretto") filetype:pdf'))}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;font-size:11.5px;padding:4px 8px;">Determine PDF ↗</a>` : ''}
          ${albo.domain ? `<a href="${esc(buildSiteSearchUrl(albo.domain, '("delibera di giunta" OR "delibera di consiglio")'))}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;background:#fff;font-size:11.5px;padding:4px 8px;">Delibere ↗</a>` : ''}
        </div>
      </div>
    ` : '';

    const idroCard = idro ? `
      <div style="border:1px solid ${idro.expPct >= 25 ? '#fecaca' : '#cbd5e1'};background:${idro.expPct >= 25 ? '#fef2f2' : '#f8fafc'};border-radius:10px;padding:11px 13px;">
        <div style="font-size:10.5px;font-weight:800;color:${idro.expPct >= 25 ? '#b91c1c' : '#334155'};text-transform:uppercase;letter-spacing:.04em;">Rischio Idrogeologico (ISPRA IdroGEO)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;font-size:12px;">
          <div><div style="color:#64748b;font-size:10.5px;">FRANE P3+P4</div><strong>${idro.frP34Pct}% sup.</strong> · ${fmtInt(idro.frPop)} ab.</div>
          <div><div style="color:#64748b;font-size:10.5px;">ALLUVIONI P2 (MEDIA)</div><strong>${idro.allP2Pct}% sup.</strong> · ${fmtInt(idro.allPopP2)} ab.</div>
        </div>
        <div style="font-size:11px;color:#475569;margin-top:6px;">Popolazione esposta stimata: <strong>${idro.expPct}%</strong> · Edifici: ${fmtInt(idro.frEd + idro.allEdP2)} · <a href="https://idrogeo.isprambiente.it/" target="_blank" rel="noopener">Fonte ISPRA ↗</a></div>
      </div>
    ` : '';

    slot.innerHTML = alboCard + idroCard;
    if (!slot.innerHTML.trim()) slot.remove();
  }

  // ==========================================================================
  // 5) CONNETTORE B2B BYOK REGISTRO IMPRESE (OPENAPI.COM — 100% CLIENT-SIDE)
  // ==========================================================================
  function openByokModal(prefillPiva, prefillName) {
    let bd = document.getElementById('oss-byok-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'oss-byok-bd';
      bd.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);z-index:9980;display:none;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(2px);';
      bd.innerHTML = `<div id="oss-byok-card" role="dialog" aria-modal="true" style="width:min(680px,96vw);max-height:90vh;overflow-y:auto;background:#fff;border-radius:14px;box-shadow:0 20px 60px rgba(15,23,42,0.3);padding:20px;"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) bd.style.display = 'none'; });
      document.body.appendChild(bd);
    }
    const card = bd.querySelector('#oss-byok-card');
    const savedKey = sessionStorage.getItem(LS_BYOK_KEY) || '';
    const savedEnv = sessionStorage.getItem(LS_BYOK_ENV) || 'prod';

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:14px;">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6d28d9;text-transform:uppercase;letter-spacing:.05em;">Connettore B2B Opzionale · 100% Client-Side (BYOK)</div>
          <h3 style="margin:3px 0 0;font-size:18px;color:#0f172a;">Registro Imprese &amp; Visura Camerale Live (Openapi.com)</h3>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="byok-close">✕</button>
      </div>
      <div style="font-size:12.5px;color:#334155;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:9px;padding:10px 12px;margin-bottom:12px;line-height:1.5;">
        <strong>Privacy &amp; Architettura Zero-Server:</strong> l'Osservatorio resta pubblico con <strong>0 persone fisiche</strong>. Se la tua redazione o studio ha un abbonamento proprio a <a href="https://openapi.com/" target="_blank" rel="noopener">Openapi.com (Company IT)</a>, puoi incollare qui il tuo Bearer Token: le chiamate partono <strong>direttamente dal tuo browser</strong> verso Openapi.com e la chiave viene salvata solo in <code>sessionStorage</code> locale (mai inviata a server esterni).
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
        <div>
          <label style="font-size:11.5px;font-weight:700;color:#334155;display:block;margin-bottom:4px;">P.IVA / Codice Fiscale Impresa (11 cifre)</label>
          <input type="text" id="byok-piva" value="${esc(prefillPiva || '')}" placeholder="Es. 00818570012" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-family:monospace;font-size:13px;" />
          ${prefillName ? `<div style="font-size:11px;color:#64748b;margin-top:3px;">Soggetto: ${esc(prefillName)}</div>` : ''}
        </div>
        <div>
          <label style="font-size:11.5px;font-weight:700;color:#334155;display:block;margin-bottom:4px;">Ambiente Openapi.com</label>
          <select id="byok-env" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;">
            <option value="prod" ${savedEnv === 'prod' ? 'selected' : ''}>Produzione (company.openapi.com)</option>
            <option value="sandbox" ${savedEnv === 'sandbox' ? 'selected' : ''}>Sandbox Test (test.company.openapi.com)</option>
          </select>
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label style="font-size:11.5px;font-weight:700;color:#334155;display:block;margin-bottom:4px;">Bearer API Token personale (salvato solo in sessione browser)</label>
        <input type="password" id="byok-token" value="${esc(savedKey)}" placeholder="Incolla il tuo Bearer Token Openapi.com..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-family:monospace;font-size:12.5px;" />
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button type="button" class="btn btn-primary btn-sm" id="byok-run">Interroga Registro Imprese (IT-advanced) →</button>
        <button type="button" class="btn btn-outline btn-sm" id="byok-clear">Cancella token dalla sessione</button>
        <a href="https://www.registroimprese.it/" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;">Apri RegistroImprese.it ↗</a>
      </div>
      <div id="byok-out" style="font-size:12.5px;color:#334155;"></div>
    `;

    bd.style.display = 'flex';
    card.querySelector('#byok-close').onclick = () => { bd.style.display = 'none'; };
    card.querySelector('#byok-clear').onclick = () => {
      sessionStorage.removeItem(LS_BYOK_KEY);
      card.querySelector('#byok-token').value = '';
      toastMsg('Token rimosso dalla sessione locale.');
    };
    card.querySelector('#byok-run').onclick = async () => {
      const piva = (card.querySelector('#byok-piva').value || '').replace(/\D/g, '');
      const tok = (card.querySelector('#byok-token').value || '').trim();
      const env = card.querySelector('#byok-env').value;
      const out = card.querySelector('#byok-out');
      if (!/^\d{11}$/.test(piva)) {
        out.innerHTML = `<div style="padding:9px;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;color:#b91c1c;">Inserisci una Partita IVA / CF impresa valido a 11 cifre.</div>`;
        return;
      }
      if (!tok) {
        out.innerHTML = `<div style="padding:9px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;color:#92400e;">Incolla prima il tuo Bearer Token personale Openapi.com (o apri il portale ufficiale RegistroImprese.it).</div>`;
        return;
      }
      sessionStorage.setItem(LS_BYOK_KEY, tok);
      sessionStorage.setItem(LS_BYOK_ENV, env);
      out.innerHTML = `<div style="padding:10px;color:#475569;">Interrogazione live in corso su <code>${env === 'sandbox' ? 'test.company.openapi.com' : 'company.openapi.com'}</code>…</div>`;
      try {
        const host = env === 'sandbox' ? 'https://test.company.openapi.com' : 'https://company.openapi.com';
        const resp = await fetch(`${host}/IT-advanced/${piva}`, {
          headers: { Authorization: `Bearer ${tok}`, Accept: 'application/json' },
        });
        const j = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(j.message || j.error || `HTTP ${resp.status}`);
        const d = (Array.isArray(j.data) ? j.data[0] : j.data) || j;
        out.innerHTML = `
          <div style="border:1px solid #bbf7d0;background:#f0fdf4;border-radius:10px;padding:12px;">
            <div style="font-weight:800;font-size:14px;color:#0f172a;margin-bottom:6px;">${esc(d.companyName || d.denominazione || prefillName || piva)}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;">
              <div><strong>Stato attività:</strong> ${esc(d.activityStatus || d.stato || '—')}</div>
              <div><strong>PEC Camerale:</strong> <code>${esc(d.pec || '—')}</code></div>
              <div><strong>Codice ATECO:</strong> ${esc((d.atecoClassification && d.atecoClassification.ateco && d.atecoClassification.ateco.code) || d.ateco || '—')}</div>
              <div><strong>Capitale / Fatturato:</strong> ${d.balanceSheets && d.balanceSheets.last ? fmtEur(d.balanceSheets.last.turnover) : '—'}</div>
            </div>
            <details style="margin-top:8px;"><summary style="cursor:pointer;font-weight:700;font-size:11.5px;color:#0f766e;">Vedi risposta JSON completa (solo in RAM)</summary><pre style="max-height:220px;overflow:auto;background:#fff;padding:8px;border-radius:6px;font-size:11px;margin-top:6px;">${esc(JSON.stringify(d, null, 2))}</pre></details>
          </div>
        `;
      } catch (err) {
        out.innerHTML = `<div style="padding:10px;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;color:#b91c1c;"><strong>Errore connessione Openapi.com:</strong> ${esc(err.message || err)}. Verifica il token o le impostazioni CORS del piano API.</div>`;
      }
    };
  }

  window.OSS_BYOK_IMPRESE = { openModal: openByokModal };

  window.ANOMALIE_ALBI_UI = {
    renderAnomalieRadar,
    renderAlbiPretori,
    injectComuneDrawerCard,
    openByokModal,
  };
})();
