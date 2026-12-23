/* ============================================================================
 * Leggi di Bilancio (2019–2026), Allineamento Politico-Territoriale & Lobbying
 * Analisi documentale, statistica e bipartisan su fonti ufficiali (GDPR 0-CF16)
 * ============================================================================ */
(function () {
  'use strict';

  const PAGE_SIZE = 35;

  const GOV_COLORS = {
    'Conte I':  '#d97706',
    'Conte II': '#0284c7',
    'Draghi':   '#7c3aed',
    'Meloni':   '#0f766e',
  };

  const AREA_COLORS = {
    'Centrodestra': '#0369a1',
    'Centrosinistra': '#dc2626',
    'Lista Civica': '#64748b',
    'Movimento 5 Stelle': '#d97706',
    'Autonomisti / Territoriali': '#059669',
  };

  const st = {
    tab: 'allocs', // allocs | alignment | lobby | method
    // Tab 1 filters
    gov: '',
    yr: '',
    tipo: '',
    reg: '',
    q: '',
    onlyMicro: false,
    hideCentral: true,
    showRecurring: false,
    sortCol: 'yr',
    sortDir: 'desc',
    page: 1,
    // Tab 2 filters
    cohort: 'all15k',
    trendMetric: 'u4', // u4 | totE
    // Tab 3 filters
    lobbyMode: 'cross', // cross | all
    lobbyQ: '',
    lobbyOnlyLdb: false,
    lobbyRole: '',
    lobbySortCol: 'anacEur',
    lobbySortDir: 'desc',
    lobbyPage: 1,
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
    return v > 0 ? '€ ' + v.toFixed(0) : '—';
  }
  function fmtDec(n, dec = 1) {
    if (n == null || Number.isNaN(Number(n))) return '—';
    return Number(n).toFixed(dec).replace('.', ',');
  }
  function fmtSign(n, dec = 1) {
    if (n == null || Number.isNaN(Number(n))) return '—';
    const v = Number(n);
    return (v > 0 ? '+' : '') + v.toFixed(dec).replace('.', ',');
  }

  function destroyCharts() {
    for (const k of Object.keys(st.charts)) {
      try { st.charts[k].destroy(); } catch (_) {}
      delete st.charts[k];
    }
  }

  function exportCsv(headers, rows, filename) {
    const lines = [headers.join(';')];
    for (const r of rows) {
      lines.push(r.map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function sortIcon(activeCol, activeDir, col) {
    if (activeCol !== col) return ' <span style="opacity:.35;">↕</span>';
    return activeDir === 'asc' ? ' ▲' : ' ▼';
  }

  function pBadge(p) {
    if (p == null) return '<span class="badge">n/d</span>';
    if (p < 0.01) return `<span style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;background:#fef3c7;color:#92400e;">p = ${p.toFixed(4)} (p &lt; 0,01)</span>`;
    if (p < 0.05) return `<span style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;background:#ffedd5;color:#9a3412;">p = ${p.toFixed(3)} (p &lt; 0,05)</span>`;
    return `<span style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:600;background:#f1f5f9;color:#475569;">p = ${p.toFixed(3)} (non signif.)</span>`;
  }

  // ── TAB 1: LEGGI DI BILANCIO & MICRO-STANZIAMENTI ──────────────────────────
  function getFilteredAllocs(D) {
    const q = (st.q || '').trim().toLowerCase();
    return (D.allocs || []).filter(x => {
      if (st.gov && x.gov !== st.gov) return false;
      if (st.yr && String(x.yr) !== String(st.yr)) return false;
      if (st.tipo && x.tipo !== st.tipo) return false;
      if (st.reg && x.reg !== st.reg) return false;
      if (st.onlyMicro && !x.micro) return false;
      if (st.hideCentral && x.tipo === 'Ente Nazionale / Previdenza') return false;
      if (q) {
        const hay = `${x.ben} ${x.txt} ${x.reg} ${x.com} ${x.law} ${x.tipo} ${x.area}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderAllocsTab(body, D, hooks) {
    const filtered = getFilteredAllocs(D);
    const mult = st.sortDir === 'asc' ? 1 : -1;
    const sorted = filtered.slice().sort((a, b) => {
      const c = st.sortCol;
      if (c === 'eur' || c === 'yr' || c === 'comma') return ((Number(a[c]) || 0) - (Number(b[c]) || 0)) * mult;
      return String(a[c] || '').localeCompare(String(b[c] || ''), 'it') * mult;
    });
    const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    if (st.page > pages) st.page = 1;
    const slice = sorted.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
    const totEur = sorted.reduce((s, r) => s + (Number(r.eur) || 0), 0);
    const microCnt = sorted.filter(r => r.micro).length;

    const types = (D.byType || []).map(x => x[0]);
    const regs = Array.from(new Set((D.allocs || []).map(x => x.reg).filter(Boolean))).sort();

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:1.15fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Stanziamenti nominali &amp; micro-contributi (&le; € 2M) per Legge di Bilancio (2019–2026)
          </div>
          <div style="height:200px;"><canvas id="pol-ch-laws"></canvas></div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Stanziamenti territoriali espliciti nelle 8 Manovre (€ pro-capite per Regione)
          </div>
          <div style="height:200px;"><canvas id="pol-ch-regs"></canvas></div>
        </div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:10px;">
          <span style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Governo:</span>
          ${['', 'Conte I', 'Conte II', 'Draghi', 'Meloni'].map(g => {
            const lbl = g || 'Tutti i 4 Governi';
            const cnt = g ? (D.byGov || []).find(x => x.gov === g)?.cnt || 0 : (D.meta?.totalNamedAllocs || 0);
            return `<button type="button" class="preset-chip pol-gov-btn ${st.gov === g ? 'active' : ''}" data-gov="${esc(g)}">${esc(lbl)} (${cnt})</button>`;
          }).join('')}
          <button type="button" class="preset-chip ${st.showRecurring ? 'active' : ''}" id="pol-btn-rec" style="margin-left:auto; border-color:#7c3aed; color:${st.showRecurring ? '#fff' : '#6d28d9'};">
            &#128257; Beneficiari Ricorrenti (${(D.recurring || []).length})
          </button>
        </div>

        <div style="display:grid; grid-template-columns:1.4fr 110px 180px 160px; gap:8px; align-items:end; margin-bottom:8px;">
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">CERCA BENEFICIARIO, COMUNE, FONDAZIONE, PAROLA CHIAVE</label>
            <input id="pol-f-q" type="text" value="${esc(st.q)}" placeholder="es. Fondazione, Trento, Teatro, Giubileo, Ponte, RFI, ospedale..." style="width:100%; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">ANNO</label>
            <select id="pol-f-yr" style="width:100%; padding:7px 8px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
              <option value="">2019–2026</option>
              ${(D.byLaw || []).map(l => `<option value="${l.yr}" ${String(st.yr) === String(l.yr) ? 'selected' : ''}>${l.yr} (${l.gov})</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">TIPO BENEFICIARIO</label>
            <select id="pol-f-tipo" style="width:100%; padding:7px 8px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
              <option value="">Tutti i tipi</option>
              ${types.map(t => `<option value="${esc(t)}" ${st.tipo === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">REGIONE</label>
            <select id="pol-f-reg" style="width:100%; padding:7px 8px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
              <option value="">Tutte</option>
              ${regs.map(r => `<option value="${esc(r)}" ${st.reg === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; justify-content:space-between; font-size:12px;">
          <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center;">
            <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer; font-weight:600; color:var(--navy-900);">
              <input type="checkbox" id="pol-chk-micro" ${st.onlyMicro ? 'checked' : ''} /> Solo micro-stanziamenti (&le; € 2M)
            </label>
            <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer; color:var(--slate-700);">
              <input type="checkbox" id="pol-chk-central" ${st.hideCentral ? 'checked' : ''} /> Nascondi Enti Previdenziali/Fiscali (INPS, INAIL, Agenzie)
            </label>
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <span style="color:var(--slate-600);"><strong>${fmtInt(sorted.length)}</strong> commi · <strong>${microCnt}</strong> micro · Totale: <strong>${fmtEur(totEur)}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" id="pol-btn-csv">&#128229; CSV</button>
            <button type="button" class="btn btn-outline btn-sm" id="pol-btn-rep">&#10133; Report</button>
          </div>
        </div>
      </div>

      ${st.showRecurring ? `
        <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #7c3aed;">
          <div style="font-size:13px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Beneficiari ricorrenti su più Leggi di Bilancio (2019–2026) — confronto Bipartisan vs Singolo Governo
          </div>
          <div style="overflow-x:auto; max-height:260px; overflow-y:auto;">
            <table class="data-table" style="width:100%; font-size:12px;">
              <thead>
                <tr>
                  <th>Beneficiario</th>
                  <th>Tipo</th>
                  <th>Regione</th>
                  <th style="text-align:right;">N. Commi</th>
                  <th>Governi</th>
                  <th>Anni</th>
                  <th style="text-align:right;">Totale €</th>
                </tr>
              </thead>
              <tbody>
                ${(D.recurring || []).map(r => `
                  <tr>
                    <td><strong>${esc(r.ben)}</strong></td>
                    <td>${esc(r.tipo)}</td>
                    <td>${esc(r.reg || 'Nazionale')}</td>
                    <td style="text-align:right; font-weight:700;">${r.cnt}</td>
                    <td>
                      ${r.bipartisan
                        ? `<span style="padding:2px 6px;border-radius:99px;font-size:10px;font-weight:700;background:#dcfce7;color:#166534;">Bipartisan</span> `
                        : `<span style="padding:2px 6px;border-radius:99px;font-size:10px;font-weight:700;background:#fef3c7;color:#92400e;">1 Governo</span> `}
                      ${esc((r.govs || []).join(', '))}
                    </td>
                    <td>${esc((r.years || []).join(', '))}</td>
                    <td style="text-align:right; font-weight:700;">${fmtEur(r.eur)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              <tr>
                <th class="pol-sort" data-col="yr" style="cursor:pointer;">Anno / Legge${sortIcon(st.sortCol, st.sortDir, 'yr')}</th>
                <th class="pol-sort" data-col="gov" style="cursor:pointer;">Governo${sortIcon(st.sortCol, st.sortDir, 'gov')}</th>
                <th class="pol-sort" data-col="ben" style="cursor:pointer;">Beneficiario Nominale${sortIcon(st.sortCol, st.sortDir, 'ben')}</th>
                <th class="pol-sort" data-col="tipo" style="cursor:pointer;">Tipo${sortIcon(st.sortCol, st.sortDir, 'tipo')}</th>
                <th class="pol-sort" data-col="reg" style="cursor:pointer;">Territorio / Sindaco${sortIcon(st.sortCol, st.sortDir, 'reg')}</th>
                <th class="pol-sort" data-col="eur" style="cursor:pointer; text-align:right;">Importo Stimato${sortIcon(st.sortCol, st.sortDir, 'eur')}</th>
                <th>Estratto Articolo 1 (Normattiva)</th>
                <th>Fonte</th>
              </tr>
            </thead>
            <tbody>
              ${slice.length ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${r.yr}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.law)} · c.${r.comma}</span></td>
                  <td style="white-space:nowrap;"><span style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;color:#fff;background:${GOV_COLORS[r.gov] || '#475569'};">${esc(r.gov)}</span></td>
                  <td style="max-width:210px;"><strong>${esc(r.ben)}</strong>${r.micro ? ' <span style="padding:1px 5px;border-radius:4px;font-size:10px;background:#fef3c7;color:#92400e;font-weight:700;">MICRO</span>' : ''}${r.rec ? ' <span style="padding:1px 5px;border-radius:4px;font-size:10px;background:#e0f2fe;color:#0369a1;">pluriennale</span>' : ''}</td>
                  <td style="font-size:11px;">${esc(r.tipo)}</td>
                  <td style="font-size:11px;">
                    ${esc(r.reg || 'Nazionale')}
                    ${r.area ? `<br/><span style="color:var(--slate-500);">Sindaco: <strong>${esc(r.area)}</strong></span>` : ''}
                  </td>
                  <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.eur)}</td>
                  <td style="max-width:320px; font-size:11px; color:var(--slate-600); line-height:1.35;">${esc(r.txt)}${r.txt && r.txt.length >= 305 ? '…' : ''}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">Art.1 c.${r.comma} ↗</a></td>
                </tr>
              `).join('') : `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--slate-500);">Nessuno stanziamento trovato con i filtri correnti.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${sorted.length ? (st.page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(st.page * PAGE_SIZE, sorted.length)} di ${fmtInt(sorted.length)} commi · <em>Fonte: Normattiva XML/AKN</em></span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="pol-p-prev" ${st.page <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.page} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="pol-p-next" ${st.page >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    // Charts
    if (window.Chart) {
      const c1 = body.querySelector('#pol-ch-laws');
      if (c1) {
        const laws = D.byLaw || [];
        st.charts.laws = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: laws.map(l => `${l.yr} (${l.gov})`),
            datasets: [
              { label: 'Tutti i commi nominativi', data: laws.map(l => l.cnt), backgroundColor: laws.map(l => GOV_COLORS[l.gov] || '#64748b'), borderRadius: 4 },
              { label: 'Micro-stanziamenti ≤ € 2M', data: laws.map(l => l.microCnt), backgroundColor: '#f59e0b', borderRadius: 4 },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }, scales: { y: { beginAtZero: true } } },
        });
      }
      const c2 = body.querySelector('#pol-ch-regs');
      if (c2) {
        const rtop = (D.byRegion || []).slice(0, 12);
        st.charts.regs = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: rtop.map(r => r.reg.length > 15 ? r.reg.slice(0, 14) + '…' : r.reg),
            datasets: [{ label: '€ / abitante (2019–2026)', data: rtop.map(r => r.eurPc), backgroundColor: '#0284c7', borderRadius: 4 }],
          },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true }, y: { ticks: { font: { size: 10 } } } } },
        });
      }
    }

    // Events
    body.querySelectorAll('.pol-gov-btn').forEach(b => {
      b.onclick = () => { st.gov = b.dataset.gov; st.page = 1; renderTabBody(body, D, hooks); };
    });
    const brec = body.querySelector('#pol-btn-rec');
    if (brec) brec.onclick = () => { st.showRecurring = !st.showRecurring; renderTabBody(body, D, hooks); };
    const fq = body.querySelector('#pol-f-q');
    if (fq) {
      let tmr;
      fq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = fq.value; st.page = 1; renderTabBody(body, D, hooks); }, 220); };
    }
    body.querySelector('#pol-f-yr').onchange = (e) => { st.yr = e.target.value; st.page = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#pol-f-tipo').onchange = (e) => { st.tipo = e.target.value; st.page = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#pol-f-reg').onchange = (e) => { st.reg = e.target.value; st.page = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#pol-chk-micro').onchange = (e) => { st.onlyMicro = e.target.checked; st.page = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#pol-chk-central').onchange = (e) => { st.hideCentral = e.target.checked; st.page = 1; renderTabBody(body, D, hooks); };
    body.querySelectorAll('.pol-sort').forEach(th => {
      th.onclick = () => {
        const c = th.dataset.col;
        if (st.sortCol === c) st.sortDir = st.sortDir === 'desc' ? 'asc' : 'desc';
        else { st.sortCol = c; st.sortDir = (c === 'eur' || c === 'yr') ? 'desc' : 'asc'; }
        renderTabBody(body, D, hooks);
      };
    });
    const bp = body.querySelector('#pol-p-prev'), bn = body.querySelector('#pol-p-next');
    if (bp) bp.onclick = () => { st.page--; renderTabBody(body, D, hooks); };
    if (bn) bn.onclick = () => { st.page++; renderTabBody(body, D, hooks); };
    body.querySelector('#pol-btn-csv').onclick = () => exportCsv(
      ['Anno', 'Legge', 'Governo', 'Comma', 'Beneficiario', 'Tipo', 'Micro_2M', 'Regione', 'Area_Sindaco', 'Importo_EUR', 'Estratto', 'URL_Normattiva'],
      sorted.map(r => [r.yr, r.law, r.gov, r.comma, r.ben, r.tipo, r.micro ? 'SI' : 'NO', r.reg, r.area, r.eur, r.txt, r.url]),
      `Leggi_Bilancio_2019_2026${st.gov ? '_' + st.gov.replace(/\s+/g, '') : ''}.csv`
    );
    const brep = body.querySelector('#pol-btn-rep');
    if (brep && hooks && hooks.addToReport) {
      brep.onclick = () => hooks.addToReport({
        title: `Leggi di Bilancio 2019–2026 — Stanziamenti Nominali${st.gov ? ' (' + st.gov + ')' : ''}`,
        subtitle: `${fmtInt(sorted.length)} commi (${microCnt} micro ≤ € 2M) · Totale stimato ${fmtEur(totEur)}`,
        headers: ['Anno/Legge', 'Governo', 'Beneficiario', 'Tipo', 'Regione', 'Importo €', 'Normattiva'],
        rows: sorted.slice(0, 60).map(r => [`${r.yr} (${r.law} c.${r.comma})`, r.gov, r.ben, r.tipo, r.reg || 'Nazionale', fmtEur(r.eur), r.url]),
      });
    }
  }

  // ── TAB 2: ALLINEAMENTO POLITICO-TERRITORIALE & DiD 2017–2025 ──────────────
  function renderAlignmentTab(body, D, hooks) {
    const al = D.alignment || {};
    const cohorts = [
      { k: 'all15k', lbl: 'Comuni ≥ 15.000 ab. (Italia)' },
      { k: 'nord15k', lbl: 'Nord (≥ 15k)' },
      { k: 'centro15k', lbl: 'Centro (≥ 15k)' },
      { k: 'sud15k', lbl: 'Sud & Isole (≥ 15k)' },
      { k: 'allComuni', lbl: 'Tutti i 7.771 Comuni' },
    ];
    const coh = al[st.cohort] || al.all15k || { rows: [], tests: {}, trends: {}, trendYears: [] };
    const t = coh.tests || {};
    const rows = coh.rows || [];
    const cohLbl = cohorts.find(c => c.k === st.cohort)?.lbl || '';

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between;">
          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
            <span style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Coorte di confronto:</span>
            ${cohorts.map(c => `<button type="button" class="preset-chip pol-coh-btn ${st.cohort === c.k ? 'active' : ''}" data-coh="${c.k}">${esc(c.lbl)}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" id="pol-al-csv">&#128229; CSV</button>
            <button type="button" class="btn btn-outline btn-sm" id="pol-al-rep">&#10133; Report</button>
          </div>
        </div>
        <div style="margin-top:8px; font-size:12px; color:var(--slate-600); line-height:1.45;">
          <strong>Disegno Difference-in-Differences (DiD):</strong> confronta la variazione media per abitante tra il triennio <strong>2019–2021</strong> (Governi Conte I/II) e il triennio <strong>2023–2025</strong> (Governo Meloni) nei Comuni con Sindaco di <strong>Centrodestra</strong> rispetto a quelli di <strong>Centrosinistra</strong> (eletti entro il 2024, fonte <em>Anagrafe Amministratori Viminale DAIT</em> × <em>SIOPE MEF</em>). Nei Comuni &lt; 15.000 ab. l'80%+ dei sindaci è in liste civiche; la coorte <strong>&ge; 15.000 ab.</strong> isola i Comuni con coalizioni partitiche esplicite.
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">DiD INVESTIMENTI (Δ u4/ab 23-25 vs 19-21)</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.didU4?.diff, 2)} €/ab</div>
          <div class="kpi-sub">CDX (n=${t.didU4?.n1 || 0}) vs CSX (n=${t.didU4?.n2 || 0}) · ${pBadge(t.didU4?.p)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">DiD ENTRATE TOTALI (Δ totE/ab 23-25 vs 19-21)</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.didTotE?.diff, 1)} €/ab</div>
          <div class="kpi-sub">t = ${fmtDec(t.didTotE?.t, 2)} · ${pBadge(t.didTotE?.p)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">LIVELLO 2025 — INVESTIMENTI (u4/ab)</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.u4?.diff, 1)} €/ab</div>
          <div class="kpi-sub">CDX − CSX · ${pBadge(t.u4?.p)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">APPALTI ANAC 2017–26 (€/ab)</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.anac?.diff, 1)} €/ab</div>
          <div class="kpi-sub">CDX − CSX · ${pBadge(t.anac?.p)}</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:8px;">
            <span style="font-size:12px; font-weight:700; color:var(--navy-900);">Serie storica 2017–2025 (Parallel Trends · cambio governo ott. 2022)</span>
            <div style="display:flex; gap:4px;">
              <button type="button" class="preset-chip pol-tm-btn ${st.trendMetric === 'u4' ? 'active' : ''}" data-tm="u4" style="font-size:11px; padding:2px 8px;">Investimenti u4/ab</button>
              <button type="button" class="preset-chip pol-tm-btn ${st.trendMetric === 'totE' ? 'active' : ''}" data-tm="totE" style="font-size:11px; padding:2px 8px;">Entrate totE/ab</button>
            </div>
          </div>
          <div style="height:220px;"><canvas id="pol-ch-trends"></canvas></div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Variazione Investimenti u4 €/ab: Triennio 2019–21 vs 2023–25 (${esc(cohLbl)})
          </div>
          <div style="height:220px;"><canvas id="pol-ch-did"></canvas></div>
        </div>
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              <tr>
                <th>Coalizione / Area Sindaco</th>
                <th style="text-align:right;">Comuni</th>
                <th style="text-align:right;">Popolazione</th>
                <th style="text-align:right;">u4/ab 19–21</th>
                <th style="text-align:right;">u4/ab 23–25</th>
                <th style="text-align:right;">Δ DiD u4/ab</th>
                <th style="text-align:right;">Entrate/ab 2025</th>
                <th style="text-align:right;">Δ DiD Entrate</th>
                <th style="text-align:right;">ANAC €/ab</th>
                <th style="text-align:right;">LdB 19–22</th>
                <th style="text-align:right;">LdB 23–26</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td><span style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:${AREA_COLORS[r.area] || '#64748b'};"></span><strong>${esc(r.area)}</strong></td>
                  <td style="text-align:right;">${fmtInt(r.n)}</td>
                  <td style="text-align:right;">${fmtInt(r.pop)}</td>
                  <td style="text-align:right;">€ ${fmtDec(r.u4Pre)}</td>
                  <td style="text-align:right;">€ ${fmtDec(r.u4Post)}</td>
                  <td style="text-align:right; font-weight:700; color:${r.didU4 >= 0 ? '#059669' : '#dc2626'};">${fmtSign(r.didU4)} €</td>
                  <td style="text-align:right;">€ ${fmtDec(r.totEMean)}</td>
                  <td style="text-align:right; font-weight:700; color:${r.didTotE >= 0 ? '#059669' : '#dc2626'};">${fmtSign(r.didTotE)} €</td>
                  <td style="text-align:right;">€ ${fmtDec(r.anacMean)}</td>
                  <td style="text-align:right;">${r.ldb1922Eur > 0 ? fmtEur(r.ldb1922Eur) + ` (${r.ldb1922Com})` : '—'}</td>
                  <td style="text-align:right;">${r.ldb2326Eur > 0 ? fmtEur(r.ldb2326Eur) + ` (${r.ldb2326Com})` : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    if (window.Chart) {
      const ct = body.querySelector('#pol-ch-trends');
      if (ct && coh.trends) {
        const yrs = coh.trendYears || [];
        const ds = ['Centrodestra', 'Centrosinistra', 'Lista Civica']
          .filter(a => coh.trends[a])
          .map(a => ({
            label: a,
            data: coh.trends[a][st.trendMetric] || [],
            borderColor: AREA_COLORS[a] || '#475569',
            backgroundColor: AREA_COLORS[a] || '#475569',
            tension: 0.25,
            borderWidth: 2.5,
            pointRadius: 3,
            fill: false,
          }));
        st.charts.trends = new Chart(ct.getContext('2d'), {
          type: 'line',
          data: { labels: yrs, datasets: ds },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } },
            scales: { y: { beginAtZero: false, title: { display: true, text: '€ / abitante', font: { size: 10 } } } },
          },
        });
      }
      const cd = body.querySelector('#pol-ch-did');
      if (cd && rows.length) {
        st.charts.did = new Chart(cd.getContext('2d'), {
          type: 'bar',
          data: {
            labels: rows.map(r => r.area.replace(' / Territoriali', '').replace('Movimento 5 Stelle', 'M5S')),
            datasets: [
              { label: 'Media 2019–2021 (€/ab)', data: rows.map(r => r.u4Pre), backgroundColor: '#94a3b8', borderRadius: 4 },
              { label: 'Media 2023–2025 (€/ab)', data: rows.map(r => r.u4Post), backgroundColor: '#0284c7', borderRadius: 4 },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }, scales: { y: { beginAtZero: true } } },
        });
      }
    }

    body.querySelectorAll('.pol-coh-btn').forEach(b => {
      b.onclick = () => { st.cohort = b.dataset.coh; renderTabBody(body, D, hooks); };
    });
    body.querySelectorAll('.pol-tm-btn').forEach(b => {
      b.onclick = () => { st.trendMetric = b.dataset.tm; renderTabBody(body, D, hooks); };
    });
    body.querySelector('#pol-al-csv').onclick = () => exportCsv(
      ['Area_Politica', 'N_Comuni', 'Popolazione', 'u4_19_21', 'u4_23_25', 'DiD_u4', 'totE_2025', 'DiD_totE', 'ANAC_pc', 'LdB_19_22_EUR', 'LdB_23_26_EUR'],
      rows.map(r => [r.area, r.n, r.pop, r.u4Pre, r.u4Post, r.didU4, r.totEMean, r.didTotE, r.anacMean, r.ldb1922Eur, r.ldb2326Eur]),
      `Allineamento_Politico_DiD_${st.cohort}.csv`
    );
    const brep = body.querySelector('#pol-al-rep');
    if (brep && hooks && hooks.addToReport) {
      brep.onclick = () => hooks.addToReport({
        title: `Allineamento Politico-Territoriale & DiD — ${cohLbl}`,
        subtitle: `DiD u4/ab (CDX−CSX): ${fmtSign(t.didU4?.diff, 2)} €/ab (p=${t.didU4?.p}) · DiD Entrate/ab: ${fmtSign(t.didTotE?.diff, 1)} €/ab (p=${t.didTotE?.p})`,
        headers: ['Area Sindaco', 'Comuni', 'u4/ab 19–21', 'u4/ab 23–25', 'Δ DiD u4/ab', 'Entrate/ab 25', 'ANAC €/ab'],
        rows: rows.map(r => [r.area, fmtInt(r.n), `€ ${fmtDec(r.u4Pre)}`, `€ ${fmtDec(r.u4Post)}`, `${fmtSign(r.didU4)} €`, `€ ${fmtDec(r.totEMean)}`, `€ ${fmtDec(r.anacMean)}`]),
      });
    }
  }

  // ── TAB 3: REGISTRO LOBBYING CAMERA (369 PG) × 6M APPALTI ANAC ─────────────
  function renderLobbyTab(body, D, hooks) {
    const q = (st.lobbyQ || '').trim().toLowerCase();
    const isCross = st.lobbyMode === 'cross';
    let list = isCross ? (D.lobbyCross || []).slice() : (D.lobbyAll || []).slice();

    if (isCross) {
      list = list.filter(x => {
        if (st.lobbyOnlyLdb && !(x.ldbCnt > 0)) return false;
        if (st.lobbyRole === 'direct' && x.role !== 'Iscritto Diretto') return false;
        if (st.lobbyRole === 'client' && x.role === 'Iscritto Diretto') return false;
        if (q) {
          const hay = `${x.nome} ${x.role} ${x.cat} ${x.prov} ${x.desc} ${x.anacCf}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      const mult = st.lobbySortDir === 'asc' ? 1 : -1;
      list.sort((a, b) => {
        const c = st.lobbySortCol;
        if (['anacEur', 'anacCnt', 'anacEnts', 'sbPct', 'ldbEur', 'ldbCnt'].includes(c)) {
          return ((Number(a[c]) || 0) - (Number(b[c]) || 0)) * mult;
        }
        return String(a[c] || '').localeCompare(String(b[c] || ''), 'it') * mult;
      });
    } else {
      if (q) {
        list = list.filter(x => `${x.n} ${x.c} ${x.p} ${(x.cl || []).join(' ')} ${x.d}`.toLowerCase().includes(q));
      }
    }

    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (st.lobbyPage > pages) st.lobbyPage = 1;
    const slice = list.slice((st.lobbyPage - 1) * PAGE_SIZE, st.lobbyPage * PAGE_SIZE);
    const totAnac = isCross ? list.reduce((s, r) => s + (Number(r.anacEur) || 0), 0) : 0;

    body.innerHTML = `
      ${isCross ? `
        <div class="card" style="padding:12px 14px; margin-bottom:12px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Top 15 Persone Giuridiche iscritte al Registro Rappresentanti di Interessi Camera per Appalti Pubblici ANAC (2017–2026)
          </div>
          <div style="height:220px;"><canvas id="pol-ch-lobby"></canvas></div>
        </div>
      ` : ''}

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="preset-chip pol-lmode-btn ${isCross ? 'active' : ''}" data-lm="cross">Incrocio Verificato × 6M ANAC &amp; Bilancio (${(D.lobbyCross || []).length} PG)</button>
            <button type="button" class="preset-chip pol-lmode-btn ${!isCross ? 'active' : ''}" data-lm="all">Registro Completo Camera (${(D.lobbyAll || []).length} Persone Giuridiche)</button>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" id="pol-lb-csv">&#128229; CSV</button>
            ${isCross ? `<button type="button" class="btn btn-outline btn-sm" id="pol-lb-rep">&#10133; Report</button>` : ''}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1.5fr ${isCross ? '190px auto' : 'auto'}; gap:8px; align-items:end;">
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">CERCA AZIENDA, ASSOCIAZIONE, CLIENTE, SETTORE, P.IVA</label>
            <input id="pol-lb-q" type="text" value="${esc(st.lobbyQ)}" placeholder="es. Novartis, Leonardo, Poste, energia, sanità, consulenza..." style="width:100%; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
          </div>
          ${isCross ? `
            <div>
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">RUOLO LOBBYING</label>
              <select id="pol-lb-role" style="width:100%; padding:7px 8px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
                <option value="">Tutti i ruoli</option>
                <option value="direct" ${st.lobbyRole === 'direct' ? 'selected' : ''}>Iscritto Diretto Camera</option>
                <option value="client" ${st.lobbyRole === 'client' ? 'selected' : ''}>Cliente di società di lobbying</option>
              </select>
            </div>
            <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; padding-bottom:6px; cursor:pointer;">
              <input type="checkbox" id="pol-lb-ldb" ${st.lobbyOnlyLdb ? 'checked' : ''} /> Solo con menzioni in Legge di Bilancio
            </label>
          ` : `<div style="font-size:12px; color:var(--slate-500); padding-bottom:6px;"><strong>${fmtInt(list.length)}</strong> Persone Giuridiche · <em>0 nomi privati (GDPR)</em></div>`}
        </div>
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          ${isCross ? `
            <table class="data-table" style="width:100%; font-size:12px;">
              <thead>
                <tr>
                  <th class="pol-lsort" data-col="nome" style="cursor:pointer;">Persona Giuridica / Azienda${sortIcon(st.lobbySortCol, st.lobbySortDir, 'nome')}</th>
                  <th>Ruolo &amp; Categoria</th>
                  <th class="pol-lsort" data-col="anacEur" style="cursor:pointer; text-align:right;">Appalti ANAC 17–26${sortIcon(st.lobbySortCol, st.lobbySortDir, 'anacEur')}</th>
                  <th class="pol-lsort" data-col="anacCnt" style="cursor:pointer; text-align:right;">N. CIG${sortIcon(st.lobbySortCol, st.lobbySortDir, 'anacCnt')}</th>
                  <th class="pol-lsort" data-col="anacEnts" style="cursor:pointer; text-align:right;">Enti PA${sortIcon(st.lobbySortCol, st.lobbySortDir, 'anacEnts')}</th>
                  <th class="pol-lsort" data-col="sbPct" style="cursor:pointer; text-align:right;">1 Offerente${sortIcon(st.lobbySortCol, st.lobbySortDir, 'sbPct')}</th>
                  <th class="pol-lsort" data-col="ldbEur" style="cursor:pointer; text-align:right;">Leggi Bilancio${sortIcon(st.lobbySortCol, st.lobbySortDir, 'ldbEur')}</th>
                  <th>Scheda Camera</th>
                </tr>
              </thead>
              <tbody>
                ${slice.length ? slice.map(r => `
                  <tr>
                    <td style="max-width:240px;">
                      <strong>${esc(r.nome)}</strong>
                      ${r.anacCf ? `<br/><span style="font-size:10px; color:var(--slate-500);">CF/P.IVA: <code>${esc(r.anacCf)}</code></span>` : ''}
                    </td>
                    <td style="max-width:240px; font-size:11px;">
                      <span style="padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.role === 'Iscritto Diretto' ? '#e0f2fe' : '#fef3c7'};color:${r.role === 'Iscritto Diretto' ? '#0369a1' : '#92400e'};">${esc(r.role)}</span>
                      <div style="color:var(--slate-500); margin-top:2px;">${esc(r.cat || '')}${r.prov ? ' · ' + esc(r.prov) : ''}</div>
                    </td>
                    <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.anacEur)}</td>
                    <td style="text-align:right;">${fmtInt(r.anacCnt)}</td>
                    <td style="text-align:right;">${fmtInt(r.anacEnts)}</td>
                    <td style="text-align:right;">${r.sbPct != null ? fmtDec(r.sbPct) + '%' : '—'}</td>
                    <td style="text-align:right; white-space:nowrap;">${r.ldbCnt > 0 ? `<strong>${fmtEur(r.ldbEur)}</strong><br/><span style="font-size:10px;color:var(--slate-500);">${r.ldbCnt}x (${(r.ldbYears || []).join(', ')})</span>` : '—'}</td>
                    <td style="white-space:nowrap;">
                      ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">Camera ↗</a>` : '—'}
                    </td>
                  </tr>
                `).join('') : `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--slate-500);">Nessuna corrispondenza trovata.</td></tr>`}
              </tbody>
            </table>
          ` : `
            <table class="data-table" style="width:100%; font-size:12px;">
              <thead>
                <tr>
                  <th>Persona Giuridica Iscritta</th>
                  <th>Categoria</th>
                  <th>Prov.</th>
                  <th>Principali Clienti / Titolari di Interessi (PG)</th>
                  <th>Ambito di Attività Dichiarato</th>
                  <th>Scheda</th>
                </tr>
              </thead>
              <tbody>
                ${slice.map(r => `
                  <tr>
                    <td style="max-width:220px;"><strong>${esc(r.n)}</strong></td>
                    <td style="font-size:11px;">${esc(r.c || '—')}</td>
                    <td>${esc(r.p || '—')}</td>
                    <td style="max-width:220px; font-size:11px;">${r.cl && r.cl.length ? esc(r.cl.join(' · ')) : '<span style="color:var(--slate-400);">Interessi propri</span>'}</td>
                    <td style="max-width:280px; font-size:11px; color:var(--slate-600);">${esc(r.d || '—')}</td>
                    <td>${r.u ? `<a href="${esc(r.u)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">Camera ↗</a>` : '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.lobbyPage - 1) * PAGE_SIZE + 1 : 0}–${Math.min(st.lobbyPage * PAGE_SIZE, list.length)} di ${fmtInt(list.length)}${isCross ? ` · Volume ANAC filtrato: <strong>${fmtEur(totAnac)}</strong>` : ''}</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="pol-lp-prev" ${st.lobbyPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.lobbyPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="pol-lp-next" ${st.lobbyPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    if (isCross && window.Chart) {
      const cl = body.querySelector('#pol-ch-lobby');
      if (cl) {
        const top15 = list.filter(x => x.anacEur > 0).slice(0, 15);
        st.charts.lobby = new Chart(cl.getContext('2d'), {
          type: 'bar',
          data: {
            labels: top15.map(x => x.nome.length > 26 ? x.nome.slice(0, 25) + '…' : x.nome),
            datasets: [{ label: 'Appalti Pubblici ANAC 2017–2026 (M€)', data: top15.map(x => +(x.anacEur / 1e6).toFixed(1)), backgroundColor: '#0f766e', borderRadius: 4 }],
          },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, title: { display: true, text: 'Milioni € (2017–2026)', font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } } },
        });
      }
    }

    body.querySelectorAll('.pol-lmode-btn').forEach(b => {
      b.onclick = () => { st.lobbyMode = b.dataset.lm; st.lobbyPage = 1; renderTabBody(body, D, hooks); };
    });
    const lq = body.querySelector('#pol-lb-q');
    if (lq) {
      let tmr;
      lq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { st.lobbyQ = lq.value; st.lobbyPage = 1; renderTabBody(body, D, hooks); }, 220); };
    }
    const lr = body.querySelector('#pol-lb-role');
    if (lr) lr.onchange = (e) => { st.lobbyRole = e.target.value; st.lobbyPage = 1; renderTabBody(body, D, hooks); };
    const ll = body.querySelector('#pol-lb-ldb');
    if (ll) ll.onchange = (e) => { st.lobbyOnlyLdb = e.target.checked; st.lobbyPage = 1; renderTabBody(body, D, hooks); };
    body.querySelectorAll('.pol-lsort').forEach(th => {
      th.onclick = () => {
        const c = th.dataset.col;
        if (st.lobbySortCol === c) st.lobbySortDir = st.lobbySortDir === 'desc' ? 'asc' : 'desc';
        else { st.lobbySortCol = c; st.lobbySortDir = c === 'nome' ? 'asc' : 'desc'; }
        renderTabBody(body, D, hooks);
      };
    });
    const lp = body.querySelector('#pol-lp-prev'), ln = body.querySelector('#pol-lp-next');
    if (lp) lp.onclick = () => { st.lobbyPage--; renderTabBody(body, D, hooks); };
    if (ln) ln.onclick = () => { st.lobbyPage++; renderTabBody(body, D, hooks); };
    body.querySelector('#pol-lb-csv').onclick = () => {
      if (isCross) {
        exportCsv(
          ['Azienda_PG', 'Ruolo_Lobby', 'Categoria', 'Provincia', 'CF_PIVA', 'Appalti_ANAC_EUR', 'CIG_Count', 'Enti_PA', 'SingleBid_Pct', 'LdB_Count', 'LdB_EUR', 'URL_Camera'],
          list.map(r => [r.nome, r.role, r.cat, r.prov, r.anacCf, r.anacEur, r.anacCnt, r.anacEnts, r.sbPct ?? '', r.ldbCnt, r.ldbEur, r.url]),
          'Lobby_Camera_x_ANAC_6M.csv'
        );
      } else {
        exportCsv(
          ['Persona_Giuridica', 'Categoria', 'Provincia', 'Clienti_PG', 'Descrizione', 'URL_Camera'],
          list.map(r => [r.n, r.c, r.p, (r.cl || []).join(' | '), r.d, r.u]),
          'Registro_Lobbying_Camera_369_PG.csv'
        );
      }
    };
    const lrep = body.querySelector('#pol-lb-rep');
    if (lrep && isCross && hooks && hooks.addToReport) {
      lrep.onclick = () => hooks.addToReport({
        title: `Registro Lobbying Camera × 6M Appalti ANAC (2017–2026)`,
        subtitle: `${fmtInt(list.length)} Persone Giuridiche verificate · Volume appalti ${fmtEur(totAnac)}`,
        headers: ['Azienda (PG)', 'Ruolo', 'Appalti ANAC €', 'N. CIG', 'Enti PA', '% 1 Off.', 'LdB €'],
        rows: list.slice(0, 50).map(r => [r.nome, r.role, fmtEur(r.anacEur), fmtInt(r.anacCnt), fmtInt(r.anacEnts), r.sbPct != null ? fmtDec(r.sbPct) + '%' : '—', r.ldbCnt > 0 ? fmtEur(r.ldbEur) : '—']),
      });
    }
  }

  // ── TAB 4: METODOLOGIA, FONTI PRIMARIE & TRASPARENZA PARTITI ───────────────
  function renderMethodTab(body, D) {
    const m = D.meta || {};
    body.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div class="card" style="padding:14px 16px; line-height:1.55; font-size:13px;">
          <h4 style="margin:0 0 8px 0; color:var(--navy-900);">Fonti Ufficiali &amp; Metodologia Documentale</h4>
          <ul style="margin:0; padding-left:18px; color:var(--slate-700);">
            <li><strong>8 Leggi di Bilancio (2019–2026):</strong> testo integrale ufficiale da <a href="https://www.normattiva.it" target="_blank" rel="noopener">Normattiva</a> (<code>L. 145/2018</code>, <code>L. 160/2019</code>, <code>L. 178/2020</code>, <code>L. 234/2021</code>, <code>L. 197/2022</code>, <code>L. 213/2023</code>, <code>L. 207/2024</code>, <code>L. 199/2025</code>), analizzati <strong>${fmtInt(m.commasScanned)} commi</strong> di Articolo 1 con esclusione automatica delle clausole di copertura e dei fondi redistributivi nazionali (es. Fondo di Solidarietà Comunale) per evitare doppi conteggi.</li>
            <li><strong>Anagrafe Amministratori Locali (Viminale DAIT):</strong> <strong>${fmtInt(m.mayorsMatched)} sindaci</strong> agganciati ai 7.896 Comuni SIOPE/ANAC, classificati per coalizione/area politica senza conservare nomi privati.</li>
            <li><strong>Test Econometrici Bipartisan:</strong> test <em>t</em> di Welch a due code e modello <em>Difference-in-Differences</em> (<code>2023–2025</code> vs <code>2019–2021</code>) stratificato per Nord, Centro, Sud e fascia demografica (&ge; 15.000 ab.).</li>
            <li><strong>Registro Rappresentanti di Interessi Camera:</strong> tutte le <strong>${fmtInt(m.lobbyEntities)} Persone Giuridiche</strong> attive (escluse le persone fisiche per GDPR), incrociate per denominazione normalizzata contro l'intero archivio nazionale ANAC BDNCP (~6 milioni di CIG, 2017–2026).</li>
          </ul>
        </div>
        <div class="card" style="padding:14px 16px; line-height:1.55; font-size:13px;">
          <h4 style="margin:0 0 8px 0; color:var(--navy-900);">Portali Ufficiali di Trasparenza Politica (Verifica Diretta)</h4>
          <p style="margin:0 0 10px 0; color:var(--slate-600);">
            Per approfondimenti sui singoli atti parlamentari, emendamenti approvati o contributi ai partiti (che per legge non vengono centralizzati in formato tabellare aperto ma pubblicati come elenchi/PDF ufficiali), usa direttamente i registri pubblici primari:
          </p>
          <div style="display:flex; flex-direction:column; gap:7px;">
            <a href="https://rappresentantidiinteressi.camera.it/sito/" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Registro Rappresentanti di Interessi — Camera dei Deputati</span><span>↗</span></a>
            <a href="https://www.parlamento.it/1073" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Parlamento Italiano — Contributi &amp; Finanziamenti ai Partiti (L. 3/2019 &gt; € 500)</span><span>↗</span></a>
            <a href="https://www.camera.it/leg19/28" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Camera dei Deputati — Dichiarazioni Patrimoniali &amp; Interessi Deputati</span><span>↗</span></a>
            <a href="https://www.senato.it/leg/19/BGT/Schede/Attsen/Sena.html" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Senato della Repubblica — Elenco Senatori &amp; Trasparenza</span><span>↗</span></a>
            <a href="https://dait.interno.gov.it/elezioni/open-data/amministratori-locali-e-regionali-in-carica" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Ministero dell'Interno DAIT — Open Data Amministratori Locali</span><span>↗</span></a>
          </div>
          <div style="margin-top:10px; padding:9px 11px; background:#f8fafc; border-radius:7px; font-size:11.5px; color:var(--slate-600);">
            <strong>Nota di rigorosità &amp; GDPR:</strong> questo modulo contiene <strong>0 codici fiscali di persone fisiche</strong> e <strong>0 nomi di privati cittadini</strong>. La presenza di un ente in Legge di Bilancio, l'iscrizione di un'azienda al Registro Lobbying della Camera o una differenza statistica tra gruppi di Comuni costituiscono dati pubblici oggettivi e <strong>non implicano alcuna illegittimità o conflitto d'interessi</strong>.
          </div>
        </div>
      </div>
    `;
  }

  function renderTabBody(body, D, hooks) {
    destroyCharts();
    if (st.tab === 'allocs') renderAllocsTab(body, D, hooks);
    else if (st.tab === 'alignment') renderAlignmentTab(body, D, hooks);
    else if (st.tab === 'lobby') renderLobbyTab(body, D, hooks);
    else renderMethodTab(body, D);
  }

  function renderView(slot, hooks) {
    const D = window.POLITICA_BILANCIO_DATA;
    if (!D || !D.meta) {
      slot.innerHTML = `<div class="card" style="padding:20px;">Dati Leggi di Bilancio &amp; Lobbying non disponibili.</div>`;
      return;
    }
    const m = D.meta;
    const did15 = D.alignment?.all15k?.tests?.didU4;

    slot.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">LEGGI DI BILANCIO (2019–2026)</div>
          <div class="kpi-val" style="font-size:21px;">${m.lawsCount} manovre · ${fmtInt(m.commasScanned)}</div>
          <div class="kpi-sub">Commi Art. 1 su 4 governi (Conte I, Conte II, Draghi, Meloni)</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">STANZIAMENTI NOMINALI &amp; MICRO (&le; € 2M)</div>
          <div class="kpi-val" style="font-size:21px; color:#0284c7;">${fmtInt(m.totalNamedAllocs)} · ${fmtInt(m.totalMicroAllocs)} micro</div>
          <div class="kpi-sub">${fmtInt(m.recurringBens)} beneficiari ricorrenti (${fmtInt(m.bipartisanBens)} bipartisan)</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">ALLINEAMENTO SINDACI × SIOPE (DiD)</div>
          <div class="kpi-val" style="font-size:21px; color:#059669;">${fmtInt(m.mayorsMatched)} sindaci</div>
          <div class="kpi-sub">DiD u4/ab (&ge;15k CDX−CSX): <strong>${fmtSign(did15?.diff, 2)} €</strong> (p=${did15?.p != null ? did15.p.toFixed(3) : '—'})</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;">
          <div class="kpi-lbl">LOBBYING CAMERA × 6M APPALTI ANAC</div>
          <div class="kpi-val" style="font-size:21px; color:#0f766e;">${fmtInt(m.lobbyCrossMatched)} / ${fmtInt(m.lobbyEntities)} PG</div>
          <div class="kpi-sub">Volume ANAC 17–26: <strong>${fmtEur(m.lobbyAnacTotEur)}</strong> · GDPR 0-CF</div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <div class="seg-control" id="pol-inner-tabs" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn ${st.tab === 'allocs' ? 'active' : ''}" data-ptab="allocs">1. Leggi di Bilancio &amp; Micro-Stanziamenti (${m.totalNamedAllocs})</button>
          <button type="button" class="seg-btn ${st.tab === 'alignment' ? 'active' : ''}" data-ptab="alignment">2. Allineamento Politico &amp; DiD (7.771 Sindaci)</button>
          <button type="button" class="seg-btn ${st.tab === 'lobby' ? 'active' : ''}" data-ptab="lobby">3. Lobbying Parlamento × 6M ANAC (${m.lobbyCrossMatched} PG)</button>
          <button type="button" class="seg-btn ${st.tab === 'method' ? 'active' : ''}" data-ptab="method">4. Metodologia &amp; Trasparenza Partiti</button>
        </div>
      </div>

      <div id="pol-tab-body"></div>
    `;

    const body = slot.querySelector('#pol-tab-body');
    slot.querySelectorAll('#pol-inner-tabs .seg-btn').forEach(b => {
      b.onclick = () => {
        st.tab = b.dataset.ptab;
        slot.querySelectorAll('#pol-inner-tabs .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        renderTabBody(body, D, hooks);
      };
    });

    renderTabBody(body, D, hooks);
  }

  window.POLITICA_UI = {
    renderView,
  };
})();
