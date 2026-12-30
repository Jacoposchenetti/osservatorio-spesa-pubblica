/* ============================================================================
 * Motore di Ricerca Integrale 6M CIG (2017–2026)
 * Powered by SQLite FTS5 + sql.js-httpvfs HTTP Range Requests su Firebase Hosting
 * ============================================================================ */
(function () {
  'use strict';

  const FIREBASE_SEARCHDB_URL = 'https://osservatorio-spesa-italia.web.app/searchdb';
  const PAGE_SIZE = 50;

  const PRESETS = [
    {
      id: 'roma_strade',
      label: 'Strade & Asfaltature — Roma Capitale',
      reg: 'lazio',
      sa: 'ROMA CAPITALE',
      q: 'strad* OR asfalt* OR paviment* OR viabil* OR marciapied* OR manto OR carregg*',
      yrFrom: 2017, yrTo: 2026, flags: { lav: true }
    },
    {
      id: 'astral_strade',
      label: 'Strade Lazio — ASTRAL S.p.A.',
      reg: 'lazio',
      sa: 'ASTRAL',
      q: 'strad* OR asfalt* OR viabil* OR paviment* OR pont*',
      yrFrom: 2017, yrTo: 2026, flags: {}
    },
    {
      id: 'cmrc_strade',
      label: 'Strade Roma — Città Metropolitana',
      reg: 'lazio',
      sa: 'METROPOLITANA DI ROMA',
      q: 'strad* OR asfalt* OR viabil* OR paviment*',
      yrFrom: 2017, yrTo: 2026, flags: {}
    },
    {
      id: 'roma_chirurgici',
      label: 'Soglia 97–100% — Roma Capitale',
      reg: 'lazio',
      sa: '02438750586',
      q: '',
      yrFrom: 2020, yrTo: 2026, flags: { surg: true }
    },
    {
      id: 'lazio_gettonisti',
      label: 'Gettonisti / Interinali — Sanità Lazio',
      reg: 'lazio',
      sa: '',
      q: 'getton* OR interinal* OR "somministrazione" OR "guardia medica" OR "pronto soccorso"',
      yrFrom: 2019, yrTo: 2026, flags: {}
    },
    {
      id: 'lazio_psicologia',
      label: 'Psicologia & Salute Mentale — Lazio',
      reg: 'lazio',
      sa: '',
      q: 'psicolog* OR psicoterap* OR "salute mentale" OR psichiatr* OR neuropsichiatr*',
      yrFrom: 2017, yrTo: 2026, flags: {}
    },
    {
      id: 'marche_sisma',
      label: 'Ricostruzione Sisma — Marche',
      reg: 'marche',
      sa: '',
      q: 'sisma OR terremoto OR ricostruzione',
      yrFrom: 2017, yrTo: 2026, flags: {}
    },
    {
      id: 'anas_nazionale',
      label: 'ANAS S.p.A. — Lavori & Varianti',
      reg: 'nazionale',
      sa: 'ANAS',
      q: 'strad* OR asfalt* OR paviment* OR viadott* OR galleri*',
      yrFrom: 2017, yrTo: 2026, flags: { vari: true }
    },
    {
      id: 'lazio_concessioni',
      label: 'Concessioni & Finanza di Progetto — Lazio',
      reg: 'lazio',
      sa: '',
      q: 'concessione OR "finanza di progetto" OR "project financing" OR chiosc* OR balnear* OR "impianto sportivo"',
      yrFrom: 2017, yrTo: 2026, flags: {}
    }
  ];

  const st = {
    inited: false,
    dbBase: null,
    manifest: null,
    workers: new Map(), // slug -> Promise<WorkerHttpvfs>
    reg: 'lazio',
    q: '',
    sa: '',
    win: '',
    yrFrom: 2017,
    yrTo: 2026,
    minEur: '',
    maxEur: '',
    sort: 'eur_desc',
    page: 0,
    flags: { dir: false, sb: false, urg: false, vari: false, surg: false, pnrr: false, lav: false },
    lastResult: null,
    charts: { yr: null, win: null },
    busy: false
  };

  function decodeHtmlEntities(s) {
    return String(s == null ? '' : s)
      .replace(/&#(\d+);/g, (_, n) => { const c = Number(n); return c >= 32 && c < 65535 ? String.fromCharCode(c) : ' '; })
      .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&apos;/gi, "'").replace(/&nbsp;/gi, ' ');
  }
  function esc(s) {
    return decodeHtmlEntities(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtInt(n) {
    return n == null || isNaN(n) ? '—' : Math.round(Number(n)).toLocaleString('it-IT');
  }
  function fmtEur(n) {
    if (n == null || isNaN(n)) return '—';
    const v = Number(n);
    const a = Math.abs(v);
    if (a >= 1e9) return `€ ${(v / 1e9).toFixed(2).replace('.', ',')} Mld`;
    if (a >= 1e6) return `€ ${(v / 1e6).toFixed(2).replace('.', ',')} M`;
    if (a >= 1e4) return `€ ${Math.round(v).toLocaleString('it-IT')}`;
    return `€ ${Math.round(v).toLocaleString('it-IT')}`;
  }
  function fmtBytes(b) {
    if (!b || b < 1024) return `${Math.round(b || 0)} B`;
    if (b < 1048576) return `${(b / 1024).toFixed(0)} KB`;
    return `${(b / 1048576).toFixed(2)} MB`;
  }

  function sanitizeFtsQuery(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    // Keep quoted phrases, OR, and trailing * wildcards; strip unsafe SQLite FTS operators/punctuation
    s = s.replace(/[^\p{L}\p{N}\s"*\-]/gu, ' ').replace(/\s+/g, ' ').trim();
    // Ensure balanced double quotes
    if ((s.match(/"/g) || []).length % 2 !== 0) s = s.replace(/"/g, '');
    // Replace hyphens inside tokens with spaces so FTS5 doesn't treat '-' as NOT
    s = s.replace(/-(?=\S)/g, ' ');
    // Uppercase bare OR operator only
    s = s.replace(/\bor\b/gi, 'OR').replace(/\band\b/gi, 'AND');
    // Remove leading/trailing OR/AND
    s = s.replace(/^(OR|AND)\s+/i, '').replace(/\s+(OR|AND)$/i, '').trim();
    return s;
  }

  async function resolveManifest() {
    if (st.manifest) return st.manifest;
    if (window.location.protocol === 'file:') {
      throw new Error('FILE_PROTOCOL');
    }
    // 1) Try same-origin ./searchdb/manifest.json first — ONLY if server truly supports HTTP 206 Range requests
    // (python -m http.server returns 200 full body, which breaks sql.js-httpvfs with "malformed" / "vtable constructor failed")
    try {
      const r = await fetch('searchdb/manifest.json', { cache: 'no-cache' });
      if (r.ok) {
        const man = await r.json();
        const firstSlug = (man.shards && man.shards[0] && man.shards[0].slug) || 'lazio';
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const probe = await fetch(`searchdb/${firstSlug}/db.sqlite3.000`, {
          headers: { Range: 'bytes=0-15' },
          cache: 'no-cache',
          signal: ctrl ? ctrl.signal : undefined,
        });
        const is206 = probe.status === 206;
        if (!is206 && ctrl) { try { ctrl.abort(); } catch {} }
        if (is206) {
          st.manifest = man;
          st.dbBase = new URL('searchdb/', window.location.href).href.replace(/\/$/, '');
          return st.manifest;
        }
      }
    } catch {}
    // 2) Fallback to dedicated Firebase Hosting CORS endpoint (native HTTP 206 Range, works from GitHub Pages & localhost!)
    const r2 = await fetch(`${FIREBASE_SEARCHDB_URL}/manifest.json`, { mode: 'cors' });
    if (!r2.ok) throw new Error(`HTTP ${r2.status} caricamento indice Firebase`);
    st.manifest = await r2.json();
    st.dbBase = FIREBASE_SEARCHDB_URL;
    return st.manifest;
  }

  async function getShardWorker(slug) {
    if (st.workers.has(slug)) return st.workers.get(slug);
    if (typeof window.createDbWorker !== 'function') {
      throw new Error('Libreria sql.js-httpvfs non caricata');
    }
    // Keep at most 3 live workers to stay light on memory
    if (st.workers.size >= 3) {
      const oldest = st.workers.keys().next().value;
      st.workers.delete(oldest);
    }
    const base = st.dbBase || 'searchdb';
    const workerUrl = new URL('vendor/httpvfs/sqlite.worker.js', window.location.href).href;
    const wasmUrl = new URL('vendor/httpvfs/sql-wasm.wasm', window.location.href).href;
    const p = window.createDbWorker(
      [{ from: 'jsonconfig', configUrl: `${base}/${slug}/config.json` }],
      workerUrl,
      wasmUrl
    );
    st.workers.set(slug, p);
    return p;
  }

  function buildWhereSql() {
    const conds = [];
    const params = [];
    let useFts = false;
    const ftsParts = [];

    const qClean = sanitizeFtsQuery(st.q);
    if (qClean) {
      // If user typed a single CIG-like 10-char code, search across all FTS columns
      if (/^[A-Z0-9]{10}$/i.test(qClean)) {
        ftsParts.push(`cig:${qClean.toUpperCase()}`);
      } else {
        ftsParts.push(`(${qClean})`);
      }
    }

    const saTrim = String(st.sa || '').trim();
    if (saTrim) {
      if (/^\d{8,11}$/.test(saTrim)) {
        conds.push('c.cf_sa = ?');
        params.push(saTrim);
      } else {
        const saFts = sanitizeFtsQuery(saTrim);
        if (saFts) ftsParts.push(`sa:(${saFts})`);
      }
    }

    const winTrim = String(st.win || '').trim();
    if (winTrim) {
      if (/^\d{8,11}$/.test(winTrim)) {
        conds.push('c.cf_w = ?');
        params.push(winTrim.length === 11 ? winTrim : winTrim);
      } else {
        const wFts = sanitizeFtsQuery(winTrim);
        if (wFts) ftsParts.push(`w:(${wFts})`);
      }
    }

    if (ftsParts.length > 0) {
      useFts = true;
      conds.unshift('cigs_fts MATCH ?');
      params.unshift(ftsParts.join(' AND '));
    }

    const y1 = Number(st.yrFrom || 2017);
    const y2 = Number(st.yrTo || 2026);
    if (y1 > 2017) { conds.push('c.yr >= ?'); params.push(y1); }
    if (y2 < 2026) { conds.push('c.yr <= ?'); params.push(y2); }

    const minE = Number(st.minEur);
    const maxE = Number(st.maxEur);
    if (st.minEur !== '' && !isNaN(minE) && minE > 0) { conds.push('c.eur >= ?'); params.push(Math.round(minE)); }
    if (st.maxEur !== '' && !isNaN(maxE) && maxE > 0) { conds.push('c.eur <= ?'); params.push(Math.round(maxE)); }

    let bitMask = 0;
    if (st.flags.dir) bitMask |= 1;
    if (st.flags.sb) bitMask |= 2;
    if (st.flags.urg) bitMask |= 4;
    if (st.flags.vari) bitMask |= 8;
    if (st.flags.surg) bitMask |= 16;
    if (st.flags.pnrr) bitMask |= 32;
    if (st.flags.lav) bitMask |= 64;
    if (bitMask > 0) {
      conds.push('(c.flags & ?) = ?');
      params.push(bitMask, bitMask);
    }

    const fromClause = useFts
      ? 'FROM cigs_fts JOIN cigs c ON c.id = cigs_fts.rowid'
      : 'FROM cigs c';
    const whereClause = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    return { fromClause, whereClause, params, useFts };
  }

  function getOrderSql() {
    switch (st.sort) {
      case 'dt_desc': return 'ORDER BY c.dt DESC, c.eur DESC';
      case 'dt_asc': return 'ORDER BY c.dt ASC, c.eur DESC';
      case 'eur_asc': return 'ORDER BY c.eur ASC';
      case 'rib_asc': return 'ORDER BY CASE WHEN c.rib IS NULL THEN 999999 ELSE c.rib END ASC, c.eur DESC';
      case 'yr_desc': return 'ORDER BY c.yr DESC, c.eur DESC';
      default: return 'ORDER BY c.eur DESC';
    }
  }

  function readFormIntoState() {
    const g = (id) => document.getElementById(id);
    if (g('cs-reg')) st.reg = g('cs-reg').value;
    if (g('cs-q')) st.q = g('cs-q').value;
    if (g('cs-sa')) st.sa = g('cs-sa').value;
    if (g('cs-win')) st.win = g('cs-win').value;
    if (g('cs-yr-from')) st.yrFrom = Number(g('cs-yr-from').value || 2017);
    if (g('cs-yr-to')) st.yrTo = Number(g('cs-yr-to').value || 2026);
    if (g('cs-min-eur')) st.minEur = g('cs-min-eur').value.trim();
    if (g('cs-max-eur')) st.maxEur = g('cs-max-eur').value.trim();
    if (g('cs-sort')) st.sort = g('cs-sort').value;
    ['dir', 'sb', 'urg', 'vari', 'surg', 'pnrr', 'lav'].forEach(k => {
      const el = g(`cs-f-${k}`);
      if (el) st.flags[k] = !!el.checked;
    });
  }

  function syncStateToForm() {
    const g = (id) => document.getElementById(id);
    if (g('cs-reg')) g('cs-reg').value = st.reg;
    if (g('cs-q')) g('cs-q').value = st.q;
    if (g('cs-sa')) g('cs-sa').value = st.sa;
    if (g('cs-win')) g('cs-win').value = st.win;
    if (g('cs-yr-from')) g('cs-yr-from').value = String(st.yrFrom);
    if (g('cs-yr-to')) g('cs-yr-to').value = String(st.yrTo);
    if (g('cs-min-eur')) g('cs-min-eur').value = st.minEur;
    if (g('cs-max-eur')) g('cs-max-eur').value = st.maxEur;
    if (g('cs-sort')) g('cs-sort').value = st.sort;
    ['dir', 'sb', 'urg', 'vari', 'surg', 'pnrr', 'lav'].forEach(k => {
      const el = g(`cs-f-${k}`);
      if (el) el.checked = !!st.flags[k];
    });
  }

  function renderStatus(html, isErr) {
    const el = document.getElementById('cs-status');
    if (!el) return;
    el.style.display = html ? '' : 'none';
    el.className = isErr ? 'cs-status cs-status-err' : 'cs-status';
    el.innerHTML = html;
  }

  function sortAllRows(rows) {
    const arr = rows.slice();
    switch (st.sort) {
      case 'dt_desc': arr.sort((a, b) => (b.dt || '').localeCompare(a.dt || '') || b.eur - a.eur); break;
      case 'dt_asc': arr.sort((a, b) => (a.dt || '').localeCompare(b.dt || '') || b.eur - a.eur); break;
      case 'eur_asc': arr.sort((a, b) => a.eur - b.eur); break;
      case 'rib_asc': arr.sort((a, b) => ((a.rib == null ? 999999 : a.rib) - (b.rib == null ? 999999 : b.rib)) || b.eur - a.eur); break;
      case 'yr_desc': arr.sort((a, b) => (b.yr - a.yr) || b.eur - a.eur); break;
      default: arr.sort((a, b) => b.eur - a.eur); break;
    }
    return arr;
  }

  function computeAnalyticsInRam(allRows) {
    const kpi = { cnt: allRows.length, tot_eur: 0, dir_cnt: 0, dir_eur: 0, sb_cnt: 0, urg_cnt: 0, var_cnt: 0, surg_cnt: 0, surg_eur: 0, pnrr_cnt: 0 };
    const yrMap = new Map();
    const winMap = new Map();
    for (const r of allRows) {
      const e = Number(r.eur) || 0;
      const f = Number(r.flags) || 0;
      kpi.tot_eur += e;
      if (f & 1) { kpi.dir_cnt++; kpi.dir_eur += e; }
      if (f & 2) kpi.sb_cnt++;
      if (f & 4) kpi.urg_cnt++;
      if (f & 8) kpi.var_cnt++;
      if (f & 16) { kpi.surg_cnt++; kpi.surg_eur += e; }
      if (f & 32) kpi.pnrr_cnt++;
      const yObj = yrMap.get(r.yr) || { yr: r.yr, cnt: 0, eur: 0 };
      yObj.cnt++; yObj.eur += e;
      yrMap.set(r.yr, yObj);
      if (r.w) {
        const wk = r.cf_w || r.w;
        const wObj = winMap.get(wk) || { cf_w: r.cf_w, w: r.w, cnt: 0, eur: 0 };
        wObj.cnt++; wObj.eur += e;
        if (r.w.length > wObj.w.length) wObj.w = r.w;
        winMap.set(wk, wObj);
      }
    }
    const byYr = Array.from(yrMap.values()).sort((a, b) => a.yr - b.yr);
    const topWin = Array.from(winMap.values()).sort((a, b) => b.eur - a.eur).slice(0, 12);
    return { kpi, byYr, topWin };
  }

  async function runQuery(resetPage = true) {
    if (st.busy) return;
    readFormIntoState();
    if (resetPage) st.page = 0;

    // If only changing page or sort on cached rows, zero network needed!
    if (!resetPage && st.lastResult && st.lastResult.allRows) {
      const sorted = sortAllRows(st.lastResult.allRows);
      st.lastResult.rows = sorted.slice(st.page * PAGE_SIZE, (st.page + 1) * PAGE_SIZE);
      renderResults();
      return;
    }

    st.busy = true;
    const t0 = performance.now();
    renderStatus(`<span class="cs-spin"></span> Interrogazione diretta SQLite FTS5 su <strong>${esc(st.reg.toUpperCase())}</strong> via HTTP Range…`, false);

    try {
      await resolveManifest();
      const worker = await getShardWorker(st.reg);
      const beforeBytes = Number(await worker.worker.bytesRead) || 0;

      // Smart optimization: if user typed a numeric Ente CF + FTS keywords, resolve SA name to intersect inside FTS5 (50x faster!)
      const origSa = st.sa;
      let extraCfCond = null;
      if (st.q.trim() && /^\d{8,11}$/.test(st.sa.trim())) {
        const saProbe = await worker.db.query('SELECT sa FROM cigs WHERE cf_sa = ? LIMIT 1', [st.sa.trim()]);
        if (saProbe && saProbe[0] && saProbe[0].sa) {
          extraCfCond = st.sa.trim();
          st.sa = `"${saProbe[0].sa.replace(/"/g, ' ').trim()}"`;
        }
      }

      const { fromClause, whereClause, params } = buildWhereSql();
      st.sa = origSa;
      let finalWhere = whereClause;
      const finalParams = params.slice();
      if (extraCfCond) {
        finalWhere = finalWhere ? `${finalWhere} AND c.cf_sa = ?` : 'WHERE c.cf_sa = ?';
        finalParams.push(extraCfCond);
      }

      // Single fast query pass (up to 5,000 matching rows): computes KPIs, charts, sort, paging & CSV in <3ms in RAM!
      const MAX_FETCH = 5000;
      const sqlMain = `
        SELECT c.cig, c.yr, c.dt, c.eur, c.cf_sa, c.sa, c.cf_w, c.w, c.cpv, c.obj, c.cup, c.n_off, c.rib, c.flags
        ${fromClause} ${finalWhere}
        LIMIT ${MAX_FETCH}
      `;
      let allRows;
      try {
        allRows = await worker.db.query(sqlMain, finalParams);
      } catch (qErr) {
        const em = String(qErr && qErr.message || qErr);
        if (em.includes('doXHR') || ((em.includes('malformed') || em.includes('vtable')) && st.dbBase !== FIREBASE_SEARCHDB_URL)) {
          if (em.includes('malformed') || em.includes('vtable')) {
            st.dbBase = FIREBASE_SEARCHDB_URL;
            st.workers.clear();
          } else {
            st.workers.delete(st.reg);
          }
          const freshWorker = await getShardWorker(st.reg);
          allRows = await freshWorker.db.query(sqlMain, finalParams);
        } else {
          throw qErr;
        }
      }

      const capped = allRows.length >= MAX_FETCH;
      const { kpi, byYr, topWin } = computeAnalyticsInRam(allRows);
      const sorted = sortAllRows(allRows);
      const rows = sorted.slice(0, PAGE_SIZE);

      const afterBytes = Number(await worker.worker.bytesRead) || 0;
      const deltaBytes = Math.max(0, afterBytes - beforeBytes);
      const elapsedMs = Math.round(performance.now() - t0);
      const shardMeta = (st.manifest.shards || []).find(s => s.slug === st.reg);

      st.lastResult = { allRows: sorted, kpi, byYr, topWin, rows, capped, elapsedMs, deltaBytes, shardMeta };
      renderStatus(
        `Trovati <strong>${capped ? 'oltre ' : ''}${fmtInt(kpi.cnt)} CIG</strong> (${fmtEur(kpi.tot_eur)}) in <strong>${elapsedMs} ms</strong> · ` +
        `Trasferiti solo <strong>${fmtBytes(deltaBytes)}</strong> su ${shardMeta ? shardMeta.mb + ' MB' : 'archivio'} via HTTP Range · GDPR 0 CF` +
        (capped ? ' · <em>Aggiungi un filtro (anno, ente o parola chiave) per restringere sotto i 5.000 CIG.</em>' : ''),
        false
      );
      renderResults();
    } catch (err) {
      if (err && err.message === 'FILE_PROTOCOL') {
        renderStatus(
          `<strong>Modalità file locale (<code>file://</code>):</strong> per interrogare il database SQLite FTS5 via HTTP Range apri la versione Firebase dedicata: ` +
          `<a href="https://osservatorio-spesa-italia.web.app/?tab=cerca" target="_blank" rel="noopener" style="font-weight:800; color:#0369a1;">osservatorio-spesa-italia.web.app/?tab=cerca &nearr;</a>`,
          true
        );
      } else {
        renderStatus(`<strong>Errore ricerca:</strong> ${esc(err && err.message ? err.message : String(err))}. Prova a semplificare le parole chiave (es. <code>strad* OR asfalt*</code>).`, true);
      }
    } finally {
      st.busy = false;
    }
  }

  function flagsHtml(f) {
    const out = [];
    if (f & 1) out.push('<span class="badge b-amber" title="Affidamento diretto / senza gara (esclusi Accordi Quadro/Consip)">Diretto</span>');
    if (f & 2) out.push('<span class="badge b-red" title="Gara competitiva >= 40k con 1 solo offerente (RF2)">1-Offerente</span>');
    if (f & 16) out.push('<span class="badge b-red" title="Affidamento diretto nell\'ultimo 3% prima della soglia di gara (97-100%)">Soglia 97–100%</span>');
    if (f & 4) out.push('<span class="badge b-red" title="Somma o estrema urgenza (RF4)">Urgenza</span>');
    if (f & 8) out.push('<span class="badge b-purple" title="Contratto con varianti registrate su ANAC (RF5)">Variante</span>');
    if (f & 32) out.push('<span class="badge b-navy" title="Finanziato PNRR / PNC">PNRR</span>');
    if (f & 128) out.push('<span class="badge b-slate" title="Ordine derivato da Accordo Quadro / Convenzione">Accordo Quadro</span>');
    return out.join(' ');
  }

  function renderResults() {
    const res = st.lastResult;
    const out = document.getElementById('cs-results-wrap');
    if (!out || !res) return;
    const { kpi, byYr, topWin, rows } = res;
    const dirPct = kpi.tot_eur > 0 ? ((kpi.dir_eur / kpi.tot_eur) * 100).toFixed(1) : '0.0';
    const totalPages = Math.max(1, Math.ceil((kpi.cnt || 0) / PAGE_SIZE));

    const allRows = res.allRows || rows;
    const isSingleYr = byYr.length === 1;
    const isSingleWin = topWin.length <= 1;
    const hideCharts = allRows.length <= 1;

    // Distinct SA map for single-winner breakdown
    const saMap = new Map();
    for (const r of allRows) {
      const sk = r.cf_sa || r.sa || '';
      if (!sk) continue;
      const o = saMap.get(sk) || { cf_sa: r.cf_sa, sa: r.sa || r.cf_sa, cnt: 0, eur: 0 };
      o.cnt++; o.eur += Number(r.eur) || 0;
      saMap.set(sk, o);
    }
    const topSa = Array.from(saMap.values()).sort((a, b) => b.eur - a.eur).slice(0, 12);
    const lavoriCnt = allRows.filter(r => (Number(r.flags) || 0) & 64).length;
    const threshK = lavoriCnt > allRows.length / 2 ? 150 : 140;
    const singleYr = byYr[0] ? byYr[0].yr : st.yrFrom;

    const leftKicker = isSingleYr
      ? (allRows.length <= 20 ? 'ANALISI FRAZIONAMENTO & SOGLIA DIRETTA (D.LGS. 36/2023)' : `ANDAMENTO MENSILE SUI RISULTATI FILTRATI (${singleYr})`)
      : 'SERIE STORICA LIVE SUI RISULTATI FILTRATI';
    const leftTitle = isSingleYr
      ? (allRows.length <= 20 ? `Cronologia Singoli CIG (${singleYr}) vs Soglia € ${threshK}k` : `Spesa (€) e N° CIG per Mese (${singleYr})`)
      : `Spesa (€) e N° CIG per Anno (${st.yrFrom}–${st.yrTo})`;

    const rightKicker = !isSingleWin
      ? 'CONCENTRAZIONE AGGIUDICATARI (GDPR 0 CF)'
      : (topSa.length >= 2 ? 'CONCENTRAZIONE STAZIONI APPALTANTI' : 'CUMULO AFFIDAMENTI NEL TEMPO (TEST FRAZIONAMENTO RF1)');
    const rightTitle = !isSingleWin
      ? 'Top 12 Imprese Vincitrici sui CIG Filtrati'
      : (topSa.length >= 2 ? 'Top Enti Appaltanti per questo Operatore' : `Spesa Cumulata Progressiva vs Soglia € ${threshK}k`);

    out.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card">
          <div class="kpi-lbl">CIG TROVATI (FILTRI CORRENTI)</div>
          <div class="kpi-val">${fmtInt(kpi.cnt)}</div>
          <div class="kpi-sub">Periodo ${st.yrFrom}–${st.yrTo} · ${esc(st.reg.toUpperCase())}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">VALORE TOTALE APPALTI</div>
          <div class="kpi-val" style="color:var(--navy-900);">${fmtEur(kpi.tot_eur)}</div>
          <div class="kpi-sub">PNRR/PNC: ${fmtInt(kpi.pnrr_cnt)} CIG</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">SENZA GARA (ESCL. AQ)</div>
          <div class="kpi-val" style="color:#b45309;">${dirPct}%</div>
          <div class="kpi-sub">${fmtInt(kpi.dir_cnt)} CIG · ${fmtEur(kpi.dir_eur)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">1-OFFERENTE / VARIANTI / URGENZE</div>
          <div class="kpi-val" style="color:#b91c1c;">${fmtInt(kpi.sb_cnt)} / ${fmtInt(kpi.var_cnt)}</div>
          <div class="kpi-sub">Somme urgenze: ${fmtInt(kpi.urg_cnt)} CIG</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">SOGLIA CHIRURGICA 97–100%</div>
          <div class="kpi-val" style="color:#be123c;">${fmtInt(kpi.surg_cnt)}</div>
          <div class="kpi-sub">Valore fascia: ${fmtEur(kpi.surg_eur)}</div>
        </div>
      </div>

      ${hideCharts ? '' : `
      <div class="cs-charts-grid">
        <div class="card" style="padding:14px 16px;">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">${leftKicker}</div>
              <div class="viz-title">${leftTitle}</div>
            </div>
            <button type="button" class="btn-png" id="cs-dl-yr">&#8595; PNG</button>
          </div>
          <div style="height:230px; position:relative;"><canvas id="cs-chart-yr"></canvas></div>
        </div>
        <div class="card" style="padding:14px 16px;">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">${rightKicker}</div>
              <div class="viz-title">${rightTitle}</div>
            </div>
            <button type="button" class="btn-png" id="cs-dl-win">&#8595; PNG</button>
          </div>
          <div style="height:230px; position:relative;"><canvas id="cs-chart-win"></canvas></div>
        </div>
      </div>`}

      <div class="card" style="padding:14px 16px; margin-top:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <strong style="color:var(--navy-900); font-size:14px;">Singoli Appalti CIG (${fmtInt(kpi.cnt)} totali)</strong>
            <span class="card-sub" style="margin-left:8px;">Pagina ${st.page + 1} di ${fmtInt(totalPages)} · Clicca un CIG per verificarlo su ANAC o ✉ FOIA per preparare l'accesso civico.</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn-add-rep" id="cs-btn-add-report">+ Aggiungi a Report</button>
            <button type="button" class="btn btn-outline btn-sm" id="cs-btn-csv">Esporta .CSV (fino a 5.000 righe)</button>
            <button type="button" class="btn btn-outline btn-sm" id="cs-btn-share" style="border-color:#0284c7; color:#0284c7; font-weight:700;">&#128279; Copia link indagine</button>
          </div>
        </div>

        <div class="tbl-wrap">
          <table class="data-tbl">
            <thead>
              <tr>
                <th>DATA</th>
                <th>ENTE APPALTANTE</th>
                <th>OGGETTO &amp; CPV</th>
                <th>IMPRESA VINCITRICE</th>
                <th style="text-align:right;">IMPORTO &amp; GARA</th>
                <th>SEGNALI</th>
                <th>VERIFICA &amp; FOIA</th>
              </tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map(r => {
                const ribTxt = r.rib != null ? `Rib. ${(r.rib / 100).toFixed(1)}%` : '';
                const offTxt = r.n_off > 0 ? `${r.n_off} off.` : '';
                const metaGara = [offTxt, ribTxt].filter(Boolean).join(' · ');
                const wLink = r.cf_w && /^\d{11}$/.test(r.cf_w)
                  ? `<a href="#" class="cs-open-piva" data-piva="${esc(r.cf_w)}" style="font-weight:700; color:var(--navy-900); text-decoration:none;">${esc(r.w || r.cf_w)}</a><div style="font-size:11px; color:var(--subtle);">P.IVA ${esc(r.cf_w)}</div>`
                  : `<span style="color:var(--muted);">${esc(r.w || 'Non aggiudicato / n.d.')}</span>`;
                return `
                  <tr>
                    <td style="white-space:nowrap; font-size:12px;"><strong>${esc(r.dt || r.yr)}</strong></td>
                    <td style="max-width:210px;">
                      <div style="font-weight:700; font-size:12px; color:var(--navy-900);">${esc(r.sa)}</div>
                      <div style="font-size:10.5px; color:var(--subtle);">CF ${esc(r.cf_sa)}</div>
                    </td>
                    <td style="max-width:340px;">
                      <div style="font-size:12px; line-height:1.38;">${esc(r.obj)}</div>
                      ${r.cpv ? `<div style="font-size:10.5px; color:var(--subtle); margin-top:2px;">CPV ${esc(r.cpv)}</div>` : ''}
                    </td>
                    <td style="max-width:220px; font-size:12px;">${wLink}</td>
                    <td style="text-align:right; white-space:nowrap;">
                      <div style="font-weight:800; color:var(--navy-900);">${fmtEur(r.eur)}</div>
                      ${metaGara ? `<div style="font-size:11px; color:var(--subtle);">${esc(metaGara)}</div>` : ''}
                    </td>
                    <td style="min-width:120px;">${flagsHtml(r.flags)}</td>
                    <td style="white-space:nowrap;">
                      <div style="display:flex; flex-direction:column; gap:4px; align-items:flex-start;">
                        <a class="cig-link" href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(r.cig)}" target="_blank" rel="noopener">${esc(r.cig)} &nearr;</a>
                        ${r.cup ? `<a class="cig-link" style="background:#eef2ff; color:#3730a3; border-color:#c7d2fe;" href="https://opencup.gov.it/portale/web/opencup/home/progetto/-/cup/${encodeURIComponent(r.cup)}" target="_blank" rel="noopener">CUP ${esc(r.cup.slice(0, 8))}… &nearr;</a>` : ''}
                        <button type="button" class="btn btn-outline btn-xs cs-foia-row" data-cig="${esc(r.cig)}" style="border-color:#0f766e; color:#0f766e; font-weight:700; font-size:10.5px; padding:2px 6px;">&#9993; FOIA</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="7" style="text-align:center; padding:26px; color:var(--muted);">Nessun CIG trovato con questi filtri. Prova a rimuovere un vincolo o cambiare Regione.</td></tr>`}
            </tbody>
          </table>
        </div>

        <div class="pager" style="margin-top:12px;">
          <span class="card-sub">Mostrati ${rows.length ? fmtInt(st.page * PAGE_SIZE + 1) : 0}–${fmtInt(st.page * PAGE_SIZE + rows.length)} di ${fmtInt(kpi.cnt)} CIG</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="cs-prev" ${st.page <= 0 ? 'disabled' : ''}>&larr; Prec</button>
            <span style="font-size:12px; font-weight:700;">Pagina ${st.page + 1} / ${fmtInt(totalPages)}</span>
            <button type="button" class="btn btn-outline btn-sm" id="cs-next" ${st.page + 1 >= totalPages ? 'disabled' : ''}>Succ &rarr;</button>
          </div>
        </div>
      </div>
    `;

    if (!hideCharts) renderCharts(byYr, topWin, allRows, topSa, threshK);

    // Wire pagination, PNG, CSV, FOIA, PIVA, Report, Share
    const bPrev = document.getElementById('cs-prev');
    const bNext = document.getElementById('cs-next');
    if (bPrev) bPrev.onclick = () => { if (st.page > 0) { st.page--; runQuery(false); } };
    if (bNext) bNext.onclick = () => { if (st.page + 1 < totalPages) { st.page++; runQuery(false); } };

    const bCsv = document.getElementById('cs-btn-csv');
    if (bCsv) bCsv.onclick = exportCsv;

    const bShare = document.getElementById('cs-btn-share');
    if (bShare) {
      bShare.onclick = () => {
        const params = { tab: 'cerca', sreg: st.reg };
        if (st.q) params.sq = st.q;
        if (st.sa) params.ssa = st.sa;
        if (st.win) params.swin = st.win;
        if (st.yrFrom !== 2017) params.sy1 = st.yrFrom;
        if (st.yrTo !== 2026) params.sy2 = st.yrTo;
        if (window.__ospCopyShare) window.__ospCopyShare(params, 'Ricerca Integrale 6M CIG');
      };
    }

    const bRep = document.getElementById('cs-btn-add-report');
    if (bRep && typeof window.__ospAddSearchToReport === 'function') {
      bRep.onclick = () => window.__ospAddSearchToReport({
        title: `Indagine 6M CIG — ${st.reg.toUpperCase()}${st.sa ? ' · ' + st.sa : ''}${st.q ? ' · "' + st.q.slice(0, 45) + '"' : ''}`,
        kpi, rows: rows.slice(0, 25), reg: st.reg, yrFrom: st.yrFrom, yrTo: st.yrTo
      });
    }

    out.querySelectorAll('.cs-open-piva').forEach(a => {
      a.onclick = (ev) => {
        ev.preventDefault();
        if (typeof window.__ospOpenSupplier === 'function') window.__ospOpenSupplier(a.dataset.piva);
      };
    });

    out.querySelectorAll('.cs-foia-row').forEach(btn => {
      btn.onclick = () => {
        const r = rows.find(x => x.cig === btn.dataset.cig);
        if (r && typeof window.__ospOpenFoia === 'function') {
          window.__ospOpenFoia({
            ente: r.sa,
            cf: r.cf_sa,
            cig: r.cig,
            defaultTpl: 'appalti',
            details: `Con riferimento all'appalto pubblico CIG ${r.cig} (${r.dt || r.yr}, importo ${fmtEur(r.eur)}) bandito da ${r.sa} (C.F. ${r.cf_sa}) avente ad oggetto "${r.obj}"${r.w ? ', aggiudicato a ' + r.w : ''}${r.cup ? ' (CUP ' + r.cup + ')' : ''}.`
          });
        }
      };
    });

    const dlYr = document.getElementById('cs-dl-yr');
    if (dlYr) dlYr.onclick = () => downloadCanvas('cs-chart-yr', `Indagine_6M_CIG_${st.reg}_anni.png`);
    const dlWin = document.getElementById('cs-dl-win');
    if (dlWin) dlWin.onclick = () => downloadCanvas('cs-chart-win', `Indagine_6M_CIG_${st.reg}_imprese.png`);
  }

  function downloadCanvas(canvasId, filename) {
    const c = document.getElementById(canvasId);
    if (!c) return;
    const tmp = document.createElement('canvas');
    tmp.width = c.width; tmp.height = c.height;
    const ctx = tmp.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tmp.width, tmp.height);
    ctx.drawImage(c, 0, 0);
    const a = document.createElement('a');
    a.download = filename;
    a.href = tmp.toDataURL('image/png');
    a.click();
  }

  function renderCharts(byYr, topWin, allRows, topSa, threshK) {
    if (typeof window.Chart !== 'function') return;
    if (st.charts.yr) { try { st.charts.yr.destroy(); } catch {} }
    if (st.charts.win) { try { st.charts.win.destroy(); } catch {} }

    const rowsArr = allRows || [];
    const thK = threshK || 140;
    const chrono = rowsArr.slice().sort((a, b) => String(a.dt || a.yr || '').localeCompare(String(b.dt || b.yr || '')));

    const cYr = document.getElementById('cs-chart-yr');
    if (cYr && byYr.length) {
      if (byYr.length === 1 && chrono.length >= 2 && chrono.length <= 20) {
        // Adaptive Single-Year Small Cluster: individual CIG bars in €k vs legal direct-award threshold!
        const labels = chrono.map(r => {
          const d = String(r.dt || '').slice(5, 10);
          return d ? `${d} · ${r.cig.slice(0, 6)}` : r.cig;
        });
        const valsK = chrono.map(r => +(Number(r.eur || 0) / 1e3).toFixed(1));
        const colors = chrono.map(r => {
          const f = Number(r.flags) || 0;
          if (f & 16) return '#be123c'; // Soglia chirurgica 97-100%
          if (f & 1) return '#d97706';  // Diretto
          return '#1d4ed8';
        });
        st.charts.yr = new window.Chart(cYr.getContext('2d'), {
          type: 'bar',
          data: {
            labels,
            datasets: [
              { label: 'Importo singolo CIG (€ k)', data: valsK, backgroundColor: colors, borderRadius: 5, maxBarThickness: 54 },
              { label: `Soglia Diretta € ${thK}k`, data: chrono.map(() => thK), type: 'line', borderColor: '#dc2626', borderDash: [6, 4], borderWidth: 2, pointRadius: 0, fill: false }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11 } } },
              tooltip: {
                callbacks: {
                  title: (items) => { const r = chrono[items[0].dataIndex]; return r ? `${r.dt || r.yr} · CIG ${r.cig}` : ''; },
                  afterLabel: (item) => { const r = chrono[item.dataIndex]; return (r && item.datasetIndex === 0) ? (r.obj || '').slice(0, 75) : ''; }
                }
              }
            },
            scales: {
              y: { beginAtZero: true, suggestedMax: Math.max(thK * 1.15, ...valsK), title: { display: true, text: '€ Migliaia (€ k)', font: { size: 10 } } },
              x: { ticks: { font: { size: 10 } } }
            }
          }
        });
      } else if (byYr.length === 1 && chrono.length > 20) {
        // Adaptive Single-Year Many CIGs: monthly breakdown (Gen..Dic)
        const mNames = ['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'];
        const mEur = new Array(12).fill(0), mCnt = new Array(12).fill(0);
        for (const r of chrono) {
          const mm = Number(String(r.dt || '').slice(5, 7));
          if (mm >= 1 && mm <= 12) { mEur[mm - 1] += Number(r.eur) || 0; mCnt[mm - 1]++; }
        }
        const useK = Math.max(...mEur) < 1e6;
        st.charts.yr = new window.Chart(cYr.getContext('2d'), {
          type: 'bar',
          data: {
            labels: mNames,
            datasets: [
              { label: useK ? 'Valore (€ k)' : 'Valore (€ M)', data: mEur.map(v => +(v / (useK ? 1e3 : 1e6)).toFixed(2)), backgroundColor: '#1d4ed8', borderRadius: 4, yAxisID: 'y' },
              { label: 'N° CIG', data: mCnt, type: 'line', borderColor: '#dc2626', backgroundColor: '#dc2626', tension: 0.25, yAxisID: 'y1' }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11 } } } },
            scales: {
              y: { beginAtZero: true, title: { display: true, text: useK ? '€ Migliaia' : '€ Milioni', font: { size: 10 } } },
              y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'N° CIG', font: { size: 10 } } }
            }
          }
        });
      } else {
        const useK = Math.max(...byYr.map(x => x.eur)) < 1e6;
        st.charts.yr = new window.Chart(cYr.getContext('2d'), {
          type: 'bar',
          data: {
            labels: byYr.map(x => String(x.yr)),
            datasets: [
              { label: useK ? 'Valore (€ k)' : 'Valore (€ M)', data: byYr.map(x => +(x.eur / (useK ? 1e3 : 1e6)).toFixed(2)), backgroundColor: '#1d4ed8', borderRadius: 5, yAxisID: 'y' },
              { label: 'N° CIG', data: byYr.map(x => x.cnt), type: 'line', borderColor: '#dc2626', backgroundColor: '#dc2626', tension: 0.25, yAxisID: 'y1' }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11 } } } },
            scales: {
              y: { beginAtZero: true, title: { display: true, text: useK ? '€ Migliaia' : '€ Milioni', font: { size: 10 } } },
              y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'N° CIG', font: { size: 10 } } }
            }
          }
        });
      }
    }

    const cWin = document.getElementById('cs-chart-win');
    if (cWin) {
      if (topWin.length >= 2) {
        const useK = Math.max(...topWin.map(x => x.eur)) < 1e6;
        st.charts.win = new window.Chart(cWin.getContext('2d'), {
          type: 'bar',
          data: {
            labels: topWin.map(x => (x.w || x.cf_w || '').slice(0, 30)),
            datasets: [{
              label: useK ? 'Aggiudicato (€ k)' : 'Aggiudicato (€ M)',
              data: topWin.map(x => +(x.eur / (useK ? 1e3 : 1e6)).toFixed(2)),
              backgroundColor: '#0f766e',
              borderRadius: 4
            }]
          },
          options: {
            indexAxis: 'y', responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, title: { display: true, text: useK ? '€ Migliaia' : '€ Milioni', font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } }
          }
        });
      } else if (topSa && topSa.length >= 2) {
        const useK = Math.max(...topSa.map(x => x.eur)) < 1e6;
        st.charts.win = new window.Chart(cWin.getContext('2d'), {
          type: 'bar',
          data: {
            labels: topSa.map(x => (x.sa || x.cf_sa || '').slice(0, 30)),
            datasets: [{
              label: useK ? 'Affidato (€ k)' : 'Affidato (€ M)',
              data: topSa.map(x => +(x.eur / (useK ? 1e3 : 1e6)).toFixed(2)),
              backgroundColor: '#0369a1',
              borderRadius: 4
            }]
          },
          options: {
            indexAxis: 'y', responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, title: { display: true, text: useK ? '€ Migliaia' : '€ Milioni', font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } }
          }
        });
      } else if (chrono.length >= 2) {
        // Adaptive Single-Ente & Single-Winner: Cumulative spend progression vs legal threshold!
        let acc = 0;
        const cumK = chrono.map(r => { acc += (Number(r.eur) || 0) / 1e3; return +acc.toFixed(1); });
        const labels = chrono.map((r, i) => `#${i + 1} (${String(r.dt || r.yr || '').slice(5, 10) || r.yr})`);
        st.charts.win = new window.Chart(cWin.getContext('2d'), {
          type: 'line',
          data: {
            labels,
            datasets: [
              { label: 'Spesa Cumulata (€ k)', data: cumK, borderColor: '#0f766e', backgroundColor: 'rgba(15,118,110,0.14)', borderWidth: 2.5, fill: true, tension: 0.2, pointRadius: 4 },
              { label: `Soglia Legale € ${thK}k`, data: chrono.map(() => thK), borderColor: '#dc2626', borderDash: [6, 4], borderWidth: 2, pointRadius: 0, fill: false }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11 } } } },
            scales: {
              y: { beginAtZero: true, title: { display: true, text: '€ Migliaia cumulati (€ k)', font: { size: 10 } } },
              x: { ticks: { font: { size: 10 } } }
            }
          }
        });
      }
    }
  }

  async function exportCsv() {
    if (!st.lastResult || !st.lastResult.allRows) return;
    const rows = st.lastResult.allRows;
    const hdr = ['CIG', 'Anno', 'Data', 'Importo_EUR', 'CF_Ente', 'Ente_Appaltante', 'PIVA_Impresa', 'Impresa_Vincitrice', 'CPV', 'CUP', 'Offerenti', 'Ribasso_Pct', 'Flags', 'Oggetto', 'Link_ANAC'];
    const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [hdr.join(';')];
    for (const r of rows) {
      lines.push([
        r.cig, r.yr, r.dt, r.eur, r.cf_sa, r.sa, r.cf_w, r.w, r.cpv, r.cup,
        r.n_off > 0 ? r.n_off : '', r.rib != null ? (r.rib / 100).toFixed(2) : '', r.flags, r.obj,
        `https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${r.cig}`
      ].map(escCsv).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Osservatorio_6M_CIG_${st.reg}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    renderStatus(`Esportate <strong>${fmtInt(rows.length)} righe</strong> in formato CSV (pronto per Excel).`, false);
  }

  function applyPreset(presetId) {
    const p = PRESETS.find(x => x.id === presetId);
    if (!p) return;
    st.reg = p.reg;
    st.sa = p.sa || '';
    st.win = p.win || '';
    st.q = p.q || '';
    st.yrFrom = p.yrFrom || 2017;
    st.yrTo = p.yrTo || 2026;
    st.minEur = '';
    st.maxEur = '';
    st.flags = { dir: false, sb: false, urg: false, vari: false, surg: false, pnrr: false, lav: false, ...(p.flags || {}) };
    syncStateToForm();
    runQuery(true);
  }

  async function initCigSearchTab(initialParams) {
    const root = document.getElementById('tab-cerca-root');
    if (!root) return;

    if (initialParams) {
      if (initialParams.reset !== false) {
        st.q = '';
        st.sa = '';
        st.win = '';
        st.yrFrom = 2017;
        st.yrTo = 2026;
        st.minEur = '';
        st.maxEur = '';
        st.flags = { dir: false, sb: false, urg: false, vari: false, surg: false, pnrr: false, lav: false };
      }
      if (initialParams.sreg) st.reg = initialParams.sreg;
      if (initialParams.sq != null) st.q = initialParams.sq;
      if (initialParams.ssa != null) st.sa = initialParams.ssa;
      if (initialParams.swin != null) st.win = initialParams.swin;
      if (initialParams.sy1) st.yrFrom = Number(initialParams.sy1) || 2017;
      if (initialParams.sy2) st.yrTo = Number(initialParams.sy2) || 2026;
      if (initialParams.flags && typeof initialParams.flags === 'object') {
        Object.assign(st.flags, initialParams.flags);
      }
    }

    if (!st.inited) {
      st.inited = true;
      root.innerHTML = `
        <div class="card cs-hero">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:14px; flex-wrap:wrap;">
            <div>
              <div class="viz-kicker">MOTORE INTEGRALE SQLITE FTS5 · FIREBASE HOSTING (HTTP RANGE) · GDPR 0 CF</div>
              <h2 style="margin:3px 0 5px; font-size:21px; color:var(--navy-900);">Ricerca Integrale su Tutti i 6 Milioni di Appalti ANAC (2017–2026)</h2>
              <p class="card-sub" style="margin:0; max-width:920px; font-size:13px; line-height:1.48;">
                Qui superi il limite delle classifiche Top 600: interroghi <strong>ogni singolo codice CIG (&ge; € 5.000)</strong> degli ultimi 10 anni per parola chiave nell'oggetto (es. <em>rifacimento strade, asfaltatura, mensa, psicologo, Giubileo</em>), singolo ente, P.IVA o flag forense — con KPI, grafici, FOIA PEC ed export CSV istantanei.
              </p>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="badge b-navy" id="cs-manifest-badge">Caricamento indice 6M CIG…</span>
              <span class="badge b-slate">21 Archivi Regionali</span>
            </div>
          </div>

          <div class="cs-presets-row">
            <span class="cs-presets-lbl">INDAGINI PRONTE IN 1 CLIC:</span>
            ${PRESETS.map(p => `<button type="button" class="preset-pill cs-preset-btn" data-preset="${p.id}">${esc(p.label)}</button>`).join('')}
          </div>

          <form id="cs-form" class="cs-form-grid">
            <div>
              <label for="cs-reg">Archivio Regionale / Enti Centrali</label>
              <select id="cs-reg"></select>
            </div>
            <div>
              <label for="cs-q">Parole chiave nell'oggetto, CPV, CUP o CIG</label>
              <input id="cs-q" type="text" placeholder="Es. strad* OR asfalt* OR paviment* (usa * per prefisso, OR per alternativa)" />
            </div>
            <div>
              <label for="cs-sa">Ente Appaltante (nome o C.F.)</label>
              <input id="cs-sa" type="text" placeholder="Es. ROMA CAPITALE o 02438750586" />
            </div>
            <div>
              <label for="cs-win">Impresa Vincitrice (nome o P.IVA)</label>
              <input id="cs-win" type="text" placeholder="Es. nome società o P.IVA 11 cifre" />
            </div>
            <div class="cs-mini-pair">
              <div>
                <label for="cs-yr-from">Da Anno</label>
                <select id="cs-yr-from">${[2017,2018,2019,2020,2021,2022,2023,2024,2025,2026].map(y => `<option value="${y}">${y}</option>`).join('')}</select>
              </div>
              <div>
                <label for="cs-yr-to">A Anno</label>
                <select id="cs-yr-to">${[2017,2018,2019,2020,2021,2022,2023,2024,2025,2026].map(y => `<option value="${y}" ${y===2026?'selected':''}>${y}</option>`).join('')}</select>
              </div>
            </div>
            <div class="cs-mini-pair">
              <div>
                <label for="cs-min-eur">Importo Min (€)</label>
                <input id="cs-min-eur" type="number" min="0" step="1000" placeholder="es. 140000" />
              </div>
              <div>
                <label for="cs-max-eur">Importo Max (€)</label>
                <input id="cs-max-eur" type="number" min="0" step="1000" placeholder="es. 150000" />
              </div>
            </div>
            <div>
              <label for="cs-sort">Ordina risultati per</label>
              <select id="cs-sort">
                <option value="eur_desc">Importo decrescente (€ ↓)</option>
                <option value="dt_desc">Data più recente (↓)</option>
                <option value="dt_asc">Data più vecchia (↑)</option>
                <option value="rib_asc">Ribasso più basso (% ↑)</option>
                <option value="eur_asc">Importo crescente (€ ↑)</option>
              </select>
            </div>
            <div style="display:flex; align-items:flex-end; gap:8px;">
              <button type="submit" class="btn btn-docx" style="flex:1; height:36px;">&#128269; Cerca nei 6M CIG</button>
              <button type="button" class="btn btn-outline btn-sm" id="cs-btn-reset" style="height:36px;">Reset</button>
            </div>
          </form>

          <div class="cs-flags-row">
            <label><input type="checkbox" id="cs-f-lav" /> Solo Lavori (CPV 45*)</label>
            <label><input type="checkbox" id="cs-f-dir" /> Solo Affidamenti Diretti (escl. AQ)</label>
            <label><input type="checkbox" id="cs-f-sb" /> Solo Gare 1-Offerente (RF2)</label>
            <label><input type="checkbox" id="cs-f-surg" /> Solo Soglia Chirurgica 97–100%</label>
            <label><input type="checkbox" id="cs-f-vari" /> Solo con Varianti (RF5)</label>
            <label><input type="checkbox" id="cs-f-urg" /> Solo Somme Urgenze (RF4)</label>
            <label><input type="checkbox" id="cs-f-pnrr" /> Solo PNRR / PNC</label>
          </div>

          <div id="cs-status" class="cs-status" style="display:none;"></div>
        </div>

        <div id="cs-results-wrap"></div>
      `;

      document.getElementById('cs-form').onsubmit = (ev) => { ev.preventDefault(); runQuery(true); };
      document.getElementById('cs-sort').onchange = () => { readFormIntoState(); st.page = 0; runQuery(false); };
      document.getElementById('cs-btn-reset').onclick = () => {
        st.q = ''; st.sa = ''; st.win = ''; st.yrFrom = 2017; st.yrTo = 2026;
        st.minEur = ''; st.maxEur = ''; st.sort = 'eur_desc';
        st.flags = { dir: false, sb: false, urg: false, vari: false, surg: false, pnrr: false, lav: false };
        syncStateToForm();
        runQuery(true);
      };
      root.querySelectorAll('.cs-preset-btn').forEach(b => {
        b.onclick = () => applyPreset(b.dataset.preset);
      });
    }

    // Populate regional shard dropdown from manifest.json
    try {
      const m = await resolveManifest();
      const badge = document.getElementById('cs-manifest-badge');
      if (badge) badge.textContent = `${fmtInt(m.totalCigs)} CIG indicizzati · ${m.totalMB} MB`;
      const sel = document.getElementById('cs-reg');
      if (sel && !sel.options.length) {
        sel.innerHTML = (m.shards || []).map(s =>
          `<option value="${s.slug}">${esc(s.region)} (${fmtInt(s.cigs)} CIG · ${s.mb} MB)</option>`
        ).join('');
      }
      syncStateToForm();
      if (initialParams && (initialParams.sq || initialParams.ssa || initialParams.swin)) {
        runQuery(true);
      } else if (!st.lastResult) {
        const out = document.getElementById('cs-results-wrap');
        if (out) {
          out.innerHTML = `
            <div class="card" style="padding:26px 24px; text-align:center; background:#fff;">
              <div style="font-size:15px; font-weight:800; color:var(--navy-900); margin-bottom:6px;">
                Pronto a interrogare ${fmtInt(m.totalCigs)} appalti ANAC (2017–2026)
              </div>
              <p class="card-sub" style="margin:0 auto 14px; max-width:640px;">
                Clicca una delle <strong>8 indagini pronte</strong> qui sopra (es. <em>Strade &amp; Asfaltature — Roma Capitale</em>, <em>ASTRAL</em> o <em>Ricostruzione Marche</em>), oppure scegli la Regione e inserisci qualsiasi parola chiave, ente o partita IVA.
              </p>
              <button type="button" class="btn btn-docx" id="cs-empty-roma">Avvia subito: Strade &amp; Asfaltature — Roma Capitale &rarr;</button>
            </div>
          `;
          const br = document.getElementById('cs-empty-roma');
          if (br) br.onclick = () => applyPreset('roma_strade');
        }
      }
    } catch (err) {
      if (err && err.message === 'FILE_PROTOCOL') {
        renderStatus(
          `<strong>Modalità file locale (<code>file://</code>):</strong> per interrogare tutti i 6 milioni di CIG via HTTP Range apri il sito dedicato su Firebase Hosting: ` +
          `<a href="https://osservatorio-spesa-italia.web.app/?tab=cerca" target="_blank" rel="noopener" style="font-weight:800; color:#0369a1;">osservatorio-spesa-italia.web.app/?tab=cerca &nearr;</a>`,
          true
        );
      } else {
        renderStatus(`Indice 6M CIG non ancora raggiungibile (${esc(err.message || err)}).`, true);
      }
    }
  }

  async function queryDirect(opts) {
    const o = opts || {};
    await resolveManifest();
    const slug = String(o.sreg || 'nazionale').trim().toLowerCase();
    const worker = await getShardWorker(slug);
    const conds = [];
    const params = [];
    const ftsParts = [];

    const qClean = sanitizeFtsQuery(o.sq || '');
    if (qClean) {
      if (/^[A-Z0-9]{10}$/i.test(qClean)) ftsParts.push(`cig:${qClean.toUpperCase()}`);
      else ftsParts.push(`(${qClean})`);
    }
    const saTrim = String(o.ssa || '').trim();
    if (saTrim) {
      if (/^\d{8,11}$/.test(saTrim)) { conds.push('c.cf_sa = ?'); params.push(saTrim); }
      else { const saF = sanitizeFtsQuery(saTrim); if (saF) ftsParts.push(`sa:(${saF})`); }
    }
    const winTrim = String(o.swin || '').trim();
    if (winTrim) {
      if (/^\d{8,11}$/.test(winTrim)) { conds.push('c.cf_w = ?'); params.push(winTrim); }
      else { const wF = sanitizeFtsQuery(winTrim); if (wF) ftsParts.push(`w:(${wF})`); }
    }
    const useFts = ftsParts.length > 0;
    if (useFts) {
      conds.unshift('cigs_fts MATCH ?');
      params.unshift(ftsParts.join(' AND '));
    }
    const y1 = Number(o.sy1 || 2017);
    const y2 = Number(o.sy2 || 2026);
    if (y1 > 2017) { conds.push('c.yr >= ?'); params.push(y1); }
    if (y2 < 2026) { conds.push('c.yr <= ?'); params.push(y2); }

    const fromClause = useFts ? 'FROM cigs_fts JOIN cigs c ON c.id = cigs_fts.rowid' : 'FROM cigs c';
    const whereClause = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const MAX_D = 2500;
    const sql = `SELECT c.cig, c.yr, c.dt, c.eur, c.cf_sa, c.sa, c.cf_w, c.w, c.cpv, c.obj, c.cup, c.n_off, c.rib, c.flags ${fromClause} ${whereClause} LIMIT ${MAX_D}`;
    const t0 = performance.now();
    const rows = await worker.db.query(sql, params);
    const elapsedMs = Math.round(performance.now() - t0);
    const { kpi, topWin } = computeAnalyticsInRam(rows);
    const sorted = rows.slice().sort((a, b) => (Number(b.eur) || 0) - (Number(a.eur) || 0));
    const lim = Math.max(1, Math.min(25, Number(o.limit) || 12));
    const decodeFlags = (f) => {
      const fl = [];
      if (f & 1) fl.push('Diretto');
      if (f & 2) fl.push('1-Offerente');
      if (f & 16) fl.push('Soglia 97-100%');
      if (f & 4) fl.push('Urgenza');
      if (f & 8) fl.push('Variante');
      if (f & 32) fl.push('PNRR');
      return fl.join(', ');
    };
    return {
      ok: true,
      shard: slug,
      elapsedMs,
      capped: rows.length >= MAX_D,
      kpi: {
        totaleCig: kpi.cnt,
        valoreTotaleEur: kpi.tot_eur,
        valoreTotaleFmt: fmtEur(kpi.tot_eur),
        direttiCnt: kpi.dir_cnt,
        direttiEurFmt: fmtEur(kpi.dir_eur),
        offerenteUnicoCnt: kpi.sb_cnt,
        soglia97_100Cnt: kpi.surg_cnt,
        variantiCnt: kpi.var_cnt,
        urgenzeCnt: kpi.urg_cnt,
        pnrrCnt: kpi.pnrr_cnt,
      },
      topWinners: topWin.slice(0, 6).map(w => ({ impresa: w.w, piva: w.cf_w, nCig: w.cnt, valoreFmt: fmtEur(w.eur) })),
      topRows: sorted.slice(0, lim).map(r => ({
        cig: r.cig,
        anno: r.yr,
        data: r.dt || String(r.yr || ''),
        ente: r.sa,
        cfEnte: r.cf_sa,
        impresa: r.w || '—',
        piva: r.cf_w || '',
        importoEur: Number(r.eur) || 0,
        importoFmt: fmtEur(r.eur),
        flags: decodeFlags(Number(r.flags) || 0),
        oggetto: String(r.obj || '').slice(0, 120),
      })),
    };
  }

  window.CIG_SEARCH = {
    init: initCigSearchTab,
    applyPreset,
    queryDirect,
    getState: () => ({ reg: st.reg, q: st.q, sa: st.sa, win: st.win, yrFrom: st.yrFrom, yrTo: st.yrTo })
  };
})();
