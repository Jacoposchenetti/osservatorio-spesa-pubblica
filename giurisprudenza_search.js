/* ============================================================================
 * Motore di Ricerca Integrale Giurisprudenza TAR / Consiglio di Stato (2025–2026)
 * - Lazy-load di giurisprudenza_10k.json.gz (tutte le 10.286+ sentenze di interesse pubblico)
 * - 100% browser-side (DecompressionStream('gzip')), zero server, GDPR 0-CF16
 * ============================================================================ */
(function () {
  'use strict';

  let loadPromise = null;
  let db = null; // { n, courts, regs, cats, esiti, rows }

  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/['’`"«».,;:()\/\\\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function hydrate(r) {
    return {
      court: db.courts[r[0]] || '',
      reg: db.regs[r[1]] || '',
      cat: db.cats[r[2]] || '',
      esito: db.esiti[r[3]] || '',
      yr: r[4] || '',
      dt: r[5] || '',
      num: r[6] || '',
      ric: r[7] || '',
      ogg: r[8] || '',
      cid: r[9] || '',
      comune: r[10] || '',
      cig: r[11] || '',
    };
  }

  async function ensureLoaded() {
    if (db) return db;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const resp = await fetch('giurisprudenza_10k.json.gz');
      if (!resp.ok) throw new Error(`HTTP ${resp.status} caricando giurisprudenza_10k.json.gz`);
      const buf = await resp.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
      let data = null;
      if (isGzip && typeof DecompressionStream === 'function') {
        const ds = new DecompressionStream('gzip');
        const stream = new Response(bytes).body.pipeThrough(ds);
        data = JSON.parse(await new Response(stream).text());
      } else {
        data = JSON.parse(new TextDecoder('utf-8').decode(bytes));
      }
      db = {
        n: (data.rows || []).length,
        courts: data.courts || [],
        regs: data.regs || [],
        cats: data.cats || [],
        esiti: data.esiti || [],
        rows: data.rows || [],
      };
      return db;
    })().catch((err) => {
      loadPromise = null;
      throw err;
    });
    return loadPromise;
  }

  async function search(query, opts) {
    const d = await ensureLoaded();
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 300);
    const catF = String(o.cat || '').trim();
    const regF = String(o.reg || '').trim();
    const yrF = String(o.yr || '').trim();
    const onlyLinked = Boolean(o.onlyLinked);
    const tokens = norm(query || '').split(' ').filter(t => t.length >= 2);

    const out = [];
    let total = 0;
    let accolti = 0;
    let respinti = 0;
    let withCig = 0;

    for (let i = 0; i < d.rows.length; i++) {
      const r = d.rows[i];
      const cat = d.cats[r[2]] || '';
      const reg = d.regs[r[1]] || '';
      if (catF && cat !== catF) continue;
      if (regF && reg !== regF) continue;
      if (yrF && String(r[4]) !== yrF) continue;
      if (onlyLinked && !r[9] && !r[11]) continue;

      if (tokens.length) {
        const hay = norm(`${d.courts[r[0]]} ${reg} ${r[6]} ${r[7]} ${cat} ${d.esiti[r[3]]} ${r[8]} ${r[10]} ${r[11]}`);
        let ok = true;
        for (let k = 0; k < tokens.length; k++) {
          if (!hay.includes(tokens[k])) { ok = false; break; }
        }
        if (!ok) continue;
      }

      total++;
      const esLow = (d.esiti[r[3]] || '').toLowerCase();
      if (esLow.includes('accogl')) accolti++;
      else if (esLow.includes('respint') || esLow.includes('rigett') || esLow.includes('inammiss')) respinti++;
      if (r[11]) withCig++;
      if (out.length < limit) out.push(hydrate(r));
    }

    return {
      indexedTotal: d.n,
      total,
      accolti,
      respinti,
      withCig,
      rows: out,
    };
  }

  window.GIURISPRUDENZA_SEARCH = {
    ensureLoaded,
    search,
    isLoaded: () => Boolean(db),
  };
})();
