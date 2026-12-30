/* ============================================================================
 * Radar Municipi, Quartieri, Circoscrizioni & Atti delle 10 Città Metropolitane
 * (81 Municipi / Municipalità / Circoscrizioni / Quartieri in tutta Italia)
 * Powered by SQLite FTS5 + sql.js-httpvfs HTTP Range su Firebase Hosting Spark.
 * ============================================================================ */
(function () {
  'use strict';

  const FIREBASE_MUNDB_URL = 'https://osservatorio-spesa-italia.web.app/atti_municipi_db';
  const PAGE_SIZE = 40;

  const PRESETS = [
    { id: 'roma_chioschi', label: 'Roma — Chioschi, Edicole & Suolo', city: 'roma', sub: '', tema: 'Chioschi, Edicole & Suolo Pubblico', q: '' },
    { id: 'roma_m1', label: 'Roma — Municipio I (Centro)', city: 'roma', sub: 'Municipio I', tema: '', q: '' },
    { id: 'roma_m2', label: 'Roma — Municipio II (Flaminio/Parioli)', city: 'roma', sub: 'Municipio II', tema: '', q: '' },
    { id: 'roma_m15', label: 'Roma — Municipio XV (Cassia/Flaminia)', city: 'roma', sub: 'Municipio XV', tema: '', q: '' },
    { id: 'roma_m10', label: 'Roma — Municipio X (Ostia/Litorale)', city: 'roma', sub: 'Municipio X', tema: '', q: '' },
    { id: 'milano_chioschi', label: 'Milano — Edicole, OSP & Sport', city: 'milano', sub: '', tema: '', q: 'chiosc* OR edicol* OR sport* OR suolo' },
    { id: 'bologna_delib', label: 'Bologna — Delibere Giunta & Consiglio', city: 'bologna', sub: '', tema: '', fonte: 'BOLOGNA_DELIBERE', q: '' },
    { id: 'firenze_delib', label: 'Firenze — Delibere & 5 Quartieri', city: 'firenze', sub: '', tema: '', fonte: 'FIRENZE_DELIBERE', q: '' },
    { id: 'napoli_mun', label: 'Napoli — 10 Municipalità (Appalti)', city: 'napoli', sub: '', tema: '', q: 'municipalit*' },
  ];

  const st = {
    city: 'roma',
    sub: '',
    tema: '',
    fonte: '',
    q: '',
    rows: [],
    page: 1,
    sortCol: 'anno',
    sortDir: 'desc',
    loading: false,
    error: '',
    manifest: null,
    dbBase: null,
    workers: {},
    chart: null,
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
    return v > 0 ? '€ ' + v.toFixed(0) : '—';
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

  async function detectDbBase() {
    if (st.dbBase && st.manifest) return st.dbBase;
    for (const base of ['./atti_municipi_db', FIREBASE_MUNDB_URL]) {
      try {
        const r = await fetch(`${base}/manifest.json`, { cache: 'no-cache' });
        if (r.ok) {
          const man = await r.json();
          if (!base.startsWith('http')) {
            const firstCity = (man.cities && man.cities[0] && man.cities[0].slug) || 'roma';
            const probe = await fetch(`${base}/${firstCity}/db.sqlite3.000`, {
              headers: { Range: 'bytes=0-15' },
              cache: 'no-cache'
            });
            if (probe.status !== 206) continue;
          }
          st.manifest = man;
          st.dbBase = base;
          return base;
        }
      } catch (_) {}
    }
    throw new Error('Archivio SQLite Municipi non raggiungibile.');
  }

  async function getCityWorker(slug) {
    if (st.workers[slug]) return st.workers[slug];
    const base = await detectDbBase();
    const createDbWorker = window.createDbWorker || (window.sqljsHttpvfs && window.sqljsHttpvfs.createDbWorker);
    if (!createDbWorker) throw new Error('sql.js-httpvfs non caricato');
    const cfgUrl = base.startsWith('http')
      ? `${base}/${slug}/config.json`
      : new URL(`${base}/${slug}/config.json`, window.location.href).href;
    const workerUrl = new URL('./vendor/httpvfs/sqlite.worker.js', window.location.href).href;
    const wasmUrl = new URL('./vendor/httpvfs/sql-wasm.wasm', window.location.href).href;
    const w = await createDbWorker([{ from: 'jsonconfig', configUrl: cfgUrl }], workerUrl, wasmUrl);
    st.workers[slug] = w;
    return w;
  }

  async function runQuery(slot, hooks) {
    st.loading = true;
    st.error = '';
    renderTableSlot(slot, hooks);
    try {
      const w = await getCityWorker(st.city);
      const ftsQ = buildFtsQuery(st.q);
      const where = [];
      const params = [];
      if (st.sub) { where.push('a.sub_ente = ?'); params.push(st.sub); }
      if (st.tema) { where.push('a.tema = ?'); params.push(st.tema); }
      if (st.fonte) { where.push('a.fonte = ?'); params.push(st.fonte); }

      let sql;
      if (ftsQ) {
        where.unshift('atti_fts MATCH ?');
        params.unshift(ftsQ);
        sql = `SELECT a.id, a.citta, a.sub_ente, a.fonte, a.tipo_atto, a.tema, a.numero_atto,
                      a.data_atto, a.anno, a.titolo, a.indirizzo_o_note, a.beneficiario, a.importo_eur, a.url_atto
               FROM atti_fts JOIN atti a ON a.id = atti_fts.rowid
               WHERE ${where.join(' AND ')}
               LIMIT 3000`;
      } else {
        const wc = where.length ? `WHERE ${where.join(' AND ')}` : '';
        sql = `SELECT a.id, a.citta, a.sub_ente, a.fonte, a.tipo_atto, a.tema, a.numero_atto,
                      a.data_atto, a.anno, a.titolo, a.indirizzo_o_note, a.beneficiario, a.importo_eur, a.url_atto
               FROM atti a ${wc}
               LIMIT 3000`;
      }
      let res;
      try {
        res = await w.db.query(sql, params);
      } catch (_) {
        delete st.workers[st.city];
        const w2 = await getCityWorker(st.city);
        res = await w2.db.query(sql, params);
      }
      st.rows = res || [];
      st.page = 1;
    } catch (e) {
      st.error = e.message || String(e);
      st.rows = [];
    } finally {
      st.loading = false;
      renderTableSlot(slot, hooks);
    }
  }

  function exportCsv(rows, filename) {
    const hdr = ['Citta', 'Municipio_Quartiere', 'Fonte', 'Tipo_Atto', 'Tema', 'Numero_CIG', 'Data', 'Anno', 'Titolo_Oggetto', 'Indirizzo_Note', 'Beneficiario_GDPR', 'Importo_EUR', 'URL'];
    const lines = [hdr.join(';')];
    for (const r of rows) {
      lines.push([r.citta, r.sub_ente, r.fonte, r.tipo_atto, r.tema, r.numero_atto, r.data_atto, r.anno, r.titolo, r.indirizzo_o_note, r.beneficiario, r.importo_eur, r.url_atto]
        .map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function renderSubChart(cityObj) {
    if (st.chart) { try { st.chart.destroy(); } catch (_) {} st.chart = null; }
    const cv = document.getElementById('mun-sub-chart');
    if (!cv || !window.Chart || !cityObj) return;
    const subs = (cityObj.subs || []).filter(s => !s.sub.includes('Centrale')).slice(0, 16);
    if (!subs.length) return;
    st.chart = new Chart(cv.getContext('2d'), {
      type: 'bar',
      data: {
        labels: subs.map(s => s.sub.replace('Municipalità ', 'Mun. ').replace('Circoscrizione ', 'Circ. ').replace('Quartiere ', 'Q. ')),
        datasets: [{
          label: 'Atti, Appalti & Concessioni attribuiti',
          data: subs.map(s => s.cnt),
          backgroundColor: subs.map(s => st.sub === s.sub ? '#dc2626' : '#0284c7'),
          borderRadius: 4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true }, x: { ticks: { font: { size: 10 } } } }
      }
    });
  }

  function renderTableSlot(slot, hooks) {
    const box = slot.querySelector('#mun-table-slot');
    if (!box) return;
    const MD = window.MUNICIPI_DATA || {};
    const cityObj = (MD.cities || []).find(c => c.slug === st.city) || (MD.cities || [])[0];
    if (!cityObj) return;

    const sorted = [...st.rows].sort((a, b) => {
      const k = st.sortCol;
      const mul = st.sortDir === 'asc' ? 1 : -1;
      if (k === 'importo_eur' || k === 'anno') return ((Number(a[k]) || 0) - (Number(b[k]) || 0)) * mul;
      return String(a[k] || '').localeCompare(String(b[k] || ''), 'it') * mul;
    });
    const totEur = sorted.reduce((s, r) => s + (Number(r.importo_eur) || 0), 0);
    const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    if (st.page > pages) st.page = 1;
    const slice = sorted.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
    const arr = (k) => st.sortCol === k ? (st.sortDir === 'asc' ? ' ▲' : ' ▼') : ' ⇅';

    if (st.error) {
      box.innerHTML = `<div class="card" style="padding:14px; border-left:4px solid #dc2626; color:#991b1b;">${esc(st.error)}</div>`;
      return;
    }
    if (st.loading) {
      box.innerHTML = `<div class="card" style="padding:26px; text-align:center; color:var(--slate-500);">Interrogazione archivio SQLite FTS5 di <strong>${esc(cityObj.label)}</strong> in corso...</div>`;
      return;
    }

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px; font-size:12px;">
        <span>Trovati <strong>${fmtInt(sorted.length)}</strong> atti/bandi/concessioni${st.sub ? ` in <strong>${esc(st.sub)}</strong>` : ''} · Valore sommato: <strong style="color:#059669;">${fmtEur(totEur)}</strong></span>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-outline btn-sm" id="mun-btn-csv" ${sorted.length ? '' : 'disabled'}>&#8681; CSV (${fmtInt(sorted.length)})</button>
          <button type="button" class="btn-add-rep" id="mun-btn-rep" ${sorted.length ? '' : 'disabled'}>+ Aggiungi a Report</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-tbl">
          <thead><tr>
            <th class="mun-sort" data-col="sub_ente" data-tip="Municipio, Quartiere, Municipalità o Circoscrizione a cui è attribuito l’atto (o 'Centrale' per atti trasversali dell’intera città). Passa il mouse sul codice fonte sotto il badge per i dettagli." style="cursor:pointer;">${esc(cityObj.subType)} / Struttura${arr('sub_ente')}</th>
            <th class="mun-sort" data-col="tipo_atto" data-tip="Natura amministrativa del record (Appalto ANAC, Delibera di Giunta/Consiglio, Concessione, Bene confiscato, OSP/Chiosco) e area tematica." style="cursor:pointer;">Tipo &amp; Tema${arr('tipo_atto')}</th>
            <th class="mun-sort" data-col="anno" data-tip="Anno dell’atto o del bando e relativo codice identificativo (CIG ANAC o numero di delibera/protocollo)." style="cursor:pointer;">Data${arr('anno')}</th>
            <th class="mun-sort" data-col="titolo" data-tip="Oggetto integrale della delibera, dell’appalto o della concessione, con eventuale via/piazza o note di localizzazione." style="cursor:pointer;">Oggetto, Indirizzo &amp; Dettagli${arr('titolo')}</th>
            <th class="mun-sort" data-col="beneficiario" data-tip="Impresa aggiudicataria o concessionario (solo Persone Giuridiche; i dati di persone fisiche sono oscurati per privacy GDPR)." style="cursor:pointer;">Beneficiario / Impresa (GDPR)${arr('beneficiario')}</th>
            <th class="mun-sort" data-col="importo_eur" data-tip="Importo a base d’asta/aggiudicazione (per appalti ANAC) o canone annuo dichiarato (per concessioni e locazioni)." style="cursor:pointer; text-align:right;">Importo / Canone${arr('importo_eur')}</th>
            <th data-tip="Link diretto alla scheda ufficiale dell’atto/CIG e pulsante FOIA per generare in 1 clic un’istanza di Accesso Civico Generalizzato (D.Lgs. 33/2013) verso il Comune/Municipio.">Atto &amp; FOIA</th>
          </tr></thead>
          <tbody>
            ${slice.length ? slice.map(r => `
              <tr>
                <td>
                  <span class="badge" style="background:${r.sub_ente.includes('Centrale') ? '#f1f5f9;color:#475569' : '#e0f2fe;color:#0369a1'}; font-weight:700;">${esc(r.sub_ente)}</span>
                  <div style="font-size:10px; color:var(--slate-500); margin-top:2px;"><code>${esc(r.fonte)}</code></div>
                </td>
                <td>
                  <div style="font-weight:600; font-size:12px;">${esc(r.tipo_atto)}</div>
                  <div style="font-size:11px; color:var(--slate-500);">${esc(r.tema)}</div>
                </td>
                <td style="white-space:nowrap; font-size:12px;">
                  <strong>${r.anno || '—'}</strong>
                  ${r.numero_atto ? `<div style="font-size:10px; color:var(--slate-500);">${esc(r.numero_atto.slice(0, 18))}</div>` : ''}
                </td>
                <td style="max-width:330px;">
                  <div style="font-size:12.5px; color:var(--navy-900);">${esc(r.titolo)}</div>
                  ${r.indirizzo_o_note ? `<div style="font-size:11px; color:#0284c7; margin-top:2px;">&#128205; ${esc(r.indirizzo_o_note)}</div>` : ''}
                </td>
                <td style="max-width:190px; font-size:12px;">${esc(r.beneficiario || '—')}</td>
                <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.importo_eur)}</td>
                <td style="white-space:nowrap;">
                  ${r.url_atto ? `<a href="${esc(r.url_atto)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">Atto ↗</a>` : ''}
                  <button type="button" class="btn btn-outline btn-sm mun-foia-row" data-sub="${esc(r.sub_ente)}" data-tit="${esc((r.titolo || '').slice(0, 75))}" style="padding:2px 7px; font-size:11px;" title="Genera istanza FOIA verso ${esc(cityObj.label)}">&#9993; FOIA</button>
                </td>
              </tr>
            `).join('') : `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--slate-500);">Nessun atto trovato con questi filtri.</td></tr>`}
          </tbody>
        </table>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px; color:var(--slate-500);">
        <span>Mostrati ${sorted.length ? (st.page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(st.page * PAGE_SIZE, sorted.length)} di ${fmtInt(sorted.length)} · <em>GDPR 0-CF verificato</em></span>
        <div style="display:flex; gap:6px; align-items:center;">
          <button type="button" class="btn btn-outline btn-sm" id="mun-p-prev" ${st.page <= 1 ? 'disabled' : ''}>← Prec</button>
          <span>Pagina ${st.page} / ${pages}</span>
          <button type="button" class="btn btn-outline btn-sm" id="mun-p-next" ${st.page >= pages ? 'disabled' : ''}>Succ →</button>
        </div>
      </div>
    `;

    box.querySelectorAll('.mun-sort').forEach(th => {
      th.onclick = () => {
        const c = th.dataset.col;
        if (st.sortCol === c) st.sortDir = st.sortDir === 'desc' ? 'asc' : 'desc';
        else { st.sortCol = c; st.sortDir = (c === 'importo_eur' || c === 'anno') ? 'desc' : 'asc'; }
        renderTableSlot(slot, hooks);
      };
    });
    const bp = box.querySelector('#mun-p-prev');
    const bn = box.querySelector('#mun-p-next');
    if (bp) bp.onclick = () => { st.page--; renderTableSlot(slot, hooks); };
    if (bn) bn.onclick = () => { st.page++; renderTableSlot(slot, hooks); };
    const bcsv = box.querySelector('#mun-btn-csv');
    if (bcsv) bcsv.onclick = () => exportCsv(sorted, `Municipi_Atti_${st.city}.csv`);
    const brep = box.querySelector('#mun-btn-rep');
    if (brep && hooks && hooks.addToReport) {
      brep.onclick = () => hooks.addToReport({
        title: `Municipi & Atti — ${cityObj.label}${st.sub ? ' · ' + st.sub : ''}`,
        subtitle: `${fmtInt(sorted.length)} atti/bandi/concessioni · Totale ${fmtEur(totEur)}`,
        headers: ['Municipio/Struttura', 'Tipo', 'Anno', 'Oggetto / Indirizzo', 'Beneficiario', 'Importo €'],
        rows: sorted.slice(0, 60).map(r => [r.sub_ente, r.tipo_atto, r.anno || '—', `${r.titolo}${r.indirizzo_o_note ? ' (' + r.indirizzo_o_note + ')' : ''}`, r.beneficiario || '—', fmtEur(r.importo_eur)]),
      });
    }
    box.querySelectorAll('.mun-foia-row').forEach(btn => {
      btn.onclick = () => {
        if (hooks && hooks.openFoia) {
          hooks.openFoia({
            cf: cityObj.cf,
            ente: `COMUNE DI ${cityObj.label.toUpperCase()} (${btn.dataset.sub})`,
            subject: `Istanza di Accesso Civico Generalizzato (art. 5 co. 2 D.Lgs. 33/2013) — ${btn.dataset.sub}: ${btn.dataset.tit}`,
            reason: `Si richiede copia integrale degli atti, graduatorie, canoni/importi e determine dirigenziali relativi a: "${btn.dataset.tit}" di competenza di ${btn.dataset.sub} (${cityObj.label}).`,
          });
        }
      };
    });
  }

  function renderView(slot, hooks) {
    const MD = window.MUNICIPI_DATA;
    if (!MD || !MD.cities) {
      slot.innerHTML = `<div class="card" style="padding:20px;">Dati Municipi &amp; Città Metropolitane non disponibili.</div>`;
      return;
    }
    const m = MD.meta || {};
    const cityObj = MD.cities.find(c => c.slug === st.city) || MD.cities[0];
    const subs = cityObj.subs || [];
    const temi = (cityObj.byTema || []).map(x => x[0]);
    const fonti = (cityObj.byFonte || []).map(x => x[0]);

    slot.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:11px 13px;" data-tip="Le 10 maggiori Città Metropolitane italiane suddivise negli 81 enti sub-comunali (Municipi a Roma/Milano/Genova/Bari, Quartieri a Bologna/Firenze, Municipalità a Napoli/Venezia, Circoscrizioni a Torino/Palermo)."><div class="kpi-lbl">CITTÀ METROPOLITANE &amp; MUNICIPI</div><div class="kpi-val" style="font-size:21px;">${m.citiesCount} città · ${m.totalSubs}</div><div class="kpi-sub">Municipi, Municipalità, Circoscrizioni, Quartieri</div></div>
        <div class="kpi-card" style="padding:11px 13px;" data-tip="Totale di appalti ANAC 2017–2026, delibere di Giunta/Consiglio, concessioni patrimoniali, chioschi e beni confiscati indicizzati nelle 10 città, con quota attribuita a uno specifico Municipio/Quartiere."><div class="kpi-lbl">ATTI, DELIBERE &amp; BANDI INDICIZZATI</div><div class="kpi-val" style="font-size:21px; color:#0284c7;">${fmtInt(m.totalRecords)}</div><div class="kpi-sub">Attribuiti a singolo Municipio/Quartiere: <strong>${fmtInt(m.subAttributedRecords)}</strong></div></div>
        <div class="kpi-card" style="padding:11px 13px;" data-tip="Numero di atti disponibili nell’archivio SQLite FTS5 dedicato alla città selezionata e numero di atti agganciati ai suoi singoli Municipi/Quartieri."><div class="kpi-lbl">${esc(cityObj.label.toUpperCase())} — ATTI NELLO SHARD</div><div class="kpi-val" style="font-size:21px; color:#059669;">${fmtInt(cityObj.total)}</div><div class="kpi-sub">${cityObj.nSubs} ${esc(cityObj.subType)} · Sub-comunali: <strong>${fmtInt(cityObj.subTotal)}</strong></div></div>
        <div class="kpi-card" style="padding:11px 13px;" data-tip="Somma degli importi di appalti e canoni annui negli atti indicizzati per questa città (0 CF di persone fisiche, GDPR verificato)."><div class="kpi-lbl">${esc(cityObj.label.toUpperCase())} — VALORE APPALTI/CANONI</div><div class="kpi-val" style="font-size:21px;">${fmtEur(cityObj.eurTot)}</div><div class="kpi-sub">GDPR 0-CF · Archivi SQLite FTS5 (${(m.dbBytes / 1024 / 1024).toFixed(0)} MB)</div></div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:10px;">
          <span style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Scegli Città:</span>
          ${MD.cities.map(c => `<button type="button" class="preset-chip mun-city-btn ${c.slug === st.city ? 'active' : ''}" data-city="${c.slug}"><strong>${esc(c.label)}</strong> (${c.nSubs} ${esc(c.subType)} · ${fmtInt(c.total)})</button>`).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:8px 10px; background:#f8fafc; border-radius:7px; font-size:12px; color:var(--slate-600);">
          <span style="flex:1; min-width:260px;">${esc(cityObj.note)}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <a href="${esc(cityObj.alboUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11px;">Albo Pretorio ${esc(cityObj.label)} ↗</a>
            <a href="${esc(cityObj.bandiUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11px;">Bandi / Open Data ${esc(cityObj.label)} ↗</a>
            <button type="button" class="btn btn-outline btn-sm" id="mun-city-foia" style="font-size:11px; border-color:#0284c7; color:#0369a1;">&#9993; FOIA ${esc(cityObj.label)}</button>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Clicca un singolo ${esc(cityObj.subType)} di ${esc(cityObj.label)} per filtrare subito gli atti:</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; max-height:195px; overflow-y:auto;">
            <button type="button" class="preset-chip mun-sub-btn ${!st.sub ? 'active' : ''}" data-sub="">Tutti (${fmtInt(cityObj.total)})</button>
            ${subs.map(s => `<button type="button" class="preset-chip mun-sub-btn ${st.sub === s.sub ? 'active' : ''}" data-sub="${esc(s.sub)}">${esc(s.sub)} <strong>(${fmtInt(s.cnt)})</strong></button>`).join('')}
          </div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Distribuzione atti per ${esc(cityObj.subType)} (${esc(cityObj.label)})</div>
          <div style="height:175px;"><canvas id="mun-sub-chart"></canvas></div>
        </div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; align-items:center;">
          <span style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Piste rapide:</span>
          ${PRESETS.map(p => `<button type="button" class="preset-chip mun-preset-btn" data-pid="${p.id}">${esc(p.label)}</button>`).join('')}
        </div>
        <div style="display:grid; grid-template-columns:1fr 200px 180px auto; gap:8px; align-items:end;">
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">CERCA FULL-TEXT IN ${esc(cityObj.label.toUpperCase())} (via, piazza, chiosco, scuola, parco, ditta, CIG, delibera...)</label>
            <input id="mun-f-q" type="text" value="${esc(st.q)}" placeholder="es. chiosc*, Flaminio, Ostia, scuola, asfalt*, parco, sport..." style="width:100%; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">TEMA</label>
            <select id="mun-f-tema" style="width:100%; padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
              <option value="">Tutti i temi</option>
              ${temi.map(t => `<option value="${esc(t)}" ${st.tema === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">FONTE</label>
            <select id="mun-f-fonte" style="width:100%; padding:7px 9px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
              <option value="">Tutte le fonti</option>
              ${fonti.map(f => `<option value="${esc(f)}" ${st.fonte === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}
            </select>
          </div>
          <button type="button" id="mun-btn-go" class="btn btn-docx" style="height:35px; padding:0 16px;">&#128269; Cerca</button>
        </div>
      </div>

      <div id="mun-table-slot"></div>
    `;

    renderSubChart(cityObj);

    slot.querySelectorAll('.mun-city-btn').forEach(b => {
      b.onclick = () => {
        st.city = b.dataset.city;
        st.sub = ''; st.tema = ''; st.fonte = ''; st.q = ''; st.rows = [];
        renderView(slot, hooks);
      };
    });
    slot.querySelectorAll('.mun-sub-btn').forEach(b => {
      b.onclick = () => {
        st.sub = b.dataset.sub;
        renderView(slot, hooks);
      };
    });
    slot.querySelectorAll('.mun-preset-btn').forEach(b => {
      b.onclick = () => {
        const p = PRESETS.find(x => x.id === b.dataset.pid);
        if (!p) return;
        st.city = p.city;
        st.sub = p.sub || '';
        st.tema = p.tema || '';
        st.fonte = p.fonte || '';
        st.q = p.q || '';
        st.rows = [];
        renderView(slot, hooks);
      };
    });
    const go = () => {
      st.q = slot.querySelector('#mun-f-q').value;
      st.tema = slot.querySelector('#mun-f-tema').value;
      st.fonte = slot.querySelector('#mun-f-fonte').value;
      runQuery(slot, hooks);
    };
    slot.querySelector('#mun-btn-go').onclick = go;
    slot.querySelector('#mun-f-q').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    slot.querySelector('#mun-f-tema').onchange = go;
    slot.querySelector('#mun-f-fonte').onchange = go;
    const bcf = slot.querySelector('#mun-city-foia');
    if (bcf && hooks && hooks.openFoia) {
      bcf.onclick = () => hooks.openFoia({
        cf: cityObj.cf,
        ente: `COMUNE DI ${cityObj.label.toUpperCase()}`,
        subject: `Istanza di Accesso Civico Generalizzato (art. 5 co. 2 D.Lgs. 33/2013) — Atti, bandi chioschi/concessioni e determine dei ${cityObj.subType}`,
        reason: `Si richiede l'elenco tabellare in formato aperto (CSV/ODS) dei bandi, concessioni di suolo pubblico/chioschi, impianti sportivi e determine dirigenziali di aggiudicazione di competenza dei ${cityObj.nSubs} ${cityObj.subType} del Comune di ${cityObj.label}.`,
      });
    }

    runQuery(slot, hooks);
  }

  function jumpToCity(cf) {
    const MD = window.MUNICIPI_DATA;
    if (!MD || !MD.cities) return false;
    const found = MD.cities.find(c => c.cf === cf);
    if (!found) return false;
    st.city = found.slug;
    st.sub = ''; st.tema = ''; st.fonte = ''; st.q = ''; st.rows = [];
    return true;
  }

  function hasCityCf(cf) {
    const MD = window.MUNICIPI_DATA;
    return !!(MD && MD.cities && MD.cities.some(c => c.cf === cf));
  }

  window.MUNICIPI_UI = {
    renderView,
    jumpToCity,
    hasCityCf,
  };
})();
