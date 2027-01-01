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

  // 6. Registro Unico Nazionale Terzo Settore — RUNTS (175.130 enti: 156.261 iscritti + 18.869 cancellati, GDPR 0-PF)
  async function searchRunts(query, opts) {
    const d = await loadGz('runts', 'runts_175k.json.gz');
    if (!d._byCf) {
      d._byCf = new Map();
      for (const r of (d.rows || [])) if (r[0]) d._byCf.set(r[0], r);
    }
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const onlyCanc = Boolean(o.onlyCanc);
    const prF = String(o.pr || '').trim().toUpperCase();
    const hydrate = (r) => ({
      cf: r[0], rep: r[1] || '', nome: r[2] || '',
      sez: (d.sezioni && d.sezioni[r[3]]) || '',
      com: r[4] || '', pr: r[5] || '',
      c5: Boolean(r[6]), dt: r[7] || '', canc: r[8] || '',
    });
    const raw = String(query || '').trim().replace(/^IT/i, '');
    if (/^\d{11}$/.test(raw) && !prF && !onlyCanc) {
      const hit = d._byCf.get(raw);
      return { indexedTotal: d.n, updated: d.updated, total: hit ? 1 : 0, rows: hit ? [hydrate(hit)] : [] };
    }
    const tokens = tokenize(raw);
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (onlyCanc && !r[8]) continue;
      if (prF && r[5] !== prF) continue;
      const sezName = (d.sezioni && d.sezioni[r[3]]) || '';
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${sezName} ${r[4]} ${r[5]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n, updated: d.updated, total, rows: out };
  }

  // 7. Aiuti di Stato Individuali RNA MiMIT 2025–2026 (345.332 imprese PG >= €20k, €167,94 Mld nominali, GDPR 0-CF16)
  async function searchRnaAiutiPg(query, opts) {
    const d = await loadGz('rna_pg', 'rna_aiuti_pg.json.gz');
    if (!d._byCf) {
      d._byCf = new Map();
      for (const r of (d.rows || [])) if (r[0]) d._byCf.set(r[0], r);
    }
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 50, 1), 250);
    const regF = String(o.reg || '').trim().toUpperCase();
    const hydrate = (r) => ({
      cf: r[0], ben: r[1] || '', reg: (d.regions && d.regions[r[2]]) || '',
      cnt: r[3] || 0, nom: r[4] || 0, el: r[5] || 0, lastDt: r[6] || '',
      topAuth: r[7] || '', topStrum: r[8] || '', adhoc: r[9] || 0, flags: r[10] || 0,
    });
    const raw = String(query || '').trim().replace(/^IT/i, '');
    if (/^\d{11}$/.test(raw) && !regF) {
      const hit = d._byCf.get(raw);
      return { indexedTotal: d.indexed, totalPgUnique: d.totalPgUnique, total: hit ? 1 : 0, rows: hit ? [hydrate(hit)] : [] };
    }
    const tokens = tokenize(raw);
    const out = [];
    let total = 0, totalEl = 0;
    for (const r of (d.rows || [])) {
      const regName = (d.regions && d.regions[r[2]]) || '';
      if (regF && regName.toUpperCase() !== regF) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${regName} ${r[7]} ${r[8]}`, tokens)) continue;
      total++;
      totalEl += r[5] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.indexed, totalPgUnique: d.totalPgUnique, total, totalEl: Math.round(totalEl), rows: out };
  }

  // 8. Corte dei Conti — Delibere Controllo & Sentenze Giurisdizione (1.533 atti indicizzati)
  async function searchCorteConti(query, opts) {
    const d = await loadGz('cdc', 'corte_conti_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const chF = String(o.ch || '').trim();
    const temaF = String(o.tema || '').trim();
    const tokens = tokenize(query || '');
    const out = [];
    let total = 0;
    for (const r of (d.docs || [])) {
      if (chF && r.ch !== chF) continue;
      if (temaF && r.tema !== temaF) continue;
      if (!matchAllTokens(`${r.sez || ''} ${r.num || ''} ${r.tema || ''} ${r.esito || ''} ${r.desc || ''} ${r.yr || ''}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(r);
    }
    return { indexedTotal: (d.docs || []).length, totalArchive: (d.meta && d.meta.totalArchiveDocs) || 213944, total, rows: out };
  }

  // 9. ANAC — Delibere del Consiglio, Provvedimenti d'Ordine, Vigilanza & Sanzioni (1.566 atti ufficiali)
  async function searchAnacDelibere(query, opts) {
    const d = await loadGz('anac_del', 'anac_delibere_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const catF = String(o.cat || '').trim();
    const tokens = tokenize(query || '');
    const out = [];
    let total = 0;
    for (const r of (d.items || [])) {
      if (catF && r.cat !== catF) continue;
      if (!matchAllTokens(`${r.tit || ''} ${r.cat || ''} ${r.src || ''} ${r.desc || ''} ${(r.cigs || []).join(' ')} ${r.yr || ''}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(r);
    }
    return { indexedTotal: d.total || (d.items || []).length, total, rows: out };
  }

  // 10. PerlaPA — Consulenze & Incarichi Esterni PA a Persone Giuridiche (4.977 incarichi, 2.401 società PG, GDPR 0-CF16)
  async function searchPerlapa(query, opts) {
    const d = await loadGz('perlapa', 'perlapa_pg_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const yrF = Number(o.yr || 0);
    const raw = String(query || '').trim().replace(/^IT/i, '');
    const tokens = tokenize(raw);
    const hydrate = (r) => ({ yr: r[0], pa: r[1], cf: r[2], nome: r[3], eur: r[4], rag: r[5], noConf: Boolean(r[6]) });
    const out = [];
    let total = 0, totalEur = 0;
    for (const r of (d.contracts || [])) {
      if (yrF && r[0] !== yrF) continue;
      if (/^\d{11}$/.test(raw)) {
        if (r[2] !== raw) continue;
      } else if (!matchAllTokens(`${r[1]} ${r[2]} ${r[3]} ${r[5]} ${r[0]}`, tokens)) continue;
      total++;
      totalEur += r[4] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.totalContracts || (d.contracts || []).length, uniqueFirms: d.uniqueFirms || 0, total, totalEur: Math.round(totalEur), rows: out };
  }

  // 11. OdG Storici Camera Accolti (2016–2025 · 1.450 atti su 10 Manovre)
  async function searchOdgStorici(query, opts) {
    const d = await loadGz('odg_hist', 'odg_storici_2016_2025.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 80, 1), 300);
    const yrFrom = Number(o.yrFrom || 2016);
    const yrTo = Number(o.yrTo || 2025);
    const grpF = String(o.grp || '').trim();
    const onlyEur = Boolean(o.onlyEur);
    const tokens = tokenize(query || '');
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (r.yr < yrFrom || r.yr > yrTo) continue;
      if (grpF && r.grp !== grpF) continue;
      if (onlyEur && !(r.nAmts > 0)) continue;
      if (!matchAllTokens(`${r.doc || ''} ${r.firm || ''} ${r.grp || ''} ${r.gov || ''} ${r.obj || ''} ${r.yr || ''}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(r);
    }
    return { indexedTotal: d.total || (d.rows || []).length, total, rows: out };
  }

  // 12. ANBSC — Beni & Aziende Confiscate alle Mafie (2.152 Comuni + 3.507 società PG, GDPR 0-PF)
  async function searchBeniConfiscati(query, opts) {
    const d = await loadGz('beni_conf', 'beni_confiscati_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const regF = norm(o.reg || '');
    const tokens = tokenize(query || '');
    const comOut = [];
    let comTot = 0;
    for (const r of (d.comuni || [])) {
      if (regF && norm(r[2]) !== regF) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]}`, tokens)) continue;
      comTot++;
      if (comOut.length < limit) comOut.push({ com: r[0], prov: r[1], reg: r[2], immDest: r[3], immGest: r[4], azDest: r[5], azGest: r[6], tot: r[7], destPct: r[8], isMafia143: Boolean(r[9]), isOsl: Boolean(r[10]) });
    }
    const azOut = [];
    let azTot = 0;
    for (const r of (d.aziende || [])) {
      if (regF && norm(r[5]) !== regF) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]} ${r[7]}`, tokens)) continue;
      azTot++;
      if (azOut.length < limit) azOut.push({ cod: r[0], rs: r[1], stato: r[2], tip: r[3], sett: r[4], reg: r[5], com: r[6], dest: r[7], dt: r[8] });
    }
    return { indexedComuni: d.nComuni || 0, indexedAziendePg: d.nAziendePg || 0, totalComuni: comTot, totalAziende: azTot, comuni: comOut, aziende: azOut };
  }

  // 13. Fondi UE Diretti Commissione Europea (FTS 2023–2025 · 4.083 PG Italia · € 10,54 Mld)
  async function searchEuFts(query, opts) {
    const d = await loadGz('eu_fts', 'eu_fts_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const regF = norm(o.reg || '');
    const raw = String(query || '').trim().replace(/^IT/i, '');
    const tokens = tokenize(raw);
    const hydrate = (r) => ({ cf: r[0], nome: r[1], reg: r[2], city: r[3], btype: r[4], cnt: r[5], eur: r[6], years: r[7], prog: r[8], anacEur: r[9], rnaEur: r[10], donEur: r[11] });
    const out = [];
    let total = 0, totalEur = 0;
    for (const r of (d.rows || [])) {
      if (regF && norm(r[2]) !== regF) continue;
      if (/^\d{11}$/.test(raw)) {
        if (r[0] !== raw) continue;
      } else if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[8]}`, tokens)) continue;
      total++;
      totalEur += r[6] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, total, totalEur: Math.round(totalEur), rows: out };
  }

  // 14. AGCM — Rating di Legalità & Revoche/Sospensioni (18.264 imprese PG)
  async function searchRatingLegalita(query, opts) {
    const d = await loadGz('rating_leg', 'rating_legalita_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const onlyNeg = Boolean(o.onlyNeg);
    const raw = String(query || '').trim().replace(/^IT/i, '');
    const tokens = tokenize(raw);
    const hydrate = (r) => ({ cf: r[0], nome: r[1], reg: r[2], sede: r[3], proc: r[4], dt: r[5], esito: r[6], rating: r[7], scad: r[8], isNeg: Boolean(r[9]), anacEur: r[10], rnaEur: r[11], donEur: r[12], agcmSanzEur: r[13] });
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (onlyNeg && !r[9]) continue;
      if (/^\d{11}$/.test(raw)) {
        if (r[0] !== raw) continue;
      } else if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[6]} ${r[7]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, updated: d.updated || '', total, rows: out };
  }

  // 15. inPA.gov.it — Concorsi Pubblici PA Aperti + Storico Chiusi (16.909 concorsi indicizzati)
  async function searchInpaConcorsi(query, opts) {
    const d = await loadGz('inpa', 'inpa_concorsi_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const regF = norm(o.reg || '');
    const catF = String(o.paCat || '').trim();
    const stF = String(o.status || '').trim().toUpperCase();
    const tokens = tokenize(query || '');
    const hydrate = (r) => ({ id: r[0], cod: r[1], ente: r[2], paCat: r[3], reg: r[4], sedi: r[5], tit: r[6], fig: r[7], posti: r[8], cand: r[9], pub: r[10], scad: r[11], proc: r[12], url: r[13], st: r[14] || 'OPEN' });
    const out = [];
    let total = 0, totalPosti = 0, totalOpen = 0, totalClosed = 0;
    for (const r of (d.rows || [])) {
      const st = r[14] || 'OPEN';
      if (stF && stF !== 'ALL' && st !== stF) continue;
      if (regF && norm(r[4]) !== regF) continue;
      if (catF && r[3] !== catF) continue;
      if (!matchAllTokens(`${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]} ${r[7]} ${r[12]}`, tokens)) continue;
      total++;
      if (st === 'CLOSED') totalClosed++; else totalOpen++;
      totalPosti += r[8] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, indexedOpen: d.nOpen || 0, indexedClosed: d.nClosed || 0, totalPostiAll: d.posti || 0, total, totalOpen, totalClosed, totalPosti, rows: out };
  }

  // 16. Registro Trasparenza Lobbying UE Bruxelles (1.201 org. IT · € 83,12M + top 600 UE)
  async function searchEuLobby(query, opts) {
    const d = await loadGz('eu_lobby', 'eu_lobby_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const onlyIt = Boolean(o.onlyItaly);
    const tokens = tokenize(query || '');
    const hydrate = (r) => ({ id: r[0], nome: r[1], acro: r[2], cat: r[3], city: r[4], ctry: r[5], spendMin: r[6], spendMax: r[7], spendMid: r[8], grantsEur: r[9], fte: r[10], ep: r[11], topics: r[12], url: r[13], anacEur: r[14], ftsEur: r[15], donEur: r[16], inCam: Boolean(r[17]) });
    const out = [];
    let total = 0, totalSpend = 0;
    for (const r of (d.rows || [])) {
      if (onlyIt && r[5] !== 'ITALY') continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[12]}`, tokens)) continue;
      total++;
      totalSpend += r[8] || 0;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, indexedIT: d.nIT || 0, total, totalSpend: Math.round(totalSpend), rows: out };
  }

  // 17. Banca d'Italia — Provvedimenti Sanzionatori Vigilanza & Antiriciclaggio (AML, Solo PG 2022–2026)
  async function searchBancaItalia(query, opts) {
    const d = await loadGz('bancaditalia', 'bancaditalia_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const onlyAml = Boolean(o.onlyAml);
    const tokens = tokenize(query || '');
    const hydrate = (r) => ({ dt: r[0], yr: r[1], num: r[2], ente: r[3], cat: r[4], tipo: r[5], tit: r[6], url: r[7], isAml: Boolean(r[8]) });
    const out = [];
    let total = 0, amlCnt = 0;
    for (const r of (d.rows || [])) {
      if (onlyAml && !r[8]) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]}`, tokens)) continue;
      total++;
      if (r[8]) amlCnt++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, totalAmlAll: d.aml || 0, total, amlCnt, rows: out };
  }

  // 18. RNA Misure & Aiuti Ad Hoc (2017–2026 · 10 anni · 9.344 misure / 652 Ad Hoc)
  async function searchRnaMisure(query, opts) {
    const d = await loadGz('rna_misure', 'rna_misure_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const onlyAdHoc = Boolean(o.onlyAdHoc);
    const tokens = tokenize(query || '');
    const hydrate = (r) => ({ car: r[0], dt: r[1], auth: r[2], uff: r[3], tit: r[4], tipo: r[5], ben: r[6], url: r[7] });
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (onlyAdHoc && !String(r[5] || '').toLowerCase().includes('ad hoc')) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, totalAdHocAll: d.adHoc || 0, total, rows: out };
  }

  // 19. Directory Universale Albi Pretori 7.896 Comuni (IndicePA + CMS AT + AlboPOP 2.0)
  async function searchAlbiDir(query, opts) {
    const d = await loadGz('albi_dir', 'albi_pretori_dir.json.gz');
    if (!d._byCid) {
      d._byCid = new Map();
      d._byCf = new Map();
      for (const r of (d.rows || [])) {
        if (r[0]) d._byCid.set(String(r[0]), r);
        if (r[1]) d._byCf.set(String(r[1]), r);
      }
    }
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 50, 1), 200);
    const regF = String(o.reg || '').trim().toUpperCase();
    const onlyRss = Boolean(o.onlyRss);
    const onlyCms = Boolean(o.onlyCms);
    const hydrate = (r) => ({
      cid: r[0], cf: r[1], com: r[2], prov: r[3], reg: r[4], domain: r[5],
      alboUrl: r[6], atUrl: r[7], cms: r[8], nDocs: r[9] || 0, pec: r[10] || '', hasRss: Boolean(r[11]),
    });
    const tokens = tokenize(query || '');
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (regF && String(r[4] || '').toUpperCase() !== regF) continue;
      if (onlyRss && !r[11]) continue;
      if (onlyCms && !r[8]) continue;
      if (!matchAllTokens(`${r[2]} ${r[3]} ${r[4]} ${r[1]} ${r[5]} ${r[8]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, total, rows: out };
  }

  async function getAlboByCid(cid, cf) {
    const d = await loadGz('albi_dir', 'albi_pretori_dir.json.gz');
    if (!d._byCid) {
      d._byCid = new Map();
      d._byCf = new Map();
      for (const r of (d.rows || [])) {
        if (r[0]) d._byCid.set(String(r[0]), r);
        if (r[1]) d._byCf.set(String(r[1]), r);
      }
    }
    const r = (cid && d._byCid.get(String(cid))) || (cf && d._byCf.get(String(cf))) || null;
    if (!r) return null;
    return {
      cid: r[0], cf: r[1], com: r[2], prov: r[3], reg: r[4], domain: r[5],
      alboUrl: r[6], atUrl: r[7], cms: r[8], nDocs: r[9] || 0, pec: r[10] || '', hasRss: Boolean(r[11]),
    };
  }

  // 20. Atti Indicizzati Albi Pretori Live (AlboPOP RSS + Amministrazione Trasparente Art. 26/30)
  async function searchAlbiPretori(query, opts) {
    const d = await loadGz('albi_acts', 'albi_pretori_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 250);
    const srcF = String(o.src || '').trim().toUpperCase();
    const tokens = tokenize(query || '');
    const hydrate = (r) => ({ src: r[0], dt: r[1], com: r[2], prov: r[3], reg: r[4], cf: r[5], tit: r[6], url: r[7] });
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (srcF && !String(r[0] || '').toUpperCase().includes(srcF)) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, total, rows: out };
  }

  // 21. CONSOB — Provvedimenti Sanzionatori Societari (Solo PG)
  async function searchConsob(query, opts) {
    const d = await loadGz('consob', 'consob_all.json.gz');
    const o = opts || {};
    const limit = Math.min(Math.max(Number(o.limit) || 60, 1), 200);
    const catF = String(o.cat || '').trim().toUpperCase();
    const tokens = tokenize(query || '');
    const hydrate = (r) => ({ num: r[0], ente: r[1], cat: r[2], tit: r[3], url: r[4] });
    const out = [];
    let total = 0;
    for (const r of (d.rows || [])) {
      if (catF && !String(r[2] || '').toUpperCase().includes(catF)) continue;
      if (!matchAllTokens(`${r[0]} ${r[1]} ${r[2]} ${r[3]}`, tokens)) continue;
      total++;
      if (out.length < limit) out.push(hydrate(r));
    }
    return { indexedTotal: d.n || (d.rows || []).length, total, rows: out };
  }

  // 22. ISPRA IdroGEO — Rischio Frane (P3+P4) & Alluvioni (P2/P3) su tutti i 7.896 Comuni
  async function getIdrogeoByCid(cid) {
    const d = await loadGz('idrogeo', 'idrogeo_comuni.json.gz');
    const v = d && d.byCid ? d.byCid[String(cid || '')] : null;
    if (!v || !Array.isArray(v)) return null;
    return {
      frP34Pct: v[0], frPop: v[1], allP2Pct: v[2], allPopP2: v[3],
      allPopP3: v[4], frEd: v[5], allEdP2: v[6], expPct: v[7],
    };
  }

  // 23. Parallel O(1) lookup by 11-digit CF / P.IVA across ALL full archives!
  async function queryCode11All(cf) {
    const clean = String(cf || '').replace(/\s+/g, '').replace(/^IT/i, '');
    if (!/^\d{11}$/.test(clean)) return {};
    const safe = (p) => p.catch(() => null);
    const [part, don, sov, c5, runts, rnaPg, perlapa, euFts, ratingLeg] = await Promise.all([
      safe(searchPartecipate(clean, { limit: 3 })),
      safe(searchDonazioni(clean, { limit: 3 })),
      safe(searchSovvenzioni(clean, { limit: 5 })),
      window.CINQUEMILLE_SEARCH ? safe(window.CINQUEMILLE_SEARCH.queryByCf(clean)) : Promise.resolve(null),
      safe(searchRunts(clean, { limit: 2 })),
      safe(searchRnaAiutiPg(clean, { limit: 2 })),
      safe(searchPerlapa(clean, { limit: 6 })),
      safe(searchEuFts(clean, { limit: 2 })),
      safe(searchRatingLegalita(clean, { limit: 2 })),
    ]);
    return {
      cf: clean,
      partecipata: (part && part.rows && part.rows[0]) || null,
      donazione: (don && don.rows && don.rows[0]) || null,
      sovvenzioni: (sov && sov.rows && sov.rows.length) ? { total: sov.total, totalEur: sov.totalEur, rows: sov.rows } : null,
      cinquePerMille: (c5 && c5.length) ? c5[0] : null,
      runts: (runts && runts.rows && runts.rows[0]) || null,
      rnaAiuti: (rnaPg && rnaPg.rows && rnaPg.rows[0]) || null,
      perlapa: (perlapa && perlapa.rows && perlapa.rows.length) ? { total: perlapa.total, totalEur: perlapa.totalEur, rows: perlapa.rows } : null,
      euFts: (euFts && euFts.rows && euFts.rows[0]) || null,
      ratingLegalita: (ratingLeg && ratingLeg.rows && ratingLeg.rows[0]) || null,
    };
  }

  window.FULL_ARCHIVES = {
    searchPartecipate,
    searchDonazioni,
    searchSovvenzioni,
    searchEuStalled,
    searchTed,
    searchRunts,
    searchRnaAiutiPg,
    searchCorteConti,
    searchAnacDelibere,
    searchPerlapa,
    searchOdgStorici,
    searchBeniConfiscati,
    searchEuFts,
    searchRatingLegalita,
    searchInpaConcorsi,
    searchEuLobby,
    searchBancaItalia,
    searchRnaMisure,
    searchAlbiDir,
    getAlboByCid,
    searchAlbiPretori,
    searchConsob,
    getIdrogeoByCid,
    queryCode11All,
  };
})();
