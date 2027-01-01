/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — Smart Lazy Data Loader (Zero-Regression)
 * - Rimuove ~8.5 MB di bundle dati non-Home dal parse sincrono bloccante di boot
 * - Carica istantaneamente i bundle richiesti quando si apre una sezione
 * - Esegue prefetch non-bloccante durante i momenti idle dopo il First Paint
 *   così Aleph Search e Assistente AI dispongono sempre del 100% degli archivi
 * ============================================================================ */
(function () {
  'use strict';

  const BUNDLES = {
    universita_concorsi: { src: 'universita_concorsi.js?v=20270101b', check: () => Boolean(window.UNIVERSITA_CONCORSI_DATA) },
    inpa_concorsi: { src: 'inpa_concorsi.js?v=20270101a', check: () => Boolean(window.INPA_CONCORSI_DATA) },
    atenei_ustat: { src: 'atenei_ustat.js?v=20270101c', check: () => Boolean(window.ATENEI_USTAT_DATA) },
    patrimonio_summary: { src: 'patrimonio_summary.js', check: () => Boolean(window.PATRIMONIO_SUMMARY) },
    leggi_bilancio_politica: { src: 'leggi_bilancio_politica.js?v=20261231b', check: () => Boolean(window.LEGGI_BILANCIO_POLITICA) },
    tesoretto_odg: { src: 'tesoretto_odg.js?v=20261231b', check: () => Boolean(window.TESORETTO_ODG_DATA) },
    giurisprudenza: { src: 'giurisprudenza.js?v=20270101a', check: () => Boolean(window.GIURISPRUDENZA_DATA) },
    mancette_regionali: { src: 'mancette_regionali.js?v=20270101a', check: () => Boolean(window.MANCETTE_REGIONALI_DATA) },
    agcm_cdc: { src: 'agcm_cdc.js?v=20270101a', check: () => Boolean(window.AGCM_CDC_DATA) },
    consob_sanzioni: { src: 'consob_sanzioni.js?v=20270101c', check: () => Boolean(window.CONSOB_SANZIONI_DATA) },
    idrogeo_rischio: { src: 'idrogeo_rischio.js?v=20270101c', check: () => Boolean(window.IDROGEO_SUMMARY) },
    albi_pretori: { src: 'albi_pretori.js?v=20270101c', check: () => Boolean(window.ALBI_PRETORI_DATA) },
    anomalie_incrociate: { src: 'anomalie_incrociate.js?v=20270101c', check: () => Boolean(window.ANOMALIE_INCROCIATE_DATA) },
  };

  const inflight = {};

  function loadOne(key) {
    const b = BUNDLES[key];
    if (!b) return Promise.resolve();
    if (b.check()) return Promise.resolve();
    if (inflight[key]) return inflight[key];
    inflight[key] = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = b.src;
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
    return inflight[key];
  }

  function loadMany(keys) {
    return Promise.all((keys || []).map(loadOne));
  }

  function ensureForRoute(route) {
    if (!route) return Promise.resolve();
    const tab = route.tab || '';
    const sv = route.sv || '';
    const ptab = route.ptab || '';
    const need = [];
    if (tab === 'universita') need.push('universita_concorsi', 'inpa_concorsi', 'atenei_ustat');
    else if (tab === 'anomalie') need.push('anomalie_incrociate', 'idrogeo_rischio');
    else if (tab === 'albi') need.push('albi_pretori', 'idrogeo_rischio');
    else if (tab === 'appalti' && sv === 'patrimonio') need.push('patrimonio_summary');
    else if (tab === 'appalti' && sv === 'politica') {
      need.push('leggi_bilancio_politica', 'tesoretto_odg', 'mancette_regionali', 'agcm_cdc', 'consob_sanzioni', 'giurisprudenza');
      if (ptab === 'agcm') need.push('agcm_cdc', 'consob_sanzioni');
    } else if (tab === 'cerca') {
      need.push(...Object.keys(BUNDLES));
    }
    return need.length ? loadMany(Array.from(new Set(need))) : Promise.resolve();
  }

  function ensureAll() {
    return loadMany(Object.keys(BUNDLES));
  }

  // Non-blocking background prefetch in small batches after First Paint
  function scheduleIdlePrefetch() {
    const order = [
      ['anomalie_incrociate', 'albi_pretori', 'consob_sanzioni', 'atenei_ustat', 'idrogeo_rischio'],
      ['agcm_cdc', 'giurisprudenza', 'mancette_regionali'],
      ['leggi_bilancio_politica', 'tesoretto_odg'],
      ['inpa_concorsi', 'patrimonio_summary', 'universita_concorsi'],
    ];
    let idx = 0;
    const runNext = () => {
      if (idx >= order.length) return;
      const batch = order[idx++];
      loadMany(batch).then(() => {
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(runNext, { timeout: 1500 });
        } else {
          setTimeout(runNext, 350);
        }
      });
    };
    const start = () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runNext, { timeout: 1200 });
      } else {
        setTimeout(runNext, 700);
      }
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }

  scheduleIdlePrefetch();

  window.OSS_LAZY = {
    loadOne,
    loadMany,
    ensureForRoute,
    ensureAll,
    listBundles: () => Object.keys(BUNDLES),
  };
})();
