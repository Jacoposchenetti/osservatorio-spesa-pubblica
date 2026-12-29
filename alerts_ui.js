/* ============================================================================
 * Centro Alert, Watchlist & Stato Aggiornamento Automatico (CI GitHub Actions)
 * - 100% browser-side (localStorage), GDPR 0-PF / 0-CF16
 * - Monitoraggio personalizzato di Comuni, Regioni, Imprese (P.IVA) e Parole Chiave
 *   su tutti gli eventi ufficiali (AGCM, TAR/CdS, Art. 143 TUEL, RNA Ad-Hoc, Manovra)
 * ============================================================================ */
(function () {
  'use strict';

  const LS_WATCH = 'osp_alert_watchlist_v1';
  const LS_SEEN = 'osp_alert_seen_v1';

  const PRESETS = [
    { term: 'consip', label: 'Consip & Gare Centrali' },
    { term: 'antimafia', label: 'Interdittive Antimafia & Art. 143' },
    { term: 'sanit', label: 'Sanità, ASL & Farmaci' },
    { term: 'demanio', label: 'Demanio & Balneari' },
    { term: 'pnrr', label: 'Fondi PNRR & Revoche' },
  ];

  let hooksRef = {};
  let modalEl = null;
  let activeTab = 'feed'; // watch | feed | status
  let filterSrc = '';
  let filterSev = '';
  let filterQ = '';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('it-IT'); }

  function loadWatch() {
    try {
      const raw = localStorage.getItem(LS_WATCH);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) {}
    return [];
  }

  function saveWatch(arr) {
    try { localStorage.setItem(LS_WATCH, JSON.stringify(arr)); } catch (_) {}
    updateBadge();
  }

  function loadSeen() {
    try {
      const raw = localStorage.getItem(LS_SEEN);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveSeen(setObj) {
    try { localStorage.setItem(LS_SEEN, JSON.stringify(Array.from(setObj).slice(-600))); } catch (_) {}
    updateBadge();
  }

  function normTerm(t) { return String(t || '').trim().toLowerCase(); }

  function isWatched(term) {
    const nt = normTerm(term);
    if (!nt) return false;
    return loadWatch().some(w => normTerm(w.term) === nt);
  }

  function toggleWatch(term, label) {
    const nt = normTerm(term);
    if (!nt) return false;
    const list = loadWatch();
    const idx = list.findIndex(w => normTerm(w.term) === nt);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({ term: nt, label: String(label || term).trim().slice(0, 60), addedAt: new Date().toISOString().slice(0, 10) });
      added = true;
    }
    saveWatch(list);
    return added;
  }

  function getEvents() {
    return (window.CHANGELOG_ALERTS_DATA && window.CHANGELOG_ALERTS_DATA.events) || [];
  }

  function matchWatchlist(events, watchList) {
    if (!watchList.length) return [];
    const terms = watchList.map(w => normTerm(w.term)).filter(Boolean);
    return events.filter(ev => {
      const hay = `${ev.title} ${ev.detail} ${ev.reg || ''} ${ev.src} ${(ev.tags || []).join(' ')}`.toLowerCase();
      return terms.some(t => hay.includes(t));
    });
  }

  function updateBadge() {
    const b = document.getElementById('alerts-nav-badge');
    if (!b) return;
    const evs = getEvents();
    const seen = loadSeen();
    const wl = loadWatch();
    // Show red unread count ONLY for events matching the user's own Watchlist (never spam 91 on first visit)
    const unread = wl.length ? matchWatchlist(evs, wl).filter(e => !seen.has(e.id)).length : 0;
    b.textContent = unread > 99 ? '99+' : String(unread);
    b.style.display = unread > 0 ? '' : 'none';
    b.style.background = '#dc2626';
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'alerts-modal-backdrop';
    modalEl.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.58);z-index:9990;display:none;align-items:center;justify-content:center;padding:18px;';
    modalEl.innerHTML = `<div id="alerts-modal-box" style="background:#fff;border-radius:12px;width:min(1040px,96vw);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(15,23,42,.35);overflow:hidden;"></div>`;
    modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function closeModal() {
    if (modalEl) modalEl.style.display = 'none';
  }

  function exportEvents(list, fmt) {
    if (fmt === 'json') {
      const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'osservatorio_alert_feed.json';
      a.click();
      return;
    }
    const hdr = ['Data', 'Fonte', 'Gravità', 'Regione', 'Titolo', 'Dettaglio'];
    const lines = [hdr.join(';')].concat(list.map(e => [e.dt, e.src, e.sev, e.reg || '', e.title, e.detail].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(';')));
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'osservatorio_alert_feed.csv';
    a.click();
  }

  function jumpToEvent(ev) {
    const seen = loadSeen();
    seen.add(ev.id);
    saveSeen(seen);
    closeModal();
    if (ev.cid && hooksRef.openDrawerById) {
      hooksRef.openDrawerById(ev.cid);
      return;
    }
    if (ev.cig && hooksRef.jumpToCigSearch) {
      hooksRef.jumpToCigSearch(ev.cig);
      return;
    }
    if (ev.ptab && hooksRef.jumpToPoliticaSubtab) {
      hooksRef.jumpToPoliticaSubtab(ev.ptab, ev.q || '');
    }
  }

  function renderModal() {
    const wrap = ensureModal();
    const box = wrap.querySelector('#alerts-modal-box');
    const D = window.CHANGELOG_ALERTS_DATA || { meta: {}, snapshot: {}, runHistory: [], events: [] };
    const m = D.meta || {};
    const snap = D.snapshot || {};
    const wl = loadWatch();
    const seen = loadSeen();
    const allEvs = getEvents();
    const watchEvs = matchWatchlist(allEvs, wl);

    const baseList = activeTab === 'watch' ? watchEvs : allEvs;
    const q = filterQ.trim().toLowerCase();
    const list = baseList.filter(e => {
      if (filterSrc && e.src !== filterSrc) return false;
      if (filterSev && e.sev !== filterSev) return false;
      if (q && !`${e.title} ${e.detail} ${e.reg || ''} ${e.src}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const srcs = Array.from(new Set(allEvs.map(e => e.src))).sort();

    box.innerHTML = `
      <div style="padding:14px 18px; background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <div style="font-size:16px; font-weight:800;">Centro Alert, Watchlist &amp; Aggiornamento Automatico</div>
          <div style="font-size:11.5px; opacity:.88;">Ultimo refresh: <strong>${esc(m.generatedAtIt || '—')}</strong> · ${fmtInt(allEvs.length)} eventi 2025–2026 (AGCM, TAR/CdS, Art. 143, RNA, Manovra) · OpenBDAP MEF: <strong>${m.openBdapOnline ? 'ONLINE' : 'In manutenzione'}</strong></div>
        </div>
        <button type="button" id="al-close" style="background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:6px;padding:5px 11px;cursor:pointer;font-weight:700;">Chiudi &times;</button>
      </div>

      <div style="padding:10px 18px; background:#f8fafc; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div class="seg-control">
          <button type="button" class="seg-btn al-tab ${activeTab === 'watch' ? 'active' : ''}" data-at="watch">★ La Mia Watchlist (${fmtInt(watchEvs.length)} alert · ${wl.length} filtri)</button>
          <button type="button" class="seg-btn al-tab ${activeTab === 'feed' ? 'active' : ''}" data-at="feed">Tutti gli Eventi 2025–26 (${fmtInt(allEvs.length)})</button>
          <button type="button" class="seg-btn al-tab ${activeTab === 'status' ? 'active' : ''}" data-at="status">Pipeline Automatica &amp; Storico CI</button>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <a href="alerts.xml" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="border-color:#d97706;color:#92400e;font-weight:700;" title="Feed RSS 2.0 per ricevere alert automatici su Telegram, Slack, Feedly o Email (costo € 0)">RSS XML ↗</a>
          <button type="button" class="btn btn-outline btn-sm" id="al-copy-rss" title="Copia l'URL del feed RSS per collegarlo a un bot Telegram/Slack">Copia RSS</button>
          ${activeTab !== 'status' ? `<button type="button" class="btn btn-outline btn-sm" id="al-mark-read">Segna letti</button>` : ''}
          ${activeTab !== 'status' ? `<button type="button" class="btn btn-outline btn-sm" id="al-csv">CSV</button><button type="button" class="btn btn-outline btn-sm" id="al-json">JSON</button>` : ''}
        </div>
      </div>

      <div style="padding:14px 18px; overflow-y:auto; flex:1;">
        ${activeTab === 'watch' ? `
          <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:10px 12px; margin-bottom:12px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:8px;">
              <input type="text" id="al-add-input" class="search-input" placeholder="Aggiungi Comune, Regione, Società/P.IVA o parola chiave (es. Roma, Consip, Enel, Lazio, antimafia)..." style="flex:1; min-width:240px;" />
              <button type="button" class="btn btn-primary btn-sm" id="al-add-btn">+ Segui Alert</button>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; font-size:11px;">
              <span style="color:#92400e; font-weight:700;">Preset rapidi:</span>
              ${PRESETS.map(p => `<button type="button" class="btn btn-outline btn-sm al-preset" data-term="${esc(p.term)}" data-lbl="${esc(p.label)}" style="font-size:10.5px; padding:2px 7px;">${isWatched(p.term) ? '✓ ' : '+ '}${esc(p.label)}</button>`).join('')}
            </div>
            ${wl.length ? `
              <div style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <span style="font-size:11px; color:var(--slate-600); font-weight:700;">Attivi (${wl.length}):</span>
                ${wl.map(w => `<span style="display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:99px;background:#1e3a8a;color:#fff;font-size:11px;font-weight:600;">${esc(w.label)} <button type="button" class="al-del-w" data-term="${esc(w.term)}" style="background:none;border:none;color:#fecaca;cursor:pointer;font-weight:800;padding:0;">&times;</button></span>`).join('')}
              </div>
            ` : `<div style="margin-top:8px; font-size:11.5px; color:#92400e;">Nessun elemento nella Watchlist: aggiungi un Comune, un'azienda o clicca un preset qui sopra (oppure usa <strong>★ Segui Alert</strong> dentro qualsiasi Scheda Comune o Dossier Impresa).</div>`}
            <div style="margin-top:10px; padding-top:8px; border-top:1px dashed #fcd34d; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:11.5px;">
              <span style="color:#78350f;"><strong>Cartella d'Inchiesta condivisibile:</strong> esporta o importa in 1 file <code>.json</code> la tua Watchlist, i Comuni salvati e i Report per collaborare con colleghi/redazione (0 server).</span>
              <div style="display:flex; gap:6px; align-items:center;">
                <button type="button" class="btn btn-outline btn-sm" id="al-folder-exp">Esporta Cartella (.json)</button>
                <label class="btn btn-outline btn-sm" style="cursor:pointer; margin:0;">Importa Cartella (.json)<input type="file" id="al-folder-imp" accept=".json,application/json" style="display:none;" /></label>
              </div>
            </div>
          </div>
        ` : ''}

        ${activeTab === 'status' ? `
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:14px;">
            <div class="kpi-card" style="padding:10px 12px;">
              <div class="kpi-lbl">PIPELINE GITHUB ACTIONS</div>
              <div class="kpi-val" style="font-size:17px; color:#059669;">Attiva (Ogni Lunedì)</div>
              <div class="kpi-sub">Cron settimanale + avvio manuale 1-click · <a href="${esc(m.ciWorkflowUrl || '#')}" target="_blank" rel="noopener">GitHub Actions ↗</a></div>
            </div>
            <div class="kpi-card" style="padding:10px 12px;">
              <div class="kpi-lbl">GDPR 0-CF16 GATE AUTOMATICO</div>
              <div class="kpi-val" style="font-size:17px; color:#0284c7;">PASS (0 leak)</div>
              <div class="kpi-sub">Blocco automatico CI su sintassi JS e CF persone fisiche</div>
            </div>
            <div class="kpi-card" style="padding:10px 12px;">
              <div class="kpi-lbl">STATO OPENBDAP MEF-RGS</div>
              <div class="kpi-val" style="font-size:17px; color:${m.openBdapOnline ? '#059669' : '#d97706'};">${m.openBdapOnline ? 'ONLINE' : 'In Manutenzione'}</div>
              <div class="kpi-sub">Monitorato automaticamente ad ogni ciclo</div>
            </div>
          </div>
          <div style="font-size:12.5px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Snapshot Dataset Monitorati Automaticamente</div>
          <table class="data-table" style="width:100%; font-size:12px; margin-bottom:14px;">
            <thead><tr><th>Archivio Ufficiale</th><th style="text-align:right;">Conteggio Attuale</th><th>Delta Ultimo Run</th></tr></thead>
            <tbody>
              <tr><td>AGCM Sanzioni Antitrust (2010–2026)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.agcmCases)}</td><td>${D.deltas && D.deltas.agcmCases ? `+${D.deltas.agcmCases}` : 'Stabile'}</td></tr>
              <tr><td>Giurisprudenza TAR &amp; CdS su Spesa Pubblica (2025–26)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.giurPublic)}</td><td>${D.deltas && D.deltas.giurPublic ? `+${D.deltas.giurPublic}` : 'Stabile'}</td></tr>
              <tr><td>Corte dei Conti (Sentenze Giurisdizionali live)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.cdcGiurisdizione)}</td><td>${D.deltas && D.deltas.cdcGiurisdizione ? `+${D.deltas.cdcGiurisdizione}` : 'Stabile'}</td></tr>
              <tr><td>Commissioni Straordinarie Art. 143 TUEL attive</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.art143Active)}</td><td>${D.deltas && D.deltas.art143Active ? `${D.deltas.art143Active}` : 'Stabile'}</td></tr>
              <tr><td>RNA MiMIT Aiuti di Stato Ad Hoc</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.rnaAdHoc)}</td><td>${D.deltas && D.deltas.rnaAdHoc ? `+${D.deltas.rnaAdHoc}` : 'Stabile'}</td></tr>
              <tr><td>Sovvenzioni Regionali Art. 26–27 (20/20 Regioni)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.regGrants)}</td><td>${D.deltas && D.deltas.regGrants ? `+${D.deltas.regGrants}` : 'Stabile'}</td></tr>
              <tr><td>5×1000 Nazionale AdE (Enti ammessi)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.c5Entities)}</td><td>${D.deltas && D.deltas.c5Entities ? `+${D.deltas.c5Entities}` : 'Stabile'}</td></tr>
              <tr><td>Bandi di Gara Aperti UE in Italia (TED API v3)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.tedOpenEu)}</td><td>${D.deltas && D.deltas.tedOpenEu ? `${D.deltas.tedOpenEu > 0 ? '+' : ''}${D.deltas.tedOpenEu}` : 'Live'}</td></tr>
              <tr><td>OpenSanctions PG Italia / Match ANAC (EDES)</td><td style="text-align:right;font-weight:700;">${fmtInt(snap.osancItalyPg)} IT · ${fmtInt(snap.osancCross)} ANAC</td><td>${D.deltas && D.deltas.osancCross ? `+${D.deltas.osancCross}` : 'Stabile'}</td></tr>
            </tbody>
          </table>
          <div style="font-size:12.5px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Storico Esecuzioni Pipeline</div>
          <table class="data-table" style="width:100%; font-size:11.5px;">
            <thead><tr><th>Data</th><th>Modalità</th><th style="text-align:right;">Eventi Feed</th><th>OpenBDAP</th><th>Variazioni Rilevate</th></tr></thead>
            <tbody>
              ${(D.runHistory || []).map(h => `<tr><td>${esc(h.dateIt)}</td><td>${esc(h.mode)}</td><td style="text-align:right;">${fmtInt(h.eventsCount)}</td><td>${h.openBdapOnline ? 'Online' : 'Manutenzione'}</td><td>${h.deltas && Object.keys(h.deltas).length ? esc(JSON.stringify(h.deltas)) : 'Baseline / nessuna variazione'}</td></tr>`).join('')}
            </tbody>
          </table>
        ` : `
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; align-items:center;">
            <input type="text" id="al-q" class="search-input" value="${esc(filterQ)}" placeholder="Filtra eventi per ente, comune, società, numero sentenza..." style="flex:1; min-width:200px;" />
            <select id="al-src" class="filter-select" style="width:auto;">
              <option value="">Tutte le fonti (${srcs.length})</option>
              ${srcs.map(s => `<option value="${esc(s)}" ${filterSrc === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
            </select>
            <select id="al-sev" class="filter-select" style="width:auto;">
              <option value="">Tutte le priorità</option>
              <option value="high" ${filterSev === 'high' ? 'selected' : ''}>Alta priorità</option>
              <option value="med" ${filterSev === 'med' ? 'selected' : ''}>Media priorità</option>
            </select>
          </div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            ${list.length ? list.slice(0, 80).map((ev, i) => {
              const isNew = !seen.has(ev.id);
              const sCol = ev.sev === 'high' ? '#dc2626' : '#0284c7';
              return `<div style="border:1px solid ${isNew ? '#cbd5e1' : '#e2e8f0'}; border-left:4px solid ${sCol}; background:${isNew ? '#fff' : '#f8fafc'}; border-radius:7px; padding:9px 12px; display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
                <div style="min-width:0; flex:1;">
                  <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:3px;">
                    <span style="padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${ev.sev === 'high' ? '#fee2e2;color:#991b1b' : '#dbeafe;color:#1e40af'};">${esc(ev.src)}</span>
                    <span style="font-size:10.5px; color:var(--slate-500);">${esc(ev.dt)}${ev.reg ? ' · ' + esc(ev.reg) : ''}</span>
                    ${isNew ? '<span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fef3c7;color:#92400e;font-weight:700;">NUOVO</span>' : ''}
                  </div>
                  <div style="font-size:12.5px; font-weight:700; color:var(--navy-900);">${esc(ev.title)}</div>
                  <div style="font-size:11.5px; color:var(--slate-600); line-height:1.4; margin-top:2px;">${esc(ev.detail)}</div>
                </div>
                <button type="button" class="btn btn-outline btn-sm al-jump" data-idx="${i}" style="white-space:nowrap; font-size:11px;">Apri →</button>
              </div>`;
            }).join('') : `<div style="text-align:center; padding:28px; color:var(--slate-500);">Nessun evento corrisponde ai filtri o alla Watchlist corrente.</div>`}
          </div>
        `}
      </div>
    `;

    box.querySelector('#al-close').onclick = closeModal;
    const copyRss = box.querySelector('#al-copy-rss');
    if (copyRss) {
      copyRss.onclick = () => {
        const rssUrl = 'https://jacoposchenetti.github.io/osservatorio-spesa-pubblica/alerts.xml';
        if (navigator.clipboard) navigator.clipboard.writeText(rssUrl).catch(() => {});
        copyRss.textContent = 'RSS Copiato ✓';
        setTimeout(() => { copyRss.textContent = 'Copia RSS'; }, 1800);
      };
    }
    const fExp = box.querySelector('#al-folder-exp');
    if (fExp) {
      fExp.onclick = () => {
        const pkg = {
          format: 'osservatorio-cartella-inchiesta-v1',
          exportedAt: new Date().toISOString(),
          watchlist: loadWatch(),
          storage: {},
        };
        ['osp_watchlist', 'osp_saved_comuni', 'osp_reports_v1', 'osservatorio_reports_v1', 'osservatorio_watchlist_v1'].forEach(k => {
          try { const v = localStorage.getItem(k); if (v) pkg.storage[k] = JSON.parse(v); } catch (_) {}
        });
        const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `cartella_inchiesta_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
      };
    }
    const fImp = box.querySelector('#al-folder-imp');
    if (fImp) {
      fImp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            const pkg = JSON.parse(String(rd.result || '{}'));
            if (Array.isArray(pkg.watchlist)) {
              const cur = loadWatch();
              const seenT = new Set(cur.map(x => normTerm(x.term)));
              pkg.watchlist.forEach(w => {
                if (w && w.term && !seenT.has(normTerm(w.term))) {
                  cur.push({ term: normTerm(w.term), label: String(w.label || w.term).slice(0, 60), addedAt: w.addedAt || new Date().toISOString().slice(0, 10) });
                }
              });
              saveWatch(cur);
            }
            if (pkg.storage && typeof pkg.storage === 'object') {
              Object.keys(pkg.storage).forEach(k => {
                if (k.startsWith('osp_') || k.startsWith('osservatorio_')) {
                  try { localStorage.setItem(k, JSON.stringify(pkg.storage[k])); } catch (_) {}
                }
              });
            }
            renderModal();
          } catch (_) {}
        };
        rd.readAsText(file);
      };
    }
    box.querySelectorAll('.al-tab').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.at; renderModal(); };
    });
    const addBtn = box.querySelector('#al-add-btn');
    const addIn = box.querySelector('#al-add-input');
    if (addBtn && addIn) {
      const doAdd = () => {
        const v = addIn.value.trim();
        if (v.length >= 2) {
          if (!isWatched(v)) toggleWatch(v, v);
          renderModal();
        }
      };
      addBtn.onclick = doAdd;
      addIn.onkeydown = (e) => { if (e.key === 'Enter') doAdd(); };
    }
    box.querySelectorAll('.al-preset').forEach(b => {
      b.onclick = () => { toggleWatch(b.dataset.term, b.dataset.lbl); renderModal(); };
    });
    box.querySelectorAll('.al-del-w').forEach(b => {
      b.onclick = () => { toggleWatch(b.dataset.term); renderModal(); };
    });
    const mr = box.querySelector('#al-mark-read');
    if (mr) {
      mr.onclick = () => {
        const s = loadSeen();
        list.forEach(e => s.add(e.id));
        saveSeen(s);
        renderModal();
      };
    }
    const csvB = box.querySelector('#al-csv');
    if (csvB) csvB.onclick = () => exportEvents(list, 'csv');
    const jsB = box.querySelector('#al-json');
    if (jsB) jsB.onclick = () => exportEvents(list, 'json');

    const qIn = box.querySelector('#al-q');
    if (qIn) {
      let tm = null;
      qIn.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { filterQ = qIn.value; renderModal(); }, 200); };
    }
    const sSel = box.querySelector('#al-src');
    if (sSel) sSel.onchange = (e) => { filterSrc = e.target.value; renderModal(); };
    const svSel = box.querySelector('#al-sev');
    if (svSel) svSel.onchange = (e) => { filterSev = e.target.value; renderModal(); };
    box.querySelectorAll('.al-jump').forEach(b => {
      b.onclick = () => jumpToEvent(list[Number(b.dataset.idx)]);
    });

    wrap.style.display = 'flex';
  }

  function openModal(tab) {
    if (tab) activeTab = tab;
    else activeTab = loadWatch().length ? 'watch' : 'feed';
    renderModal();
  }

  function init(hooks) {
    hooksRef = hooks || {};
    const btn = document.getElementById('btn-open-alerts');
    if (btn) btn.onclick = () => openModal();
    updateBadge();
  }

  window.ALERTS_CENTER = {
    init,
    openModal,
    closeModal,
    toggleWatch,
    isWatched,
    updateBadge,
  };
})();
