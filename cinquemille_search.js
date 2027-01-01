/* ============================================================================
 * Motore di Ricerca Integrale 5×1000 Italia — Tutti gli 80.610 enti AdE (AF 2023)
 * - Lazy-load di cinquemille_80k.json.gz (~2.26 MB) via DecompressionStream('gzip')
 * - Lookup O(1) per CF 11 cifre (<1 ms) + ricerca full-text multi-token (<15 ms)
 * - 100% browser-side, zero server, GDPR 0-CF16 (solo enti PG/ETS/PA)
 * ============================================================================ */
(function () {
  'use strict';

  let loadPromise = null;
  let db = null; // { af, n, regs, cats, rows, byCf }

  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/['’`"«».,;:()\/\\\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function hydrate(r) {
    const eur = r[7] || 0;
    const eur23 = r[9] || 0;
    const deltaPct = eur23 >= 500 ? Math.round(((eur - eur23) / eur23) * 1000) / 10 : null;
    return {
      cf: r[0],
      nome: r[1],
      reg: (db.regs && db.regs[r[2]]) || '',
      pr: r[3] || '',
      comune: r[4] || '',
      cat: (db.cats && db.cats[r[5]]) || '',
      scelte: r[6] || 0,
      eur,
      scelte23: r[8] || 0,
      eur23,
      deltaPct,
    };
  }

  async function ensureLoaded() {
    if (db) return db;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const resp = await fetch('cinquemille_80k.json.gz');
      if (!resp.ok) throw new Error(`HTTP ${resp.status} caricando cinquemille_80k.json.gz`);
      let data = null;
      const buf = await resp.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
      if (isGzip && typeof DecompressionStream === 'function') {
        const ds = new DecompressionStream('gzip');
        const stream = new Response(bytes).body.pipeThrough(ds);
        const text = await new Response(stream).text();
        data = JSON.parse(text);
      } else {
        const text = new TextDecoder('utf-8').decode(bytes);
        data = JSON.parse(text);
      }
      const byCf = new Map();
      const rows = data.rows || [];
      for (let i = 0; i < rows.length; i++) {
        byCf.set(rows[i][0], rows[i]);
      }
      db = { af: data.af || 2023, n: rows.length, regs: data.regs || [], cats: data.cats || [], rows, byCf };
      return db;
    })().catch((err) => {
      loadPromise = null;
      throw err;
    });
    return loadPromise;
  }

  async function queryByCf(cf) {
    const clean = String(cf || '').replace(/\s+/g, '').replace(/^IT/i, '');
    if (!/^\d{11}$/.test(clean)) return [];
    const d = await ensureLoaded();
    const r = d.byCf.get(clean);
    return r ? [hydrate(r)] : [];
  }

  async function search(query, opts) {
    const d = await ensureLoaded();
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 50, 1), 250);
    const regFilter = String(o.reg || '').trim().toUpperCase();
    const raw = String(query || '').trim();

    // Direct 11-digit CF fast path
    const cfM = raw.match(/^\d{11}$/);
    if (cfM) {
      const r = d.byCf.get(cfM[0]);
      if (!r) return { af: d.af, indexedTotal: d.n, total: 0, totalEur: 0, totalScelte: 0, rows: [] };
      const h = hydrate(r);
      return { af: d.af, indexedTotal: d.n, total: 1, totalEur: h.eur, totalScelte: h.scelte, rows: [h] };
    }

    const qn = norm(raw);
    const tokens = qn.split(' ').filter(t => t.length >= 2);
    const out = [];
    let total = 0;
    let totalEur = 0;
    let totalScelte = 0;

    for (let i = 0; i < d.rows.length; i++) {
      const r = d.rows[i];
      const regName = d.regs[r[2]] || '';
      if (regFilter && regName.toUpperCase() !== regFilter) continue;
      if (tokens.length) {
        const hay = norm(`${r[0]} ${r[1]} ${regName} ${r[3]} ${r[4]} ${d.cats[r[5]] || ''}`);
        let ok = true;
        for (let k = 0; k < tokens.length; k++) {
          if (!hay.includes(tokens[k])) { ok = false; break; }
        }
        if (!ok) continue;
      }
      total++;
      totalEur += r[7] || 0;
      totalScelte += r[6] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }

    return {
      af: d.af,
      indexedTotal: d.n,
      total,
      totalEur: Math.round(totalEur * 100) / 100,
      totalScelte,
      rows: out,
    };
  }

  window.CINQUEMILLE_SEARCH = {
    ensureLoaded,
    queryByCf,
    search,
    isLoaded: () => Boolean(db),
  };
})();
