/* ============================================================================
 * Motore Unificato Archivi Integrali (.json.gz) — 100% Client-Side, 0 Server
 * Sblocca il 100% delle righe oltre i Top N in RAM tramite lazy DecompressionStream:
 *  - Partecipate MEF TUSP: tutte le 7.979 società (partecipate_8k.json.gz)
 *  - Donazioni PG ai Partiti L. 3/2019: tutti i 2.656+ donatori (donazioni_3k.json.gz)
 *  - Sovvenzioni 20 Regioni Art. 26–27: tutti i 59.646 atti PG (sovvenzioni_60k.json.gz)
 *  - Progetti UE Bloccati & Doppio Flusso OpenCoesione: 2.905+ (eu_stalled_3k.json.gz)
 *  - Bandi Aperti UE TED Italia: fino a 1.770+ gare (ted_all.json.gz)
 * GDPR 0-CF16 garantito a monte in ogni archivio.
 * ============================================================================ */
(function () {
  'use strict';

  const cache = {};
  const inflight = {};

  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/['’`"«».,;:()\/\\\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function tokenize(q) {
    return norm(q || '').split(' ').filter(t => t.length >= 2);
  }

  async function loadGz(key, url) {
    if (cache[key]) return cache[key];
    if (inflight[key]) return inflight[key];
    inflight[key] = (async () => {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status} su ${url}`);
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
      cache[key] = data;
      return data;
    })().catch((e) => {
      delete inflight[key];
      throw e;
    });
    return inflight[key];
  }

  function matchAllTokens(hay, tokens) {
    if (!tokens.length) return true;
    const h = norm(hay);
    for (let i = 0; i < tokens.length; i++) {
      if (!h.includes(tokens[i])) return false;
    }
    return true;
  }

  // 1. Partecipate MEF TUSP (7.979 società)
  async function searchPartecipate(query, opts) {
    const d = await loadGz('part', 'partecipate_8k.json.gz');
    if (!d._byCf) {
      d._byCf = new Map();
      for (const r of (d.rows || [])) if (r[0]) d._byCf.set(r[0], r);
    }
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const regF = String(o.reg || '').trim().toUpperCase();
    const hydrate = (r) => ({
      cf: r[0], nome: r[1], reg: (d.regs && d.regs[r[2]]) || '', topS: r[3] || '',
      soci: r[4] || 0, add: r[5], amm: r[6], r23: r[7], pn: r[8],
      lYrs: r[9] || 0, isLiq: Boolean(r[10]), anacEur: r[11] || 0,
    });
    const raw = String(query || '').trim();
    if (/^\d{11}$/.test(raw) && !regF) {
      const hit = d._byCf.get(raw);
      return { indexedTotal: d.n, total: hit ? 1 : 0, rows: hit ? [hydrate(hit)] : [] };
    }
    const tokens = tokenize(raw);
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      const regName = (d.regs && d.regs[r[2]]) || '';
      if (regF && regName.toUpperCase() !== regF) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${regName} ${r[3]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n, total, rows: out };
  }

  // 2. Donazioni PG ai Partiti (2.656+ donatori unici)
  async function searchDonazioni(query, opts) {
    const d = await loadGz('don', 'donazioni_3k.json.gz');
    if (!d._byCf) {
      d._byCf = new Map();
      for (const r of (d.rows || [])) if (r[6]) d._byCf.set(r[6], r);
    }
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const onlyAnac = Boolean(o.onlyAnac);
    const hydrate = (r) => ({
      nome: r[0], isCorp: Boolean(r[1]), donEur: r[2] || 0, donCnt: r[3] || 0,
      years: r[4] || '', families: r[5] || '', anacCf: r[6] || '', anacEur: r[7] || 0, anacCnt: r[8] || 0,
    });
    const raw = String(query || '').trim();
    if (/^\d{11}$/.test(raw)) {
      const hit = d._byCf.get(raw);
      return { indexedTotal: d.n, total: hit ? 1 : 0, totalEur: hit ? hit[2] : 0, rows: hit ? [hydrate(hit)] : [] };
    }
    const tokens = tokenize(raw);
    const out = [];
    let total = 0, totalEur = 0;
    for (const r of (d.rows || [])) {
      if (onlyAnac && !(r[7] > 0)) continue;
      if (!matchAllTokens(`${r[0]} ${r[5]} ${r[6]} ${r[4]}`, tokens)) continue;
      total++;
      totalEur += r[2] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n, total, totalEur, rows: out };
  }

  // 3. Sovvenzioni 20 Regioni Art. 26–27 (59.646 contributi PG)
  async function searchSovvenzioni(query, opts) {
    const d = await loadGz('sov', 'sovvenzioni_60k.json.gz');
    if (!d._byCf) {
      d._byCf = new Map();
      for (const r of (d.rows || [])) {
        if (r[4]) {
          let arr = d._byCf.get(r[4]);
          if (!arr) { arr = []; d._byCf.set(r[4], arr); }
          arr.push(r);
        }
      }
    }
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 80, 1), 250);
    const regF = String(o.reg || '').trim().toUpperCase();
    const catF = String(o.cat || '').trim();
    const hydrate = (r) => ({
      reg: (d.regs && d.regs[r[0]]) || '',
      cat: (d.cats && d.cats[r[1]]) || '',
      yr: r[2] || 0, ben: r[3] || '', cf: r[4] || '', eur: r[5] || 0, ente: r[6] || '', obj: r[7] || '',
    });
    const raw = String(query || '').trim();
    if (/^\d{11}$/.test(raw) && !regF && !catF) {
      const hits = d._byCf.get(raw) || [];
      return {
        indexedTotal: d.n,
        total: hits.length,
        totalEur: Math.round(hits.reduce((s, r) => s + (r[5] || 0), 0)),
        rows: hits.slice(0, limit).map(hydrate),
      };
    }
    const tokens = tokenize(raw);
    const out = [];
    let total = 0, totalEur = 0;
    for (const r of (d.rows || [])) {
      const regName = (d.regs && d.regs[r[0]]) || '';
      const catName = (d.cats && d.cats[r[1]]) || '';
      if (regF && regName.toUpperCase() !== regF) continue;
      if (catF && catName !== catF) continue;
      if (!matchAllTokens(`${r[3]} ${r[4]} ${regName} ${catName} ${r[6]} ${r[7]}`, tokens)) continue;
      total++;
      totalEur += r[5] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n, total, totalEur: Math.round(totalEur), rows: out };
  }

  // 4. Progetti UE Bloccati (2.905) & Doppio Flusso OpenCoesione
  async function searchEuStalled(query, opts) {
    const d = await loadGz('eu', 'eu_stalled_3k.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 50, 1), 200);
    const regF = String(o.reg || '').trim().toUpperCase();
    const tokens = tokenize(query || '');
    const stalledOut = [], doubleOut = [];
    let totStalled = 0, totDouble = 0;
    for (const p of (d.stalled || [])) {
      if (regF && String(p.r || '').toUpperCase() !== regF) continue;
      if (!matchAllTokens(`${p.cup || ''} ${p.tit || ''} ${p.r || ''} ${p.tema || ''} ${p.att || ''}`, tokens)) continue;
      totStalled++;
      if (stalledOut.length < limit) stalledOut.push(p);
    }
    for (const df of (d.doubleFlow || [])) {
      if (!matchAllTokens(`${df.n || ''} ${df.p || ''} ${df.fnd || ''}`, tokens)) continue;
      totDouble++;
      if (doubleOut.length < limit) doubleOut.push(df);
    }
    return {
      indexedStalled: d.nStalled || (d.stalled || []).length,
      indexedDouble: d.nDouble || (d.doubleFlow || []).length,
      totalStalled: totStalled,
      totalDouble: totDouble,
      stalled: stalledOut,
      doubleFlow: doubleOut,
    };
  }

  // 5. Bandi Aperti UE TED Italia (fino a 1.770+)
  async function searchTed(query, opts) {
    const d = await loadGz('ted', 'ted_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const secF = String(o.sec || '').trim();
    const tokens = tokenize(query || '');
    const out = [];
    let total = 0, totalEur = 0;
    for (const t of (d.rows || [])) {
      if (secF && t.sec !== secF) continue;
      if (!matchAllTokens(`${t.id || ''} ${t.buyer || ''} ${t.city || ''} ${t.title || ''} ${t.sec || ''}`, tokens)) continue;
      total++;
      totalEur += Number(t.eur) || 0;
      if (out.length < limit) out.push(t);
    }
    return { indexedTotal: d.n || (d.rows || []).length, total, totalEur: Math.round(totalEur), rows: out };
  }

  // 6. Parallel O(1) lookup by 11-digit CF / P.IVA across ALL full archives!
  async function queryCode11All(cf) {
    const clean = String(cf || '').replace(/\s+/g, '').replace(/^IT/i, '');
    if (!/^\d{11}$/.test(clean)) return {};
    const safe = (p) => p.catch(() => null);
    const [part, don, sov, c5] = await Promise.all([
      safe(searchPartecipate(clean, { limit: 3 })),
      safe(searchDonazioni(clean, { limit: 3 })),
      safe(searchSovvenzioni(clean, { limit: 5 })),
      window.CINQUEMILLE_SEARCH ? safe(window.CINQUEMILLE_SEARCH.queryByCf(clean)) : Promise.resolve(null),
    ]);
    return {
      cf: clean,
      partecipata: (part && part.rows && part.rows[0]) || null,
      donazione: (don && don.rows && don.rows[0]) || null,
      sovvenzioni: (sov && sov.rows && sov.rows.length) ? { total: sov.total, totalEur: sov.totalEur, rows: sov.rows } : null,
      cinquePerMille: (c5 && c5.length) ? c5[0] : null,
    };
  }

  window.FULL_ARCHIVES = {
    searchPartecipate,
    searchDonazioni,
    searchSovvenzioni,
    searchEuStalled,
    searchTed,
    queryCode11All,
  };
})();
