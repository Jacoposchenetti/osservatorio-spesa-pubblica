/* ============================================================================
 * Patrimonio Pubblico, Concessioni Immobiliari & Audit 7.896 Portali Comuni
 * Fonti: MEF "Patrimonio della PA" 2024 (3,36M immobili + 578k detenzioni a terzi)
 *        + Pilota Roma Capitale / Bologna / Napoli CM + Censimento & Harvester
 *          Amministrazione Trasparente art. 30 sui 7.896 Comuni italiani.
 * Motore di ricerca full-text: SQLite FTS5 + sql.js-httpvfs (Firebase Hosting).
 * ============================================================================ */
(function () {
  'use strict';

  const FIREBASE_PATDB_URL = 'https://osservatorio-spesa-italia.web.app/patrimonio_db';
  const PAGE_SIZE = 40;

  const GRADE_LABELS = {
    0: { lbl: 'Non scansionato', cls: 'muted', bg: '#f1f5f9', fg: '#64748b' },
    1: { lbl: 'Sezione vuota / link', cls: 'warn', bg: '#fef3c7', fg: '#92400e' },
    2: { lbl: 'Solo PDF', cls: 'mid', bg: '#ffedd5', fg: '#9a3412' },
    3: { lbl: 'Tabella HTML', cls: 'good', bg: '#dbeafe', fg: '#1e40af' },
    4: { lbl: 'Open Data (ODS/CSV/XLSX)', cls: 'ok', bg: '#dcfce7', fg: '#166534' },
    5: { lbl: 'Errore HTTP', cls: 'err', bg: '#fee2e2', fg: '#991b1b' },
  };

  const PRESETS = [
    { id: 'roma_conc', label: 'Roma — Concessioni & Canoni 2025', reg: 'lazio', q: '', fonte: 'ROMA_AT_ART30', flags: {} },
    { id: 'roma_litorale', label: 'Roma — Litorale di Ostia 2025', reg: 'lazio', q: '', fonte: 'ROMA_LITORALE_2025', flags: {} },
    { id: 'roma_confiscati', label: 'Roma — Beni Confiscati alle Mafie', reg: 'lazio', q: '', fonte: 'ROMA_BENI_CONFISCATI', flags: {} },
    { id: 'roma_passivi', label: 'Roma — Fitti Passivi & Indennità', reg: 'lazio', q: '', fonte: 'ROMA_FITTI_PASSIVI', flags: {} },
    { id: 'lazio_sport', label: 'Impianti Sportivi — Lazio', reg: 'lazio', q: 'sportiv* OR palestra OR piscina OR campo OR stadio', fonte: '', flags: {} },
    { id: 'lazio_gratuito_pg', label: 'Uso Gratuito / €0 a Privati (PG) — Lazio', reg: 'lazio', q: '', fonte: '', flags: { onlyPg: true, onlyZero: true } },
    { id: 'lazio_scadute', label: 'Concessioni & Contratti Scaduti — Lazio', reg: 'lazio', q: '', fonte: '', flags: { onlyScad: true } },
    { id: 'lombardia_pg', label: 'Concessioni & Immobili a Privati — Lombardia', reg: 'lombardia', q: 'concessione', fonte: '', flags: { onlyPg: true } },
    { id: 'art26_assoc', label: 'Sovvenzioni & Contributi Associazioni (Art. 26) — Lombardia', reg: 'lombardia', q: '', fonte: 'COMUNI_AT_ART26', flags: { onlyPg: true } },
    { id: 'bologna_atti', label: 'Bologna — Atti di Concessione (23k)', reg: 'emilia_romagna', q: 'BOLOGNA', fonte: 'BOLOGNA_OPENDATA', flags: { onlyPg: true } },
  ];

  const uiState = {
    innerTab: 'search', // 'search' | 'docs' | 'audit'
    reg: 'lazio',
    q: '',
    fonte: '',
    onlyPg: false,
    onlyZero: false,
    onlyScad: false,
    rows: [],
    totalFound: 0,
    page: 1,
    sortCol: 'canone_eur',
    sortDir: 'desc',
    loading: false,
    error: '',
    // Docs tab
    docReg: 'lazio',
    docQ: '',
    docFmt: '',
    docRows: [],
    docPage: 1,
    docLoading: false,
    // Audit tab
    auditReg: '',
    auditFilter: 'all', // 'all' | 'non_ademp' | 'open_data' | 'pdf_only' | 'at_missing' | 'inutil' | 'robots'
    auditQ: '',
    auditSort: 'nInut',
    auditDir: 'desc',
    auditPage: 1,
    // Shared DB state
    manifest: null,
    dbBase: null,
    workers: {},
    charts: {},
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('it-IT'); }
  function fmtEur(n) {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (Math.abs(v) >= 1e6) return '€ ' + (v / 1e6).toFixed(2).replace('.', ',') + ' M';
    if (Math.abs(v) >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return '€ ' + v.toFixed(2).replace('.', ',');
  }
  function normRegToSlug(regLabel) {
    if (!regLabel) return '';
    const s = regLabel.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
    if (s.includes('valle') && s.includes('aosta')) return 'valle_daosta';
    if (s.includes('trentino')) return 'trentino_alto_adige';
    if (s.includes('friuli')) return 'friuli_venezia_giulia';
    if (s.includes('emilia')) return 'emilia_romagna';
    return s;
  }

  async function detectDbBase() {
    if (uiState.dbBase && uiState.manifest) return uiState.dbBase;
    const candidates = ['./patrimonio_db', FIREBASE_PATDB_URL];
    for (const base of candidates) {
      try {
        const resp = await fetch(`${base}/manifest.json`, { cache: 'no-cache' });
        if (resp.ok) {
          const man = await resp.json();
          if (!base.startsWith('http')) {
            const firstSlug = (man.shards && man.shards[0] && man.shards[0].slug) || 'lazio';
            const probe = await fetch(`${base}/${firstSlug}/db.sqlite3.000`, {
              headers: { Range: 'bytes=0-15' },
              cache: 'no-cache'
            });
            if (probe.status !== 206) continue;
          }
          uiState.manifest = man;
          uiState.dbBase = base;
          return base;
        }
      } catch (_) {}
    }
    throw new Error('Archivio SQLite Patrimonio non raggiungibile. Verifica la connessione o il deploy Firebase.');
  }

  async function getShardWorker(slug) {
    if (uiState.workers[slug]) return uiState.workers[slug];
    const base = await detectDbBase();
    const createDbWorker = window.createDbWorker || (window.sqljsHttpvfs && window.sqljsHttpvfs.createDbWorker);
    if (!createDbWorker) throw new Error('Libreria sql.js-httpvfs non caricata.');
    const cfgUrl = base.startsWith('http')
      ? `${base}/${slug}/config.json`
      : new URL(`${base}/${slug}/config.json`, window.location.href).href;
    const workerUrl = new URL('./vendor/httpvfs/sqlite.worker.js', window.location.href).href;
    const wasmUrl = new URL('./vendor/httpvfs/sql-wasm.wasm', window.location.href).href;
    const worker = await createDbWorker(
      [{ from: 'jsonconfig', configUrl: cfgUrl }],
      workerUrl,
      wasmUrl
    );
    uiState.workers[slug] = worker;
    return worker;
  }

  function buildFtsQuery(raw) {
    let s = (raw || '').trim();
    if (!s) return '';
    s = s.replace(/[^\p{L}\p{N}\s"*]/gu, ' ').replace(/\s+/g, ' ').trim();
    if ((s.match(/"/g) || []).length % 2 !== 0) s = s.replace(/"/g, '');
    s = s.replace(/\bor\b/gi, 'OR').replace(/\band\b/gi, 'AND');
    s = s.replace(/^(OR|AND)\s+/i, '').replace(/\s+(OR|AND)$/i, '').trim();
    return s;
  }

  async function runPatrimonioQuery(slot, hooks) {
    uiState.loading = true;
    uiState.error = '';
    renderInnerContent(slot, hooks);
    try {
      const slug = uiState.reg || 'lazio';
      const worker = await getShardWorker(slug);
      const ftsQ = buildFtsQuery(uiState.q);
      const where = [];
      const params = [];
      if (uiState.fonte) { where.push('p.fonte = ?'); params.push(uiState.fonte); }
      if (uiState.onlyPg) { where.push("p.sogg_tipo = 'PG'"); }
      if (uiState.onlyZero) { where.push('p.canone_zero = 1'); }
      if (uiState.onlyScad) { where.push('p.scaduta = 1'); }

      let sql;
      if (ftsQ) {
        where.unshift('patrimonio_fts MATCH ?');
        params.unshift(ftsQ);
        sql = `SELECT p.id, p.fonte, p.ente_cf, p.ente_nome, p.tipologia_ente, p.regione, p.comune,
                      p.categoria, p.tipo_titolo, p.oggetto, p.indirizzo, p.mq, p.sogg_tipo,
                      p.beneficiario_cf, p.beneficiario_nome, p.canone_eur, p.data_scadenza,
                      p.scaduta, p.canone_zero, p.url_fonte, p.anno
               FROM patrimonio_fts JOIN patrimonio p ON p.id = patrimonio_fts.rowid
               WHERE ${where.join(' AND ')}
               LIMIT 3000`;
      } else {
        const wClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
        sql = `SELECT p.id, p.fonte, p.ente_cf, p.ente_nome, p.tipologia_ente, p.regione, p.comune,
                      p.categoria, p.tipo_titolo, p.oggetto, p.indirizzo, p.mq, p.sogg_tipo,
                      p.beneficiario_cf, p.beneficiario_nome, p.canone_eur, p.data_scadenza,
                      p.scaduta, p.canone_zero, p.url_fonte, p.anno
               FROM patrimonio p ${wClause}
               LIMIT 3000`;
      }

      let res;
      try {
        res = await worker.db.query(sql, params);
      } catch (e1) {
        // Retry once on transient HTTP Range error
        delete uiState.workers[slug];
        const w2 = await getShardWorker(slug);
        res = await w2.db.query(sql, params);
      }
      uiState.rows = res || [];
      uiState.totalFound = uiState.rows.length;
      uiState.page = 1;
    } catch (err) {
      uiState.error = err.message || String(err);
      uiState.rows = [];
      uiState.totalFound = 0;
    } finally {
      uiState.loading = false;
      renderInnerContent(slot, hooks);
    }
  }

  async function runDocsQuery(slot, hooks) {
    uiState.docLoading = true;
    uiState.error = '';
    renderInnerContent(slot, hooks);
    try {
      const slug = uiState.docReg || 'lazio';
      const worker = await getShardWorker(slug);
      const ftsQ = buildFtsQuery(uiState.docQ);
      const where = [];
      const params = [];
      if (uiState.docFmt) {
        if (uiState.docFmt === 'OPEN') {
          where.push("d.fmt IN ('ODS','CSV','XLSX','XLS','JSON')");
        } else {
          where.push('d.fmt = ?');
          params.push(uiState.docFmt);
        }
      }
      let sql;
      if (ftsQ) {
        where.unshift('at_docs_fts MATCH ?');
        params.unshift(ftsQ);
        sql = `SELECT d.ente_cf, d.ente_nome, d.regione, d.provincia, d.cms_at, d.subcat, d.title, d.fmt, d.anno, d.doc_url, d.page_url
               FROM at_docs_fts JOIN at_docs d ON d.id = at_docs_fts.rowid
               WHERE ${where.join(' AND ')}
               LIMIT 2000`;
      } else {
        const wClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
        sql = `SELECT d.ente_cf, d.ente_nome, d.regione, d.provincia, d.cms_at, d.subcat, d.title, d.fmt, d.anno, d.doc_url, d.page_url
               FROM at_docs d ${wClause}
               ORDER BY d.anno DESC, d.ente_nome ASC
               LIMIT 2000`;
      }
      const res = await worker.db.query(sql, params);
      uiState.docRows = res || [];
      uiState.docPage = 1;
    } catch (err) {
      uiState.error = err.message || String(err);
      uiState.docRows = [];
    } finally {
      uiState.docLoading = false;
      renderInnerContent(slot, hooks);
    }
  }

  function exportCsv(rows, filename, headers, mapFn) {
    const lines = [headers.join(';')];
    for (const r of rows) {
      lines.push(mapFn(r).map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function destroyCharts() {
    Object.values(uiState.charts).forEach(ch => { try { ch.destroy(); } catch (_) {} });
    uiState.charts = {};
  }

  function renderCharts(PD) {
    destroyCharts();
    if (!window.Chart) return;

    // Chart 1: Empirical CMS distribution across Italian Comuni
    const c1 = document.getElementById('pat-chart-cms');
    if (c1 && PD.byCms && PD.byCms.length) {
      const top = PD.byCms.slice(0, 10);
      uiState.charts.cms = new Chart(c1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: top.map(x => x[0]),
          datasets: [{
            label: 'Comuni censiti',
            data: top.map(x => x[1]),
            backgroundColor: ['#0284c7', '#2563eb', '#0d9488', '#7c3aed', '#d97706', '#059669', '#db2777', '#4f46e5', '#64748b', '#94a3b8'],
            borderRadius: 5,
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { grid: { display: false } } }
        }
      });
    }

    // Chart 2: MEF Non-Adempienti & Open Data Art. 30 by Region
    const c2 = document.getElementById('pat-chart-reg');
    if (c2 && PD.byRegion && PD.byRegion.length) {
      const regs = [...PD.byRegion].sort((a, b) => {
        const pa = a.nCom ? (a.mefNonAdemp * 100 / a.nCom) : 0;
        const pb = b.nCom ? (b.mefNonAdemp * 100 / b.nCom) : 0;
        return pb - pa;
      });
      uiState.charts.reg = new Chart(c2.getContext('2d'), {
        type: 'bar',
        data: {
          labels: regs.map(r => r.reg.slice(0, 14)),
          datasets: [
            {
              label: '% Comuni MEF Non-Adempienti 2024',
              data: regs.map(r => r.nCom ? +(r.mefNonAdemp * 100 / r.nCom).toFixed(1) : 0),
              backgroundColor: '#dc2626',
              borderRadius: 4,
            },
            {
              label: '% Portali con Art. 30 rilevato',
              data: regs.map(r => r.censiti ? +(r.art30Found * 100 / r.censiti).toFixed(1) : 0),
              backgroundColor: '#0284c7',
              borderRadius: 4,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } },
          scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }, x: { ticks: { font: { size: 10 } } } }
        }
      });
    }
  }

  function renderInnerContent(slot, hooks) {
    const inner = slot.querySelector('#pat-inner-slot');
    if (!inner) return;
    const PD = window.PATRIMONIO_DATA || {};
    const m = PD.meta || {};

    if (uiState.innerTab === 'search') {
      const shards = (uiState.manifest && uiState.manifest.shards) || [
        { slug: 'lazio', label: 'Lazio' }, { slug: 'lombardia', label: 'Lombardia' },
        { slug: 'emilia_romagna', label: 'Emilia-Romagna' }, { slug: 'campania', label: 'Campania' },
        { slug: 'piemonte', label: 'Piemonte' }, { slug: 'veneto', label: 'Veneto' },
        { slug: 'toscana', label: 'Toscana' }, { slug: 'sicilia', label: 'Sicilia' },
        { slug: 'puglia', label: 'Puglia' }, { slug: 'liguria', label: 'Liguria' },
        { slug: 'marche', label: 'Marche' }, { slug: 'abruzzo', label: 'Abruzzo' },
        { slug: 'calabria', label: 'Calabria' }, { slug: 'sardegna', label: 'Sardegna' },
        { slug: 'friuli_venezia_giulia', label: 'Friuli-Venezia Giulia' },
        { slug: 'trentino_alto_adige', label: 'Trentino-Alto Adige' },
        { slug: 'umbria', label: 'Umbria' }, { slug: 'basilicata', label: 'Basilicata' },
        { slug: 'molise', label: 'Molise' }, { slug: 'valle_daosta', label: "Valle d'Aosta" },
        { slug: 'nazionale', label: 'Nazionale / Enti Centrali' },
      ];

      // Sort & paginate in RAM
      const sorted = [...uiState.rows].sort((a, b) => {
        const col = uiState.sortCol;
        const va = a[col], vb = b[col];
        const mul = uiState.sortDir === 'asc' ? 1 : -1;
        if (typeof va === 'number' || typeof vb === 'number') return ((Number(va) || 0) - (Number(vb) || 0)) * mul;
        return String(va || '').localeCompare(String(vb || ''), 'it') * mul;
      });
      const totCanone = sorted.reduce((s, r) => s + (Number(r.canone_eur) || 0), 0);
      const totZero = sorted.filter(r => r.canone_zero === 1).length;
      const totScad = sorted.filter(r => r.scaduta === 1).length;
      const totPg = sorted.filter(r => r.sogg_tipo === 'PG').length;

      const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
      if (uiState.page > pages) uiState.page = 1;
      const slice = sorted.slice((uiState.page - 1) * PAGE_SIZE, uiState.page * PAGE_SIZE);

      const arrow = (col) => uiState.sortCol === col ? (uiState.sortDir === 'asc' ? ' ▲' : ' ▼') : ' ⇅';

      inner.innerHTML = `
        <div class="card" style="padding:14px; margin-bottom:12px;">
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; align-items:center;">
            <span style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Piste rapide:</span>
            ${PRESETS.map(p => `<button type="button" class="preset-chip pat-preset-btn" data-pid="${p.id}">${esc(p.label)}</button>`).join('')}
          </div>
          <div style="display:grid; grid-template-columns: 180px 1fr 180px auto; gap:8px; align-items:end;">
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">REGIONE / SHARD FTS5</label>
              <select id="pat-f-reg" style="width:100%; padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
                ${shards.map(s => `<option value="${s.slug}" ${uiState.reg === s.slug ? 'selected' : ''}>${esc(s.label)}${s.records ? ` (${fmtInt(s.records)})` : ''}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">RICERCA FULL-TEXT (indirizzo, ente, associazione, impianto sportivo, via, municipio...)</label>
              <input id="pat-f-q" type="text" value="${esc(uiState.q)}" placeholder="es. impianto sportivo, Ostia, Flaminio, circolo, cooperativa, Via..." style="width:100%; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">FONTE DATI</label>
              <select id="pat-f-fonte" style="width:100%; padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
                <option value="">Tutte le fonti</option>
                <option value="MEF_PA_2024" ${uiState.fonte === 'MEF_PA_2024' ? 'selected' : ''}>MEF Patrimonio PA 2024</option>
                <option value="ROMA_AT_ART30" ${uiState.fonte === 'ROMA_AT_ART30' ? 'selected' : ''}>Roma AT — Concessioni &amp; Canoni</option>
                <option value="ROMA_LITORALE_2025" ${uiState.fonte === 'ROMA_LITORALE_2025' ? 'selected' : ''}>Roma — Litorale Ostia 2025</option>
                <option value="ROMA_BENI_CONFISCATI" ${uiState.fonte === 'ROMA_BENI_CONFISCATI' ? 'selected' : ''}>Roma — Beni Confiscati</option>
                <option value="ROMA_FITTI_PASSIVI" ${uiState.fonte === 'ROMA_FITTI_PASSIVI' ? 'selected' : ''}>Roma — Fitti Passivi</option>
                <option value="BOLOGNA_OPENDATA" ${uiState.fonte === 'BOLOGNA_OPENDATA' ? 'selected' : ''}>Bologna Open Data</option>
                <option value="COMUNI_AT_ART30" ${uiState.fonte === 'COMUNI_AT_ART30' ? 'selected' : ''}>Portali Comuni Art. 30 (Patrimonio)</option>
                <option value="COMUNI_AT_ART26" ${uiState.fonte === 'COMUNI_AT_ART26' ? 'selected' : ''}>Portali Comuni Art. 26 (Sovvenzioni)</option>
                <option value="MANUAL_IMPORT" ${uiState.fonte === 'MANUAL_IMPORT' ? 'selected' : ''}>Import Manuale Utente</option>
              </select>
            </div>
            <button type="button" id="pat-btn-go" class="btn btn-docx" style="height:35px; padding:0 16px;">&#128269; Cerca</button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:14px; margin-top:9px; align-items:center; justify-content:space-between;">
            <div style="display:flex; flex-wrap:wrap; gap:14px; font-size:12px;">
              <label data-tip="Mostra solo immobili, concessioni o contributi intestati a Persone Giuridiche (società, cooperative, associazioni, fondazioni, enti) con denominazione pubblica e P.IVA/CF a 11 cifre." data-tip-title="Solo Persone Giuridiche (PG)" style="cursor:pointer;"><input type="checkbox" id="pat-chk-pg" ${uiState.onlyPg ? 'checked' : ''} /> Solo <strong>Persone Giuridiche (PG)</strong> / società / associazioni</label>
              <label data-tip="Filtra immobili pubblici assegnati in comodato gratuito, uso a canone zero oppure con canone non dichiarato dall’ente." data-tip-title="Canone € 0 / Uso gratuito" style="cursor:pointer;"><input type="checkbox" id="pat-chk-zero" ${uiState.onlyZero ? 'checked' : ''} /> Solo <strong>Canone € 0 / Uso gratuito</strong></label>
              <label data-tip="Filtra contratti o concessioni la cui data di scadenza risulta già trascorsa (possibili proroghe tacite, rinnovi mancati o indennità di occupazione senza titolo)." data-tip-title="Contratti scaduti" style="cursor:pointer;"><input type="checkbox" id="pat-chk-scad" ${uiState.onlyScad ? 'checked' : ''} /> Solo <strong>Scaduti / Indennità occupazione</strong></label>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" id="pat-btn-csv" ${sorted.length ? '' : 'disabled'} data-tip="Scarica in formato Excel/CSV tutti i risultati filtrati."> &#8681; CSV (${fmtInt(sorted.length)})</button>
              <button type="button" class="btn-add-rep" id="pat-btn-rep" ${sorted.length ? '' : 'disabled'} data-tip="Aggiunge questa tabella filtrata a 'I tuoi Report' per esportarla in Word/PDF.">+ Aggiungi a Report</button>
            </div>
          </div>
        </div>

        ${uiState.error ? `<div class="card" style="padding:12px; border-left:4px solid #dc2626; color:#991b1b; margin-bottom:10px;">${esc(uiState.error)}</div>` : ''}

        ${uiState.loading ? `<div class="card" style="padding:28px; text-align:center; color:var(--slate-500);">Interrogazione archivio SQLite FTS5 via HTTP Range in corso...</div>` : `
          <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:10px;">
            <div class="kpi-card" style="padding:10px 12px;" data-tip="Numero di immobili, concessioni o sovvenzioni trovati nella Regione selezionata (limite visualizzazione 3.000 righe per query)."><div class="kpi-lbl">RECORD TROVATI (MAX 3.000)</div><div class="kpi-val" style="font-size:20px;">${fmtInt(sorted.length)}</div><div class="kpi-sub">PG privati/enti: ${fmtInt(totPg)}</div></div>
            <div class="kpi-card" style="padding:10px 12px;" data-tip="Somma dei canoni annui di concessione/locazione o degli importi di contributo dichiarati sui record filtrati."><div class="kpi-lbl">CANONI ANNUI SOMMATI</div><div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtEur(totCanone)}</div><div class="kpi-sub">Sui risultati filtrati</div></div>
            <div class="kpi-card" style="padding:10px 12px;" data-tip="Numero di record con canone annuo pari a € 0 (uso gratuito/comodato) o importo non valorizzato dall’ente pubblico."><div class="kpi-lbl">CANONE € 0 / GRATUITO</div><div class="kpi-val" style="font-size:20px; color:#d97706;">${fmtInt(totZero)}</div><div class="kpi-sub">${sorted.length ? Math.round(totZero * 100 / sorted.length) : 0}% dei risultati</div></div>
            <div class="kpi-card" style="padding:10px 12px;" data-tip="Numero di concessioni o locazioni la cui scadenza contrattuale risulta già superata."><div class="kpi-lbl">SCADUTI / INDENNITÀ</div><div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(totScad)}</div><div class="kpi-sub">Contratti con scadenza trascorsa</div></div>
          </div>
          <div class="table-wrap">
            <table class="data-tbl">
              <thead><tr>
                <th class="pat-sort" data-col="ente_nome" data-tip="Amministrazione proprietaria o erogante (Comune, Regione, ASL, Ministero) e fonte ufficiale del dato (passa il mouse sul codice fonte per la spiegazione)." style="cursor:pointer;">Ente Pubblico${arrow('ente_nome')}</th>
                <th class="pat-sort" data-col="categoria" data-tip="Tipologia di bene o atto (es. Concessione, Locazione, Impianto sportivo, Sovvenzione Art. 26) e titolo giuridico di utilizzo." style="cursor:pointer;">Categoria / Titolo${arrow('categoria')}</th>
                <th class="pat-sort" data-col="indirizzo" data-tip="Indirizzo catastale/stradale dell’immobile, superficie in metri quadri (mq) e oggetto della concessione o del contributo." style="cursor:pointer;">Immobile &amp; Indirizzo${arrow('indirizzo')}</th>
                <th class="pat-sort" data-col="beneficiario_nome" data-tip="Soggetto che utilizza l’immobile o riceve il contributo. Badge PG = Persona Giuridica (società/associazione), PA = Ente pubblico, PF = Persona Fisica oscurata per privacy GDPR." style="cursor:pointer;">Beneficiario / Concessionario (GDPR)${arrow('beneficiario_nome')}</th>
                <th class="pat-sort" data-col="canone_eur" data-tip="Canone annuo versato dal concessionario/affittuario (o importo del contributo per Art. 26, o affitto pagato dal Comune per i Fitti Passivi)." style="cursor:pointer; text-align:right;">Canone/anno${arrow('canone_eur')}</th>
                <th class="pat-sort" data-col="data_scadenza" data-tip="Data di scadenza contrattuale dichiarata dall’ente. Badge rosso 'Scaduta' se antecedente all’anno corrente." style="cursor:pointer;">Scadenza${arrow('data_scadenza')}</th>
                <th data-tip="Link al file/portale ufficiale dell’ente e pulsante FOIA per richiedere in 1 clic copia della concessione o del canone ai sensi del D.Lgs. 33/2013.">Fonte &amp; Azioni</th>
              </tr></thead>
              <tbody>
                ${slice.length ? slice.map(r => `
                  <tr>
                    <td>
                      <strong>${esc(r.ente_nome)}</strong>
                      <div style="font-size:11px; color:var(--slate-500);">${esc(r.comune || r.regione)} · <code>${esc(r.fonte)}</code></div>
                    </td>
                    <td>
                      <span class="badge" style="background:#e0f2fe; color:#0369a1;">${esc(r.categoria)}</span>
                      <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">${esc(r.tipo_titolo)}</div>
                    </td>
                    <td style="max-width:260px;">
                      <div><strong>${esc(r.indirizzo || '—')}</strong>${r.mq > 0 ? ` <span style="font-size:11px; color:var(--slate-500);">(${fmtInt(r.mq)} mq)</span>` : ''}</div>
                      <div style="font-size:11px; color:var(--slate-600);">${esc((r.oggetto || '').slice(0, 120))}</div>
                    </td>
                    <td style="max-width:220px;">
                      <span style="font-size:11px; padding:1px 5px; border-radius:4px; background:${r.sogg_tipo === 'PG' ? '#dcfce7;color:#166534' : (r.sogg_tipo === 'PA' ? '#e0e7ff;color:#3730a3' : '#f1f5f9;color:#64748b')}; font-weight:700;">${esc(r.sogg_tipo)}</span>
                      <span style="font-size:12px;"> ${esc(r.beneficiario_nome)}</span>
                      ${r.beneficiario_cf ? `<div style="font-size:10px; color:var(--slate-500);">P.IVA/CF: ${esc(r.beneficiario_cf)}</div>` : ''}
                    </td>
                    <td style="text-align:right; font-weight:700; white-space:nowrap; color:${r.canone_zero ? '#d97706' : '#0f172a'};">
                      ${r.canone_eur > 0 ? fmtEur(r.canone_eur) : '€ 0 / n.d.'}
                    </td>
                    <td style="white-space:nowrap;">
                      ${r.scaduta ? `<span class="badge" style="background:#fee2e2; color:#991b1b;">Scaduta</span> ` : ''}
                      <span style="font-size:12px;">${esc(r.data_scadenza || '—')}</span>
                    </td>
                    <td style="white-space:nowrap;">
                      ${r.url_fonte ? `<a href="${esc(r.url_fonte)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">Fonte ↗</a>` : ''}
                      <button type="button" class="btn btn-outline btn-sm pat-foia-row" data-cf="${esc(r.ente_cf)}" data-ente="${esc(r.ente_nome)}" data-ogg="${esc((r.indirizzo || r.oggetto || '').slice(0, 80))}" style="padding:2px 7px; font-size:11px;" title="Genera istanza FOIA (D.Lgs. 33/2013) verso questo ente">&#9993; FOIA</button>
                    </td>
                  </tr>
                `).join('') : `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--slate-500);">Nessun risultato con questi filtri. Prova una Pista rapida o cambia Regione.</td></tr>`}
              </tbody>
            </table>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px; color:var(--slate-500);">
            <span>Mostrati ${sorted.length ? (uiState.page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(uiState.page * PAGE_SIZE, sorted.length)} di ${fmtInt(sorted.length)} · <em>GDPR 0-CF verificato</em></span>
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="btn btn-outline btn-sm" id="pat-p-prev" ${uiState.page <= 1 ? 'disabled' : ''}>← Prec</button>
              <span>Pagina ${uiState.page} / ${pages}</span>
              <button type="button" class="btn btn-outline btn-sm" id="pat-p-next" ${uiState.page >= pages ? 'disabled' : ''}>Succ →</button>
            </div>
          </div>
        `}
      `;

      // Wire events
      inner.querySelectorAll('.pat-preset-btn').forEach(b => {
        b.onclick = () => {
          const p = PRESETS.find(x => x.id === b.dataset.pid);
          if (!p) return;
          uiState.reg = p.reg;
          uiState.q = p.q;
          uiState.fonte = p.fonte;
          uiState.onlyPg = !!p.flags.onlyPg;
          uiState.onlyZero = !!p.flags.onlyZero;
          uiState.onlyScad = !!p.flags.onlyScad;
          runPatrimonioQuery(slot, hooks);
        };
      });
      const go = () => {
        uiState.reg = inner.querySelector('#pat-f-reg').value;
        uiState.q = inner.querySelector('#pat-f-q').value;
        uiState.fonte = inner.querySelector('#pat-f-fonte').value;
        uiState.onlyPg = inner.querySelector('#pat-chk-pg').checked;
        uiState.onlyZero = inner.querySelector('#pat-chk-zero').checked;
        uiState.onlyScad = inner.querySelector('#pat-chk-scad').checked;
        runPatrimonioQuery(slot, hooks);
      };
      inner.querySelector('#pat-btn-go').onclick = go;
      inner.querySelector('#pat-f-q').onkeydown = (e) => { if (e.key === 'Enter') go(); };
      inner.querySelector('#pat-f-reg').onchange = go;
      inner.querySelector('#pat-f-fonte').onchange = go;
      inner.querySelector('#pat-chk-pg').onchange = go;
      inner.querySelector('#pat-chk-zero').onchange = go;
      inner.querySelector('#pat-chk-scad').onchange = go;
      inner.querySelectorAll('.pat-sort').forEach(th => {
        th.onclick = () => {
          const c = th.dataset.col;
          if (uiState.sortCol === c) uiState.sortDir = uiState.sortDir === 'desc' ? 'asc' : 'desc';
          else { uiState.sortCol = c; uiState.sortDir = c === 'canone_eur' ? 'desc' : 'asc'; }
          renderInnerContent(slot, hooks);
        };
      });
      const prev = inner.querySelector('#pat-p-prev');
      const next = inner.querySelector('#pat-p-next');
      if (prev) prev.onclick = () => { uiState.page--; renderInnerContent(slot, hooks); };
      if (next) next.onclick = () => { uiState.page++; renderInnerContent(slot, hooks); };
      const csvBtn = inner.querySelector('#pat-btn-csv');
      if (csvBtn) csvBtn.onclick = () => exportCsv(
        sorted, `Patrimonio_Concessioni_${uiState.reg}.csv`,
        ['Fonte', 'Ente', 'CF_Ente', 'Comune', 'Categoria', 'Titolo', 'Indirizzo', 'MQ', 'Oggetto', 'TipoSogg', 'Beneficiario', 'CF_Ben', 'Canone_EUR', 'Scadenza', 'Scaduta', 'URL_Fonte'],
        r => [r.fonte, r.ente_nome, r.ente_cf, r.comune, r.categoria, r.tipo_titolo, r.indirizzo, r.mq, r.oggetto, r.sogg_tipo, r.beneficiario_nome, r.beneficiario_cf, r.canone_eur, r.data_scadenza, r.scaduta, r.url_fonte]
      );
      const repBtn = inner.querySelector('#pat-btn-rep');
      if (repBtn && hooks && hooks.addToReport) {
        repBtn.onclick = () => hooks.addToReport({
          title: `Patrimonio & Concessioni (${uiState.reg.toUpperCase()}${uiState.q ? ' · ' + uiState.q : ''})`,
          subtitle: `${fmtInt(sorted.length)} record · Canoni ${fmtEur(totCanone)} · Scaduti ${fmtInt(totScad)} · Canone €0: ${fmtInt(totZero)}`,
          headers: ['Ente', 'Categoria', 'Indirizzo', 'Beneficiario (GDPR)', 'Canone €', 'Scadenza'],
          rows: sorted.slice(0, 60).map(r => [r.ente_nome, r.categoria, r.indirizzo || r.oggetto, r.beneficiario_nome, r.canone_eur > 0 ? fmtEur(r.canone_eur) : '€ 0', r.data_scadenza || '—']),
        });
      }
      inner.querySelectorAll('.pat-foia-row').forEach(btn => {
        btn.onclick = () => {
          if (hooks && hooks.openFoia) {
            hooks.openFoia({
              cf: btn.dataset.cf,
              ente: btn.dataset.ente,
              subject: `Istanza di Accesso Civico Generalizzato (art. 5 co. 2 D.Lgs. 33/2013) — Concessione/Immobile: ${btn.dataset.ogg}`,
              reason: `Si richiede copia dell'atto di concessione/locazione vigente, del canone applicato e della data di scadenza relativi all'immobile pubblico: ${btn.dataset.ogg}.`,
            });
          }
        };
      });
    } else if (uiState.innerTab === 'docs') {
      const shards = (uiState.manifest && uiState.manifest.shards) || [{ slug: 'lazio', label: 'Lazio' }];
      const rows = uiState.docRows;
      const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      if (uiState.docPage > pages) uiState.docPage = 1;
      const slice = rows.slice((uiState.docPage - 1) * PAGE_SIZE, uiState.docPage * PAGE_SIZE);

      inner.innerHTML = `
        <div class="card" style="padding:14px; margin-bottom:12px;">
          <div style="display:grid; grid-template-columns: 200px 1fr 160px auto; gap:8px; align-items:end;">
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">REGIONE</label>
              <select id="doc-f-reg" style="width:100%; padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
                ${shards.map(s => `<option value="${s.slug}" ${uiState.docReg === s.slug ? 'selected' : ''}>${esc(s.label)}${s.docs != null ? ` (${fmtInt(s.docs)} doc)` : ''}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">CERCA DOCUMENTI UFFICIALI ART. 30 (Comune, canoni, impianti sportivi, concessioni, confiscati...)</label>
              <input id="doc-f-q" type="text" value="${esc(uiState.docQ)}" placeholder="es. canoni attivi, impianti sportivi, concessioni, confiscati, Roma..." style="width:100%; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">FORMATO FILE</label>
              <select id="doc-f-fmt" style="width:100%; padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
                <option value="">Tutti i formati</option>
                <option value="OPEN" ${uiState.docFmt === 'OPEN' ? 'selected' : ''}>Solo Open Data (ODS/CSV/XLSX)</option>
                <option value="PDF" ${uiState.docFmt === 'PDF' ? 'selected' : ''}>Solo PDF</option>
                <option value="ODS" ${uiState.docFmt === 'ODS' ? 'selected' : ''}>ODS</option>
                <option value="CSV" ${uiState.docFmt === 'CSV' ? 'selected' : ''}>CSV</option>
                <option value="XLSX" ${uiState.docFmt === 'XLSX' ? 'selected' : ''}>XLSX</option>
              </select>
            </div>
            <button type="button" id="doc-btn-go" class="btn btn-docx" style="height:35px; padding:0 16px;">&#128269; Cerca Doc</button>
          </div>
        </div>
        ${uiState.docLoading ? `<div class="card" style="padding:28px; text-align:center; color:var(--slate-500);">Caricamento catalogo documenti art. 30...</div>` : `
          <div class="table-wrap">
            <table class="data-tbl">
              <thead><tr>
                <th>Comune</th><th>Categoria Art. 30</th><th>Titolo Documento Ufficiale</th><th>Formato</th><th>Anno</th><th>CMS Portale</th><th>Link Diretto</th>
              </tr></thead>
              <tbody>
                ${slice.length ? slice.map(d => `
                  <tr>
                    <td><strong>${esc(d.ente_nome)}</strong> <span style="font-size:11px; color:var(--slate-500);">(${esc(d.provincia)})</span></td>
                    <td><span class="badge" style="background:#f1f5f9; color:#334155;">${esc(d.subcat)}</span></td>
                    <td style="max-width:340px;">${esc(d.title)}</td>
                    <td><span class="badge" style="background:${['ODS', 'CSV', 'XLSX', 'XLS', 'JSON'].includes(d.fmt) ? '#dcfce7;color:#166534' : '#ffedd5;color:#9a3412'}; font-weight:700;">${esc(d.fmt)}</span></td>
                    <td>${d.anno || '—'}</td>
                    <td style="font-size:11px; color:var(--slate-500);">${esc(d.cms_at)}</td>
                    <td style="white-space:nowrap;">
                      <a href="${esc(d.doc_url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:11px;">Apri file ↗</a>
                    </td>
                  </tr>
                `).join('') : `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--slate-500);">Nessun documento trovato per questi filtri.</td></tr>`}
              </tbody>
            </table>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px; color:var(--slate-500);">
            <span>Trovati ${fmtInt(rows.length)} documenti ufficiali estratti dai portali Amministrazione Trasparente</span>
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="btn btn-outline btn-sm" id="doc-p-prev" ${uiState.docPage <= 1 ? 'disabled' : ''}>← Prec</button>
              <span>Pagina ${uiState.docPage} / ${pages}</span>
              <button type="button" class="btn btn-outline btn-sm" id="doc-p-next" ${uiState.docPage >= pages ? 'disabled' : ''}>Succ →</button>
            </div>
          </div>
        `}
      `;
      const goDoc = () => {
        uiState.docReg = inner.querySelector('#doc-f-reg').value;
        uiState.docQ = inner.querySelector('#doc-f-q').value;
        uiState.docFmt = inner.querySelector('#doc-f-fmt').value;
        runDocsQuery(slot, hooks);
      };
      inner.querySelector('#doc-btn-go').onclick = goDoc;
      inner.querySelector('#doc-f-q').onkeydown = (e) => { if (e.key === 'Enter') goDoc(); };
      inner.querySelector('#doc-f-reg').onchange = goDoc;
      inner.querySelector('#doc-f-fmt').onchange = goDoc;
      const dp = inner.querySelector('#doc-p-prev');
      const dn = inner.querySelector('#doc-p-next');
      if (dp) dp.onclick = () => { uiState.docPage--; renderInnerContent(slot, hooks); };
      if (dn) dn.onclick = () => { uiState.docPage++; renderInnerContent(slot, hooks); };
    } else if (uiState.innerTab === 'audit') {
      // Audit table of ALL 7,896 Comuni combining MEF Patrimonio PA 2024 + AT Portal Census + Art. 30 Format Grade!
      const comuni = (window.APP_DATA && window.APP_DATA.comuni) || [];
      const cmap = PD.comuniMap || {};
      const cmsLeg = PD.cmsLegend || [];
      const q = (uiState.auditQ || '').trim().toLowerCase();
      const regF = (uiState.auditReg || '').toUpperCase();

      const rows = [];
      for (const c of comuni) {
        if (regF && (c.reg || '').toUpperCase() !== regF) continue;
        if (q && !(c.ente || '').toLowerCase().includes(q) && !(c.prov || '').toLowerCase().includes(q) && !(c.cf || '').includes(q)) continue;
        const a = cmap[c.cf] || [-1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, '', ''];
        const rec = {
          id: c.id, cf: c.cf, ente: c.ente, reg: c.reg, prov: c.sigla || c.prov, pop: c.pop || 0,
          mefAdemp: a[0], nImm: a[1], nInut: a[2], nTerzi: a[3], canone: a[4], nZero: a[5], nScad: a[6],
          homeSt: a[7], atSt: a[8], cms: a[9] ? (cmsLeg[a[9] - 1] || '') : '', grade: a[10], nDocs: a[11], atUrl: a[12], art30Url: a[13],
        };
        if (uiState.auditFilter === 'non_ademp' && rec.mefAdemp !== 0) continue;
        if (uiState.auditFilter === 'open_data' && rec.grade !== 4) continue;
        if (uiState.auditFilter === 'pdf_only' && rec.grade !== 2) continue;
        if (uiState.auditFilter === 'at_missing' && (rec.atSt === 1 && rec.art30Url)) continue;
        if (uiState.auditFilter === 'inutil' && rec.nInut < 10) continue;
        if (uiState.auditFilter === 'robots' && rec.homeSt !== 2) continue;
        rows.push(rec);
      }

      rows.sort((a, b) => {
        const k = uiState.auditSort;
        const mul = uiState.auditDir === 'asc' ? 1 : -1;
        if (typeof a[k] === 'number') return (a[k] - b[k]) * mul;
        return String(a[k] || '').localeCompare(String(b[k] || ''), 'it') * mul;
      });
      const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      if (uiState.auditPage > pages) uiState.auditPage = 1;
      const slice = rows.slice((uiState.auditPage - 1) * PAGE_SIZE, uiState.auditPage * PAGE_SIZE);
      const arr = (k) => uiState.auditSort === k ? (uiState.auditDir === 'asc' ? ' ▲' : ' ▼') : ' ⇅';
      const regsList = (PD.byRegion || []).map(r => r.reg).sort();

      inner.innerHTML = `
        <div class="card" style="padding:14px; margin-bottom:12px;">
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
            ${[
              ['all', 'Tutti i 7.896 Comuni'],
              ['non_ademp', `MEF Non-Adempienti 2024 (${fmtInt(m.comuniMefNonAdemp)})`],
              ['inutil', 'Molti Immobili Inutilizzati (≥ 10)'],
              ['open_data', 'Art. 30 Open Data (ODS/CSV/XLSX)'],
              ['pdf_only', 'Art. 30 Solo PDF'],
              ['at_missing', 'Art. 30 Non Rilevato'],
              ['robots', 'Portale blocca bot (robots.txt)'],
            ].map(([k, lb]) => `<button type="button" class="preset-chip pat-af-btn ${uiState.auditFilter === k ? 'active' : ''}" data-af="${k}">${esc(lb)}</button>`).join('')}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input id="pat-a-q" type="text" value="${esc(uiState.auditQ)}" placeholder="Filtra Comune, provincia o CF..." style="flex:1; min-width:200px; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
            <select id="pat-a-reg" style="padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
              <option value="">Tutte le Regioni (20)</option>
              ${regsList.map(r => `<option value="${esc(r)}" ${uiState.auditReg === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-outline btn-sm" id="pat-a-csv">&#8681; CSV (${fmtInt(rows.length)})</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-tbl">
            <thead><tr>
              <th class="pat-asort" data-col="ente" data-tip="Nome del Comune (clicca per aprire la Scheda Bilancio completa), provincia e popolazione." style="cursor:pointer;">Comune${arr('ente')}</th>
              <th class="pat-asort" data-col="mefAdemp" data-tip="Indica se il Comune ha inviato o meno la comunicazione obbligatoria del patrimonio immobiliare al MEF nel 2024 (D.L. 201/2011)." style="cursor:pointer;">MEF 2024${arr('mefAdemp')}</th>
              <th class="pat-asort" data-col="nImm" data-tip="Numero totale di immobili di proprietà o in uso dichiarati dal Comune al MEF." style="cursor:pointer; text-align:right;">Immobili${arr('nImm')}</th>
              <th class="pat-asort" data-col="nInut" data-tip="Immobili comunali dichiarati al MEF come inutilizzati o sfitti." style="cursor:pointer; text-align:right;">Inutilizzati${arr('nInut')}</th>
              <th class="pat-asort" data-col="nTerzi" data-tip="Immobili comunali dati in concessione, affitto o comodato a soggetti terzi." style="cursor:pointer; text-align:right;">A Terzi${arr('nTerzi')}</th>
              <th class="pat-asort" data-col="canone" data-tip="Somma dei canoni annui di concessione/locazione dichiarati al MEF dal Comune." style="cursor:pointer; text-align:right;">Canoni/a${arr('canone')}</th>
              <th class="pat-asort" data-col="cms" data-tip="Software / piattaforma web su cui gira il portale Amministrazione Trasparente del Comune (es. Halley, Designers Italia, ISWeb, DigitalPA, Maggioli)." style="cursor:pointer;">CMS Portale AT${arr('cms')}</th>
              <th class="pat-asort" data-col="grade" data-tip="Qualità tecnica dei dati pubblicati nella sezione Art. 30 (Beni immobili e canoni): Open Data (ottimo) > Tabella HTML > Solo PDF > Sezione vuota." style="cursor:pointer;">Qualità Art. 30${arr('grade')}</th>
              <th data-tip="Link diretto al portale Art. 30 del Comune e pulsante FOIA per richiedere la pubblicazione in formato aperto (art. 5 co. 1 D.Lgs. 33/2013).">Azioni</th>
            </tr></thead>
            <tbody>
              ${slice.map(r => {
                const g = GRADE_LABELS[r.grade] || GRADE_LABELS[0];
                const mefBadge = r.mefAdemp === 1
                  ? '<span class="badge" style="background:#dcfce7;color:#166534;">Adempiente</span>'
                  : (r.mefAdemp === 0 ? '<span class="badge" style="background:#fee2e2;color:#991b1b;">NON Adempiente</span>' : '<span style="color:#94a3b8;">n.d.</span>');
                return `<tr>
                  <td><a href="#" class="pat-open-com" data-id="${esc(r.id)}" style="font-weight:700; color:var(--navy-900);">${esc(r.ente)}</a> <span style="font-size:11px; color:var(--slate-500);">(${esc(r.prov)}) · ${fmtInt(r.pop)} ab.</span></td>
                  <td>${mefBadge}</td>
                  <td style="text-align:right;">${fmtInt(r.nImm)}</td>
                  <td style="text-align:right; color:${r.nInut >= 20 ? '#dc2626' : 'inherit'}; font-weight:${r.nInut >= 20 ? '700' : '400'};">${fmtInt(r.nInut)}</td>
                  <td style="text-align:right;">${fmtInt(r.nTerzi)}</td>
                  <td style="text-align:right; white-space:nowrap;">${r.canone > 0 ? fmtEur(r.canone) : '—'}</td>
                  <td style="font-size:11px;">${r.homeSt === 2 ? '<span style="color:#64748b;">robots.txt Disallow</span>' : (esc(r.cms) || (r.atSt === 2 ? '<span style="color:#b45309;">AT non trovata</span>' : '—'))}</td>
                  <td><span class="badge" style="background:${g.bg}; color:${g.fg};">${esc(g.lbl)}${r.nDocs ? ` (${r.nDocs})` : ''}</span></td>
                  <td style="white-space:nowrap;">
                    ${r.art30Url ? `<a href="${esc(r.art30Url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 6px; font-size:11px;">Art. 30 ↗</a>` : (r.atUrl ? `<a href="${esc(r.atUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 6px; font-size:11px;">AT ↗</a>` : '')}
                    <button type="button" class="btn btn-outline btn-sm pat-foia-civ" data-cf="${esc(r.cf)}" data-ente="${esc(r.ente)}" data-mef="${r.mefAdemp}" data-g="${r.grade}" style="padding:2px 6px; font-size:11px;" title="Accesso Civico Semplice art. 5 co. 1 D.Lgs. 33/2013">&#9993; FOIA</button>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px; color:var(--slate-500);">
          <span>Comuni filtrati: ${fmtInt(rows.length)} / ${fmtInt(comuni.length)}</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="pat-ap-prev" ${uiState.auditPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${uiState.auditPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="pat-ap-next" ${uiState.auditPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      `;

      inner.querySelectorAll('.pat-af-btn').forEach(b => {
        b.onclick = () => { uiState.auditFilter = b.dataset.af; uiState.auditPage = 1; renderInnerContent(slot, hooks); };
      });
      inner.querySelector('#pat-a-q').oninput = (e) => { uiState.auditQ = e.target.value; uiState.auditPage = 1; renderInnerContent(slot, hooks); };
      inner.querySelector('#pat-a-reg').onchange = (e) => { uiState.auditReg = e.target.value; uiState.auditPage = 1; renderInnerContent(slot, hooks); };
      inner.querySelectorAll('.pat-asort').forEach(th => {
        th.onclick = () => {
          const c = th.dataset.col;
          if (uiState.auditSort === c) uiState.auditDir = uiState.auditDir === 'desc' ? 'asc' : 'desc';
          else { uiState.auditSort = c; uiState.auditDir = 'desc'; }
          renderInnerContent(slot, hooks);
        };
      });
      const ap = inner.querySelector('#pat-ap-prev');
      const an = inner.querySelector('#pat-ap-next');
      if (ap) ap.onclick = () => { uiState.auditPage--; renderInnerContent(slot, hooks); };
      if (an) an.onclick = () => { uiState.auditPage++; renderInnerContent(slot, hooks); };
      inner.querySelector('#pat-a-csv').onclick = () => exportCsv(
        rows, 'Audit_Patrimonio_Trasparenza_7896_Comuni.csv',
        ['Comune', 'Provincia', 'Regione', 'CF', 'Popolazione', 'MEF_Adempiente_2024', 'Immobili_Totali', 'Immobili_Inutilizzati', 'Detenzioni_Terzi', 'Canoni_EUR', 'CMS_AT', 'Art30_Qualita', 'Num_Documenti', 'URL_Art30'],
        r => [r.ente, r.prov, r.reg, r.cf, r.pop, r.mefAdemp, r.nImm, r.nInut, r.nTerzi, r.canone, r.cms, (GRADE_LABELS[r.grade] || {}).lbl || '', r.nDocs, r.art30Url || r.atUrl]
      );
      inner.querySelectorAll('.pat-open-com').forEach(a => {
        a.onclick = (e) => { e.preventDefault(); if (hooks && hooks.openDrawerById) hooks.openDrawerById(a.dataset.id); };
      });
      inner.querySelectorAll('.pat-foia-civ').forEach(btn => {
        btn.onclick = () => {
          if (hooks && hooks.openFoia) {
            const nonAd = btn.dataset.mef === '0';
            hooks.openFoia({
              cf: btn.dataset.cf,
              ente: `COMUNE DI ${btn.dataset.ente}`,
              subject: `Istanza di Accesso Civico Semplice (art. 5 co. 1 D.Lgs. 33/2013) — Pubblicazione art. 30 Patrimonio immobiliare e Canoni`,
              reason: nonAd
                ? `Dagli open data MEF "Patrimonio della PA" 2024 l'Ente risulta non adempiente alla comunicazione del patrimonio immobiliare e si richiede la pubblicazione in formato aperto (art. 7 e art. 30 D.Lgs. 33/2013) dell'elenco degli immobili di proprietà e dei canoni di locazione/concessione attivi e passivi.`
                : `Si richiede la pubblicazione in formato aperto (art. 7 e art. 30 D.Lgs. 33/2013) nella sezione Amministrazione Trasparente > Beni immobili e gestione patrimonio dell'elenco aggiornato degli immobili, concessioni e canoni di locazione/affitto attivi e passivi.`,
            });
          }
        };
      });
    }
  }

  function renderView(slot, hooks) {
    const PD = window.PATRIMONIO_DATA;
    if (!PD || !PD.meta) {
      slot.innerHTML = `<div class="card" style="padding:24px; color:var(--slate-500);">Dati Patrimonio &amp; Portali in preparazione...</div>`;
      return;
    }
    const m = PD.meta;
    if (hooks && hooks.region) {
      const sl = normRegToSlug(hooks.region);
      if (sl) { uiState.reg = sl; uiState.docReg = sl; uiState.auditReg = hooks.region.toUpperCase(); }
    }

    const nonAdPct = m.comuniTot ? (m.comuniMefNonAdemp * 100 / m.comuniTot).toFixed(1).replace('.', ',') : '0';
    slot.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(6,1fr); gap:10px; margin-bottom:14px;">
        <div class="kpi-card" style="padding:12px;" data-tip="Totale degli immobili censiti nella banca dati ufficiale MEF 'Patrimonio della PA' 2024 su 11.228 enti pubblici italiani, con quota di beni dichiarati inutilizzati.">
          <div class="kpi-lbl">IMMOBILI PUBBLICI (MEF 2024)</div>
          <div class="kpi-val" style="font-size:21px;">${fmtInt(m.immTot)}</div>
          <div class="kpi-sub">Inutilizzati: <strong style="color:#dc2626;">${fmtInt(m.immInutil)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:12px;" data-tip="Totale dei record ricercabili full-text: concessioni/locazioni MEF 2024 + piloti Roma/Bologna/Napoli + righe estratte dai portali Art. 30 (patrimonio) e Art. 26–27 (sovvenzioni).">
          <div class="kpi-lbl">CONCESSIONI &amp; AFFITTI INDICIZZATI</div>
          <div class="kpi-val" style="font-size:21px; color:#0284c7;">${fmtInt(m.totalIndexedRecords)}</div>
          <div class="kpi-sub">MEF 2024 + Pilota Comuni + Art. 30</div>
        </div>
        <div class="kpi-card" style="padding:12px;" data-tip="Somma dei canoni annui di concessione e locazione dichiarati dalle PA, con evidenza del numero di immobili in uso gratuito o a canone € 0.">
          <div class="kpi-lbl">CANONI ANNUI DICHIARATI</div>
          <div class="kpi-val" style="font-size:21px; color:#059669;">${fmtEur(m.canoneTotEur)}</div>
          <div class="kpi-sub">A € 0 / gratuiti: <strong>${fmtInt(m.canoneZero)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:12px;" data-tip="Comuni italiani che non hanno trasmesso al Ministero dell’Economia (MEF) i dati obbligatori del proprio patrimonio immobiliare 2024.">
          <div class="kpi-lbl">COMUNI MEF NON-ADEMPIENTI</div>
          <div class="kpi-val" style="font-size:21px; color:#dc2626;">${fmtInt(m.comuniMefNonAdemp)}</div>
          <div class="kpi-sub">${nonAdPct}% dei 7.896 Comuni</div>
        </div>
        <div class="kpi-card" style="padding:12px;" data-tip="Censimento automatico dei siti web di tutti i 7.896 Comuni italiani (rispettando robots.txt) per rilevare la piattaforma CMS e le sezioni Amministrazione Trasparente Art. 30 e Art. 26.">
          <div class="kpi-lbl">PORTALI COMUNI CENSITI</div>
          <div class="kpi-val" style="font-size:21px;">${fmtInt(m.censusDone)}</div>
          <div class="kpi-sub">AT ok: ${fmtInt(m.censusAtOk)} · Art. 30: <strong>${fmtInt(m.censusArt30Found)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:12px;" data-tip="Numero di file ufficiali (CSV, ODS, XLSX, PDF) estratti dalle sezioni Art. 30 e Art. 26 dei portali comunali e indicizzati nel catalogo ricercabile (0 CF di persone fisiche).">
          <div class="kpi-lbl">DOCUMENTI ART. 30 ESTRATTI</div>
          <div class="kpi-val" style="font-size:21px; color:#7c3aed;">${fmtInt(m.totalAtDocs)}</div>
          <div class="kpi-sub">GDPR 0-CF verificato (${(m.dbBytes / 1024 / 1024).toFixed(0)} MB FTS5)</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:14px;">
        <div class="card" style="padding:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div>
              <strong style="font-size:13px; color:var(--navy-900);">Piattaforme &amp; CMS dei Portali Comunali (Amministrazione Trasparente)</strong>
              <div style="font-size:11px; color:var(--slate-500);">Distribuzione empirica rilevata su ${fmtInt(m.censusDone)} Comuni italiani (rispettando robots.txt)</div>
            </div>
          </div>
          <div style="height:220px;"><canvas id="pat-chart-cms"></canvas></div>
        </div>
        <div class="card" style="padding:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div>
              <strong style="font-size:13px; color:var(--navy-900);">Non-Adempienza MEF Patrimonio vs Copertura Portali Art. 30 per Regione</strong>
              <div style="font-size:11px; color:var(--slate-500);">Confronto tra mancata comunicazione al MEF 2024 e sezioni art. 30 rilevate online</div>
            </div>
          </div>
          <div style="height:220px;"><canvas id="pat-chart-reg"></canvas></div>
        </div>
      </div>

      <div class="seg-control" id="pat-inner-tabs" style="margin-bottom:12px; flex-wrap:wrap;">
        <button type="button" class="seg-btn ${uiState.innerTab === 'search' ? 'active' : ''}" data-ptab="search">&#128269; Cerca Concessioni &amp; Immobili (${fmtInt(m.totalIndexedRecords)})</button>
        <button type="button" class="seg-btn ${uiState.innerTab === 'docs' ? 'active' : ''}" data-ptab="docs">&#128196; Catalogo Documenti Art. 30 Comuni (${fmtInt(m.totalAtDocs)})</button>
        <button type="button" class="seg-btn ${uiState.innerTab === 'audit' ? 'active' : ''}" data-ptab="audit">&#127963; Audit Trasparenza 7.896 Comuni (MEF + CMS)</button>
      </div>

      <div id="pat-inner-slot"></div>
    `;

    renderCharts(PD);
    slot.querySelectorAll('#pat-inner-tabs .seg-btn').forEach(b => {
      b.onclick = () => {
        uiState.innerTab = b.dataset.ptab;
        slot.querySelectorAll('#pat-inner-tabs .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        if (uiState.innerTab === 'docs' && !uiState.docRows.length) {
          runDocsQuery(slot, hooks);
        } else if (uiState.innerTab === 'search' && !uiState.rows.length) {
          runPatrimonioQuery(slot, hooks);
        } else {
          renderInnerContent(slot, hooks);
        }
      };
    });

    if (uiState.innerTab === 'search' && !uiState.rows.length) {
      runPatrimonioQuery(slot, hooks);
    } else if (uiState.innerTab === 'docs' && !uiState.docRows.length) {
      runDocsQuery(slot, hooks);
    } else {
      renderInnerContent(slot, hooks);
    }
  }

  /** Renders the compact Patrimonio & AT Transparency card inside Scheda Comune drawer */
  function renderComuneCard(m) {
    const PD = window.PATRIMONIO_DATA;
    if (!PD || !PD.comuniMap || !m || !m.cf) return '';
    const a = PD.comuniMap[m.cf];
    if (!a) return '';
    const [mefAd, nImm, nInut, nTerzi, canone, nZero, nScad, homeSt, atSt, cmsIdx, grade, nDocs, atUrl, art30Url, grade26, nDocs26, art26Url] = a;
    const cms = cmsIdx ? (PD.cmsLegend[cmsIdx - 1] || '') : '';
    const g = GRADE_LABELS[grade] || GRADE_LABELS[0];
    const g26 = GRADE_LABELS[grade26 || 0] || GRADE_LABELS[0];
    const mefPill = mefAd === 1
      ? '<span class="badge" style="background:#dcfce7;color:#166534;">MEF 2024: Adempiente</span>'
      : (mefAd === 0 ? '<span class="badge" style="background:#fee2e2;color:#991b1b;">MEF 2024: NON Adempiente</span>' : '');
    const needFoia = (mefAd === 0 || grade <= 2 || !art30Url);

    return `
      <div class="card" style="padding:12px 14px; border-left:4px solid ${mefAd === 0 ? '#dc2626' : '#0284c7'}; background:#f8fafc;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
          <strong style="font-size:13px; color:var(--navy-900);">Patrimonio Immobiliare (MEF 2024) &amp; Portale Amministrazione Trasparente</strong>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${mefPill}
            <span class="badge" style="background:${g.bg}; color:${g.fg};">Art. 30: ${esc(g.lbl)}${nDocs ? ` (${nDocs} doc)` : ''}</span>
            ${(grade26 || nDocs26) ? `<span class="badge" style="background:${g26.bg}; color:${g26.fg};">Art. 26: ${esc(g26.lbl)}${nDocs26 ? ` (${nDocs26} doc)` : ''}</span>` : ''}
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; font-size:12px; margin-bottom:8px;">
          <div><div style="color:var(--slate-500); font-size:10px;">IMMOBILI CENSITI</div><strong>${fmtInt(nImm)}</strong></div>
          <div><div style="color:var(--slate-500); font-size:10px;">INUTILIZZATI</div><strong style="color:${nInut > 0 ? '#dc2626' : 'inherit'};">${fmtInt(nInut)}</strong></div>
          <div><div style="color:var(--slate-500); font-size:10px;">IN CONCESSIONE / TERZI</div><strong>${fmtInt(nTerzi)}</strong> <span style="font-size:10px; color:var(--slate-500);">(€0: ${fmtInt(nZero)})</span></div>
          <div><div style="color:var(--slate-500); font-size:10px;">CANONI ANNUI</div><strong style="color:#059669;">${canone > 0 ? fmtEur(canone) : '—'}</strong></div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between; font-size:11px; color:var(--slate-600);">
          <span>CMS Portale AT: <strong>${homeSt === 2 ? 'robots.txt Disallow' : (esc(cms) || 'Non rilevato')}</strong></span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${art30Url ? `<a href="${esc(art30Url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:11px;">Art. 30 ↗</a>` : (atUrl ? `<a href="${esc(atUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:11px;">Apri AT ↗</a>` : '')}
            ${art26Url ? `<a href="${esc(art26Url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:11px;">Art. 26 ↗</a>` : ''}
            <button type="button" class="btn btn-outline btn-sm" id="dr-btn-pat-search" data-ente="${esc(m.ente)}" data-reg="${esc(normRegToSlug(m.reg))}" style="padding:2px 8px; font-size:11px;">&#128269; Concessioni &amp; Doc</button>
            ${(window.MUNICIPI_UI && window.MUNICIPI_UI.hasCityCf(m.cf)) ? `<button type="button" class="btn btn-outline btn-sm" id="dr-btn-mun-jump" data-cf="${esc(m.cf)}" style="padding:2px 8px; font-size:11px; border-color:#0284c7; color:#0369a1;">&#127963; Municipi &amp; Atti →</button>` : ''}
            ${needFoia ? `<button type="button" class="btn btn-outline btn-sm" id="dr-btn-pat-foia" style="padding:2px 8px; font-size:11px; border-color:#dc2626; color:#991b1b;">&#9993; FOIA Art. 30</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function jumpToComune(enteName, regSlug) {
    uiState.innerTab = 'search';
    uiState.reg = regSlug || 'lazio';
    uiState.q = enteName || '';
    uiState.fonte = '';
    uiState.onlyPg = false;
    uiState.onlyZero = false;
    uiState.onlyScad = false;
    uiState.rows = [];
  }

  window.PATRIMONIO_UI = {
    renderView,
    renderComuneCard,
    jumpToComune,
  };
})();
