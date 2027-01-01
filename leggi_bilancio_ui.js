/* ============================================================================
 * Leggi di Bilancio (2019–2026), Allineamento Politico-Territoriale & Lobbying
 * Analisi documentale, statistica e bipartisan su fonti ufficiali (GDPR 0-CF16)
 * - Tooltip interattivi al passaggio del mouse su ruoli, categorie, colonne e KPI
 * - Click su QUALSIASI riga -> Drawer Scheda Completa (testo integrale comma,
 *   tranche annuali, iter parlamentare Senato/Camera, Relatori, ricerca firmatario,
 *   incroci 6M ANAC, Registro Lobbying, Scheda Comune, storico multi-governo).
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

  const GOV_TIPS = {
    'Conte I':  'Governo Conte I (giu. 2018 – set. 2019, M5S–Lega): ha approvato la Legge di Bilancio 2019 (L. 145/2018).',
    'Conte II': 'Governo Conte II (set. 2019 – feb. 2021, M5S–PD–IV–LeU): ha approvato le Leggi di Bilancio 2020 (L. 160/2019) e 2021 (L. 178/2020).',
    'Draghi':   'Governo Draghi (feb. 2021 – ott. 2022, unità nazionale): ha approvato la Legge di Bilancio 2022 (L. 234/2021).',
    'Meloni':   'Governo Meloni (da ott. 2022, FdI–Lega–FI–NM): ha approvato le Leggi di Bilancio 2023 (L. 197/2022), 2024 (L. 213/2023), 2025 (L. 207/2024) e 2026 (L. 199/2025).',
  };

  const AREA_COLORS = {
    'Centrodestra': '#0369a1',
    'Centrosinistra': '#dc2626',
    'Lista Civica': '#64748b',
    'Movimento 5 Stelle': '#d97706',
    'Autonomisti / Territoriali': '#059669',
  };

  const CAT_TIPS = {
    'Imprese, gruppi di imprese e aziende': 'Società private, multinazionali o gruppi industriali/finanziari iscritti al Registro parlamentare per seguire leggi e norme di bilancio relative al proprio settore.',
    'Soggetti specializzati nella rappresentanza professionale di interessi di terzi': 'Agenzie di consulenza, studi legali o società di public affairs che fanno attività di lobbying in Parlamento per conto di aziende clienti (non nel proprio interesse diretto).',
    'Associazioni di categoria o di tutela di interessi diffusi': 'Confederazioni di settore, associazioni industriali, commerciali, ambientali o civiche che rappresentano interessi collettivi di un comparto o della collettività.',
    'Associazioni professionali': 'Ordini, collegi o associazioni che rappresentano specifiche professioni (es. medici, ingegneri, avvocati, psicologi, commercialisti).',
    'Organizzazioni sindacali e datoriali': 'Sindacati dei lavoratori o organizzazioni dei datori di lavoro che partecipano al confronto parlamentare su lavoro, contratti e welfare.',
    'Organizzazioni non governative': 'ONG, enti filantropici e organizzazioni del Terzo Settore attivi su cooperazione, diritti, ambiente, salute o sociale.',
    "Associazioni di consumatori riconosciute ai sensi dell'art.137 del codice del consumo": 'Associazioni nazionali dei consumatori riconosciute ufficialmente dal Ministero delle Imprese (art. 137 Codice del Consumo).',
    'Altro': 'Enti, fondazioni, consorzi o istituti che non ricadono nelle categorie standard del Registro Rappresentanti di Interessi della Camera.',
  };

  const st = {
    tab: 'allocs', // allocs | alignment | lobby | indagine | method
    gov: '',
    yrFrom: 2016,
    yrTo: 2027,
    tipo: '',
    reg: '',
    q: '',
    onlyMicro: false,
    hideCentral: true,
    showRecurring: false,
    sortCol: 'yr',
    sortDir: 'desc',
    page: 1,
    cohort: 'all15k',
    trendMetric: 'u4',
    lobbyMode: 'cross',
    lobbyQ: '',
    lobbyOnlyLdb: false,
    lobbyRole: '',
    lobbySortCol: 'anacEur',
    lobbySortDir: 'desc',
    lobbyPage: 1,
    indProxMode: 'all', // all | sameReg | sameArea | both
    indArea: '',
    indAdHocQ: '',
    indAdHocGov: '',
    indLobbyOnlyHigh: false,
    tesView: 'rows', // rows | recurring | hist_odg
    tesQ: '',
    tesCat: '',
    tesLaw: '',
    tesYrFrom: 2025,
    tesYrTo: 2027,
    tesHistFrom: 2016,
    tesHistTo: 2025,
    tesHistGrp: '',
    tesHistOnlyEur: false,
    tesOnlyZ5: false,
    tesOnlyHighRatio: false,
    tesOnlyNeoRunts: false,
    tesOnlyCancRunts: false,
    tesSortCol: 'tot',
    tesSortDir: 'desc',
    tesPage: 1,
    charts: {},
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function tip(text, title) {
    return `data-tip="${esc(text)}"${title ? ` data-tip-title="${esc(title)}"` : ''}`;
  }
  function qDot(text, title) {
    return `<span class="oss-help-dot" ${tip(text, title)}>?</span>`;
  }
  function catTip(catStr) {
    if (!catStr) return 'Categoria non dichiarata nel Registro Camera.';
    if (CAT_TIPS[catStr]) return CAT_TIPS[catStr];
    for (const k of Object.keys(CAT_TIPS)) {
      if (k.startsWith(catStr.slice(0, 22)) || catStr.startsWith(k.slice(0, 22))) return CAT_TIPS[k];
    }
    return 'Categoria di iscrizione dichiarata nel Registro Ufficiale dei Rappresentanti di Interessi della Camera dei Deputati.';
  }
  function roleTip(roleStr) {
    if (roleStr === 'Iscritto Diretto') {
      return 'Azienda, ente o associazione iscritta in proprio al Registro della Camera per svolgere relazioni istituzionali presso i parlamentari nel proprio interesse.';
    }
    return 'Azienda o ente che non è iscritto direttamente, ma ha affidato un incarico di rappresentanza di interessi (lobbying) a una società di consulenza iscritta al Registro Camera.';
  }
  function normBenKey(s) {
    return String(s || '').toUpperCase().replace(/[^A-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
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
    if (p < 0.01) {
      return `<span ${tip('Test t di Welch a due code: p < 0,01 indica una differenza statisticamente molto improbabile per puro caso. Nota: differenza statistica non implica causalità né favoritismo, può riflettere demografia o progetti PNRR.', 'Significatività statistica (p < 0,01)')} style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;background:#fef3c7;color:#92400e;">p = ${p.toFixed(4)} (p &lt; 0,01)</span>`;
    }
    if (p < 0.05) {
      return `<span ${tip('Test t di Welch a due code: p < 0,05 indica una differenza statisticamente significativa al 5%. Verifica sempre la macro-area e la presenza di grandi opere/PNRR.', 'Significatività statistica (p < 0,05)')} style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;background:#ffedd5;color:#9a3412;">p = ${p.toFixed(3)} (p &lt; 0,05)</span>`;
    }
    return `<span ${tip('Test t di Welch a due code: p ≥ 0,05 significa che lo scarto osservato tra Comuni di Centrodestra e Centrosinistra rientra nella normale variabilità casuale (nessuna evidenza statistica di divario sistematico).', 'Differenza non statisticamente significativa')} style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:600;background:#f1f5f9;color:#475569;">p = ${p.toFixed(3)} (non signif.)</span>`;
  }

  // ── GLOBAL SLIDE-OVER DETAIL DRAWER FOR ALL ROWS ───────────────────────────
  let drawerBackdrop = null;
  function ensureDrawer() {
    if (drawerBackdrop) return drawerBackdrop;
    drawerBackdrop = document.createElement('div');
    drawerBackdrop.id = 'pol-drawer-backdrop';
    drawerBackdrop.className = 'pol-drawer-backdrop';
    drawerBackdrop.innerHTML = `<div class="pol-drawer" role="dialog" aria-modal="true"><div class="pol-drawer-head" id="pol-dr-head"></div><div class="pol-drawer-body" id="pol-dr-body"></div></div>`;
    drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === drawerBackdrop) closePolDrawer();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawerBackdrop.classList.contains('open')) closePolDrawer();
    });
    document.body.appendChild(drawerBackdrop);
    return drawerBackdrop;
  }

  function closePolDrawer() {
    if (drawerBackdrop) drawerBackdrop.classList.remove('open');
  }

  function openAllocDrawer(r, D, hooks) {
    const bd = ensureDrawer();
    const head = bd.querySelector('#pol-dr-head');
    const body = bd.querySelector('#pol-dr-body');
    const lm = (D.lawMeta && D.lawMeta[String(r.yr)]) || null;
    const sameKey = normBenKey(r.ben);
    const siblings = (D.allocs || []).filter(x => normBenKey(x.ben) === sameKey);
    const govsSet = Array.from(new Set(siblings.map(x => x.gov)));

    const actQuery = lm ? `"${r.ben}" ("${lm.as}" OR "${lm.ac}" OR "emendamento" OR "comma ${r.comma}") (site:senato.it OR site:camera.it)` : `"${r.ben}" "legge di bilancio ${r.yr}" (site:senato.it OR site:camera.it)`;
    const googleEmendUrl = 'https://www.google.com/search?q=' + encodeURIComponent(actQuery);
    const openParlUrl = 'https://www.google.com/search?q=' + encodeURIComponent(`"${r.ben}" "bilancio ${r.yr}" site:openparlamento.it OR site:openpolis.it`);
    const leadersSearchUrl = 'https://www.google.com/search?q=' + encodeURIComponent(`"${r.ben}" (presidente OR "amministratore delegato" OR "consiglio di amministrazione" OR rettore OR direttore)`);

    const wikiFieldsHtml = (r.wiki && r.wiki.fields && Object.keys(r.wiki.fields).length)
      ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px 12px; font-size:12px; margin-bottom:8px;">
          ${Object.entries(r.wiki.fields).map(([k, v]) => `<div><strong style="color:var(--navy-900);">${esc(k)}:</strong> ${k === 'Sito web' && /^https?:\/\//i.test(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)} ↗</a>` : esc(v)}</div>`).join('')}
        </div>`
      : '';

    const partHtml = r.part ? `
      <div style="margin-top:8px; padding:8px 10px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:7px; font-size:12px;">
        <div style="font-size:11px; font-weight:800; color:#334155; margin-bottom:4px;">SCHEDA PARTECIPATA MEF TESORO (CENSIMENTO 2023)</div>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px;">
          <div><strong>CF/P.IVA:</strong> <code>${esc(r.part.cf || '—')}</code></div>
          <div><strong>Dipendenti / Amm.:</strong> ${r.part.add ?? '—'} / ${r.part.amm ?? '—'}</div>
          <div><strong>Soci PA:</strong> ${r.part.soci ?? '—'}${r.part.topS ? ` (${esc(r.part.topS.slice(0, 28))})` : ''}</div>
          ${r.part.r23 != null ? `<div><strong>Risultato 2023:</strong> ${fmtEur(r.part.r23)}</div>` : ''}
          ${r.part.pn != null ? `<div><strong>Patrimonio Netto:</strong> ${fmtEur(r.part.pn)}</div>` : ''}
          ${r.part.lossYrs != null ? `<div><strong>Anni in perdita /5:</strong> ${r.part.lossYrs}/5</div>` : ''}
        </div>
      </div>
    ` : '';

    const amendsHtml = (r.amends && r.amends.length) ? `
      <div style="margin-bottom:10px; padding:9px 11px; background:#fffbeb; border:1px solid #fcd34d; border-radius:8px;">
        <div style="font-size:11px; font-weight:800; color:#92400e; text-transform:uppercase; margin-bottom:6px;">
          Emendamenti Approvati Rilevati alla Camera dei Deputati (ricerca ufficiale camera.it)
        </div>
        <div style="display:flex; flex-direction:column; gap:5px;">
          ${r.amends.map(am => `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:#fff; padding:6px 9px; border-radius:6px; border:1px solid #fde68a; font-size:12px;">
              <div>
                <span style="padding:1px 6px; border-radius:4px; font-size:10px; font-weight:700; background:${am.tipo === 'deputato' ? '#dbeafe;color:#1e40af' : (am.tipo === 'governo' ? '#dcfce7;color:#166534' : '#f3e8ff;color:#6b21a8')};">${esc((am.tipo || 'emendamento').toUpperCase())}</span>
                <strong>Emend. ${esc(am.num)}</strong> · Firmatario/i: <strong style="color:#b45309;">${esc(am.firmatari)}</strong>
              </div>
              <span style="font-size:11px; color:var(--slate-500);">${esc(am.atto)} · ${esc(am.boll)}${am.art ? ' (' + esc(am.art) + ')' : ''} · <strong style="color:#15803d;">approvato</strong></span>
            </div>
          `).join('')}
        </div>
        <div style="font-size:10.5px; color:#78350f; margin-top:5px;">
          <em>Nota documentale: corrispondenza estratta automaticamente dal motore ufficiale <code>camera.it/ricerca-emendamenti</code> su esito "Approvato" per questo Atto Camera; verifica sempre il testo integrale nel Bollettino indicato.</em>
        </div>
      </div>
    ` : '';

    head.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px;">
          <span style="padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;color:#fff;background:${GOV_COLORS[r.gov] || '#475569'};">Governo ${esc(r.gov)}</span>
          <span class="pol-pill"><strong>${r.yr}</strong> · ${esc(r.law)} · Art. 1 c. ${r.comma}</span>
          <span class="pol-pill">${esc(r.tipo)}</span>
          ${r.micro ? `<span style="padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;background:#fef3c7;color:#92400e;">MICRO ≤ € 2M</span>` : ''}
          ${r.rec ? `<span style="padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;background:#e0f2fe;color:#0369a1;">Pluriennale / a regime</span>` : ''}
        </div>
        <h3 style="margin:0; font-size:18px; color:var(--navy-900); line-height:1.25;">${esc(r.ben)}</h3>
        <div style="font-size:12px; color:var(--slate-500); margin-top:4px;">
          Territorio: <strong>${esc(r.reg || 'Nazionale')}</strong>${r.area ? ` · Sindaco in carica (Viminale): <strong>${esc(r.area)}</strong>` : ''}${r.anacCf ? ` · CF/P.IVA: <code>${esc(r.anacCf)}</code>` : ''}
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="pol-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;

    const anacTot = (r.anacWEur || 0) + (r.anacSaEur || 0);
    const anacCnt = (r.anacWCnt || 0) + (r.anacSaCnt || 0);

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px;">
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">IMPORTO COMMA</div>
          <div class="kpi-val" style="font-size:17px; color:#0284c7;">${fmtEur(r.eur)}</div>
          <div class="kpi-sub">${r.rec ? 'Stima 3 anni a regime' : 'Totale pluriennale'}</div>
        </div>
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">RICORRENZA 2019–26</div>
          <div class="kpi-val" style="font-size:17px;">${siblings.length} commi</div>
          <div class="kpi-sub">${govsSet.length >= 2 ? 'Bipartisan (' + govsSet.length + ' gov.)' : 'Solo ' + esc(r.gov)}</div>
        </div>
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">APPALTI ANAC 17–26</div>
          <div class="kpi-val" style="font-size:17px; color:#0f766e;">${anacCnt > 0 ? fmtEur(anacTot) : '—'}</div>
          <div class="kpi-sub">${anacCnt > 0 ? `${fmtInt(anacCnt)} CIG (${r.anacWCnt ? fmtInt(r.anacWCnt) + ' vinti' : ''}${r.anacWCnt && r.anacSaCnt ? ' · ' : ''}${r.anacSaCnt ? fmtInt(r.anacSaCnt) + ' banditi' : ''})` : 'Nessun match esatto'}</div>
        </div>
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">REGISTRO LOBBYING</div>
          <div class="kpi-val" style="font-size:16px; color:${r.lobbyHit ? '#b45309' : '#64748b'};">${r.lobbyHit ? 'PRESENTE' : 'Non iscritto'}</div>
          <div class="kpi-sub">${r.lobbyHit ? esc(r.lobbyHit.role) : 'Su 369 PG Camera'}</div>
        </div>
      </div>

      <div class="pol-sec">
        <div class="pol-sec-title">
          <span>1. Testo Integrale del Comma (Art. 1, c. ${r.comma} — ${esc(r.law)})</span>
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-copy" style="padding:2px 8px; font-size:11px;">&#128203; Copia testo</button>
        </div>
        <div style="font-size:12.5px; color:#1e293b; line-height:1.55; background:#f8fafc; padding:10px 12px; border-radius:7px; border:1px solid #e2e8f0; white-space:pre-wrap;">${esc(r.full || r.txt)}</div>
        ${r.tranches && r.tranches.length ? `
          <div style="margin-top:9px;">
            <div style="font-size:11px; font-weight:700; color:var(--slate-500); margin-bottom:4px;">TRANCHE &amp; ANNUALITÀ ESTRATTE DAL COMMA:</div>
            <div class="pol-chip-list">${r.tranches.map(t => `<span class="pol-pill" style="background:#eff6ff; border-color:#bfdbfe; color:#1e3a8a;">${esc(t)}</span>`).join('')}</div>
          </div>
        ` : ''}
        ${r.refs && r.refs.length ? `
          <div style="margin-top:8px;">
            <div style="font-size:11px; font-weight:700; color:var(--slate-500); margin-bottom:4px;">NORME &amp; DECRETI CITATI NEL COMMA:</div>
            <div class="pol-chip-list">${r.refs.map(rf => `<span class="pol-pill">${esc(rf)}</span>`).join('')}</div>
          </div>
        ` : ''}
      </div>

      <div class="pol-sec" style="border-left:4px solid #0284c7;">
        <div class="pol-sec-title">
          <span>2. Chi ha proposto l'emendamento &amp; Iter Parlamentare Ufficiale</span>
          ${lm ? `<span class="pol-pill" style="background:#e0f2fe; color:#0369a1;">Legislatura ${lm.leg} · 1ª lettura: ${esc(lm.firstBranch)}</span>` : ''}
        </div>
        ${amendsHtml}
        ${lm ? `
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px; margin-bottom:10px;">
            <div><strong>Atti Parlamentari:</strong> <code>${esc(lm.as)}</code> (Senato) · <code>${esc(lm.ac)}</code> (Camera)</div>
            <div><strong>Presentazione DDL:</strong> ${esc(lm.dataPres || '—')} · <strong>Emendamenti Senato:</strong> ${fmtInt(lm.senatoEmendCount)}</div>
            <div style="grid-column:1 / -1;"><strong>Iniziativa:</strong> ${esc(lm.iniziativa || 'Governo ' + r.gov)}</div>
            ${lm.relatori && lm.relatori.length ? `
              <div style="grid-column:1 / -1;">
                <strong>Relatori Commissione Bilancio (Senato):</strong>
                <div class="pol-chip-list" style="margin-top:4px;">
                  ${lm.relatori.map(rl => `<span class="pol-pill"><strong>${esc(rl.nome)}</strong>${rl.gruppo ? ` <span style="color:var(--slate-500);">(${esc(rl.gruppo)})</span>` : ''}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            ${lm.camRelatori && lm.camRelatori.length ? `
              <div style="grid-column:1 / -1;">
                <strong>Relatori Commissione Bilancio (Camera):</strong>
                <div class="pol-chip-list" style="margin-top:4px;">
                  ${lm.camRelatori.map(cr => `<span class="pol-pill">${esc(cr)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}
        <div style="font-size:11.5px; color:var(--slate-600); margin-bottom:8px; line-height:1.4;">
          ${(r.amends && r.amends.length) ? 'Verifica il testo e gli eventuali co-firmatari direttamente sui portali ufficiali:' : (lm && lm.firstBranch === 'Senato' ? 'Questa Legge di Bilancio è stata esaminata in prima lettura al Senato (dove gli emendamenti sono nei fascicoli dell’Atto Senato). Usa i pulsanti qui sotto per risalire subito all’emendamento e al firmatario:' : 'Usa i pulsanti qui sotto per aprire il testo ufficiale, la scheda DDL e la ricerca emendamenti di Camera e Senato:')}
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          <a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-docx btn-sm" style="font-size:11.5px;">Normattiva Art. 1 c.${r.comma} ↗</a>
          ${lm ? `<a href="${esc(lm.senatoUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11.5px;">Scheda Senato (${esc(lm.as)}) ↗</a>` : ''}
          ${lm ? `<a href="${esc(lm.cameraUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11.5px;">Scheda Camera (${esc(lm.ac)}) ↗</a>` : ''}
          <a href="https://www.camera.it/ricerca-emendamenti/" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11.5px;">Motore Emendamenti Camera ↗</a>
          <a href="${esc(googleEmendUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11.5px; border-color:#d97706; color:#92400e;">&#128269; Cerca firmatario emendamento ↗</a>
          <a href="${esc(openParlUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11.5px;">OpenParlamento ↗</a>
        </div>
      </div>

      <div class="pol-sec" style="border-left:4px solid #059669;">
        <div class="pol-sec-title">
          <span>3. Vertici, Governance &amp; Profilo Pubblico dell'Ente Beneficiario</span>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${r.comInfo && r.comInfo.id && hooks && hooks.openDrawerById ? `<button type="button" class="btn btn-outline btn-sm" id="pol-dr-open-com" style="font-size:11px; border-color:#059669; color:#047857;">Apri Scheda Bilancio Comune →</button>` : ''}
            ${r.wiki && r.wiki.url ? `<a href="${esc(r.wiki.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11px;">Wikipedia IT ↗</a>` : ''}
            <a href="${esc(leadersSearchUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11px;">&#128269; Cerca Presidente / CdA ↗</a>
          </div>
        </div>
        ${r.comInfo ? `
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px; margin-bottom:8px; padding:9px 11px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:7px;">
            <div>
              <div style="font-size:10.5px; font-weight:800; color:#065f46; text-transform:uppercase;">Vertice Istituzionale (Viminale DAIT)</div>
              <div style="font-size:14px; font-weight:800; color:#0f172a; margin-top:2px;">${esc(r.comInfo.carica || 'Sindaco')}: ${esc(r.comInfo.sindaco || 'n.d.')}</div>
              <div style="color:var(--slate-600); margin-top:2px;">Area: <strong>${esc(r.area)}</strong> · Eletto: ${esc(r.comInfo.dtEl || String(r.comInfo.yrEl || '—'))}</div>
              <div style="color:var(--slate-500); font-size:11px;">Lista: ${esc(r.comInfo.lista || '—')}</div>
              ${(r.comInfo.prof || r.comInfo.tit) ? `<div style="color:var(--slate-500); font-size:11px;">Profilo Viminale: ${esc([r.comInfo.tit, r.comInfo.prof].filter(Boolean).join(' · '))}</div>` : ''}
            </div>
            <div>
              <div style="font-size:10.5px; font-weight:800; color:#065f46; text-transform:uppercase;">Comune &amp; Bilancio SIOPE</div>
              <div style="margin-top:2px;"><strong>${esc(r.com || r.ben)} (${esc(r.comInfo.prov)})</strong> · ${fmtInt(r.comInfo.pop)} ab.</div>
              <div style="margin-top:3px;">Investimenti u4: <strong>€ ${fmtDec(r.comInfo.u4pc)}/ab</strong></div>
              <div>Entrate totE: <strong>€ ${fmtDec(r.comInfo.totEpc)}/ab</strong> · ANAC: <strong>€ ${fmtDec(r.comInfo.anacPc)}/ab</strong></div>
            </div>
          </div>
        ` : ''}
        ${r.regPres ? `
          <div style="padding:8px 11px; background:#f0f9ff; border:1px solid #bae6fd; border-radius:7px; font-size:12px; margin-bottom:8px;">
            <strong style="color:#0369a1;">${esc(r.regPres.carica)}:</strong> <strong>${esc(r.regPres.nome)}</strong> · ${esc(r.regPres.area)} (eletto ${r.regPres.annoEl})
          </div>
        ` : ''}
        ${wikiFieldsHtml}
        ${r.wiki && r.wiki.extract ? `<div style="font-size:12px; color:var(--slate-700); line-height:1.48; background:#f8fafc; padding:8px 10px; border-radius:7px;">${esc(r.wiki.extract)}${r.wiki.extract.length >= 415 ? '…' : ''}</div>` : (!r.comInfo && !r.regPres && !r.part ? `<div style="font-size:12px; color:var(--slate-500);">Scheda enciclopedica/organi di vertice non indicizzata automaticamente per questo ente: usa il pulsante <strong>Cerca Presidente / CdA ↗</strong> qui sopra per consultare direttamente lo statuto e la governance sul sito ufficiale dell'ente.</div>` : '')}
        ${partHtml}
      </div>

      <div class="pol-sec">
        <div class="pol-sec-title"><span>Incroci Automatici nell'Osservatorio (ANAC 6M, Lobbying, Patrimonio &amp; Report)</span></div>
        ${r.lobbyHit ? `
          <div style="padding:8px 10px; background:#fffbeb; border:1px solid #fde68a; border-radius:7px; font-size:12px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span><strong>Presente nel Registro Lobbying Camera:</strong> ${esc(r.lobbyHit.nome)} (${esc(r.lobbyHit.role)})</span>
            ${r.lobbyHit.url ? `<a href="${esc(r.lobbyHit.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:11px;">Scheda Camera ↗</a>` : ''}
          </div>
        ` : ''}
        <div style="display:flex; flex-wrap:wrap; gap:7px;">
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-cig-w" style="font-size:11.5px;">&#128269; Cerca "${esc(r.ben.slice(0, 28))}" nei 6M CIG ANAC →</button>
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-pat" style="font-size:11.5px;">&#127963; Cerca in Patrimonio &amp; Art. 26–30 →</button>
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-rep" style="font-size:11.5px; border-color:#0284c7; color:#0369a1;">&#10133; Aggiungi questa scheda a Report</button>
        </div>
      </div>

      ${siblings.length > 1 ? `
        <div class="pol-sec">
          <div class="pol-sec-title"><span>Storico completo di "${esc(r.ben)}" nelle 8 Leggi di Bilancio (${siblings.length} commi)</span></div>
          <div style="display:flex; flex-direction:column; gap:5px;">
            ${siblings.map((sb, idx) => `
              <div class="pol-row-click pol-dr-sib" data-sidx="${idx}" style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:6px 9px; border-radius:6px; border:1px solid ${sb.yr === r.yr && sb.comma === r.comma ? '#0284c7' : '#e2e8f0'}; background:${sb.yr === r.yr && sb.comma === r.comma ? '#f0f9ff' : '#fff'}; font-size:12px;">
                <span><strong>${sb.yr}</strong> (${esc(sb.law)} c.${sb.comma}) · <span style="color:${GOV_COLORS[sb.gov] || '#475569'}; font-weight:700;">${esc(sb.gov)}</span></span>
                <strong>${fmtEur(sb.eur)}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    head.querySelector('#pol-dr-close').onclick = closePolDrawer;
    const bCopy = body.querySelector('#pol-dr-copy');
    if (bCopy) {
      bCopy.onclick = () => {
        navigator.clipboard && navigator.clipboard.writeText(r.full || r.txt);
        bCopy.textContent = '✓ Copiato';
        setTimeout(() => { bCopy.innerHTML = '&#128203; Copia testo'; }, 1400);
      };
    }
    const bCom = body.querySelector('#pol-dr-open-com');
    if (bCom && hooks && hooks.openDrawerById) {
      bCom.onclick = () => { closePolDrawer(); hooks.openDrawerById(r.comInfo.id); };
    }
    const bCig = body.querySelector('#pol-dr-cig-w');
    if (bCig && hooks && hooks.jumpToCigSearch) {
      bCig.onclick = () => { closePolDrawer(); hooks.jumpToCigSearch(r.ben, false); };
    }
    const bPat = body.querySelector('#pol-dr-pat');
    if (bPat && hooks && hooks.jumpToPatrimonio) {
      bPat.onclick = () => { closePolDrawer(); hooks.jumpToPatrimonio(r.ben, r.reg); };
    }
    const bRep = body.querySelector('#pol-dr-rep');
    if (bRep && hooks && hooks.addToReport) {
      bRep.onclick = () => hooks.addToReport({
        title: `Legge di Bilancio ${r.yr} (${r.law} c.${r.comma}) — ${r.ben}`,
        subtitle: `Governo ${r.gov} · ${r.tipo} · Importo stimato ${fmtEur(r.eur)}${lm ? ` · ${lm.as} / ${lm.ac}` : ''}`,
        headers: ['Campo', 'Valore'],
        rows: [
          ['Beneficiario', r.ben],
          ['Anno / Legge / Comma', `${r.yr} · ${r.law} · Art. 1 c. ${r.comma}`],
          ['Governo', r.gov],
          ['Tipo & Territorio', `${r.tipo} · ${r.reg || 'Nazionale'}${r.area ? ' (Sindaco: ' + r.area + ')' : ''}`],
          ['Importo stimato', fmtEur(r.eur)],
          ['Iter Parlamentare', lm ? `${lm.as} / ${lm.ac} (1ª lett. ${lm.firstBranch}) · Relatori: ${(lm.relatori || []).map(x => x.nome).join(', ')}` : '—'],
          ['Appalti ANAC 2017–26', anacCnt > 0 ? `${fmtEur(anacTot)} (${fmtInt(anacCnt)} CIG)` : 'Nessun match esatto'],
          ['Testo comma', (r.full || r.txt).slice(0, 600)],
          ['Link Normattiva', r.url],
        ],
      });
    }
    body.querySelectorAll('.pol-dr-sib').forEach(el => {
      el.onclick = () => openAllocDrawer(siblings[Number(el.dataset.sidx)], D, hooks);
    });

    bd.classList.add('open');
  }

  function openLobbyDrawer(item, isCross, D, hooks) {
    const bd = ensureDrawer();
    const head = bd.querySelector('#pol-dr-head');
    const body = bd.querySelector('#pol-dr-body');

    const nome = isCross ? item.nome : item.n;
    const role = isCross ? item.role : 'Iscritto Diretto';
    const cat = isCross ? item.cat : item.c;
    const prov = isCross ? item.prov : item.p;
    const desc = isCross ? item.desc : item.d;
    const clienti = isCross ? (item.cl || []) : (item.cl || []);
    const url = isCross ? item.url : item.u;
    const anacCf = isCross ? item.anacCf : '';
    const anacEur = isCross ? item.anacEur : 0;
    const anacCnt = isCross ? item.anacCnt : 0;
    const anacEnts = isCross ? item.anacEnts : 0;
    const sbPct = isCross ? item.sbPct : null;
    const ldbItems = isCross ? (item.ldbItems || []) : [];

    head.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px;">
          <span style="padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;background:${role === 'Iscritto Diretto' ? '#e0f2fe' : '#fef3c7'};color:${role === 'Iscritto Diretto' ? '#0369a1' : '#92400e'};">${esc(role)}</span>
          ${prov ? `<span class="pol-pill">Prov. ${esc(prov)}</span>` : ''}
          ${anacCf ? `<span class="pol-pill">CF/P.IVA: <code>${esc(anacCf)}</code></span>` : ''}
        </div>
        <h3 style="margin:0; font-size:18px; color:var(--navy-900); line-height:1.25;">${esc(nome)}</h3>
        <div style="font-size:12px; color:var(--slate-600); margin-top:4px;"><strong>Categoria Camera:</strong> ${esc(cat || 'Altro')}</div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="pol-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;

    body.innerHTML = `
      ${isCross ? `
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px;">
          <div class="kpi-card" style="padding:9px 11px;">
            <div class="kpi-lbl">APPALTI ANAC 17–26</div>
            <div class="kpi-val" style="font-size:17px; color:#0f766e;">${fmtEur(anacEur)}</div>
            <div class="kpi-sub">${fmtInt(anacCnt)} CIG aggiudicati</div>
          </div>
          <div class="kpi-card" style="padding:9px 11px;">
            <div class="kpi-lbl">ENTI PA SERVITI</div>
            <div class="kpi-val" style="font-size:17px;">${fmtInt(anacEnts)}</div>
            <div class="kpi-sub">Stazioni appaltanti distinte</div>
          </div>
          <div class="kpi-card" style="padding:9px 11px;">
            <div class="kpi-lbl">GARE 1 OFFERENTE</div>
            <div class="kpi-val" style="font-size:17px; color:${sbPct != null && sbPct >= 50 ? '#d97706' : '#0f172a'};">${sbPct != null ? fmtDec(sbPct) + '%' : '—'}</div>
            <div class="kpi-sub">Su gare competitive</div>
          </div>
          <div class="kpi-card" style="padding:9px 11px;">
            <div class="kpi-lbl">LEGGI DI BILANCIO</div>
            <div class="kpi-val" style="font-size:17px; color:#0284c7;">${ldbItems.length ? fmtEur(item.ldbEur) : '—'}</div>
            <div class="kpi-sub">${ldbItems.length ? ldbItems.length + ' commi' : 'Nessuna menzione diretta'}</div>
          </div>
        </div>
      ` : ''}

      <div class="pol-sec">
        <div class="pol-sec-title"><span>Significato del Ruolo &amp; della Categoria (Registro Camera)</span></div>
        <div style="font-size:12.5px; color:#334155; line-height:1.5;">
          <p style="margin:0 0 6px 0;"><strong>${esc(role)}:</strong> ${esc(roleTip(role))}</p>
          <p style="margin:0;"><strong>${esc(cat || 'Altro')}:</strong> ${esc(catTip(cat))}</p>
        </div>
      </div>

      <div class="pol-sec">
        <div class="pol-sec-title"><span>Ambito di Attività &amp; Interessi Dichiarati alla Camera</span></div>
        <div style="font-size:12.5px; color:#1e293b; line-height:1.5; background:#f8fafc; padding:10px 12px; border-radius:7px;">${esc(desc || 'Descrizione non riportata nella scheda pubblica.')}</div>
      </div>

      ${clienti.length ? `
        <div class="pol-sec">
          <div class="pol-sec-title"><span>Titolari di Interessi / Clienti Dichiarati (solo Persone Giuridiche · ${clienti.length})</span></div>
          <div class="pol-chip-list">${clienti.map(c => `<span class="pol-pill">${esc(c)}</span>`).join('')}</div>
        </div>
      ` : ''}

      ${ldbItems.length ? `
        <div class="pol-sec" style="border-left:4px solid #0284c7;">
          <div class="pol-sec-title"><span>Menzioni Dirette nelle Leggi di Bilancio 2019–2026 (${ldbItems.length})</span></div>
          <div style="display:flex; flex-direction:column; gap:5px;">
            ${ldbItems.map((it, idx) => `
              <div class="pol-row-click pol-dr-ldbhit" data-yr="${it[0]}" data-cm="${it[1]}" style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; border-radius:6px; border:1px solid #e2e8f0; font-size:12px;">
                <span><strong>LdB ${it[0]} · Art. 1 c.${it[1]}</strong> — ${esc(it[3])}</span>
                <strong>${fmtEur(it[2])} →</strong>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="pol-sec">
        <div class="pol-sec-title"><span>Verifica Diretta &amp; Approfondimenti</span></div>
        <div style="display:flex; flex-wrap:wrap; gap:7px;">
          ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="btn btn-docx btn-sm" style="font-size:11.5px;">Apri Scheda Ufficiale Camera ↗</a>` : ''}
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-lb-cig" style="font-size:11.5px;">&#128269; Cerca tutti i suoi CIG nei 6M ANAC →</button>
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-lb-pat" style="font-size:11.5px;">&#127963; Cerca in Patrimonio &amp; Art. 26–30 →</button>
          <button type="button" class="btn btn-outline btn-sm" id="pol-dr-lb-rep" style="font-size:11.5px; border-color:#0284c7; color:#0369a1;">&#10133; Aggiungi a Report</button>
        </div>
      </div>
    `;

    head.querySelector('#pol-dr-close').onclick = closePolDrawer;
    const bCig = body.querySelector('#pol-dr-lb-cig');
    if (bCig && hooks && hooks.jumpToCigSearch) {
      bCig.onclick = () => { closePolDrawer(); hooks.jumpToCigSearch(anacCf || nome, true); };
    }
    const bPat = body.querySelector('#pol-dr-lb-pat');
    if (bPat && hooks && hooks.jumpToPatrimonio) {
      bPat.onclick = () => { closePolDrawer(); hooks.jumpToPatrimonio(nome, ''); };
    }
    const bRep = body.querySelector('#pol-dr-lb-rep');
    if (bRep && hooks && hooks.addToReport) {
      bRep.onclick = () => hooks.addToReport({
        title: `Registro Lobbying Camera — ${nome}`,
        subtitle: `${role} · ${cat || 'Altro'}${isCross ? ` · ANAC 17–26: ${fmtEur(anacEur)} (${fmtInt(anacCnt)} CIG)` : ''}`,
        headers: ['Campo', 'Valore'],
        rows: [
          ['Persona Giuridica', nome],
          ['Ruolo', role],
          ['Categoria', cat || 'Altro'],
          ['CF/P.IVA', anacCf || '—'],
          ['Appalti ANAC 2017–26', isCross ? `${fmtEur(anacEur)} (${fmtInt(anacCnt)} CIG su ${fmtInt(anacEnts)} enti PA)` : 'Non incrociato'],
          ['Gare 1 Offerente', sbPct != null ? fmtDec(sbPct) + '%' : '—'],
          ['Clienti dichiarati (PG)', clienti.length ? clienti.join('; ') : 'Interessi propri'],
          ['Descrizione', desc || '—'],
          ['Scheda Camera', url || '—'],
        ],
      });
    }
    body.querySelectorAll('.pol-dr-ldbhit').forEach(el => {
      el.onclick = () => {
        const yr = Number(el.dataset.yr), cm = Number(el.dataset.cm);
        const found = (D.allocs || []).find(a => a.yr === yr && a.comma === cm);
        if (found) openAllocDrawer(found, D, hooks);
      };
    });

    bd.classList.add('open');
  }

  function openAreaDrawer(row, cohLbl, D, hooks) {
    const bd = ensureDrawer();
    const head = bd.querySelector('#pol-dr-head');
    const body = bd.querySelector('#pol-dr-body');
    const areaAllocs = (D.allocs || []).filter(x => x.area === row.area);

    head.innerHTML = `
      <div style="flex:1;">
        <div style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Coorte: ${esc(cohLbl)}</div>
        <h3 style="margin:4px 0 0 0; font-size:18px; color:var(--navy-900);"><span style="display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:7px;background:${AREA_COLORS[row.area] || '#64748b'};"></span>${esc(row.area)}</h3>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="pol-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;
    body.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;">
        <div class="kpi-card" style="padding:9px 11px;"><div class="kpi-lbl">COMUNI &amp; POPOLAZIONE</div><div class="kpi-val" style="font-size:17px;">${fmtInt(row.n)} Comuni</div><div class="kpi-sub">${fmtInt(row.pop)} abitanti</div></div>
        <div class="kpi-card" style="padding:9px 11px;"><div class="kpi-lbl">Δ DiD INVESTIMENTI u4/ab</div><div class="kpi-val" style="font-size:17px; color:${row.didU4 >= 0 ? '#059669' : '#dc2626'};">${fmtSign(row.didU4)} €/ab</div><div class="kpi-sub">19–21: € ${fmtDec(row.u4Pre)} → 23–25: € ${fmtDec(row.u4Post)}</div></div>
        <div class="kpi-card" style="padding:9px 11px;"><div class="kpi-lbl">Δ DiD ENTRATE totE/ab</div><div class="kpi-val" style="font-size:17px; color:${row.didTotE >= 0 ? '#059669' : '#dc2626'};">${fmtSign(row.didTotE)} €/ab</div><div class="kpi-sub">Entrate 2025: € ${fmtDec(row.totEMean)}/ab</div></div>
      </div>
      <div class="pol-sec">
        <div class="pol-sec-title"><span>Comuni di area "${esc(row.area)}" con stanziamenti nominali in Legge di Bilancio (${areaAllocs.length})</span></div>
        ${areaAllocs.length ? `
          <div style="display:flex; flex-direction:column; gap:5px;">
            ${areaAllocs.map((a, idx) => `
              <div class="pol-row-click pol-dr-area-a" data-idx="${idx}" style="display:flex; justify-content:space-between; align-items:center; padding:7px 10px; border:1px solid #e2e8f0; border-radius:6px; font-size:12px;">
                <span><strong>${esc(a.ben)}</strong> (${esc(a.reg)}) · LdB ${a.yr} c.${a.comma} <span style="color:${GOV_COLORS[a.gov] || '#475569'}; font-weight:700;">(${esc(a.gov)})</span></span>
                <strong>${fmtEur(a.eur)} →</strong>
              </div>
            `).join('')}
          </div>
        ` : `<div style="font-size:12px; color:var(--slate-500);">Nessun singolo Comune di questa area risulta destinatario nominale diretto nei commi estratti 2019–2026.</div>`}
      </div>
    `;
    head.querySelector('#pol-dr-close').onclick = closePolDrawer;
    body.querySelectorAll('.pol-dr-area-a').forEach(el => {
      el.onclick = () => openAllocDrawer(areaAllocs[Number(el.dataset.idx)], D, hooks);
    });
    bd.classList.add('open');
  }

  // ── TAB 1: LEGGI DI BILANCIO & MICRO-STANZIAMENTI ──────────────────────────
  function withFocusPreserved(container, fn) {
    const ae = document.activeElement;
    const keepId = (ae && container && container.contains(ae) && ae.id && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) ? ae.id : null;
    const selStart = keepId && typeof ae.selectionStart === 'number' ? ae.selectionStart : null;
    const selEnd = keepId && typeof ae.selectionEnd === 'number' ? ae.selectionEnd : null;
    fn();
    if (keepId) {
      const next = container.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(keepId) : keepId)) || document.getElementById(keepId);
      if (next) {
        try {
          next.focus({ preventScroll: true });
          if (selStart != null && typeof next.setSelectionRange === 'function') {
            next.setSelectionRange(selStart, selEnd != null ? selEnd : selStart);
          }
        } catch (_) {}
      }
    }
  }

  function openTesorettoDrawer(r, hooks) {
    const bd = ensureDrawer();
    const head = bd.querySelector('#pol-dr-head');
    const body = bd.querySelector('#pol-dr-body');
    const T = window.TESORETTO_ODG_DATA || {};
    const cfs = r.cfs || [];
    const yrs = [
      r.y25 ? `2025: ${fmtEur(r.y25)}` : null,
      r.y26 ? `2026: ${fmtEur(r.y26)}` : null,
      r.y27 ? `2027: ${fmtEur(r.y27)}` : null,
      r.y28 ? `2028: ${fmtEur(r.y28)}` : null,
    ].filter(Boolean);
    const isCam27 = (r.law || '').includes('2027') || (r.url || '').includes('camera.it');

    head.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px;">
          <span style="padding:2px 8px; border-radius:99px; font-size:11px; font-weight:700; background:${isCam27 ? '#dbeafe;color:#1e40af' : '#e0f2fe;color:#0369a1'};">${isCam27 ? 'OdG Camera Manovra 2027' : 'Tesoretto / Fondo OdG'}</span>
          <span class="pol-pill">${esc(r.law || 'Decreto DAIT')}</span>
          <span class="pol-pill">${esc(r.cat || 'Ente')}</span>
          ${r.pr ? `<span class="pol-pill">Prov. ${esc(r.pr)}</span>` : ''}
          ${r.z5 ? `<span style="padding:2px 7px; border-radius:6px; font-size:11px; font-weight:700; background:#fee2e2; color:#991b1b;">€ 0 nel 5×1000</span>` : ''}
          ${r.ratio5 != null && r.ratio5 >= 5 ? `<span style="padding:2px 7px; border-radius:6px; font-size:11px; font-weight:700; background:#fef3c7; color:#92400e;">Sproporzione ${r.ratio5}× vs 5×1000</span>` : ''}
        </div>
        <h3 style="margin:0; font-size:18px; color:var(--navy-900); line-height:1.25;">${esc(r.ben)}</h3>
        ${r.odg ? `<div style="font-size:12px; color:#1e40af; font-weight:600; margin-top:3px;">Atto &amp; Firmatario: ${esc(r.odg)}${r.min ? ` · ${esc(r.min)}` : ''}</div>` : ''}
        ${cfs.length ? `<div style="font-size:12px; color:var(--slate-500); margin-top:4px;">CF / P.IVA ufficiale: ${cfs.map(c => `<code style="background:#f1f5f9; padding:1px 5px; border-radius:4px; color:#0f172a;">${esc(c)}</code>`).join(' ')}</div>` : ''}
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="pol-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">CONTRIBUTO ASSEGNATO</div>
          <div class="kpi-val" style="font-size:19px; color:#0284c7;">${fmtEur(r.tot)}</div>
          <div class="kpi-sub">${esc(yrs.join(' · ') || 'Tranche unica')}</div>
        </div>
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">INCROCIO 5×1000 (80.610 ENTI)</div>
          <div class="kpi-val" style="font-size:17px; color:${r.z5 ? '#b91c1c' : '#0f172a'};">
            ${r.z5 ? '€ 0 (assente)' : (r.eur5 != null ? fmtEur(r.eur5) : 'Ente pubblico / n.d.')}
          </div>
          <div class="kpi-sub">${r.eur5 != null ? `${fmtInt(r.sc5)} scelte · Rapporto ${r.ratio5 ?? '—'}×` : (r.z5 ? 'Assente nell\'elenco nazionale AdE' : 'Non applicabile / CF assente')}</div>
        </div>
        <div class="kpi-card" style="padding:9px 11px;">
          <div class="kpi-lbl">REGISTRO RUNTS (175.130 ETS)</div>
          <div class="kpi-val" style="font-size:16px; color:${r.runts && r.runts.canc ? '#b91c1c' : (r.runts ? '#047857' : '#64748b')};">
            ${r.runts ? (r.runts.canc ? 'CANCELLATO' : `Iscritto ${esc(r.runts.dt || '—')}`) : (r.anac ? fmtEur(r.anac) + ' ANAC' : 'Non in RUNTS')}
          </div>
          <div class="kpi-sub">${r.runts ? `Rep. #${esc(r.runts.rep)} · ${esc((r.runts.sez || '').slice(0, 32))}${r.runts.canc ? ' · ' + esc(r.runts.canc) : ''}` : (r.anac ? 'Appalti ANAC 10 anni' : 'Ente pubblico o non ETS')}</div>
        </div>
      </div>

      <div class="pol-sec">
        <div class="pol-sec-title"><span>Finalità ufficiale da ${isCam27 ? 'Ordine del Giorno Camera (accolto 22/12/2026)' : 'Decreto Attuativo DAIT (Ministero dell\'Interno)'}</span></div>
        <div style="font-size:13px; line-height:1.55; color:#1e293b; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:11px 13px;">
          ${esc(r.fin || 'Finalità non specificata nell\'allegato estratto.')}
        </div>
        <div style="font-size:11.5px; color:var(--slate-500); margin-top:6px;">
          Norma: <strong>${esc(r.law || '—')}</strong>${r.min ? ` · Amministrazione: <strong>${esc(r.min)}</strong>` : ''}${r.odg ? ` · Atto: <strong>${esc(r.odg)}</strong>` : ''}
        </div>
      </div>

      <div class="pol-sec" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="text-decoration:none;">${isCam27 ? 'Apri Atto Camera Ufficiale ↗' : 'Apri Decreto DAIT PDF ↗'}</a>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="tes-dr-aleph">Incrocia in Vista Aleph (Ctrl+K)</button>
        <button type="button" class="btn btn-outline btn-sm" id="tes-dr-ai">Chiedi dossier all'AI ✦</button>
        <button type="button" class="btn btn-outline btn-sm" id="tes-dr-rep">+ Aggiungi al Report</button>
      </div>
    `;

    head.querySelector('#pol-dr-close').onclick = closePolDrawer;
    const alBtn = body.querySelector('#tes-dr-aleph');
    if (alBtn) alBtn.onclick = () => {
      closePolDrawer();
      if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) window.ALEPH_SEARCH.open(cfs[0] || r.ben);
    };
    const aiBtn = body.querySelector('#tes-dr-ai');
    if (aiBtn) aiBtn.onclick = () => {
      closePolDrawer();
      const prompt = `Analizza il beneficiario del Tesoretto/OdG "${r.ben}"${cfs[0] ? ` (CF/P.IVA ${cfs[0]})` : ''}, assegnatario di ${fmtEur(r.tot)} (${r.law || 'Decreto DAIT'}). Incrocia con 5x1000, sovvenzioni regionali, RNA e 6M CIG ANAC.`;
      if (window.OSS_AGENT && window.OSS_AGENT.ask) window.OSS_AGENT.ask(prompt);
      else if (window.OSS_AGENT && window.OSS_AGENT.open) window.OSS_AGENT.open(prompt);
    };
    const repBtn = body.querySelector('#tes-dr-rep');
    if (repBtn && window.OSS_REPORTS_API) {
      repBtn.onclick = () => {
        if (window.OSS_REPORTS_API.list && !window.OSS_REPORTS_API.list().length && window.OSS_REPORTS_API.create) {
          window.OSS_REPORTS_API.create(`Scheda Tesoretto OdG — ${r.ben}`, 'Estratto ufficiale da Decreto DAIT Interno incrociato con 5×1000.');
        }
        if (window.OSS_REPORTS_API.addSection) {
          window.OSS_REPORTS_API.addSection({
            title: `Beneficiario Tesoretto OdG: ${r.ben}`,
            badge: 'TESORETTO OdG',
            source: `Ministero dell'Interno DAIT (${r.law || 'Decreto attuativo'}) × Agenzia Entrate 5×1000`,
            headers: ['Campo', 'Valore'],
            rows: [
              ['Beneficiario', r.ben],
              ['Categoria', r.cat || '—'],
              ['Provincia', r.pr || '—'],
              ['CF / P.IVA', cfs.join(', ') || '—'],
              ['Contributo totale', `${fmtEur(r.tot)}${yrs.length ? ' (' + yrs.join(', ') + ')' : ''}`],
              ['5×1000 (80.610 enti)', r.z5 ? '€ 0 (assente)' : (r.eur5 != null ? `${fmtEur(r.eur5)} (${fmtInt(r.sc5)} scelte · ${r.ratio5}×)` : 'Ente pubblico / n.d.')],
              ['Finalità', r.fin || '—'],
              ['Decreto PDF', r.url || '—'],
            ],
          });
          repBtn.textContent = '✓ Aggiunto al Report';
        }
      };
    }
    bd.classList.add('open');
  }

  function getFilteredAllocs(D) {
    const q = (st.q || '').trim().toLowerCase();
    const yFrom = Number(st.yrFrom || 2019);
    const yTo = Number(st.yrTo || 2027);
    return (D.allocs || []).filter(x => {
      if (st.gov && x.gov !== st.gov) return false;
      const xYr = Number(x.yr);
      if (xYr < yFrom || xYr > yTo) return false;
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
      return String(a[c] || '').localeCompare(String(b[c]) || '', 'it') * mult;
    });
    const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    if (st.page > pages) st.page = 1;
    const slice = sorted.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
    const totEur = sorted.reduce((s, r) => s + (Number(r.eur) || 0), 0);
    const microCnt = sorted.filter(r => r.micro).length;

    const types = (D.byType || []).map(x => x[0]);
    const regs = Array.from(new Set((D.allocs || []).map(x => x.reg).filter(Boolean))).sort();
    const lawYears = (D.byLaw || []).map(l => Number(l.yr)).sort((a, b) => a - b);
    const minYr = lawYears.length ? lawYears[0] : 2019;
    const maxYr = lawYears.length ? lawYears[lawYears.length - 1] : 2026;
    if (!st.yrFrom || st.yrFrom < minYr) st.yrFrom = minYr;
    if (!st.yrTo || st.yrTo > maxYr) st.yrTo = maxYr;
    if (st.yrFrom > st.yrTo) st.yrTo = st.yrFrom;
    const yrRangeLbl = st.yrFrom === st.yrTo ? String(st.yrFrom) : `${st.yrFrom}–${st.yrTo}`;
    const hasActiveFilters = Boolean(st.gov || st.q || st.tipo || st.reg || st.onlyMicro || st.yrFrom !== minYr || st.yrTo !== maxYr);

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:1.15fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Stanziamenti nominali &amp; micro-contributi (&le; € 2M) per Legge di Bilancio (2016–2027)
            ${qDot('Confronta anno per anno quanti commi di Articolo 1 assegnano fondi a un beneficiario esplicitamente nominato (barra colorata per Governo) e quanti sono micro-stanziamenti fino a € 2M (barra gialla).', 'Grafico per Manovra')}
          </div>
          <div style="height:200px;"><canvas id="pol-ch-laws"></canvas></div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Stanziamenti territoriali espliciti nelle 12 Manovre (€ pro-capite per Regione)
            ${qDot('Somma gli stanziamenti nominali 2016–2027 attribuiti esplicitamente a una singola Regione o a suoi Comuni/enti, divisi per la popolazione regionale. Non include i fondi nazionali indivisi.', '€ pro-capite per Regione')}
          </div>
          <div style="height:200px;"><canvas id="pol-ch-regs"></canvas></div>
        </div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:10px;">
          <span style="font-size:11px; font-weight:700; color:var(--slate-500); text-transform:uppercase;">Governo:</span>
          ${['', 'Renzi', 'Gentiloni', 'Conte I', 'Conte II', 'Draghi', 'Meloni'].map(g => {
            const lbl = g || 'Tutti i 6 Governi';
            const cnt = g ? (D.byGov || []).find(x => x.gov === g)?.cnt || 0 : (D.meta?.totalNamedAllocs || 0);
            const gTip = g ? (GOV_TIPS[g] || `Leggi di Bilancio approvate sotto il Governo ${g}.`) : 'Mostra tutte le 12 Leggi di Bilancio dal 2016 al 2027 su tutti e 6 i Governi.';
            return `<button type="button" class="preset-chip pol-gov-btn ${st.gov === g ? 'active' : ''}" data-gov="${esc(g)}" ${tip(gTip, g || 'Confronto Bipartisan')}>${esc(lbl)} (${cnt})</button>`;
          }).join('')}
          <button type="button" class="preset-chip ${st.showRecurring ? 'active' : ''}" id="pol-btn-rec" ${tip('Mostra la classifica degli enti, territori e società che compaiono in 2 o più Leggi di Bilancio (2019–2026). Clicca una riga per aprire la scheda completa.', 'Beneficiari Ricorrenti')} style="margin-left:auto; border-color:#7c3aed; color:${st.showRecurring ? '#fff' : '#6d28d9'};">
            &#128257; Beneficiari Ricorrenti (${(D.recurring || []).length})
          </button>
        </div>

        <div style="display:grid; grid-template-columns:1.35fr 195px 175px 150px; gap:8px; align-items:end; margin-bottom:8px;">
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">CERCA BENEFICIARIO, COMUNE, FONDAZIONE, PAROLA CHIAVE</label>
            <input id="pol-f-q" type="text" value="${esc(st.q)}" placeholder="es. Fondazione, Trento, Teatro, Giubileo, Ponte, RFI, ospedale..." style="width:100%; padding:7px 10px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;" />
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">PERIODO MANOVRE (DA → A)</label>
            <div style="display:flex; align-items:center; gap:4px;">
              <select id="pol-f-yr-from" aria-label="Da anno" style="flex:1; padding:7px 6px; border:1px solid var(--slate-300); border-radius:7px; font-size:12.5px;">
                ${(D.byLaw || []).slice().sort((a, b) => a.yr - b.yr).map(l => `<option value="${l.yr}" ${Number(st.yrFrom) === Number(l.yr) ? 'selected' : ''}>${l.yr}</option>`).join('')}
              </select>
              <span style="color:var(--slate-400); font-weight:700; font-size:12px;">–</span>
              <select id="pol-f-yr-to" aria-label="A anno" style="flex:1; padding:7px 6px; border:1px solid var(--slate-300); border-radius:7px; font-size:12.5px;">
                ${(D.byLaw || []).slice().sort((a, b) => a.yr - b.yr).map(l => `<option value="${l.yr}" ${Number(st.yrTo) === Number(l.yr) ? 'selected' : ''}>${l.yr}</option>`).join('')}
              </select>
            </div>
          </div>
          <div>
            <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">TIPO BENEFICIARIO ${qDot('Classificazione automatica del destinatario citato nel comma.', 'Tipo Beneficiario')}</label>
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
            <label ${tip('Isola gli stanziamenti nominali fino a 2 milioni €: è la fascia tipica degli emendamenti parlamentari locali/settoriali (fondazioni, festival, singoli Comuni, associazioni).', 'Solo micro-stanziamenti')} style="display:inline-flex; align-items:center; gap:5px; cursor:pointer; font-weight:600; color:var(--navy-900);">
              <input type="checkbox" id="pol-chk-micro" ${st.onlyMicro ? 'checked' : ''} /> Solo micro-stanziamenti (&le; € 2M)
            </label>
            <label ${tip('Esclude dalla tabella i grandi stanziamenti tecnici verso INPS, INAIL, ISTAT, Agenzia delle Entrate e Demanio per mettere in risalto territori, fondazioni, partecipate e micro-contributi.', 'Nascondi Enti Previdenziali/Fiscali')} style="display:inline-flex; align-items:center; gap:5px; cursor:pointer; color:var(--slate-700);">
              <input type="checkbox" id="pol-chk-central" ${st.hideCentral ? 'checked' : ''} /> Nascondi Enti Previdenziali/Fiscali (INPS, INAIL, Agenzie)
            </label>
            ${hasActiveFilters ? `<button type="button" class="btn btn-outline btn-sm" id="pol-btn-reset" style="font-size:11px; padding:2px 8px; color:#b91c1c; border-color:#fecaca;">Reset filtri</button>` : ''}
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <span style="color:var(--slate-600);"><strong>${fmtInt(sorted.length)}</strong> commi (${esc(yrRangeLbl)}) · <strong>${microCnt}</strong> micro · Totale: <strong>${fmtEur(totEur)}</strong> · <em>Clicca una riga per la scheda completa</em></span>
            <button type="button" class="btn btn-outline btn-sm" id="pol-btn-csv" ${tip('Scarica in formato Excel/CSV tutti i commi filtrati con link Normattiva.')}>CSV</button>
            <button type="button" class="btn btn-outline btn-sm" id="pol-btn-rep" ${tip('Salva questa tabella filtrata dentro "I tuoi Report" per esportarla in Word (.docx) o PDF.')}>+ Report</button>
          </div>
        </div>
      </div>

      ${st.showRecurring ? `
        <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #7c3aed;">
          <div style="font-size:13px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
            Beneficiari ricorrenti su più Leggi di Bilancio (2019–2026) — clicca una riga per aprire lo storico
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
                ${(D.recurring || []).map((r, rIdx) => `
                  <tr class="pol-row-click pol-rec-row" data-ridx="${rIdx}">
                    <td><strong>${esc(r.ben)}</strong></td>
                    <td><span class="tip-dotted">${esc(r.tipo)}</span></td>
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
                <th class="pol-sort" data-col="yr" ${tip('Anno finanziario della Manovra, numero della legge statale e numero del comma di Articolo 1. Clicca per ordinare.')} style="cursor:pointer;">Anno / Legge${sortIcon(st.sortCol, st.sortDir, 'yr')}</th>
                <th class="pol-sort" data-col="gov" ${tip('Governo in carica al momento dell’approvazione della Legge di Bilancio. Clicca per ordinare.')} style="cursor:pointer;">Governo${sortIcon(st.sortCol, st.sortDir, 'gov')}</th>
                <th class="pol-sort" data-col="ben" ${tip('Clicca qualsiasi riga per aprire la Scheda Completa: testo integrale comma, iter Senato/Camera, Relatori, ricerca firmatario emendamento, appalti ANAC 6M e storico.')} style="cursor:pointer;">Beneficiario Nominale${sortIcon(st.sortCol, st.sortDir, 'ben')}</th>
                <th class="pol-sort" data-col="tipo" ${tip('Categoria del destinatario (passa il mouse su ogni cella per la definizione).')} style="cursor:pointer;">Tipo${sortIcon(st.sortCol, st.sortDir, 'tipo')}</th>
                <th class="pol-sort" data-col="reg" ${tip('Regione di riferimento (o Nazionale/Multi-Regione). Se il beneficiario è un singolo Comune, mostra anche l’area politica del Sindaco in carica (Viminale DAIT).')} style="cursor:pointer;">Territorio / Sindaco${sortIcon(st.sortCol, st.sortDir, 'reg')}</th>
                <th class="pol-sort" data-col="eur" ${tip('Somma pluriennale stimata dal testo del comma (escluse le clausole di copertura). Clicca la riga per le singole tranche annuali.')} style="cursor:pointer; text-align:right;">Importo Stimato${sortIcon(st.sortCol, st.sortDir, 'eur')}</th>
                <th ${tip('Anteprima del comma — clicca la riga per leggere il testo integrale completo e verificare iter parlamentare e incroci ANAC.')}>Estratto Articolo 1 (clicca riga per scheda)</th>
                <th ${tip('Link diretto al singolo comma su Normattiva.')}>Fonte</th>
              </tr>
            </thead>
            <tbody>
              ${slice.length ? slice.map((r, idx) => `
                <tr class="pol-row-click pol-alloc-row" data-idx="${idx}">
                  <td style="white-space:nowrap;"><strong>${r.yr}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.law)} · c.${r.comma}</span></td>
                  <td style="white-space:nowrap;"><span ${tip(GOV_TIPS[r.gov] || '', 'Governo ' + r.gov)} style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;color:#fff;background:${GOV_COLORS[r.gov] || '#475569'};">${esc(r.gov)}</span></td>
                  <td style="max-width:215px;">
                    <strong style="color:var(--navy-900);">${esc(r.ben)}</strong>
                    ${r.micro ? ' <span style="padding:1px 5px;border-radius:4px;font-size:10px;background:#fef3c7;color:#92400e;font-weight:700;">MICRO</span>' : ''}
                    ${r.rec ? ' <span style="padding:1px 5px;border-radius:4px;font-size:10px;background:#e0f2fe;color:#0369a1;">pluriennale</span>' : ''}
                    ${(r.amends && r.amends.length) ? `<div style="font-size:10px; color:#b45309; margin-top:2px;">Emend. ${esc(r.amends[0].num)}: <strong>${esc(r.amends[0].firmatari.slice(0, 32))}</strong></div>` : ''}
                    ${(r.anacWCnt || r.anacSaCnt) ? `<div style="font-size:10px; color:#0f766e; margin-top:2px;">ANAC: ${fmtEur((r.anacWEur || 0) + (r.anacSaEur || 0))} (${fmtInt((r.anacWCnt || 0) + (r.anacSaCnt || 0))} CIG)</div>` : ''}
                  </td>
                  <td style="font-size:11px;"><span class="tip-dotted">${esc(r.tipo)}</span></td>
                  <td style="font-size:11px;">
                    ${esc(r.reg || 'Nazionale')}
                    ${r.area ? `<br/><span style="color:var(--slate-500);">Sindaco: <strong class="tip-dotted">${esc(r.area)}</strong></span>` : ''}
                  </td>
                  <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.eur)}</td>
                  <td style="max-width:310px; font-size:11px; color:var(--slate-600); line-height:1.35;">${esc(r.txt)}${r.txt && r.txt.length >= 295 ? '…' : ''}</td>
                  <td style="white-space:nowrap;">
                    <a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm pol-no-row" ${tip('Apri il testo integrale ufficiale di questo comma su Normattiva.')} style="padding:2px 7px; font-size:11px;">Art.1 c.${r.comma} ↗</a>
                  </td>
                </tr>
              `).join('') : `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--slate-500);">Nessuno stanziamento trovato con i filtri correnti.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${sorted.length ? (st.page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(st.page * PAGE_SIZE, sorted.length)} di ${fmtInt(sorted.length)} commi · <em>Clicca una riga per testo completo, iter parlamentare, Relatori &amp; incroci</em></span>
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

    // Row click -> Full Detail Drawer!
    body.querySelectorAll('.pol-alloc-row').forEach(tr => {
      tr.onclick = (e) => {
        if (e.target.closest('.pol-no-row')) return;
        const item = slice[Number(tr.dataset.idx)];
        if (item) openAllocDrawer(item, D, hooks);
      };
    });
    body.querySelectorAll('.pol-rec-row').forEach(tr => {
      tr.onclick = () => {
        const rec = (D.recurring || [])[Number(tr.dataset.ridx)];
        if (!rec) return;
        const k = normBenKey(rec.ben);
        const firstMatch = (D.allocs || []).find(a => normBenKey(a.ben) === k);
        if (firstMatch) openAllocDrawer(firstMatch, D, hooks);
      };
    });

    // Events
    body.querySelectorAll('.pol-gov-btn').forEach(b => {
      b.onclick = () => { st.gov = b.dataset.gov; st.page = 1; renderTabBody(body, D, hooks); };
    });
    const brec = body.querySelector('#pol-btn-rec');
    if (brec) brec.onclick = () => { st.showRecurring = !st.showRecurring; renderTabBody(body, D, hooks); };
    const fq = body.querySelector('#pol-f-q');
    if (fq) {
      let tmr;
      fq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = fq.value; st.page = 1; renderTabBody(body, D, hooks); }, 180); };
    }
    const selFrom = body.querySelector('#pol-f-yr-from');
    const selTo = body.querySelector('#pol-f-yr-to');
    if (selFrom) selFrom.onchange = (e) => {
      st.yrFrom = Number(e.target.value);
      if (st.yrFrom > st.yrTo) st.yrTo = st.yrFrom;
      st.page = 1;
      renderTabBody(body, D, hooks);
    };
    if (selTo) selTo.onchange = (e) => {
      st.yrTo = Number(e.target.value);
      if (st.yrTo < st.yrFrom) st.yrFrom = st.yrTo;
      st.page = 1;
      renderTabBody(body, D, hooks);
    };
    const bReset = body.querySelector('#pol-btn-reset');
    if (bReset) bReset.onclick = () => {
      st.gov = ''; st.q = ''; st.tipo = ''; st.reg = ''; st.onlyMicro = false;
      st.yrFrom = minYr; st.yrTo = maxYr; st.page = 1;
      renderTabBody(body, D, hooks);
    };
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
      `Leggi_Bilancio_${st.yrFrom}_${st.yrTo}${st.gov ? '_' + st.gov.replace(/\s+/g, '') : ''}.csv`
    );
    const brep = body.querySelector('#pol-btn-rep');
    if (brep && hooks && hooks.addToReport) {
      brep.onclick = () => hooks.addToReport({
        title: `Leggi di Bilancio ${yrRangeLbl} — Stanziamenti Nominali${st.gov ? ' (' + st.gov + ')' : ''}`,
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
      { k: 'all15k', lbl: 'Comuni ≥ 15.000 ab. (Italia)', t: 'Coorte principale consigliata: sopra i 15.000 abitanti si vota con sistema proporzionale/ballottaggio e coalizioni partitiche esplicite.' },
      { k: 'nord15k', lbl: 'Nord (≥ 15k)', t: 'Solo Comuni ≥ 15.000 ab. di Piemonte, Valle d’Aosta, Lombardia, Trentino-AA, Veneto, Friuli-VG, Liguria ed Emilia-Romagna.' },
      { k: 'centro15k', lbl: 'Centro (≥ 15k)', t: 'Solo Comuni ≥ 15.000 ab. di Toscana, Umbria, Marche e Lazio.' },
      { k: 'sud15k', lbl: 'Sud & Isole (≥ 15k)', t: 'Solo Comuni ≥ 15.000 ab. di Abruzzo, Molise, Campania, Puglia, Basilicata, Calabria, Sicilia e Sardegna.' },
      { k: 'allComuni', lbl: 'Tutti i 7.771 Comuni', t: 'Include anche i piccoli Comuni (< 15.000 ab.), dove oltre l’80% dei sindaci appartiene a Liste Civiche senza simbolo nazionale.' },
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
            ${cohorts.map(c => `<button type="button" class="preset-chip pol-coh-btn ${st.cohort === c.k ? 'active' : ''}" data-coh="${c.k}" ${tip(c.t, c.lbl)}>${esc(c.lbl)}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" id="pol-al-csv" ${tip('Esporta in CSV la tabella di confronto statistico per coalizione.')}>&#128229; CSV</button>
            <button type="button" class="btn btn-outline btn-sm" id="pol-al-rep" ${tip('Aggiungi i risultati DiD e i test di Welch a "I tuoi Report".')}>&#10133; Report</button>
          </div>
        </div>
        <div style="margin-top:8px; font-size:12px; color:var(--slate-600); line-height:1.45;">
          <strong>Disegno Difference-in-Differences (DiD) ${qDot('Il metodo Difference-in-Differences misura quanto è cambiata la spesa tra 2019–2021 e 2023–2025 nei Comuni di Centrodestra rispetto a quanto è cambiata negli stessi anni nei Comuni di Centrosinistra.', 'Cos’è il Difference-in-Differences (DiD)?')}:</strong> confronta la variazione media per abitante tra <strong>2019–2021</strong> (Governi Conte I/II) e <strong>2023–2025</strong> (Governo Meloni). <em>Clicca una coalizione nella tabella sotto per vedere tutti i Comuni di quell'area finanziati in Legge di Bilancio.</em>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Differenza tra la crescita media degli investimenti pubblici comunali (spesa in conto capitale SIOPE u4/ab) nei Comuni di Centrodestra e quella nei Comuni di Centrosinistra dal 2019–21 al 2023–25.', 'DiD Investimenti (Δ u4/ab)')}>
          <div class="kpi-lbl">DiD INVESTIMENTI (Δ u4/ab 23-25 vs 19-21) ${qDot('u4 = spese in conto capitale (opere pubbliche, scuole, strade, investimenti) divise per gli abitanti del Comune.')}</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.didU4?.diff, 2)} €/ab</div>
          <div class="kpi-sub">CDX (n=${t.didU4?.n1 || 0}) vs CSX (n=${t.didU4?.n2 || 0}) · ${pBadge(t.didU4?.p)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Differenza tra la variazione delle entrate totali comunali per abitante (SIOPE totE/ab, inclusi trasferimenti statali/UE) nei Comuni di Centrodestra vs Centrosinistra dal 2019–21 al 2023–25.', 'DiD Entrate Totali (Δ totE/ab)')}>
          <div class="kpi-lbl">DiD ENTRATE TOTALI (Δ totE/ab 23-25 vs 19-21) ${qDot('totE = entrate complessive incassate dal Comune divise per abitanti.')}</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.didTotE?.diff, 1)} €/ab</div>
          <div class="kpi-sub">t = ${fmtDec(t.didTotE?.t, 2)} · ${pBadge(t.didTotE?.p)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Confronto diretto sul solo 2025 tra la spesa media per investimenti (u4/ab) nei Comuni di Centrodestra meno quella nei Comuni di Centrosinistra.', 'Livello 2025 Investimenti')}>
          <div class="kpi-lbl">LIVELLO 2025 — INVESTIMENTI (u4/ab)</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.u4?.diff, 1)} €/ab</div>
          <div class="kpi-sub">CDX − CSX · ${pBadge(t.u4?.p)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Confronto tra il volume medio di appalti pubblici ANAC 2017–2026 per abitante banditi da Comuni di Centrodestra rispetto a quelli di Centrosinistra.', 'Appalti ANAC per abitante')}>
          <div class="kpi-lbl">APPALTI ANAC 2017–26 (€/ab)</div>
          <div class="kpi-val" style="font-size:19px;">${fmtSign(t.anac?.diff, 1)} €/ab</div>
          <div class="kpi-sub">CDX − CSX · ${pBadge(t.anac?.p)}</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:8px;">
            <span style="font-size:12px; font-weight:700; color:var(--navy-900);">Serie storica 2017–2025 (Parallel Trends · cambio governo ott. 2022) ${qDot('Mostra l’andamento anno per anno per verificare se le curve corrono parallele prima del cambio di governo (2017–2022) e se divergono o restano parallele dopo (2023–2025).', 'Cos’è Parallel Trends?')}</span>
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
                <th ${tip('Clicca una coalizione per vedere la scheda completa e i Comuni di quell’area finanziati nelle Leggi di Bilancio.')}>Coalizione / Area Sindaco</th>
                <th style="text-align:right;">Comuni</th>
                <th style="text-align:right;">Popolazione</th>
                <th style="text-align:right;" ${tip('Media annua 2019–2021 della spesa in conto capitale (u4) per abitante.')}>u4/ab 19–21</th>
                <th style="text-align:right;" ${tip('Media annua 2023–2025 della spesa in conto capitale (u4) per abitante.')}>u4/ab 23–25</th>
                <th style="text-align:right;" ${tip('Variazione media (2023–25 meno 2019–21) degli investimenti pro-capite.')}>Δ DiD u4/ab</th>
                <th style="text-align:right;">Entrate/ab 2025</th>
                <th style="text-align:right;">Δ DiD Entrate</th>
                <th style="text-align:right;">ANAC €/ab</th>
                <th style="text-align:right;">LdB 19–22</th>
                <th style="text-align:right;">LdB 23–26</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r, rIdx) => `
                <tr class="pol-row-click pol-area-row" data-ridx="${rIdx}">
                  <td><span style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:${AREA_COLORS[r.area] || '#64748b'};"></span><strong class="tip-dotted">${esc(r.area)}</strong></td>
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

    body.querySelectorAll('.pol-area-row').forEach(tr => {
      tr.onclick = () => openAreaDrawer(rows[Number(tr.dataset.ridx)], cohLbl, D, hooks);
    });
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
    const EUL = window.EU_LOBBY_DATA || null;
    const eulM = (EUL && EUL.meta) || {};
    const q = (st.lobbyQ || '').trim().toLowerCase();
    const isCross = st.lobbyMode === 'cross';
    const isEu = st.lobbyMode === 'eu';
    let list = isEu ? ((EUL && EUL.topItaly) || []).slice() : (isCross ? (D.lobbyCross || []).slice() : (D.lobbyAll || []).slice());

    if (isEu) {
      if (q) {
        list = list.filter(x => `${x.id} ${x.nome} ${x.acro} ${x.cat} ${x.city} ${x.topics}`.toLowerCase().includes(q));
      }
    } else if (isCross) {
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
        return String(a[c] || '').localeCompare(String(b[c]) || '', 'it') * mult;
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
            ${qDot('Clicca qualsiasi riga della tabella sotto per aprire la Scheda Completa con descrizione lobbying integrale, tutti i clienti PG, appalti ANAC, menzioni in Bilancio e ricerca CIG 1-clic.', 'Incrocio Lobby × ANAC')}
          </div>
          <div style="height:220px;"><canvas id="pol-ch-lobby"></canvas></div>
        </div>
      ` : ''}

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="preset-chip pol-lmode-btn ${isCross ? 'active' : ''}" data-lm="cross" ${tip('Mostra solo le Persone Giuridiche del Registro Lobbying Camera (iscritti diretti o aziende clienti) che compaiono negli appalti pubblici ANAC 2017–2026 o nelle Leggi di Bilancio.')}>Incrocio Verificato × 6M ANAC &amp; Bilancio (${(D.lobbyCross || []).length} PG)</button>
            <button type="button" class="preset-chip pol-lmode-btn ${!isCross && !isEu ? 'active' : ''}" data-lm="all" ${tip('Mostra tutte le 369 Persone Giuridiche attive nel Registro Ufficiale dei Rappresentanti di Interessi della Camera dei Deputati.')}>Registro Completo Camera (${(D.lobbyAll || []).length} PG)</button>
            ${EUL ? `<button type="button" class="preset-chip pol-lmode-btn ${isEu ? 'active' : ''}" data-lm="eu" ${tip('Registro Ufficiale Trasparenza Commissione & Parlamento Europeo (Bruxelles): tutte le organizzazioni italiane con spesa annua di lobbying UE dichiarata, pass Parlamento Europeo e incroci ANAC/FTS/Donazioni.')}>Lobbying UE Bruxelles (${fmtInt(eulM.italyCount || 0)} org. IT · ${fmtEur(eulM.italySpendMidEur || 0)}/anno)</button>` : ''}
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
              <label style="font-size:11px; font-weight:700; color:var(--slate-500); display:block; margin-bottom:3px;">RUOLO LOBBYING ${qDot('Iscritto Diretto = fa lobbying in proprio alla Camera. Cliente = paga una società di consulenza iscritta alla Camera.', 'Differenza tra Iscritto Diretto e Cliente')}</label>
              <select id="pol-lb-role" style="width:100%; padding:7px 8px; border:1px solid var(--slate-300); border-radius:7px; font-size:13px;">
                <option value="">Tutti i ruoli</option>
                <option value="direct" ${st.lobbyRole === 'direct' ? 'selected' : ''}>Iscritto Diretto Camera</option>
                <option value="client" ${st.lobbyRole === 'client' ? 'selected' : ''}>Cliente di società di lobbying</option>
              </select>
            </div>
            <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; padding-bottom:6px; cursor:pointer;">
              <input type="checkbox" id="pol-lb-ldb" ${st.lobbyOnlyLdb ? 'checked' : ''} /> Solo con menzioni in Legge di Bilancio
            </label>
          ` : `<div style="font-size:12px; color:var(--slate-500); padding-bottom:6px;"><strong>${fmtInt(list.length)}</strong> PG · <em>Clicca una riga per scheda completa</em></div>`}
        </div>
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          ${isCross ? `
            <table class="data-table" style="width:100%; font-size:12px;">
              <thead>
                <tr>
                  <th class="pol-lsort" data-col="nome" ${tip('Clicca qualsiasi riga per aprire la Scheda Completa con descrizione lobbying integrale, tutti i clienti PG, appalti ANAC e ricerca CIG.')} style="cursor:pointer;">Persona Giuridica / Azienda${sortIcon(st.lobbySortCol, st.lobbySortDir, 'nome')}</th>
                  <th ${tip('Passa il mouse sui badge "Iscritto Diretto" / "Cliente di..." e sulle categorie per la spiegazione esatta.')}>Ruolo &amp; Categoria ${qDot('Passa il mouse sui badge e sulle categorie per leggerne il significato, oppure clicca la riga per la scheda completa.')}</th>
                  <th class="pol-lsort" data-col="anacEur" style="cursor:pointer; text-align:right;">Appalti ANAC 17–26${sortIcon(st.lobbySortCol, st.lobbySortDir, 'anacEur')}</th>
                  <th class="pol-lsort" data-col="anacCnt" style="cursor:pointer; text-align:right;">N. CIG${sortIcon(st.lobbySortCol, st.lobbySortDir, 'anacCnt')}</th>
                  <th class="pol-lsort" data-col="anacEnts" style="cursor:pointer; text-align:right;">Enti PA${sortIcon(st.lobbySortCol, st.lobbySortDir, 'anacEnts')}</th>
                  <th class="pol-lsort" data-col="sbPct" style="cursor:pointer; text-align:right;">1 Offerente${sortIcon(st.lobbySortCol, st.lobbySortDir, 'sbPct')}</th>
                  <th class="pol-lsort" data-col="ldbEur" style="cursor:pointer; text-align:right;">Leggi Bilancio${sortIcon(st.lobbySortCol, st.lobbySortDir, 'ldbEur')}</th>
                  <th>Scheda Camera</th>
                </tr>
              </thead>
              <tbody>
                ${slice.length ? slice.map((r, idx) => `
                  <tr class="pol-row-click pol-lb-row" data-idx="${idx}">
                    <td style="max-width:240px;">
                      <strong style="color:var(--navy-900);">${esc(r.nome)}</strong>
                      ${r.anacCf ? `<br/><span style="font-size:10px; color:var(--slate-500);">CF/P.IVA: <code>${esc(r.anacCf)}</code></span>` : ''}
                    </td>
                    <td style="max-width:250px; font-size:11px;">
                      <span ${tip(roleTip(r.role), r.role === 'Iscritto Diretto' ? 'Ruolo: Iscritto Diretto' : 'Ruolo: Cliente di società di lobbying')} style="padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.role === 'Iscritto Diretto' ? '#e0f2fe' : '#fef3c7'};color:${r.role === 'Iscritto Diretto' ? '#0369a1' : '#92400e'};">${esc(r.role)}</span>
                      <div style="color:var(--slate-600); margin-top:3px;"><span class="tip-dotted" ${tip(catTip(r.cat), 'Categoria Registro Camera')}>${esc(r.cat || 'Altro')}</span>${r.prov ? ' · ' + esc(r.prov) : ''}</div>
                    </td>
                    <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.anacEur)}</td>
                    <td style="text-align:right;">${fmtInt(r.anacCnt)}</td>
                    <td style="text-align:right;">${fmtInt(r.anacEnts)}</td>
                    <td style="text-align:right;">${r.sbPct != null ? fmtDec(r.sbPct) + '%' : '—'}</td>
                    <td style="text-align:right; white-space:nowrap;">${r.ldbCnt > 0 ? `<strong>${fmtEur(r.ldbEur)}</strong><br/><span style="font-size:10px;color:var(--slate-500);">${r.ldbCnt}x (${(r.ldbYears || []).join(', ')})</span>` : '—'}</td>
                    <td style="white-space:nowrap;">
                      ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm pol-no-row" style="padding:2px 7px; font-size:11px;">Camera ↗</a>` : '—'}
                    </td>
                  </tr>
                `).join('') : `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--slate-500);">Nessuna corrispondenza trovata.</td></tr>`}
              </tbody>
            </table>
          ` : isEu ? `
            <div style="padding:10px 14px; background:#eff6ff; border-bottom:1px solid #bfdbfe; font-size:12px; color:#1e3a8a;">
              <strong>Registro Ufficiale Trasparenza UE (Bruxelles · agg. ${esc(eulM.exportDate || '2026-12-31')}):</strong>
              <strong>${fmtInt(eulM.italyCount || 0)} organizzazioni italiane PG</strong> (su ${fmtInt(eulM.totalEuRegistered || 18293)} UE) · spesa dichiarata <strong>${fmtEur(eulM.italySpendMidEur || 0)}/anno</strong> · <strong>${fmtInt(eulM.italyEpAccredited || 0)} pass Parlamento Europeo</strong> · Incroci: <strong>${fmtInt(eulM.crossAnacCnt || 0)} ANAC</strong>, <strong>${fmtInt(eulM.crossFtsCnt || 0)} UE FTS</strong>, <strong>${fmtInt(eulM.crossCameraLobbyCnt || 0)} Camera</strong>, <strong>${fmtInt(eulM.crossDonCnt || 0)} Donatori Partiti</strong>.
            </div>
            <table class="data-table" style="width:100%; font-size:12px;">
              <thead>
                <tr>
                  <th>Organizzazione Italiana (EU Transparency Register)</th>
                  <th>Categoria &amp; Sede</th>
                  <th style="text-align:right;">Spesa Lobby UE / anno</th>
                  <th style="text-align:right;">Pass PE / FTE</th>
                  <th>Incroci (ANAC / FTS / Camera / Partiti)</th>
                  <th>Scheda UE</th>
                </tr>
              </thead>
              <tbody>
                ${slice.length ? slice.map(r => `
                  <tr>
                    <td style="max-width:260px;"><strong style="color:var(--navy-900);">${esc(r.nome)}</strong>${r.acro ? ` <span style="font-size:10px;color:var(--slate-500);">(${esc(r.acro)})</span>` : ''}<div style="font-size:10px;color:var(--slate-500);">ID UE: <code>${esc(r.id)}</code> · ${esc(r.topics || '')}</div></td>
                    <td style="font-size:11px;max-width:210px;">${esc(r.cat)}<div style="color:var(--slate-500);">${esc(r.city || 'Italia')}</div></td>
                    <td style="text-align:right;font-weight:700;color:#b45309;white-space:nowrap;">${r.spendMax > 0 ? `${fmtEur(r.spendMin)} – ${fmtEur(r.spendMax)}` : '—'}</td>
                    <td style="text-align:right;white-space:nowrap;"><strong>${r.ep || 0}</strong> pass · ${r.fte || 0} FTE</td>
                    <td style="font-size:10.5px;">
                      ${r.anacEur > 0 ? `<span style="padding:1px 5px;border-radius:4px;background:#fee2e2;color:#991b1b;font-weight:700;margin-right:3px;">ANAC ${fmtEur(r.anacEur)}</span>` : ''}
                      ${r.ftsEur > 0 ? `<span style="padding:1px 5px;border-radius:4px;background:#e0f2fe;color:#0369a1;font-weight:700;margin-right:3px;">UE FTS ${fmtEur(r.ftsEur)}</span>` : ''}
                      ${r.inCam ? `<span style="padding:1px 5px;border-radius:4px;background:#dcfce7;color:#166534;font-weight:700;margin-right:3px;">LOBBY CAMERA</span>` : ''}
                      ${r.donEur > 0 ? `<span style="padding:1px 5px;border-radius:4px;background:#dbeafe;color:#1d4ed8;font-weight:700;">DON. ${fmtEur(r.donEur)}</span>` : ''}
                      ${(!r.anacEur && !r.ftsEur && !r.inCam && !r.donEur) ? '—' : ''}
                    </td>
                    <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">UE ↗</a></td>
                  </tr>
                `).join('') : `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--slate-500);">Nessuna organizzazione UE trovata.</td></tr>`}
              </tbody>
            </table>
          ` : `
            <table class="data-table" style="width:100%; font-size:12px;">
              <thead>
                <tr>
                  <th>Persona Giuridica Iscritta (clicca riga per scheda)</th>
                  <th>Categoria ${qDot('Passa il mouse su ogni categoria per leggerne il significato esatto.')}</th>
                  <th>Prov.</th>
                  <th>Principali Clienti / Titolari di Interessi (PG)</th>
                  <th>Ambito di Attività Dichiarato</th>
                  <th>Scheda</th>
                </tr>
              </thead>
              <tbody>
                ${slice.map((r, idx) => `
                  <tr class="pol-row-click pol-lb-row" data-idx="${idx}">
                    <td style="max-width:220px;"><strong style="color:var(--navy-900);">${esc(r.n)}</strong></td>
                    <td style="font-size:11px;"><span class="tip-dotted" ${tip(catTip(r.c), 'Categoria Registro Camera')}>${esc(r.c || 'Altro')}</span></td>
                    <td>${esc(r.p || '—')}</td>
                    <td style="max-width:220px; font-size:11px;">${r.cl && r.cl.length ? esc(r.cl.slice(0, 3).join(' · ')) + (r.cl.length > 3 ? ` (+${r.cl.length - 3})` : '') : `<span class="tip-dotted" ${tip('L’ente rappresenta direttamente i propri interessi in Parlamento.')} style="color:var(--slate-500);">Interessi propri</span>`}</td>
                    <td style="max-width:280px; font-size:11px; color:var(--slate-600);">${esc((r.d || '—').slice(0, 150))}${(r.d || '').length > 150 ? '…' : ''}</td>
                    <td>${r.u ? `<a href="${esc(r.u)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm pol-no-row" style="padding:2px 7px; font-size:11px;">Camera ↗</a>` : '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.lobbyPage - 1) * PAGE_SIZE + 1 : 0}–${Math.min(st.lobbyPage * PAGE_SIZE, list.length)} di ${fmtInt(list.length)}${isCross ? ` · Volume ANAC filtrato: <strong>${fmtEur(totAnac)}</strong>` : ''} · <em>Clicca una riga per tutti i dettagli</em></span>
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

    body.querySelectorAll('.pol-lb-row').forEach(tr => {
      tr.onclick = (e) => {
        if (e.target.closest('.pol-no-row')) return;
        const item = slice[Number(tr.dataset.idx)];
        if (item) openLobbyDrawer(item, isCross, D, hooks);
      };
    });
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
      if (isEu) {
        exportCsv(
          ['ID_UE', 'Organizzazione', 'Categoria', 'Citta', 'Spesa_Min_EUR', 'Spesa_Max_EUR', 'Pass_PE', 'FTE', 'ANAC_EUR', 'UE_FTS_EUR', 'Donazioni_EUR', 'Lobby_Camera', 'URL_UE'],
          list.map(r => [r.id, r.nome, r.cat, r.city, r.spendMin, r.spendMax, r.ep, r.fte, r.anacEur, r.ftsEur, r.donEur, r.inCam ? 'SI' : 'NO', r.url]),
          'Lobbying_UE_Bruxelles_Italia.csv'
        );
      } else if (isCross) {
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

  // ── TAB 4: REPORT INDAGINE — POLITICA & DESTINAZIONE FONDI PUBBLICI ────────
  function renderIndagineTab(body, D, hooks) {
    const I = window.INDAGINE_POLITICA_DATA;
    if (!I || !I.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati del Report Indagine Politica &amp; Fondi non disponibili.</div>`;
      return;
    }
    const m = I.meta;

    // Filter Section 1 (Amendment Proximity)
    const amFiltered = (I.amendProximity || []).filter(r => {
      if (st.indArea && r.mpArea !== st.indArea) return false;
      if (st.indProxMode === 'sameReg' && !r.sameReg) return false;
      if (st.indProxMode === 'sameArea' && !r.sameArea) return false;
      if (st.indProxMode === 'both' && !(r.sameReg && r.sameArea)) return false;
      return true;
    });

    // Filter Section 4 (Ad-hoc private/foundation grants)
    const aq = (st.indAdHocQ || '').trim().toLowerCase();
    const ahFiltered = (I.adHocGrants || []).filter(r => {
      if (st.indAdHocGov && r.gov !== st.indAdHocGov) return false;
      if (aq) {
        const hay = `${r.ben} ${r.cat} ${r.reg} ${r.note} ${r.txt} ${r.law} ${r.amFirmatario}`.toLowerCase();
        if (!hay.includes(aq)) return false;
      }
      return true;
    });

    // Filter Section 5 (Lobby x ANAC)
    const lbFiltered = (I.lobbyFocus || []).filter(r => {
      if (st.indLobbyOnlyHigh && !(r.sbPct != null && r.sbPct >= 50)) return false;
      return true;
    });

    const areasAvail = Array.from(new Set((I.amendProximity || []).map(r => r.mpArea))).filter(Boolean).sort();
    const govsAvail = ['Conte I', 'Conte II', 'Draghi', 'Meloni'];

    body.innerHTML = `
      <!-- EXECUTIVE REPORT BANNER -->
      <div class="card" style="padding:16px 18px; margin-bottom:14px; border-left:4px solid #b45309; background:linear-gradient(135deg,#fffbeb 0%,#ffffff 55%,#f8fafc 100%);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
          <div>
            <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.05em; color:#b45309; margin-bottom:3px;">
              Dossier Forense Open-Data · Analisi Documentale &amp; Bipartisan (${esc(m.generatedAt)}) · GDPR 0-CF16
            </div>
            <h3 style="margin:0; font-size:18px; color:var(--navy-900);">
              Indagine: Commistione tra Politica e Destinazione di Fondi Pubblici (2019–2026)
            </h3>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="ind-add-rep-cases" ${tip('Salva i 7 case study documentali con tutti i numeri verificati nella sezione I tuoi report (editabile e scaricabile in Word/PDF).')}>+ Aggiungi Dossier a I tuoi report</button>
            <button type="button" class="btn btn-outline btn-sm" id="ind-add-rep-am" ${tip('Invia a I tuoi report la tabella filtrata degli emendamenti nominali con gruppo parlamentare e collegio elettorale.')}>+ Tabella Emendamenti → Report</button>
          </div>
        </div>
        <p style="margin:0 0 10px 0; font-size:13px; color:var(--slate-700); line-height:1.55;">
          Questa indagine incrocia <strong>${fmtInt(m.totalCommasScanned)} commi</strong> delle 8 Leggi di Bilancio (<code>2019–2026</code>), gli <strong>emendamenti approvati alla Camera dei Deputati</strong> con <strong>Gruppo Parlamentare e Circoscrizione ufficiale</strong> da <code>camera.it</code>, i <strong>7.771 Sindaci Viminale DAIT</strong>, i bilanci comunali <strong>SIOPE</strong>, le <strong>Partecipate MEF</strong>, i profili pubblici di fondazioni/enti e gli <strong>${fmtInt(m.lobbyAnacCount)} incroci Registro Lobbying Camera × 6M CIG ANAC</strong>.
        </p>
        <div style="padding:10px 13px; background:#ffffff; border:1px solid #fde68a; border-radius:8px; font-size:12.5px; color:var(--slate-800); line-height:1.5;">
          <strong>Risultato principale — Il Paradosso Macro vs Micro:</strong> sui grandi trasferimenti e investimenti ordinari comunali (<em>Difference-in-Differences</em> su 7.771 Comuni <code>2023–25 vs 2019–21</code>), lo scarto tra Comuni di Centrodestra e Centrosinistra <strong>non è statisticamente significativo</strong> (<code>Δ u4/ab = ${fmtSign(m.didU4Diff, 2)} €/ab</code>, <code>p = ${m.didU4P != null ? m.didU4P.toFixed(3) : '—'}</code>). Al contrario, l'allocazione selettiva si concentra nei <strong>micro-canali discrezionali senza gara</strong>:
          <ul style="margin:6px 0 0 0; padding-left:18px;">
            <li><strong>Emendamenti "a casa propria":</strong> il <strong>${fmtDec(m.sameRegionPct)}%</strong> (<code>${m.sameRegionCount}/${m.depLocalizedCount}</code>) degli emendamenti nominali territorializzati a firma di singoli Deputati finisce nella <strong>stessa Regione di elezione del firmatario</strong> (5–10× il caso casuale ~5%), con comportamento bipartisan (<code>PD 66,7%</code>, <code>CDX 46,7%</code>, <code>M5S 50,0%</code>, <code>Autonomisti 100%</code>).</li>
            <li><strong>Contributi nominali senza gara ad entem:</strong> censiti <strong>${fmtInt(m.adHocPrivateCount)} commi diretti</strong> (<strong>${fmtEur(m.adHocPrivateEur)}</strong>) a singole fondazioni, associazioni, comitati, leghe e parrocchie — inclusi casi con sproporzione fino a <strong>13,3× il 5×1000</strong> (Fondazione Luigi Einaudi Roma), cumulo tra Commissione Bilancio e presidenza dell'ente beneficiario (Lega Ciclismo, € 7M) o persino l'indirizzo civico in Gazzetta Ufficiale (Jonadi, VV).</li>
            <li><strong>Lobbying &amp; gare mono-offerta:</strong> tra le <strong>${fmtInt(m.lobbyAnacCount)} società lobbiste alla Camera</strong> aggiudicatarie di <strong>${fmtEur(m.lobbyAnacEur)}</strong> su ANAC, ben <strong>${fmtInt(m.lobbyHighSingleBidCount)}</strong> registrano almeno il <strong>50%</strong> di gare vinte con <strong>una sola offerta</strong>.</li>
          </ul>
        </div>
      </div>

      <!-- KPI STRIP -->
      <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-bottom:14px;">
        <div class="kpi-card" style="padding:10px 12px;" ${tip('Percentuale di emendamenti approvati alla Camera localizzati su una Regione o un Comune in cui il Deputato firmatario risulta eletto esattamente nella stessa Regione (dati ufficiali camera.it). Atteso per puro caso: ~5–10%.', 'Emendamenti nel Proprio Collegio')}>
          <div class="kpi-lbl">PROSSIMITÀ COLLEGIO ${qDot('Atteso casuale tra 20 regioni: ~5%. Osservato: 50,0% (bipartisan).')}</div>
          <div class="kpi-val" style="font-size:21px; color:#b45309;">${fmtDec(m.sameRegionPct)}%</div>
          <div class="kpi-sub">${m.sameRegionCount} / ${m.depLocalizedCount} emend. localizzati</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;" ${tip('Percentuale di emendamenti localizzati in cui l’area politica del Deputato firmatario coincide con quella del Sindaco (Viminale) o del Presidente di Regione destinatario. Nota: nel 2026 il 65% delle Regioni è guidato dal CDX (baseline di riferimento).', 'Allineamento di Filiera Politica')}>
          <div class="kpi-lbl">FILIERA AREA POLITICA ${qDot('Coincidenza tra area del firmatario e Sindaco/Pres. Regione destinatario.')}</div>
          <div class="kpi-val" style="font-size:21px; color:#7c3aed;">${fmtDec(m.sameAreaPct)}%</div>
          <div class="kpi-sub">${m.sameAreaCount} / ${m.depLocalizedCount} (${m.bothMatchCount} entrambi)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;" ${tip('Commi diretti 2019–2026 che assegnano soldi per nome proprio a singole Fondazioni, Associazioni, Comitati, Leghe o Parrocchie senza procedura competitiva.', 'Contributi Ad Entem Senza Gara')}>
          <div class="kpi-lbl">CONTRIBUTI AD ENTEM ${qDot('Assegnazioni dirette per nome a fondazioni, associazioni, leghe, comitati.')}</div>
          <div class="kpi-val" style="font-size:21px; color:#dc2626;">${fmtInt(m.adHocPrivateCount)} commi</div>
          <div class="kpi-sub">Totale: <strong>${fmtEur(m.adHocPrivateEur)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;" ${tip('Comuni sotto i 65.000 abitanti destinatari di contributi diretti nominali in Manovra (esclusi fondi nazionali omnibus).', 'Piccoli Comuni in Manovra')}>
          <div class="kpi-lbl">PICCOLI COMUNI (&lt;65k)</div>
          <div class="kpi-val" style="font-size:21px; color:#0284c7;">${fmtInt(m.microComuniCount)} enti</div>
          <div class="kpi-sub">Fino a € 1.339/ab (escl. exclave)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;" ${tip('Società iscritte al Registro Lobbying Camera (o clienti) che vincono >= 50% delle proprie gare competitive ANAC con una sola offerta.', 'Lobbisti con Alta Mono-Offerta')}>
          <div class="kpi-lbl">LOBBY ≥50% 1 OFFERTA ${qDot('Società lobbiste alla Camera con almeno metà delle gare ANAC a offerta unica.')}</div>
          <div class="kpi-val" style="font-size:21px; color:#0f766e;">${fmtInt(m.lobbyHighSingleBidCount)} / ${fmtInt(m.lobbyAnacCount)}</div>
          <div class="kpi-sub">Su ${fmtEur(m.lobbyAnacEur)} ANAC</div>
        </div>
      </div>

      <!-- SEZIONE 2 FIRST OR SEZIONE 1 FIRST? LET'S PUT SEZIONE 1 (CASE STUDY) + SEZIONE 2 (EMENDAMENTI A CASA PROPRIA) -->
      <!-- SEZIONE 1: 7 CASE STUDY DOCUMENTALI -->
      <div class="card" style="padding:14px 16px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <h4 style="margin:0; font-size:15px; color:var(--navy-900);">1. I 7 Casi Documentali Emersi: Sproporzione, Cumulo di Ruoli, Porte Girevoli &amp; Effetto Specchio</h4>
            <div style="font-size:12px; color:var(--slate-500);">Fatti documentati esclusivamente da Gazzetta Ufficiale (Normattiva), Bollettini Camera, Trasparenza L. 124/2017 e ANAC — selezione bipartisan su governi Conte I, Conte II, Draghi e Meloni.</div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(420px,1fr)); gap:12px;">
          ${(I.spotlightCases || []).map(cs => `
            <div style="border:1px solid #e2e8f0; border-top:3px solid ${esc(cs.badgeColor)}; border-radius:8px; padding:13px 14px; background:#fff; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <span style="padding:2px 8px; border-radius:99px; font-size:10.5px; font-weight:700; color:#fff; background:${esc(cs.badgeColor)};">${esc(cs.tag)}</span>
                <span style="font-size:11px; color:var(--slate-500); font-weight:600;">${esc((cs.governments || []).join(' · '))}</span>
              </div>
              <div style="font-size:13.5px; font-weight:800; color:var(--navy-900); line-height:1.35;">${esc(cs.title)}</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; padding:7px 9px; background:#f8fafc; border-radius:6px; font-size:11.5px; color:var(--slate-700);">
                <span><strong>Scala / Anomalia:</strong> ${esc(cs.scaleRatio)}</span>
              </div>
              <div style="font-size:11.5px; color:#334155; background:#fffbeb; border:1px solid #fde68a; border-radius:6px; padding:6px 9px;">
                <strong>Vertici &amp; Prossimità Politica (fonti pubbliche):</strong> ${esc(cs.governance)}
              </div>
              <ul style="margin:0; padding-left:16px; font-size:12px; color:var(--slate-700); line-height:1.48; display:flex; flex-direction:column; gap:4px;">
                ${(cs.facts || []).map(f => `<li>${esc(f)}</li>`).join('')}
              </ul>
              <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:auto; padding-top:6px; border-top:1px dashed #e2e8f0;">
                ${(cs.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">${esc(s.lbl)} ↗</a>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- SEZIONE 2: EMENDAMENTI "A CASA PROPRIA" & FILIERA PARTITICA -->
      <div class="card" style="padding:14px 16px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <h4 style="margin:0; font-size:15px; color:var(--navy-900);">2. Emendamenti Approvati alla Camera: Prossimità Collegio Elettorale &amp; Filiera Partitica (${amFiltered.length} / ${m.depAmendCount})</h4>
            <div style="font-size:12px; color:var(--slate-500);">Incrocio automatico tra <strong>Bollettini Emendamenti Approvati Camera</strong> (2019, 2021, 2023, 2025), <strong>Gruppo &amp; Circoscrizione ufficiale</strong> da <code>camera.it</code> e <strong>Sindaco / Presidente di Regione</strong>. Clicca qualsiasi riga per aprire la Scheda Completa.</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="ind-am-csv">Esporta CSV</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:12px; margin-bottom:12px;">
          <div style="border:1px solid #e2e8f0; border-radius:8px; padding:10px 12px;">
            <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">
              % Emendamenti localizzati nella stessa Regione di elezione del Deputato (Bipartisan vs caso ~5%)
            </div>
            <div style="height:190px;"><canvas id="ind-ch-prox"></canvas></div>
          </div>
          <div style="border:1px solid #e2e8f0; border-radius:8px; padding:10px 12px; overflow-x:auto;">
            <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Riepilogo per Area Politica del Firmatario (fonti camera.it)</div>
            <table class="data-table" style="width:100%; font-size:11.5px;">
              <thead>
                <tr>
                  <th>Area Deputato</th>
                  <th style="text-align:right;">Emend.</th>
                  <th style="text-align:right;">Localizz.</th>
                  <th style="text-align:right;">Stessa Reg.</th>
                  <th style="text-align:right;">Stessa Area</th>
                </tr>
              </thead>
              <tbody>
                ${(I.areaBreakdown || []).map(b => `
                  <tr>
                    <td><strong>${esc(b.area)}</strong></td>
                    <td style="text-align:right;">${b.n}</td>
                    <td style="text-align:right;">${b.loc}</td>
                    <td style="text-align:right;"><strong>${b.sameReg}</strong> (${fmtDec(b.sameRegPct)}%)</td>
                    <td style="text-align:right;">${b.sameArea} (${fmtDec(b.sameAreaPct)}%)</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:10px;">
          <div class="seg-control">
            <button type="button" class="seg-btn ind-pm-btn ${st.indProxMode === 'all' ? 'active' : ''}" data-pm="all">Tutti (${m.depAmendCount})</button>
            <button type="button" class="seg-btn ind-pm-btn ${st.indProxMode === 'sameReg' ? 'active' : ''}" data-pm="sameReg">Stesso Collegio / Regione (${m.sameRegionCount})</button>
            <button type="button" class="seg-btn ind-pm-btn ${st.indProxMode === 'sameArea' ? 'active' : ''}" data-pm="sameArea">Stessa Area Politica (${m.sameAreaCount})</button>
            <button type="button" class="seg-btn ind-pm-btn ${st.indProxMode === 'both' ? 'active' : ''}" data-pm="both">Entrambi (${m.bothMatchCount})</button>
          </div>
          <select id="ind-f-area" class="filter-select" style="width:auto; min-width:170px;">
            <option value="">Tutte le aree politiche</option>
            ${areasAvail.map(a => `<option value="${esc(a)}" ${st.indArea === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}
          </select>
        </div>

        <div style="overflow-x:auto; max-height:460px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px;">
          <table class="data-table" style="width:100%; font-size:11.5px;">
            <thead>
              <tr>
                <th>Anno / Comma</th>
                <th>Deputato Firmatario &amp; Emend.</th>
                <th>Gruppo &amp; Circoscrizione (Camera)</th>
                <th>Beneficiario &amp; Territorio</th>
                <th>Governance Ente Destinatario</th>
                <th style="text-align:right;">Importo</th>
                <th>Indicatori Prossimità</th>
              </tr>
            </thead>
            <tbody>
              ${amFiltered.length ? amFiltered.map(r => `
                <tr class="pol-row-click ind-am-row" data-aidx="${r.allocIdx}">
                  <td style="white-space:nowrap;"><strong>${r.yr}</strong> · c.${esc(r.comma)}<br/><span style="font-size:10px; color:${GOV_COLORS[r.gov] || '#475569'}; font-weight:700;">${esc(r.gov)}</span></td>
                  <td>
                    <strong>${esc(r.mp)}</strong>
                    <div style="font-size:10px; color:var(--slate-500);">Emend. ${esc(r.amNum)} ${r.mpUrl ? `· <a href="${esc(r.mpUrl)}" target="_blank" rel="noopener" class="pol-no-row" style="color:#0284c7;">Scheda Camera ↗</a>` : ''}</div>
                  </td>
                  <td>
                    <span style="font-weight:700; color:var(--navy-900);">${esc(r.mpArea)}</span>
                    <div style="font-size:10px; color:var(--slate-600);">${esc(r.mpGruppo || '—')}</div>
                    <div style="font-size:10px; color:#0369a1;">Eletto in: <strong>${esc(r.mpCirc || r.mpReg || '—')}</strong></div>
                  </td>
                  <td>
                    <strong>${esc(r.ben)}</strong>
                    <div style="font-size:10px; color:var(--slate-500);">${esc(r.tipo)} · <strong>${esc(r.benReg)}</strong></div>
                  </td>
                  <td style="font-size:11px; color:var(--slate-700); max-width:210px;">${esc(r.targetOffice || 'Ente nazionale / multi-territorio')}</td>
                  <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.eur)}</td>
                  <td style="white-space:nowrap;">
                    ${r.sameReg ? `<span style="display:inline-block;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:#fef3c7;color:#92400e;margin-bottom:2px;">STESSO COLLEGIO</span><br/>` : ''}
                    ${r.sameArea ? `<span style="display:inline-block;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:#ede9fe;color:#5b21b6;">STESSA AREA</span>` : ''}
                    ${(!r.sameReg && !r.sameArea) ? `<span style="font-size:10.5px; color:var(--slate-400);">${r.localized ? 'Altro territorio / area' : 'Nazionale'}</span>` : ''}
                  </td>
                </tr>
              `).join('') : `<tr><td colspan="7" style="text-align:center; padding:20px; color:var(--slate-500);">Nessun emendamento con i filtri selezionati.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <!-- SEZIONE 3: PICCOLI COMUNI AD ALTA INTENSITÀ PRO-CAPITE -->
      <div class="card" style="padding:14px 16px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <h4 style="margin:0; font-size:15px; color:var(--navy-900);">3. Piccoli Comuni (&lt; 65.000 ab.) con Stanziamenti Diretti ad Alta Densità Pro-Capite (${(I.microComuni || []).length} enti)</h4>
            <div style="font-size:12px; color:var(--slate-500);">Ordinati per <strong>€/abitante</strong> e rapportati alle entrate annue complessive SIOPE del Comune. Nota: <em>Campione d'Italia</em> è un caso speciale noto (risanamento exclave/casinò). Clicca una riga per aprire la Scheda Comma.</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="ind-add-rep-com">+ Aggiungi a I tuoi report</button>
        </div>
        <div style="overflow-x:auto; border:1px solid #e2e8f0; border-radius:8px;">
          <table class="data-table" style="width:100%; font-size:11.5px;">
            <thead>
              <tr>
                <th>Comune &amp; Regione</th>
                <th style="text-align:right;">Abitanti</th>
                <th>Manovra / Governo</th>
                <th style="text-align:right;">Importo Manovra</th>
                <th style="text-align:right;" ${tip('Rapporto tra stanziamento diretto in Legge di Bilancio e popolazione residente del Comune.')}>€/Abitante</th>
                <th style="text-align:right;" ${tip('Peso percentuale dello stanziamento rispetto alle entrate annue complessive SIOPE del Comune.')}>% Bilancio SIOPE</th>
                <th>Sindaco &amp; Area (Viminale)</th>
                <th>Emendamento / Azione</th>
              </tr>
            </thead>
            <tbody>
              ${(I.microComuni || []).map(c => `
                <tr class="pol-row-click ind-com-row" data-aidx="${c.allocIdx}">
                  <td><strong>${esc(c.comune)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(c.reg)}</span></td>
                  <td style="text-align:right;">${fmtInt(c.pop)}</td>
                  <td style="white-space:nowrap;"><strong>${c.yr}</strong> · c.${esc(c.comma)}<br/><span style="font-size:10px; color:${GOV_COLORS[c.gov] || '#475569'}; font-weight:700;">${esc(c.gov)}</span></td>
                  <td style="text-align:right; font-weight:700;">${fmtEur(c.eur)}</td>
                  <td style="text-align:right; font-weight:800; color:${c.eurPerCapita >= 500 ? '#dc2626' : c.eurPerCapita >= 150 ? '#b45309' : '#0f766e'};">€ ${fmtDec(c.eurPerCapita, 1)}/ab</td>
                  <td style="text-align:right;">${c.pctAnnualBudget != null ? fmtDec(c.pctAnnualBudget, 1) + '%' : '—'}</td>
                  <td style="font-size:11px;">${esc(c.sindaco || '—')}<br/><span style="font-size:10px; color:var(--slate-500);">${esc(c.area || '')}</span></td>
                  <td style="white-space:nowrap;">
                    ${c.amFirmatario ? `<div style="font-size:10px; color:#b45309; font-weight:700;">${esc(c.amFirmatario.slice(0, 26))}</div>` : ''}
                    ${c.comuneId && hooks && hooks.openDrawerById ? `<button type="button" class="btn btn-outline btn-sm pol-no-row ind-open-com" data-cid="${esc(c.comuneId)}" style="font-size:10px; padding:1px 6px; margin-top:2px;">Bilancio SIOPE →</button>` : `<a href="${esc(c.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm pol-no-row" style="font-size:10px; padding:1px 6px;">Normattiva ↗</a>`}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- SEZIONE 4: CATALOGO INTEGRALE CONTRIBUTI AD ENTEM (48 COMMI) -->
      <div class="card" style="padding:14px 16px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <h4 style="margin:0; font-size:15px; color:var(--navy-900);">4. Catalogo Contributi Diretti Senza Gara a Fondazioni, Associazioni, Comitati &amp; Leghe (${ahFiltered.length} / ${m.adHocPrivateCount} commi · ${fmtEur(ahFiltered.reduce((s, r) => s + r.eur, 0))})</h4>
            <div style="font-size:12px; color:var(--slate-500);">Estratti integralmente dai 7.261 commi delle 8 Leggi di Bilancio (2019–2026), inclusi micro-stanziamenti nominali come <em>Fondazione Luigi Einaudi</em>, <em>Lega Ciclismo</em>, <em>Fondazione Sussidiarietà</em>, <em>G.A.R.I.</em>, <em>Associazione Il Dono (Jonadi)</em>, <em>Fondazione Napolitano</em>, <em>CENSIS</em>, <em>Med-Or</em>, <em>ASviS</em>.</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="ind-add-rep-ah">+ Aggiungi a I tuoi report</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <input type="text" id="ind-ah-q" class="search-input" value="${esc(st.indAdHocQ)}" placeholder="Cerca fondazione, associazione, politico, città (es. Einaudi, Jonadi, Pella, CENSIS, Med-Or)..." style="flex:1; min-width:260px;" />
          <select id="ind-ah-gov" class="filter-select" style="width:auto;">
            <option value="">Tutti i governi</option>
            ${govsAvail.map(g => `<option value="${esc(g)}" ${st.indAdHocGov === g ? 'selected' : ''}>Governo ${esc(g)}</option>`).join('')}
          </select>
        </div>
        <div style="overflow-x:auto; max-height:460px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px;">
          <table class="data-table" style="width:100%; font-size:11.5px;">
            <thead>
              <tr>
                <th>Anno / Comma</th>
                <th>Governo</th>
                <th>Ente Beneficiario Nominato</th>
                <th>Categoria</th>
                <th style="text-align:right;">Importo</th>
                <th>Governance / Nota Documentale</th>
                <th>Fonte</th>
              </tr>
            </thead>
            <tbody>
              ${ahFiltered.length ? ahFiltered.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${r.yr}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.law)} · c.${esc(r.comma)}</span></td>
                  <td style="white-space:nowrap;"><span style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:10.5px;font-weight:700;color:#fff;background:${GOV_COLORS[r.gov] || '#475569'};">${esc(r.gov)}</span></td>
                  <td style="max-width:240px;">
                    <strong>${esc(r.ben)}</strong>
                    ${r.amFirmatario ? `<div style="font-size:10px; color:#b45309;">Emend.: ${esc(r.amFirmatario)}</div>` : ''}
                  </td>
                  <td style="font-size:11px;">${esc(r.cat)}</td>
                  <td style="text-align:right; font-weight:700; white-space:nowrap;">${fmtEur(r.eur)}</td>
                  <td style="font-size:11px; color:var(--slate-600); max-width:340px; line-height:1.4;">${esc(r.note)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">Comma ↗</a></td>
                </tr>
              `).join('') : `<tr><td colspan="7" style="text-align:center; padding:20px; color:var(--slate-500);">Nessun contributo trovato.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <!-- SEZIONE 5: LOBBYING CAMERA x ANAC AD ALTA MONO-OFFERTA -->
      <div class="card" style="padding:14px 16px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <h4 style="margin:0; font-size:15px; color:var(--navy-900);">5. Pressione Lobbistica alla Camera × Gare ANAC ad Alta Concentrazione (Top ${lbFiltered.length} su ${m.lobbyAnacCount} PG)</h4>
            <div style="font-size:12px; color:var(--slate-500);">Società iscritte al <strong>Registro Rappresentanti di Interessi della Camera</strong> incrociate con <strong>~6M CIG ANAC (2017–2026)</strong>. Nota: nei settori farmaceutico, energetico o infrastrutturale l'alta quota di offerte uniche riflette spesso brevetti, esclusività tecnica o reti in concessione — è un <em>indicatore di concentrazione di mercato</em>, non di illecito.</div>
          </div>
          <label style="font-size:12px; display:flex; align-items:center; gap:6px; cursor:pointer; font-weight:600;">
            <input type="checkbox" id="ind-lb-high" ${st.indLobbyOnlyHigh ? 'checked' : ''} /> Solo ≥ 50% gare a 1 offerta (${m.lobbyHighSingleBidCount})
          </label>
        </div>
        <div style="overflow-x:auto; max-height:380px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px;">
          <table class="data-table" style="width:100%; font-size:11.5px;">
            <thead>
              <tr>
                <th>Società (PG Registro Camera)</th>
                <th>Ruolo</th>
                <th style="text-align:right;">Volume ANAC 17–26</th>
                <th style="text-align:right;">N. CIG</th>
                <th style="text-align:right;">Enti PA</th>
                <th style="text-align:right;">% Gare 1 Offerta</th>
                <th>Verifica</th>
              </tr>
            </thead>
            <tbody>
              ${lbFiltered.map(r => `
                <tr>
                  <td><strong>${esc(r.nome)}</strong><div style="font-size:10px; color:var(--slate-500);">P.IVA/CF: ${esc(r.cf || '—')}</div></td>
                  <td style="font-size:11px;">${esc(r.role)}</td>
                  <td style="text-align:right; font-weight:700;">${fmtEur(r.anacEur)}</td>
                  <td style="text-align:right;">${fmtInt(r.anacCnt)}</td>
                  <td style="text-align:right;">${fmtInt(r.anacEnts)}</td>
                  <td style="text-align:right; font-weight:700; color:${r.sbPct >= 75 ? '#dc2626' : r.sbPct >= 50 ? '#b45309' : '#0f766e'};">${r.sbPct != null ? fmtDec(r.sbPct, 1) + '%' : '—'}</td>
                  <td style="white-space:nowrap;">
                    ${hooks && hooks.jumpToCigSearch ? `<button type="button" class="btn btn-outline btn-sm ind-cig-btn" data-q="${esc(r.cf || r.nome)}" style="font-size:10px; padding:2px 6px;">Cerca CIG →</button>` : ''}
                    ${r.url ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10px; padding:2px 6px;">Camera ↗</a>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- AVVERTENZA METODOLOGICA & LEGALE -->
      <div class="card" style="padding:12px 15px; background:#f8fafc; font-size:12px; color:var(--slate-600); line-height:1.55;">
        <strong>Nota Metodologica, Limiti &amp; Avvertenza Legale (Bipartisan):</strong>
        Questo dossier presenta <strong>esclusivamente indicatori oggettivi di prossimità politico-territoriale, selettività nominalistica e intensità finanziaria</strong> estratti da atti pubblici ufficiali (Gazzetta Ufficiale / Normattiva, Bollettini Emendamenti e schede deputati di <code>camera.it</code>, Open Data Senato, Viminale DAIT, MEF SIOPE/Partecipate, ANAC BDNCP e rendicontazioni L. 124/2017). La presenza di un ente, di un parlamentare o di un'impresa in queste tabelle <strong>non costituisce alcuna accusa di illecito, abuso o corruzione</strong>: presentare emendamenti per il proprio collegio o finanziare enti culturali/sportivi è una prerogativa costituzionale del Parlamento. L'obiettivo è rendere verificabili dai cittadini, con identico rigore su tutti gli schieramenti, i flussi discrezionali senza gara. <em>Nota statistica:</em> per l'indicatore "Stessa Area Politica" si segnala che nel 2026 il 65% delle Regioni italiane (13/20) è governato dal Centrodestra; l'indicatore più puro e indipendente dal ciclo elettorale regionale è quindi la <strong>Prossimità sul Collegio/Regione di elezione del Deputato (50,0% vs ~5% atteso)</strong>. GDPR: <strong>0 codici fiscali di persone fisiche</strong>.
      </div>
    `;

    // Render Bipartisan Proximity Bar Chart
    const chEl = body.querySelector('#ind-ch-prox');
    if (chEl && window.Chart) {
      const brk = (I.areaBreakdown || []).filter(b => b.loc >= 1);
      st.charts.indProx = new window.Chart(chEl, {
        type: 'bar',
        data: {
          labels: brk.map(b => `${b.area} (n=${b.loc})`),
          datasets: [
            { label: '% Stessa Regione di Elezione', data: brk.map(b => b.sameRegPct), backgroundColor: '#d97706', borderRadius: 4 },
            { label: '% Stessa Area Politica Ente', data: brk.map(b => b.sameAreaPct), backgroundColor: '#7c3aed', borderRadius: 4 },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } },
          scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%', font: { size: 10 } } }, x: { ticks: { font: { size: 10 } } } },
        },
      });
    }

    // Bind filters & clicks
    body.querySelectorAll('.ind-pm-btn').forEach(b => {
      b.onclick = () => { st.indProxMode = b.dataset.pm; renderIndagineTab(body, D, hooks); };
    });
    const fArea = body.querySelector('#ind-f-area');
    if (fArea) fArea.onchange = () => { st.indArea = fArea.value; renderIndagineTab(body, D, hooks); };

    const ahQ = body.querySelector('#ind-ah-q');
    if (ahQ) {
      let tm = null;
      ahQ.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.indAdHocQ = ahQ.value; renderIndagineTab(body, D, hooks); }, 200); };
    }
    const ahG = body.querySelector('#ind-ah-gov');
    if (ahG) ahG.onchange = () => { st.indAdHocGov = ahG.value; renderIndagineTab(body, D, hooks); };

    const lbH = body.querySelector('#ind-lb-high');
    if (lbH) lbH.onchange = () => { st.indLobbyOnlyHigh = lbH.checked; renderIndagineTab(body, D, hooks); };

    // Row clicks -> open full allocation drawer
    body.querySelectorAll('.ind-am-row, .ind-com-row').forEach(tr => {
      tr.onclick = (ev) => {
        if (ev.target.closest('.pol-no-row')) return;
        const a = (D.allocs || [])[Number(tr.dataset.aidx)];
        if (a) openAllocDrawer(a, D, hooks);
      };
    });
    body.querySelectorAll('.ind-open-com').forEach(btn => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        if (hooks && hooks.openDrawerById) hooks.openDrawerById(btn.dataset.cid);
      };
    });
    body.querySelectorAll('.ind-cig-btn').forEach(btn => {
      btn.onclick = () => hooks && hooks.jumpToCigSearch && hooks.jumpToCigSearch(btn.dataset.q, true);
    });

    // CSV export
    const csvBtn = body.querySelector('#ind-am-csv');
    if (csvBtn) {
      csvBtn.onclick = () => exportCsv(
        ['Anno', 'Legge', 'Comma', 'Governo', 'Deputato', 'Gruppo Camera', 'Area', 'Circoscrizione', 'Beneficiario', 'Regione Beneficiario', 'Governance Destinatario', 'Importo EUR', 'Stesso Collegio', 'Stessa Area'],
        amFiltered.map(r => [r.yr, r.law, r.comma, r.gov, r.mp, r.mpGruppo, r.mpArea, r.mpCirc, r.ben, r.benReg, r.targetOffice, Math.round(r.eur), r.sameReg ? 'SI' : 'NO', r.sameArea ? 'SI' : 'NO']),
        'indagine_emendamenti_prossimita_politica.csv'
      );
    }

    // Add to Report Studio buttons ("I tuoi report")
    const addCases = body.querySelector('#ind-add-rep-cases');
    if (addCases && hooks && hooks.addToReport) {
      addCases.onclick = () => hooks.addToReport({
        title: 'Dossier Indagine: Commistione Politica & Destinazione Fondi Pubblici (2019–2026)',
        subtitle: `7 Case Study verificati · Prossimità Collegio Emendamenti ${fmtDec(m.sameRegionPct)}% (${m.sameRegionCount}/${m.depLocalizedCount}) · ${m.adHocPrivateCount} contributi diretti senza gara (${fmtEur(m.adHocPrivateEur)})`,
        headers: ['Ambito / Tipologia', 'Caso Documentato', 'Governi', 'Importo Totale', 'Scala / Anomalia & Vertici Pubblici'],
        rows: (I.spotlightCases || []).map(cs => [cs.tag, cs.title, (cs.governments || []).join(', '), fmtEur(cs.totalEur), `${cs.scaleRatio} | ${cs.governance}`]),
      });
    }
    const addAm = body.querySelector('#ind-add-rep-am');
    if (addAm && hooks && hooks.addToReport) {
      addAm.onclick = () => hooks.addToReport({
        title: `Emendamenti Approvati Camera × Collegio & Filiera Politica (${amFiltered.length} commi)`,
        subtitle: `Stesso Collegio/Regione: ${fmtDec(m.sameRegionPct)}% (${m.sameRegionCount}/${m.depLocalizedCount}) · Stessa Area Politica: ${fmtDec(m.sameAreaPct)}%`,
        headers: ['Anno/Comma', 'Deputato (Gruppo)', 'Eletto in', 'Beneficiario (Regione)', 'Importo', 'Prossimità'],
        rows: amFiltered.slice(0, 50).map(r => [`${r.yr} c.${r.comma}`, `${r.mp} (${r.mpArea})`, r.mpCirc || r.mpReg, `${r.ben} (${r.benReg})`, fmtEur(r.eur), [r.sameReg ? 'STESSO COLLEGIO' : '', r.sameArea ? 'STESSA AREA' : ''].filter(Boolean).join(' + ') || '—']),
      });
    }
    const addCom = body.querySelector('#ind-add-rep-com');
    if (addCom && hooks && hooks.addToReport) {
      addCom.onclick = () => hooks.addToReport({
        title: `Piccoli Comuni (< 65k ab.) con Stanziamenti Diretti ad Alta Densità Pro-Capite`,
        subtitle: `${(I.microComuni || []).length} Comuni (2019–2026) · Ordinati per €/abitante e % sul bilancio annuo SIOPE`,
        headers: ['Comune (Reg.)', 'Abitanti', 'Manovra', 'Importo', '€/Abitante', '% Bilancio SIOPE', 'Sindaco & Area'],
        rows: (I.microComuni || []).map(c => [`${c.comune} (${c.reg})`, fmtInt(c.pop), `${c.yr} c.${c.comma} (${c.gov})`, fmtEur(c.eur), `€ ${fmtDec(c.eurPerCapita, 1)}/ab`, c.pctAnnualBudget != null ? fmtDec(c.pctAnnualBudget, 1) + '%' : '—', `${c.sindaco} (${c.area})`]),
      });
    }
    const addAh = body.querySelector('#ind-add-rep-ah');
    if (addAh && hooks && hooks.addToReport) {
      addAh.onclick = () => hooks.addToReport({
        title: `Catalogo Contributi Diretti Senza Gara a Fondazioni, Associazioni & Leghe (${ahFiltered.length} commi)`,
        subtitle: `Totale: ${fmtEur(ahFiltered.reduce((s, r) => s + r.eur, 0))} · 8 Leggi di Bilancio 2019–2026 (Normattiva)`,
        headers: ['Anno/Comma', 'Governo', 'Beneficiario Nominato', 'Categoria', 'Importo', 'Nota / Governance'],
        rows: ahFiltered.slice(0, 60).map(r => [`${r.yr} c.${r.comma}`, r.gov, r.ben, r.cat, fmtEur(r.eur), r.note]),
      });
    }
  }

  // ── TAB 5: METODOLOGIA, FONTI PRIMARIE & TRASPARENZA PARTITI ───────────────
  function renderMethodTab(body, D) {
    const m = D.meta || {};
    body.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div class="card" style="padding:14px 16px; line-height:1.55; font-size:13px;">
          <h4 style="margin:0 0 8px 0; color:var(--navy-900);">Fonti Ufficiali &amp; Metodologia Documentale</h4>
          <ul style="margin:0; padding-left:18px; color:var(--slate-700);">
            <li><strong>8 Leggi di Bilancio (2019–2026):</strong> testo integrale ufficiale da <a href="https://www.normattiva.it" target="_blank" rel="noopener">Normattiva</a> (<code>L. 145/2018</code>, <code>L. 160/2019</code>, <code>L. 178/2020</code>, <code>L. 234/2021</code>, <code>L. 197/2022</code>, <code>L. 213/2023</code>, <code>L. 207/2024</code>, <code>L. 199/2025</code>), analizzati <strong>${fmtInt(m.commasScanned)} commi</strong> di Articolo 1 + metadati ufficiali di iter parlamentare e Relatori estratti via <code>dati.senato.it/sparql</code>.</li>
            <li><strong>Anagrafe Amministratori Locali (Viminale DAIT):</strong> <strong>${fmtInt(m.mayorsMatched)} sindaci</strong> agganciati ai 7.896 Comuni SIOPE/ANAC, classificati per coalizione/area politica senza conservare nomi privati.</li>
            <li><strong>Test Econometrici Bipartisan:</strong> test <em>t</em> di Welch a due code e modello <em>Difference-in-Differences</em> (<code>2023–2025</code> vs <code>2019–2021</code>) stratificato per Nord, Centro, Sud e fascia demografica (&ge; 15.000 ab.).</li>
            <li><strong>Registro Rappresentanti di Interessi Camera:</strong> tutte le <strong>${fmtInt(m.lobbyEntities)} Persone Giuridiche</strong> attive (escluse le persone fisiche per GDPR), incrociate contro l'intero archivio nazionale ANAC BDNCP (~6 milioni di CIG, 2017–2026).</li>
          </ul>
        </div>
        <div class="card" style="padding:14px 16px; line-height:1.55; font-size:13px;">
          <h4 style="margin:0 0 8px 0; color:var(--navy-900);">Portali Ufficiali di Trasparenza Politica (Verifica Diretta)</h4>
          <p style="margin:0 0 10px 0; color:var(--slate-600);">
            Clicca qualsiasi riga delle tabelle per aprire la scheda integrale con link diretti a Normattiva, Senato, Camera e ricerca mirata degli emendamenti. Qui trovi anche i portali generali di trasparenza:
          </p>
          <div style="display:flex; flex-direction:column; gap:7px;">
            <a href="https://rappresentantidiinteressi.camera.it/sito/" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Registro Rappresentanti di Interessi — Camera dei Deputati</span><span>↗</span></a>
            <a href="https://www.parlamento.it/1073" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Parlamento Italiano — Contributi &amp; Finanziamenti ai Partiti (L. 3/2019 &gt; € 500)</span><span>↗</span></a>
            <a href="https://www.camera.it/leg19/28" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Camera dei Deputati — Dichiarazioni Patrimoniali &amp; Interessi Deputati</span><span>↗</span></a>
            <a href="https://www.senato.it/leg/19/BGT/Schede/Attsen/Sena.html" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Senato della Repubblica — Elenco Senatori &amp; Trasparenza</span><span>↗</span></a>
            <a href="https://dait.interno.gov.it/elezioni/open-data/amministratori-locali-e-regionali-in-carica" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:space-between; display:flex;"><span>Ministero dell'Interno DAIT — Open Data Amministratori Locali</span><span>↗</span></a>
          </div>
          <div style="margin-top:10px; padding:9px 11px; background:#f8fafc; border-radius:7px; font-size:11.5px; color:var(--slate-600);">
            <strong>Nota di rigorosità &amp; GDPR:</strong> questo modulo contiene <strong>0 codici fiscali di persone fisiche</strong> e <strong>0 nomi di privati cittadini</strong>. I nomi dei Relatori di Commissione Bilancio sono cariche pubbliche elettive tratti dagli Open Data ufficiali del Senato.
          </div>
        </div>
      </div>
    `;
  }

  function renderTesorettoTab(body, D, hooks) {
    const T = window.TESORETTO_ODG_DATA;
    if (!T || !T.rows) {
      body.innerHTML = `<div class="card" style="padding:18px;">Dataset Tesoretto &amp; OdG non disponibile.</div>`;
      return;
    }
    const sm = T.summary || {};
    const tView = st.tesView || 'rows';
    const qLow = (st.tesQ || '').trim().toLowerCase();

    // Customizable view switch: 1) Beneficiari Tesoretto (2025-27), 2) Abbonati Multi-Anno, 3) Tutti gli OdG Camera (2016-2025)
    if (tView === 'recurring' || tView === 'hist_odg') {
      const recList = (T.recurring || []).filter(r => !qLow || `${r.ben} ${(r.cfs || []).join(' ')} ${r.cat} ${r.pr}`.toLowerCase().includes(qLow));
      const ho = T.historicalOdgs || {};
      const hoGroups = (ho.byGruppo || []).map(g => g.grp);
      const hoRows = (ho.topRecent || []).filter(r => {
        if (r.yr < st.tesHistFrom || r.yr > st.tesHistTo) return false;
        if (st.tesHistGrp && r.grp !== st.tesHistGrp) return false;
        if (st.tesHistOnlyEur && !(r.nAmts > 0)) return false;
        if (qLow && !`${r.doc} ${r.firm} ${r.grp} ${r.gov} ${r.obj} ${r.yr}`.toLowerCase().includes(qLow)) return false;
        return true;
      });
      body.innerHTML = `
        <div class="card" style="padding:10px 12px; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
          <div class="seg-control" style="flex-wrap:wrap;">
            <button type="button" class="seg-btn tes-view-btn" data-tv="rows">Beneficiari Tesoretto (${fmtInt(sm.total_rows)} · 2025–27)</button>
            <button type="button" class="seg-btn tes-view-btn ${tView === 'recurring' ? 'active' : ''}" data-tv="recurring">Abbonati Multi-Anno (${fmtInt(sm.recurring_multi_year || (T.recurring || []).length)})</button>
            <button type="button" class="seg-btn tes-view-btn ${tView === 'hist_odg' ? 'active' : ''}" data-tv="hist_odg">Tutti gli OdG Camera 2016–2025 (${fmtInt(sm.historical_odg_accolti_2016_2025 || 1450)})</button>
          </div>
          <span style="font-size:11.5px;color:var(--slate-500);">Vista personalizzabile · Range 2016–2027</span>
        </div>

        <div class="card" style="padding:12px 14px; margin-bottom:12px;">
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <input type="text" id="tes-q" value="${esc(st.tesQ)}" placeholder="${tView === 'recurring' ? 'Filtra beneficiario ricorrente, CF/P.IVA, categoria...' : 'Cerca OdG, firmatario, gruppo, testo impegno (interroga tutti i 1.450 atti 2016–2025)...'}" style="flex:1; min-width:240px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;">
            ${tView === 'hist_odg' ? `
              <label style="font-size:11.5px;font-weight:700;color:var(--slate-600);">Da
                <select id="tes-h-from" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;">${[2016,2017,2018,2019,2020,2021,2022,2023,2024,2025].map(y => `<option value="${y}" ${st.tesHistFrom === y ? 'selected' : ''}>${y}</option>`).join('')}</select>
              </label>
              <label style="font-size:11.5px;font-weight:700;color:var(--slate-600);">A
                <select id="tes-h-to" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;">${[2016,2017,2018,2019,2020,2021,2022,2023,2024,2025].map(y => `<option value="${y}" ${st.tesHistTo === y ? 'selected' : ''}>${y}</option>`).join('')}</select>
              </label>
              <select id="tes-h-grp" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;"><option value="">Tutti i gruppi</option>${hoGroups.map(g => `<option value="${esc(g)}" ${st.tesHistGrp === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
              <label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="tes-h-eur" ${st.tesHistOnlyEur ? 'checked' : ''}> Solo con €</label>
              <button type="button" id="tes-h-full" class="btn btn-primary btn-sm">Cerca in tutti i 1.450 OdG →</button>
            ` : ''}
          </div>
          ${tView === 'hist_odg' && (ho.byYear || []).length ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;font-size:11px;">
              ${(ho.byYear || []).map(y => `<span style="padding:2px 7px;border-radius:6px;background:#f1f5f9;border:1px solid #cbd5e1;"><strong>${y.yr}</strong> (${esc(y.gov)}): ${y.accolti} accolti</span>`).join('')}
            </div>
          ` : ''}
        </div>

        <div id="tes-h-full-box"></div>

        <div class="card" style="padding:0; overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px; border-collapse:collapse;">
            <thead>
              ${tView === 'recurring' ? `
                <tr><th style="text-align:left;padding:9px 10px;">Beneficiario Multi-Anno &amp; CF</th><th style="text-align:left;padding:9px 10px;">Categoria</th><th style="text-align:center;padding:9px 10px;">Manovre</th><th style="text-align:right;padding:9px 10px;">Cumulato (€)</th><th style="text-align:left;padding:9px 10px;">Dettaglio Annuale &amp; RUNTS / 5×1000</th></tr>
              ` : `
                <tr><th style="text-align:left;padding:9px 10px;">Anno / Atto</th><th style="text-align:left;padding:9px 10px;">Firmatario &amp; Gruppo</th><th style="text-align:right;padding:9px 10px;">Importo citato</th><th style="text-align:left;padding:9px 10px;">Impegno al Governo</th><th style="text-align:left;padding:9px 10px;">Atto</th></tr>
              `}
            </thead>
            <tbody>
              ${tView === 'recurring' ? (recList.length ? recList.map(r => `
                <tr style="border-top:1px solid #e2e8f0;">
                  <td style="padding:8px 10px;"><strong>${esc(r.ben)}</strong>${(r.cfs || []).length ? `<div style="font-family:monospace;font-size:10.5px;color:var(--slate-500);">CF ${esc(r.cfs[0])}</div>` : ''}</td>
                  <td style="padding:8px 10px;">${esc(r.cat)}</td>
                  <td style="padding:8px 10px;text-align:center;"><span style="padding:2px 7px;border-radius:99px;font-weight:800;font-size:11px;background:#fef3c7;color:#92400e;">${r.nYears} anni (${(r.years || []).join('+')})</span></td>
                  <td style="padding:8px 10px;text-align:right;font-weight:800;color:#0284c7;white-space:nowrap;">${fmtEur(r.tot)}</td>
                  <td style="padding:8px 10px;font-size:11.5px;">${esc((r.acts || []).join(' · '))}${r.z5 ? ' · <strong style="color:#b91c1c;">€ 0 nel 5×1000</strong>' : ''}${r.runts ? ` · <span style="color:#047857;">RUNTS #${esc(r.runts.rep)} (${esc(r.runts.dt)})</span>` : ''}</td>
                </tr>
              `).join('') : `<tr><td colspan="5" style="padding:20px;text-align:center;color:var(--slate-500);">Nessun beneficiario ricorrente trovato.</td></tr>`) : (hoRows.length ? hoRows.slice(0, 80).map(r => `
                <tr style="border-top:1px solid #e2e8f0;">
                  <td style="padding:8px 10px;white-space:nowrap;"><strong>${r.yr}</strong> (${esc(r.gov)})<div style="font-family:monospace;font-size:10.5px;color:var(--slate-500);">${esc(r.doc)}</div></td>
                  <td style="padding:8px 10px;"><strong>${esc(r.firm || '—')}</strong><div style="font-size:10.5px;color:var(--slate-500);">${esc(r.grp)}</div></td>
                  <td style="padding:8px 10px;text-align:right;font-weight:700;color:#0284c7;white-space:nowrap;">${r.maxEur ? fmtEur(r.maxEur) : '—'}</td>
                  <td style="padding:8px 10px;max-width:430px;font-size:11.5px;">${esc(r.obj || '—')}</td>
                  <td style="padding:8px 10px;white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">Camera ↗</a></td>
                </tr>
              `).join('') : `<tr><td colspan="5" style="padding:20px;text-align:center;color:var(--slate-500);">Nessun OdG nei top recenti — premi <strong>"Cerca in tutti i 1.450 OdG →"</strong>!</td></tr>`)}
            </tbody>
          </table>
        </div>
      `;
      body.querySelectorAll('.tes-view-btn').forEach(b => { b.onclick = () => { st.tesView = b.dataset.tv; st.tesPage = 1; renderTabBody(body, D, hooks); }; });
      const fq2 = body.querySelector('#tes-q');
      if (fq2) { let tm2; fq2.oninput = () => { clearTimeout(tm2); tm2 = setTimeout(() => { st.tesQ = fq2.value; renderTabBody(body, D, hooks); }, 200); }; }
      const hf = body.querySelector('#tes-h-from'), ht = body.querySelector('#tes-h-to'), hg = body.querySelector('#tes-h-grp'), he = body.querySelector('#tes-h-eur'), hb = body.querySelector('#tes-h-full');
      if (hf) hf.onchange = e => { st.tesHistFrom = Number(e.target.value); if (st.tesHistTo < st.tesHistFrom) st.tesHistTo = st.tesHistFrom; renderTabBody(body, D, hooks); };
      if (ht) ht.onchange = e => { st.tesHistTo = Number(e.target.value); if (st.tesHistFrom > st.tesHistTo) st.tesHistFrom = st.tesHistTo; renderTabBody(body, D, hooks); };
      if (hg) hg.onchange = e => { st.tesHistGrp = e.target.value; renderTabBody(body, D, hooks); };
      if (he) he.onchange = e => { st.tesHistOnlyEur = e.target.checked; renderTabBody(body, D, hooks); };
      if (hb && window.FULL_ARCHIVES) {
        hb.onclick = async () => {
          const box = body.querySelector('#tes-h-full-box');
          box.innerHTML = `<div class="card" style="padding:10px;margin-bottom:10px;">Ricerca nei 1.450 OdG Camera 2016–2025...</div>`;
          const res = await window.FULL_ARCHIVES.searchOdgStorici(st.tesQ || '', { yrFrom: st.tesHistFrom, yrTo: st.tesHistTo, grp: st.tesHistGrp, onlyEur: st.tesHistOnlyEur, limit: 80 });
          box.innerHTML = `<div class="card" style="padding:12px 14px;margin-bottom:10px;border-left:4px solid #0284c7;background:#f0f9ff;">
            <div style="font-weight:700;margin-bottom:6px;">Archivio Integrale OdG Camera (${st.tesHistFrom}–${st.tesHistTo}): <strong>${fmtInt(res.total)}</strong> atti su ${fmtInt(res.indexedTotal)}</div>
            <div style="max-height:280px;overflow-y:auto;font-size:11.5px;">${(res.rows || []).map(x => `<div style="padding:4px 0;border-top:1px solid #bae6fd;"><strong>${x.yr}</strong> · <code>${esc(x.doc)}</code> · <strong>${esc(x.firm || '—')}</strong> (${esc(x.grp)})${x.maxEur ? ` · <strong>${fmtEur(x.maxEur)}</strong>` : ''} — ${esc((x.obj || '').slice(0, 150))} <a href="${esc(x.url)}" target="_blank" rel="noopener">Camera ↗</a></div>`).join('') || 'Nessun riscontro.'}</div>
          </div>`;
        };
      }
      return;
    }

    let rows = T.rows.filter(r => {
      const mYr = Number(r.manYr || 2026);
      if (mYr < st.tesYrFrom || mYr > st.tesYrTo) return false;
      if (st.tesCat && r.cat !== st.tesCat) return false;
      if (st.tesLaw && !(r.law || '').includes(st.tesLaw)) return false;
      if (st.tesOnlyZ5 && !r.z5) return false;
      if (st.tesOnlyHighRatio && !(r.ratio5 != null && r.ratio5 >= 5)) return false;
      if (st.tesOnlyNeoRunts && !(r.runts && !r.runts.canc && /^202[56]-/.test(r.runts.dt || ''))) return false;
      if (st.tesOnlyCancRunts && !(r.runts && r.runts.canc)) return false;
      if (qLow) {
        const hay = `${r.ben} ${(r.cfs || []).join(' ')} ${r.fin || ''} ${r.cat || ''} ${r.pr || ''} ${r.law || ''} ${r.act || ''} ${r.odg || ''} ${r.min || ''}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      return true;
    });

    const dir = st.tesSortDir === 'asc' ? 1 : -1;
    rows = rows.slice().sort((a, b) => {
      if (st.tesSortCol === 'ben') return dir * (a.ben || '').localeCompare(b.ben || '');
      if (st.tesSortCol === 'cat') return dir * (a.cat || '').localeCompare(b.cat || '');
      if (st.tesSortCol === 'ratio5') return dir * ((a.ratio5 ?? -1) - (b.ratio5 ?? -1));
      if (st.tesSortCol === 'eur5') return dir * ((a.eur5 ?? -1) - (b.eur5 ?? -1));
      return dir * ((a.tot || 0) - (b.tot || 0));
    });

    const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (st.tesPage > totalPages) st.tesPage = totalPages;
    const start = (st.tesPage - 1) * PAGE_SIZE;
    const pageRows = rows.slice(start, start + PAGE_SIZE);
    const filteredEur = rows.reduce((s, r) => s + (r.tot || 0), 0);
    const filteredZ5 = rows.filter(r => r.z5).length;

    const cats = (sm.by_cat || []).map(c => c.cat);
    const CAT_BADGE = {
      'Comune / Ente Pubblico': 'background:#eff6ff;color:#1e40af;border-color:#bfdbfe;',
      'Associazione / ETS / Terzo Settore': 'background:#fef3c7;color:#92400e;border-color:#fde68a;',
      'Fondazione': 'background:#f3e8ff;color:#6b21a8;border-color:#e9d5ff;',
      'Parrocchia / Ente Religioso': 'background:#ecfdf5;color:#065f46;border-color:#a7f3d0;',
      'Scuola / Università / Sanità': 'background:#f1f5f9;color:#334155;border-color:#cbd5e1;',
      'Altro Ente': 'background:#f8fafc;color:#475569;border-color:#cbd5e1;',
    };

    body.innerHTML = `
      <div class="card" style="padding:10px 12px; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn tes-view-btn active" data-tv="rows">Beneficiari Tesoretto (${fmtInt(sm.total_rows)} · 2025–27)</button>
          <button type="button" class="seg-btn tes-view-btn" data-tv="recurring">Abbonati Multi-Anno (${fmtInt(sm.recurring_multi_year || (T.recurring || []).length)})</button>
          <button type="button" class="seg-btn tes-view-btn" data-tv="hist_odg">Tutti gli OdG Camera 2016–2025 (${fmtInt(sm.historical_odg_accolti_2016_2025 || 1450)})</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;font-size:12px;">
          <label style="font-weight:700;color:var(--slate-600);">Da <select id="tes-yr-from" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;">${[2025,2026,2027].map(y => `<option value="${y}" ${st.tesYrFrom === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
          <label style="font-weight:700;color:var(--slate-600);">A <select id="tes-yr-to" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;">${[2025,2026,2027].map(y => `<option value="${y}" ${st.tesYrTo === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Beneficiari ufficiali estratti dagli 8 OdG Omnibus Camera Manovra 2027 (A.C. 3174-bis-AR), dai 4 OdG Senato Manovra 2026 (G/1689/137–140/5 = 96,3% del fondo c.772 su tutti i Ministeri) e dai decreti attuativi DAIT 2025–26.', 'Tesoretto & OdG (2025–2027)')}>
          <div class="kpi-lbl">BENEFICIARI TESORETTO &amp; OdG (2025–27)</div>
          <div class="kpi-val" style="font-size:21px; color:#0284c7;">${fmtInt(sm.total_rows)} · ${fmtEur(sm.total_eur)}</div>
          <div class="kpi-sub">OdG Camera 27: ${fmtInt(sm.manovra_2027_rows || 0)} · OdG Senato+DAIT 26: ${fmtInt(sm.l199_2025_rows || 0)} (96,3%) · DAIT 25: ${fmtInt(sm.l207_2024_rows || 0)}</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Enti privati, Associazioni, ETS, Fondazioni e Parrocchie con Codice Fiscale incrociati contro tutti gli 80.610 enti del 5×1000 AdE e tutti i 175.130 enti del Registro Ufficiale RUNTS (agg. 30/12/2026).', 'Enti Privati / ETS × RUNTS 175k')}>
          <div class="kpi-lbl">PRIVATI / ETS × RUNTS (175.130 ENTI)</div>
          <div class="kpi-val" style="font-size:21px; color:#7c3aed;">${fmtInt(sm.non_comuni_with_cf)} con CF · ${fmtInt(sm.runts_matched_count || 0)} RUNTS</div>
          <div class="kpi-sub">${fmtInt(sm.runts_neo_count || 0)} Neo-ETS 2025–26 · ${fmtInt(sm.runts_canc_count || 0)} Cancellati RUNTS</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px; border-left:4px solid #dc2626;" ${tip('Enti privati/ETS/Fondazioni/Parrocchie che hanno ricevuto fondi dal Tesoretto con CF pubblicato, ma risultano ASSENTI dall\'intero elenco nazionale del 5×1000 (80.610 enti AdE 2023): possibili enti neonati, non iscritti o privi di base fiscale diffusa.', 'Segnale € 0 nel 5×1000')}>
          <div class="kpi-lbl">ASSENTI DAL 5×1000 (€ 0 su 80.610 enti)</div>
          <div class="kpi-val" style="font-size:21px; color:#dc2626;">${fmtInt(sm.zero_5x1000_count)} enti · ${fmtEur(sm.zero_5x1000_eur)}</div>
          <div class="kpi-sub">Esclusi Comuni/Regioni/Enti pubblici</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px; border-left:4px solid #d97706;" ${tip('Enti presenti nel 5×1000 che ricevono dal Tesoretto un contributo pari ad almeno 5 volte il proprio 5×1000 annuo (fino a 5.752× per associazioni e 200× per fondazioni).', 'Sproporzione Tesoretto / 5×1000')}>
          <div class="kpi-lbl">SPROPORZIONE &ge; 5× SUL 5×1000</div>
          <div class="kpi-val" style="font-size:21px; color:#b45309;">${fmtInt(sm.high_ratio_5x_count)} enti</div>
          <div class="kpi-sub">Rapporto Contributo OdG / 5×1000 AdE</div>
        </div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px; background:#f8fafc; border-left:4px solid #0284c7; font-size:12.5px; line-height:1.5;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
          <div style="flex:1; min-width:260px;">
            <strong style="color:var(--navy-900);">Fondo "Tesoretto / Mancette" Parlamentari (Manovre 2025, 2026 &amp; 2027) — 100% Atti Ufficiali Camera, Senato &amp; DAIT:</strong><br>
            Include <strong>tutti gli 8 OdG Omnibus accolti dalla Camera sulla Manovra 2027</strong> (<code>A.C. 3174-bis-AR</code>: <strong>${fmtInt(sm.manovra_2027_rows || 0)} beneficiari · ${fmtEur(sm.manovra_2027_eur || 0)}</strong>) + <strong>tutti i 4 OdG Senato della Manovra 2026</strong> (<code>G/1689/137–140/5</code> + DAIT Interno: <strong>${fmtInt(sm.l199_2025_rows || 0)} beneficiari · ${fmtEur(sm.l199_2025_eur || 0)} = 96,3% del fondo c. 772</strong> su tutti i Ministeri: Interno, MUR, MiC, MIT, Sport, Salute, MASE, MAECI) + <strong>DAIT 2025</strong> (<code>L. 207/2024 c.898</code>).
            Ogni ente privato con CF/P.IVA è incrociato automaticamente contro tutti gli <strong>80.610 enti del 5×1000</strong> e tutto il <strong>Registro Ufficiale RUNTS (175.130 ETS, agg. 30/12/2026)</strong>.
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center; max-width:460px;">
            ${(T.sources || []).map((s, i) => {
              const sid = s.id || '';
              const shortLbl = sid.startsWith('AC3174')
                ? `OdG Cam. ${sid.split('_').pop()} (${s.n})`
                : (sid.startsWith('AS1689') ? `OdG Sen. ${sid.split('_').pop()}/5 (${s.n})` : `PDF DAIT (${s.n})`);
              return `<a href="${esc(s.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:3px 7px;" title="${esc(s.act || s.odg)}">${esc(shortLbl)} ↗</a>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:9px;">
          <input type="text" id="tes-q" value="${esc(st.tesQ)}" placeholder="Cerca beneficiario, CF/P.IVA (es. 17727061008), firmatario (Pella, Ottaviani, Bignami), Ministero, provincia..." style="flex:1; min-width:240px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;">
          <select id="tes-cat" style="padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;">
            <option value="">Tutte le categorie (${fmtInt(sm.total_rows)})</option>
            ${cats.map(c => `<option value="${esc(c)}" ${st.tesCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <select id="tes-law" style="padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;">
            <option value="">Tutte le Manovre (${fmtInt(sm.total_rows)})</option>
            <option value="Manovra 2027" ${st.tesLaw === 'Manovra 2027' ? 'selected' : ''}>Manovra 2027 · 8 OdG Camera (${fmtInt(sm.manovra_2027_rows || 0)})</option>
            <option value="199/2025" ${st.tesLaw === '199/2025' ? 'selected' : ''}>L. 199/2025 c.772 · OdG Senato + DAIT 2026 (${fmtInt(sm.l199_2025_rows || 0)})</option>
            <option value="207/2024" ${st.tesLaw === '207/2024' ? 'selected' : ''}>L. 207/2024 c.898 · DAIT 2025 (${fmtInt(sm.l207_2024_rows || 0)})</option>
          </select>
          <button type="button" id="tes-csv" class="btn btn-outline btn-sm" style="font-size:11.5px;">Esporta CSV</button>
          <button type="button" id="tes-add-rep" class="btn btn-docx btn-sm" style="font-size:11.5px;">+ Aggiungi al Report</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; justify-content:space-between; font-size:12px;">
          <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center;">
            <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-weight:600; color:#b91c1c;">
              <input type="checkbox" id="tes-z5" ${st.tesOnlyZ5 ? 'checked' : ''}> Solo € 0 nel 5×1000 (${fmtInt(sm.zero_5x1000_count)})
            </label>
            <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-weight:600; color:#92400e;">
              <input type="checkbox" id="tes-hr" ${st.tesOnlyHighRatio ? 'checked' : ''}> Solo sproporzione &ge; 5× (${fmtInt(sm.high_ratio_5x_count)})
            </label>
            <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-weight:600; color:#047857;">
              <input type="checkbox" id="tes-neo" ${st.tesOnlyNeoRunts ? 'checked' : ''}> Solo Neo-ETS RUNTS 2025–26 (${fmtInt(sm.runts_neo_count || 0)})
            </label>
            <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-weight:600; color:#991b1b;">
              <input type="checkbox" id="tes-canc" ${st.tesOnlyCancRunts ? 'checked' : ''}> Solo Cancellati RUNTS (${fmtInt(sm.runts_canc_count || 0)})
            </label>
          </div>
          <div style="color:var(--slate-600);">
            Risultati: <strong>${fmtInt(rows.length)}</strong> · Totale filtrato: <strong>${fmtEur(filteredEur)}</strong>${filteredZ5 ? ` · <span style="color:#b91c1c;font-weight:700;">${filteredZ5} con € 0 nel 5×1000</span>` : ''}
          </div>
        </div>
      </div>

      <div class="card" style="padding:0; overflow-x:auto;">
        <table class="data-table" style="width:100%; font-size:12px; border-collapse:collapse;">
          <thead>
            <tr>
              <th data-tsort="ben" style="cursor:pointer; text-align:left; padding:9px 10px;">Beneficiario &amp; CF/P.IVA</th>
              <th data-tsort="cat" style="cursor:pointer; text-align:left; padding:9px 10px;">Categoria</th>
              <th data-tsort="tot" style="cursor:pointer; text-align:right; padding:9px 10px;">Contributo Totale</th>
              <th data-tsort="ratio5" style="cursor:pointer; text-align:left; padding:9px 10px;">Incrocio 5×1000 (80.610 enti)</th>
              <th style="text-align:left; padding:9px 10px;">Finalità Ufficiale &amp; Decreto</th>
            </tr>
          </thead>
          <tbody>
            ${pageRows.length === 0 ? `<tr><td colspan="5" style="padding:20px; text-align:center; color:var(--slate-500);">Nessun beneficiario trovato con i filtri selezionati.</td></tr>` : pageRows.map((r, tidx) => {
              const catStyle = CAT_BADGE[r.cat] || CAT_BADGE['Altro Ente'];
              const cfBadges = (r.cfs || []).map(cf => `<button type="button" class="tes-cf-btn pol-no-row" data-cf="${esc(cf)}" style="font-family:monospace; font-size:10.5px; padding:1px 5px; border-radius:4px; border:1px solid #cbd5e1; background:#f8fafc; color:#0f172a; cursor:pointer;" title="Cerca questo CF/P.IVA in tutte le banche dati (Vista Aleph)">${esc(cf)}</button>`).join(' ');
              const yrDetail = [
                r.y25 ? `2025: ${fmtEur(r.y25)}` : '',
                r.y26 ? `2026: ${fmtEur(r.y26)}` : '',
                r.y27 ? `2027: ${fmtEur(r.y27)}` : '',
                r.y28 ? `2028: ${fmtEur(r.y28)}` : '',
              ].filter(Boolean).join(' · ');
              let x5Html = '<span style="color:#64748b;">Ente pubblico</span>';
              if (r.z5) {
                x5Html = `<span style="display:inline-block; padding:2px 7px; border-radius:99px; font-size:10.5px; font-weight:700; background:#fee2e2; color:#991b1b; border:1px solid #fecaca;">€ 0 nel 5×1000</span><div style="font-size:10.5px; color:#64748b; margin-top:2px;">Assente tra gli 80.610 enti AdE</div>`;
              } else if (r.eur5 != null) {
                const high = r.ratio5 != null && r.ratio5 >= 5;
                x5Html = `<div><strong>${fmtEur(r.eur5)}</strong> <span style="color:#64748b;">(${fmtInt(r.sc5)} scelte)</span></div>` +
                  (r.ratio5 != null ? `<span style="display:inline-block; margin-top:2px; padding:1px 6px; border-radius:99px; font-size:10.5px; font-weight:700; background:${high ? '#fef3c7;color:#92400e;border:1px solid #fde68a' : '#f1f5f9;color:#475569;border:1px solid #cbd5e1'};">Rapporto ${r.ratio5}×</span>` : '');
              } else if (r.cat !== 'Comune / Ente Pubblico' && r.cat !== 'Scuola / Università / Sanità') {
                x5Html = '<span style="color:#94a3b8;">CF non indicato in PDF</span>';
              }
              const anacTag = r.anac ? `<div style="margin-top:3px; font-size:10.5px; color:#0f766e; font-weight:600;">ANAC 10a: ${fmtEur(r.anac)}</div>` : '';
              const runtsTag = r.runts
                ? (r.runts.canc
                  ? `<div style="margin-top:3px;"><span style="display:inline-block; padding:1px 6px; border-radius:4px; font-size:10px; font-weight:800; background:#fee2e2; color:#991b1b; border:1px solid #fecaca;">CANCELLATO RUNTS (${esc(r.runts.canc)})</span></div>`
                  : `<div style="margin-top:3px; font-size:10.5px; color:#047857;">RUNTS #${esc(r.runts.rep)} · Isc. <strong>${esc(r.runts.dt || '—')}</strong>${/^202[56]-/.test(r.runts.dt || '') ? ' <span style="padding:0 4px; border-radius:3px; font-size:9.5px; font-weight:800; background:#fef3c7; color:#92400e;">NEO-ETS</span>' : ''}</div>`)
                : '';
              return `
                <tr class="pol-row-click pol-tes-row" data-tidx="${tidx}" style="border-top:1px solid #e2e8f0; cursor:pointer;" title="Clicca per aprire la scheda completa del beneficiario">
                  <td style="padding:8px 10px; vertical-align:top; max-width:300px;">
                    <div style="font-weight:700; color:var(--navy-900); line-height:1.3;">${esc(r.ben)}</div>
                    <div style="display:flex; flex-wrap:wrap; gap:4px; align-items:center; margin-top:4px;">
                      ${r.pr ? `<span style="font-size:10.5px; font-weight:700; padding:1px 5px; border-radius:4px; background:#e2e8f0; color:#334155;">${esc(r.pr)}</span>` : ''}
                      ${cfBadges}
                    </div>
                  </td>
                  <td style="padding:8px 10px; vertical-align:top;">
                    <span style="display:inline-block; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:700; border:1px solid; ${catStyle}">${esc(r.cat)}</span>
                  </td>
                  <td style="padding:8px 10px; vertical-align:top; text-align:right; white-space:nowrap;">
                    <div style="font-weight:800; color:#0284c7; font-size:13px;">${fmtEur(r.tot)}</div>
                    <div style="font-size:10.5px; color:var(--slate-500); margin-top:2px;">${esc(yrDetail)}</div>
                  </td>
                  <td style="padding:8px 10px; vertical-align:top; min-width:160px;">
                    ${x5Html}${runtsTag}${anacTag}
                  </td>
                  <td style="padding:8px 10px; vertical-align:top; max-width:310px;">
                    <div style="color:#1e293b; line-height:1.35;">${esc(r.fin || '—')}</div>
                    <div style="font-size:10.5px; color:var(--slate-500); margin-top:3px;">
                      ${esc(r.odg || r.law)}${r.min ? ` · ${esc(r.min)}` : ''} · <a href="${esc(r.url)}" target="_blank" rel="noopener" class="pol-no-row" style="color:#0284c7; font-weight:600;">${(r.url || '').includes('camera.it') ? 'Atto Camera ↗' : ((r.url || '').includes('senato.it') ? 'OdG Senato ↗' : 'PDF DAIT ↗')}</a>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px;">
        <span style="color:var(--slate-500);">Pagina <strong>${st.tesPage}</strong> di <strong>${totalPages}</strong> (${fmtInt(rows.length)} righe)</span>
        <div style="display:flex; gap:6px;">
          <button type="button" id="tes-prev" class="btn btn-outline btn-sm" ${st.tesPage <= 1 ? 'disabled' : ''}>← Prec.</button>
          <button type="button" id="tes-next" class="btn btn-outline btn-sm" ${st.tesPage >= totalPages ? 'disabled' : ''}>Succ. →</button>
        </div>
      </div>
    `;

    body.querySelectorAll('.tes-view-btn').forEach(b => { b.onclick = () => { st.tesView = b.dataset.tv; st.tesPage = 1; renderTabBody(body, D, hooks); }; });
    const tyf = body.querySelector('#tes-yr-from'), tyt = body.querySelector('#tes-yr-to');
    if (tyf) tyf.onchange = (e) => { st.tesYrFrom = Number(e.target.value); if (st.tesYrTo < st.tesYrFrom) st.tesYrTo = st.tesYrFrom; st.tesPage = 1; renderTabBody(body, D, hooks); };
    if (tyt) tyt.onchange = (e) => { st.tesYrTo = Number(e.target.value); if (st.tesYrFrom > st.tesYrTo) st.tesYrFrom = st.tesYrTo; st.tesPage = 1; renderTabBody(body, D, hooks); };
    const fq = body.querySelector('#tes-q');
    let tmr;
    if (fq) fq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { st.tesQ = fq.value; st.tesPage = 1; renderTabBody(body, D, hooks); }, 200); };
    body.querySelector('#tes-cat').onchange = (e) => { st.tesCat = e.target.value; st.tesPage = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#tes-law').onchange = (e) => { st.tesLaw = e.target.value; st.tesPage = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#tes-z5').onchange = (e) => { st.tesOnlyZ5 = e.target.checked; st.tesPage = 1; renderTabBody(body, D, hooks); };
    body.querySelector('#tes-hr').onchange = (e) => { st.tesOnlyHighRatio = e.target.checked; st.tesPage = 1; renderTabBody(body, D, hooks); };
    const neoCb = body.querySelector('#tes-neo');
    if (neoCb) neoCb.onchange = (e) => { st.tesOnlyNeoRunts = e.target.checked; st.tesPage = 1; renderTabBody(body, D, hooks); };
    const cancCb = body.querySelector('#tes-canc');
    if (cancCb) cancCb.onchange = (e) => { st.tesOnlyCancRunts = e.target.checked; st.tesPage = 1; renderTabBody(body, D, hooks); };
    body.querySelectorAll('[data-tsort]').forEach(th => {
      th.onclick = () => {
        const col = th.dataset.tsort;
        if (st.tesSortCol === col) st.tesSortDir = st.tesSortDir === 'desc' ? 'asc' : 'desc';
        else { st.tesSortCol = col; st.tesSortDir = 'desc'; }
        renderTabBody(body, D, hooks);
      };
    });
    const bp = body.querySelector('#tes-prev');
    const bn = body.querySelector('#tes-next');
    if (bp) bp.onclick = () => { st.tesPage--; renderTabBody(body, D, hooks); };
    if (bn) bn.onclick = () => { st.tesPage++; renderTabBody(body, D, hooks); };
    body.querySelectorAll('.pol-tes-row').forEach(tr => {
      tr.onclick = (e) => {
        if (e.target.closest('.pol-no-row')) return;
        const item = pageRows[Number(tr.dataset.tidx)];
        if (item) openTesorettoDrawer(item, hooks);
      };
    });
    body.querySelectorAll('.tes-cf-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const cf = btn.dataset.cf;
        if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) window.ALEPH_SEARCH.open(cf);
      };
    });
    const csvBtn = body.querySelector('#tes-csv');
    if (csvBtn) {
      csvBtn.onclick = () => {
        const hdr = ['Beneficiario', 'Provincia', 'Categoria', 'CF_PIVA', 'Anno2025', 'Anno2026', 'Anno2027', 'Totale_EUR', 'CinquePerMille_EUR', 'Rapporto_5x1000', 'Zero_5x1000', 'Finalita', 'Norma', 'URL_PDF'];
        const escC = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
        const lines = [hdr.join(';')].concat(rows.map(r => [
          r.ben, r.pr, r.cat, (r.cfs || []).join(' '), r.y25 || 0, r.y26 || 0, r.y27 || 0, r.tot || 0,
          r.eur5 != null ? r.eur5 : '', r.ratio5 != null ? r.ratio5 : '', r.z5 ? 'SI' : 'NO',
          r.fin || '', r.law || '', r.url || '',
        ].map(escC).join(';')));
        const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'tesoretto_odg_comma772_898_dait.csv';
        a.click();
      };
    }
    const repBtn = body.querySelector('#tes-add-rep');
    if (repBtn && window.OSS_REPORTS_API) {
      repBtn.onclick = () => {
        const filterDesc = [
          st.tesCat || 'Tutte le categorie',
          st.tesLaw || 'L. 199/2025 c.772 + L. 207/2024 c.898',
          st.tesOnlyZ5 ? 'Solo € 0 nel 5×1000' : '',
          st.tesOnlyHighRatio ? 'Solo sproporzione ≥ 5×' : '',
          st.tesQ ? `Filtro "${st.tesQ}"` : '',
        ].filter(Boolean).join(' · ');
        const sec = {
          title: `Fondo Tesoretto / Mancette OdG (DAIT Interno) — ${rows.length} beneficiari`,
          source: 'Ministero dell\'Interno DAIT (DM 21/07/2026 All. 1–2, DM 08/10/2025 All. A) × Agenzia Entrate 5×1000 (80.610 enti)',
          filters_desc: filterDesc,
          badge: 'TESORETTO OdG',
          kpis: [
            { label: 'Beneficiari filtrati', value: fmtInt(rows.length) },
            { label: 'Totale assegnato', value: fmtEur(filteredEur) },
            { label: 'Privati con € 0 nel 5×1000', value: fmtInt(filteredZ5) },
          ],
          headers: ['Beneficiario', 'Categoria', 'CF/P.IVA', 'Contributo Tot.', '5×1000 AdE', 'Finalità'],
          rows: rows.slice(0, 25).map(r => [
            r.ben,
            r.cat,
            (r.cfs || []).join(', ') || '—',
            fmtEur(r.tot),
            r.z5 ? '€ 0 (assente su 80.610)' : (r.eur5 != null ? `${fmtEur(r.eur5)} (${r.ratio5}×)` : 'Ente pubblico'),
            (r.fin || '').slice(0, 110),
          ]),
          note: T.coverage_note,
        };
        if (window.OSS_REPORTS_API.addSection) {
          const list = window.OSS_REPORTS_API.list ? window.OSS_REPORTS_API.list() : [];
          if (!list.length && window.OSS_REPORTS_API.create) {
            window.OSS_REPORTS_API.create('Dossier Tesoretto & Fondo Mancette Parlamentari', 'Analisi dei decreti attuativi DAIT (L. 199/2025 c.772 e L. 207/2024 c.898) incrociati con il 5×1000.');
          }
          window.OSS_REPORTS_API.addSection(sec);
          repBtn.textContent = '✓ Aggiunto al Report';
          setTimeout(() => { repBtn.textContent = '+ Aggiungi al Report'; }, 2200);
        }
      };
    }
  }

  function renderTabBody(body, D, hooks) {
    withFocusPreserved(body, () => {
      destroyCharts();
      if (window.POLITICA_EXTRA_UI && window.POLITICA_EXTRA_UI.destroyCharts) window.POLITICA_EXTRA_UI.destroyCharts();
      if (st.tab === 'allocs') renderAllocsTab(body, D, hooks);
      else if (st.tab === 'tesoretto') renderTesorettoTab(body, D, hooks);
      else if (st.tab === 'alignment') renderAlignmentTab(body, D, hooks);
      else if (st.tab === 'lobby') renderLobbyTab(body, D, hooks);
      else if (st.tab === 'donazioni' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderDonazioniTab(body, hooks);
      else if (st.tab === 'regionali' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderRegionaliTab(body, hooks);
      else if (st.tab === 'rna' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderRnaTab(body, hooks);
      else if (st.tab === 'cinquemille' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderCinquePerMilleTab(body, hooks);
      else if (st.tab === 'mafiaamm' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderMafiaAmmTab(body, hooks);
      else if (st.tab === 'agcm' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderAgcmCdcTab(body, hooks);
      else if (st.tab === 'pacdemanio' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderAgeaDemanioTab(body, hooks);
      else if (st.tab === 'giurisprudenza' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderGiurisprudenzaTab(body, hooks);
      else if (st.tab === 'tedsanctions' && window.POLITICA_EXTRA_UI) window.POLITICA_EXTRA_UI.renderTedSanctionsTab(body, hooks);
      else if (st.tab === 'indagine' && window.INDAGINE_POLITICA_DATA) renderIndagineTab(body, D, hooks);
      else renderMethodTab(body, D);
    });
  }

  let _didCheckUrlPtab = false;
  function renderView(slot, hooks) {
    const D = window.POLITICA_BILANCIO_DATA;
    if (!D || !D.meta) {
      slot.innerHTML = `<div class="card" style="padding:20px;">Dati Leggi di Bilancio &amp; Lobbying non disponibili.</div>`;
      return;
    }
    if (!_didCheckUrlPtab) {
      _didCheckUrlPtab = true;
      try {
        const pt = new URLSearchParams(window.location.search).get('ptab');
        if (pt && ['allocs', 'tesoretto', 'alignment', 'lobby', 'donazioni', 'regionali', 'rna', 'cinquemille', 'mafiaamm', 'agcm', 'pacdemanio', 'giurisprudenza', 'tedsanctions', 'indagine', 'method'].includes(pt)) st.tab = pt;
      } catch (_) {}
    }
    const m = D.meta;
    const did15 = D.alignment?.all15k?.tests?.didU4;
    const showLdbKpis = ['allocs', 'alignment', 'method', 'indagine'].includes(st.tab);

    slot.innerHTML = `
      <div id="pol-ldb-kpis" style="display:${showLdbKpis ? 'grid' : 'none'}; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Sono stati scaricati e analizzati tutti i 7.261 commi di Articolo 1 delle 8 Leggi di Bilancio dal 2019 al 2026 direttamente da Normattiva, con iter parlamentare e Relatori da dati.senato.it.', '8 Leggi di Bilancio (2019–2026)')}>
          <div class="kpi-lbl">LEGGI DI BILANCIO (2019–2026) ${qDot('Testi ufficiali da Normattiva + iter parlamentare da Senato Open Data.')}</div>
          <div class="kpi-val" style="font-size:21px;">${m.lawsCount} manovre · ${fmtInt(m.commasScanned)}</div>
          <div class="kpi-sub">Commi Art. 1 su 4 governi (Conte I, Conte II, Draghi, Meloni)</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Commi in cui lo Stato assegna fondi a un beneficiario esplicitamente nominato. Clicca qualsiasi riga per testo completo, Relatori, ricerca emendamento e incroci ANAC.', 'Stanziamenti Nominali & Micro')}>
          <div class="kpi-lbl">STANZIAMENTI NOMINALI &amp; MICRO (&le; € 2M) ${qDot('Micro = contributi nominali fino a 2 milioni €, tipici degli emendamenti parlamentari.')}</div>
          <div class="kpi-val" style="font-size:21px; color:#0284c7;">${fmtInt(m.totalNamedAllocs)} · ${fmtInt(m.totalMicroAllocs)} micro</div>
          <div class="kpi-sub">${fmtInt(m.recurringBens)} beneficiari ricorrenti (${fmtInt(m.bipartisanBens)} bipartisan)</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Test econometrico Difference-in-Differences (2023–25 vs 2019–21) su 7.771 Sindaci Viminale × SIOPE.', 'Allineamento Politico-Territoriale')}>
          <div class="kpi-lbl">ALLINEAMENTO SINDACI × SIOPE (DiD) ${qDot('DiD = confronto prima/dopo cambio governo tra Comuni di Centrodestra e Centrosinistra.')}</div>
          <div class="kpi-val" style="font-size:21px; color:#059669;">${fmtInt(m.mayorsMatched)} sindaci</div>
          <div class="kpi-sub">DiD u4/ab (&ge;15k CDX−CSX): <strong>${fmtSign(did15?.diff, 2)} €</strong> (p=${did15?.p != null ? did15.p.toFixed(3) : '—'})</div>
        </div>
        <div class="kpi-card" style="padding:11px 13px;" ${tip('Tutte le 369 Persone Giuridiche iscritte al Registro Lobbying Camera incrociate contro i ~6 milioni di appalti pubblici ANAC 2017–2026.', 'Lobbying Parlamento × ANAC')}>
          <div class="kpi-lbl">LOBBYING CAMERA × 6M APPALTI ANAC ${qDot('PG = Persone Giuridiche (società, enti, associazioni). 0 nomi privati (GDPR).')}</div>
          <div class="kpi-val" style="font-size:21px; color:#0f766e;">${fmtInt(m.lobbyCrossMatched)} / ${fmtInt(m.lobbyEntities)} PG</div>
          <div class="kpi-sub">Volume ANAC 17–26: <strong>${fmtEur(m.lobbyAnacTotEur)}</strong> · GDPR 0-CF</div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <div class="seg-control" id="pol-inner-tabs" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn ${st.tab === 'allocs' ? 'active' : ''}" data-ptab="allocs" ${tip('Esplora tutti gli stanziamenti nominali 2019–2026. Clicca qualsiasi riga per la scheda integrale!')}>1. Leggi di Bilancio (${m.totalNamedAllocs})</button>
          ${window.TESORETTO_ODG_DATA ? `<button type="button" class="seg-btn ${st.tab === 'tesoretto' ? 'active' : ''}" data-ptab="tesoretto" ${tip('Decreti attuativi del Fondo Mancette / Tesoretto Parlamentare (L. 199/2025 c.772 e L. 207/2024 c.898, DAIT Interno) incrociati con tutti gli 80.610 enti del 5×1000.')}>1b. Tesoretto &amp; OdG (${fmtInt(window.TESORETTO_ODG_DATA.summary?.total_rows || 0)})</button>` : ''}
          <button type="button" class="seg-btn ${st.tab === 'alignment' ? 'active' : ''}" data-ptab="alignment" ${tip('Confronto statistico (Parallel Trends + Difference-in-Differences) tra coalizioni.')}>2. Sindaci &amp; DiD (7.771)</button>
          <button type="button" class="seg-btn ${st.tab === 'lobby' ? 'active' : ''}" data-ptab="lobby" ${tip('Registro Ufficiale Lobbying Camera (369 PG) incrociato con 6M appalti ANAC.')}>3. Lobbying × ANAC (${m.lobbyCrossMatched})</button>
          ${window.DONAZIONI_PARTITI_DATA ? `<button type="button" class="seg-btn ${st.tab === 'donazioni' ? 'active' : ''}" data-ptab="donazioni" ${tip('Erogazioni liberali ai partiti da Persone Giuridiche (L. 3/2019, 2021–2026) + 2×1000 MEF (2015–2025) incrociate con 6M appalti ANAC.')}>4. Donazioni Partiti &amp; 2×1000 (${fmtInt(window.DONAZIONI_PARTITI_DATA.meta?.anacMatchedDonors || 0)})</button>` : ''}
          ${window.MANCETTE_REGIONALI_DATA ? `<button type="button" class="seg-btn ${st.tab === 'regionali' ? 'active' : ''}" data-ptab="regionali" ${tip('Contributi & sovvenzioni Art. 26–27 su tutte le 20/20 Regioni Italiane: Parrocchie, Sagre, Pro Loco, Associazioni, Cooperative.')}>5. Sovvenzioni 20 Regioni (${fmtInt(window.MANCETTE_REGIONALI_DATA.meta?.pgGrantsRetained || 0)})</button>` : ''}
          ${window.RNA_MISURE_DATA ? `<button type="button" class="seg-btn ${st.tab === 'rna' ? 'active' : ''}" data-ptab="rna" ${tip('Registro Nazionale Aiuti di Stato (MiMIT 2025–2026): 2.649 misure e 192 Aiuti ad hoc fuori regime.')}>6. Aiuti di Stato RNA (${fmtInt(window.RNA_MISURE_DATA.meta?.adHocTotal || 0)} ad hoc)</button>` : ''}
          ${window.CINQUE_PER_MILLE_DATA ? `<button type="button" class="seg-btn ${st.tab === 'cinquemille' ? 'active' : ''}" data-ptab="cinquemille" ${tip('Tutti gli 80.610 enti del 5×1000 nazionale (Agenzia Entrate) incrociati con Manovra e Regioni (Test di Sproporzione automatico) + link RUNTS.')}>7. 5×1000 &amp; RUNTS (${fmtInt(window.CINQUE_PER_MILLE_DATA.meta?.totalEntities || 0)})</button>` : ''}
          ${window.MAFIA_TUEL_AMM_DATA ? `<button type="button" class="seg-btn ${st.tab === 'mafiaamm' ? 'active' : ''}" data-ptab="mafiaamm" ${tip('Tutti i 379 decreti di scioglimento per mafia (art. 143 TUEL, 1991–2026) incrociati con OSL + 94 commissariamenti attivi + 866 Amministratori Regionali DAIT.')}>8. Art. 143 TUEL &amp; Amm. Regionali (${fmtInt(window.MAFIA_TUEL_AMM_DATA.meta?.uniqueComuni143 || 0)})</button>` : ''}
          ${window.AGCM_CDC_DATA ? `<button type="button" class="seg-btn ${st.tab === 'agcm' ? 'active' : ''}" data-ptab="agcm" ${tip('222 sanzioni Antitrust AGCM (2010–2026, € 5,44 Mld) incrociate con 6M appalti ANAC, Donazioni Partiti & Lobbying + link Corte dei Conti.')}>9. AGCM Cartelli &amp; Corte Conti (${fmtInt(window.AGCM_CDC_DATA.meta?.totalCases || 0)})</button>` : ''}
          ${window.AGEA_DEMANIO_DATA ? `<button type="button" class="seg-btn ${st.tab === 'pacdemanio' ? 'active' : ''}" data-ptab="pacdemanio" ${tip('Fondi Agricoli UE FEASR/PSR Nazionale (1,54M progetti, 65k PG € 3,08 Mld) + Concessioni Demaniali Marittime, Balneari, Porti & Acque.')}>10. PAC Agricoltura &amp; Demanio</button>` : ''}
          ${window.GIURISPRUDENZA_DATA ? `<button type="button" class="seg-btn ${st.tab === 'giurisprudenza' ? 'active' : ''}" data-ptab="giurisprudenza" ${tip('10.286 sentenze amministrative 2025–2026 su appalti, antimafia, demanio e sanità da tutti i 31 TAR/CdS italiani (OpenGA) + statistiche live Corte dei Conti.')}>11. Giurisprudenza TAR/CdS (${fmtInt(window.GIURISPRUDENZA_DATA.meta?.publicInterestTotal || 0)})</button>` : ''}
          ${(window.TED_BANDI_APERTI_DATA || window.OPENSANCTIONS_DATA) ? `<button type="button" class="seg-btn ${st.tab === 'tedsanctions' ? 'active' : ''}" data-ptab="tedsanctions" ${tip('Bandi di gara italiani aperti oggi sopra soglia UE (TED API v3) + Sanzioni Internazionali & Esclusioni Appalti EU EDES / OpenSanctions (solo PG).')}>12. Bandi Aperti UE &amp; Sanzioni Int. (${fmtInt(window.TED_BANDI_APERTI_DATA?.meta?.totalOpenEu || 0)})</button>` : ''}
          ${window.INDAGINE_POLITICA_DATA ? `<button type="button" class="seg-btn ${st.tab === 'indagine' ? 'active' : ''}" data-ptab="indagine" style="${st.tab === 'indagine' ? '' : 'border-color:#f59e0b; color:#92400e; background:#fffbeb;'}" ${tip('Dossier locale di sintesi (non pushato su GitHub): emendamenti a casa propria, 7 case study, micro-comuni e contributi ad entem.')}>Report Indagine (Locale)</button>` : ''}
          <button type="button" class="seg-btn ${st.tab === 'method' ? 'active' : ''}" data-ptab="method" ${tip('Fonti ufficiali, limiti metodologici e link diretti ai registri parlamentari.')}>Metodologia</button>
        </div>
      </div>

      <div id="pol-tab-body"></div>
    `;

    const body = slot.querySelector('#pol-tab-body');
    const syncKpis = () => {
      const k = slot.querySelector('#pol-ldb-kpis');
      if (k) k.style.display = ['allocs', 'alignment', 'method', 'indagine'].includes(st.tab) ? 'grid' : 'none';
    };
    slot.querySelectorAll('#pol-inner-tabs .seg-btn').forEach(b => {
      b.onclick = () => {
        st.tab = b.dataset.ptab;
        slot.querySelectorAll('#pol-inner-tabs .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        syncKpis();
        renderTabBody(body, D, hooks);
        if (window.OSS_SHELL && window.OSS_SHELL.sync) window.OSS_SHELL.sync();
      };
    });

    syncKpis();
    renderTabBody(body, D, hooks);
    if (window.OSS_SHELL && window.OSS_SHELL.enhanceCharts) window.OSS_SHELL.enhanceCharts(body);
  }

  function jumpToSubtab(ptab, q, sec) {
    if (ptab) st.tab = ptab;
    _didCheckUrlPtab = true;
    if (ptab === 'allocs' && q != null) { st.q = q; st.page = 1; st.hideCentral = false; st.yrFrom = 2019; st.yrTo = 2027; }
    else if (ptab === 'tesoretto' && q != null) { st.tesQ = q; st.tesPage = 1; st.tesCat = ''; st.tesOnlyZ5 = false; st.tesOnlyHighRatio = false; }
    else if (ptab === 'lobby' && q != null) { st.lobbyQ = q; st.lobbyPage = 1; }
    else if (window.POLITICA_EXTRA_UI && window.POLITICA_EXTRA_UI.setTabSearch) {
      window.POLITICA_EXTRA_UI.setTabSearch(ptab, q, sec);
    }
  }

  window.POLITICA_UI = {
    renderView,
    jumpToSubtab,
    getActiveTab: () => st.tab,
  };
})();
